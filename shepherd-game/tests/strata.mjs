// node tests/strata.mjs
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import * as R from '../rift.js?v=3.17.0';
import {ground,buildVista} from '../geography.js?v=3.26.0';
import {tile} from '../basin.js?v=3.30.0';
import {strataAtlas,finishTerrain,screeField,exposure} from '../strata.js?v=3.30.0';
import {outcrops} from '../limestone.js?v=3.4.0';
import {vertex as northVertex,unit} from '../north.js?v=3.26.0';
assert.equal(exposure(25,0,0,0,0,70),1);
assert(exposure(0,90,22,0,105,70)<.8);
const basin=tile(3,2,true).g;
const fine=tile(4,2,true).g,coarse=tile(4,2,false).g;
function boundary(g){
 const {position:p,normal:n,soil}=g.attributes,edge=new Map();
 for(let j=0;j<p.count;j++)if(Math.abs(p.getX(j)-(3800+160*unit))<.002){
   edge.set(p.getZ(j),[p.getY(j),n.getX(j),n.getY(j),n.getZ(j),soil.getX(j),soil.getY(j)]);
 }
 return edge;
}
assert.equal(boundary(basin).size,41);
assert.deepEqual(boundary(basin),boundary(fine));assert.deepEqual(boundary(basin),boundary(coarse));
let steep=0,gentle=0,travel=0,grade=0;
for(let x=4540;x<16100;x+=4){
 const z=R.wadi(x);
 grade=Math.max(grade,Math.abs(ground(x,z)-ground(x+4,R.wadi(x+4)))/4);
 travel++;
 for(let d=-550;d<550;d+=30){
   const slope=Math.abs(R.floor(x,z+d+16)-R.floor(x,z+d))/16;
   if(slope>1)steep++;if(slope<.13)gentle++;
 }
}
assert(grade<.6&&steep>5000&&gentle>20000);
console.log({travel,grade,steep,gentle});
for(const mobile of [true,false]){
 const tex=strataAtlas(mobile),n=mobile?128:256;
 assert.equal(tex.image.data.length,n*n*4*4);
 assert.equal(tex,strataAtlas(mobile));
 for(let i=1;i<=3;i++){
   const data=tex.image.data;
   assert.notDeepEqual(data.slice(0,256),data.slice(n*n*4*i,n*n*4*i+256));
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true});
 finishTerrain(mat,mobile,'north');
 const q={...T.ShaderLib.standard,uniforms:{}};
 mat.onBeforeCompile(q);
 for(const part of ['mineralMix(diffuseColor.rgb','v.zy,1.','v.xy,1.','v.xz,1.','indirectDiffuse*=mineralAO','roughnessFactor=mix','*mineralSlope'])assert(q.fragmentShader.includes(part),part);
 const scene=new T.Scene();
 const f=screeField(scene,mobile,ground,()=>true,outcrops);
 const buffers=f.batch.map(m=>m.instanceMatrix);
 const check=()=>{
   const m=new T.Matrix4(),p=new T.Vector3();
   let count=0;
   for(const [index,b] of f.batch.entries()){
     assert(b.frustumCulled&&b.instanceMatrix===buffers[index]);
     for(let i=0;i<b.count;i++){
       b.getMatrixAt(i,m);p.setFromMatrixPosition(m);
       const sunk=ground(p.x,p.z)-p.y;
       assert(sunk>=-.004&&sunk<1.3);
       ++count;
     }
   }
   assert(count>0);return count;
 };
 f.update(8500,R.wadi(8500));const n1=check();f.update(11900,1500);check();
 f.update(8500,R.wadi(8500));assert.equal(check(),n1);
}
const terrain={userData:{},material:{},geometry:{}};
const horizon=buildVista(terrain);
const zones=horizon.children.filter(m=>m.name==='Northern ridge continuation');
const total=()=>zones.reduce((s,m)=>s+Math.min(m.geometry.index.count,m.geometry.drawRange.count),0);
let count=0;
for(const m of zones){
 const p=m.geometry.attributes.position;
 for(let j=0;j<p.count;j++){
   const a=Math.round(p.getX(j)/unit),b=Math.round((-3800-p.getZ(j))/unit);
   assert(Math.abs(p.getY(j)-northVertex(a,b,ground))<.002);
   count++;
 }
}
const resident=new Map([[2,{obj:{visible:true}}]]);
const before=total();horizon.userData.northCoverage(resident);assert(total()<before);
resident.clear();horizon.userData.northCoverage(resident);assert.equal(total(),before);
console.log(count,'north backdrop vertices, visibility handoff, slope layers, scatter pool and shared edge checks passed');
