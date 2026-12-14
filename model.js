import { bindRunner } from './gait.js';
import * as THREE from 'three';
import { GLTFLoader } from './node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from './node_modules/three/examples/jsm/controls/OrbitControls.js';
// Broad studio reflectors leave dark gaps between the specular highlights.
function studioLight(renderer){
  const stage=new THREE.Scene();
  stage.background=new THREE.Color(.038,.038,.04);
  const plane=new THREE.PlaneGeometry();
  for(const [x,y,z,w,h,intensity] of [
    [2,2.6,2,3.4,2.2,4.2], [2,1,-3,1,5,3.4], [-3,.2,0,6,1.3,6],
    [0,4,0,3,2,2.7], [-1,1,3,.65,4,4], [2,-2,0,4,1,1.1],
    [4,.4,0,1.9,2,.62], [-1,-3,0,4,3,.36]
  ]){
    const card=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({
      color:new THREE.Color(intensity,intensity,intensity),side:THREE.DoubleSide
    }));
    card.position.set(x,y,z);
    card.scale.set(w,h,1);
    card.lookAt(0,0,0);
    stage.add(card);
  }
  const gen=new THREE.PMREMGenerator(renderer);
  const env=gen.fromScene(stage,.018);
  gen.dispose();
  plane.dispose();
  stage.children.forEach(card=>card.material.dispose());
  return env;
}

// Project the graphic in the robot's frontal plane so it follows the original facets.
function finishRobot(model){
  const meshes=[];
  model.traverse(m=>{if(m.isMesh)meshes.push(m)});
  const chest=meshes.find(m=>m.material.name==='Chest')??meshes[3];
  const pearl=meshes.find(m=>m.material.name==='Pearl')??meshes[0];
  const drive=meshes.find(m=>m.material.name==='Mechanism')??meshes[1];
  pearl.material.color.setHex(0xc7c7c9);
  pearl.material.metalness=.8;
  pearl.material.roughness=.32;
  drive.material.color.setHex(0x3c3c40);
  drive.material.metalness=.72;
  drive.material.roughness=.38;
  const mat=chest.material;
  mat.color.setHex(0xd4d4d6);
  mat.metalness=.76;
  mat.roughness=.34;
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vPanel;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vPanel=transformed*.00004;');
    shader.fragmentShader=`
      varying vec3 vPanel;
      float lineDist(vec2 p,vec2 a,vec2 b){
        vec2 v=b-a;
        return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      // Front elevation in drawing units, anchored before skinning.
      vec2 uv=vec2(-vPanel.z*1200.,990.-vPanel.y*1200.);
      float u=abs(uv.x), h=uv.y;
      float aa=max(.36,.55*(fwidth(uv.x)+fwidth(h)));
      float top=329.-.665*u;
      float bottom=389.-.80*u;
      float stem=34.+.088*(h-365.);
      float trim=min(h-top,max(bottom-h,stem-u));
      trim=min(trim,570.-h-.64*(u-47.));
      // Screen-right race number, sheared to follow the diagonal.
      vec2 p=vec2(uv.x-100.,h-369.+.78*(uv.x-100.));
      float d=lineDist(p,vec2(5.,0.),vec2(25.,0.));
      d=min(d,lineDist(p,vec2(0.,5.),vec2(0.,75.)));
      d=min(d,lineDist(p,vec2(30.,5.),vec2(30.,75.)));
      d=min(d,lineDist(p,vec2(5.,80.),vec2(25.,80.)));
      d=min(d,lineDist(p,vec2(7.,40.),vec2(23.,30.)));
      p.x-=37.;
      d=min(d,lineDist(p,vec2(3.,0.),vec2(27.,0.)));
      d=min(d,lineDist(p,vec2(30.,4.),vec2(30.,36.)));
      d=min(d,lineDist(p,vec2(3.,40.),vec2(27.,40.)));
      d=min(d,lineDist(p,vec2(0.,44.),vec2(0.,76.)));
      d=min(d,lineDist(p,vec2(3.,80.),vec2(27.,80.)));
      float ink=smoothstep(-aa,aa,max(trim,2.-d));
      aa/=1200.;
      // Fine cast-metal grain, faded at distance to prevent sparkling while orbiting.
      vec3 cell=floor(vPanel*1250.);
      float grain=fract(sin(dot(cell,vec3(4.17,21.96,53.18)))*4187.2)-.5;
      diffuseColor.rgb*=1.+.14*grain*(1.-smoothstep(.0005,.002,aa));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.012,.014),ink);
    `);
  };
}


export function mountStudio(root){
  const stage=root.querySelector('.studio-stage');
  const status=root.querySelector('[role=status]');
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.01;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(30,1,.015,18);
  camera.position.set(4,0,0);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.minDistance=.18;
  controls.maxDistance=7;
  controls.minPolarAngle=.15;
  controls.maxPolarAngle=Math.PI-.15;
  controls.enablePan=false;
  const render=()=>renderer.render(scene,camera);
  const abort=new AbortController();
  let model,environment,view=0,transition=0;
  let mobileLayout=stage.clientWidth<650;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const stop=()=>cancelAnimationFrame(transition);
  controls.addEventListener('start',stop);
  const buttons=root.querySelectorAll('[data-view]');
  function frame(index,animate=true){
    view=index;
    root.classList.toggle('stage-detail',index!==0 && index!==5);
    const mobile=stage.clientWidth<650;
    const [target,direction,distance]=[
      [[-.035,0,0],[1,0,0],mobile?4.8:3.88],
      [[-.094,.815,0],[1,.19,.78],mobile?.85:.66],
      [[-.048,-.39,.195],[.59,.12,1],mobile?1.35:1.06],
      [[.028,.538,0],[1,.13,-.53],mobile?1.54:1.04],
      [[-.065,.11,.19],[.57,.22,1],mobile?1.17:.81],
      [[.02,-.005,0],[.33,.035,-1],Math.max(mobile?4.85:3.88,2.98/camera.aspect)]
    ][index];
    stop();
    const from=controls.target.clone(), to=new THREE.Vector3(...target);
    const offset=camera.position.clone().sub(from);
    const radius=offset.length();
    const turn=new THREE.Quaternion().setFromUnitVectors(offset.normalize(),new THREE.Vector3(...direction).normalize());
    const start=performance.now();
    function move(now){
      const t=animate && !reduce.matches ? THREE.MathUtils.smoothstep(now-start,0,520) : 1;
      controls.target.lerpVectors(from,to,t);
      camera.position.copy(offset).applyQuaternion(new THREE.Quaternion().slerp(turn,t))
        .multiplyScalar(THREE.MathUtils.lerp(radius,distance,t)).add(controls.target);
      controls.update();
      if(t<1)transition=requestAnimationFrame(move);
    }
    move(start);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    render();
  }
  function zoom(factor){
    stop();
    camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
    controls.update();
  }
  stage.onkeydown=e=>{
    if(e.key==='+' || e.key==='=')zoom(.8);
    else if(e.key==='-')zoom(1.25);
    else if(e.key.startsWith('Arrow')){
      stop();
      const a=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      if(e.key==='ArrowLeft')a.theta-=.18;
      if(e.key==='ArrowRight')a.theta+=.18;
      if(e.key==='ArrowUp')a.phi-=.13;
      if(e.key==='ArrowDown')a.phi+=.13;
      camera.position.setFromSpherical(a.makeSafe()).add(controls.target);
      controls.update();
    }else return;
    e.preventDefault();
  };
  const run=root.querySelector('[data-run]');
  const speed=root.querySelector('[data-speed]');
  const contacts=[new THREE.Vector3(),new THREE.Vector3()];
  function setPose(t,amount){
    rig.pose(t,amount);
    rig.legs.forEach(({contact},i)=>{
      contacts[i].set(contact.x,contact.z,Math.exp(-Math.max(0,contact.y+.89542)*10));
    });
  }
  let rig,playing=false,running=false,visible=true,loop=0,previous=0,phase=0,blend=0,rate=1;
  function tick(now){
    loop=0;
    if(!visible || !playing)return;
    const dt=previous?Math.min(.1,(now-previous)/1000):0;
    previous=now;
    phase=(phase+dt*3*rate)%1;
    blend=Math.min(1,blend+dt*3.5);
    setPose(phase,THREE.MathUtils.smoothstep(blend,0,1));
    render();
    loop=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(loop);
    previous=0;
    run.textContent=playing?run.dataset.pause:running?run.dataset.resume:run.dataset.play;
    run.classList.toggle('playing',playing);
    if(visible && playing)loop=requestAnimationFrame(tick);
  }
  function selectView(i){
    if(running){
      running=playing=false;
      phase=blend=0;
      setPose(0,0);
      sync();
    }
    frame(i);
  }
  const watch=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
  });
  watch.observe(stage);
  run.onclick=()=>{
    if(!running){
      frame(5);
      running=true;
    }
    playing=!playing;
    sync();
  };
  speed.onclick=()=>{
    rate=rate===1?.5:1;
    speed.setAttribute('aria-pressed',String(rate===.5));
  };
  buttons.forEach((b,i)=>b.onclick=()=>selectView(i));
  root.querySelector('[data-action=in]').onclick=()=>zoom(.78);
  root.querySelector('[data-action=out]').onclick=()=>zoom(1/.78);
  root.querySelector('[data-action=reset]').onclick=()=>selectView(0);
  const resize=new ResizeObserver(()=>{
    camera.aspect=stage.clientWidth/stage.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth,stage.clientHeight,false);
    const mobile=stage.clientWidth<650;
    if(model && mobile!==mobileLayout) frame(view,false);
    else if(model) render();
    mobileLayout=mobile;
  });
  resize.observe(stage);
  function release(object){
    object?.traverse(child=>{
      if(child.isMesh){
        child.geometry.dispose();
        child.material.dispose();
      }
    });
  }
  async function load(){
    const packed = document.body.hasAttribute('data-page');
    const res=await fetch(packed ? './assets/2026/rig-v1.bin' : './assets/2026/racing-rig.glb',{signal:abort.signal});
    if(!res.ok)throw Error('Missing model');
    let data;
    if (packed) {
      const {transformRig} = await import('./rig-codec.js');
      const stream = res.body.pipeThrough(new DecompressionStream('gzip'));
      data = await new Response(stream).arrayBuffer();
      transformRig(new Uint8Array(data), true);
    } else {
      data = await res.arrayBuffer();
    }
    const gltf=await new GLTFLoader().parseAsync(data,'');
    if(abort.signal.aborted){release(gltf.scene);return}
    model=gltf.scene;
    finishRobot(model);
    rig=bindRunner(model);
    setPose(0,0);
    environment=studioLight(renderer);
    scene.environment=environment.texture;
    scene.environmentIntensity=1;
    for(const [x,y,z,power] of [[-3,4,2,1.65],[-2,-1,2,.68],[2,3,-3,1.35],[2,-1,2,.36]]){
      const light=new THREE.DirectionalLight(0xffffff,power);
      light.position.set(x,y,z);
      scene.add(light);
    }
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.4),new THREE.ShaderMaterial({
      uniforms:{feet:{value:contacts}},
      transparent:true,depthWrite:false,side:THREE.DoubleSide,
      vertexShader:'varying vec2 v;void main(){v=(uv-.5)*vec2(2.6,-1.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`
        uniform vec3 feet[2];
        varying vec2 v;
        void main(){
          float opacity=.17*exp(-dot(v,v)*6.);
          for(int i=0;i<2;i++){
            vec2 d=(v-feet[i].xy)*vec2(7.,19.);
            opacity+=.6*feet[i].z*exp(-dot(d,d));
          }
          gl_FragColor=vec4(.01,.01,.02,opacity);
        }`
    }));
    shadow.rotation.x=-Math.PI/2;
    shadow.position.y=-.898;
    scene.add(model,shadow);
    stage.append(renderer.domElement);
    controls.addEventListener('change',render);
    frame(view,false);
    status.hidden=true;
    root.querySelectorAll('.studio-presets,.studio-tools,.gait').forEach(el=>el.hidden=false);
  }
  load().catch(error=>{
    if(abort.signal.aborted)return;
    console.error(error);
    status.textContent=status.dataset.error;
  });
  return ()=>{
    stop();
    playing=false;
    watch.disconnect();
    cancelAnimationFrame(loop);
    abort.abort();
    resize.disconnect();
    controls.dispose();
    release(scene);
    environment?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}


