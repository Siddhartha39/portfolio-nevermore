import * as T from "three";

// A camera-centred skydome. The cloud coordinates are projected onto a plane
// above the camera, so they compress towards the horizon as the viewer turns.
export function createManorSky() {
  const data=new Uint8Array(256*256);
  for(let i=0;i<data.length;i++) data[i]=Math.random()*256;
  const noise=new T.DataTexture(data,256,256,T.RedFormat);
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.magFilter=noise.minFilter=T.LinearFilter;
  noise.needsUpdate=true;
  // Draw only when a new strike starts. The plane stays behind the roof
  // and trees, with depth testing so they silhouette against the flash.
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=1024;
  const ctx=canvas.getContext("2d")!;
  const discharge=new T.CanvasTexture(canvas);
  discharge.colorSpace=T.SRGBColorSpace;
  const boltMat=new T.MeshBasicMaterial({
    map:discharge, transparent:true, depthWrite:false, fog:false,
    blending:T.AdditiveBlending, toneMapped:false,
  });
  const bolt=new T.Mesh(new T.PlaneGeometry(),boltMat);
  bolt.visible=false;
  let start=-1, next=-1, side=1;
  function generate() {
    ctx.clearRect(0,0,1024,1024);
    const bloom=ctx.createRadialGradient(512,210,0,512,210,500);
    bloom.addColorStop(0,"rgba(157,196,255,.58)");
    bloom.addColorStop(1,"rgba(74,106,255,0)");
    ctx.fillStyle=bloom;
    ctx.fillRect(0,0,1024,1024);
    ctx.lineJoin=ctx.lineCap="round";
    function branch(x:number,y:number,n:number,drift:number,level:number) {
      const path=new Path2D();
      path.moveTo(x,y);
      for(let i=0;i<n;i++) {
        x+=drift+(Math.random()-.5)*(level===0?39:23);
        y+=level===0?5+Math.random()*14:3+Math.random()*9;
        path.lineTo(x,y);
        if(level<2 && i%11===5) {
          branch(x,y,level===0?16+Math.floor(Math.random()*12):7,
            (Math.random()<.5?-1:1)*(5+Math.random()*5),level+1);
        }
      }
      for(const [width,color] of [[36,"#465dff24"],[14,"#719aff61"],[6,"#adcfffcc"],[3,"#ffffff"]] as const) {
        ctx.strokeStyle=color;
        ctx.lineWidth=width/(1+level*1.8);
        ctx.stroke(path);
      }
    }
    branch(512,0,76,side*.9,0);
    const fade=ctx.createLinearGradient(0,0,0,1024);
    fade.addColorStop(0,"white");
    fade.addColorStop(.66,"white");
    fade.addColorStop(1,"transparent");
    ctx.globalCompositeOperation="destination-in";
    ctx.fillStyle=fade;
    ctx.fillRect(0,0,1024,1024);
    ctx.globalCompositeOperation="source-over";
    discharge.needsUpdate=true;
  }
  function storm(t:number,enabled:boolean,camera:T.PerspectiveCamera) {
    if(!enabled) {
      bolt.visible=false;
      next=-1;
      return 0;
    }
    if(next<0) {next=t+1.25;start=-1;}
    if(t>=next) {
      start=t;
      next=t+5.2+Math.random()*3;
      side*=-1;
      generate();
      const height=2*92*Math.tan(T.MathUtils.degToRad(camera.fov/2));
      const x=side*height*Math.min(.32*camera.aspect,.51);
      bolt.position.set(x,height*.18,-92).applyQuaternion(camera.quaternion).add(camera.position);
      bolt.quaternion.copy(camera.quaternion);
      bolt.scale.setScalar(height*.71);
    }
    const age=t-start;
    bolt.visible=start>=0 && age<1.35;
    if(!bolt.visible) return 0;
    boltMat.opacity=1-T.MathUtils.smoothstep(age,.28,1.35);
    return Math.exp(-age*3.9);
  }
  const uniforms={
    grain:{value:noise}, time:{value:0}, sun:{value:0},
    lightDir:{value:new T.Vector3()}, flash:{value:0},
  };
  const material=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:`
      varying vec3 direction;
      uniform float time,sun,flash;
      uniform vec3 lightDir;
      uniform sampler2D grain;
      float noiseAt(vec2 p){return texture2D(grain,p/256.).r;}
      float fbm(vec2 p){
        float f=0., w=.52;
        for(int i=0;i<5;i++){
          f+=w*noiseAt(p);
          p=mat2(1.71,1.19,-1.19,1.71)*p+3.7;
          w*=.49;
        }
        return f;
      }
      void main(){
        vec3 d=normalize(direction);
        float h=clamp(d.y,0.,1.);
        float r=distance(d,lightDir);
        vec3 dusk=mix(vec3(.113,.174,.262),vec3(.004,.011,.041),sqrt(h));
        vec3 day=mix(vec3(.95,.76,.54),vec3(.08,.35,.78),sqrt(h));
        vec3 sky=mix(dusk,day,sun);
        vec2 starUV=d.xy/(1.12+abs(d.z))*238.;
        float seed=noiseAt(floor(starUV)+.5);
        float sparkle=(1.-smoothstep(.01,.21,length(fract(starUV)-.5)))*step(.973,seed);
        sky+=sparkle*(.54+.3*sin(time*1.5+seed*1743.))*(1.-sun);
        vec3 light=mix(vec3(.63,.83,1.),vec3(1.,.72,.4),sun);
        sky+=light*(.54*exp(-r*9.)+.34*exp(-r*30.));
        float disc=1.-smoothstep(.051,.054,r);
        float maria=fbm((d.xy-lightDir.xy)*87.);
        sky=mix(sky,vec3(.75,.88,1.)*(.67+.76*maria)+sun,disc);
        vec2 p=d.xz/(.18+h)*vec2(3.8,6.8)+vec2(time*.043,0.);
        float cloud=fbm(p+noiseAt(p*.47+time*.016)*.85);
        float cover=smoothstep(.38,.72,cloud);
        vec3 shade=mix(vec3(.011,.022,.053),vec3(.56,.68,.83),sun);
        shade+=light*(1.-cover)*(.16+1.4*exp(-r*6.)+.38*sun);
        sky=mix(sky,shade,cover*.88)+flash*vec3(.3,.39,.55)*cover;
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`,
  });
  const dome=new T.Mesh(new T.SphereGeometry(120,32,16),material);
  dome.renderOrder=900;
  dome.frustumCulled=false;
  function update(camera:T.PerspectiveCamera,t:number,day:boolean,flight:boolean,flash:number,blend:number) {
    dome.position.copy(camera.position);
    uniforms.time.value=t;
    uniforms.sun.value+=(Number(day)-uniforms.sun.value)*blend;
    uniforms.flash.value=flash*.76;
    const portrait=camera.aspect<=1;
    const moonX = portrait ? Math.min(.32,camera.aspect*.53) : Math.min(.48,camera.aspect*.325);
    uniforms.lightDir.value.set(flight ? .32 : moonX,flight ? .22 : portrait ? .64 : .76,-1).normalize();
  }
  return {dome,bolt,storm,update,dispose(){bolt.geometry.dispose();discharge.dispose();boltMat.dispose();dome.geometry.dispose();material.dispose();noise.dispose();}};
}
