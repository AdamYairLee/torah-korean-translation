// Run with node tests/harbour.mjs. Distinct ESM URLs have independent scratch
// frusta. Even an old module creating the objects must use today's camera.
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {portViews} from '../portView.js';
import {portInstances} from '../portView.js?harbour';

const scene=new T.Scene(),root=new T.Group(),n=100;
const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial(),n);
scene.add(root);root.add(mesh);
const matrix=new T.Matrix4(),color=new T.Color(),center=new T.Vector3();
for(let j=0;j<n;j++){
 const a=j*2*Math.PI/n;
 mesh.setMatrixAt(j,matrix.makeTranslation(120*Math.cos(a),j%7,120*Math.sin(a)));
 mesh.setColorAt(j,color.setRGB(j/n,1-j/n,.5));
}
root.position.set(8503,0,-33075);
portInstances(mesh);
portViews(scene,{north:{portObjects:pack=>pack(mesh)}},new Map(),()=>0);
const xyz=mesh.instanceMatrix.array,rgb=mesh.instanceColor.array;
const original=xyz.slice(),paint=rgb.slice(),frustum=new T.Frustum();
let total=0;
for(let k=0;k<144;k++){
 const angle=k*.139;
 const camera=k%5?new T.PerspectiveCamera(54,16/9,1.5,3100):
   new T.OrthographicCamera(-43,43,43,-43,.1,500);
 camera.position.copy(root.position);
 camera.lookAt(8503+Math.sin(angle)*100,3,-33075+Math.cos(angle)*100);
 camera.updateMatrixWorld();root.rotation.y=.2*Math.floor(k/10);scene.updateMatrixWorld();
 frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 scene.onBeforeRender({},scene,camera);
 let visible=0;
 for(let j=0;j<n;j++){
  center.setFromMatrixPosition(matrix.fromArray(original,j*16)).applyMatrix4(mesh.matrixWorld);
  if(!frustum.intersectsSphere(new T.Sphere(center,mesh.geometry.boundingSphere.radius+.25)))continue;
  assert.deepEqual(mesh.instanceMatrix.array.subarray(visible*16,visible*16+16),original.subarray(j*16,j*16+16));
  assert.deepEqual(mesh.instanceColor.array.subarray(visible*3,visible*3+3),paint.subarray(j*3,j*3+3));
  visible++;
 }
 assert.equal(mesh.count,visible);assert.ok(visible>0&&visible<n);total+=visible;
 scene.onAfterRender({},scene,camera);
 assert.equal(mesh.count,n);assert.equal(mesh.instanceMatrix.array,xyz);assert.equal(mesh.instanceColor.array,rgb);
}
assert.deepEqual(xyz,original);assert.deepEqual(rgb,paint);
console.log('144 harbour views passed, visible',total,'of',144*n);
