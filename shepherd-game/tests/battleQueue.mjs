// node tests/battleQueue.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../three.module.js';
import {GLTFLoader} from '../GLTFLoader.js';
import {convoy} from '../convoy.js';
import {battleQueue} from '../battleQueue.js';
import {portViews} from '../portView.js';

// Exercise a late GPU, recovery, a restart and unavailable sync support.
let sent=0,done=0,failure=false;
const live=new Set(),gpu={
 TIMEOUT_EXPIRED:1,WAIT_FAILED:2,
 fenceSync(){live.add(++sent);return sent},
 clientWaitSync(id,flags,timeout){
  assert.ok(live.has(id));assert.equal(flags,0);assert.equal(timeout,0);
  return failure?2:id<=done?0:1;
 },
 deleteSync(id){assert.ok(live.delete(id))}
};
const gate=battleQueue(gpu,()=>0);
for(let j=0;j<120;j++){
 assert.ok(gate.ready());gate.submitted();
 assert.ok(gate.ready());gate.submitted();
 for(let k=0;k<4;k++)assert.ok(!gate.ready());
 done++;assert.ok(gate.ready());gate.submitted();assert.equal(live.size,2);
 if(j%2)gate.reset();
 done=sent;
}
gate.reset();assert.equal(live.size,0);
gate.submitted();failure=true;assert.ok(gate.ready());gate.submitted();
assert.equal(live.size,0);assert.ok(battleQueue(null).ready());
console.log('120 two-slot queue cycles and fallback passed');

// Load the shipped GLB with its real weights and skeleton. The node runner
// has no image decoder, so only replace the material in the in-memory copy.
const glb=readFileSync(new URL('../assets/models/mobile/city_boy_rigged_game.glb',import.meta.url));
const end=glb.readUInt32LE(12)+20,meta=JSON.parse(glb.subarray(20,end).toString());
meta.materials=[{}];delete meta.images;delete meta.textures;
const out=Buffer.from(glb);out.fill(32,20,end);out.write(JSON.stringify(meta),20,end-20);
const {scene:model}=await new GLTFLoader().parseAsync(out.buffer.slice(out.byteOffset,out.byteOffset+out.length),'');
const root=new T.Group(),mesh=model.getObjectByProperty('isSkinnedMesh',true);
root.add(model);model.scale.setScalar(.38);model.position.set(2,4,-1);
root.updateMatrixWorld(true);
const riders=[root,new T.Group(),new T.Group()],scene=new T.Scene();
const column=convoy(scene,riders);assert.ok(column);
const batch=scene.children[0],camera=new T.PerspectiveCamera(54,16/9,1.5,3100);
camera.position.set(0,38,240);camera.lookAt(0,32,0);
const v=new T.Vector3(),q=new T.Vector3();
let error=0,normalError=0;
// Validate directions against Three's packed bone matrices, using w=0.
mesh.skeleton.update();
const mat=new T.Matrix4(),base=new T.Vector4(),mixed=new T.Vector4(),term=new T.Vector4();
const {skinIndex,skinWeight,normal}=mesh.geometry.attributes;

for(let j=0;j<mesh.geometry.attributes.position.count;j++){
 mesh.getVertexPosition(j,v);
 q.fromBufferAttribute(batch.geometry.attributes.position,j);
 error=Math.max(error,v.distanceTo(q));
 v.fromBufferAttribute(normal,j);
 base.set(v.x,v.y,v.z,0).applyMatrix4(mesh.bindMatrix);
 mixed.set(0,0,0,0);
 for(let k=0;k<4;k++){
  mat.fromArray(mesh.skeleton.boneMatrices,16*skinIndex.getComponent(j,k));
  mixed.addScaledVector(term.copy(base).applyMatrix4(mat),skinWeight.getComponent(j,k))
 }
 mixed.applyMatrix4(mesh.bindMatrixInverse);
 v.set(mixed.x,mixed.y,mixed.z).normalize();
 q.fromBufferAttribute(batch.geometry.attributes.normal,j).normalize();
 normalError=Math.max(normalError,v.distanceTo(q))
}
assert.ok(error<.001,error);assert.ok(normalError<.0001,normalError);
assert.equal(batch.geometry.index.count,mesh.geometry.index.count);
riders[2].visible=false;column.draw(camera);assert.equal(batch.count,2);
riders[0].position.x=4000;riders[2].visible=true;column.draw(camera);assert.equal(batch.count,2);
riders[1].visible=riders[2].visible=false;column.draw(camera);assert.ok(!batch.visible);
riders[0].position.x=0;column.draw(camera);assert.ok(batch.visible);
console.log(mesh.geometry.attributes.position.count,'GLB vertices, maximum local error',error,'normal delta',normalError);
column.dispose();

// The mountain reappears on turns and in the regular overworld pass.
const peak=new T.Mesh(new T.BoxGeometry(9700,2200,8700),new T.MeshBasicMaterial());
peak.name='Hermon';peak.position.set(10940,0,-42350);scene.add(peak);
scene.updateMatrixWorld(true);
portViews(scene,{},new Map(),()=>0);
camera.userData.sweepTerrain=true;
for(let j=0;j<120;j++){
 camera.position.set(8503,125,j%2?-36900:-33000);
 camera.lookAt(10940,0,-42350);camera.updateMatrixWorld(true);
 scene.onBeforeRender({},scene,camera);
 assert.equal(peak.visible,!!(j%2));
 scene.onAfterRender({},scene,camera);assert.ok(peak.visible)
}
console.log('120 near/far landscape changes passed')

// A transient driver stall must not disable pacing for the rest of a fight.
failure=false;
let clock=0;
const slow=battleQueue(gpu,()=>clock);
for(let k=0;k<2;k++){assert.ok(slow.ready());slow.submitted()}
// The older frame is done, the next one is already late.
done=sent-1;clock=90;
assert.equal(slow.ready(),false);assert.equal(live.size,1);
for(let k=0;k<12;k++){
 clock+=1501;
 assert.ok(slow.ready());slow.submitted();
 assert.equal(live.size,1);
 for(let t=0;t<60;t++){clock+=16;assert.equal(slow.ready(),false)}
}
done=sent;assert.ok(slow.ready());assert.equal(live.size,0);
for(let k=0;k<6;k++){
 slow.submitted();assert.equal(slow.ready(),false);
 clock+=20;done=sent;assert.ok(slow.ready())
}
slow.submitted();assert.ok(slow.ready());slow.submitted();
assert.equal(live.size,2);slow.reset();assert.equal(live.size,0);
// A paused tab on a fast GPU should not enter single-frame mode.
slow.submitted();clock+=2000;done=sent;assert.ok(slow.ready());
slow.submitted();assert.ok(slow.ready());slow.reset();
console.log('12 GPU delays, 720 blocked resubmissions, recovery and tab pause passed')
