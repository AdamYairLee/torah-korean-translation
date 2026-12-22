// Exercise the shipped GLBs and their bind matrices without a canvas.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import * as T from "../three.module.js";
import {clone} from "../SkeletonUtils.js";
import {oliveLevels} from "../oliveLods.js";
import {oliveBatch,prepareOlives} from "../landscape.js";
import {mobileDavid,mobileActors} from "../mobileGraphics.js";
import {festiveLinen} from "../artisan.js";
globalThis.self=globalThis;
globalThis.Image=class{height=1;set src(url){queueMicrotask(()=>this.onload())}};
globalThis.createImageBitmap=async()=>({height:1,width:1});
const {GLTFLoader}=await import("../GLTFLoader.js");
async function load(file){
  const raw=readFileSync(new URL("../assets/models/mobile/"+file+".glb",import.meta.url));
  return new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),"");
}
function skin(root){
  let found;root.traverse(m=>{if(m.isSkinnedMesh)found=m;});
  assert(found);return found;
}
const {scene,animations}=await load("david_animated_optimized");
scene.updateMatrixWorld(true);
const original=skin(scene),update=mobileDavid(original);
const avatar=original.getObjectByName("DavidMobileSurface");
assert(avatar?.isMesh && !avatar.isSkinnedMesh);
assert(!original.layers.isEnabled(0)&&avatar.layers.isEnabled(0));
const mixer=new T.AnimationMixer(scene),v=new T.Vector3(),q=new T.Vector3();
let vertices=0,maximum=0;
assert(animations.length>=2);
for(const clip of animations){
  mixer.stopAllAction();mixer.clipAction(clip).play();
  for(let i=0;i<6;i++){
    scene.position.set(1400+i*39,-115,3353-i*104);
    scene.rotation.y=-.67+i*.4;
    scene.scale.setScalar(65);
    mixer.update(.113);
    scene.updateMatrixWorld(true);
    assert(update());
    const p=avatar.geometry.attributes.position,n=avatar.geometry.attributes.normal;
    assert(n.array.every(Number.isFinite));
    for(let j=0;j<p.count;j++){
      original.getVertexPosition(j,v).applyMatrix4(original.matrixWorld);
      q.fromBufferAttribute(p,j).applyMatrix4(avatar.matrixWorld);
      maximum=Math.max(maximum,v.distanceTo(q));vertices++;
    }
    assert.equal(original.skeleton.boneTexture,null);
  }
}
assert(maximum<.001,maximum);
original.geometry.setDrawRange(0,210);
original.material=festiveLinen(original);
update();
assert.equal(avatar.geometry.drawRange.count,210);
const shader={uniforms:{},vertexShader:"#include <begin_vertex>",fragmentShader:"#include <map_fragment>"};
avatar.material.onBeforeCompile(shader);
assert(shader.vertexShader.includes("cloth=(restPoint+"));
const ver=avatar.geometry.attributes.position.version;
assert(update());
assert.equal(avatar.geometry.attributes.position.version,ver);
original.skeleton.bones[0].matrixWorld.elements[0]=NaN;
assert.equal(update(),false);assert.equal(avatar.geometry.attributes.position.version,ver);
console.log("Posed vertices checked",vertices,"maximum world error",maximum);
for(const file of ["animals/sheep_rigged_game","animals/lion_rigged_game","animals/wolf_rigged_game","animals/fox_rigged_game","bandit_rigged_game","kohen_rigged_game","city_boy1_walk_game","city_girl2_walk_game"]){
  const {scene}=await load(file);
  const a=mobileActors(clone(scene)),b=mobileActors(clone(scene));
  function inspect(root,angle){
    const m=skin(root);
    m.skeleton.bones[0].rotation.z+=angle;
    root.updateMatrixWorld(true);
    m.onBeforeRender(null,root,null,m.geometry,m.material,null);
    const s={uniforms:{},vertexShader:"#include <skinning_pars_vertex>"};
    m.material.onBeforeCompile(s);
    assert(!s.vertexShader.includes("boneTexture")&&s.vertexShader.includes("joints["));
    const values=s.uniforms.joints.value;
    assert.equal(values.length,m.skeleton.bones.length*16);
    assert(values.every(Number.isFinite));
    return values;
  }
  const first=inspect(a,.1),snapshot=first.slice(),second=inspect(b,-.15);
  assert.notEqual(first,second);
  assert.deepEqual(first,snapshot);assert.notDeepEqual(first,second);
}
for(const mobile of [false,true]){
 const raw=readFileSync(new URL('../assets/models/'+(mobile?'mobile/':'')+'olive_tree_game.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 scene.updateMatrixWorld(true);
 let model;scene.traverse(o=>{if(o.isMesh)model=o});
 const {material}=model,geometry=model.geometry.clone();
 for(const key of ['position','normal']){
   const a=geometry.attributes[key],out=new T.Float32BufferAttribute(new Float32Array(a.count*3),3);
   for(let i=0;i<a.count;i++)out.setXYZ(i,a.getX(i),a.getY(i),a.getZ(i));
   geometry.setAttribute(key,out);
 }
 geometry.applyMatrix4(model.matrixWorld);
 const src={geometry,material},levels=oliveLevels(src,mobile,new T.Texture());
 assert.equal(levels.length,3);
 assert.equal(levels[0][0],geometry);
 assert.equal(geometry.index.count,mobile?36006:180792);
 assert.equal(levels[0][1],material);
 assert(material.map&&material.normalMap&&material.roughnessMap);
 assert.equal(levels[1][1].map,material.map);
 assert(levels[2][1].userData.oliveDepth);
 assert.equal(levels[2][0].index.count,270);
 const fallback=oliveLevels(src,mobile,null);
 assert.equal(fallback[2][1].map,material.map);
 let previous=Infinity;
 for(const [g] of fallback){
   const p=g.attributes.position;
   assert(g.index.count<previous&&g.index.array.every(i=>i<p.count));
   g.computeBoundingBox();
   assert(g.boundingBox.min.y<.005&&g.boundingBox.max.y>.8);
   assert(p.array.every(Number.isFinite)&&g.attributes.uv.array.every(Number.isFinite));
   previous=g.index.count;
 }
 console.log(mobile?'mobile':'desktop',levels.map(([g])=>g.index.count/3));
 const group=oliveBatch([{x:0,z:100,scale:100,rotation:0}],levels,()=>0);
 const centre=new T.Vector3(0,61.5,0);
 group.userData.updateTrees(centre,150,300,1000,new T.Vector3(0,61.5,220));
 assert(!group.visible);
 group.userData.updateTrees(centre,150,300,1000,new T.Vector3(0,61.5,-220));
 assert(group.visible&&group.children[0].count===1);
 const origin=new T.Matrix4();
 group.children[0].getMatrixAt(0,origin);
 for(const [z,index] of [[-160,1],[-420,2]]){
  group.userData.updateTrees(new T.Vector3(0,61.5,z),150,300,1000);
  const m=new T.Matrix4();
  group.children[index].getMatrixAt(0,m);assert(m.equals(origin));
 }
 const view=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.1,2000);
 let calls=0;view.onBeforeRender=()=>calls++;
 prepareOlives(view,levels,mobile);
 const plot=oliveBatch([{x:0,z:-110,scale:100,rotation:0},{x:0,z:110,scale:100,rotation:0}],levels,()=>0);
 view.add(plot);
 plot.userData.updateTrees(new T.Vector3(),260,450,1000);
 camera.position.y=50;
 for(let k=0;k<2;k++){
   camera.rotation.y=k*Math.PI;camera.updateMatrixWorld();
   view.onBeforeRender(null,view,camera);
   assert.equal(plot.children[0].count,1);
   const m=new T.Matrix4();plot.children[0].getMatrixAt(0,m);
   assert.equal(m.elements[14],k?110:-110);
 }
 assert.equal(calls,2);
 plot.userData.release();assert.equal(levels.view.batches.size,0);
}
console.log("Independent palettes, outfit, shoe range, bad frame recovery and desktop/mobile olive levels passed");
