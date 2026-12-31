// node --experimental-default-type=module tests/terrain.mjs
// A clipped run must be wholly outside the current view. Test both
// camera paths and ensure the original buffer is restored for collision.
import * as T from '../three.module.js';
import {clipBatch,terrainBounds} from '../portView.js';
import {screeField} from '../strata.js';

import {tile as east} from '../basin.js';
import {tile as north} from '../northView.js';
import assert from 'node:assert/strict';
const grid=new T.PlaneGeometry(300,300,64,64);
grid.rotateX(-Math.PI/2);grid.setAttribute('soil',new T.BufferAttribute(new Uint8Array(4225*4),4));
const tmp=new T.Vector3(),fr=new T.Frustum(),mat=new T.Matrix4();
let count=0,shown=0,tested=0;
for(const geo of [grid,east(1,11,true).g,north(3,14,1),north(0,5,2)]){
 const mesh=clipBatch(new T.Mesh(geo));const saved=geo.index.array,source=saved.slice(),p=geo.attributes.position;
 geo.userData.runBounds=terrainBounds(geo);
 geo.computeBoundingSphere();
 const {center,radius}=geo.boundingSphere;
 for(let j=0;j<40;j++){
  const cam=j%2?new T.PerspectiveCamera(61,1.8,.1,radius*4):new T.OrthographicCamera(-radius*.42,radius*.42,radius*.42,-radius*.42,.1,radius*4);
  cam.position.copy(center).addScaledVector(new T.Vector3(Math.cos(j)*.4,.18,Math.sin(j)*.4),radius);
  cam.lookAt(center.clone().addScaledVector(new T.Vector3(Math.cos(j*.62),0,Math.sin(j*.62)),radius*.65));cam.updateMatrixWorld();
  const sweep=j>=15&&j<35;
  cam.userData.sweepTerrain=sweep;
  const version=geo.index.version;
  fr.setFromProjectionMatrix(mat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  if(j%2)mesh.onBeforeRender(null,null,cam,geo);else mesh.onBeforeShadow(null,null,null,cam,geo);
  if(sweep&&j>15)assert.equal(geo.index.version,version);
  const dest=geo.index.array.subarray(geo.drawRange.start);let k=0;
  const len=Math.min(dest.length,geo.drawRange.count);
  shown+=len/3;count+=source.length/3;
  for(let i=0;i<source.length;i+=3){
   if(k<len&&dest[k]===source[i]&&dest[k+1]===source[i+1]&&dest[k+2]===source[i+2]){k+=3;continue}
   const box=new T.Box3();
   for(let h=0;h<3;h++)box.expandByPoint(tmp.fromBufferAttribute(p,source[i+h]));
   assert(!fr.intersectsBox(box));tested++;
  }
  assert.equal(k,len);
  if(j%2)mesh.onAfterRender(null,null,cam,geo);else mesh.onAfterShadow(null,null,null,cam,geo);
  assert.equal(geo.index.array,saved);assert.equal(geo.drawRange.count,Infinity)
 }
 assert.deepEqual(saved,source)
}
console.log('160 frusta',count,shown,tested);
const blocks=()=>({rock(){},geometry(){return new T.BoxGeometry()}});
for(const mobile of [false,true]){
 let samples=0,allowed=0;
 const ground=(x,z)=>{samples++;return .4*Math.sin(x*.2)+.051*z};
 const eligible=(x,z)=>{allowed++;return Math.sin(x*.1)>.1};
 const create=fn=>fn(new T.Scene(),mobile,ground,eligible,blocks,null);
 const cached=create(screeField);
 let cachedCalls=0,uncachedCalls=0;
 for(let j=0;j<60;j++){
  const x=5000+Math.sin(j*.094)*990,z=j*79-3600;
  samples=allowed=0;cached.update(x,z);cachedCalls+=samples;
  const cold=create(screeField);samples=allowed=0;cold.update(x,z);uncachedCalls+=samples;
  for(let k=0;k<3;k++){
   const a=cached.batch[k],b=cold.batch[k];assert.equal(a.count,b.count);
   for(const attr of ['instanceMatrix','instanceColor']){
    const len=a.count*a[attr].itemSize;
    assert.deepEqual(a[attr].array.subarray(0,len),b[attr].array.subarray(0,len))
   }
  }
 }
 assert.ok(cachedCalls<uncachedCalls*.3)
}
