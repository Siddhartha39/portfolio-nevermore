import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Point = [number, number, number];
// Height, width radius, depth radius, forward offset, lateral offset.
type Ring = [number, number, number, number, number?];

export function createWitchRider() {
  const root = new THREE.Group();
  const head = new THREE.Group();
  head.position.set(0, .94, -.33);
  root.add(head);
  const materials: THREE.MeshStandardMaterial[] = [];
  function surface(color: string, roughness = .83, metalness = 0) {
    const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide });
    materials.push(mat);
    return mat;
  }
  const wool = surface("#241d38");
  const velvet = surface("#542049");
  const felt = surface("#19162a");
  const leather = surface("#281c23", .47);
  const gold = surface("#db9c48", .36, .58);
  const skin = surface("#c78870", .65);
  const lips = surface("#80374a");
  const hair = surface("#311c21", .52);
  const copper = surface("#67362b", .55);
  const ivory = surface("#e7cabb");
  const gem = surface("#258879", .23, .24);
  gem.emissive.set("#07423a");

  // Batch the sculpted details by material so individual curls and seams cost no extra draws.
  const meshes: THREE.Mesh[] = [];
  let parent = root;
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  function add(geo: THREE.BufferGeometry, mat: THREE.Material) {
    const list = batches.get(mat) ?? [];
    geo.deleteAttribute("uv");
    list.push(geo);
    batches.set(mat, list);
  }
  function flush() {
    for (const [mat, pieces] of batches) {
      const mesh = new THREE.Mesh(mergeGeometries(pieces), mat);
      parent.add(mesh);
      meshes.push(mesh);
      pieces.forEach(piece => piece.dispose());
    }
    batches.clear();
  }
  function oval(center: Point, scale: Point, mat: THREE.Material, tilt = 0) {
    add(new THREE.SphereGeometry(1, 16, 12).scale(...scale).rotateZ(tilt).translate(...center), mat);
  }
  function strand(points: Point[], radius: number, mat: THREE.Material, taper = 0) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const segments = points.length * 3;
    const geo = new THREE.TubeGeometry(curve, segments, radius, 8);
    if (taper) {
      const pos = geo.attributes.position;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const center = curve.getPointAt(t);
        for (let j = 0; j <= 8; j++) {
          const k = i * 9 + j;
          const v = new THREE.Vector3().fromBufferAttribute(pos, k).lerp(center, t*t*taper);
          pos.setXYZ(k, v.x, v.y, v.z);
        }
      }
      geo.computeVertexNormals();
    }
    add(geo, mat);
  }
  function loft(rows: Ring[], mat: THREE.Material, folds = 0, wave = 0) {
    const points: number[] = [], indices: number[] = [];
    const n = 48;
    rows.forEach(([y, rx, rz, z, x = 0], i) => {
      for (let j = 0; j < n; j++) {
        const a = j * 2 * Math.PI / n;
        const r = 1 + folds * (1 - i / rows.length) * Math.cos(10*a + i*.24);
        points.push(x + rx*r*Math.sin(a), y + wave*rx*(Math.sin(2*a)+.45*Math.cos(3*a)), z + rz*r*Math.cos(a));
        if (i) {
          const k = i*n + j, next = i*n + (j+1)%n;
          indices.push(k-n, next-n, k, next-n, next, k);
        }
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    add(geo, mat);
  }

  // A low seat, bent knees and tucked heels straddle the shaft along -Z.
  loft([[-.36,.4,.49,.02],[-.31,.395,.48,.01],[-.12,.36,.42,-.04],
    [.07,.32,.36,-.06],[.18,.26,.26,0],[.32,.16,.15,-.035]], wool, .085, .08);
  loft([[.17,.23,.23,0],[.27,.18,.16,-.04],[.37,.15,.14,-.075],
    [.53,.19,.16,-.15],[.66,.225,.17,-.21],[.73,.245,.13,-.24],
    [.79,.115,.095,-.27],[.8,0,0,-.27]], wool);
  loft([[.27,.19,.17,-.04],[.34,.169,.154,-.065],[.38,.158,.149,-.08]], leather);
  oval([0,.32,-.229],[.062,.044,.014],gold);
  oval([0,.32,-.242],[.035,.028,.01],gem);
  strand([[0,.72,-.24],[0,.84,-.3],[0,.94,-.33]],.078,skin);
  loft([[.68,.25,.165,-.22],[.75,.24,.159,-.25],[.8,.15,.13,-.27],[.85,.115,.108,-.285]],velvet,.05);
  oval([0,.75,-.414],[.043,.05,.02],gold);
  oval([0,.75,-.432],[.028,.035,.015],gem);
  for (const s of [-1,1]) {
    const x = .236*s;
    loft([[-.67,.061,.07,.015,x],[-.56,.065,.07,.01,x],[-.38,.085,.094,-.06,x],
      [-.24,.098,.1,-.12,x],[-.15,.087,.09,-.16,x]],leather);
    oval([x,-.665,-.069],[.075,.074,.164],leather);
    oval([x,-.72,-.068],[.078,.024,.166],felt);
    oval([x,-.737,.031],[.061,.041,.059],leather);
    loft([[-.573,.069,.075,.009,x],[-.55,.069,.075,.009,x]],gold);
    const grip = s < 0 ? -.73 : -.56;
    const elbow: Point = [s*.26,.41,-.31];
    const wrist: Point = [s*.065,.106,grip];
    oval([s*.211,.666,-.232],[.103,.119,.121],velvet);
    strand([[s*.207,.69,-.24],[s*.247,.55,-.25],elbow],.091,wool,.19);
    oval(elbow,[.077,.08,.077],wool);
    strand([elbow,[s*.19,.27,(grip-.31)/2],wrist],.075,wool,.34);
    strand([[s*.112,.16,grip+.051],wrist],.066,leather);
    strand([[s*.112,.16,grip+.051],[s*.102,.149,grip+.041]],.068,gold);
    oval([s*.048,.068,grip],[.068,.063,.075],leather);
    for(let f=-1; f<=1; f++) {
      const z = grip + f*.033;
      strand([[s*.049,.086,z],[0,.097,z],[-s*.061,.067,z],[-s*.085,.013,z]],.019,leather,.25);
    }
    strand([[s*.23,.725,-.31],[s*.15,.745,-.386],[0,.74,-.417]],.009,gold);
  }
  flush();

  parent = head;
  loft([[-.142,.015,.025,-.035],[-.121,.068,.084,-.035],[-.072,.108,.112,-.017],
    [-.012,.13,.132,0],[.055,.136,.131,.006],[.118,.116,.12,.01],[.17,.02,.02,.01]],skin);
  loft([[-.059,.019,.016,-.132],[-.045,.022,.026,-.137],[.02,.012,.013,-.125]],skin);
  strand([[-.036,-.08,-.122],[0,-.084,-.13],[.036,-.08,-.122]],.007,lips);
  for(const s of [-1,1]) {
    oval([s*.128,-.023,0],[.022,.038,.023],skin);
    oval([s*.139,-.077,0],[.012,.03,.012],gold);
    oval([s*.054,.002,-.12],[.03,.012,.009],ivory,s*.1);
    oval([s*.052,.002,-.129],[.011,.011,.005],hair);
    oval([s*.049,.006,-.134],[.003,.003,.002],ivory);
    strand([[s*.023,.002,-.13],[s*.055,.014,-.129],[s*.092,.01,-.105]],.004,felt,.65);
    strand([[s*.022,.037,-.135],[s*.059,.047,-.124],[s*.093,.034,-.103]],.007,hair,.65);
  }
  oval([0,.038,.063],[.157,.154,.134],hair);
  for(let i=0;i<25;i++) {
    const a = (i/24-.5)*3.95;
    const x = .136*Math.sin(a), z = .146*Math.cos(a);
    const curl = .029*Math.sin(5*i);
    strand([[x,.08,z],[x*1.09,-.068,z+.034],[x*1.17+curl,-.145,z+.205],
      [x*1.5,-.192+curl,z+.34],[x*1.6+curl,-.23,z+.49+.09*Math.cos(i)]],
      .032,i%4 === 1 ? copper : hair,.985);
  }
  // Curled felt brim, pleated crown, garnet ribbon and brass piping.
  loft([[.092,.148,.154,0],[.09,.32,.31,0],[.075,.448,.424,.01],
    [.091,.452,.426,.01],[.107,.32,.31,0],[.112,.15,.154,0]],felt,0,.083);
  loft([[.078,.453,.427,.01],[.085,.454,.428,.01]],gold,0,.083);
  loft([[.1,.198,.195,0],[.2,.177,.171,.012],[.23,.176,.163,.022],
    [.25,.154,.149,.026],[.34,.144,.133,.053,.012],[.46,.102,.102,.075,.048],
    [.56,.071,.072,.114,.092],[.619,.043,.046,.17,.144],
    [.616,.022,.024,.245,.2],[.56,0,0,.323,.235]],felt,.032);
  loft([[.11,.201,.197,0],[.19,.185,.18,.011]],velvet);
  loft([[.183,.188,.183,.009],[.195,.185,.18,.011]],gold);
  oval([0,.149,-.191],[.048,.044,.014],gold);
  oval([0,.149,-.205],[.03,.03,.011],gem);
  flush();

  // The shoulder edge stays fixed. Wind travels down the folds with a lag at the hem.
  const capeGeo = new THREE.PlaneGeometry(1,1,32,22);
  const cape = new THREE.Mesh(capeGeo,velvet);
  cape.frustumCulled = false;
  root.add(cape);
  meshes.push(cape);
  for(const mesh of meshes) mesh.userData.isBroom = true;
  const pos = capeGeo.attributes.position;
  function update(time: number, flight: boolean, bank: number) {
    head.rotation.set(.035*Math.sin(time*1.7), -.19*Math.sin(time*.86)-bank*.6, -bank*.38);
    const wind = time*(flight ? 5.6 : 2.1);
    for(let i=0; i<pos.count; i++) {
      const u = (i%33)/16-1;
      const v = Math.floor(i/33)/22;
      const ripple = Math.sin(5*Math.PI*u + .7*Math.sin(wind-4*v));
      const length = v*(1.64-.19*u*u+.039*ripple);
      const lift = Math.sin(wind-6*v+u)*v*(flight ? .112 : .042);
      pos.setXYZ(i,
        u*(.221+.26*v)+v*v*(bank+.062*Math.sin(wind-4*v)),
        .734-.053*u*u-length*(flight ? .235 : .39)+.095*v*v+lift+(.012+.042*v)*ripple,
        -.175+.073*(1-u*u)+length);
    }
    pos.needsUpdate = true;
    capeGeo.computeVertexNormals();
  }
  update(0,false,0);
  return { root, meshes, update, dispose() {
    meshes.forEach(mesh => mesh.geometry.dispose());
    materials.forEach(mat => mat.dispose());
  }};
}
