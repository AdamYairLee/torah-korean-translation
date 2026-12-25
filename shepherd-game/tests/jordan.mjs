import assert from "node:assert/strict";
import * as T from "../three.module.js";
import {tile,riverMesh} from "../northView.js";
import {basin,height,start,end,unit,vertex} from "../north.js";
import {ground,district} from "../geography.js";
import {banks,waterLevel,midstream,depth,confine,outside} from "../travel.js";
import {source,forage} from "../wells.js";
import {wetlands} from "../marsh.js";
import {lakeZ,lakeY} from "../jordan.js";

const size=60*unit;
for(let i=0;i<=720;i++){
 const x=i*unit;
 assert(Math.abs(vertex(i,0,ground)-ground(x,start))<.002);
}
assert.equal(waterLevel(lakeZ),lakeY);
let count=0;
for(let z=end;z<=350;z+=5){
 const x=midstream(z),b=banks(z);
 assert(waterLevel(z)<=waterLevel(z-5));
 assert(depth(x,z)>26&&depth(x,z)<35,'centre '+z);
 assert(!outside(x-20,z)&&outside(x+1,z));
 const p={x:x+101,z};confine(p);assert.equal(p.x,x);
 assert.equal(district(x,z),"야르덴 강");
 // At the Harod confluence the former dry west bank is the new riverbed.
 const cut=basin(b.left-35,z);
 if(cut>150)assert(ground(b.left-35,z)>b.level);
 if(cut<85)assert(ground(b.left-35,z)<b.level);
 assert(ground(b.left+35,z)<b.level);
 if(z%150===0){
   const sheep=new T.Group();sheep.position.set(b.left-23,b.level,z);
   const s=source({wells:[]},sheep.position,false);assert(s?.river);
   const q=forage(s,sheep,0,1,0);
   assert(Math.abs(q.x-banks(q.z).left)<40&&Math.abs(q.z-z)<=230&&q.z>=end);
   assert.equal(sheep.userData.sipSurface,waterLevel(q.z));
 }
 count++;
}
// Trace the rendered water from the lake outlet to the original reach,
// including every northern streaming seam, at both near and far resolutions.
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0)),mat=new T.MeshBasicMaterial({side:T.DoubleSide});
let hits=0;
for(const step of [1,2,4]){
 const cells=new Map();
 for(let z=lakeZ;z<start;z+=19){
   const x=midstream(z),row=Math.floor((start-z)/size),col=Math.floor(x/size),key=100*row+col;
   if(!cells.has(key)){
     const g=tile(col,row,step),m=riverMesh(g,mat);
     assert(m);cells.set(key,[m,new T.Mesh(g,mat)]);
   }
   const [water,bank]=cells.get(key);
   ray.ray.origin.set(x,1000,z);
   const w=ray.intersectObject(water,false)[0],bed=ray.intersectObject(bank,false)[0];
   assert(w&&bed&&w.point.y>bed.point.y,'gap '+[step,x,z]);
   assert(Math.abs(w.point.y-waterLevel(z))<.1);
   if(step===1)assert(Math.abs(bed.point.y-height(x,z,ground))<.02);
   hits++;
 }
}
for(const mobile of [false,true]){
 const scene=new T.Scene(),frame=wetlands(scene,mobile);
 for(const [x,z] of [[banks(-1223).left,-1223],[banks(-26890).left,-26890],[3388,-28441]]){
   frame(x,z,.02);
   assert(scene.children.length===9);
   assert(scene.children.some(m=>m.visible&&m.name==="Reed bed 0"));
   assert(scene.children.some(m=>m.visible&&m.name==="Reed bed 2"));
   for(const m of scene.children){
     assert(m.count<=m.instanceMatrix.count);
     for(const attr of Object.values(m.geometry.attributes))assert(attr.array.every(Number.isFinite));
   }
 }
 frame(18300,5700,.02);assert(!scene.children.some(m=>m.visible));
}
console.log(count,'shore and travel probes,',hits,'water mesh probes, 721 seam vertices and both vegetation budgets passed');
