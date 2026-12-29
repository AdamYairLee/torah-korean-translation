// All flight states drive the same articulated mesh. The span folds in
// local feather coordinates before the shoulder, wrist and foot transforms.
import {floor as groundAt} from './travel.js?v=3.42.4';
import * as T from './three.module.js';
import {GLTFLoader} from './GLTFLoader.js';
const {sin,cos,PI}=Math, ease=T.MathUtils.smoothstep, damp=T.MathUtils.damp;
export async function loadEagle(scene,renderer,camera){
 const {scene:skin}=await new GLTFLoader().loadAsync('./Gilboa.glb?v=3.44.0');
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
 if(!socket||!tack||!joint.HandL||!parts.length)throw Error('Incomplete flight rig');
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
 // Bind-space samples at the three front talons. No mesh raycasts.
 const probe=new T.Vector3(),offsets=[0,0],vertical=new T.Vector3(0,1,0),align=new T.Quaternion();
 function settle(step,walk){
  const up=Math.max(.7,cos(root.rotation.x)*cos(root.rotation.z));
  for(let j=0;j<2;j++){
   const foot=feetJ[j];
   foot.updateWorldMatrix(true,false);
   let rise=-Infinity;
   for(let k=-1;k<=1;k++){
    probe.set((j?-.03:.03)+.081*k,.79-.053*Math.abs(k),-.33).applyMatrix4(foot.matrixWorld);
    rise=Math.max(rise,groundAt(probe.x,probe.z)-probe.y);
   }
   offsets[j]=T.MathUtils.clamp(rise-.45+(walk?3.5*Math.max(0,(j?-1:1)*sin(step)):0),-12,13);
  }
  const body=(offsets[0]+offsets[1])*.5;
  skin.position.y+=body;
  for(let j=0;j<2;j++)feetJ[j].position.z+=(offsets[j]-body)/(34*up);
 }
 // body origin height 0.90 m in the perch pose
 function pose(dt,mode,progress,yaw,bank,pitch,ground,saddle){
  root.visible=true;t+=dt;tack.visible=saddle;
  const walk=mode==='walk',rest=mode==='rest',launch=mode==='launch',land=mode==='land',fast=mode==='fast',dive=mode==='dive';
  const target=rest?1:walk?.53:launch?1-ease(progress,0,.29):land?ease(progress,.77,1):dive?.83:fast?.43:0;
  fold=launch||land?target:damp(fold,target,rest?6:8,dt);
  const contact=rest||walk?1:land?ease(progress,.32,.85):launch?1-ease(progress,.23,.65):0;
  feet=damp(feet,contact,12,dt);
  const hz=land?1.5:launch?1.35:fast?1.65:.63;
  phase+=dt*hz*PI*2;
  amp=damp(amp,rest?0:walk?.17:launch||land?1.14:dive?.018:fast?.42:mode==='soar'?.082:1,6,dt);
  grip=damp(grip,fast||dive?1:0,6,dt);
  for(const m of parts)m.morphTargetInfluences[0]=fold;
  const step=t*8.5,tilt=walk?.114*sin(step):0;
  root.rotation.set(-pitch,yaw,bank+tilt);
  skin.position.y=rest?.55*sin(t*2):walk?2*Math.abs(sin(step)):1.7*amp*cos(phase);
  for(let i=0;i<2;i++){
    const s=i?-1:1;
    arms[i].rotation.set(.025*amp*cos(phase),-s*(.059*(1-fold)+amp*.42*sin(phase)),s*(grip*.19+.058*amp*cos(phase)));
    fore[i].rotation.set(.043*amp*sin(phase),s*(amp*-.22*sin(phase-.76)+grip*.19),s*(grip*.31+.068*amp*cos(phase-.5)));
    hands[i].rotation.set(.077*amp*cos(phase),-s*.28*amp*sin(phase-1.45),s*(grip*.11+.074*amp*cos(phase-.92)));
    feetJ[i].rotation.x=-1.24*feet+(walk?.52*s*cos(step):0);
    feetJ[i].position.z=-.195;
  }
  joint.Tail.rotation.set(.088*amp*cos(phase)+(land?.23:0)-.13*feet,0,-bank*.44);
  joint.Head.rotation.set(-.27*feet+.042*cos(t*2)+.21*pitch,bank*.42,rest?.34*sin(t*1.21):-.11*bank);
  joint.Jaw.rotation.x=launch&&progress<.53?.17:0;
  if(rest||walk)settle(step,walk);
  const p=root.position,h=p.y-ground;
  shadow.visible=h<650;
  if(shadow.visible){
   shadow.position.set(p.x,ground+1.3,p.z);shadow.rotation.set(-PI/2,yaw,0);
   if(rest||walk){
    probe.set(groundAt(p.x-15,p.z)-groundAt(p.x+15,p.z),30,groundAt(p.x,p.z-15)-groundAt(p.x,p.z+15)).normalize();
    shadow.quaternion.premultiply(align.setFromUnitVectors(vertical,probe));
   }
   shadow.scale.set(410-312*fold,167,1);
   shadow.material.uniforms.strength=(1-ease(h,28,650))*.39;
  }
 }
 return {root,socket,pose,hide(){root.visible=shadow.visible=false},get fold(){return fold}};
}

