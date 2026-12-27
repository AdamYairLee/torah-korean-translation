import * as T from './three.module.js';

// The optional meshopt stream contains indices only. These are bound to
// the original rigged mesh, never to a clone of the animation or materials.
async function readIndices(mobile){
 const path=mobile?'./assets/models/mobile/runners341.bin':'./assets/models/runners341.bin';
 const {MeshoptDecoder:D}=await import('./meshopt_decoder.module.js');
 if(!D.supported)return null;
 const [res]=await Promise.all([fetch(new URL(path,import.meta.url)),D.ready]);
 if(!res.ok)return null;
 const src=await res.arrayBuffer(),view=new DataView(src),levels=new Map();
 for(let pos=0;pos<src.byteLength;){
  const nv=view.getUint32(pos,true),full=view.getUint32(pos+4,true);
  const count=view.getUint32(pos+8,true),length=view.getUint32(pos+12,true);
  pos+=16;
  if(!nv||nv>65535||!count||count%3||count>=full||count>48000||!length||pos+length>src.byteLength||levels.size>=9)return null;
  const ids=new Uint16Array(count);
  D.decodeIndexBuffer(new Uint8Array(ids.buffer),count,2,new Uint8Array(src,pos,length));
  for(let k=0;k<count;k++)if(ids[k]>=nv)return null;
  levels.set(nv+':'+full,new T.BufferAttribute(ids,1));
  pos+=length;
 }
 return levels.size===9?levels:null;
}

// Ignore hidden render subtrees during the normal scene walk. A forced
// bounds/skeleton refresh still works. Visibility never controls simulation.
function updateActor(force){
 if(!force&&!this.visible){
  this.updateWorldMatrix(false,false);
  this.matrixWorldNeedsUpdate=true;
  return;
 }
 T.Object3D.prototype.updateMatrixWorld.call(this,force);
}
function idleWhenHidden(actor){
 if(actor?.updateMatrixWorld===T.Object3D.prototype.updateMatrixWorld)actor.updateMatrixWorld=updateActor;
}
export function runnerDetail(mobile){
 let levels=null;
 readIndices(mobile).then(data=>{levels=data}).catch(()=>{}); // full detail on old offline installs
 const variants=new WeakMap(),registry=new WeakMap();
 const start=mobile?182:223,close=mobile?154:190;
 function detail(root,d2,far,near,fleece){
  if(!root||(!levels&&!fleece))return;
  let rec=registry.get(root);
  if(!rec){
   if(d2<=far*far)return;
   const parts=[];
   root.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.geometry.index||mesh.geometry.groups.length)return;
    const g=mesh.geometry,n=g.attributes.position.count;
    const index=fleece?(mesh.isSkinnedMesh&&fleece.max<n&&fleece.index.count<g.index.count?fleece.index:null):levels.get(n+':'+g.index.count);
    if(!index)return;
    let reduced=variants.get(g);
    if(!reduced){
     reduced=new T.BufferGeometry();
     for(const name in g.attributes)reduced.setAttribute(name,g.attributes[name]);
     reduced.morphAttributes=g.morphAttributes;reduced.morphTargetsRelative=g.morphTargetsRelative;
     reduced.setIndex(index);reduced.boundingSphere=g.boundingSphere;reduced.boundingBox=g.boundingBox;
     variants.set(g,reduced);
    }
    parts.push({mesh,full:g,reduced});
   });
   rec={parts,low:false,children:root.children.length};
   registry.set(root,rec);
  }
  if(!rec.parts.length){
   if(rec.children!==root.children.length)registry.delete(root);
   return;
  }
  const limit=rec.low?near:far,low=d2>limit*limit;
  if(low===rec.low)return;
  rec.low=low;
  for(const p of rec.parts)p.mesh.geometry=low?p.reduced:p.full;
 }
 // The vista is built in world space. Its long, flat sectors have very
 // large bounding spheres. Check the tighter box before submitting them.
 // Masked ridge continuations and animated water own their own visibility.
 const projection=new T.Matrix4(),frustum=new T.Frustum(),bounds=new T.Box3();
 const body=new T.Sphere(new T.Vector3(),92);
 function inView(obj){
  body.center.copy(obj.position);body.center.y+=32;
  return frustum.intersectsSphere(body);
 }
 function view(w,camera){
  camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const belts=w.distantMountains;
  if(belts?.visible)for(const mesh of belts.children){
   if(mesh.renderOrder!==4||mesh.castShadow||!mesh.geometry?.boundingBox)continue;
   mesh.visible=frustum.intersectsBox(bounds.copy(mesh.geometry.boundingBox).expandByScalar(24));
  }
  // The race resets runner and spectator visibility from distance each
  // simulation step. Don't touch free-roam, podium or paused actors.
  w.race?.clipCast(inView);
 }
 let eye,racing;
 function actor(obj){
  if(!obj)return;
  idleWhenHidden(obj);
  if(eye&&!obj.visible)return;
  const model=obj.userData.importedModel;
  if(!model)return;
  const p=obj.position;
  const d2=eye?(eye.x-p.x)**2+(eye.y-p.y-31)**2+(eye.z-p.z)**2:0;
  detail(model,d2,racing?155:start,racing?125:close);
 }
 function residents(w,camera){
  eye=camera?.position;racing=!!w.race?.active;
  for(const a of w.cityCitizens)actor(a);
  for(const a of w.kohanim)actor(a);
  actor(w.southGateGuard);actor(w.eastGateGuard);
  if(racing)actor(w.race.outlaw);
  for(const a of w.enemies)if(a.userData.importedModel)actor(a);
 }
 return {
  view,
  reset(w){residents(w,null)},
  update(w,camera,sheepLevels){
   if(w.tunnel||w.insideLoom||w.race?.overlay)return;
   residents(w,camera);
   for(const sheep of w.sheep)idleWhenHidden(sheep);
   const shop=w.sheepShop;
   if(shop?.visible&&sheepLevels?.length){
    const d2=eye.distanceToSquared(shop.position);
    for(const model of shop.children)if(model.name.startsWith('SouthGateSheepShopDisplay'))
     detail(model,d2,start,close,sheepLevels[0]);
   }
   const h=w.player;
   if(h?.visible&&!w.race){
    const d2=eye.distanceToSquared(h.position);
    detail(h.userData.staff,d2,158,130);
    detail(h.userData.waistClub,d2,158,130);
   }
  }
 };
}
