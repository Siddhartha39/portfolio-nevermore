import * as T from "three";

// Local +Z points towards the nose. The stride is measured in travelled world units.
export function createCorridorCat() {
  const cat = new T.Group();
  const body = new T.Group(), head = new T.Group();
  cat.add(body);
  body.add(head);
  head.position.set(0,.746,.56);
  const ball = new T.SphereGeometry(1,18,12);
  const ear = new T.ConeGeometry(1,1,4);
  const whisker = new T.CylinderGeometry(.001,.003,1,5);
  const mats: T.Material[] = [];
  function coat(color:string) {
    const mat = new T.MeshStandardMaterial({color,roughness:.93});
    mats.push(mat);
    return mat;
  }
  const fur=coat("#554941"), stripe=coat("#231e20"), cream=coat("#e6d6be");
  const pink=coat("#ae7771"), nose=coat("#5e3639"), iris=coat("#c1b54c");
  iris.emissive.set("#594717");
  const pupil=coat("#110f12"), pearl=coat("#ffffff");
  const collar=coat("#8c2226"), brass=coat("#d39e43");
  type XYZ=[number,number,number];
  function part(parent:T.Group,mat:T.Material,p:XYZ,size:XYZ,geo:T.BufferGeometry=ball) {
    const m=new T.Mesh(geo,mat);
    m.position.set(...p);
    m.scale.set(...size);
    parent.add(m);
    return m;
  }
  part(body,fur,[0,.55,0],[.198,.22,.575]);
  part(body,fur,[0,.565,-.35],[.212,.241,.27]);
  part(body,fur,[0,.62,.368],[.185,.199,.274]).rotation.x=-.35;
  part(body,cream,[0,.544,.469],[.125,.177,.105]);
  for(let i=-3;i<=3;i++) {
    const z=i*.112;
    part(body,stripe,[0,.656-.045*i*i/9,z],[.186,.122,.036]).rotation.x=i*.12;
  }
  part(body,collar,[0,.683,.461],[.171,.045,.146]).rotation.x=-.52;
  part(body,brass,[0,.591,.598],[.035,.04,.035]);
  part(head,fur,[0,0,0],[.195,.172,.175]);
  part(head,cream,[0,-.093,.137],[.088,.055,.06]);
  part(head,nose,[0,-.035,.208],[.031,.021,.022]);
  const eyes:T.Mesh[]=[];
  for(const side of [-1,1]) {
    part(head,cream,[side*.045,-.063,.163],[.063,.047,.053]);
    const outer=part(head,fur,[side*.123,.167,-.025],[.11,.216,.089],ear);
    outer.rotation.set(-.15,.77,-side*.27);
    part(head,pink,[side*.124,.176,.021],[.07,.149,.049],ear).rotation.copy(outer.rotation);
    eyes.push(part(head,iris,[side*.081,.018,.146],[.043,.033,.029]),
      part(head,pupil,[side*.08,.018,.171],[.012,.029,.007]),
      part(head,pearl,[side*.071,.032,.177],[.007,.007,.006]));
    for(let j=0;j<3;j++) {
      part(head,stripe,[side*(.021+j*.042),.108,.105-j*.008],[.012,.055,.025]).rotation.z=-side*.28;
      part(head,cream,[side*.171,-.052-j*.018,.194],[1,.21,1],whisker).rotation.z=side*(1.36+j*.2);
    }
  }
  const tail:T.Group[]=[];
  let anchor=body;
  for(let i=0;i<13;i++) {
    const joint=new T.Group();
    anchor.add(joint);
    if(i===0) joint.position.set(0,.645,-.53);
    else joint.position.z=-.076;
    const r=.061-.0018*i;
    part(joint,i%3===0 || i>10 ? stripe:fur,[0,0,-.039],[r,r,.069]);
    tail.push(joint);
    anchor=joint;
  }
  const legs: {x:number;z:number;front:boolean;phase:number;upper:T.Mesh;lower:T.Mesh;paw:T.Mesh}[]=[];
  for(const side of [-1,1]) for(const front of [true,false]) {
    const x=side*.12, z=front?.36:-.37;
    legs.push({x,z,front,phase:(side>0?.5:0)+(front?.26:0),
      upper:part(cat,fur,[x,0,z],[.084,1,.104]),
      lower:part(cat,fur,[x,0,z],[.05,1,.055]),
      paw:part(cat,cream,[x,0,z],[.061,.049,.099])});
  }
  // A continuous loop with rounded turns, clear of the wall furniture and door swings.
  const path=new T.CatmullRomCurve3([
    [1.8,-14],[1.6,-8],[.8,-4],[-1,-3],[-2,-5],[-1.6,-13],
    [-1.5,-19],[3,-20],[12,-19.4],[21,-19.4],[33,-19.4],[40,-21],
    [40,-30],[40,-44],[42,-49],[44,-46],[44,-29],[43,-18],[39,-16],
    [28,-16],[14,-16],[6,-16],
  ].map(([x,z])=>new T.Vector3(x,0,z)),true,"centripetal");
  path.arcLengthDivisions=1200;
  const length=path.getLength();
  const point=new T.Vector3(), tangent=new T.Vector3();
  function bone(mesh:T.Mesh,y:number,z:number,ey:number,ez:number) {
    mesh.position.y=(y+ey)/2;
    mesh.position.z=(z+ez)/2;
    mesh.scale.y=Math.hypot(ey-y,ez-z)/2+.044;
    mesh.rotation.x=Math.atan2(ez-z,ey-y);
  }
  function update(t:number) {
    const distance=1.55*t+.22*Math.sin(1.3*t);
    const u=(distance%length)/length;
    path.getPointAt(u,point);
    path.getTangentAt(u,tangent);
    cat.position.copy(point);
    cat.rotation.y=Math.atan2(tangent.x,tangent.z);
    const stride=distance/1.04;
    const bob=.017*Math.sin(stride*4*Math.PI);
    body.position.y=bob;
    head.rotation.set(-.04+.035*Math.sin(stride*6.283),.24*Math.sin(t*1.65),.042*Math.sin(2*t));
    const blink=1-.94*Math.pow(Math.max(0,Math.cos(t*1.42)),220);
    eyes.forEach((eye,i)=>eye.scale.y=[.033,.029,.007][i%3]*blink);
    tail.forEach((joint,i)=>{
      joint.rotation.x=(i===0?.64:i<8?.125:.235)+.026*Math.sin(t*2-i*.34);
      joint.rotation.y=.085*Math.sin(2.4*t-i*.28);
    });
    for(const leg of legs) {
      const phase=(stride+leg.phase)%1;
      const swing=Math.max(0,(phase-.56)/.44);
      const dz=swing ? -.2912*Math.cos(swing*Math.PI) : .2912-phase*1.04;
      const footY=.05+.119*Math.sin(swing*Math.PI), footZ=leg.z+dz;
      const hipY=.563+bob;
      const kneeZ=leg.z+dz*.45+(leg.front?-.102:.145);
      const kneeY=(hipY+footY)*.5;
      bone(leg.upper,hipY,leg.z,kneeY,kneeZ);
      bone(leg.lower,kneeY,kneeZ,footY,footZ);
      leg.paw.position.set(leg.x,footY,footZ+.035);
    }
  }
  update(0);
  return {cat,update,dispose(){
    ball.dispose();ear.dispose();whisker.dispose();mats.forEach(m=>m.dispose());
  }};
}
