// Exercise the shipped GLBs and their bind matrices without a canvas.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import * as T from "../three.module.js";
import {clone} from "../SkeletonUtils.js";
import {oliveBatch} from "../landscape.js";
import {mobileDavid,mobileActors,oliveLevels} from "../mobileGraphics.js";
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
 const levels=oliveLevels(mobile),material=levels[0][1];
 assert.equal(levels.length,3);
 let previous=3*(mobile?1200:1800);
 for(const [geo,mat] of levels){
  const {position:p,normal:n,uv}=geo.attributes;
  assert(geo.index.count<previous && geo.index.array.every(i=>i<p.count));
  geo.computeBoundingBox();assert(geo.boundingBox.min.y<=0&&geo.boundingBox.max.y>.8);
  assert(p.array.every(Number.isFinite)&&mat.map.generateMipmaps);
  assert.equal(mat,material);
  assert(mat.userData.oliveSprays&&mat.alphaTest>0&&mat.side===T.DoubleSide);
  assert.equal(mat.map.image.width,mobile?128:256);
  assert(mat.map.image.data.some((v,j)=>j%4===3&&!v));
  assert(mat.map.image.data.some((v,j)=>j%4===3&&v===255));
  for(let i=0;i<p.count;i++){
   assert(Math.abs(new T.Vector3().fromBufferAttribute(n,i).length()-1)<1e-5);
   if(uv.getX(i)!==.5)assert(n.getY(i)>0);
  }
  previous=geo.index.count;
 }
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
}
console.log("Independent palettes, outfit, shoe range, bad frame recovery and desktop/mobile olive levels passed");
