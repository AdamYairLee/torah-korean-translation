import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../three.module.js';
import {sculptYosef,weaveYosef} from '../yosef.js';
import {mobileDavid} from '../mobileGraphics.js';
import {wares} from '../attire.js';
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({height:1,width:1});
const {GLTFLoader}=await import('../GLTFLoader.js');
for(const small of [false,true]){
 const path='../assets/models/'+(small?'mobile/':'')+'david_animated_optimized.glb';
 const raw=readFileSync(new URL(path,import.meta.url));
 const {scene,animations}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),"");
 scene.updateMatrixWorld(true);
 let mesh;scene.traverse(m=>{if(m.isSkinnedMesh)mesh=m});
 const base=mesh.geometry,box=new T.Box3().setFromObject(scene);
 scene.scale.setScalar(164/(box.max.y-box.min.y));
 scene.updateMatrixWorld(true);box.setFromObject(scene);
 const ctr=box.getCenter(new T.Vector3());
 scene.position.set(-ctr.x,-58-box.min.y,-ctr.z);scene.updateMatrixWorld(true);
 const frame=mesh.matrixWorld.clone();
 const draw=sculptYosef(mesh,frame,small),g=mesh.geometry;
 assert.notEqual(g,base);
 const piece={mesh,small,motion:{value:new T.Vector3()}};
 mesh.material=weaveYosef(piece,[0,0,0]);
 assert.equal(mesh.material.map,null);
 assert.ok(mesh.material.vertexColors);
 const layers=new Set();
 for(let i=0;i<g.attributes.position.count;i++){
   let total=0;
   for(let j=0;j<4;j++){
     assert(g.attributes.skinIndex.getComponent(i,j)<mesh.skeleton.bones.length);
     const w=g.attributes.skinWeight.getComponent(i,j);
     assert(w>=0&&w<=1);total+=w;
   }
   assert(Math.abs(total-1)<1e-6);
   layers.add(g.attributes.uv.getX(i));
 }
 assert(layers.has(4)&&layers.has(5));
 for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
 assert(g.index.count/3<(small?27000:61000));
 const update=small?mobileDavid(mesh):()=>true;
 const shown=small?mesh.getObjectByName('DavidMobileSurface'):mesh;
 let cases=0;
 for(const hat of wares[0].keys())for(const coat of wares[1].keys())for(const inner of wares[2].keys())for(const bare of [false,true]){
   draw(hat,inner>=7,bare);
   assert.equal(weaveYosef(piece,[hat,coat,inner]),mesh.material);
   assert(update());const range=shown.geometry.drawRange;
   assert(range.count>0&&range.count%3===0&&range.start>=0);
   assert.equal(range.start>0,inner>=7||bare);
   assert.equal(range.start+range.count<g.index.count,!!hat);
   cases++;
 }
 draw(0,false,false);
 const mixer=new T.AnimationMixer(scene);
 let maxError=0;
 const pt=new T.Vector3(),fromSurface=new T.Vector3();
 for(const clip of animations){
   mixer.stopAllAction();mixer.clipAction(clip).play();
   for(let j=0;j<8;j++){
     mixer.update(.091);scene.updateMatrixWorld(true);assert(update());
     for(let i=0;i<g.attributes.position.count;i+=43){
       mesh.getVertexPosition(i,pt);assert(pt.toArray().every(Number.isFinite));
       if(small){
         fromSurface.fromBufferAttribute(shown.geometry.attributes.position,i);
         pt.applyMatrix4(mesh.matrixWorld);
         fromSurface.applyMatrix4(shown.matrixWorld);
         maxError=Math.max(maxError,pt.distanceTo(fromSurface));
       }
     }
   }
 }
 if(small)assert(maxError<.001,maxError);
 console.log(small?'mobile':'desktop',cases,'visibility/material combinations,',animations.length,'clips,',g.index.count/3,'triangles');
}
