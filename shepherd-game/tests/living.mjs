import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../three.module.js';
import {GLTFLoader} from '../GLTFLoader.js';
import {MeshoptDecoder} from '../meshopt_decoder.module.js';
import {animalCoat,settleScenery,chooseResolution,fitFleece,unpackLevels,fibers} from '../living.js';
import {barefoot,shapeDavid} from '../portrait.js';
import {coatShade} from '../daylight.js';
import {mobileActors} from '../mobileGraphics.js';

const s={currentPixelRatio:1};
for(let j=0;j<30;j++)assert.equal(chooseResolution(s,j*280,j%2?.84:1,false,false),1);
assert.equal(chooseResolution(s,11000,.84,false,true),1);
assert.equal(chooseResolution(s,12900,.84,false,true),1);
s.currentPixelRatio=chooseResolution(s,13000,.84,false,false);
assert.equal(s.currentPixelRatio,.84);
assert.equal(chooseResolution(s,14000,1,false,false),.84);
assert.equal(chooseResolution(s,24000,1,false,false),.84);
assert.equal(chooseResolution(s,27100,1,false,false),1);
assert.throws(()=>unpackLevels(new ArrayBuffer(8),MeshoptDecoder));
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({height:1,width:1});
const io=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
await MeshoptDecoder.ready;
for(const mobile of [false,true]){
 const bytes=f=>new Uint8Array(readFileSync(new URL('../assets/models/'+(mobile?'mobile/':'')+f,import.meta.url))).buffer;
 const read=async f=>(await io.parseAsync(bytes(f+'.glb'),'')).scene;
 const levels=unpackLevels(bytes('animals/sheep-lod-332.bin'),MeshoptDecoder);
 assert.equal(levels.length,mobile?1:2);
 const ram=await read('animals/sheep-329');
 if(mobile)mobileActors(ram);
 const owner={id:14,userData:{modelScale:.68}};
 coatShade(owner,ram,mobile);
 ram.rotation.y=2.3749;
 let m;ram.traverse(o=>{if(o.isSkinnedMesh)m=o});
 const g=m.geometry,update=fitFleece(owner,ram,levels,mobile);
 const shader={...T.ShaderLib.standard,uniforms:{}};
 m.material.onBeforeCompile(shader);
 assert.match(shader.vertexShader,/animalRest/);
 assert.match(shader.vertexShader,/woolAO/);
 assert.equal(shader.uniforms.coat.value.x,0);
 assert.equal(fibers(mobile),shader.uniforms.tufts.value);
 const counts=[g.index.count/3];
 for(const d of mobile?[210]:[230,600]){
   update(d*d,0,{idlePhase:1,phase:1},false);
   const simplified=m.geometry;
   assert.equal(simplified.attributes.position,g.attributes.position);
   assert.ok(simplified.index.count/3<counts.at(-1));
   assert.ok(simplified.index.array.every(i=>i<g.attributes.position.count));
   counts.push(simplified.index.count/3);
 }
 update(800**2,0,null,false);
 assert.equal(shader.uniforms.coat.value.z,0);
 update(810**2,0,null,true);
 assert.equal(m.geometry,g);
 update(40**2,0,null,false);
 assert.equal(shader.uniforms.coat.value.z,1);
 const david=await read('david_animated_optimized');
 david.updateMatrixWorld(true);david.traverse(o=>{if(o.isSkinnedMesh)m=o});
 const box=new T.Box3().setFromObject(david),scale=164/(box.max.y-box.min.y);
 const mat=new T.Matrix4().makeScale(scale,scale,scale).setPosition(0,-58-box.min.y*scale,0).multiply(m.matrixWorld);
 const {position:p,skinWeight:w}=m.geometry.attributes,v=new T.Vector3(),rest=new Float32Array(p.count*3);
 for(let j=0;j<p.count;j++)v.fromBufferAttribute(p,j).applyMatrix4(mat).toArray(rest,3*j);
 shapeDavid(m.geometry,rest,mat);
 const joined=new Map();
 let max=0;
 for(let j=0;j<p.count;j++){
   if(rest[3*j+1]<-14&&rest[3*j+1]>-28&&Math.abs(rest[3*j])<24){
     const key=[p.getX(j),p.getY(j),p.getZ(j)].join(',');
     const bones=Array.from({length:4},(_,i)=>[m.geometry.attributes.skinIndex.getComponent(j,i),w.getComponent(j,i)]);
     if(joined.has(key))assert.deepEqual(bones,joined.get(key));
     joined.set(key,bones);
   }
   max=Math.max(max,v.fromBufferAttribute(p,j).applyMatrix4(mat).distanceTo(new T.Vector3().fromArray(rest,3*j)));
   assert.ok(Math.abs(w.getX(j)+w.getY(j)+w.getZ(j)+w.getW(j)-1)<.015);
 }
 assert.ok(max>.15&&max<5,'bind delta '+max);
 console.log({mobile,counts,max});
}

const scene=new T.Scene(),far=new T.Group(),gate=new T.Group(),ground=new T.Mesh();
scene.add(far,ground);far.add(gate);far.visible=false;
settleScenery(scene,{landTiles:[ground]},[]);
scene.updateMatrixWorld();far.position.y=23;
scene.updateMatrixWorld();
assert.equal(gate.matrixWorld.elements[13],0);
far.visible=true;scene.updateMatrixWorld();
assert.equal(gate.matrixWorld.elements[13],23);
for(const mobile of [false,true]){
 for(const side of [-1,1]){
   const g=barefoot(side,mobile);
   g.computeBoundingBox();
   assert.ok(g.boundingBox.min.y>=0);
   for(let k=2;k<=10;k++)assert.ok(g.attributes.normal.getZ((mobile?12:20)*k)>.5);
 }
 for(const kind of ['lion','wolf','fox']){
   const file='../assets/models/'+(mobile?'mobile/':'')+'animals/'+kind+'_rigged_game.glb';
   const a=await io.parseAsync(new Uint8Array(readFileSync(new URL(file,import.meta.url))).buffer,'');
   animalCoat(a.scene,kind);
   let m;a.scene.traverse(o=>{if(o.isSkinnedMesh)m=o});
   const color=m.geometry.attributes.color;
   assert.ok(m.material.vertexColors&&color.normalized);
   assert.equal(color.count,m.geometry.attributes.position.count);
   assert.ok(color.array.some(c=>c<235)&&color.array.every(c=>c>=176));
 }
}

// Repeated asynchronous furniture arrivals may interrupt an earlier move.
// Compare detours at both sites against a fresh full lattice.
const {createGuide}=await import('../flock.js');
let site={x:1920,z:1600},probes=0;
const blocked=({x,z},pad)=>{
 probes++;
 return Math.abs(x-site.x)<120+pad&&Math.abs(z-site.z)<172+pad;
};
const guide=createGuide(blocked);
guide.build(site);
const full=probes;
for(const next of [{x:-2280,z:780},{x:3600,z:2800},{x:7200,z:90},{x:2304,z:-1500}]){
 const old=site;probes=0;
 site={x:0,z:0};guide.refresh(site);
 assert.ok(guide.advance(0));
 site=next;guide.refresh(site);
 let ticks=0;
 while(guide.advance(.4))assert.ok(++ticks<1100);
 assert.ok(probes<full*.1);
 const other=createGuide(blocked);other.build(site);
 for(const {x,z} of [old,site]){
  for(let j=-144;j<=144;j+=48){
    const a={x:x-340,z:z+j},b={x:x+320,z:z-j};
    assert.deepEqual(guide.route(a,b),other.route(a,b));
  }
 }
}

// Transferred land, water, index and signed normalized attributes should
// agree bit-for-bit with the no-worker renderer, including the shoreline.
const {tile}=await import('../basin.js');
let reply;
globalThis.postMessage=(value,buffers)=>{reply=structuredClone(value,{transfer:buffers})};
await import('../riftWorker.js');
for(const [col,row,fine] of [[11,5,true],[11,5,false],[0,0,false]]){
 globalThis.onmessage({data:{col,row,fine}});
 const reference=tile(col,row,fine);
 for(const [packet,g] of [[reply.land,reference.g],[reply.water,reference.waterGeo]]){
   if(!g){assert.equal(packet,null);continue}
   assert.deepEqual(packet.index,g.index.array);
   for(const [name,values,size,normalized] of packet.attrs){
     const a=g.attributes[name];
     assert.equal(a.itemSize,size);assert.equal(a.normalized,normalized);
     assert.deepEqual(values,a.array);
   }
 }
}
