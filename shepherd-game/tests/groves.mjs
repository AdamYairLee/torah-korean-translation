import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../three.module.js';
import {MeshoptDecoder as decoder} from '../meshopt_decoder.module.js';
import {locations,groves,unpackTrees} from '../groves.js';
import {ground} from '../geography.js?v=3.33.0';
import {banks,wadi} from '../travel.js?v=3.33.0';
import {plantSlopes} from '../landscape.js';
await decoder.ready;
const models=unpackTrees(new Uint8Array(fs.readFileSync(new URL('../assets/models/groves335.bin',import.meta.url))).buffer,decoder);
for(const [j,g] of models.entries()){
 assert(g.boundingSphere.radius>40);
 if(j%2)assert(g.index.count<models[j-1].index.count*.35);
 for(const i of g.index.array)assert(i<g.attributes.position.count);
 assert(g.attributes.normal.array.every(Number.isFinite));
}
const all=locations(ground);
assert.deepEqual(all,locations(ground));
assert.equal(new Set(all.map(q=>q.type)).size,4);
assert.equal(all.filter(q=>q.type<2&&q.x<3800).length,16);
for(const {x,z,type,y} of all.slice(16)){
 const slope=Math.hypot(ground(x+14,z)-ground(x-14,z),ground(x,z+14)-ground(x,z-14))/28;
 if(type<2){
  assert(Math.abs(z-wadi(x))<=162&&slope<=.37);
 }else{
  const b=banks(z);
  assert(y>=b.level+1&&y<=b.level+50&&slope<=.48);
  assert(Math.min(Math.abs(b.left-x),Math.abs(b.right-x))>=64);
 }
}
for(const mobile of [false,true]){
 const scene=new T.Scene(),collisions=[],contacts=Array.from({length:8},()=>new T.Vector4());
 const update=groves(scene,ground,(...a)=>collisions.push(a),mobile,{value:0},{models,maps:[new T.Texture(),new T.Texture(),new T.Texture()]},contacts);
 assert.equal(collisions.length,all.filter(q=>q.type<2).length);
 const pool=scene.children.map(m=>m.instanceMatrix);
 const seen=new Set(),times=[];
 for(let j=0;j<1800;j++){
  const z=-30600+j*17,x=banks(z).left-88,now=performance.now();
  update({x,z},j>900);
  times.push(performance.now()-now);
  for(const [i,m] of scene.children.entries()){
   assert(m.frustumCulled&&m.isInstancedMesh);
   assert.equal(m.instanceMatrix,pool[i]);assert(m.count<=pool[i].count);
   if(!m.visible)continue;
   assert(m.count&&Number.isFinite(m.boundingSphere.radius));
   if(m.name.startsWith('Tamarisk'))seen.add(m.name.slice(-1));
  }
 }
 assert.equal(seen.size,3);
 update({x:8560,z:-783},false);assert(contacts.some(c=>c.w>0));
 assert(scene.children.some(m=>m.name.startsWith('Acacia')&&m.visible));
 update({x:12418,z:7012},false);assert(!scene.children.some(m=>m.visible));
 assert(contacts.every(c=>c.w===0));
 const patches=plantSlopes(scene,()=>false,mobile);
 for(const p of patches){
  const index=p.geometry.index.array,n=index.length/2;
  assert.equal(index.length%12,0);
  for(let j=0;j<n;j++)assert.equal(index[j]+4,index[j+n]);
 }
 times.sort((a,b)=>a-b);
 console.log({mobile,patches:patches.length,updates:times.length,p95ms:times[1710],p99ms:times[1782]});
}
console.log('Verified local groves',all.length,'tree triangles by model',models.map(g=>g.index.count/3));
// Rotate in place without rebuilding a bank, then leave and re-enter it.
const {wetlands}=await import('../marsh.js');
for(const mobile of [true,false]){
 const s=new T.Scene(),tick=wetlands(s,mobile),camera=new T.PerspectiveCamera(57,16/9,.4,3100);
 const z=-23620,b=banks(z),x=b.left-61;
 tick(x,z,.01);
 camera.position.set(x,b.level+60,z);
 function face(sign){
  camera.lookAt(x+70,b.level+18,z+sign*230);camera.updateMatrixWorld();
  s.onBeforeRender(null,s,camera,null);
  return s.children.map(m=>Array.from(m.instanceMatrix.array.subarray(0,m.count*16)));
 }
 const forward=face(1);
 assert.notDeepEqual(forward,face(-1));assert.deepEqual(forward,face(1));
 tick(5000,3000,.015);assert(!face(1).some(row=>row.length));
 tick(x,z,.016);assert.deepEqual(forward,face(1));
}
