import {convoy} from './convoy.js?v=3.47.3';
import {submit} from './battleStreams.js?v=3.47.3';

import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
import {clone} from './SkeletonUtils.js';
import {guardRig} from './shaftArt.js?v=3.47.1';


import {kit,loaves} from './frontKit.js?v=3.47.1';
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
function merge(items,mat,parent){
 const g=mergeGeometries(items);for(const v of items)v.dispose();
 const m=new T.Mesh(g,mat);parent.add(m);return m
}
function cart(boat){
 const g=new T.Group(),wood=new T.MeshStandardMaterial({color:0x784023,roughness:.84});
 const timber=[],rim=[];
 for(const sign of [-1,1]){
  if(!boat){
   const hub=new T.TorusGeometry(16,2.4,5,20).rotateY(PI/2).translate(sign*25,17,0);
   rim.push(hub);
   for(let i=0;i<5;i++)timber.push(new T.BoxGeometry(2,32,1.6).rotateX(i*.628).translate(sign*25,17,0));
   timber.push(new T.BoxGeometry(3,3,102).translate(13*sign,19,28))
  }
  for(let j=0;j<5;j++){
   const plank=new T.BoxGeometry(3,5,boat?127:58,1,1,boat?12:1);
   const p=plank.attributes.position;
   if(boat)for(let k=0;k<p.count;k++){
    const z=p.getZ(k),f=(z/64)**2;
    p.setX(k,p.getX(k)+sign*(j*1.4-(21+j*1.4)*f));p.setY(k,p.getY(k)+f*13);
   }
   plank.translate(21*sign,(boat?4:21)+j*5.2,0);plank.computeVertexNormals();timber.push(plank);
  }
 }
 for(let i=0;i<5;i++)timber.push(new T.BoxGeometry(41,4,boat?13:11.8).translate(0,boat?6:19,(i-2)*(boat?13:12)));
 if(boat){
  timber.push(new T.BoxGeometry(3,98,3).translate(0,51,0));
  const sail=new T.PlaneGeometry(53,56,10,2),p=sail.attributes.position;
  for(let j=0;j<p.count;j++)p.setZ(j,10*cos(p.getX(j)*.061));
  sail.computeVertexNormals();sail.translate(0,65,0);
  merge([sail],new T.MeshStandardMaterial({side:2,color:0xf1e1bb}),g)
 }else{
  for(let j=0;j<3;j++)timber.push(new T.BoxGeometry(42,6,3).translate(0,24+j*6,-29));
  merge(rim,new T.MeshStandardMaterial({color:0x372319}),g);
  const sack=new T.Mesh(new T.SphereGeometry(16,10,7),new T.MeshStandardMaterial({color:0xc6a875,roughness:.96}));
  sack.position.set(0,34,2);sack.scale.y=1.22;g.add(sack)
 }
 merge(timber,wood,g);return g
}
function theatre(scene,env,sim){
 const id=sim.s.site,desert=id===1||id===4,green=id===2||id===3,lake=id===3,phone=env.mobile;
 const ease=T.MathUtils.smoothstep;
 const sun=new T.DirectionalLight(desert?0xffdfb7:0xffebca,2.2);
 sun.position.set(-420,671,263);
 scene.add(sun,new T.HemisphereLight(0xf3f6ff,green?0x8d9167:0xb58a64,1.72));
 const tex=id===2?env.world.dirtMap.clone():null;if(tex)tex.needsUpdate=true;
 const group=new T.Group();scene.add(group);
 const items=[];
 for(let i=0;i<(id===4?1:3);i++){
  const o=lake||desert?cart(lake):id===0&&env.civilian?soldier(env.civilian,59,false):null;
  if(o){items.push(o);group.add(o)}
 }
 const lights=[];
 const passengers=env.civilian&&(lake||id===2)?Array.from({length:lake?3:2},()=>soldier(env.civilian,58,false)):[];
 const groupPose=lake?convoy(scene,passengers):null;
 if(!groupPose)for(const p of passengers)scene.add(p);
 const wagon=id===0?cart(false):null;
 if(wagon)scene.add(wagon);
 if(id===2){
  for(let side of [-1,1]){
   const stand=new T.Mesh(new T.CylinderGeometry(17,27,81,9),new T.MeshStandardMaterial({color:0x846142,map:tex}));
   stand.position.set(side*271,39,-398);scene.add(stand);
   const light=new T.Mesh(new T.IcosahedronGeometry(13,1),new T.MeshBasicMaterial({color:0xffb327,toneMapped:false}));
   scene.add(light);light.position.set(side*271,90,-398);light.userData.pole=stand;lights.push(light)
  }
 }
 const update=(s,time,camera)=>{
  const p=s.stage,u=s.phase;
  const ground=env.land.floor;
  if(wagon){wagon.visible=p===1&&u<.97;wagon.position.set(210*(1-u),0,74-534*u);wagon.rotation.y=PI}
  if(wagon?.visible)wagon.position.y=ground(wagon.position.x,wagon.position.z);
  passengers.forEach((a,j)=>{
   if(lake){
    const f=ease(p+u,j===0?0:j===1?.76:2,j===0?.99:j===1?1.42:3);
    a.visible=f<1&&p===0;
    a.position.set(68+15*j+30*f,1.5*Math.abs(sin(6*time+j)),(72-56*j)*(1-f)+(-143+j*62)*f);
    a.rotation.y=Math.atan2((j%2?1:-1)*238,-513+j*214)
   }else{
    a.visible=p===1&&(!s.choice||u<.66);
    a.position.set((j?1:-1)*192,0,-56+460*u);a.rotation.y=0
   }
   a.position.y+=ground(a.position.x,a.position.z);
  });
  groupPose?.draw(camera);
  for(const [j,o] of items.entries()){
   if(lake){
    const sails=[1,1,3][j],f=ease((p-sails)+u,j===1?.44:0,1);
    o.visible=(p===0||p===3)&&f<1;
    o.position.set(248+j*44+f*613,env.water-env.land.origin.y+1.3*cos(time+j),-166+j*142-f*256);o.rotation.y=1.9;
   }else if(desert){
    o.visible=s.carts[j]>0;
    const f=id===4?(p+u)/3:ease(p+u,j*.67,2.2+j*.82);
    o.position.set(id===4?111:193+(j-1)*87,0,365-810*f);o.rotation.y=PI;
   }else{
    const f=ease(p+u,[0,2,2.46][j],[1,2.53,3][j]);
    o.position.set((j%2?1:-1)*(229*(1-f)+21)+6*sin(time*4+j),Math.abs(1.8*sin(time*7)),388-f*870-j*41);
    o.rotation.y=PI;o.visible=f<1;
   }
   if(!lake)o.position.y+=ground(o.position.x,o.position.z);
  }
  for(let k=0;k<lights.length;k++){
   const pnt=lights[k].position;
   lights[k].visible=p+u>=k+.73;lights[k].scale.y=1.4+.37*sin(11*time);
   pnt.y=90+ground(pnt.x,pnt.z);lights[k].userData.pole.position.y=pnt.y-51;
  }
 }
 update.dispose=()=>groupPose?.dispose();
 return update;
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
