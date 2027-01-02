import {blocksSight} from './battleFollow.js?v=3.50.0';
import {mobileActors} from './mobileGraphics.js?v=3.47.3';
import {missionArt} from './missionArt.js?v=3.48.3';
import {submit} from './battleStreams.js?v=3.47.3';

import * as T from './three.module.js';

import {clone} from './SkeletonUtils.js';
import {guardRig} from './shaftArt.js?v=3.47.1';


import {kit,loaves} from './frontKit.js?v=3.48.3';
import {band} from './warBand.js?v=3.48.3';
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
 return {model,parts,begin(){for(const p of parts)p.batch.count=0},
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
 const seats=env.mobile?12:24,allied=env.mobile?5:8;
 const uniform=kit(formation,sim.config.team,env.mobile,Math.max(40,seats));
 const army=band(formation,env.models,uniform,env.rankIndices,Math.max(seats,40));
 const guards=guardLine(scene,env.guard,Math.max(40,allied));
 const crowd=ranks(scene,env,sim,formation,army,guards,seats,allied);
 return {army,set crowded(v){crowd.tight=v},dispose(){
   crowd.dispose();guards.dispose();decor.dispose();
   for(const p of army.pools)p.vat.dispose()
 },draw(camera,time,intro,present=true){
  const s=sim.s;
  if(!present)return;
  for(const a of sim.actorList)if(!a.gone&&(a.x!==a.floorX||a.z!==a.floorZ)){
   a.ground=env.land.floor(a.x,a.z);a.floorX=a.x;a.floorZ=a.z
  }
  uniform.lite=env.mobile||!!s.lowDetail;
  for(const b of s.bread)b.ground=env.land.floor(b.x,b.z);
  decor(s,time,camera);food(s.bread,time,camera);crowd.draw(camera,intro);
  guards.begin();
  if(!intro)for(const a of crowd.allies){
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
  army.draw(intro?[]:crowd.close,camera,time);
  // Allow the preflight render to prepare even currently empty variants.
  if(time===0&&!intro)formation.traverse(o=>{if(o.isInstancedMesh)o.visible=true})
 }};
}

// Bake the same rigged actors from eight directions in a single pass.
// Each distant pose is selected by that soldier's true position, yaw,
// stride or attack. No copies of reserves or decorative formations.
function ranks(scene,env,sim,formation,army,guards,seats,allied){
 const {renderer}=env,old=renderer.getRenderTarget(),clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
 const extended=!!env.valley,states=extended?12:5;
 const cols=8,rows=states*2,w=94,height=108;
 const heightPx=extended?Math.min(148,Math.floor(renderer.capabilities.maxTextureSize/rows)):env.mobile?128:184;
 const rt=new T.WebGLRenderTarget(cols*(env.mobile?112:160),rows*heightPx,{depthBuffer:true});
 const lens=new T.OrthographicCamera(0,cols*w,rows*height,0,1,900);
 lens.position.set(0,0,500);lens.updateMatrixWorld();
 const stand=new T.Scene(),poses=[];
 for(const obj of scene.children)if(obj.isLight)stand.add(obj.clone());
 stand.add(formation);
 for(const p of guards.parts)stand.add(p.batch);
 // Each page fits the existing 40-instance streams. Do not enlarge the
 // live skeleton budget just to bake the additional phases.
 const auto=renderer.autoClear;
 try{
  renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.autoClear=false;
  for(let start=0;start<states;start+=5){
   guards.begin();poses.length=0;
   for(let row=start;row<Math.min(start+5,states);row++)for(let col=0;col<cols;col++){
    const yaw=col*PI/4,x=(col+.5)*w,y=row*height+9;
    const clip=row<4?'run':row<7?'thrust':row<10?'cut':row===10?'guard':'recoil';
    const phase=row<4?(row+.5)/4:!extended?.54:row<10?[.32,.67,.85][(row-4)%3]:.51;
    poses.push({...sim.game.foes[0],gone:false,down:false,hp:100,x,y:0,z:0,ground:y,yaw,width:1,height:1,depth:1,
     clip,phase,flag:false,boss:false});
    const g=guards.model;g.position.set(x,y+height*states,0);
    const prep=row===4||row===7,jab=row===5||row===8,side=row>=7&&row<=9;
    const reach=prep?-.46:jab?1.95:row===6||row===9?.8:0;
    g.rotation.set(!extended?(row===4?.19:0):row===11?-.44:.17*reach,yaw+(side?(prep?.87:-.66):0),0,'YXZ');
    g.userData.pose?.(row<4?sin(phase*PI*2):!extended?.7:.42*reach,extended&&prep?.41:.85,extended?reach:row===4?1:0);
    guards.append()
   }
   guards.end();army.draw(poses,lens,0);renderer.render(stand,lens)
  }
 }finally{
  renderer.autoClear=auto;scene.add(formation);for(const p of guards.parts)scene.add(p.batch);
  renderer.setRenderTarget(old);renderer.setClearColor(clear,alpha)
 }
 const cap=sim.actorList.length;
 // Overlapping ranks use the depth of the nearer fighters. Avoid
 // processing empty texels below the feet and above the tallest spear.
 const geo=new T.PlaneGeometry(w,height-5).translate(0,(height+5)*.5-9,0);
 const uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setY(i,(5+(height-5)*uv.getY(i))/height);
 const tiles=new T.InstancedBufferAttribute(new Float32Array(cap*2),2).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('frameCell',tiles);
 const mat=new T.MeshBasicMaterial({map:rt.texture,alphaTest:.32,side:T.DoubleSide,toneMapped:false});
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 frameCell;\n'+shader.vertexShader.replace('#include <uv_vertex>',
   '#include <uv_vertex>\n vMapUv=(frameCell+mix(vec2(.006),vec2(.994),uv))/vec2(8.,'+rows+'.);')
 };
 mat.customProgramCacheKey=()=>'ranks-'+rows;
 const mesh=new T.InstancedMesh(geo,mat,cap);mesh.frustumCulled=false;mesh.userData.keepMaps=true;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 mesh.renderOrder=2;
 const o=new T.Object3D(),frustum=new T.Frustum(),vp=new T.Matrix4(),bound=new T.Sphere(),close=[],allies=[],distant=[];
 const compare=(a,b)=>a.priority-b.priority;
 function group(source,list,limit,cam){
  const allyLimit=source===sim.s.guards;
  list.length=0;
  for(const a of source){
   if(a.gone)continue;
   bound.center.set(a.x,a.ground+38+a.y,a.z);bound.radius=a.boss?124:92;
   a.inView=frustum.intersectsSphere(bound);a.rankHidden=!a.inView;
   if(!a.inView)continue;
   const d=cam.position.distanceToSquared(bound.center);
   const hero=sim.game.h;
   a.screened=blocksSight(cam.position,hero,a);
   if(a.screened){a.inView=false;a.rankHidden=true;continue}
   const combat=(hero.x-a.x)**2+(hero.z-a.z)**2;
   // Never turn a foreground face into an enlarged atlas cell. Use
   // actual camera distance, including during a turn or mission close-up.
   const near=env.mobile?192:248;
   a.foreground=d<(near*(a.detailed?1.06:1))**2;
   a.priority=a.foreground?d-1e6:a.boss&&d<520**2?-1:(d*.71+combat*.29)*(a.detailed?.86:1);
   list.push(a)
  }
  list.sort(compare);
  for(let j=0;j<list.length;j++){
   const a=list[j];
   a.detailed=a.boss||a.foreground&&j<(allyLimit?allied:seats)||j<limit&&((a.priority<(env.mobile?380:468)**2)||a.flag||a.down);
   if(a.detailed)continue;
   distant.push(a)
  }
  let n=0;for(const a of list)if(a.detailed)list[n++]=a;
  list.length=n
 }
 function submitRanks(cam){
  // Interleave the two armies front to back for early depth rejection.
  distant.sort(compare);
  for(const a of distant){
   const ally=sim.s.guards[a.id]===a;
   const dx=cam.position.x-a.x,dz=cam.position.z-a.z;
   const yaw=Math.atan2(dx,dz);
   const phase=ally?a.step/(2*PI):a.phase;
   const action=a.clip==='thrust'?4:7;
   const frame=extended?(a.down?10:a.clip==='recoil'?11:a.mode==='strike'?action+(a.swing<.48?0:a.swing<.77?1:2):
    a.run?(Math.floor(phase*4)%4+4)%4:10):(ally?a.swing>0:a.mode==='strike')?4:(Math.floor(phase*4)%4+4)%4;
   const col=(Math.round((a.yaw-yaw)*4/PI)%8+8)%8;
   const k=mesh.count++;
   tiles.setXY(k,col,frame+(ally?states:0));
   o.position.set(a.x,a.ground+a.y,a.z);
   o.rotation.set(a.down?-1.49*(extended?a.phase:1):0,yaw,a.down&&extended?a.phase*a.unit.lean:0,'YXZ');
   o.scale.set(a.width||1,a.height||1,1);o.updateMatrix();mesh.setMatrixAt(k,o.matrix)
  }
 }
 return {close,allies,dispose(){rt.dispose()},draw(cam,hide){
  mesh.count=0;close.length=allies.length=distant.length=0;
  if(!hide){
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   const busy=sim.s.lowDetail||sim.s.slow;
   group(sim.game.foes,close,this.tight?(extended?15:env.mobile?5:8):busy?(env.mobile?8:16):seats,cam);
   group(sim.s.guards,allies,this.tight?(extended?8:env.mobile?2:3):busy?(env.mobile?2:5):allied,cam);
   submitRanks(cam)
  }
  mesh.visible=mesh.count>0;
  if(mesh.count){submit(mesh.instanceMatrix,mesh.count);submit(tiles,mesh.count)}
 }}
}

export {soldier,guardLine,ranks};
