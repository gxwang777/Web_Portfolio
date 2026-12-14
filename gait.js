import * as THREE from 'three';

// Rigid linkage in metres, X forward. Each CAD segment follows one bone,
// keeping hard surface normals and the motor housings intact.
export function bindRunner(model){
  const bones={};
  const origin=new THREE.Vector3();
  function joint(name,parent,x,y,z){
    const part=model.getObjectByName(name);
    if(!part)throw new Error('Missing joint: '+name);
    const bone=new THREE.Bone();
    bones[name]=bone;
    bone.name=name+'Pivot';
    bone.userData.pivot=new THREE.Vector3(x,y,z);
    bone.position.copy(bone.userData.pivot).sub(parent.userData.pivot||origin);
    parent.add(bone);
    bone.add(part);
    part.position.copy(bone.userData.pivot).negate();
    return bone;
  }
  const pelvis=joint('Pelvis',model,-.099335,.195,0);
  const torso=joint('Torso',pelvis,-.099335,.29,0);
  const legs=[-1,1].map(side=>{
    const id=side<0?'L':'R', z=.225*side;
    const arm=joint('UpperArm'+id,torso,-.099335,.676,.18*side);
    const elbow=joint('Forearm'+id,arm,-.080335,.4183,.262*side);
    const thigh=joint('Thigh'+id,pelvis,-.023335,.0465,.18*side);
    const knee=joint('Shin'+id,thigh,-.073486,-.426284,z);
    const ankle=joint('Foot'+id,knee,-.126795,-.816917,z);
    return {side,thigh,knee,ankle,arm,elbow,contact:new THREE.Vector3()};
  });
  const rad=Math.PI/180;
  const tau=Math.PI*2;
  // One ten-frame stride from the side-on pass. Absolute sagittal angles
  // at contact, stance, extension, heel recovery and knee drive.
  const femur=[34,14,-12,-29,-24,-2,33,63,71,57];
  const shin=[-17,-27,-36,-46,-67,-87,-82,-56,-19,-7];
  const foot=[-13,-8,-24,-52,-72,-82,-66,-42,-20,-9];
  const upper=[-48,-29,-9,6,12,8,-12,-40,-64,-67];
  function sample(track,t){
    const p=t*track.length;
    const i=Math.floor(p),u=p-i;
    const at=k=>track[(i+k+track.length)%track.length];
    const a=at(-1),b=at(0),c=at(1),d=at(2);
    return (b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a))))*rad;
  }
  const toe=new THREE.Vector3(),heel=new THREE.Vector3();
  function pose(phase,weight){
    pelvis.position.copy(pelvis.userData.pivot);
    const beat=Math.sin(tau*(phase-.08));
    pelvis.rotation.y=weight*beat*.055;
    torso.rotation.set(0,-beat*.17*weight,weight*(-.285+.023*Math.cos(2*tau*phase)),'YZX');
    let floor=Infinity;
    for(const {side,thigh,knee,ankle,arm,elbow,contact} of legs){
      const t=(phase+(side>0?.5:0))%1;
      const hipAngle=sample(femur,t)+.10568;
      const kneeAngle=sample(shin,t)+.13564;
      thigh.rotation.z=hipAngle*weight;
      knee.rotation.z=(kneeAngle-hipAngle)*weight;
      ankle.rotation.z=(sample(foot,t)-kneeAngle)*weight;
      arm.rotation.z=(sample(upper,t)-.074)*weight-torso.rotation.z;
      elbow.rotation.z=(1.22+.22*Math.cos(tau*(t-.36))-(side<0?.825:.40))*weight;
      ankle.updateWorldMatrix(true,false);
      toe.set(.1994,-.0785,0).applyMatrix4(ankle.matrixWorld);
      heel.set(-.075,-.0785,0).applyMatrix4(ankle.matrixWorld);
      contact.lerpVectors(heel,toe,.5);
      contact.y=Math.min(toe.y,heel.y);
      floor=Math.min(floor,contact.y);
    }
    // The stance foot constrains pelvis height. Release it for the flight interval.
    const s=(phase*2)%1;
    const ground=-.89542;
    const support=ground-floor;
    // Bridge toe-off to the next contact without tracking the airborne heel.
    const u=THREE.MathUtils.clamp((s-.55)/.45,0,1);
    const flight=THREE.MathUtils.lerp(-.038,-.049,u)+.025*4*u*(1-u);
    const offset=(s<.55?support:Math.max(support,flight))*weight;
    pelvis.position.y+=offset;
    for(const leg of legs)leg.contact.y+=offset;
    model.updateMatrixWorld(true);
  }
  return {pose,bones,legs};
}

