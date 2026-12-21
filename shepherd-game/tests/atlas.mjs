// node tests/atlas.mjs
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import * as T from "../three.module.js";
import * as R from "../rift.js?v=3.17.0";
import * as W from "../wells.js?v=3.19.0";
import {bindAtlas} from "../atlas.js?v=3.19.0";
import "../geography.js?v=3.19.0";
const read=f=>readFileSync(new URL("../"+f,import.meta.url),"utf8");
const src=read("game.js"),html=read("index.html");
for(const lang of ["he","ko","en"]){
 const win={};
 vm.runInNewContext(read("i18n.js"),{window:win,document:{addEventListener(){}},location:{search:"?lang="+lang},URLSearchParams,localStorage:{getItem(){}}});
 for(const k of ["가축 상점","낙타 타기","낙타에서 내리기","낙타 구매 · 500셰켈","낙타 찾기 · 무료","양 떼 찾기 · 무료","양 떼 모두 맡기기 · 150셰켈","아자젤 산","야르덴 강","예루샬라임","유대 광야","전체 맵","우물","내 위치","목적지 핀","아자젤 산길","양 떼를 찾았습니다.","지도를 탭하여 핀 설정 · 다시 탭하여 해제","우클릭으로 핀 설정 · 어디서든 다시 우클릭하면 해제"]){
  const label=win.ShepherdI18n.tr(k);
  assert(label && (lang==="ko"?label===k:!/[가-힣]/.test(label)),lang+" "+k);
 }
}
const scene=new T.Scene(),colliders=[],mt={player:{position:new T.Vector3()}};
for(let k=0;k<64;k++){
 const sites=W.sites(k);
 assert.equal(sites.length,6);assert.deepEqual(sites,W.sites(k));
 assert.notDeepEqual(sites,W.sites(k+1));
 for(const [j,p] of sites.entries()){
  assert(!R.outside(p.x,p.z,70)&&!R.saline(p.x,p.z)&&R.floor(p.x,p.z)===p.y);
  if(j)assert(Math.hypot(p.x-sites[j-1].x,p.z-sites[j-1].z)>260);
 }
}
for(const k of [88,741,88]){
 W.install(mt,scene,colliders,k);
 assert.equal(scene.children.length,1);assert.equal(colliders.length,6);
 const a=mt.wells[0],w=W.source(mt,a,true);
 assert.equal(w,a);assert.equal(mt.wellGroup.children.filter(m=>m.visible).length<=3,true);
 const model=mt.wellGroup.children[0];
 assert(!model.children.at(-1).visible);
 W.source(mt,{x:a.x+800,z:a.z},true);
 assert(model.visible&&model.children.at(-1).visible);
 assert.equal(model.children.filter(c=>c.visible).length,1);
 W.source(mt,a,true);
 const flock=Array.from({length:8},()=>new T.Group());
 W.settle(a,flock);
 assert.equal(new Set(flock.map(s=>s.userData.drinkSlot)).size,8);
 for(const s of flock){
   const angle=(s.userData.drinkSlot+.5)*Math.PI/4-a.x%Math.PI;
   s.position.set(a.x+60*Math.cos(angle),a.y,a.z+60*Math.sin(angle));
   const target=W.forage(a,s,0,8,1);
   assert(Math.hypot(target.x-a.x,target.z-a.z)>=52-.001);
   assert(Number.isFinite(W.drinkAngle(s,0)));
 }
 const lamb=new T.Group();
 lamb.position.set(w.x+59,w.y,w.z);
 W.forage(w,lamb,0,10,1);assert.equal(lamb.userData.feeding,"water");
 mt.boarded=true;assert(!W.source(mt,a,false));mt.boarded=false;
}
for(const z of [-3100,-150,300,3000,8800]){
 const b=R.banks(z),left=b.left-9,source=W.source(mt,{x:left,z},false);
 if(z>510){assert(!source);continue}
 assert(source.river);
 const sheep=new T.Group();sheep.position.set(left,0,z);
 sheep.position.copy(W.forage(source,sheep,0,6,1));W.forage(source,sheep,0,6,1);
 assert.equal(sheep.userData.feeding,'water');
 sheep.position.copy(W.forage(source,sheep,0,6,8));W.forage(source,sheep,0,6,8);
 assert.equal(sheep.userData.feeding,'grass');
 for(let j=0;j<30;j++)assert(W.forage(source,sheep,j,30,4).toArray().every(Number.isFinite));
}
const events={},nodes={};
function by(id){
 assert(html.includes('id="'+id+'"'),id);
 const flags=new Set();
 return nodes[id]??={classList:{contains:k=>flags.has(k),add:k=>flags.add(k),remove:k=>flags.delete(k)},
 focus(){},addEventListener(k,f){events[k]=f},getBoundingClientRect(){return {left:12,top:28,width:700,height:400}}};
}
globalThis.document={getElementById:by};globalThis.window={addEventListener(){}};
by("worldPanel").classList.add('hidden');
const map=bindAtlas(mt,()=>{}),event={clientX:380,clientY:140,preventDefault(){},stopPropagation(){}};
events.contextmenu(event);assert(map.valid(mt.pin));const pin={...mt.pin};
events.contextmenu({...event,clientX:79,clientY:391});assert.equal(mt.pin,null);
events.pointerup({...event,pointerType:'touch'});events.contextmenu(event);assert.deepEqual(mt.pin,pin);
events.pointerup({...event,clientX:112,pointerType:'touch'});assert.equal(mt.pin,null);
const e=id=>by(id.slice(1));
new Function('mt','assert','e',`
 let b=true,rest=null,citySheepWaitingForPickup=false;
 const ut={money:149},nightWatch={},IS_MOBILE_DEVICE=true,kt=()=>{},eo=()=>{},$e=()=>{},oo=()=>{};
 const nearSheepPen=()=>true,marketText=s=>s,parkSheepAtJerusalemHold=()=>{},releaseForCall=()=>{};
 ${src.slice(src.indexOf('function closePen()'),src.indexOf('e("#buyOne").onclick='))}
 penDeal(true);assert.equal(ut.money,149);assert(!mt.boarded);
 ut.money=450;penDeal(true);assert.equal(ut.money,300);assert(mt.boarded&&mt.sheep.every(s=>s.userData.safeHold));
 penDeal(true);assert(mt.boarded);assert.equal(ut.money,300);
 b=true;e("#penMenu").classList.remove("hidden");penDeal(true);assert(!mt.boarded);assert.equal(ut.money,300);
`)({sheep:Array.from({length:30},()=>new T.Group())},assert,e);
console.log('Atlas, multilingual labels, 384 well locations, river, salt and boarding passed');
