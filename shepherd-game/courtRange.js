// Meshopt indices only. Use the already fitted positions and the original
// vertex colours, material ranges (including the copper basin) and normals.
import * as T from './three.module.js';
export function courtLevels(model,buffer,decoder){
 const pairs=[],view=new DataView(buffer);
 let offset=0;
 model.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const near=mesh.geometry,far=new T.BufferGeometry();
   for(const [key,attr] of Object.entries(near.attributes))far.setAttribute(key,attr);
   const parts=near.groups.length?near.groups:[{count:near.index.count}];
   const indices=[];
   for(const part of parts){
     const vertices=view.getUint32(offset,true),original=view.getUint32(offset+4,true);
     const count=view.getUint32(offset+8,true),size=view.getUint32(offset+12,true);
     offset+=16;
     if(vertices!==near.attributes.position.count||part.count!==original||
        !count||count>original||count%3||!size||offset+size>buffer.byteLength)throw Error('Court LOD layout');
     const result=new Uint32Array(count);
     decoder.decodeIndexBuffer(new Uint8Array(result.buffer),count,4,new Uint8Array(buffer,offset,size));
     if(near.groups.length)far.addGroup(indices.length,count,part.materialIndex);
     for(let j=0;j<count;j++){
       if(result[j]>=vertices)throw Error('Court LOD vertex');
       indices.push(result[j]);
     }
     offset+=size;
   }
   far.setIndex(indices);
   far.boundingSphere=near.boundingSphere;far.boundingBox=near.boundingBox;
   pairs.push({near,far,mesh});
 });
 if(offset!==buffer.byteLength||pairs.length!==5)throw Error('Court LOD asset mismatch');
 const origin=new T.Vector3();
 let reduced=false;
 return camera=>{
   origin.setFromMatrixPosition(model.matrixWorld);
   const distant=origin.distanceToSquared(camera)>(reduced?2020:2260)**2;
   if(reduced===distant)return;
   reduced=distant;
   for(const entry of pairs)entry.mesh.geometry=reduced?entry.far:entry.near;
 };
}
let packed;
export async function attachCourtRange(scene,model){
 try{
   packed??=Promise.all([fetch('./assets/models/court-far-3361.bin').then(r=>{
      if(!r.ok)throw Error('Court LOD unavailable');return r.arrayBuffer()
   }),import('./meshopt_decoder.module.js').then(async({MeshoptDecoder:d})=>{await d.ready;return d})]);
   const [buffer,decoder]=await packed,choose=courtLevels(model,buffer,decoder);
   const before=scene.onBeforeRender;
   scene.onBeforeRender=function(renderer,world,camera,target){
     before.call(this,renderer,world,camera,target);
     if(world===scene&&model.visible)choose(camera.position);
   };
 }catch(error){console.warn('Using full court geometry',error.message)}
}
