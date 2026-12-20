// node tests/rift.mjs — no renderer needed
import assert from "node:assert/strict";
import * as T from "../three.module.js";
import * as geo from "../geography.js";
import * as R from "../rift.js?v=3.17.0";
import {tile,landscape} from "../basin.js";
import {pasture} from "../flock.js";
import {seed} from "../limestone.js";
const rand=seed(9318),ray=new T.Raycaster(),mat=new T.MeshBasicMaterial();
let probes=0;
for(let j=0;j<=240;j++){
 const z=j*R.unit-3800;
 assert(Math.abs(R.floor(3800,z)-geo.ground(3800,z))<.001);
}
for(let j=0;j<12;j++)for(let i=0;i<15;i++){
 const hi=tile(i,j,true),lo=tile(i,j,false);
 const mesh=new T.Mesh(hi.g,mat),water=hi.waterGeo&&new T.Mesh(hi.waterGeo,mat);
 assert(lo.g.index.count<hi.g.index.count*.25);
 const p=hi.g.attributes.position;
 const edge=new Set();
 for(const g of [hi.g,lo.g]){
   const u=g.attributes.position;
   for(let k=0;k<u.count;k++){
     const x=u.getX(k),z=u.getZ(k);
     assert(Number.isFinite(u.getY(k)));
     if(Math.abs((x-3800)/(40*R.unit)-Math.round((x-3800)/(40*R.unit)))<.000001||
        Math.abs((z+3800)/(40*R.unit)-Math.round((z+3800)/(40*R.unit)))<.000001){
       const key=x+','+u.getY(k)+','+z;
       if(g===hi.g)edge.add(key);else edge.delete(key);
     }
   }
 }
 assert.equal(edge.size,0);
 for(let n=0;n<18;n++){
   const x=3800+(i+rand())*40*R.unit,z=(j+rand())*40*R.unit-3800;
   ray.ray.origin.set(x,4000,z);ray.ray.direction.set(0,-1,0);
   const hit=ray.intersectObject(mesh)[0];
   assert(hit&&Math.abs(hit.point.y-geo.ground(x,z))<.01);
   if(R.depth(x,z)>.1)assert.equal(ray.intersectObject(water)[0].point.y,R.level);
   probes++;
 }
}
for(const z of [-3400,-1600,-380,0,375]){
 const {left,right}=R.banks(z),x=(left+right)/2;
 assert(R.depth(x,z)>27&&R.depth(x,z)<35);
 assert.equal(geo.district(x,z),"야르덴 강");
}
for(const z of [1400,2200,5000,7800,9300]){
 const x=R.banks(z).left;
 assert.equal(geo.district(x,z),"사해");
 assert(R.depth(x+140,z)>22);
 assert.equal(pasture(x-70,z,null,false).thirst,4.5);
 assert(!R.saline(x-1250,z));
}
assert.equal(geo.district(8525,200),"유대 광야");
assert(!R.outside(18610,10700)&&R.outside(0,4001));
for(const mobile of [true,false]){
 const world=new T.Scene(),ground={userData:{},material:{map:null,normalMap:null},geometry:{}};
 const horizon=geo.buildVista(ground,mobile);
 const east=landscape(world,ground,mobile);
 const total=()=>horizon.children.reduce((sum,m)=>sum+Math.min(m.geometry.index.count,m.geometry.drawRange.count),0);
 const base=total();
 for(const [x,z] of [[8100,1500],[15500,-1300],[17200,4400],[18740,10700]]){
   east.update(x,z);
   assert(total()<base&&total()>0);
   assert(east.root.children.length<205);
 }
 east.update(-2980,400);assert.equal(total(),base);
 assert.equal(east.root.children.length,1);
}
console.log(probes,'real triangle and water probes, 180 LOD borders, region, climate and cache release passed');
