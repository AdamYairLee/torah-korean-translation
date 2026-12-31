// The port is small, but a single merged object can span the entire street.
// Keep the original faces and order, and submit only runs intersecting this
// particular view. The CPU mesh always stays intact for picking and physics.
import * as T from './three.module.js';
const view=new T.Frustum(),vp=new T.Matrix4(),box=new T.Box3(),m=new T.Matrix4();
const cache=new WeakMap();

// Bounds for coherent runs of triangles. Separate index storage is allocated
// only for meshes which actually straddle a frustum plane. One GPU buffer,
// no duplicate VAOs, materials or draws. All geometries here are static.
function ranges(g){
 const p=g.attributes.position;
 const index=g.index;
 const src=index.array,step=g.attributes.soil?90:144;
 const parts=[];
 for(let start=0;start<src.length;start+=step){
  const end=Math.min(start+step,src.length);
  const bounds=new T.Box3();
  for(let k=start;k<end;k++){
   const i=src[k];bounds.expandByPoint(point.fromBufferAttribute(p,i));
  }
  parts.push({bounds:bounds.expandByScalar(.15),span:src.subarray(start,end),visible:true});
 }
 const info={parts,src,packed:null,count:src.length};
 cache.set(g,info);
 return info;
}
const point=new T.Vector3();

// Compact bounds for short contiguous runs. Built once per index buffer,
// in the terrain worker for streamed tiles. No per-run objects or copies.
const run=54;
export function terrainBounds(g){
 const src=g.index.array,p=g.attributes.position.array;
 const a=new Float32Array(6*Math.ceil(src.length/run));
 for(let k=0,j=0;k<src.length;k+=run,j+=6){
  let x=Infinity,y=x,z=x,u=-x,v=u,w=u;
  for(let i=k,end=Math.min(src.length,k+run);i<end;i++){
   const b=src[i]*3;
   x=Math.min(x,p[b]);y=Math.min(y,p[b+1]);z=Math.min(z,p[b+2]);
   u=Math.max(u,p[b]);v=Math.max(v,p[b+1]);w=Math.max(w,p[b+2]);
  }
  a[j]=x-.35;a[j+1]=y-.35;a[j+2]=z-.35;
  a[j+3]=u+.35;a[j+4]=v+.35;a[j+5]=w+.35;
 }
 return a
}
function terrainPass(g,index,sweep){
 let state=cache.get(g);
 if(!state){
  const bounds=g.userData.runBounds||terrainBounds(g),src=index.array;
  state={bounds,src,count:src.length,mask:new Uint8Array(bounds.length/6).fill(1),packed:null};
  cache.set(g,state);
 }
 const {bounds,mask,src}=state;
 if(sweep){
  // Revert any previously packed walking view once, before the first sweep.
  // From here on the driver never has to wait for an index buffer rewrite.
  if(state.count!==src.length){
   state.count=src.length;mask.fill(1);
   index.clearUpdateRanges();index.needsUpdate=true;
  }
  let first=0,last=mask.length;
  while(first<last){
   const k=first*6;
   box.min.fromArray(bounds,k);box.max.fromArray(bounds,k+3);
   if(view.intersectsBox(box))break;
   first++;
  }
  while(last>first+1){
   const k=(last-1)*6;
   box.min.fromArray(bounds,k);box.max.fromArray(bounds,k+3);
   if(view.intersectsBox(box))break;
   last--;
  }
  const start=Math.min(src.length,first*run);
  g.setDrawRange(start,Math.min(src.length,last*run)-start);
  state.swept=true;
  return;
 }
 let changed=false;
 for(let j=0,k=0;j<mask.length;j++,k+=6){
  box.min.fromArray(bounds,k);box.max.fromArray(bounds,k+3);
  const show=+view.intersectsBox(box);
  if(show!==mask[j]){mask[j]=show;changed=true}
 }
 if(changed){
  let out=0;
  const dst=state.packed??=new src.constructor(src.length);
  // Contiguous runs are copied as a block. Preserve the original winding
  // and triangle order even when the light camera and eye disagree.
  for(let j=0;j<mask.length;){
   if(!mask[j]){j++;continue}
   const start=j*run;
   while(j<mask.length&&mask[j])j++;
   const end=Math.min(src.length,j*run);
   dst.set(src.subarray(start,end),out);out+=end-start;
  }
  state.count=out;
  if(out){index.clearUpdateRanges();index.addUpdateRange(0,out);index.needsUpdate=true}
 }
 if(state.count<src.length){
  index.array=state.packed;
  g.setDrawRange(0,state.count);
 }
}

function begin(camera,g,mesh){
 const index=g.index;
 if(!index||index.count<1440)return;
 view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld));
 if(g.attributes.soil)return terrainPass(g,index,mesh.userData.fixedLandIndex||camera.userData.sweepTerrain);
 let state=cache.get(g);
 if(!state)state=ranges(g);
 let changed=false;
 for(const part of state.parts){
  const show=view.intersectsBox(part.bounds);
  if(show!==part.visible){changed=true;part.visible=show}
 }
 if(changed){
  const dst=state.packed??=new state.src.constructor(state.src.length);
  // The prefix may remain resident over multiple turns. The first pack
  // must also initialise the CPU copy of every retained run.
  let out=0,first=-1;
  for(const part of state.parts){
   if(!part.visible){part.offset=-1;continue}
   if(part.offset!==out){
    if(first<0)first=out;
    dst.set(part.span,out);part.offset=out;
   }
   out+=part.span.length;
  }
  if(out&&first>=0){
   index.clearUpdateRanges();index.addUpdateRange(first,out-first);index.needsUpdate=true;
  }
  state.count=out;
 }
 if(state.count<state.src.length){
  index.array=state.packed;
  g.setDrawRange(0,state.count);
 }
}
function end(g){
 const state=cache.get(g);
 if(state?.swept){state.swept=false;g.setDrawRange(0,Infinity);return}
 if(state&&state.count<state.src.length){
  g.index.array=state.src;
  g.setDrawRange(0,Infinity);
 }
}
function before(renderer,scene,camera,geo){begin(camera,geo,this)}
function after(renderer,scene,camera,geo){end(geo)}
function cast(renderer,scene,camera,lightCamera,geo){begin(lightCamera,geo,this)}
function uncast(renderer,scene,camera,lightCamera,geo){end(geo)}
export function clipBatch(mesh,fixedLandIndex=false){
 // A PC world frame often contains several shadow cameras. They can use
 // different draw spans of the same permanent buffer without any upload.
 if(fixedLandIndex===true)mesh.userData.fixedLandIndex=true;
 // Only for private meshes. Never apply to a shared or deforming model.
 mesh.onBeforeRender=before;mesh.onAfterRender=after;
 mesh.onBeforeShadow=cast;mesh.onAfterShadow=uncast;
 return mesh;
}

// Compact *whole* instances in original order, including their individual
// colours. Camera and shadow visibility are independent: only non-casters
// use this. Bounds are computed from the complete, unsorted source once.
export function portInstances(mesh){
 const all=mesh.instanceMatrix,colors=mesh.instanceColor;
 const dst=new Float32Array(all.array.length),source=all.array;all.setUsage(T.DynamicDrawUsage);
 const shades=colors&&new Float32Array(colors.array.length),tints=colors?.array;colors?.setUsage(T.DynamicDrawUsage);
 const cap=all.count,spheres=new Float32Array(cap*4),shown=new Int32Array(cap);
 const s=new T.Sphere();
 if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
 let version=-1,count=0;
 const worldMatrix=new T.Matrix4();
 // This is computed before WebGLObjects.update, including on the first draw.
 // Pass the active camera explicitly. A separately loaded harbour module
 // can have its own copy of the mesh-local culling scratch space.
 const filter=(frustum=view)=>{
  let dirty=all.version!==version||!worldMatrix.equals(mesh.matrixWorld);
  if(dirty){
   worldMatrix.copy(mesh.matrixWorld);version=all.version;count=mesh.count;shown.fill(-1);
   for(let j=0;j<count;j++){
    m.fromArray(all.array,j*16);
    s.copy(mesh.geometry.boundingSphere).applyMatrix4(m).applyMatrix4(mesh.matrixWorld);
    s.center.toArray(spheres,j*4);spheres[j*4+3]=s.radius+.25;
   }
  }
  let n=0;
  for(let j=0;j<count;j++){
   s.center.fromArray(spheres,4*j);s.radius=spheres[j*4+3];
   if(!frustum.intersectsSphere(s))continue;
   if(shown[n]!==j)dirty=true;
   if(dirty){
    shown[n]=j;
    for(let k=0;k<16;k++)dst[16*n+k]=all.array[16*j+k];
    if(shades)for(let k=0;k<3;k++)shades[3*n+k]=colors.array[3*j+k];
   }
   n++;
  }
  mesh.count=n;
  if(dirty&&n){
   all.clearUpdateRanges();all.addUpdateRange(0,n*16);all.needsUpdate=true;version=all.version;
   if(shades){colors.clearUpdateRanges();colors.addUpdateRange(0,n*3);colors.needsUpdate=true}
  }
  all.array=dst;if(shades)colors.array=shades;
 };
 mesh.userData.portFilter=filter;
 mesh.userData.portRestore=()=>{all.array=source;if(colors)colors.array=tints;mesh.count=count};
 mesh.frustumCulled=false;
 return mesh;
}

// The terrain streamer retains every vertex at each common tile edge,
// regardless of the steps on either side. Test a whole projected box
// against that real ridge, including both end samples of every segment.
// If it straddles the ridge, is outside the strip or lacks coverage, keep it.
function behindRidge(eye,b,grid){
 const seam=-32300;
 if(!grid||eye.z>=seam-40||b.min.z<=seam+40)return false;
 const near=(seam-eye.z)/(b.min.z-eye.z),far=(seam-eye.z)/(b.max.z-eye.z);
 const dx=b.min.x-eye.x,dx2=b.max.x-eye.x,dy=b.max.y-eye.y;
 const a=Math.floor((eye.x+Math.min(dx*near,dx*far))*3/95)-240;
 const end=Math.ceil((eye.x+Math.max(dx2*near,dx2*far))*3/95)-240;
 if(a<0||end>=grid.length)return false;
 const limit=eye.y+Math.max(dy*near,dy*far)+6;
 for(let j=a;j<=end;j++)if(!(grid[j]>limit))return false;
 return true;
}
export function portViews(scene,mt,cells,ground){
 const prior=scene.onBeforeRender,afterView=scene.onAfterRender,off=[],packs=[];
 let seam=null,eyeForPort=null,clipped=false,summit=null;
 // The south-facing bend also sees the origin with the world camera's
 // 36,500-unit far plane. Only remove small, remote city props. Keep the
 // entire terrain, horizon mesh, atmospheric sky, waterways and all
 // Kinneret scenery. Recheck world positions, never hide a moving rider.
 let lastRun=null;
 const remoteCity=[],sphere=new T.Sphere();
 function cityDetail(obj){
   if(!obj.visible||!obj.geometry?.boundingSphere)return false;
   sphere.copy(obj.geometry.boundingSphere).applyMatrix4(obj.matrixWorld);
   const p=sphere.center,r=sphere.radius;
   return r<650&&p.z-r> -5800&&p.z+r<5800&&Math.abs(p.x)+r<7400;
 }
 function select(obj){
   if((!obj.isMesh&&!obj.isLine&&!obj.isPoints)||obj.isSkinnedMesh||obj.isInstancedMesh||
      obj.children.length||!obj.geometry||obj.parent===mt.distantMountains||obj.name==="Jerusalem terrain")return;
   if(!obj.geometry.boundingSphere&&obj.geometry.attributes.position?.count<6000)obj.geometry.computeBoundingSphere();
   if(cityDetail(obj))remoteCity.push(obj);
 }
 function hide(obj){off.push(obj);obj.visible=false}
 function pack(mesh){
  if(!mesh.visible)return;
  mesh.userData.portFilter(view);packs.push(mesh);if(!mesh.count)hide(mesh);
 }
 function remote(obj){
  if(!obj.visible||!obj.isMesh||obj.isSkinnedMesh||obj.isInstancedMesh)return;
  const g=obj.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  box.copy(g.boundingBox).applyMatrix4(obj.matrixWorld).expandByScalar(8);
  if(!view.intersectsBox(box)||behindRidge(eyeForPort,box,seam))hide(obj);
 }
 scene.onBeforeRender=function(renderer,world,camera,target){
  prior.call(this,renderer,world,camera,target);
  if(world!==scene)return;
  if(!camera.isPerspectiveCamera&&clipped){
   mt.distantMountains?.userData.northCoverage?.(null);clipped=false;
  }
  const eye=camera.position;
  view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  eyeForPort=eye;
  // The summit sphere spans several kilometres and can cross the far
  // plane even when the closest vertex is farther than the entire view.
  // Use the original mesh extent, including the skirt, for a second test.
  if(camera.userData.sweepTerrain&&eye.z< -30000){
    if(!summit?.parent)summit=scene.getObjectByName('Hermon');
    if(summit?.visible){
     if(!summit.geometry.boundingBox)summit.geometry.computeBoundingBox();
     box.copy(summit.geometry.boundingBox).applyMatrix4(summit.matrixWorld).expandByScalar(2);
     if(!view.intersectsBox(box))hide(summit)
    }
  }
  const race=mt.race?.lake&&mt.race.active&&camera.isPerspectiveCamera&&eye.z< -30200?mt.race:null;
  if(race!==lastRun){
   lastRun=race;remoteCity.length=0;
   if(race)scene.traverseVisible(select);
  }
  if(race)for(const obj of remoteCity)if(cityDetail(obj))hide(obj);
  if(camera.isPerspectiveCamera&&eye.z< -32340&&eye.x>6800&&eye.x<9610&&mt.goalSite?.visible&&
     mt.goalSite.position.z> -31300&&mt.goalSite.position.distanceToSquared(eye)>3000**2&&
     cells.get(1404)?.obj.visible&&cells.get(1504)?.obj.visible){
    if(!seam)seam=Float32Array.from({length:61},(_,i)=>ground((240+i)*95/3,-32300));
    mt.goalSite.traverseVisible(remote);
  }
  // Keep terrain residency independent of camera direction. Return the
  // horizon to its ordinary coverage when leaving the lake or changing mode.
  const ridge=mt.distantMountains?.userData.northCoverage;
  if(camera.isPerspectiveCamera&&eye.z< -30900){
   ridge?.(null,view);clipped=true;
   for(const land of mt.landTiles||[]){
    if(!land.visible||land.castShadow||!land.geometry.boundingBox)continue;
    box.copy(land.geometry.boundingBox).applyMatrix4(land.matrixWorld).expandByScalar(5);
    if(!view.intersectsBox(box)||(cells.get(1404)?.obj.visible&&cells.get(1504)?.obj.visible&&behindRidge(eye,box,seam)))hide(land);
   }
  }else if(clipped){ridge?.(null);clipped=false}
  if(cells.size){
   for(const b of cells.values()){
    if(!b.obj.visible)continue;
    const water=b.surface;
    if(eye.z< -30900&&water?.visible){
     if(!water.geometry.boundingBox)water.geometry.computeBoundingBox();
     box.copy(water.geometry.boundingBox).expandByScalar(4);
     if(!view.intersectsBox(box))hide(water);
    }
    if(b.detail?.visible&&b.detail.userData.stones)pack(b.detail.userData.stones);
   }
  }
  if(mt.north?.portObjects)mt.north.portObjects(pack);
 };
 scene.onAfterRender=function(renderer,world,camera,...rest){
  if(world===scene){
   for(const mesh of packs)mesh.userData.portRestore();
   for(const obj of off)obj.visible=true;
   packs.length=off.length=0;
  }
  afterView.call(this,renderer,world,camera,...rest);
 };
}
