import {mobileActors} from './mobileGraphics.js?v=3.47.3';
import {missionArt} from './missionArt.js?v=3.47.4';
import {submit} from './battleStreams.js?v=3.47.3';

import * as T from './three.module.js';

import {clone} from './SkeletonUtils.js';
import {guardRig} from './shaftArt.js?v=3.47.1';


import {kit,loaves} from './frontKit.js?v=3.47.4';
import {band} from './warBand.js?v=3.47.1';
const {sin,cos,PI}=Math;
const V=T.Vector3;
function soldier(model,size,armed,stream){
 const actor=new T.Group(),m=armed?model.clone(true):clone(model);
 m.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(m);
 m.scale.setScalar(size/(box.max.y-box.min.y));m.updateMatrixWorld(true);box.setFromObject(m);
 const c=box.getCenter(new V());
 m.position.set(-c.x,-box.min.y,-c.z);m.updateMatrixWorld(true);
 // Some mobile GLBs are unindexed. Supply an identity index on a private
 // geometry before weighting the shield and splitting off the spear.
 const part=m.getObjectByProperty('isMesh',true);
 if(armed&&part&&!part.geometry.index){
  part.geometry=part.geometry.clone();part.geometry.setIndex(Array.from({length:part.geometry.attributes.position.count},(_,i)=>i))
 }
 const pose=armed?guardRig(m,size/152.4,stream):null;
 // The 41-joint civilian rigs fit WebGL2's uniform floor. Resolve each
 // palette in local space once instead of fetching 16 texels per vertex.
 const own=[];
 if(!armed){
  const shared=new Set();
  m.traverse(o=>{if(o.isMesh)for(const mat of [o.material].flat())shared.add(mat)});
  mobileActors(m);
  m.traverse(o=>{if(o.isMesh)for(const mat of [o.material].flat())if(!shared.has(mat))own.push(mat)});
 }
 actor.userData.disposeDress=()=>{for(const material of own)material.dispose()};
 m.traverse(o=>{if(o.isMesh)o.userData.borrowedActor=true});
 actor.add(m);actor.userData.pose=pose;
 return actor;
}
// Keep only one local rig. Capture its pose, shield and spear matrices
// independently for each ally. The walking guards retain their own rig.
function guardLine(scene,source,count){
 const stream={},model=soldier(source,77,true,stream),parts=[];
 model.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const geometry=mesh.geometry.clone(),mail=!!geometry.attributes.guardWeight;
  const batch=new T.InstancedMesh(geometry,mesh.material,count);
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  batch.name='Battle '+(mail?'shields':'spears');
  batch.userData.borrowedActor=true;
  // Instanced bounding spheres would have to be recomputed on every step.
  batch.frustumCulled=false;
  if(mail)for(const key of ['guardStep','charge']){
   geometry.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage));
  }
  scene.add(batch);parts.push({mesh,batch,mail})
 });
 return {model,begin(){for(const p of parts)p.batch.count=0},
  append(){
   model.updateMatrixWorld(true);
   for(const {mesh,batch,mail} of parts){
    const k=batch.count++;
    batch.setMatrixAt(k,mesh.matrixWorld);
    if(mail){
     const a=batch.geometry.attributes;
     stream.step.toArray(a.guardStep.array,k*3);stream.charge.toArray(a.charge.array,k*3)
    }
   }
  },
  end(){
   for(const {batch,mail} of parts){
    batch.visible=batch.count>0;
    if(!batch.visible)continue;
    submit(batch.instanceMatrix,batch.count);
    if(mail){
     const a=batch.geometry.attributes;
     submit(a.guardStep,batch.count);submit(a.charge,batch.count)
    }
   }
  },
  dispose(){
   for(const {batch,mail} of parts){batch.geometry.dispose();if(mail)batch.material.dispose()}
  }
 }
}
function theatre(scene,env,sim){
 const id=sim.s.site,desert=id===1||id===4,green=id===2||id===3;

 const sun=new T.DirectionalLight(desert?0xffdfb7:0xffebca,2.2);
 sun.position.set(-420,671,263);
 scene.add(sun,new T.HemisphereLight(0xf3f6ff,green?0x8d9167:0xb58a64,1.72));
 return missionArt(scene,env,sim,soldier);
}
export function buildView(scene,env,sim){
 const decor=theatre(scene,env,sim),food=loaves(scene,env.mobile);
 const formation=new T.Group();scene.add(formation);
 const uniform=kit(formation,sim.config.team,env.mobile);
 const army=band(formation,env.models,uniform,env.rankIndices,sim.game.foes.length);
 const line=reserveLine(scene,env,sim,formation,army);
 const guards=guardLine(scene,env.guard,sim.s.guards.length);
 return {army,dispose(){
   line?.dispose();guards.dispose();decor.dispose();
   for(const p of army.pools)p.vat.dispose()
 },draw(camera,time,intro,present=true){
  const s=sim.s;
  for(const a of sim.actorList)a.ground=env.land.floor(a.x,a.z);
  uniform.lite=env.mobile||!!s.lowDetail;
  if(!present){
   army.draw(intro?[]:sim.game.foes,camera,time,false);
   return;
  }
  for(const b of s.bread)b.ground=env.land.floor(b.x,b.z);
  decor(s,time,camera);food(s.bread,time,camera);line?.draw(s,time,camera,intro);
  guards.begin();
  if(!intro)for(const a of s.guards){
   if(a.gone)continue;
   const g=guards.model;
   const t=a.swing>0?1-a.swing/.78:0,wind=sin(PI*Math.min(1,t/.42)),jab=sin(PI*Math.max(0,Math.min(1,(t-.34)/.62)));
   const thrust=1.6*jab-.43*wind,block=a.style===1,step=a.run?sin(a.step):0;
   const lunge=12*jab-6*wind,lower=3.2*jab+1.3*Math.abs(step);
   g.position.set(a.x+sin(a.yaw)*lunge,a.ground+(a.down?8:0)-lower,a.z+cos(a.yaw)*lunge);
   g.rotation.set(a.down?0:.16*jab-.09*wind+.055*Math.abs(step),a.yaw+(block?-.52:.36)*(jab-wind),
    a.down?Math.min(1.53,(2.6-a.timer)*3):.07*step+.12*wind-.09*jab,'YXZ');
   g.userData.pose?.(step+.81*jab-.4*wind,Math.max(0,a.ready-.43*wind+.07*jab),thrust*(block?.51:1));
   guards.append();
  }
  guards.end();
  army.draw(intro?[]:sim.game.foes,camera,time);
  // Allow the preflight render to prepare even currently empty variants.
  if(time===0&&!intro)formation.traverse(o=>{if(o.isInstancedMesh)o.visible=true})
 }};
}

// The units awaiting dispatch are shown behind the fighting line. Draw their
// actual uniform once into an atlas rather than issuing a second skinned army.
function reserveLine(scene,env,sim,formation,army){
 const maxRanks=env.mobile?16:54;
 const {renderer}=env,rt=new T.WebGLRenderTarget(192,256,{depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),clear=renderer.getClearColor(new T.Color());
 const lens=new T.OrthographicCamera(-38,38,90,-10,1,400);
 lens.position.set(0,0,243);lens.lookAt(0,0,0);
 const dummy={...sim.game.foes[0],gone:false,down:false,hp:100,x:0,y:0,z:0,yaw:0,clip:'guard',phase:.3,flag:false,boss:false};
 const stand=new T.Scene();stand.add(formation);
 for(const obj of scene.children)if(obj.isLight)stand.add(obj.clone());
 try{
  renderer.setRenderTarget(rt);renderer.setClearColor(0,0);
  army.draw([dummy],lens,0);renderer.render(stand,lens)
 }finally{
  scene.add(formation);renderer.setRenderTarget(old);renderer.setClearColor(clear,alpha)
 }
 const mat=new T.MeshBasicMaterial({map:rt.texture,alphaTest:.44,side:T.DoubleSide,color:0xebe0d1});
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(76,100),mat,maxRanks);
 mesh.userData.keepMaps=true;mesh.frustumCulled=false;scene.add(mesh);
 const o=new T.Object3D();
 return {dispose:()=>rt.dispose(),draw(s,time,camera,hide){
  mesh.count=0;
  const n=Math.min(sim.config.waves[s.stage]-s.issued,maxRanks);
  if(!n||hide||s.mode!=='active'||camera.position.z< -450)return;
  const lake=s.site===3,bridge=lake&&(s.stage===1||s.stage===2),wide=lake?3:env.mobile?4:7;
  const throat=bridge?(s.stage===2?192:271):lake?300:525;
  for(let j=0;j<n;j++){
   const r=Math.floor(j/wide),lane=j%wide;
   const stride=(time*1.84+j*.023)%1,slide=(r+1-(time*1.82%1))*42;
   const x=(lane-(wide-1)*.5)*(lake?(bridge?41:30):46)+6*sin(time*2+lane)+(!lake?sin(r*1.8)*15:0),z=-throat-slide;
   if(lake&&!bridge&&slide>58||bridge&&slide>100)continue;
   const d=Math.hypot(sim.game.h.x-x,sim.game.h.z-z);
   if(d<168)continue;
   o.position.set(x,env.land.floor(x,z)+40+2.1*sin(stride*2*PI),z);
   o.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z);
   o.rotation.z=.035*cos(stride*PI*2);
   const size=(.95+.055*cos(j))*T.MathUtils.smoothstep(d,168,274);
   o.scale.set(size,size*(1+.035*sin(stride*2*PI)),size);o.updateMatrix();
   mesh.setMatrixAt(mesh.count++,o.matrix);
  }
  submit(mesh.instanceMatrix,mesh.count)
 }}
}
