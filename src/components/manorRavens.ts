import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type XYZ = [number, number, number];

// The model faces +Z. Each section is batched once, then shared across all birds.
export function createRavens() {
  const flock = new T.Group();
  const plumage = new T.MeshStandardMaterial({
    vertexColors:true, roughness:.44, metalness:.18, side:T.DoubleSide,
  });
  // Catch cool light along the feather edges against the dark chamber.
  const doorwayPlumage = plumage.clone();
  doorwayPlumage.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float edge = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
       outgoingLight += vec3(.21,.29,.48) * edge + diffuseColor.rgb * 1.35;
       #include <opaque_fragment>`
    );
  };
  const geometries:T.BufferGeometry[]=[];
  const parts:T.BufferGeometry[]=[];
  function shape(geo:T.BufferGeometry, tint:number, position:XYZ) {
    const g=geo.index ? geo.toNonIndexed() : geo;
    if (geo!==g) geo.dispose();
    const colors=new Float32Array(g.attributes.position.count*3);
    const c=new T.Color(tint);
    for(let i=0;i<colors.length;i+=3) c.toArray(colors,i);
    g.setAttribute("color",new T.BufferAttribute(colors,3));
    g.deleteAttribute("uv");
    parts.push(g.translate(...position));
  }
  function batch() {
    const g=mergeGeometries(parts);
    geometries.push(g);
    for(const part of parts) part.dispose();
    parts.length=0;
    return g;
  }
  function oval(position:XYZ, scale:XYZ, color:number, pitch=0) {
    shape(new T.SphereGeometry(1,14,10).scale(...scale).rotateX(pitch),color,position);
  }
  function feather(base:XYZ, tip:XYZ, width:number, tint:number) {
    const delta=new T.Vector3(...tip).sub(new T.Vector3(...base));
    const length=delta.length();
    const geo=new T.SphereGeometry(1,7,6);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++) {
      const f=(pos.getZ(i)+1)*.5;
      pos.setXYZ(i,pos.getX(i)*width*(1.2-.45*f),pos.getY(i)*.014-.041*f*f,f*length);
    }
    geo.computeVertexNormals();
    geo.rotateY(Math.atan2(delta.x,delta.z));
    shape(geo,tint,base);
  }
  oval([0,0,0],[.149,.154,.376],0x202332,-.15);
  oval([0,.071,.238],[.119,.145,.199],0x161725,-.28);
  oval([0,.148,.346],[.132,.128,.144],0x242839);
  shape(new T.ConeGeometry(.074,.214,9).scale(1,1,.78).rotateX(1.68),0x10121b,[0,.135,.527]);
  oval([0,.149,.49],[.059,.036,.107],0x353646,.14);
  for(const s of [-1,1]) {
    oval([s*.112,.17,.406],[.023,.024,.021],0xc8924d);
    oval([s*.124,.171,.412],[.016,.017,.017],0x060912);
    oval([s*.133,.178,.42],[.006,.006,.006],0xffeed2);
    oval([s*.06,-.113,-.183],[.023,.027,.154],0x171623,.22);
    for(let i=0;i<4;i++) feather([s*.063,.122-i*.022,.265],[s*.151,.019,-.048-i*.024],.034,0x39374b);
  }
  for(let i=-4;i<=4;i++) feather([i*.014,0,-.186],[i*.052,0,-.756+Math.abs(i)*.043],.055,i%2?0x191b29:0x2a2d42);
  const body=batch();
  oval([.29,.007,.058],[.347,.069,.157],0x24293a);
  for(let i=0;i<11;i++) {
    const x=.056*i;
    feather([x,0,.085],[x+.121,0,-.267-.08*Math.sin(i*.28)],.061,i%2?0x1c2336:0x292841);
    feather([x,.035,.129],[x+.105,0,-.126],.054,0x363a51);
  }
  const arm=batch();
  oval([.115,0,.046],[.178,.045,.149],0x232537);
  for(let i=0;i<9;i++) {
    const a=i*.172;
    const len=.498+.105*Math.sin(a*2);
    feather([.045,0,.154-i*.027],[len*Math.cos(a),0,.179-len*Math.sin(a)],.052,i%2?0x191d2a:0x272c42);
  }
  const tip=batch();
  function raven(scale:number) {
    const bird=new T.Mesh(body,plumage);
    const wings=[-1,1].map(s=>{
      const shoulder=new T.Group();
      shoulder.position.set(.072*s,.052,.034);
      shoulder.scale.x=s;
      const wrist=new T.Mesh(tip,plumage);
      wrist.position.set(.544,0,.028);
      shoulder.add(new T.Mesh(arm,plumage),wrist);
      bird.add(shoulder);
      return {s,shoulder,wrist};
    });
    bird.scale.setScalar(scale);
    flock.add(bird);
    function pose(x:number,y:number,z:number,yaw:number,bank:number,t:number,i:number) {
      const phase=t*(14.2+i*.27)+i*1.97;
      const strength=T.MathUtils.smoothstep(Math.sin(t*1.6+i),-.85,.05);
      bird.position.set(x,y+.056*Math.sin(phase-.5)*strength,z);
      bird.rotation.set(-.06+.038*Math.cos(phase)*strength,yaw,bank,"YXZ");
      for(const {s,shoulder,wrist} of wings) {
        shoulder.rotation.z=s*(.16+.78*strength*Math.sin(phase));
        wrist.rotation.z=-.23+.55*strength*Math.sin(phase-.89);
        wrist.rotation.y=.15+.2*strength*(1+Math.cos(phase));
      }
    }
    return {bird,pose};
  }
  const outside=Array.from({length:8},(_,i)=>raven(1.04+.077*(i%4)));
  const inside=Array.from({length:4},(_,i)=>raven(.73+.069*i));
  const departing=Array.from({length:5},()=>raven(.655));
  for (const {bird} of departing) bird.traverse(part => {
    if (part instanceof T.Mesh) part.material = doorwayPlumage;
  });
  function update(t:number,opening:number,eye:T.Vector3,open:boolean,flight:boolean,reduce:boolean) {
    const gallery=eye.z < -70 && eye.x<66 && !flight;
    outside.forEach(({bird,pose},i)=>{
      bird.visible=eye.z>4 && !flight;
      if (!bird.visible) return;
      const a=.208*t+i*.116+(i>4?2.92:0);
      const x=32*Math.sin(a),z=7+10*Math.cos(a);
      pose(x,32.2+i%3*1.71+Math.sin(a*4+i)*1.2,z,Math.atan2(32*Math.cos(a),-10*Math.sin(a)),.22*Math.sin(a),t,i);
    });
    inside.forEach(({bird,pose},i)=>{
      bird.visible=gallery && open;
      if(!bird.visible)return;
      const a=t*(.54+i*.052)+i*Math.PI/2;
      const r=3.75+.7*i;
      pose(42+r*Math.sin(a),11.92+i*.57+.53*Math.sin(2*a),-128+r*Math.cos(a),a+Math.PI/2,.305,t,i);
    });
    departing.forEach(({bird,pose},i)=>{
      const u=opening-.12-i*.132;
      bird.visible=gallery && open && !reduce && u>=0 && u<1.85;
      if(!bird.visible)return;
      const side=i%2===0?1:-1;
      const spread=T.MathUtils.smoothstep(u,.44,1.35);
      const x=42+side*(.45+.3*(i%3)+spread*3.6);
      pose(x,9.85+i*.42+spread*2.06,-114.2+13*u,side*spread*.16,-side*.22,t,i);
      bird.scale.setScalar(.91*(1-T.MathUtils.smoothstep(u,1.55,1.85)));
    });
  }
  return {flock,update,dispose(){geometries.forEach(g=>g.dispose());plumage.dispose();doorwayPlumage.dispose();}};
}
