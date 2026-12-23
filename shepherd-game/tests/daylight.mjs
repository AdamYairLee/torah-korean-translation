// node tests/daylight.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../three.module.js';
import {unpackNormal,cycle,quality,compileWorld,daylight,coatShade,hearth} from '../daylight.js';
import {MeshoptDecoder} from '../meshopt_decoder.module.js';
import {GLTFLoader} from '../GLTFLoader.js';
import {mergeGeometries} from '../BufferGeometryUtils.js';
const data=path=>new Uint8Array(fs.readFileSync(new URL('../assets/'+path,import.meta.url))).buffer;
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({height:1,width:1});
const io=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const V=T.Vector3,clock=t=>cycle(t).sun;
assert(clock(.14).x>0 && clock(.7).x<0);
assert(clock(.41).y>clock(.18).y && clock(.41).y>clock(.65).y);
assert(clock(0).distanceTo(clock(1))<1e-7);
for(let j=1;j<=5000;j++){
 const before=cycle((j-1)/5000),after=cycle(j/5000);
 assert(Math.abs(1-after.sun.length())<1e-6 && before.sun.distanceTo(after.sun)<.01);
 assert(Math.abs(before.day-after.day)<.004);
}
assert(T.ShaderChunk.lights_fragment_begin.includes("blendCSM"));
for(const mobile of [false,true]){
 const n=mobile?512:1024;
 for(const astc of [false,true]){
   const raw=data('terrain/wadi-'+(astc?'astc':'bc5')+'-'+n+'.ktx2');
   const normal=unpackNormal(raw,n,astc);
   assert.equal(normal.colorSpace,T.NoColorSpace);
   assert.equal(normal.mipmaps.at(-1).width,1);
   assert.equal(normal.mipmaps[0].width,n);
   assert.throws(()=>unpackNormal(raw,n,!astc));
   console.log(mobile?'Mobile':'Desktop',astc?'ASTC':'BC5',normal.mipmaps.length,'mips',normal.mipmaps.reduce((k,m)=>k+m.data.length,0),'GPU bytes');
 }
 const file='models/'+(mobile?'mobile/':'')+'animals/sheep';
 const a=await io.parseAsync(data(file+'_rigged_game.glb'),''),b=await io.parseAsync(data(file+'-329.glb'),'');
 function skin(scene){let mesh;scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o});return mesh}
 const old=skin(a.scene),wool=skin(b.scene);
 assert.equal(old.skeleton.bones.length,wool.skeleton.bones.length);
 assert.equal(old.geometry.index.count,wool.geometry.index.count);
 for(const key of ['position','normal','uv','skinIndex','skinWeight']){
   const u=old.geometry.attributes[key],v=wool.geometry.attributes[key];
   assert.equal(u.count,v.count);
   for(let j=0;j<u.count;j++)for(let i=0;i<u.itemSize;i++)
    assert(Math.abs(u.getComponent(j,i)-v.getComponent(j,i))<1e-6,key);
 }
 const scene=new T.Scene(),sun=new T.DirectionalLight(),fill=new T.HemisphereLight();
 const hero=new T.Group(),world={player:hero};
 scene.background=new T.Color();scene.fog=new T.FogExp2(0xd2ceb2,.0003);
 const sky={uniforms:Object.fromEntries(['top','middle','bottom','day','solar'].map(k=>[k,{value:k==='solar'?new V():new T.Color()}]))};
 scene.add(hero,sun,sun.target,fill);
 let compiled=0;
 const renderer={shadowMap:{},extensions:{has:()=>false},compile(batch,camera,root){
   assert.equal(root,scene);batch.traverse(o=>{assert(o.geometry);compiled++});
 }};
 const dummy=new T.Object3D();dummy.material={opacity:0};scene.add(dummy);
 const fire=hearth(scene,mergeGeometries);
 assert(fire.mesh.geometry.attributes.position.array.every(Number.isFinite));
 compileWorld(renderer,scene,new T.PerspectiveCamera());assert.equal(compiled,1);
 const rig=daylight(renderer,scene,sun,fill,sky,world,mobile);
 assert.equal(quality(mobile).length,mobile?1:2);
 const layers=scene.children.filter(x=>x.isDirectionalLight);
 rig.frame(.22,1,hero.position,0,false,false);
 const dayFill=fill.intensity;
 for(const light of layers){assert(light.shadow.needsUpdate);light.shadow.map={};light.shadow.needsUpdate=false}
 rig.frame(.22,1.01,hero.position,0,false,false);
 assert(layers.every(x=>!x.shadow.needsUpdate));
 rig.frame(.22,1.31,hero.position,1,false,false);assert(fill.intensity<dayFill);
 rig.frame(.85,2,hero.position,0,false,false);assert(layers.every(x=>!x.shadow.intensity));
 assert.equal(scene.environment,null);
 const sheep=new T.Group(),neighbour=new T.Group();neighbour.position.set(30,0,10);
 coatShade(sheep,b.scene,mobile);
 rig.flock([sheep,neighbour],hero.position,1,0);
 assert(sheep.userData.wool.neighbours[0].w>0);
 neighbour.position.set(400,0,300);
 rig.flock([sheep,neighbour],hero.position,2,0);
 assert.equal(sheep.userData.wool.neighbours[0].w,0);
}
console.log('Solar continuity, cascade reuse, indoor adaptation, warmup, packed sheep, flock AO, KTX2 and fallback checks passed');
