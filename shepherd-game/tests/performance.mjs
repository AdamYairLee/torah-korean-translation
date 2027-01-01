import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {createImpacts} from '../pulses.js';
import {trimPalms} from '../flockDraw.js';
import {GLTFLoader} from '../GLTFLoader.js';
import {MeshoptDecoder as decoder} from '../meshopt_decoder.module.js';
import {fitCourt} from '../town.js';
import {separateBasin} from '../atmosphere.js';
import {courtLevels} from '../courtRange.js';
const source=read(new URL('../game.js',import.meta.url),'utf8');
const raw=name=>new Uint8Array(read(new URL('../assets/models/'+name,import.meta.url))).buffer;
const desktop=new Function('mt','IS_MOBILE_DEVICE','r','southernJerusalemUpgrade',
 source.slice(source.indexOf('function updateJerusalemBuildingLOD()'),source.indexOf('function At(e)'))+';updateJerusalemBuildingLOD()');
const state={player:{position:{x:8200,z:32}},goalSite:{position:{x:8250,z:32}},sheepShop:{}};
desktop(state,false,null,{});assert(state.goalSite.visible&&!state.sheepShop.visible);
state.player.position.x=0;desktop(state,false,null,{});assert(!state.goalSite.visible&&state.sheepShop.visible);
assert(source.includes('targetPixelRatio(!IS_MOBILE_DEVICE&&slow),IS_MOBILE_DEVICE'));
for(const mobile of [true,false]){
 const scene=new T.Scene(),pool=createImpacts(scene,mobile),origin=new T.Vector3();
 const first=new Map(),fx=new Set();
 for(let n=0;n<300;n++){
   const kind=n%2===0;
   origin.set(-1000+30*n,41,7);
   const line=pool.trail(origin,kind);scene.add(line);
   if(first.has(kind))assert.equal(first.get(kind),line);
   first.set(kind,line);
   for(let j=0;j<10;j++)assert.deepEqual(new T.Vector3().fromBufferAttribute(line.geometry.attributes.position,j),origin);
   line.geometry.attributes.position.setX(0,10);pool.release(line);
   for(const type of ['target','ground','enemy','enemy','target'])pool.burst(origin,type);
   pool.frame(.1);
   let stones=0;
   for(const group of scene.children){
     const [flash,ring,chips,grit]=group.children;fx.add(chips);
     if(grit.visible){
       stones++;
       assert(!chips.visible&&!flash.visible&&!ring.visible);
       assert(grit.isInstancedMesh&&grit.count===10);
       const m=grit.instanceMatrix.array;
       const distance=Math.hypot(m[12],m[14]);
       assert(Math.abs(distance-29*(1-Math.exp(-.3))*.76)<1e-5);
       assert(m[13]>0);continue;
     }
     assert(chips.visible&&flash.visible&&ring.visible);
     assert(chips.isInstancedMesh&&chips.count===10&&ring.material.forceSinglePass);
     assert(flash.material.opacity<1&&ring.material.opacity>0);
     assert(Math.abs(chips.instanceMatrix.array[12]-2.8)<1e-5);
   }
   assert.equal(stones,1);
   pool.frame(.38);assert.equal(scene.children.length,1);
   assert(scene.children[0].children[3].visible);
   pool.frame(.4);assert.equal(scene.children.length,0);
 }
 assert.equal(fx.size,5);
 for(let n=0;n<22;n++)pool.burst(origin,'target');
 scene.add(pool.trail(origin));pool.reset();assert.equal(scene.children.length,0);
}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.1,100);
const palms=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),3);
for(let j=0;j<3;j++)palms.setMatrixAt(j,new T.Matrix4().makeTranslation(0,0,20*j-10));
scene.add(new T.Group().add(palms));trimPalms(scene,palms);
function face(x,z){camera.lookAt(x,0,z);camera.updateMatrixWorld();scene.onBeforeRender(null,scene,camera)}
face(0,-1);assert.equal(palms.count,1);assert.equal(palms.instanceMatrix.array[14],-10);
face(1,0);assert.equal(palms.count,0);
face(0,1);assert.equal(palms.count,2);assert.equal(palms.instanceMatrix.array[14],10);
face(0,-1);assert.equal(palms.count,1);assert.equal(palms.instanceMatrix.array[14],-10);
await decoder.ready;
const {scene:model}=await new GLTFLoader().parseAsync(raw('first_temple_game.glb'),'');
model.rotation.y=Math.PI/2;model.updateMatrixWorld(true);
const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
const k=Math.min(1180/size.x,930/size.z);
model.scale.set(k,k*1.28,k);model.position.set(-center.x*k,334-(box.min.y+size.y*.0915)*k*1.28,-center.z*k);
fitCourt(model,330);separateBasin(model,330);
const packed=raw('court-far-3361.bin'),choose=courtLevels(model,packed,decoder);
const all=[];model.traverse(m=>{if(m.isMesh)all.push([m,m.geometry])});
const count=()=>all.reduce((s,[m])=>s+m.geometry.index.count/3,0);
const near=count();
choose(new T.Vector3(3200,330,0));const far=count();
assert(far<near*.25);
for(const [m,g] of all){
 assert.equal(m.geometry.attributes.position,g.attributes.position);
 assert.equal(m.geometry.groups.length,g.groups.length);
}
choose(new T.Vector3(2100,330,0));assert.equal(count(),far);
choose(new T.Vector3(1500,330,0));for(const [m,g] of all)assert.equal(m.geometry,g);
assert.throws(()=>courtLevels(model,packed.slice(0,-50),decoder));
console.log({near,far},'Court materials, hysteresis, invalid asset, palm turns, impact pools, camp and cave profiles passed');
