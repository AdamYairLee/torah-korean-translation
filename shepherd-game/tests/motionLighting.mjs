// node tests/motionLighting.mjs
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import * as geo from '../geography.js?v=3.26.0';
import {followShadow,quality} from '../daylight.js';
import {tile} from '../basin.js';
import {finishTerrain} from '../strata.js';

// Run the actual scene callback after moving the root on every frame.
// The world lights deliberately keep their cached maps for the entire run.
for(const mobile of [false,true]){
 const scene=new T.Scene(),player=new T.Group(),camera=new T.PerspectiveCamera();
 scene.add(player);
 const renderer={shadowMap:{supportsCasterRoot:true}};
 const layers=quality(mobile).map(()=>({light:new T.DirectionalLight()}));
 for(const {light} of layers){
   light.position.set(45,70,-22);
   light.shadow.needsUpdate=false;
 }
 const sun=layers[0].light;
 const actor=followShadow(renderer,scene,{player},layers,mobile);
 assert.equal(actor.intensity,0);
 assert.equal(actor.shadow.casterRoot,player);
 for(const {light} of layers)assert.equal(light.shadow.excludeRoot,player);
 actor.shadow.map={};
 for(let k=0;k<360;k++){
   actor.shadow.needsUpdate=renderer.shadowMap.needsUpdate=false;
   player.visible=k%61!==0;
   sun.shadow.intensity=k>=312?0:.9;
   player.position.set(28*k,90+60*Math.sin(.05*k),-33*k);
   scene.updateMatrixWorld();
   scene.onBeforeRender(renderer,scene,camera,null);
   const active=player.visible&&k<312;
   assert.equal(actor.shadow.needsUpdate,active);
   assert.equal(renderer.shadowMap.needsUpdate,active);
   assert.equal(actor.shadow.intensity,active?.9:0);
   if(active){
     const anchor=player.position.clone();anchor.y+=6;
     assert(anchor.distanceTo(actor.target.position)<1e-5);
     actor.shadow.updateMatrices(actor);
     const center=anchor.applyMatrix4(actor.shadow.matrix);
     assert(Math.abs(center.x-.5)+Math.abs(center.y-.5)<1e-5);
   }
   for(const {light} of layers)assert(!light.shadow.needsUpdate);
 }
 console.log(mobile?'Mobile':'PC',360,'moving/hidden/night shadow checks passed');
 for(const region of ['central','east','north']){
   const mat=new T.MeshStandardMaterial();
   finishTerrain(mat,mobile,region);
   const q={...T.ShaderLib.standard,uniforms:{}};mat.onBeforeCompile(q);
   assert(q.vertexShader.includes('mix(objectNormal,slopePlane,soften)'));
   assert(q.fragmentShader.includes('planarGain'));
   assert(q.fragmentShader.includes('#define SHEPHERD_GROUND'));
   assert(T.ShaderChunk.lights_fragment_begin.includes('farRock*mineralWeight'));
 }
}

// A step of two is legal only where the neighbouring triangle has the
// same edge. Count exposed edges across all mixed-LOD tile boundaries.
const size=geo.CELLS,stride=size+1;
const g=new T.PlaneGeometry(2*geo.HALF,2*geo.HALF,size,size).rotateX(-Math.PI/2);
const world=new T.Scene(),ground=new T.Mesh(g);
world.add(ground);
const cells=geo.tileGround(ground);
for(const [x,z] of [[0,0],[1920,1300],[9900,7000]]){
 const edges=new Map();
 for(const cell of cells){
   cell.userData.range(x,z,650);
   const idx=cell.geometry.index.array;
   for(let j=0;j<idx.length;j++){
     const a=idx[j],b=idx[j%3===2?j-2:j+1],key=Math.min(a,b)*65536+Math.max(a,b);
     edges.set(key,(edges.get(key)||0)+1);
   }
 }
 let holes=0;
 for(const [key,count] of edges){
   if(count===2)continue;
   const a=key>>>16,b=key&65535;
   const i=a%stride,j=Math.floor(a/stride);
   if((i===0||i===size)&&b-a===stride||(j===0||j===size)&&b-a===1)continue;
   assert.equal(count,1);
   assert(b-a===1||b-a===stride,'unmatched long edge');
   assert(geo.cutCell(i,j)||(b-a===1?geo.cutCell(i,j-1):geo.cutCell(i-1,j)));
   holes++;
 }
 assert.equal(holes,3*14);
}
console.log('Exact shared edges at high/low transitions, 3 cave mouths preserved');

// The filtered slope must be independent of tile resolution. Measure
// changes in lighting direction along the main drainage at the mesh pitch.
let raw=0,filtered=0,n=0;
for(let col=1;col<=8;col++){
 const a=tile(col,2,true).g.attributes,b=tile(col,2,false).g.attributes;
 const points=new Map();
 const id=(p,j)=>p.getX(j)+','+p.getZ(j);
 const at=(p,j)=>new T.Vector3().fromBufferAttribute(p,j);
 for(let j=0;j<a.position.count;j++){
   const p=a.position,key=id(p,j);
   points.set(key,j);
   assert(Math.abs(at(a.slopePlane,j).length()-1)<.01);
 }
 for(let j=0;j<b.position.count;j++){
   const index=points.get(id(b.position,j));
   assert.deepEqual(at(b.slopePlane,j),at(a.slopePlane,index));
 }
 for(const [key,j] of points){
   const p=a.position,k=points.get(Math.fround(Math.round((p.getX(j)/(95/3))+1)*95/3)+','+p.getZ(j));
   if(k===undefined)continue;
   raw+=at(a.normal,j).distanceToSquared(at(a.normal,k));
   filtered+=at(a.slopePlane,j).distanceToSquared(at(a.slopePlane,k));n++;
 }
}
assert(n>10000&&filtered<raw*.65);
console.log('Adjacent normal RMS',n,Math.sqrt(raw/n),Math.sqrt(filtered/n));

// Walk a mount-sized step across streaming thresholds. The previous surface
// stays live until its replacement exists. Verify exact high-detail contact.
import {landscape} from '../basin.js';
for(const mobile of [false,true]){
 let cells;
 const terrain={material:{map:null,normalMap:null},userData:{rangeEast:map=>{cells=map}}};
 const land=landscape(new T.Scene(),terrain,mobile);
 const span=40*95/3;
 let old=new Map(),maxBuilt=0,built=0;
 function check(x,z,first){
   land.update(x,z);
   const id=Math.floor((x-3800)/span)+15*Math.floor((z+3800)/span);
   assert(cells.get(id)?.high);
   let delta=0;
   for(const [key,q] of cells){
     assert(q.land.parent===land.root);
     if(old.get(key)!==q.land.geometry)delta++;
   }
   if(!first){maxBuilt=Math.max(maxBuilt,delta);built+=delta}
   old=new Map(Array.from(cells,([key,q])=>[key,q.land.geometry]));
 }
 for(let x=7200;x<=11760;x+=16)check(x,-759,x===7200);
 for(let k=0;k<60;k++)check(11760,-759,false);
 assert(built>10);
 assert(maxBuilt===1);
 land.update(-3000,0);
 assert.equal(cells.size,0);
 console.log(mobile?'Mobile':'PC','tile swaps',built,'peak per step',maxBuilt);
}
