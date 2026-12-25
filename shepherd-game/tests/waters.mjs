import * as T from '../three.module.js';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {ground} from '../geography.js';
import {spring,start,unit,altarSite,pillowSite,harodZ,harodY,surfaceY,road} from '../north.js';
import {tile,riverMesh} from '../northView.js';
import {depth,midstream} from '../travel.js';
import {currents,trough} from '../hydrology.js';
import {landmarks} from '../landmarks.js';

const mat=new T.MeshBasicMaterial({side:T.DoubleSide}),span=unit*60;
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
for(const step of [1,2]){
 const cells=new Map();let hits=0,min=Infinity,prev=Infinity;
 for(let x=spring.x;x<midstream(harodZ(x));x+=4){
   const z=harodZ(x),col=Math.floor(x/span),row=Math.floor((start-z)/span),key=100*row+col;
   if(!cells.has(key)){
     const g=tile(col,row,step);
     cells.set(key,[new T.Mesh(g,mat),riverMesh(g,mat)]);
   }
   const [bed,water]=cells.get(key);
   ray.ray.origin.set(x,100,z);
   const a=ray.intersectObject(bed)[0]?.point.y,b=ray.intersectObject(water)[0]?.point.y;
   assert(b>a,'dry channel '+[step,x,z,a,b]);
   assert(Math.abs(b-surfaceY(x,z))<.7,'waterline '+[step,x,z,a,b]);
   assert(depth(x,z)>0);
   if(step===1)assert(Math.abs(a-ground(x,z))<.05);
   if(x<9100)assert(harodY(x)<=prev);
   prev=harodY(x);min=Math.min(min,b-a);hits++;
 }
 console.log({step,hits,min});
}
assert(pillowSite.x<road(pillowSite.z));
const names=['예호슈아의 제단','야아코브의 돌베개'];
for(const lang of ['ko','en','he']){
 const window={};
 runInNewContext(readFileSync(new URL('../i18n.js',import.meta.url),'utf8'),{window,document:{addEventListener(){}},location:{search:'?lang='+lang},URLSearchParams,localStorage:{getItem:()=>null,setItem(){}}});
 assert.equal(window.ShepherdI18n.tr(names[0]),{ko:"예호슈아의 제단",en:"Joshua’s Altar",he:"מזבח יהושע"}[lang]);
 for(const label of names)assert.equal(/[가-힣]/.test(window.ShepherdI18n.tr(label)),lang==='ko');
}
for(const mobile of [false,true]){
 const scene=new T.Scene(),solids=[],art=landmarks(scene,(...q)=>solids.push(q),mobile);
 assert.equal(solids.filter(a=>a[1]>-10000).length,12);
 const ramp=solids.filter(v=>v[2]===23);
 assert.equal(ramp.length,14);
 assert(ramp.at(-1)[0]<ramp[0][0]&&ramp.at(-1)[1]>ramp[0][1]&&ramp.at(-1)[7]<ramp[0][7]);
 for(const [j,site] of [altarSite,pillowSite].entries()){
   const q=new T.Vector3(site.x,ground(site.x,site.z)+30,site.z);
   art.frame(q);assert.equal(art.near(q),names[j]);assert(scene.children[j].visible);
   assert.equal(art.near(q.set(1000,100,1000)),undefined);
   scene.children[j].traverse(o=>{
     if(o.geometry)for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite));
   });
 }
 const holder=new T.Group(),animal=new T.Group(),sheet=trough(holder,{sheep:[animal]},mobile);
 const shader={...T.ShaderLib.standard,uniforms:{}};
 sheet.material.onBeforeCompile(shader);holder.updateMatrixWorld(true);animal.position.set(10,0,42);
 sheet.onBeforeRender();assert.equal(shader.uniforms.sip.value.w,0);
 animal.userData.feeding='water';
 await new Promise(r=>setTimeout(r,135));sheet.onBeforeRender();
 assert(shader.uniforms.sip.value.w>.9);
 assert.equal(currents(mobile).image.width,mobile?128:256);
 console.log('Landmarks, labels, ramp, drinking transitions and normal maps passed',mobile?'mobile':'desktop');
}
