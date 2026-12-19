import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type XYZ = [number,number,number];
type Resource = {dispose:()=>void};

// Staggered courses with recessed mortar and worn edges. Shared as colour and height maps.
export function masonry(paving=false) {
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=1024;
  const ctx=canvas.getContext("2d")!;
  ctx.fillStyle="#24232a";
  ctx.fillRect(0,0,1024,1024);
  const w=paving?64:128,h=paving?32:64;
  for(let y=0;y<1024;y+=h) for(let x=-(y/h%2)*w/2;x<1024;x+=w) {
    const tone=64+Math.floor(Math.random()*39);
    const gradient=ctx.createLinearGradient(x,y,x,y+h);
    gradient.addColorStop(0,`rgb(${tone+41},${tone+43},${tone+46})`);
    gradient.addColorStop(.12,`rgb(${tone+4},${tone+5},${tone+8})`);
    gradient.addColorStop(.91,`rgb(${tone},${tone},${tone+3})`);
    gradient.addColorStop(1,"#323039");
    ctx.fillStyle=gradient;
    ctx.beginPath();
    ctx.roundRect(x+1,y+1,w-2,h-2,paving?6:3);
    ctx.fill();
  }
  const pixels=ctx.getImageData(0,0,1024,1024);
  for(let i=0;i<pixels.data.length;i+=4) {
    const variation=(Math.random()-.5)*32;
    for(let c=0;c<3;c++) pixels.data[i+c]+=variation;
  }
  ctx.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(paving?1:2,paving?6:3);
  map.anisotropy=4;
  return map;
}

export function createDetails(scene:T.Scene,resources:Resource[],wood:T.Material,brass:T.Material,iron:T.Material,stone:T.Material,roof:T.Material) {
  const pool=new Map<T.Object3D,Map<T.Material,T.BufferGeometry[]>>();
  const own=<R extends Resource>(resource:R)=>{resources.push(resource);return resource;};
  const oak=own(new T.MeshStandardMaterial({color:0x603926,roughness:.48}));
  const limestone=own(new T.MeshStandardMaterial({color:0x737075,roughness:.87}));
  const shadow=own(new T.MeshStandardMaterial({color:0x100d16}));
  const gold=own(new T.MeshStandardMaterial({color:0xbc8c48,metalness:.42,roughness:.38}));
  const lit=own(new T.MeshBasicMaterial({color:0xffd799}));
  const windowMats=[0xffbe69,0x382f3a,0xc77a3b,0xffdb9e,0x695442].map(color=>own(new T.MeshBasicMaterial({color})));
  const linen=own(new T.MeshStandardMaterial({color:0xeac89b,roughness:.93}));
  const lightSources:{position:T.Vector3;power:number}[]=[];
  function add(group:T.Object3D,geo:T.BufferGeometry,mat:T.Material,pos:XYZ,rot:XYZ=[0,0,0]) {
    geo.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]).translate(...pos);
    const materials=pool.get(group)??new Map<T.Material,T.BufferGeometry[]>();
    const list=materials.get(mat)??[];
    list.push(geo);
    materials.set(mat,list);
    pool.set(group,materials);
  }
  function box(group:T.Object3D,mat:T.Material,pos:XYZ,size:XYZ,round=0,rot:XYZ=[0,0,0]) {
    add(group,round?new RoundedBoxGeometry(...size,1,round):new T.BoxGeometry(...size),mat,pos,rot);
  }
  function orb(group:T.Object3D,mat:T.Material,pos:XYZ,r:number) {
    add(group,new T.SphereGeometry(r,12,8),mat,pos);
  }
  // Static relief is combined by material within each fixture, retaining spatial culling.
  function finish() {
    for(const [group,materials] of pool) for(const [material,parts] of materials) {
      const pieces=parts.map(g=>g.index?g.toNonIndexed():g);
      const combined=own(mergeGeometries(pieces));
      group.add(new T.Mesh(combined,material));
      pieces.forEach(g=>g.dispose());
      parts.forEach(g=>{if(g.index)g.dispose();});
    }
    for (const g of fixtures) g.add(chandelierModel.clone());
    pool.clear();
  }
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext("2d")!;
  const gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [stop,alpha] of [[0,1],[.12,.67],[.34,.26],[.68,.064],[1,0]]) gradient.addColorStop(stop,`rgba(255,255,255,${alpha})`);
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,128,128);
  const soft=own(new T.CanvasTexture(canvas));
  const glow=own(new T.SpriteMaterial({map:soft,color:0xff9d43,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.68}));
  const dark=own(new T.MeshBasicMaterial({map:soft,color:0x000000,transparent:true,opacity:.95,depthWrite:false}));
  function halo(group:T.Object3D,pos:XYZ,width:number,height=width) {
    const sprite=new T.Sprite(glow);
    sprite.position.set(...pos);
    sprite.scale.set(width,height,1);
    group.add(sprite);
  }
  function contact(group:T.Object3D,w:number,d:number,y=.014) {
    const plane=new T.Mesh(own(new T.PlaneGeometry(w,d)),dark);
    plane.rotation.x=-Math.PI/2;
    plane.position.y=y;
    group.add(plane);
  }
  function groupAt(x:number,y:number,z:number,angle=0) {
    const group=new T.Group();
    group.position.set(x,y,z);
    group.rotation.y=angle;
    scene.add(group);
    return group;
  }
  function windowBay(g:T.Group,x:number,y:number,z:number,variant:number) {
    const glass=windowMats[variant%windowMats.length];
    box(g,shadow,[x,y,z],[2.31,3.61,.28]);
    box(g,glass,[x,y,z+.15],[1.87,3.4,.046]);
    add(g,new T.CircleGeometry(.935,24,0,Math.PI),glass,[x,y+1.7,z+.171]);
    add(g,new T.TorusGeometry(1.065,.153,6,20,Math.PI),limestone,[x,y+1.7,z+.18]);
    for(const side of [-1,1]) {
      box(g,limestone,[x+side*1.066,y,z+.18],[.24,3.42,.29]);
      add(g,new T.TorusGeometry(.459,.045,5,12,Math.PI),iron,[x+side*.46,y+1.12,z+.21]);
    }
    box(g,iron,[x,y+.46,z+.202],[.105,4.3,.07]);
    for(const dy of [-.63,.25,1.12,1.7]) box(g,iron,[x,y+dy,z+.21],[1.89,.064,.075]);
    box(g,limestone,[x,y-1.84,z+.16],[2.67,.22,.64]);
    if(variant%5===0 || variant%5===3) halo(g,[x,y+.27,z+.44],4,6);
  }
  const front=groupAt(0,0,0);
  function facade() {
    for(const s of [-1,1]) {
      const wing=groupAt(s*24.35,0,0);
      for(let j=0;j<6;j++) {
        const x=-13.75+j*5.5;
        windowBay(wing,x,3.4,2.09,j+(s>0?1:0));
        windowBay(wing,x,9.36,2.09,7-j);
        box(wing,stone,[x+2.75,6.9,2.22],[.52,13.8,.65]);
        box(wing,limestone,[x+2.75,1,2.4],[.86,2,.84]);
        if(j%2===0) {
          // Projecting attic gables with raked slate caps.
          box(wing,stone,[x,15.01,1.02],[4.1,4.25,2.3]);
          const triangle=new T.Shape();
          triangle.moveTo(-2.05,0);triangle.lineTo(2.05,0);triangle.lineTo(0,3.3);triangle.closePath();
          add(wing,new T.ExtrudeGeometry(triangle,{depth:3.7,bevelEnabled:false}),stone,[x,17.12,-1.55]);
          for(const side of [-1,1]) box(wing,roof,[x+side*1.12,18.55,.38],[.24,4.66,4.4],0,[0,0,side*.56]);
          windowBay(wing,x,15.11,2.23,j+2);
        }
      }
      for(const y of [.46,6.53,12.91,13.42]) box(wing,limestone,[0,y,2.13],[36,.19,.55]);
      for(const y of [7.1,12.1,17.15,21.96]) {
        const r=s<0?2.3:2.5;
        const radius=r*(1.08-.08*y/(s<0?24:27));
        add(front,new T.CylinderGeometry(radius+.16,radius+.24,.29,24),stone,[6.2*s,y,1.2]);
        if(y<21) {
          const turret=groupAt(6.2*s,y+2.1,1.2+radius);
          turret.scale.setScalar(.69);
          windowBay(turret,0,0,0,y<10?2:0);
        }
      }
      box(front,stone,[3.65*s,13.25,2.08],[.52,15.6,.63]);
      for(const y of [9.4,14.46,20.7]) box(front,limestone,[3.65*s,y,2.24],[.86,.36,.82]);
      windowBay(front,s*1.33,11.64,2.06,s<0?2:3);
      for(const z of [14,24,35]) {
        const x=s*5.2;
        if(z===35) {
          add(front,new T.CylinderGeometry(.054,.11,3.84,10),iron,[x,1.92,z]);
          orb(front,lit,[x,3.9,z],.19);
        }
        for(const [height,r1,r2] of [[.35,.18,.29],[3.57,.36,.16],[4.29,.09,.46]]) {
          add(front,new T.CylinderGeometry(r1,r2,.32,8),iron,[x,height,z]);
        }
        for(const a of [-.24,.24]) for(const b of [-.24,.24]) box(front,iron,[x+a,3.92,z+b],[.042,.68,.042]);
        orb(front,gold,[x,4.52,z],.074);
        halo(front,[x,3.92,z+.28],3.4);
        lightSources.push({position:new T.Vector3(x,3.87,z),power:24});
      }
      halo(front,[s*3.3,3.76,5.62],3.3);
      halo(front,[s*7,5.8,45.42],3.1);
      lightSources.push({position:new T.Vector3(s*3.3,3.76,5.85),power:37});
    }
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/6;
      box(front,iron,[1.2*Math.sin(a),17.5+1.2*Math.cos(a),2.15],[.09,.29,.055],0,[0,0,-a]);
    }
    for(const y of [14.5,20.45,20.89]) box(front,limestone,[0,y,2.01],[10.46,.22,.64]);
    orb(front,gold,[0,17.5,2.26],.14);
  }
  const hands=[.77,1.09].map((length,i)=>{
    const pivot=groupAt(0,17.5,2.2+i*.03);
    box(pivot,iron,[0,length/2,0],[.11,length,.04]);
    return pivot;
  });
  const drops=new Float32Array(2*12*14*3);
  const jets=own(new T.BufferGeometry());
  const position=new T.BufferAttribute(drops,3);
  position.setUsage(T.DynamicDrawUsage);
  jets.setAttribute("position",position);
  const spray=new T.Points(jets,own(new T.PointsMaterial({size:.058,color:0xb6e0ff,transparent:true,opacity:.7,depthWrite:false})));
  spray.frustumCulled=false;
  scene.add(spray);
  function panel(group:T.Group,w:number,h:number) {
    // Continuous cornice and raised walnut wainscot, batched by finish.
    for(const [y,height,depth] of [[.14,.28,.24],[1.34,.14,.16],[1.48,.11,.22],[h-.47,.18,.17],[h-.25,.26,.32]]) {
      box(group,stain,[0,y,depth/2],[w,height,depth]);
    }
    for(const y of [.29,1.405,h-.57,h-.39]) box(group,gold,[0,y,.122],[w,.032,.085]);
    const count=Math.ceil(w/1.85), span=w/count;
    for(let i=0;i<count;i++) {
      const x=span*(i+.5)-w/2;
      box(group,stain,[x,.78,.023],[span,.99,.045]);
      box(group,walnut,[x,.78,.044],[span-.19,.805,.055]);
      box(group,stain,[x,.78,.073],[span-.295,.71,.023]);
      box(group,walnut,[x-span/2+.045,.78,.069],[.087,1.04,.118]);
    }
  }
  // All fixtures use the same merged geometry. Only the light pool and glow vary.
  const chandelierModel = new T.Group();
  const crystal = own(new T.MeshStandardMaterial({
    color:0xffefcb, emissive:0x67513c, metalness:.24, roughness:.15, flatShading:true,
  }));
  const fire = own(new T.MeshBasicMaterial({color:0xfff3c7}));
  function curve(g:T.Group, mat:T.Material, path:XYZ[], r:number) {
    const arc=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    add(g,new T.TubeGeometry(arc,16,r,6),mat,[0,0,0]);
  }
  // Vertical walnut fibres with drifting growth rings, shared by the door leaves.
  const grainCanvas=document.createElement("canvas");
  grainCanvas.width=512;
  grainCanvas.height=1024;
  const grainCtx=grainCanvas.getContext("2d")!;
  const grain=grainCtx.createImageData(512,1024);
  for(let y=0;y<1024;y++) for(let x=0;x<512;x++) {
    const k=4*(y*512+x);
    const u=x+6*Math.sin(.009*y+x*.017)+2*Math.sin(.026*y+.043*x);
    const v=1+.13*Math.sin(u*.24)+.09*Math.sin(u*.82)+.07*Math.sin(2.5*u)+.18*(Math.random()-.5);
    grain.data.set([151*v,84*v,47*v,255],k);
  }
  grainCtx.putImageData(grain,0,0);
  const walnutMap=own(new T.CanvasTexture(grainCanvas));
  walnutMap.colorSpace=T.SRGBColorSpace;
  walnutMap.anisotropy=4;
  const walnut=own(new T.MeshStandardMaterial({map:walnutMap,bumpMap:walnutMap,bumpScale:.012,roughness:.53}));
  const stain=own(walnut.clone());
  stain.color.set(0x965f4a);
  const bronze=own(new T.MeshStandardMaterial({color:0xd89e52,metalness:.36,roughness:.31,emissive:0x371a07}));
  const amber=own(new T.MeshBasicMaterial({color:0xffb752}));
  function trimPanel(g:T.Group,x:number,y:number,w:number,h:number,z:number) {
    box(g,shadow,[x,y,z],[w,h,.04],.016);
    box(g,walnut,[x,y,z+.031],[w-.105,h-.105,.079],.037);
    box(g,stain,[x,y,z+.063],[w-.23,h-.23,.033],.014);
    for(const s of [-1,1]){
      box(g,bronze,[x+s*(w-.065)/2,y,z+.035],[.023,h-.042,.032]);
      box(g,bronze,[x,y+s*(h-.065)/2,z+.035],[w-.042,.023,.032]);
    }
  }
  function doubleDoor(pivot:T.Group,dir:number,skills=false) {
    const g=new T.Group();
    g.scale.set(dir*(skills?2.89:2.09)/2.09,skills?1.5:1,skills?1.4:1);
    pivot.add(g);
    box(g,walnut,[1.045,2.1,0],[2.09,4.2,.185],.026);
    for(const x of [.102,1.988]) {
      box(g,stain,[x,2.1,.099],[.19,4.19,.086],.022);
      box(g,bronze,[x,2.1,.144],[.018,4.1,.018]);
    }
    for(const y of [.115,1.25,4.085]) box(g,stain,[1.045,y,.103],[1.75,.2,.085],.024);
    for(const x of [.633,1.457]) trimPanel(g,x,.695,.766,.84,.112);
    trimPanel(g,1.045,2.669,1.61,2.565,.108);
    // Pointed lancets with leaded diamonds and an inset brass surround.
    for(const x of [.77,1.32]) {
      for(const [r,bottom,peak,z,mat] of [
        [.264,2.29,3.78,.19,shadow],[.23,2.33,3.72,.199,bronze],[.199,2.37,3.67,.208,amber]
      ] as const) {
        const outline=new T.Shape();
        outline.moveTo(-r,bottom);
        outline.lineTo(-r,3.28);
        outline.quadraticCurveTo(-r,peak-.18,0,peak);
        outline.quadraticCurveTo(r,peak-.18,r,3.28);
        outline.lineTo(r,bottom);
        outline.closePath();
        add(g,new T.ShapeGeometry(outline),mat,[x,0,z]);
      }
      for(const s of [-1,1]) for(let i=0;i<5;i++) {
        box(g,iron,[x,2.48+.204*i,.218],[.022,.444,.023],0,[0,0,s*1.096]);
      }
      box(g,iron,[x,2.935,.222],[.024,1.22,.024]);
      for(let i=0;i<4;i++) orb(g,bronze,[x,2.58+i*.204,.235],.026);
      add(g,new T.TorusGeometry(.082,.017,6,24),iron,[x,3.453,.225]);
    }
    // Forged strap hinges with curled terminals and domed rivets.
    for(const y of [.14,1.25,4.075]) {
      box(g,iron,[.535,y,.171],[1.066,.116,.06],.022);
      box(g,iron,[1.05,y,.173],[.174,.174,.052],.018,[0,0,Math.PI/4]);
      for(const x of [.135,.39,.67,1.05]) orb(g,bronze,[x,y,.202],.033);
      add(g,new T.CylinderGeometry(.057,.057,.262,12),bronze,[.023,y,.16]);
    }
    for(const s of [-1,1]) {
      curve(g,bronze,[[1.045,2.23,.212],[1.045+s*.21,2.1,.215],[1.045+s*.43,2.17,.214],
        [1.045+s*.49,2.05,.213],[1.045+s*.405,2.02,.212]],.022);
    }
    // Knocker, pivot pin and keyhole.
    const k=1.59;
    box(g,iron,[k,1.87,.212],[.247,.61,.065],.032);
    box(g,bronze,[k,1.986,.256],[.235,.235,.046],.02,[0,0,Math.PI/4]);
    orb(g,bronze,[k,1.97,.3],.095);
    add(g,new T.TorusGeometry(.163,.036,12,40),bronze,[k,1.824,.336],[.13,0,0]);
    orb(g,bronze,[k,1.661,.319],.049);
    orb(g,bronze,[k,1.54,.242],.07);
    orb(g,shadow,[k,1.54,.299],.028);
  }
  function porch() {
    const g=groupAt(0,0,0);
    for(const s of [-1,1]) {
      const x=2.32*s;
      box(g,limestone,[x,2.98,2.22],[.42,4.54,.49],.04);
      for(const dx of [-.12,0,.12]) add(g,new T.CylinderGeometry(.06,.06,3.78,12),stone,[x+dx,2.99,2.475]);
      for(const y of [1.01,4.93]) box(g,limestone,[x,y,2.31],[.555,.294,.655],.036);
      for(const y of [1.18,4.76]) box(g,bronze,[x,y,2.32],[.504,.053,.61],.012);
      for(const [y,r,h] of [[.28,.465,.56],[.63,.411,.14],[4.94,.395,.18],[5.15,.46,.235]]) {
        add(g,new T.CylinderGeometry(r,r+.029,h,16),limestone,[s*3.3,y,4.9]);
      }
      for(const y of [.73,4.79]) add(g,new T.CylinderGeometry(.377,.377,.058,16),bronze,[s*3.3,y,4.9]);
      // Lantern cages on the porch columns.
      const lx=s*3.3;
      box(g,iron,[lx,3.76,5.27],[.28,.88,.15],.02);
      add(g,new T.CylinderGeometry(.18,.145,.55,8),lit,[lx,3.76,5.56]);
      for(const y of [3.45,4.07]) add(g,new T.CylinderGeometry(.24,.24,.075,8),bronze,[lx,y,5.56]);
      for(const a of [-1,1]) for(const b of [-1,1]) box(g,iron,[lx+.14*a,3.76,5.56+.14*b],[.033,.61,.033]);
      add(g,new T.ConeGeometry(.313,.258,8),iron,[lx,4.228,5.56]);
      orb(g,bronze,[lx,4.376,5.56],.061);
      halo(g,[lx,3.76,5.79],2.48);
    }
    box(g,stone,[0,5.184,2.32],[5.34,.26,.64],.046);
    box(g,bronze,[0,5.075,2.638],[5.22,.046,.053]);
    box(g,limestone,[0,5.322,2.34],[5.6,.117,.77],.028);
    // Coping lines and a gilded compass rose on the porch pediment.
    for(const s of [-1,1]) {
      box(g,limestone,[1.98*s,6.62,5.381],[4.26,.117,.19],.018,[0,0,-s*.365]);
      box(g,bronze,[1.98*s,6.477,5.386],[4.025,.041,.15],0,[0,0,-s*.365]);
    }
    for(const r of [.432,.506]) add(g,new T.TorusGeometry(r,.027,8,48),bronze,[0,6.56,5.46]);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      add(g,new T.ConeGeometry(.069,i%2?.233:.374,4),bronze,[-.222*Math.sin(a),6.56+.222*Math.cos(a),5.48],[0,0,a]);
    }
    orb(g,lit,[0,6.56,5.5],.087);
    for(let i=0;i<4;i++) {
      box(g,limestone,[0,.214+i*.22,5.959-i*.65],[7.59-i*.4,.083,.12],.018);
    }
    lightSources.push({position:new T.Vector3(0,4.65,4.35),power:14});
  }
  function makeChandelier() {
    const g=chandelierModel;
    for(const [y,r,h] of [[-.1,.64,.2],[-.23,.42,.12],[-.86,.13,1.23],[-1.43,.29,.14],
      [-1.81,.21,.67],[-2.18,.44,.14],[-2.32,.32,.13]]) {
      add(g,new T.CylinderGeometry(r,r*.87,h,24),gold,[0,y,0]);
    }
    for(const [r,y] of [[.52,-.18],[.81,-1.57],[1.47,-2.22],[1.47,-2.31]]) {
      add(g,new T.TorusGeometry(r,.035,6,48),gold,[0,y,0],[Math.PI/2,0,0]);
    }
    for(const [n,r,y] of [[10,1.47,-2.24],[6,.81,-1.57]]) {
      for(let j=0;j<n;j++) {
        const a=2*Math.PI*j/n;
        const p=(length:number,dy:number,angle=a):XYZ=>[Math.sin(angle)*length,y+dy,Math.cos(angle)*length];
        curve(g,gold,[p(.12,0),p(.46*r,-.18),p(.82*r,-.24),p(r,0),p(r,.12)],.039);
        curve(g,brass,[p(.12,.96),p(r*.42,.4),p(.79*r,.13),p(r,0)],.016);
        add(g,new T.CylinderGeometry(.153,.073,.12,14),gold,p(r,.109));
        add(g,new T.CylinderGeometry(.053,.063,.328,12),linen,p(r,.333));
        add(g,new T.SphereGeometry(1,10,8).scale(.062,.125,.062),fire,p(r,.604));
        halo(g,p(r,.594),.94,1.12);
        const chain:XYZ[]=[];
        for(let k=0;k<=8;k++) {
          const d=Math.sin(k*Math.PI/8);
          const point=p(r,-.08-.26*d,a+k*Math.PI/(4*n));
          chain.push(point);
          if(k%2===0) add(g,new T.OctahedronGeometry(.059),crystal,point);
        }
        curve(g,gold,chain,.012);
        add(g,new T.OctahedronGeometry(.079).scale(1,2.55,1),crystal,p(r,-.53,a+Math.PI/n));
      }
    }
    add(g,new T.OctahedronGeometry(.22).scale(1,1.9,1),crystal,[0,-2.73,0]);
  }
  makeChandelier();
  const fixtures:T.Group[]=[];
  function chandelier(x:number, ceiling:number, z:number, power=34) {
    const g=groupAt(x,ceiling,z);
    g.name="Brass and crystal chandelier";
    const scale=ceiling>17 ? 1.16 : .96;
    g.scale.setScalar(scale);
    fixtures.push(g);
    lightSources.push({position:new T.Vector3(x,ceiling-2.18*scale,z),power:power*1.42});
  }
  function stairs(descending:boolean) {
    const n=descending?18:22;
    const run=descending?1:.9, rise=descending?.36:.295;
    const g=descending?groupAt(81.5,0,-104,Math.PI/2):groupAt(42,0,-54.5);
    const runner=own(new T.MeshStandardMaterial({color:0x842636,roughness:.96}));
    for(let i=0;i<n;i++) {
      const y=(descending?.39:.32)+i*rise,z=-run*i;
      box(g,runner,[0,y+.012,z],[4.72,.023,run+.03]);
      box(g,runner,[0,y-rise/2,z+run/2+.034],[4.72,rise+.034,.023]);
      for(const side of [-1,1]) {
        box(g,gold,[side*2.21,y+.027,z],[.058,.009,run]);
        const x=side*4.93;
        add(g,new T.CylinderGeometry(.054,.082,1.42,10),oak,[x,y+.71,z]);
        if(i%3===0) orb(g,gold,[x,y+1.45,z],.13);
      }
    }
    for(const side of [-1,1]) {
      const mid=(n-1)/2;
      box(g,oak,[side*4.93,1.42+(descending?.39:.32)+rise*mid,-mid*run],
        [.193,.17,n*Math.hypot(run,rise)],.052,[Math.atan(rise/run),0,0]);
    }
  }
  function picture(g:T.Group,w:number,h:number,matted:boolean) {
    const border=matted?.155:.045;
    const a=w/2+border, b=h/2+border;
    box(g,shadow,[0,0,-.016],[2*a+.57,2*b+.57,.104]);
    if(matted) box(g,linen,[0,0,.042],[2*a,2*b,.019]);
    // Rebated inner lip, fluted walnut rails and raised gilding on all four edges.
    for(const [offset,size,depth,mat] of [
      [0,.054,.114,gold],[.121,.215,.155,oak],[.072,.047,.197,wood],
      [.186,.033,.196,gold],[.247,.077,.154,wood],
    ] as const) {
      for(const side of [-1,1]) {
        box(g,mat,[0,side*(b+offset),depth/2],[2*(a+offset)+size,size,depth],.015);
        box(g,mat,[side*(a+offset),0,depth/2],[size,2*(b+offset)-size,depth],.015);
      }
    }
    for(const sx of [-1,1]) for(const sy of [-1,1]) {
      const x=sx*(a+.122),y=sy*(b+.122);
      add(g,new T.TorusGeometry(.089,.018,6,16),gold,[x,y,.208]);
      add(g,new T.OctahedronGeometry(.073),gold,[x,y,.213]);
      for(const d of [.18,.26,.34]) {
        orb(g,gold,[x-sx*d,y,.166],.028);
        orb(g,gold,[x,y-sy*d,.166],.028);
      }
    }
    const width=Math.min(2.35,w*.58);
    for(const s of [-1,1]) curve(g,brass,[[s*width*.36,b+.23,0],[s*width*.36,b+.48,.28],[s*width*.36,b+.36,.57]],.03);
    add(g,new T.CylinderGeometry(.112,.112,width,16),gold,[0,b+.36,.57],[0,0,Math.PI/2]);
    box(g,lit,[0,b+.257,.575],[width*.91,.025,.075]);
    halo(g,[0,b+.22,.55],width*1.4,.65);
  }
  function chamber() {
    const g=groupAt(42,6.5,-128);
    for(const r of [1.19,1.35,1.57,2.14,2.46,3.46,3.55]) {
      const y=r<1.6?(r===1.19?1.7:.54):r<2.4?.45:.034;
      add(g,new T.TorusGeometry(r,.036,6,64),gold,[0,y,0],[Math.PI/2,0,0]);
    }
    for(let i=0;i<32;i++) {
      const a=i*Math.PI/16;
      box(g,gold,[Math.sin(a)*3,.028,Math.cos(a)*3],[.05,.03,i%4===0?.69:.23],0,[0,a,0]);
    }
    // Fluted columns in the gaps between the skills displays.
    for(const [x,z] of [[-16,-16],[16,-16],[-16,16],[16,16],[-16.8,0],[16.8,0],[0,-16.8]]) {
      add(g,new T.CylinderGeometry(.43,.57,11.85,16),stone,[x,5.94,z]);
      for(const y of [.31,11.63]) add(g,new T.CylinderGeometry(.78,.84,.61,12),oak,[x,y,z]);
      for(const y of [.64,.87,10.96,11.32]) add(g,new T.CylinderGeometry(.661,.69,.109,16),gold,[x,y,z]);
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4;
        add(g,new T.CylinderGeometry(.061,.084,10,8),limestone,[x+.49*Math.cos(a),5.93,z+.49*Math.sin(a)]);
      }
    }
    const arch=groupAt(42,6.5,-109.57);
    for(const s of [-1,1]) {
      box(arch,oak,[3.13*s,3.25,0],[.38,6.5,.56],.05);
      box(arch,gold,[3.13*s,3.25,.29],[.075,6.5,.05]);
      for(const y of [.37,6.14]) box(arch,gold,[3.13*s,y,0],[.62,.24,.75],.04);
    }
    box(arch,oak,[0,6.45,0],[6.89,.26,.5],.06);
    for(const r of [3.07,3.25]) add(arch,new T.TorusGeometry(r,.064,8,48,Math.PI),gold,[0,6.46,.09]);
  }
  function table(g:T.Group,phone:boolean) {
    contact(g,3.4,3.3);
    box(g,oak,[0,.999,0],[1.39,.39,1.38],.04);
    box(g,wood,[0,1,.7],[1.22,.291,.05],.025);
    box(g,gold,[0,1.188,0],[1.51,.038,1.51]);
    box(g,oak,[0,.224,0],[1.21,.087,1.21],.035);
    for(const s of [-1,1]) {
      orb(g,gold,[s*.363,1,.76],.052);
      for(const z of [-.58,.58]) for(const y of [.107,.715]) {
        orb(g,oak,[s*.58,y,z],.094);
        add(g,new T.CylinderGeometry(.071,.071,.036,12),gold,[s*.58,y+.086,z]);
      }
    }
    const x=phone?-.3:0;
    for(const [y,r] of [[1.81,.38],[2.23,.208]]) add(g,new T.TorusGeometry(r,.017,6,28),gold,[x,y,0],[Math.PI/2,0,0]);
    orb(g,gold,[x,2.28,0],.057);
    halo(g,[x,2.016,.23],1.88);
    const p=new T.Vector3(x,1.93,0);
    lightSources.push({position:g.localToWorld(p),power:5});
    if(phone) for(const s of [-1,1]) orb(g,iron,[.32+s*.221,1.624,.058],.104);
  }
  function bed(g:T.Group,cloth:T.Material) {
    contact(g,7.4,8.4);
    box(g,cloth,[0,1.58,-1.995],[2.94,1.13,.17],.083);
    for(let i=-3;i<=3;i++) for(const y of [1.48,1.87]) orb(g,gold,[i*.39,y,-1.906],.041);
    for(const x of [-1.57,1.57]) for(const z of [-2.14,2.14]) {
      const h=z<0?2.58:1.38;
      add(g,new T.CylinderGeometry(.102,.147,h,14),oak,[x,h/2,z]);
      add(g,new T.CylinderGeometry(.132,.135,.062,14),brass,[x,h-.13,z]);
      orb(g,gold,[x,h+.064,z],.135);
    }
    const quilt=new T.PlaneGeometry(3.88,2.91,64,46);
    const pos=quilt.attributes.position;
    for(let i=0;i<pos.count;i++) {
      const u=pos.getX(i),v=pos.getY(i),edge=Math.max(0,Math.abs(u)-1.448);
      const fold=.033*Math.cos(v*12+u*1.7)*Math.min(1,edge*6);
      const seam=.016*Math.cos(u*15)*Math.cos(v*15);
      pos.setXYZ(i,Math.sign(u)*(Math.min(1.448,Math.abs(u))+.18*Math.tanh(edge*8)+fold),
        1.217+seam+.022*Math.sin(u*5+v)-edge*edge*1.88,.59-v);
    }
    quilt.computeVertexNormals();
    add(g,quilt,cloth,[0,0,0]);
    box(g,linen,[0,1.262,-.743],[3.16,.135,.283],.061);
    box(g,cloth,[0,1.274,1.548],[3.2,.11,.579],.049);
    for(const z of [1.316,1.776]) box(g,linen,[0,1.333,z],[3.112,.018,.056]);
  }
  function dining(x:number,z:number) {
    const g=groupAt(x,0,z);
    contact(g,15,8);
    for(const side of [-1,1]) {
      lightSources.push({position:new T.Vector3(x+side*2.4,2.29,z),power:6});
      halo(g,[side*2.4,2.31,0],2.06);
      for(const dx of [-2.8,0,2.8]) {
        const dz=side*1.025;
        add(g,new T.CylinderGeometry(.445,.36,.057,28),linen,[dx,1.514,dz]);
        add(g,new T.TorusGeometry(.413,.014,6,28),gold,[dx,1.544,dz],[Math.PI/2,0,0]);
        for(const s of [-1,1]) box(g,brass,[dx+.56*s,1.512,dz],[.046,.023,.67],.01);
        add(g,new T.CylinderGeometry(.025,.038,.28,10),gold,[dx+.532,1.631,side*.45]);
        add(g,new T.CylinderGeometry(.144,.065,.22,14),gold,[dx+.532,1.821,side*.45]);
      }
    }
  }
  function television(g:T.Group) {
    contact(g,6,3.6);
    box(g,oak,[0,1.15,0],[3.53,.137,1.37],.054);
    for(const s of [-1,1]) {
      box(g,oak,[s*1.078,.585,.62],[1.053,.935,.075],.035);
      orb(g,gold,[s*.753,.603,.702],.058);
      for(let i=0;i<10;i++) box(g,shadow,[s*1.336,1.69+i*.062,.427],[.118,.027,.027]);
      for(const y of [2.624,2.894]) add(g,new T.CylinderGeometry(.086,.086,.093,18),gold,[s*1.333,y,.451],[Math.PI/2,0,0]);
    }
    for(const y of [.328,.694]) box(g,iron,[0,y,.629],[.975,.25,.073]);
    for(let i=0;i<5;i++) orb(g,i===0?lit:gold,[-.345+.12*i,.694,.671],.027);
  }
  const poolLight=own(new T.MeshBasicMaterial({map:soft,color:0xffa652,transparent:true,opacity:.52,depthWrite:false,blending:T.AdditiveBlending}));
  function display(x:number,z:number) {
    const g=groupAt(x+11.78,4.1,z,-Math.PI/2);
    // Fluted pilasters and lamp niches flank the display, clear of its live surface.
    for(const s of [-1,1]) {
      const px=s*9.17;
      box(g,stain,[px,.89,.012],[.84,9.54,.47]);
      for(const dx of [-.23,0,.23])
        add(g,new T.CylinderGeometry(.092,.095,8.08,10),walnut,[px+dx,.83,.253]);
      for(const y of [-3.48,5.14]) {
        box(g,walnut,[px,y,.12],[1.12,.55,.65],.045);
        for(const offset of [-.24,.24]) box(g,gold,[px,y+offset,.12],[1.21,.06,.73]);
      }
      const lx=s*10.74;
      box(g,stain,[lx,.46,-.052],[.62,2.1,.217],.075);
      box(g,gold,[lx,.43,.076],[.49,.49,.136],.025,[0,0,Math.PI/4]);
      curve(g,bronze,[[lx,.41,.14],[lx,.16,.48],[lx,.23,.68],[lx,.6,.7]],.047);
      add(g,new T.CylinderGeometry(.21,.28,.92,12),lit,[lx,1.09,.7]);
      for(const y of [.61,1.57]) add(g,new T.CylinderGeometry(.31,.31,.096,12),bronze,[lx,y,.7]);
      for(const dx of [-.16,.16]) box(g,bronze,[lx+dx,1.08,.895],[.029,.97,.046]);
      halo(g,[lx,1.11,1.02],2.3,3.1);
      add(g,new T.PlaneGeometry(2.5,6),poolLight,[lx,1.2,-.18]);
    }
    box(g,shadow,[0,0,0],[17.22,6.91,.183],.085);
    for(const s of [-1,1]) {
      box(g,oak,[0,s*3.3,.08],[17.24,.389,.4],.058);
      box(g,gold,[0,s*3.13,.238],[16.78,.065,.094]);
      box(g,oak,[s*8.449,0,.08],[.394,6.54,.4],.054);
      box(g,gold,[s*8.259,0,.239],[.069,6.29,.094]);
    }
    box(g,oak,[0,-3.577,.54],[17.62,.19,1.49],.062);
    box(g,lit,[0,-3.42,.31],[5,.042,.045]);
  }
  const lights=Array.from({length:4},()=>{
    const light=new T.PointLight(0xffb467,0,13,2);
    scene.add(light);
    return {light,target:-1};
  });
  const ranked:number[]=[];
  function update(camera:T.Camera,time:number,litRoom:boolean,outdoors:boolean,dt:number) {
    front.visible=spray.visible=outdoors;
    const now=new Date();
    hands[0].rotation.z=-(now.getHours()+now.getMinutes()/60)*Math.PI/6;
    hands[1].rotation.z=-(now.getMinutes()+now.getSeconds()/60)*Math.PI/30;
    glow.opacity=.61+.046*Math.sin(time*8)+.031*Math.sin(time*13.6);
    if(outdoors) for(let i=0;i<position.count;i++) {
      const u=(i%14/14+time*1.16)%1,a=Math.floor(i/14)*Math.PI/6;
      const r=.89+u*1.18;
      position.setXYZ(i,(i<168?-11.5:11.5)+Math.sin(a)*r,2.594+.51*u-2.45*u*u,20+Math.cos(a)*r);
    }
    position.needsUpdate=outdoors;
    const distance=(i:number)=>lightSources[i].position.distanceToSquared(camera.position);
    if(!ranked.length) lightSources.forEach((_,i)=>ranked.push(i));
    ranked.sort((a,b)=>distance(a)-distance(b));
    const nearest=ranked.slice(0,lights.length);
    for(const slot of lights) {
      if(!nearest.includes(slot.target)) {
        const pick=nearest.find(i=>!lights.some(other=>other.target===i));
        if(pick===undefined) continue;
        slot.target=pick;
        slot.light.position.copy(lightSources[pick].position);
        slot.light.intensity=0;
      }
      const src=lightSources[slot.target];
      const target=litRoom || src.position.z>0 ? src.power*(1+.04*Math.sin(time*6+slot.target)) : 0;
      slot.light.intensity+=(target-slot.light.intensity)*(1-Math.exp(-8*dt));
    }
  }
  return {porch,doubleDoor,trimPanel,walnut,facade,finish,stairs,chamber,chandelier,dining,contact,table,bed,display,picture,panel,television,update,halo,lightSources};
}
