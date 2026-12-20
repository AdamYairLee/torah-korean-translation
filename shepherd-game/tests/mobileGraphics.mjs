// Exercise the shipped GLBs and their bind matrices without a canvas.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import * as T from "../three.module.js";
import {clone} from "../SkeletonUtils.js";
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
const tree=(await load("olive_tree_game")).scene;
tree.updateMatrixWorld(true);
let g;
tree.traverse(m=>{
  if(!m.isMesh)return;
  g=m.geometry.clone();
  for(const k of ["position","normal"]){
    const attr=g.attributes[k],p=new T.Float32BufferAttribute(new Float32Array(3*attr.count),3);
    for(let i=0;i<attr.count;i++)p.setXYZ(i,attr.getX(i),attr.getY(i),attr.getZ(i));
    g.setAttribute(k,p);
  }
  g.applyMatrix4(m.matrixWorld);
});
let previous=g.index.count;
for(const [geo,mat] of oliveLevels(g)){
  const p=geo.attributes.position;
  assert(geo.index.count<previous && geo.index.array.every(i=>i<p.count));
  geo.computeBoundingBox();assert(geo.boundingBox.min.y<=0&&geo.boundingBox.max.y>.8);
  assert(p.array.every(Number.isFinite)&&mat.map.generateMipmaps);
  previous=geo.index.count;
}
console.log("Independent palettes, outfit, shoe range, bad frame recovery and mobile olive levels passed");
