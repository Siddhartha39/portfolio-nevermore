import * as THREE from "three";

// Reuse one tapered, serrated branch mesh throughout the grove. Needle tips
// are separate triangles so the silhouette breaks up even against bright sky.
export function plantGarden(scene: THREE.Scene) {
  let seed = 407;
  const rand = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const vertices: number[] = [];
  for (let j = 0; j < 21; j++) {
    const f = j / 21;
    const y = -.17 * Math.sin(f * Math.PI);
    for (const side of [-1, 1]) {
      const width = (.14 + rand() * .17) * (1 - f);
      vertices.push(0, y, f, side*width, y+rand()*.17-.03, f+.09+rand()*.15,
        0, y+.06, Math.min(1, f+.22));
    }
  }
  const bough = new THREE.BufferGeometry();
  bough.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  bough.computeVertexNormals();
  const bark = new THREE.MeshStandardMaterial({color:0x382b27,roughness:.96});
  const evergreen = new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.92});
  const trunk = new THREE.CylinderGeometry(.034,.36,1,9);
  const trees = [[-16,36],[-20,24],[-18,12],[-24,6],[-26,18],
    [16,36],[20,24],[18,12],[24,6],[26,18],[-12,30],[12,30]];
  const trunks = new THREE.InstancedMesh(trunk,bark,trees.length);
  const branches = new THREE.InstancedMesh(bough,evergreen,trees.length * 96);
  const bud = new THREE.Object3D();
  const color = new THREE.Color();
  trees.forEach(([x,z],i) => {
    const h = 8 + rand()*6;
    bud.position.set(x,h/2,z);
    bud.rotation.set(0,0,0);
    bud.scale.set(1,h,1);
    bud.updateMatrix();
    trunks.setMatrixAt(i,bud.matrix);
    for (let j=0; j<96; j++) {
      const t = j/96;
      const length = h * (.25-.225*t) * (.78+rand()*.41);
      bud.position.set(x,h*(.14+.86*t),z);
      bud.rotation.set(.19-t*.52+rand()*.17,j*2.4+rand()*.33,rand()*.34-.17,"YXZ");
      bud.scale.set(length*1.2,length,length);
      bud.updateMatrix();
      branches.setMatrixAt(i*96+j,bud.matrix);
      branches.setColorAt(i*96+j,color.setHSL(.39+rand()*.046,.31,.072+rand()*.095+t*.041));
    }
  });
  const leaf = new THREE.IcosahedronGeometry(1,0);
  const shrubs = new THREE.InstancedMesh(leaf,evergreen,900);
  for(let j=0;j<900;j++) {
    const s = j%2 ? -1:1;
    bud.position.set(s*(6.55+rand()*2.06),1.17+rand()*.19,7.7+24.5*rand());
    bud.rotation.set(rand(),rand(),rand());
    bud.scale.set(.18+rand()*.22,.24,.33);
    bud.updateMatrix();
    shrubs.setMatrixAt(j,bud.matrix);
    shrubs.setColorAt(j,color.setHSL(.32+rand()*.085,.48,.055+rand()*.063));
  }
  scene.add(trunks,branches,shrubs);
  return {dispose(){
    for (const resource of [trunks,branches,shrubs,bough,trunk,leaf,bark,evergreen]) resource.dispose();
  }};
}
