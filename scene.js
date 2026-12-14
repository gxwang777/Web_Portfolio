import * as THREE from './node_modules/three/build/three.module.js';

import { projectCover, thumbnail } from './projects.js';

const modelColors = { u10:0xae8070, bao5:0x50738a, tai3:0x262a30, u7:0x8298ac, qinl:0x9eabb9, models:0xb4a178, magicdog:0x9699a4, racing:0xb2b5bb, compact:0x9ca0a4, magichand:0xc0c3c8, 'robot-arm':0x9099a7 };

const cube = new THREE.BoxGeometry(1,1,1);
const wheel = new THREE.CylinderGeometry(.5,.5,1,10);
const materials = new Map();
const ink = 0x172436;
const glass = 0x274363;
const white = 0xe8fcff;
const gold = 0xffc276;
const cyan = 0x64f5da;

function part(parent,color,x,y,z,w,h,d,geometry=cube) {
  if (!materials.has(color)) materials.set(color,new THREE.MeshLambertMaterial({color}));
  const mesh = new THREE.Mesh(geometry,materials.get(color));
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  parent.add(mesh);
  return mesh;
}

// Length, width, beltline, roof, axle spacing, tire diameter, glazing ends, paint.
const profiles = {
  u10: [4.23,1.76,1.01,1.48,2.85,.86,-1.86,1.35,0xd2a98f],
  bao5:[3.85,1.83,1.17,1.92,2.58,.95,-1.84,1.06,0x5385ab],
  tai3:[3.65,1.82,1.13,1.78,2.42,.92,-1.73,1.13,0x273135],
  u7:[4.12,1.74,.91,1.36,2.69,.83,-1.8,1.09,0x91b7df],
  qinl:[3.95,1.69,.95,1.43,2.51,.77,-1.57,1.02,0xd5e4ea],
  'mini-gt':[3.3,1.85,.86,1.35,2.29,.9,-1.58,1.29,0xe7e9eb],
  'polestar-coupe':[4.04,1.86,.85,1.27,2.83,.94,-1.75,1.1,0xb6bbca],
  'honda-survivor':[3.79,1.95,1.17,1.66,2.64,1.08,-1.78,1.21,0xd3224e]
};

function car(g,id) {
  const [l,w,b,h,ax,d,rear,front,c]=profiles[id];
  const box=id==='bao5', tai=id==='tai3', wild=id==='honda-survivor';
  const off=box||tai||wild, gt=id==='mini-gt', limo=id==='u10';
  const trim=0x202632, window=0x18293b, alloy=0xb9c5d0, red=0xff2738;
  const nose=l/2, low=off?.39:.24;
  part(g,trim,0,low,0,l-.12,.22,w-.09);
  part(g,c,0,(low+b)/2,0,l,b-low,w-.16);
  part(g,c,0,b-.17,0,l-.22,.33,w);
  part(g,c,0,b+.01,0,l-.33,.08,w-.22);
  // Stepped glasshouse. Each layer retreats independently at the two ends.
  const n=off?6:7;
  const highlight=new THREE.Color(c).lerp(new THREE.Color(0xffffff),.23).getHex();
  const shade=new THREE.Color(c).multiplyScalar(.63).getHex();
  for(let i=0;i<n;i++){
    const t=i/n, a=rear+t*(box?.08:tai?.3:limo?.95:.87), z=front-t*(box?.31:off?.55:.85);
    part(g,i===n-1 && !box ? 0x233141 : window,(a+z)/2,b+(i+.5)*(h-b)/n,0,z-a,(h-b)/n,w-.17-t*.26);
    for(const side of [-1,1]){
      const edge=side*(w-.17-t*.26)/2;
      const y=b+(i+.5)*(h-b)/n;
      part(g,off?trim:highlight,a+.035,y,edge,.08,(h-b)/n,.055);
      part(g,off?trim:c,z-.04,y,edge,.085,(h-b)/n,.055);
    }
  }
  const roofBack=rear+(box?.08:tai?.3:.8),roofEnd=front-(box?.31:off?.55:.85);
  part(g,box||tai||wild||gt?trim:c,(roofBack+roofEnd)/2,h,0,roofEnd-roofBack,.085,w-.4);
  if(limo||id==='u7') part(g,window,-.19,h+.05,0,limo?1.22:1.06,.025,w-.56);
  part(g,trim,nose,.56,0,.045,limo?.67:.24,w-.4);
  if(limo||box) for(let j=-3;j<=3;j++) part(g,alloy,nose+.04,.64,j*.12,.05,.54,.043);
  part(g,red,-nose,b-.1,0,.055,.092,w-.16);
  for(const s of [-1,1]){
    const side=s*w/2;
    part(g,off?trim:c,0,low+.15,side*.94,ax-d+.09,.29,.15);
    part(g,off?alloy:trim,0,low,side,ax-d+.06,.065,.1);
    part(g,highlight,0,b-.044,side,l-.34,.033,.035);
    if(!gt && !wild){
      for(const x of [-.86,.16]) part(g,shade,x,b-.15,side,.17,.043,.034);
    }
    if(!off) part(g,shade,0,low+.078,side,ax-d+.06,.062,.054);
    part(g,c,front-.23,b+.12,side,.22,.12,.22);
    part(g,white,nose-.02,b-.12,s*.56,.12,box?.21:.074,gt?.26:.43);
    part(g,red,-nose+.11,b-.12,s*(w/2-.07),.29,.115,.12);
    if(box||tai){
      part(g,trim,-.39,h+.09,s*.56,1.91,.08,.08);
      for(const x of [-1.14,-.19]) part(g,trim,x,(h+b)/2,s*(w/2-.14),.1,h-b,.14);
    }
    if(id==='u7') part(g,white,nose,.67,s*.74,.06,.31,.065);
    if(gt){
      part(g,trim,nose,.64,s*.53,.14,.46,.46,wheel).rotation.z=Math.PI/2;
      part(g,white,nose+.08,.64,s*.53,.28,.05,.28,wheel).rotation.z=Math.PI/2;
    }
    for(const x of [-ax/2,ax/2]){
      const z=side-(off?.01:.05)*s;
      const disc=(r,depth,offset,color)=>part(g,color,x,d/2,z+s*offset,r,depth,r,wheel).rotateX(Math.PI/2);
      if(off) part(g,trim,x,d+.01,z,1.08*d,.14,.29);
      disc(d,.32,0,0x11161c);
      disc(d*(off?.57:.73),.045,.166,limo?0x77665e:alloy);
      disc(d*.44,.05,.19,trim);
      if(!off){
        for(let i=0;i<3;i++){
          part(g,limo?0xceae95:alloy,x,d/2,z+s*.219,.05,d*.57,.023).rotation.z=i*Math.PI/3;
        }
      }
      disc(d*.18,.05,.227,alloy);
    }
  }
  if(box||tai){
    part(g,trim,-nose-.12,.96,0,.31,.89,.92);
    part(g,c,-nose-.29,.96,0,.07,.71,.76);
  }
  if(wild||gt) part(g,trim,-nose+.1,b+.38,0,.28,.12,w+.13);
}

// Keep each model pickable as a single group while batching its voxel pieces.
function batchModel(group,material){
  const batches=new Map();
  group.updateMatrixWorld(true);
  const inverse=group.matrixWorld.clone().invert();
  group.traverse(mesh=>{
    if(!mesh.isMesh) return;
    if(!batches.has(mesh.geometry)) batches.set(mesh.geometry,[]);
    batches.get(mesh.geometry).push(mesh);
  });
  group.clear();
  for(const [geometry,pieces] of batches){
    const batch=new THREE.InstancedMesh(geometry,material,pieces.length);
    pieces.forEach((mesh,i)=>{
      batch.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld));
      batch.setColorAt(i,mesh.material.color);
    });
    group.add(batch);
  }
}

function printer(g,c) {
  // Open-frame FDM printer with a build plate, gantry and filament spool.
  part(g,ink,0,.16,0,2.75,.32,2.13);
  part(g,c,0,.29,.99,2.65,.14,.14);
  part(g,0x52657b,0,.43,.21,1.80,.12,1.45);
  part(g,ink,0,.51,.21,1.70,.06,1.35);
  for (const x of [-1.14,1.14]) {
    part(g,c,x,1.31,-.34,.20,2.06,.24);
    part(g,ink,x,1.35,-.20,.08,1.93,.05);
  }
  part(g,c,0,2.31,-.34,2.47,.21,.29);
  part(g,0x728294,0,1.55,-.24,2.22,.11,.13);
  part(g,ink,.20,1.55,-.01,.39,.38,.42);
  part(g,c,.20,1.58,.22,.26,.20,.05);
  part(g,gold,.20,1.32,.09,.09,.12,.09);
  for (let layer=0;layer<4;layer++) {
    part(g,0xe1a650,.22,.58+layer*.083,.22,.73-layer*.08,.075,.54-layer*.065);
  }
  part(g,ink,-.62,2.49,-.34,.14,.33,.21);
  for (const [z,depth,color] of [[-.34,.20,0x7a9eab],[-.21,.07,ink],[-.47,.07,ink]]) {
    part(g,color,-.62,2.70,z,.68,depth,.68,wheel).rotation.x=Math.PI/2;
  }
  part(g,0x7a9eab,-.62,2.7,-.17,.22,.045,.22,wheel).rotation.x=Math.PI/2;
  part(g,ink,.83,.43,.95,.54,.23,.23);
  part(g,cyan,.79,.44,1.08,.29,.10,.035);
}

// Faceted actuator housings share the low-poly cylinder used by the wheels.
function actuator(g,x,y,z,r,depth,color) {
  part(g,color,x,y,z,r,depth,r,wheel).rotation.x=Math.PI/2;
}

function dog(g,c) {
  const shell=0xd2d1e3, graphite=0x36384d;
  part(g,graphite,0,1.65,0,2.3,.59,.82);
  part(g,c,0,1.73,0,2.28,.56,.93);
  part(g,shell,0,2,0,1.97,.12,.77);
  // Raised lidar tower and lens at the nose, two splayed aerials aft.
  part(g,ink,1.14,1.74,0,.32,.56,.67);
  part(g,shell,1.28,1.68,0,.15,.38,.54);
  part(g,ink,1.37,1.68,0,.06,.16,.16);
  part(g,cyan,1.41,1.68,0,.03,.06,.06);
  part(g,graphite,.93,2.07,0,.52,.21,.52);
  part(g,ink,.93,2.29,0,.46,.32,.46,wheel);
  part(g,shell,.93,2.46,0,.51,.07,.51,wheel);
  for(const s of [-1,1]) {
    part(g,graphite,-.78,2.30,s*.23,.055,.63,.055).rotation.x=s*.58;
    part(g,graphite,0,1.73,s*.47,.81,.26,.04);
    part(g,cyan,-.28,1.78,s*.5,.14,.06,.02);
    for(const x of [-.92,.92]){
      actuator(g,x,1.65,s*.57,.50,.35,graphite);
      actuator(g,x,1.65,s*.80,.62,.29,shell);
      actuator(g,x,1.65,s*.96,.40,.06,c);
      part(g,c,x-.23,1.29,s*.80,.30,.91,.27).rotation.z=-.56;
      actuator(g,x-.45,.94,s*.80,.29,.31,ink);
      part(g,graphite,x-.23,.59,s*.8,.17,.84,.18).rotation.z=.56;
      part(g,shell,x-.21,.56,s*.89,.09,.7,.055).rotation.z=.56;
      part(g,c,x,.22,s*.8,.19,.28,.21);
      part(g,ink,x,.08,s*.8,.29,.16,.27);
    }
  }
}

function humanoid(g,c,id) {
  const racing=id==='racing', shell=racing?0xc4c7d2:0xe6ebef, joint=0x252a33;
  const hip=racing?1.66:1.40;
  const chest=hip+.69;
  part(g,joint,0,hip,0,.72,.27,.39);
  part(g,c,0,hip+.24,0,.45,.27,.37);
  part(g,joint,0,chest,0,.68,.72,.47);
  part(g,shell,0,chest+.18,0,.92,.39,.54);
  part(g,joint,0,chest+.49,0,.24,.31,.24);
  if(racing){
    // Suspended disc above the split racing chest shell.
    part(g,shell,0,chest+.76,0,.72,.10,.52,wheel);
    part(g,joint,0,chest+.77,.19,.16,.13,.2);
    for(const s of [-1,1]){
      part(g,c,s*.20,chest+.59,0,.055,.37,.06).rotation.z=-s*.3;
      part(g,shell,s*.25,chest,.19,.29,.7,.22).rotation.z=-s*.24;
      part(g,ink,s*.20,chest+.17,.31,.48,.08,.05).rotation.z=s*.63;
    }
  } else {
    part(g,shell,0,chest+.78,0,.56,.55,.5);
    part(g,shell,0,chest+1.07,0,.42,.08,.39);
    part(g,ink,0,chest+.79,.14,.58,.35,.31);
    part(g,glass,0,chest+.67,.25,.37,.19,.13);
    part(g,shell,0,chest-.10,0,.64,.36,.48);
    actuator(g,0,chest+.16,.28,.23,.07,ink);
    actuator(g,0,chest+.16,.32,.09,.02,glass);
  }
  for(const s of [-1,1]){
    const x=s*(racing?.39:.26);
    part(g,joint,x,hip,0,.31,.29,.40);
    part(g,shell,x,hip*.77,0,racing?.19:.31,hip*.41,.33);
    part(g,c,x,hip*.82,-.11,.22,hip*.25,.21);
    part(g,joint,x,hip*.51,.02,.26,.27,.31);
    part(g,racing?joint:shell,x,hip*.29,-.03,racing?.14:.22,hip*.35,.23);
    part(g,joint,x,.15,0,.18,.21,.21);
    part(g,racing?joint:c,x,.06,.11,.26,.12,.52);
    part(g,joint,s*.54,chest+.2,0,.27,.29,.32);
    part(g,shell,s*.64,chest+.03,0,.24,.49,.35).rotation.z=-s*(racing?.35:.14);
    part(g,joint,s*.69,chest-.28,0,.2,.32,.25);
    part(g,racing?joint:shell,s*.70,chest-.54,.07,.21,.39,.27).rotation.x=-.3;
    part(g,joint,s*.70,chest-.82,.18,.18,.25,.25);
  }
}

function product(g,c,kind) {
  const shell=0xd7dde6, joint=0x191e29;
  if(kind==='hand'){
    // Palm facing up, recessed wrist socket, four segmented fingers and thumb.
    part(g,joint,-1.43,.47,0,.56,.39,.56,wheel).rotation.z=Math.PI/2;
    part(g,shell,-.63,.47,0,1.36,.66,1.49);
    part(g,joint,-.58,.82,0,1.11,.10,1.27);
    part(g,c,-.59,.15,0,.91,.29,.88);
    for(const [z,length] of [[-.59,.46],[-.2,.59],[.2,.67],[.59,.60]]){
      part(g,joint,.24,.54,z,.41,.32,.32);
      part(g,c,.43+length/2,.55,z,length,.27,.29);
      part(g,joint,.45+length,.55,z,.17,.29,.27);
      part(g,ink,.83+length,.49,z,.66,.27,.29).rotation.z=-.17;
      part(g,joint,1.17+length,.43,z,.12,.18,.2);
    }
    part(g,joint,-.89,.63,.79,.43,.42,.31);
    part(g,shell,-.48,.80,1.01,.96,.37,.38).rotation.y=-.41;
    part(g,joint,.01,.80,1.20,.24,.29,.33);
    part(g,shell,.38,.71,1.20,.64,.29,.31).rotation.z=-.28;
    part(g,joint,.70,.61,1.20,.15,.21,.25);
  } else {
    // Folded arm with contrasting inlays, a wrist camera and tapered jaws.
    part(g,shell,-1.08,.18,0,.97,.36,.89);
    part(g,0x626c79,-1.08,.66,0,.62,.61,.62,wheel);
    part(g,shell,.04,1.05,0,2.28,.51,.52);
    part(g,joint,.05,1.14,0,1.81,.24,.54);
    part(g,c,.26,1.64,0,1.8,.36,.4);
    part(g,ink,.25,1.57,0,1.51,.13,.42);
    for(const [x,y] of [[-1.08,1.05],[1.17,1.05],[1.17,1.64]]){
      actuator(g,x,y,0,.53,.64,shell);
      actuator(g,x,y,0,.39,.68,joint);
      actuator(g,x,y,0,.22,.71,c);
    }
    for(const s of [-1,1]){
      part(g,shell,1.02,1.37,s*.29,.23,.83,.11).rotation.z=.56;
      part(g,joint,-1.73,1.64,s*.10,.53,.17,.11).rotation.y=s*-.23;
    }
    part(g,joint,-.76,1.64,0,.57,.4,.44);
    part(g,c,-1.25,1.64,0,.46,.46,.46,wheel).rotation.z=Math.PI/2;
    part(g,joint,-1.45,1.64,0,.21,.31,.32);
    part(g,ink,-1.24,1.99,0,.19,.39,.26).rotation.z=.24;
    part(g,glass,-1.34,2.06,0,.11,.16,.17);
  }
}



function makeCalico(floor) {
  const cat=new THREE.Group();
  floor.add(cat);
  const cream=0xfff0d9, orange=0xc86c38, charcoal=0x322a28, pink=0xd79689;
  const body=new THREE.Group();
  cat.add(body);
  part(body,cream,0,0,0,.45,.43,.87);
  part(body,orange,-.15,.20,-.19,.24,.07,.37);
  part(body,charcoal,.14,.20,.12,.20,.07,.33);
  part(body,charcoal,-.232,.02,.17,.035,.22,.26);
  part(body,orange,.232,-.02,-.21,.035,.24,.34);
  const head=new THREE.Group();
  head.position.set(0,.17,.48);
  body.add(head);
  const face=new THREE.Group();
  face.position.copy(head.position).negate();
  head.add(face);
  const eyes=[];
  part(face,cream,0,.17,.48,.43,.39,.35);
  part(face,orange,-.13,.29,.49,.18,.19,.28);
  part(face,charcoal,.13,.29,.49,.18,.19,.28);
  for(const side of [-1,1]) {
    part(face,side<0?orange:charcoal,side*.15,.39,.46,.13,.24,.13);
    part(face,pink,side*.15,.42,.532,.07,.12,.025);
    eyes.push(part(face,charcoal,side*.11,.18,.666,.057,.061,.02));
  }
  part(face,pink,0,.100,.667,.063,.05,.025);
  const tail=new THREE.Group();
  tail.position.set(0,.06,-.42);
  body.add(tail);
  part(tail,orange,0,.19,-.17,.12,.51,.13).rotation.x=-.67;
  part(tail,charcoal,0,.39,-.32,.12,.26,.13).rotation.x=-.25;
  const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([side,end])=>{
    const leg=new THREE.Group();
    leg.position.set(side*.16,-.13,end*.29);
    body.add(leg);
    part(leg,cream,0,-.147,.017,.126,.31,.15);
    return {leg,phase:side*end};
  });
  function pose(time,pet=0,elapsed=0) {
    // One lap begins and ends in the same resting position beside the trunk.
    const seconds=time%31;
    const walking=seconds<22;
    const theta=(walking?seconds/22:1)*Math.PI*2;
    const radius=1.48+.97*Math.sin(theta/2)**2;
    cat.position.set(Math.sin(theta)*radius,.06,Math.cos(theta)*radius);
    const radialSpeed=.485*Math.sin(theta);
    const dx=Math.cos(theta)*radius+Math.sin(theta)*radialSpeed;
    const dz=-Math.sin(theta)*radius+Math.cos(theta)*radialSpeed;
    cat.rotation.y=Math.atan2(dx,dz);
    const stride=seconds*12;
    body.position.y=walking?.44+Math.abs(Math.sin(stride))*.026:.23;
    tail.rotation.y=walking?Math.sin(stride*.46)*.27:.58;
    tail.rotation.x=walking?0:-.86;
    head.rotation.x=-pet*(.47+.09*Math.sin(elapsed*7));
    head.rotation.z=pet*.24*Math.sin(elapsed*4);
    for(const eye of eyes) eye.scale.y=.061-.047*pet;
    body.position.y+=pet*(.07+.023*Math.sin(elapsed*9));
    tail.rotation.x+=pet*(.9+.16*Math.sin(elapsed*6));
    tail.rotation.z=pet*.62*Math.sin(elapsed*5);
    for(const {leg,phase} of legs) {
      leg.rotation.x=walking?phase*Math.sin(stride)*.45:phase*1.42;
      leg.rotation.x*=1-.7*pet;
    }
  }
  pose(24);
  return {cat,pose};
}


// A widening pool of daylight projected across the existing floor tiles.
function garageDoor(floor,button){
  const x=5.42;
  const opening={value:0};
  const light=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{opening},
    vertexShader:`varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv;
      uniform float opening;
      void main(){
        float d=vUv.y;
        float edge=abs(vUv.x-.5)-(.29+.19*d)*opening;
        float beam=1.-smoothstep(-.012,.012+.08*d,edge);
        float glow=exp(-9.*max(edge,0.));
        float shine=(.74*beam+.26*glow)*pow(1.-d,1.4);
        shine+=beam*.65*exp(-d*17.);
        gl_FragColor=vec4(mix(vec3(1.,.98,.85),vec3(.42,1.,.91),smoothstep(0.,.65,d)),shine*opening);
      }`
  });
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(8,4.27),light);
  pool.rotation.x=-Math.PI/2;
  pool.position.set(x,.081,4.58);
  floor.add(pool);
  for(const side of [-1,1]){
    const end=x+side*2.5;
    part(floor,ink,end,.36,6.6,.36,.72,.42);
    part(floor,cyan,end,.58,6.6,.38,.13,.44);
    part(floor,0x41536b,end,.78,6.6,.38,.22,.44);
    for(let i=0;i<3;i++)part(floor,gold,end+side*(.36+i*.32),.083,6.56,.15,.05,.35).rotation.y=.38;
  }
  const sill=part(floor,0xfffce2,x,.045,6.77,4.7,.16,.16);
  const anchor=new THREE.Vector3(x,.16,5.13);
  const outside=new THREE.Vector3(x,.16,6.7);
  const start=performance.now();
  function update(now,reduced){
    const t=reduced?1:THREE.MathUtils.smoothstep(now-start,0,950);
    opening.value=.08+.92*t;
    sill.scale.x=4.7*opening.value;
    return t<1;
  }
  function position(camera,width,height){
    const a=anchor.clone().project(camera), b=outside.clone().project(camera);
    button.hidden=false;
    button.style.left=(50+50*a.x)+'%';
    button.style.top=(50-50*a.y)+'%';
    button.style.setProperty('--direction',Math.atan2((a.x-b.x)*width,(a.y-b.y)*height)+'rad');
  }
  return {update,position,dispose(){pool.geometry.dispose();light.dispose();}};
}

export function mountGarage(host,projects,name,link,dark=false,personalSign='Personal Projects') {
  const viewport = host.parentElement;
  const pins = viewport.querySelector('#garage-pins');
  const renderer = new THREE.WebGLRenderer({antialias:false,alpha:true});
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera();
  scene.add(new THREE.HemisphereLight(0xe4f9ff,0x8183a5,2.1));
  const sun = new THREE.DirectionalLight(0xffdfaa,2.1);
  sun.position.set(-5,14,8);
  scene.add(sun);
  const floor = new THREE.Group();
  floor.scale.setScalar(dark ? 1 : 1.2);
  scene.add(floor);
  const models = [];
  let angle = .28;
  let zoom = 1;

  const footprint = [];
  function surface(inner,outer,y,color) {
    const geometry = new THREE.RingGeometry(inner,outer,64);
    footprint.push(geometry);
    const mesh = new THREE.Mesh(geometry,materials.get(color) ?? new THREE.MeshLambertMaterial({color}));
    mesh.rotateX(-Math.PI/2);
    mesh.position.y=y;
    floor.add(mesh);
    return mesh;
  }
  const personalGarageX=14.55;
  const darkCameraX=3.3;
  if(dark) {
    const paint = 0x344761;
  
    part(floor,0x142736,0,-.38,0,22.2,.69,13.7);
    part(floor,0x32465b,0,-.03,0,22,.14,13.5);
    for(let x=-10;x<11;x++) part(floor,0x283b50,x,.05,0,.025,.02,13.45);
    for(let z=-6;z<7;z++) part(floor,0x283b50,0,.05,z,22,.02,.025);
    part(floor,paint,0,1.11,-6.65,22,2.25,.28);
    part(floor,ink,0,2.24,-6.65,22,.17,.42);
    for (const x of [-10.6,-5.3,0,5.3,10.6]) {
      part(floor,ink,x,1.12,-6.47,.21,2.25,.25);
    }
    for (const x of [-8,-2.65,2.65,8]) {
      part(floor,cyan,x,1.86,-6.48,3.7,.09,.09);
      for (let y=.36;y<1.6;y+=.22) part(floor,0x26394f,x,y,-6.48,3.8,.06,.06);
    }
  
  
    part(floor,0x142736,personalGarageX,-.38,0,5.8,.69,13.7);
    part(floor,0x333d55,personalGarageX,-.03,0,5.6,.14,13.5);
    part(floor,paint,personalGarageX,1.23,-6.65,5.6,2.5,.28);
    part(floor,ink,personalGarageX,2.52,-6.65,5.85,.17,.43);
    part(floor,gold,personalGarageX,.32,-6.48,5,.07,.08);
    for(const x of [personalGarageX-2.65,personalGarageX+2.65]) part(floor,ink,x,1.25,-6.45,.20,2.50,.24);
  } else {
    surface(7.7,14.45,-.03,0xb5c4b7);
    surface(7.78,14.34,.025,0xe4ebe2);
    surface(7.84,8.03,.04,0x478759);
    surface(14.03,14.23,.04,0x478759);
    surface(0,3.2,.04,0xc6dfac);
    // Low planting clusters in the gaps between the outer exhibits.
    for(let i=0;i<10;i++){
      const a=(i+.5)*Math.PI/5+Math.PI/2-.28;
      const bed=new THREE.Group();
      bed.position.set(Math.cos(a)*12.35,0,Math.sin(a)*12.35);
      bed.rotation.y=Math.PI/2-a;
      floor.add(bed);
      part(bed,0xacc699,0,.09,0,1.45,.12,2.45);
      for(const [x,z,height,color] of [[0,-.6,.65,0x559859],[.2,.18,.97,0x397c50],[-.29,.62,.59,0x7fb355]]){
        part(bed,color,x,height/2+.14,z,.78,height,.74);
        part(bed,0x95c775,x,height+.16,z,.56,.13,.53);
        part(bed,i%2?0xffc445:0xfff9df,x+.11,height+.29,z,.18,.14,.18);
      }
    }
    surface(3.65,7.42,.035,0xe4ebe2);
    surface(7.24,7.40,.055,0x91af8e);
    surface(3.66,3.80,.055,0x91af8e);
    part(floor,0x74513b,0,1.51,0,.72,3,.73);
    for(const side of [-1,1]) {
      part(floor,0x74513b,side*.53,2.04,0,.31,1.55,.31).rotation.z=-side*.67;
    }
    for(const [x,y,z,w,h,d,color] of [
      [0,3.31,0,3.3,1.5,2.7,0x327247],
      [-1.48,3.42,.17,2.02,1.25,1.92,0x478759],
      [1.39,3.52,.23,1.9,1.45,1.91,0x4b915a],
      [0,4.31,-.25,2.3,1.25,2.05,0x5b9d61],
      [-.61,4.96,-.20,1.4,.75,1.29,0x78af6b],
      [.36,3.54,1.05,1.71,1.30,1.22,0x3b784d],
      [.67,4.06,-1.02,1.67,1.29,1.23,0x4c8853]
    ]) part(floor,color,x,y,z,w,h,d);
  }
  const door=dark?garageDoor(floor,pins.querySelector('.park-exit')):null;
  const signCanvas=document.createElement('canvas');
  signCanvas.width=256;
  signCanvas.height=96;
  const signContext=signCanvas.getContext('2d');
  signContext.fillStyle=dark?'#182438':'#e8f0e6';
  signContext.fillRect(0,0,256,96);
  signContext.fillStyle=dark?'#ffd28a':'#285f39';
  signContext.textAlign='center';
  if(dark) {
    signContext.textBaseline='middle';
    signContext.font='bold 34px "Microsoft YaHei", sans-serif';
    signContext.fillText(personalSign,128,48,228);
  } else {
    signContext.font='bold 43px "Microsoft YaHei", sans-serif';
    signContext.fillText('个人项目',128,52);
    signContext.font='bold 17px monospace';
    signContext.fillText('PERSONAL PROJECTS',128,79);
  }
  const signTexture=new THREE.CanvasTexture(signCanvas);
  signTexture.colorSpace=THREE.SRGBColorSpace;
  signTexture.magFilter=THREE.NearestFilter;
  const signMaterial=new THREE.MeshBasicMaterial({map:signTexture,side:THREE.DoubleSide});
  const signGeometry=new THREE.PlaneGeometry(dark?4.7:2.65,dark?1.76:1);
  const wallSign=new THREE.Mesh(signGeometry,signMaterial);
  if(dark) wallSign.position.set(personalGarageX,1.46,-6.48);
  else wallSign.position.set(0,1.08,-3.28);
  floor.add(wallSign);


  const {cat,pose:poseCat}=dark?{}:makeCalico(floor);
  const batchMaterial=new THREE.MeshLambertMaterial();
  const professionalCount=projects.filter(project=>!project.personal).length;
  projects.forEach((p,i)=>{
    const bearing=p.personal
      ? Math.PI/2+.48+(i-professionalCount)*Math.PI*2/(projects.length-professionalCount)
      : i/professionalCount*Math.PI*2+Math.PI/2-.28;
    const radius=p.personal?5.5:11.1;
    const x=dark?(p.personal?personalGarageX:(i%4-1.5)*5.42):Math.cos(bearing)*radius;
    const z=dark
      ? (p.personal?(i-professionalCount-1.5)*3.15:(Math.floor(i/4)-1)*4.18)
      : Math.sin(bearing)*radius;
    const bay = new THREE.Group();
    bay.position.set(x,0,z);
    if(!dark) bay.rotation.y=Math.PI/2-bearing+(p.id==="u10"?-.12:0);
    if(p.personal) bay.scale.setScalar(.85);
    floor.add(bay);
    const border = part(bay,dark?p.color:0x478759,0,.09,0,4.9,.15,3.58);
    part(bay,dark?0x213045:0xf0f3ed,0,.17,0,4.71,.16,3.37);
    for(const edge of [-1,1]) {
      part(bay,dark?0x445e70:0xa2b3a1,edge*2.16,.27,0,.08,.02,2.97);
      part(bay,dark?p.color:0x478759,edge*1.82,.28,1.46,.53,.025,.08);
    }
    const model = new THREE.Group();
    model.position.y=.26;
    bay.add(model);
    const bodyColor = modelColors[p.id] ?? p.color;
    if (['auto','suv'].includes(p.kind)) car(model,p.id);
    else if (p.kind==='printer') printer(model,modelColors[p.id]);
    else if (p.kind==='dog') dog(model,modelColors[p.id]);
    else if (p.kind==='humanoid') humanoid(model,bodyColor,p.id);
    else product(model,modelColors[p.id],p.kind);
    batchModel(model,batchMaterial);
    const vehicle=!!profiles[p.id];
    const shadowWidth=vehicle?profiles[p.id][0]-.08:2.28;
    part(bay,dark?0x131e2a:0xc1caba,-.06,.252,-.06,shadowWidth,.004,vehicle?1.81:1.22);
    part(bay,dark?0x111924:0xa6b2a5,0,.256,0,shadowWidth-.36,.004,vehicle?1.62:.9);
    const pin = document.createElement('a');
    pin.href = link(p);
    pin.textContent = p.number;
    pin.className = 'pin';
    pin.style.setProperty('--pin',dark?'#'+p.color.toString(16).padStart(6,'0'):'#306c43');
    pin.title = name(p);
    pin.setAttribute('aria-label',name(p));
    pins.append(pin);
    models.push({p,model,border,pin,anchor:bay.localToWorld(new THREE.Vector3(0,.29,0)), scale:bay.scale.x});
  });
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const meshes = models.map(item=>item.model)
  if(cat) meshes.unshift(cat);
  const catTarget={cat:true};
  function find(event) {
    const box = host.getBoundingClientRect();
    pointer.set((event.clientX-box.left)/box.width*2-1,1-(event.clientY-box.top)/box.height*2);
    if(cat){
      const point=cat.localToWorld(new THREE.Vector3(0,.45,0)).project(camera);
      if(Math.hypot((point.x-pointer.x)*box.width/2,(point.y-pointer.y)*box.height/2)<16) return catTarget;
    }
    ray.setFromCamera(pointer,camera);
    for (const hit of ray.intersectObjects(meshes,true)) {
      for(let object=hit.object;object && object!==floor;object=object.parent) { if(object===cat) return catTarget; }
      const item = models.find(({model})=>model===hit.object.parent);
      if (item) return item;
    }
  }

  const canvas = renderer.domElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = document.createElement('figure');
  preview.className = 'garage-preview protected';
  preview.hidden = true;
  preview.setAttribute('aria-hidden','true');
  const cover = document.createElement('img');
  cover.alt = '';
  cover.draggable = false;
  const caption = document.createElement('figcaption');
  const previewFrame=document.createElement('div');
  previewFrame.className='project-cover';
  previewFrame.append(cover);
  preview.append(previewFrame,caption);
  viewport.append(preview);

  const soundButton=viewport.querySelector('[data-sound]');
  let audio;
  let masterVolume;
  let sound=false;
  const hops=new Map();
  let hearts=[];
  let heartStart=0;
  let meowBuffer, activeMeow;
  function makeMeow(rate){
    const buffer=audio.createBuffer(1,Math.round(.72*rate),rate);
    const samples=buffer.getChannelData(0);
    const smooth=THREE.MathUtils.smoothstep;
    let phase=0;
    for(let i=0;i<samples.length;i++){
      const t=i/rate;
      // A quiet nasal onset opens into “ee-ah”, rounding off into “ow”.
      const open=smooth(t,.06,.20), round=smooth(t,.25,.58);
      const pitch=418+219*open-105*smooth(t,.21,.49)-151*smooth(t,.46,.71)
        +6*Math.sin(41*t)+3*Math.sin(83*t);
      phase+=2*Math.PI*pitch/rate;
      const attack=smooth(t,0,.055)*(.32+.68*open);
      const release=1-smooth(t,.32,.72);
      const voice=Math.sin(phase)
        +(.24+.35*open-.47*round)*Math.sin(2*phase+.3)
        +(.13+.18*open)*(1-round)*Math.sin(3*phase+.7)
        +.24*open*(1-smooth(t,.16,.36))*Math.sin(4*phase);
      samples[i]=.057*attack*release*voice;
    }
    return buffer;
  }

  function meow(){
    if(!sound || audio?.state!=='running') return;
    meowBuffer ??= makeMeow(audio.sampleRate);
    const now=audio.currentTime;
    if(activeMeow){
      activeMeow.gain.gain.setTargetAtTime(0,now,.009);
      activeMeow.source.stop(now+.045);
    }
    const source=audio.createBufferSource(),gain=audio.createGain();
    source.buffer=meowBuffer;
    source.playbackRate.value=.98+Math.random()*.04;
    source.connect(gain).connect(masterVolume);
    activeMeow={source,gain};
    source.onended=()=>{
      source.disconnect();
      gain.disconnect();
      if(activeMeow?.source===source) activeMeow=null;
    };
    source.start();
  }

  const affectionDuration=2800;
  function greetCat(){
    meow();
    for(const heart of hearts) heart.remove();
    hearts=['','small','mint'].map(size=>{
      const heart=document.createElement('span');
      heart.className='cat-heart '+size;
      heart.setAttribute('aria-hidden','true');
      heart.innerHTML='<svg viewBox="0 0 11 10" shape-rendering="crispEdges"><path fill="#30543b" d="M1 0h4v1h1V0h4v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1z"/><path fill="currentColor" d="M1 2h1V1h2v1h1v1h1V2h1V1h2v1h1v3H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1z"/><path fill="#fff6dc" d="M2 2h2v1H3v1H2z"/></svg>';
      pins.append(heart);
      return heart;
    });
    heartStart=performance.now();
    scheduleDraw();
  }

  function drawHearts(now){
    if(!hearts.length) return;
    const elapsed=now-heartStart;
    if(elapsed>=affectionDuration){
      for(const heart of hearts) heart.remove();
      hearts=[];
      return;
    }
    const point=cat.localToWorld(new THREE.Vector3(0,1.05,.42)).project(camera);
    hearts.forEach((heart,i)=>{
      const t=THREE.MathUtils.clamp((elapsed-i*320)/1780,0,1);
      const side=[0,-1,1][i];
      const x=side*(15+12*t)+5*Math.sin(6*t+i);
      const y=-(8+46*t+7*i);
      const scale=1+.22*Math.sin(t*14)*Math.exp(-5*t);
      heart.style.left=(point.x*50+50)+'%';
      heart.style.top=(50-point.y*50)+'%';
      heart.style.transform=motion.matches
        ? 'translate(-50%,-100%) translateX('+side*20+'px)'
        : 'translate(-50%,-100%) translate('+Math.round(x)+'px,'+Math.round(y)+'px) scale('+scale+')';
      heart.style.opacity=String(Math.min(1,10*t,(1-t)*3));
    });
  }

  function playTone() {
    if(!sound || audio?.state!=='running') return;
    const now=audio.currentTime;
    const oscillator=audio.createOscillator();
    const gain=audio.createGain();
    oscillator.type='triangle';
    oscillator.frequency.setValueAtTime(490,now);
    oscillator.frequency.exponentialRampToValueAtTime(920,now+.065);
    gain.gain.setValueAtTime(.001,now);
    gain.gain.exponentialRampToValueAtTime(.07,now+.018);
    gain.gain.exponentialRampToValueAtTime(.001,now+.115);
    oscillator.connect(gain).connect(masterVolume);
    oscillator.start(now);
    oscillator.stop(now+.12);
  }
  soundButton.onclick=async()=>{
    if(sound) {
      activeMeow?.source.stop();
      sound=false;
      masterVolume.gain.value=0;
      soundButton.setAttribute('aria-pressed','false');
      return;
    }
    const Audio=window.AudioContext || window.webkitAudioContext;
    if(!Audio) return;
    soundButton.disabled=true;
    try {
      if(!audio) {
        audio=new Audio();
        masterVolume=audio.createGain();
        masterVolume.gain.value=0;
        masterVolume.connect(audio.destination);
      }
      await audio.resume();
      if(audio.state!=='running') return;
      masterVolume.gain.value=1;
      sound=true;
      soundButton.setAttribute('aria-pressed','true');
      playTone();
    } catch {
      // The switch stays muted if audio cannot start.
    } finally {
      soundButton.disabled=false;
    }
  };

  let selected;
  let drag;
  let elevation = .65;
  let frame = 0;
  const offset = new THREE.Vector2();
  const target = new THREE.Vector2();

  function highlight(item) {
    if(selected===item) return;
    selected?.pin?.classList.remove('active');
    selected = item;
    preview.hidden = !item || item===catTarget;
    canvas.style.cursor = item?'pointer':'';
    if (!item || item===catTarget) return;
    item.pin.classList.add('active');
    if(!motion.matches && !hops.has(item.model)) {
      hops.set(item.model,performance.now());
      scheduleDraw();
    }
    playTone();
    cover.src = thumbnail(projectCover(item.p));
    caption.textContent = item.p.number+' / '+name(item.p);
  }
  function previewSide(clientX) {
    const rect = host.getBoundingClientRect();
    preview.classList.toggle('preview-left',clientX > rect.left+rect.width/2);
  }

  function draw() {
    const {width,height} = host.getBoundingClientRect();
    if(!width || !height) return;
    const ratio=width/height;
    const span=(dark?Math.max(21.5,33/ratio):Math.max(24.7,36/ratio))/zoom;
    camera.left=-span*ratio/2;
    camera.right=span*ratio/2;
    camera.top=span/2;
    camera.bottom=-span/2;
    const bearing = angle+offset.x;
    const tilt = elevation+offset.y-(dark?0:Math.max(0,zoom-1)*.205);
    const distance = 55;
    const focus=dark?0:Math.max(0,zoom-1)*7.5;
    const shiftX=Math.sin(bearing)*focus,shiftZ=Math.cos(bearing)*focus;
    const centerX=dark?darkCameraX:0;
    camera.position.set(centerX+Math.sin(bearing)*Math.cos(tilt)*distance,Math.sin(tilt)*distance,Math.cos(bearing)*Math.cos(tilt)*distance);
    camera.position.x+=shiftX; camera.position.z+=shiftZ;
    camera.lookAt(centerX+shiftX,0,dark?-.5:shiftZ);
    camera.updateProjectionMatrix();
    const pixelWidth = Math.max(1,Math.floor(width/(width<700?1:1.34)));
    const pixelHeight = Math.max(1,Math.floor(height/(width<700?1:1.34)));
    if(canvas.width!==pixelWidth || canvas.height!==pixelHeight) renderer.setSize(pixelWidth,pixelHeight,false);
    renderer.render(scene,camera);
    door?.position(camera,width,height);
    for (const {pin,anchor,scale} of models) {
      // Keep the index on the near edge, even for exhibits across the ring.
      const point=anchor.clone();
      const radius=1.48*scale*floor.scale.x;
      point.x+=radius*Math.sin(bearing);
      point.z+=radius*Math.cos(bearing);
      point.project(camera);
      pin.style.left=(point.x*50+50)+'%';
      pin.style.top=(50-point.y*50)+'%';
    }
  }
  let previousFrame=performance.now(), catTime=29;
  function animate(now) {
    frame = 0;
    offset.lerp(target,.18);
    const moving = offset.distanceToSquared(target)>0.000001;
    if (!moving) offset.copy(target);
    for(const [model,start] of hops) {
      const progress=Math.min(1,(now-start)/310);
      model.position.y=.26+(motion.matches?0:Math.sin(Math.PI*progress)*.68);
      if(progress===1 || motion.matches) hops.delete(model);
    }
    const elapsed=hearts.length ? Math.max(0,now-heartStart) : affectionDuration;
    const pet=motion.matches ? 0 : THREE.MathUtils.smoothstep(elapsed,0,300)
      *(1-THREE.MathUtils.smoothstep(elapsed,2150,affectionDuration));
    if(!motion.matches) catTime+=Math.min(100,now-previousFrame)*(1-pet)/1000;
    previousFrame=now;
    poseCat?.(motion.matches ? 24 : catTime,pet,elapsed/1000);
    const opening=door?.update(now,motion.matches);
    draw();
    drawHearts(now);
    if (opening || moving || hops.size || hearts.length || (cat && !motion.matches)) scheduleDraw();
  }
  function scheduleDraw() {
    if (!frame) frame = requestAnimationFrame(animate);
  }
  function resetParallax() {
    target.set(0,0);
    if (motion.matches) offset.copy(target);
    scheduleDraw();
  }

  for(const button of viewport.querySelectorAll('[data-zoom]')){
    button.onclick=()=>{
      const factor=Number(button.dataset.zoom);
      if(factor) zoom=THREE.MathUtils.clamp(zoom*factor,.65,2.1);
      else { zoom=1; angle=.28; elevation=.65; }
      resetParallax();
    };
  }
  canvas.addEventListener('wheel',event=>{
    const unit=event.deltaMode===1?16:event.deltaMode===2?host.clientHeight:1;
    const next=THREE.MathUtils.clamp(zoom*Math.exp(-event.deltaY*unit*.0015),.65,2.1);
    if(next===zoom || event.ctrlKey || (zoom===1 && event.deltaY>0)) return;
    event.preventDefault();
    zoom=zoom>1 && next<1?1:next;
    scheduleDraw();
  },{passive:false});

  host.append(canvas);
  viewport.classList.add('ready');
  canvas.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button!==0) return;
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,angle,elevation,moved:false};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if (drag?.id===event.pointerId) {
      const dx=event.clientX-drag.x;
      const dy=event.clientY-drag.y;
      if (!drag.moved && Math.hypot(dx,dy)<5) return;
      drag.moved=true;
      highlight(undefined);
      canvas.classList.add('dragging');
      angle=dark?THREE.MathUtils.clamp(drag.angle-dx*.006,-1.05,1.05):drag.angle-dx*.009;
      elevation=THREE.MathUtils.clamp(drag.elevation+dy*.004,.50,1.02);
      resetParallax();
      return;
    }
    if (event.pointerType==='touch') return;
    highlight(find(event));
    previewSide(event.clientX);
    if (motion.matches) return;
    const bounds=host.getBoundingClientRect();
    target.set((event.clientX-bounds.left)/bounds.width*.16-.08,
      .05-(event.clientY-bounds.top)/bounds.height*.10);
    scheduleDraw();
  });
  function finishDrag(event) {
    if (drag?.id!==event.pointerId) return;
    const activate=event.type==='pointerup' && !drag.moved;
    drag=undefined;
    canvas.classList.remove('dragging');
    if (activate) {
      const item=find(event);
      if (item===catTarget) greetCat();
      else if (item) location.assign(link(item.p));
    }
  }
  canvas.addEventListener('pointerup',finishDrag);
  canvas.addEventListener('pointercancel',finishDrag);
  canvas.addEventListener('lostpointercapture',finishDrag);
  canvas.addEventListener('pointerleave',()=>{
    highlight(undefined);
    resetParallax();
  });
  for (const item of models) {
    const show=()=>{
      previewSide(item.pin.getBoundingClientRect().left);
      highlight(item);
    };
    item.pin.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch') show();});
    item.pin.addEventListener('focus',show);
    item.pin.addEventListener('pointerleave',()=>highlight(undefined));
    item.pin.addEventListener('blur',()=>highlight(undefined));
  }

  motion.addEventListener('change',resetParallax);
  const observer=new ResizeObserver(draw);
  observer.observe(host);
  door?.update(performance.now(),motion.matches);
  draw();
  if((cat || door) && !motion.matches) scheduleDraw();
  return ()=>{
    observer.disconnect();
    cancelAnimationFrame(frame);
    motion.removeEventListener('change',resetParallax);
    if(audio) void audio.close().catch(()=>{});
    for(const geometry of footprint) geometry.dispose();
    for(const {model} of models) for(const batch of model.children) batch.dispose();
    batchMaterial.dispose();
    signGeometry.dispose();
    signMaterial.dispose();
    signTexture.dispose();
    door?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
export function mountRunner(host,id,controls) {
  const compact=id==='compact';
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(35,1,.1,40);
  scene.add(new THREE.HemisphereLight(0xe9faff,0x647488,2.2));
  const key=new THREE.DirectionalLight(0xffe0c7,2.4);
  key.position.set(3,6,5);
  scene.add(key);
  const rim=new THREE.DirectionalLight(0x75d6ff,1.8);
  rim.position.set(-3,3,-5);
  scene.add(rim);
  const grid=new THREE.GridHelper(12,24,0x497498,0x263951);
  scene.add(grid);
  const robot=new THREE.Group();
  scene.add(robot);
  const armor=compact?0xc1c7d1:0xadbac6;
  const joint=0x222b36;
  const accent=compact?0x61ccff:0xf18e63;
  const hip=compact?1.30:1.52;
  const torso=compact?.54:.68;
  function pivot(parent,x,y,z) {
    const node=new THREE.Group();
    node.position.set(x,y,z);
    parent.add(node);
    return node;
  }
  const upper=pivot(robot,0,hip,0);
  part(upper,joint,0,0,0,.53,.21,.33);
  part(upper,armor,0,torso*.56,0,compact?.65:.76,torso,.36);
  part(upper,joint,0,torso*.53,.19,.30,.39,.05);
  part(upper,accent,0,torso*.61,.224,.05,.19,.022);
  part(upper,joint,0,torso+.09,0,.17,.18,.18);
  part(upper,armor,0,torso+.24,0,compact?.39:.49,compact?.34:.19,.34);
  part(upper,joint,0,torso+.24,.175,.34,.12,.05);
  part(upper,accent,0,torso+.24,.21,.19,.034,.018);
  const limbs=[-1,1].map(side=>{
    const thigh=pivot(robot,side*.20,hip,0);
    const length=hip*.43;
    const shin=pivot(thigh,0,-length,0);
    part(thigh,armor,0,-length*.46,0,.23,length*.85,.24);
    part(shin,joint,0,0,0,.23,.20,.23);
    part(shin,compact?armor:joint,0,-length*.46,0,.17,length*.88,.20);
    part(shin,armor,0,-length,.10,.20,.12,.36);
    const shoulder=pivot(upper,side*(compact?.43:.48),torso*.82,0);
    const elbow=pivot(shoulder,0,-.39,0);
    part(shoulder,armor,0,-.14,0,.20,.35,.22);
    part(elbow,joint,0,0,0,.15,.17,.15);
    part(elbow,armor,0,-.19,0,.14,.34,.17);
    part(elbow,joint,0,-.40,0,.14,.13,.15);
    return {thigh,shin,shoulder,elbow};
  });
  const canvas=renderer.domElement;
  host.append(canvas);
  host.classList.add('runner-ready');
  controls.hidden=false;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const pause=controls.querySelector('[data-pause]');
  let playing=!motion.matches;
  let yaw=.68;
  let pitch=.22;
  let time=0;
  let frame=0;
  let previous=0;
  let drag;
  function draw() {
    camera.position.set(Math.sin(yaw)*5.6,1.35+pitch*4.5,Math.cos(yaw)*5.6);
    camera.lookAt(0,1.37,0);
    renderer.render(scene,camera);
  }
  function animate(now) {
    time+=previous?Math.min((now-previous)/1000,.05):0;
    previous=now;
    const cycle=time*Math.PI*3.8;
    upper.rotation.x=.14;
    upper.rotation.y=Math.sin(cycle)*.12;
    robot.position.y=.07+Math.abs(Math.sin(cycle))*.16;
    limbs.forEach(({thigh,shin,shoulder,elbow},i)=>{
      const step=cycle+i*Math.PI;
      const swing=Math.sin(step);
      thigh.rotation.x=swing*.87-.17;
      shin.rotation.x=Math.max(0,Math.cos(step))*1.55+.15;
      shoulder.rotation.x=-swing*.75;
      elbow.rotation.x=-1.15-swing*.23;
    });
    grid.position.z=-(time*2.9 % .5);
    draw();
    frame=requestAnimationFrame(animate);
  }
  let inView=false;
  function setPlaying(value) {
    playing=value;
    pause.textContent=value?pause.dataset.pause:pause.dataset.play;
    cancelAnimationFrame(frame);
    previous=0;
    if(value && inView) frame=requestAnimationFrame(animate);
    else draw();
  }
  function resize() {
    const {width,height}=host.getBoundingClientRect();
    if(!width || !height) return;
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    draw();
  }
  canvas.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0) return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,yaw,pitch};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId) return;
    yaw=drag.yaw-(event.clientX-drag.x)*.012;
    pitch=THREE.MathUtils.clamp(drag.pitch+(event.clientY-drag.y)*.006,-.12,.95);
    draw();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(type,event=>{if(drag?.id===event.pointerId) drag=undefined;});
  }
  for(const button of controls.querySelectorAll('[data-orbit]')) button.onclick=()=>{
    yaw+=Number(button.dataset.orbit)*.45;
    draw();
  };
  pause.onclick=()=>setPlaying(!playing);
  const motionChanged=()=>setPlaying(!motion.matches);
  motion.addEventListener('change',motionChanged);
  const visibility=new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    setPlaying(playing);
  });
  visibility.observe(host);
  const observer=new ResizeObserver(resize);
  observer.observe(host);
  resize();
  setPlaying(playing);
  return ()=>{
    observer.disconnect();
    motion.removeEventListener('change',motionChanged);
    cancelAnimationFrame(frame);
    visibility.disconnect();
    grid.geometry.dispose();
    grid.material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}













