// node tests/market.mjs — run the actual keyboard, shop, save and watch code.
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import * as T from "../three.module.js";
const read=file=>fs.readFileSync(new URL("../"+file,import.meta.url),"utf8");
const source=read("game.js"),html=read("index.html"),strings=read("i18n.js");
function part(a,b) {
  const start=source.indexOf(a),end=source.indexOf(b,start+1);
  assert(start>=0 && end>start,a);
  return source.slice(start,end);
}
for(const lang of ["he","en","ko"]) {
  const win={};
  const document={addEventListener(){},exitPointerLock(){}};
  vm.runInNewContext(strings,{window:win,document,location:{search:"?lang="+lang},URLSearchParams,localStorage:{getItem(){}}});
  const tr=win.ShepherdI18n.tr;
  for(const word of ["Ctrl / 좌클릭","남문 상점","셰켈","물주머니","양 치료용품","비상 식량","사용했습니다.","구매했습니다.","구매","닫기","셰켈이 부족합니다.","장비와 물품 전환","존중 +2 상승 · 셰켈 +25","회전식 돌팔매","지팡이","가까운 양 한 마리 체력 +50","양 떼 수분 +40","다비드 체력 +30","물품 사용","남문 상점 열기","맹수가 양 떼에 접근합니다!","양을 모두 지켰습니다! 야간 보너스 10셰켈"]) {
    if(lang==="ko") assert.equal(tr(word),word);
    else assert(!/[가-힣]/.test(tr(word)),lang+" "+word);
  }
  const nodes=new Map();
  function e(key) {
    if(!nodes.has(key)){
      if(key.startsWith("#")) assert(html.includes('id="'+key.slice(1)+'"'),key);
      nodes.set(key,{id:key.slice(1),querySelector:e,style:{},children:[],
        setAttribute(k,v){this[k]=v;},focus(){document.activeElement=this;},
        classList:{add(){},remove(){},toggle(){}}});
    }
    return nodes.get(key);
  }
  const run=new Function("e","document","window","t","assert",`
    let L="sling",S=true,b=false,G=false,P=false,N=false,T=0,ct=false;
    const K={},mobileInput={},at={},specialSlingAttack={},c={domElement:{}};
    const pos=x=>new t.Vector3(x,0,0);
    const pt=33,mt={player:{position:pos(90)},market:pos(0),marketForward:pos(1),sheep:[]};
    const ut={money:30,hp:80,thirst:37}, IS_MOBILE_DEVICE=false;
    const resetMobileMovement=()=>{},eo=()=>{},$e=()=>{};
    const setTimeout=()=>0;
    ${part("const wares =", "function triggerCombatFeedback")}
    const press=(code,repeat=false)=>beltKey({code,repeat,ctrlKey:code.startsWith("Control"),preventDefault(){}});
    for (const id of ["staff","water","care","food","sling"]) {
      press("KeyE");assert.equal(L,id);
    }
    press("KeyQ");assert.equal(L,"food");assert(!press("KeyR"));
    mt.player.position.x=490;press("KeyF");assert(!marketOpen);
    mt.player.position.x=90;press("KeyF");assert(marketOpen&&b);
    press("Enter",true);assert.equal(ut.money,30);
    for(const left of [25,10,0]) {
      press("Enter");assert.equal(ut.money,left);press("KeyE");
    }
    press("Enter");assert.equal(ut.money,0);
    assert.deepEqual(bag,{food:1,water:1,care:1});
    assert.deepEqual(readBag(JSON.parse(JSON.stringify(bag))),bag);
    assert.deepEqual(readBag({food:-5,care:null,water:"oops"}),readBag());
    press("Escape");assert(!marketOpen&&!b);
    mt.sheep=[400,110,95,92].map((x,j)=>({position:pos(x),userData:{hp:j===3?100:34}}));
    press("ControlLeft",true);assert.equal(bag.food,1);
    b=true;press("ControlRight");b=false;assert.equal(bag.food,1);
    L="care";press("ControlLeft");assert.deepEqual(mt.sheep.map(s=>s.userData.hp),[34,34,84,100]);
    L="food";press("ControlRight");assert.equal(ut.hp,100);
    L="water";press("ControlLeft");assert(!ct);assert.equal(ut.thirst,77);
    assert.deepEqual(bag,readBag());
    bag={water:1,care:1,food:1};ut.thirst=100;mt.sheep.length=0;
    for(const id of Object.keys(bag)) applySupply(id);
    assert.deepEqual(bag,{food:1,water:1,care:1});
    e("#marketPrompt").onclick();e("#buy-food").onclick();ut.money=10;
    e("#confirmPurchase").onclick();e("#marketBack").onclick();
    ut.hp=20;e("#pack-food").onclick();assert.equal(ut.hp,50);assert.equal(bag.food,1);
  `);
  run(e,document,win,T,assert);
  console.log(lang,"inventory, trade, usage, recovery caps, key cycling, touch actions passed");
}
const watch=part('      const phase = Ze(ut.worldTime).name;\n      if (nightWatch.active)', '    })(),\n    mt.updateAtmosphere');
new Function("t","assert",`
  ${part("const Xe = [","function updateRouteChoice")}
  const Z=new t.Vector3(),nightWatch={camp:Z.clone()},$=1,ut={},o=0.04;
  const sheep={position:Z.clone(),userData:{}},mt={sheep:[sheep],player:{position:Z.clone()}};
  let rewards=[],O=1,et=0;
  const e=()=>null,eo=()=>{},ne=()=>{},Oe=()=>1,Ke=n=>rewards.push(n),releaseNightFlockAtCamp=()=>{};
  function tick(){${watch}}
  for(const [time,lost,expected] of [[.79,false,25],[.8,true,15],[.999,false,15]]) {
    ut.worldTime=time;tick();assert(nightWatch.active);
    if(lost)nightWatch.perfect=false;
    ut.worldTime=.002;tick();assert(!nightWatch.active);assert.equal(rewards.pop(),expected);
  }
`)(T,assert);
console.log("Whole watch, sheep loss and late arrival rewards passed");
const mouse=part('document.addEventListener("mousemove",','  a.addEventListener("click",');
const orbit=part("      const d = F[A],\n        mobileFocusedAim", "        (() => {\n          const remaining = combatFeedback.shakeUntil");
new Function("t","assert",`
  let B=0,I=0,E=.006,callback;
  const c={domElement:{}},b=false,specialSlingAttack={},document={
    pointerLockElement:c.domElement,addEventListener:(type,fn)=>{callback=fn;}
  };
  ${mouse}0;
  callback({movementX:200,movementY:10});
  assert(Math.abs(B+1.2)<1e-6 && Math.abs(I+.0408)<1e-6);
  for (const fps of [24,60,120]) for(const firstPerson of [true,false]){
    const F=[{distance:190,height:135,fov:58,firstPerson}],A=0;
    const IS_MOBILE_DEVICE=false,G=false,e=1/fps,o=new t.Group(),i=new t.Vector3();
    const te=()=>0,shortenCameraBoom=()=>{},r=new t.PerspectiveCamera();
    let R=190,V=135,U=58;
    r.position.set(0,5,-190);
    {
      ${orbit}true)){}
    }
    const direction=r.getWorldDirection(new t.Vector3());
    assert(Math.abs(Math.atan2(direction.x,direction.z)-B)<1e-6);
  }
`)(T,assert);
console.log("Mouse and desktop camera yaw agree on the first frame");
// A truncated water trough can leave a mission prop invisible even though
// the asset request succeeded. Check the actual asset used by both profiles.
const trough=source.match(/name: "CampWaterTrough",[\s\S]*?url: "([^"]+)"/)[1];
const glb=fs.readFileSync(new URL("../"+trough,import.meta.url));
assert.equal(glb.toString("ascii",0,4),"glTF");
assert.equal(glb.readUInt32LE(8),glb.length);
console.log("Camp water trough GLB byte count passed");
