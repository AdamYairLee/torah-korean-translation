// The valley uses the same indexed terrain, riverbed, shader, seeded trees
// and towns as the northern overworld. Only tile ownership is battle-local.
import * as T from './three.module.js';
import {tile,riverMesh,orchard} from './northView.js?v=3.50.0';
import {fromWorker} from './basin.js?v=3.47.3';
import {wetlands} from './marsh.js?v=3.42.7';
import {U,elevation} from './tirzaField.js?v=3.50.0';
const wait=()=>new Promise(r=>setTimeout(r,0));
// Tile numbering is deterministic for a given step. Remap the existing
// overworld step-4 triangulation just once, then share its short index.
let coarse;
function farIndex(land,i,j){
 if(!coarse){
  const low=tile(i,j,4),vertex=new Map();
  const index=(p,k)=>Math.round(p.getX(k)*60/1900)+Math.round(p.getZ(k)*60/1900)*4096;
  const p=land.attributes.position,q=low.attributes.position;
  for(let k=0;k<p.count;k++)vertex.set(index(p,k),k);
  coarse=new T.Uint16BufferAttribute(Array.from(low.index.array,k=>vertex.get(index(q,k))),1);
  low.dispose()
 }
 const out=new T.BufferGeometry();
 for(const name in land.attributes)out.setAttribute(name,land.attributes[name]);
 out.setIndex(coarse);out.boundingSphere=land.boundingSphere;return out
}
async function build(jobs,consume){
 let worker;
 try{worker=new Worker(new URL('./riftWorker.js?v=3.47.3',import.meta.url),{type:'module'})}catch{}
 try{
  let start=performance.now();
  for(;;){
   const job=jobs.shift();if(!job)break;
   let data;
   if(worker){
    data=await new Promise(resolve=>{
     const done=v=>{clearTimeout(timer);resolve(v)};
     const timer=setTimeout(()=>done(null),5000);
     worker.onmessage=e=>done(e.data);worker.onerror=worker.onmessageerror=()=>done(null);
     worker.postMessage(job)
    });
    if(!data){worker.terminate();worker=null}
   }
   consume(job,data);
   if(performance.now()-start>10){await wait();start=performance.now()}
  }
 }finally{worker?.terminate()}
}
export async function highlandField(scene,world,battleOlives){
 const root=new T.Group(),cells=[],north=world.north,jobs=[];
 const water=world.east.water.clone();
 water.uniforms.waves.value=world.east.water.uniforms.waves.value;water.uniforms.useProbe.value=false;
 water.uniforms.skyProbe.value=null;
 const air=water.uniforms.air.value,player=new T.Vector3();
 // Shallow-copy the asset list: the town scene's onBeforeRender registry
 // must never own a second set of battle trees.
 const levels=(world.northOlives||await battleOlives()).slice();
 for(let row=0;row<=17;row++)for(let col=-5;col<=9;col++){
  const plant=col>=-2&&col<=6&&row>=1&&row<=13;
  const fine=col>=-1&&col<=5&&row>=1&&row<=12;
  const channel=col>=4&&col<=5;
  jobs.push({col,row,plant,channel,step:fine?1:plant||channel?4:10})
 }
 function add({col:i,row:j,step,plant,channel},data){
  const land=data?fromWorker(data.land):tile(i,j,step),obj=new T.Mesh(land,north.material);
  obj.matrixAutoUpdate=false;root.add(obj);
  // Share the exact edge samples with full resolution cells. Outside
  // melee range, four-metre patches need only a fraction of the indices.
  const distant=step===1&&!channel?farIndex(land,i,j):null;
  const surface=channel?riverMesh(land,water,data?.water):null;if(surface)obj.add(surface);
  const trees=plant?orchard({i,j,obj,step,plants:data?.plants},levels,false,north.rock):null;
  if(trees)obj.add(trees);
  cells.push({x:1900*(i+.5),z:-3800-1900*(j+.5),obj,surface,trees,land,distant})
 }
 await Promise.all(Array.from({length:navigator.hardwareConcurrency>=6?3:2},()=>build(jobs,add)));
 const reeds=wetlands(scene,false);
 // Instance the original walls and houses without moving or disposing the
 // overworld objects. Copy transforms and share immutable mesh resources.
 const towns=north.cities.slice(0,3).map(src=>{
  const town=src.clone(true);root.add(town);return town
 });
 scene.add(root);
 return {frame(t,h,eye,dt,tight){
  player.set(h.x*U,elevation(h.x,h.z)*U+38,h.z*U);
  air.set(1,.03,1.3,t);reeds(player.x,player.z,dt);
  for(const c of cells){
   const d=(c.x-player.x)**2+(c.z-player.z)**2;
   c.obj.visible=d<15800**2;
   if(c.distant)c.obj.geometry=d<(c.obj.geometry===c.land?6100:5450)**2?c.land:c.distant;
   if(c.trees){
    c.trees.visible=d<3950**2;
    if(c.trees.visible)c.trees.userData.frame(player,eye,tight)
   }
  }
  for(const town of towns)town.visible=town.position.distanceToSquared(player)<7700**2
 },dispose(){
  root.removeFromParent();water.dispose();
  for(const c of cells){
   c.land.dispose();c.distant?.dispose();c.surface?.geometry.dispose();c.trees?.userData.clear()
  }
  for(const town of towns)town.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
 }}
}
