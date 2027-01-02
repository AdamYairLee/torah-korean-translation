// All flight states drive the same articulated mesh. The span folds in
// local feather coordinates before the shoulder, wrist and foot transforms.
import {floor as groundAt} from './travel.js?v=3.42.4';
import * as T from './three.module.js';
import {GLTFLoader} from './GLTFLoader.js';
const {sin,cos,PI}=Math, ease=T.MathUtils.smoothstep, damp=T.MathUtils.damp;
export async function loadEagle(scene,renderer,camera){
 const {scene:skin}=await new GLTFLoader().loadAsync('./Gilboa.glb?v=3.44.2');
 const root=new T.Group(),parts=[],joint={},socket=skin.getObjectByName('saddleSocket');
 root.name='Gilboa eagle';root.add(skin);skin.scale.setScalar(34);
 root.rotation.order='YXZ';
 let tack;
 skin.traverse(o=>{
   if(o.isBone)joint[o.name.replaceAll('.','')]=o;
   if(!o.isMesh)return;
   o.castShadow=false;o.receiveShadow=false;o.frustumCulled=false;
   if(o.material.name==='Saddle')tack=o;
   if(o.morphTargetInfluences)parts.push(o);
   if(o.material.map)o.material.map.anisotropy=2;
   if(o.material.name==='Keratine'){o.material.roughness=.253;o.material.specularIntensity=.94}
 });
 if(!socket||!tack||!joint.PadL||!joint.HalluxR||!joint.HandL||!parts.length)throw Error('Incomplete flight rig');
 const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{strength:{value:0}},
   vertexShader:'varying vec2 u; void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 u;uniform float strength;
    void main(){
     float a=abs(u.x);float wing=length(vec2(a,(u.y-.16*cos(a*6.))*(2.+a)));
     float trunk=length(vec2(u.x*4.,u.y));
     gl_FragColor=vec4(.053,.032,.015,strength*(1.-smoothstep(.04,1.,min(wing,trunk))));
    }`
 }));
 shadow.name='Eagle contact';shadow.rotation.order='YXZ';shadow.rotation.x=-PI/2;
 // Prime skin and morph variants without drawing into the live world.
 if(renderer.compileAsync){
   const scratch=new T.Scene();scratch.add(root,shadow);
   await renderer.compileAsync(scratch,camera,scene);scratch.clear();
 }
 root.visible=shadow.visible=false;scene.add(root,shadow);
 let t=0,phase=0,fold=1,feet=1,amp=0,grip=0;
 const feetJ=[joint.FootL,joint.FootR],arms=[joint.ArmL,joint.ArmR],fore=[joint.ForeL,joint.ForeR],hands=[joint.HandL,joint.HandR];
 // Blender's -Y is the beak direction. Keep the sole in the terrain
 // frame, independent of the banking body and flexing hock.
 const legs=['L','R'].map((id,i)=>({
   upper:feetJ[i],lower:joint['Shank'+id],sole:joint['Pad'+id],
   front:joint['Toes'+id],rear:joint['Hallux'+id],sign:i?-1:1
 }));
 const upAxis=new T.Vector3(0,1,0),xAxis=new T.Vector3(1,0,0);
 const align=new T.Quaternion(),flat=new T.Quaternion(),rot=new T.Quaternion(),inv=new T.Quaternion();
 const probe=new T.Vector3(),hip=new T.Vector3(),solePoint=new T.Vector3();
 const rotMatrix=new T.Matrix4(),yawFrame=new T.Quaternion(),footFrame=new T.Quaternion(),airRot=new T.Quaternion();
 const unit=34, L1=unit*Math.hypot(.23,.295),L2=unit*Math.hypot(.22,.311);
 const bind1=Math.atan2(.23,.295),bind2=Math.atan2(-.22,.311);
 const clamp=T.MathUtils.clamp,acos=x=>Math.acos(clamp(x,-1,1));
 const contacts=[[0,0,.099],[-.212,-.323,.101],[.007,-.396,.101],[.223,-.28,.101],[-.11,.318,.101]];
 function normalAt(x,z,out,radius){
  probe.set(groundAt(x-radius,z)-groundAt(x+radius,z),2*radius,groundAt(x,z-radius)-groundAt(x,z+radius)).normalize();
  out.setFromUnitVectors(upAxis,probe);
 }
 function plant(leg,weight,step,yaw,reach){
  const {upper,lower,sole,front,rear,sign}=leg;
  // Keep toes curled against the belly throughout the power stroke.
  const air1=.995+sin(phase-.7)*.027,air2=.802,air3=-1.29;
  upper.rotation.set(air1,0,0);lower.rotation.set(air2,0,0);sole.rotation.set(air3,0,0);
  front.rotation.set(.94*(1-weight),0,0);rear.rotation.set(-1.26*(1-weight),0,0);
  if(weight<.0001)return;
  // 28 world units/sec. Move the supporting foot back at the speed
  // of the body, then lift and reach forward with the other foot.
  const u=(step/(2*PI)+(sign===1?0:.5))%1;
  const swing=Math.max(0,u*2-1),lift=Math.sin(PI*swing)**2*stride;
  const advance=(u<.5?1-4*u:-cos(PI*swing))*stride*28*PI/17+reach;
  hip.copy(upper.position).applyMatrix4(upper.parent.matrixWorld);
  const x=hip.x+sin(yaw)*advance,z=hip.z+cos(yaw)*advance;
  const floor=groundAt(x,z);
  // Sample the four claws only near contact. In the approach, extend
  // the legs forward without chasing distant terrain underneath.
  const landing=ease(hip.y-floor,29,36);
  if(landing<1)normalAt(x,z,align,8);else align.identity();
  footFrame.copy(align).multiply(flat);
  let padY=floor+3.36;
  if(landing<1){
   for(const contact of contacts){
    solePoint.set(sign*contact[0],contact[1],-contact[2]).multiplyScalar(unit).applyQuaternion(footFrame);
    padY=Math.max(padY,groundAt(x+solePoint.x,z+solePoint.z)-solePoint.y);
   }
  }
  const drop=T.MathUtils.lerp(hip.y-padY+.09-3.9*lift,20,landing);
  const dist=clamp(Math.hypot(advance,drop),6,L1+L2-.01);
  const line=Math.atan2(-advance,drop);
  const a=line+acos((dist*dist+L1*L1-L2*L2)/(2*dist*L1))-bind1;
  const b=line-acos((dist*dist+L2*L2-L1*L1)/(2*dist*L2))-bind2;
  rot.setFromAxisAngle(xAxis,a);
  airRot.copy(upper.quaternion);
  upper.quaternion.copy(inv).multiply(flat).multiply(rot).slerp(airRot,1-weight);
  lower.rotation.x=T.MathUtils.lerp(air2,b-a,weight);
  airRot.copy(sole.quaternion);
  rot.setFromAxisAngle(xAxis,b);
  sole.quaternion.copy(flat).multiply(rot).invert().multiply(footFrame);
  rot.setFromAxisAngle(xAxis,.11*lift-landing*.15);
  sole.quaternion.multiply(rot).slerp(airRot,1-weight);
 }
 let stride=0,stepTime=0;
 // body origin height 0.90 m in the perch pose
 function pose(dt,mode,progress,yaw,bank,pitch,ground,saddle){
  root.visible=true;t+=dt;tack.visible=saddle;
  const walk=mode==='walk',rest=mode==='rest',launch=mode==='launch',land=mode==='land',fast=mode==='fast',dive=mode==='dive';
  const target=rest?1:walk?.53:launch?1-ease(progress,0,.29):land?ease(progress,.77,1):dive?.83:fast?.43:0;
  fold=launch||land?target:damp(fold,target,rest?6:8,dt);
  const contact=rest||walk?1:land?ease(progress,.29,.74):launch?1-ease(progress,.22,.51):0;
  feet=launch||land?contact:damp(feet,contact,15,dt);
  const hz=land?1.5:launch?1.35:fast?1.65:.63;
  // Cross the start of a downstroke once, even on a long render frame.
  const cycle=Math.floor((phase-2.05)/(2*PI));
  phase+=dt*hz*PI*2;
  const downstroke=cycle!==Math.floor((phase-2.05)/(2*PI));
  amp=damp(amp,rest?0:walk?.17:launch||land?1.14:dive?.018:fast?.42:mode==='soar'?.082:1,6,dt);
  grip=damp(grip,fast||dive?1:0,6,dt);
  for(const m of parts)m.morphTargetInfluences[0]=fold;
  stride=damp(stride,walk?1:0,19,dt);
  if(walk)stepTime+=dt*8.5;
  const step=stepTime,tilt=.088*stride*sin(step);
  root.rotation.set(-pitch,yaw,bank+tilt);
  skin.position.y=rest?.55*sin(t*2):walk?.96*Math.abs(sin(step)):1.7*amp*cos(phase);
  for(let i=0;i<2;i++){
    const s=i?-1:1;
    arms[i].rotation.set(.025*amp*cos(phase),-s*(.059*(1-fold)+amp*.42*sin(phase)),s*(grip*.19+.058*amp*cos(phase)));
    fore[i].rotation.set(.043*amp*sin(phase),s*(amp*-.22*sin(phase-.76)+grip*.19),s*(grip*.31+.068*amp*cos(phase-.5)));
    hands[i].rotation.set(.077*amp*cos(phase),-s*.28*amp*sin(phase-1.45),s*(grip*.11+.074*amp*cos(phase-.92)));
  }
  joint.Tail.rotation.set(.088*amp*cos(phase)+(land?.23:0)-.13*feet,0,-bank*.44);
  joint.Head.rotation.set(-.27*feet+.042*cos(t*2)+.21*pitch,bank*.42,rest?.34*sin(t*1.21):-.11*bank);
  joint.Jaw.rotation.x=launch&&progress<.53?.17:0;
  if(feet>.0001){
   const spine=feetJ[0].parent;
   spine.updateWorldMatrix(true,false);
   inv.setFromRotationMatrix(rotMatrix.extractRotation(spine.matrixWorld)).invert();
   yawFrame.setFromAxisAngle(upAxis,yaw);
   flat.copy(yawFrame).multiply(rot.setFromAxisAngle(xAxis,-PI/2));
  }
  const reach=2.1+(land?5.6*(1-ease(progress,.8,1)):0);
  for(const leg of legs)plant(leg,feet,step,yaw,reach);
  const p=root.position,h=p.y-ground;
  shadow.visible=h<650;
  if(shadow.visible){
   shadow.position.set(p.x,ground+1.3,p.z);shadow.rotation.set(-PI/2,yaw,0);
   if(h<50){
    normalAt(p.x,p.z,align,15);shadow.quaternion.premultiply(align);
   }
   shadow.scale.set(410-312*fold,167,1);
   shadow.material.uniforms.strength=(1-ease(h,28,650))*.39;
  }
  return downstroke&&!rest&&!walk&&!dive&&mode!=='soar'?amp*(1-fold):0
 }
 return {root,socket,pose,hide(){root.visible=shadow.visible=false},get fold(){return fold}};
}

