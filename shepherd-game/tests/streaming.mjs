// Run with node tests/streaming.mjs from shepherd-game.
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {northStream,tile} from '../northView.js';
import {clipBatch} from '../portView.js';

const prior=globalThis.Worker;
try{
 // Simulate a turn while the worker is busy, then reverse course.
 for(const mobile of [true,false]){
  let worker;const jobs=[];
  globalThis.Worker=class {
   constructor(){worker=this}
   postMessage(job){jobs.push(job)}
   terminate(){}
  };
  const stream=northStream(mobile);
  const origin={x:0,z:0},cells=new Map();
  const queue=[0,1,2,3].map(i=>({i,j:0,step:4,x:5000+i*1900,z:0,key:i,gap:2500,channel:false}));
  const finish=()=>{
   const job=jobs.shift();
   worker.onmessage({data:{land:{attrs:[],index:new Uint16Array([job.col]),center:[0,0,0],radius:1}}});
  };
  stream.ahead(queue,cells,origin,true);
  assert.equal(jobs.length,1);
  assert.equal(stream.take(queue[0],false),undefined);
  stream.ahead([...queue].reverse(),cells,origin,true);
  assert.equal(jobs.length,1);
  finish();assert.equal(jobs[0].col,3);
  assert(!stream.has({...queue[0],step:2}));
  assert.equal(stream.take(queue[0],false).index.array[0],0);
  for(let j=0;j<(mobile?2:3);j++)finish();
  assert.equal(jobs.length,0);
  assert.equal(stream.take(queue[3],false).index.array[0],3);
  assert(!stream.has(queue[3]));
  const fallback=stream.take(queue[0],true);
  assert.deepEqual(fallback.index.array,tile(0,0,4).index.array);
  worker.onerror();assert(stream.take(queue[0],false).isBufferGeometry);
 }
}finally{globalThis.Worker=prior}

// Validate updates as a GPU consumer would see them, including shortened
// ranges, a shadow pass, complete culling and reappearance.
for(const fixed of [false,true]){
 const g=tile(4,15,1);
 if(!fixed)g.deleteAttribute('soil');
 const o=clipBatch(new T.Mesh(g),fixed);
 const gpu=g.index.array.slice(),src=g.index.array.slice(),box=new T.Box3(),p=new T.Vector3(),view=new T.Frustum();
 const centre=g.boundingSphere.center,rad=g.boundingSphere.radius;
 const c=new T.PerspectiveCamera(49,1.6,.1,rad*4);
 let version=g.index.version;
 for(let j=0;j<90;j++){
  c.position.copy(centre).addScaledVector(new T.Vector3(.3,.4,.2),rad);
  c.lookAt(centre.clone().addScaledVector(new T.Vector3(Math.cos(j*.12),Math.sin(j*.25),Math.sin(j*.12)),rad*.64));
  c.updateMatrixWorld();view.setFromProjectionMatrix(c.projectionMatrix.clone().multiply(c.matrixWorldInverse));
  if(j%3)o.onBeforeRender(null,null,c,g);else o.onBeforeShadow(null,null,null,c,g);
  if(g.index.version!==version){
   assert(!fixed);version=g.index.version;
   for(const {start,count} of g.index.updateRanges)gpu.set(g.index.array.subarray(start,start+count),start);
   g.index.clearUpdateRanges();
  }
  const {start,count}=g.drawRange;
  const used=gpu.subarray(start,start+count);
  assert.deepEqual(used,g.index.array.subarray(start,start+count));
  let k=0;
  for(let f=0;f<src.length;f+=3){
   if(k<used.length&&used[k]===src[f]&&used[k+1]===src[f+1]&&used[k+2]===src[f+2]){k+=3;continue}
   box.makeEmpty();
   for(let t=0;t<3;t++)box.expandByPoint(p.fromBufferAttribute(g.attributes.position,src[f+t]));
   assert(!view.intersectsBox(box))
  }
  assert.equal(k,used.length);
  if(j%3)o.onAfterRender(null,null,c,g);else o.onAfterShadow(null,null,null,c,g);
  assert.deepEqual(g.index.array,src);assert.equal(g.drawRange.count,Infinity)
 }
}
console.log('Worker order, reversal, fallback and 180 GPU range replays passed');
