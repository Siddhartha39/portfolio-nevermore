import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Point = [number,number,number];

export function createUndead() {
  const group = new T.Group();
  const surface = new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide});
  const eyes = new T.MeshBasicMaterial({color:0xffc58d});
  const pieces: T.BufferGeometry[] = [];
  const meshes: T.BufferGeometry[] = [];
  const up = new T.Vector3(0,1,0);
  let seed=928;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }

  // Batch the vertices of each rigid body segment, including small details.
  function paint(g:T.BufferGeometry,color:number) {
    const p=g.getAttribute("position");
    const rgb=new T.Color(color);
    const colors=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const stain=.69+.48*random()+.15*Math.sin(55*p.getY(i)+23*p.getX(i));
      colors.set([rgb.r*stain,rgb.g*stain,rgb.b*stain],i*3);
    }
    g.deleteAttribute("uv");
    g.setAttribute("color",new T.BufferAttribute(colors,3));
    pieces.push(g);
  }
  function oval(c:number,p:Point,r:Point,tilt=0) {
    paint(new T.SphereGeometry(1,12,9).scale(...r).rotateZ(tilt).translate(...p),c);
  }
  function taper(c:number,a:Point,b:Point,r:number,end:number) {
    const axis=new T.Vector3(...b).sub(new T.Vector3(...a));
    const g=new T.CylinderGeometry(end,r,axis.length(),9);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()));
    paint(g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),c);
  }
  function attach(parent:T.Object3D,p:Point,mat:T.Material=surface) {
    const geometry=mergeGeometries(pieces);
    pieces.splice(0).forEach(g=>g.dispose());
    meshes.push(geometry);
    const mesh=new T.Mesh(geometry,mat);
    mesh.position.set(...p);
    parent.add(mesh);
    return mesh;
  }
  const shadowMap = new Uint8Array(32*32*4);
  for(let i=0;i<1024;i++) {
    const d=Math.hypot(i%32-15.5,Math.floor(i/32)-15.5)/16;
    shadowMap[i*4+3]=Math.round(210*Math.max(0,1-d*d)**2);
  }
  const map=new T.DataTexture(shadowMap,32,32);
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  const shade=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  const contact=new T.PlaneGeometry(1.15,1.65).rotateX(-Math.PI/2);
  const dark=0x1c171c, bone=0xc9b498, bruise=0x533439;
  function walker(index:number,side:number,near:number,far:number,coat:number,skin:number,scale:number) {
    const root=new T.Group();
    root.scale.setScalar(scale);
    group.add(root);
    root.add(new T.Mesh(contact,shade));
    const legs=0x383740;
    oval(legs,[0,0,0],[.174,.132,.125]);
    const hips=attach(root,[0,.9,0]);
    // Fitted, torn overcoat with an uneven hem and open lapels.
    const fabric=new T.CylinderGeometry(.239,.184,.55,32,12,true);
    const pos=fabric.getAttribute("position");
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      const fold=.98+.047*Math.cos(x*95+z*52+y*4)-.11*Math.exp(-90*(y+.08)**2);
      pos.setXYZ(i,x*fold,y+.214-(y<-.27?random()*.166:0),z*.66*fold);
    }
    fabric.computeVertexNormals();
    paint(fabric,coat);
    oval(coat,[0,.46,-.018],[.246,.108,.151]);
    oval(0x72675a,[0,.369,.118],[.077,.154,.027]);
    for(const s of [-1,1]) {
      taper(coat,[s*.12,.536,.091],[s*.014,.234,.146],.05,.017);
      taper(skin,[s*.055,.491,0],[s*.035,.624,.071],.061,.048);
    }
    for(let i=0;i<4;i++) oval(0x88745b,[.009,.195-i*.068,.133],[.009,.009,.008]);
    for(let j=0;j<9;j++) oval(bruise,[-.13+random()*.08,.28+random()*.13,.141],[.012,.018+random()*.05,.009],-.25);
    const chest=attach(hips,[0,0,0]);

    // Recessed sockets, cheekbones, a slack jaw and broken teeth.
    oval(skin,[0,.038,-.012],[.112,.143,.127]);
    oval(skin,[0,-.033,.035],[.094,.104,.088]);
    oval(dark,[0,-.075,.112],[.064,.035,.021]);
    oval(skin,[0,-.121,.084],[.069,.032,.046]);
    taper(skin,[0,.033,.099],[0,-.036,.147],.013,.021);
    for(const s of [-1,1]) {
      oval(skin,[s*.109,.002,-.008],[.019,.038,.019]);
      oval(0x30252a,[s*.049,.023,.105],[.045,.034,.025],s*.14);
      oval(skin,[s*.049,.052,.108],[.054,.016,.024],s*.23);
      oval(skin,[s*.062,-.019,.091],[.042,.024,.025],s*.33);
      oval(bruise,[s*.069,-.06,.079],[.014,.055,.022],-s*.29);
      taper(skin,[s*.081,-.03,.04],[s*.043,-.121,.084],.024,.025);
      for(let i=0;i<3;i++) {
        oval(bone,[s*(.009+i*.016),-.055,.13-i*.002],[.007,.007+random()*.008,.006]);
        if(i!==index) oval(bone,[s*(.01+i*.016),-.098,.129-i*.003],[.007,.009,.006]);
      }
    }
    for(let j=0;j<33;j++) {
      const a=(random()-.5)*4.5;
      taper(index===1?0x50453e:dark,[.064*Math.sin(a),.155,-.041*Math.cos(a)],
        [.119*Math.sin(a),.046-random()*(index===1?.29:.105),-.135*Math.cos(a)],.018,.002);
    }
    for(let j=0;j<6;j++) oval(bruise,[.031+.01*j,.131-.012*j,.067+j*.003],[.012,.014,.009]);
    const head=attach(chest,[0,.66,.095]);
    for(const s of [-1,1]) oval(0xffffff,[s*.049,.022,.129],[.014,.009,.006]);
    attach(head,[0,0,0],eyes);

    const limbs=[-1,1].map(s=>{
      oval(coat,[0,-.034,0],[.085,.107,.096]);
      taper(coat,[0,0,0],[0,-.321,0],.083,.057);
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4, x=.056*Math.cos(a), z=.056*Math.sin(a);
        taper(coat,[x,-.25,z],[x,-.33-random()*.098,z],.019,.002);
      }
      const arm=attach(chest,[s*.227,.452,0]);
      oval(skin,[0,-.045,0],[.054,.089,.051]);
      taper(skin,[0,-.045,0],[0,-.29,0],.052,.028);
      taper(bruise,[.037*s,-.082,.008],[.025*s,-.206,.016],.016,.004);
      const forearm=attach(arm,[0,-.319,0]);
      oval(skin,[0,-.048,0],[.046,.066,.026]);
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.021, y=-.139+Math.abs(j-1)*.009;
        taper(skin,[x,-.076,0],[x*1.34,y,.008],.011,.008);
        taper(skin,[x*1.34,y,.008],[x*1.27,y-.027,.032],.009,.005);
      }
      taper(skin,[-s*.028,-.03,0],[-s*.068,-.097,.022],.016,.009);
      const hand=attach(forearm,[0,-.282,0]);
      taper(legs,[0,0,0],[0,-.42,0],.091,.062);
      oval(legs,[0,-.399,0],[.064,.075,.072]);
      const thigh=attach(hips,[s*.093,0,0]);
      taper(legs,[0,0,0],[0,-.412,0],.062,.052);
      oval(legs,[0,-.115,-.014],[.068,.136,.061]);
      taper(dark,[0,-.312,0],[0,-.415,0],.058,.054);
      const shin=attach(thigh,[0,-.42,0]);
      oval(dark,[0,-.016,.063],[.071,.062,.142]);
      oval(0x151417,[0,-.059,.062],[.074,.024,.146]);
      const boot=attach(shin,[0,-.412,0]);
      return {s,arm,forearm,hand,thigh,shin,boot};
    });
    const path=new T.CatmullRomCurve3([
      [1.58,near+1],[1.85,far-.9],[2.93,far],[3.85,far-1],
      [3.66,near+1],[2.86,near]
    ].map(([x,z])=>new T.Vector3(side*x,.035,z)),true);
    const length=path.getLength();
    const direction=new T.Vector3();
    return (t:number,eye:T.Vector3)=>{
      const distance=t*(.51+.055*index)+.065*Math.sin(t*2.7+index);
      const u=(distance/length+[.035,.265,.14][index])%1;
      path.getPointAt(u,root.position);
      path.getTangentAt(u,direction);
      const yaw=Math.atan2(direction.x,direction.z);
      root.rotation.y=yaw;
      const phase=distance*2*Math.PI/(.94*scale)+index;
      const sway=Math.sin(phase);
      hips.position.set(.033*sway,.882+.019*Math.cos(phase*2),0);
      chest.rotation.set(.29+index*.049+.047*sway,.128*sway,.09*sway-.065);
      const bearing=Math.atan2(eye.x-root.position.x,eye.z-root.position.z)-yaw;
      head.rotation.set(-.29+.075*Math.cos(phase)+.04*Math.sin(t*7),
        T.MathUtils.clamp(Math.atan2(Math.sin(bearing),Math.cos(bearing)),-.81,.81)+.08*sway,
        .16*side+.115*Math.sin(t*1.77));
      for(const {s,arm,forearm,hand,thigh,shin,boot} of limbs){
        const step=phase+(s===1?0:Math.PI);
        const reach=.233*Math.cos(step);
        const lift=Math.max(0,-Math.sin(step))*(s===side?.076:.032);
        const height=hips.position.y-.084-lift;
        const bend=Math.acos(Math.min(1,Math.hypot(height,reach)/.832));
        thigh.rotation.x=-Math.atan2(reach,height)-bend;
        shin.rotation.x=2*bend;
        boot.rotation.x=-thigh.rotation.x-shin.rotation.x+.12*lift;
        arm.rotation.set(-.86+(s===side?-.41:.23)+.19*s*Math.cos(phase),0,s*.18);
        forearm.rotation.x=-.46+.13*Math.sin(step+.62);
        hand.rotation.set(.72+.18*Math.sin(step-.5),.18*s,.17*s);
      }
    };
  }
  const walkers=[
    walker(0,1,7,13,0x51444a,0xadb09a,1.22),
    walker(1,-1,7.5,15.5,0x766452,0xb7aa97,1.15),
    walker(2,1,16.6,23,0x384853,0xa1ad9d,1.19)
  ];
  return {group,update(t:number,eye:T.Vector3) {
    group.visible=eye.z>6 && eye.y<30;
    if(group.visible) walkers.forEach(move=>move(t,eye));
  },dispose(){
    meshes.forEach(g=>g.dispose());
    contact.dispose();map.dispose();shade.dispose();surface.dispose();eyes.dispose();
  }};
}
