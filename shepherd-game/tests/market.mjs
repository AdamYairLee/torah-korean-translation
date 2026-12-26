import {followPivot} from "../lens.js";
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
  for(const word of ["사해","야르덴 강","유대 광야","유영하기","유영 끝내기","사해 근처에서는 양들이 더 빨리 목말라합니다. 물을 먹여 주세요.","벤치에 앉기","일어나기","벤치에 앉기 · 일어나기","지팡이","몽둥이","몽둥이 사용","몽둥이를 들었습니다.","몽둥이로 양들을 재촉했습니다.","몽둥이로 상대를 밀쳐냈습니다.","돌이 없어 몽둥이로 자동 전환했습니다.","길게 눌러 준비 · 놓으면 발사","지팡이는 평소 오른손에 듭니다. Q 또는 E로 몽둥이를 고른 후 좌클릭으로 휘두르세요.","남문 상점에서 30셰켈로 기존 돌팔매를 Y자형으로 교체하면 조준할 때 예상 궤적이 보입니다.","Y자형 나무 돌팔매","기존 돌팔매 교체 · 예상 궤적 표시","이미 교체했습니다.","교체 완료","Y자형 나무 돌팔매로 교체했습니다.","양 구매 · 100셰켈","양 대기장에 빈자리가 없습니다.","돌 줍기","필살기","양 타기","양에서 내리기","필살기 준비 완료","상점 열기 · 양 구매 · 양 타기와 내리기","양은 최대 30마리까지 살 수 있습니다.","↑ ↓ 선택 · Enter 구매 · Esc 닫기","Ctrl / 좌클릭","남문 상점","셰켈","물주머니","양 치료용품","비상 식량","사용했습니다.","구매했습니다.","구매","닫기","셰켈이 부족합니다.","장비와 물품 전환","존중 +2 상승 · 셰켈 +25","회전식 돌팔매","지팡이","가까운 양 한 마리 체력 +50","양 떼 수분 +40","다비드 체력 +30","물품 사용","남문 상점 열기","맹수가 양 떼에 접근합니다!","양을 모두 지켰습니다! 야간 보너스 10셰켈"]) {
    if(lang==="ko") assert.equal(tr(word),word);
    else assert(!/[가-힣]/.test(tr(word)),lang+" "+word);
  }
  for(const key of ["지팡이 사용","지팡이로 양들을 재촉했습니다.","지팡이로 상대를 밀쳐냈습니다.","돌이 없어 지팡이로 자동 전환했습니다.","낙타 위에서는 몽둥이 대신 지팡이를 휘두릅니다. 두 돌팔매도 사용할 수 있습니다.","회전식 돌팔매로 교체했습니다.","무료 교체","구매한 두 방식 간 무료 교체","↑ ↓ 선택 · Enter 무료 교체 · Esc 닫기","샬롬, 다비드!","존중 할인 10%","남문 상점 · 존중 할인 10%","양 구매 · 90셰켈 · 존중 할인 10%","양 한 마리는 90셰켈입니다. 셰켈이 부족합니다.","양 한 마리를 90셰켈에 샀습니다. 현재 24마리","13.5 셰켈"]){
    const localized=tr(key);
    if(lang!=="ko")assert(!/[가-힣]/.test(localized),localized);
    if(key.includes("24"))assert(localized.includes("90")&&localized.includes("24"));
  }
  const nodes=new Map();
  function e(key) {
    if(!nodes.has(key)){
      if(key.startsWith("#")) assert(html.includes('id="'+key.slice(1)+'"'),key);
      nodes.set(key,{id:key.slice(1),querySelector:e,querySelectorAll:()=>[],dataset:{},style:{},children:[],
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
    const fullCharge=5;
    const ut={money:30,hp:80,thirst:37,slingCharge:2,clubCharge:4}, IS_MOBILE_DEVICE=false;
    let writes=0;const oo=()=>writes++,resetMobileMovement=()=>{},eo=()=>{},$e=()=>{};
    const setTimeout=()=>0;
    ${part("function showWeaponCharge()", "function $e()")}
    ${part("const wares =", "function triggerCombatFeedback")}
    let mount=null;
    const tryBuySheep=()=>false,nearbyMount=()=>null;
    ${part("function canFloat()", "function updateInteractionPrompt()")}
    const press=(code,repeat=false)=>beltKey({code,repeat,ctrlKey:code.startsWith("Control"),preventDefault(){}});
    for (const id of ["food","care","water","staff","sling"]) {
      press("KeyQ");assert.equal(L,id);press("KeyQ",true);assert.equal(L,id);
    }
    assert(press("KeyE"));assert.equal(L,"staff");press("KeyE",true);assert.equal(L,"staff");press("KeyQ");assert.equal(L,"sling");assert.equal(e("#slingMeter").dataset.level,"2");assert(!press("Tab"));
    mount=mt.camel={};press("KeyE");
    assert.equal(e("#beltName").textContent,marketText("지팡이"));
    assert.equal(e("#mobileWeaponBtn")["aria-label"],marketText("지팡이 사용"));
    assert(e("#meleePreview").src.endsWith("weapon-staff.svg"));
    mount=mt.camel=null;Re();
    assert.equal(e("#beltName").textContent,marketText("몽둥이"));
    assert(e("#meleePreview").src.endsWith("weapon-rod.svg"));
    press("KeyQ");
    press("KeyR");assert(ct && L==="sling");ct=false;
    press("KeyR",true);assert(!ct);
    for(let j=0;j<4;j++) press("KeyE");
    assert.equal(L,"food");
    mt.player.position.x=490;press("KeyF");assert(!marketOpen);
    mt.player.position.x=90;press("KeyF");assert(marketOpen&&b);
    press("KeyE");press("KeyQ");assert.equal(selectedWare,0);assert(!ct);
    press("Enter",true);assert.equal(ut.money,30);
    for(const left of [25,10,0]) {
      press("Enter");assert.equal(ut.money,left);press("ArrowDown");
    }
    press("Enter");assert.equal(ut.money,0);
    assert(!forkOwned);
    ut.money=65;press("Enter");assert(forkOwned&&ut.money===35&&L==="sling");
    press("Enter");assert.equal(ut.money,35);assert(!forkOwned&&forkPurchased);
    press("Enter");assert.equal(ut.money,35);assert(forkOwned&&forkPurchased);assert.equal(writes,3);
    assert.deepEqual(belt,["sling","staff","water","care","food"]);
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
    for(const score of [80,81,90,91,100,90]){
      const discount=score>90;
      ut.respect=score;ut.money=100;forkPurchased=forkOwned=false;bag=readBag();
      showMarket(0);
      assert.equal(e("#marketDiscount").hidden,!discount);
      for(const item of stock){
        const cost=discount?item.price*.9:item.price;
        assert.equal(salePrice(item.price),cost);
        const before=ut.money;trade(item);
        assert.equal(ut.money,before-cost);
      }
      assert.equal(ut.money,discount?46:40);
    }
    ut.money=4.5;ut.respect=91;trade(stock[0]);assert.equal(ut.money,0);
  `);
  run(e,document,win,T,assert);
  new Function("t","assert","translate",`
    const mt={player:{position:new t.Vector3()},sheepShop:{position:new t.Vector3()},
      sheep:Array(29).fill(null)},pt=33,at={},specialSlingAttack={},ut={money:200},te=()=>0,$e=()=>{};
    let message="";
    const eo=text=>message=translate(text);
    const findJerusalemSheepHoldSlot=()=>({x:0,z:0});
    function Se(){const a=new t.Group();a.userData.lastPos=new t.Vector3();mt.sheep.push(a);return a;}
    ${part("function salePrice(","const stock=")}
    ${part("function tryBuySheep", "function updateRockRespawns")}
    mt.player.position.set(0,33,-92);assert(!nearSheepPen()&&!tryBuySheep());
    mt.player.position.set(0,33,110);assert(nearSheepPen());
    assert(tryBuySheep());assert.equal(mt.sheep.length,30);assert.equal(ut.money,100);
    assert(tryBuySheep());assert.equal(mt.sheep.length,30);assert.equal(ut.money,100);
    assert.equal(message,translate("양은 최대 30마리까지 살 수 있습니다."));
    ut.money=0;assert(tryBuySheep());assert(message.includes("30"));
    mt.sheep.push(null);assert(tryBuySheep());assert.equal(mt.sheep.length,31);
    mt.sheep.length=20;ut.respect=90;ut.money=90;assert(tryBuySheep());assert.equal(ut.money,90);
    ut.respect=91;assert(tryBuySheep());assert.equal(ut.money,0);
    assert.equal(mt.sheep.length,21);assert(message.includes("90")&&message.includes("21"));
  `)(T,assert,tr);
  console.log(lang,"inventory, trade, usage, recovery caps, key cycling, touch actions passed");
}
const watch=part('      const phase = Ze(ut.worldTime).name;\n      campTick(o);', '    })(),\n    mt.updateAtmosphere');
new Function("t","assert",`
  ${part("const Xe = [","function updateRouteChoice")}
  const durations=[132,252.6,213,292.2,184.8,245.4];
  assert.equal(Xe.length,durations.length);
  for(const [i,p] of Xe.entries()){
    const elapsed=durations[i];
    assert.equal(Ze(advanceSun(p.start,elapsed-.01)),p);
    const next=Xe[(i+1)%Xe.length];
    const after=advanceSun(p.start,elapsed+.01);
    assert.equal(Ze(after),next);
    assert(Math.abs(after-next.start-.01*next.rate)<1e-12);
  }
  for(const fps of [20,30,60]){
    let time=.29;
    for(let n=0;n<1320*fps;n++)time=advanceSun(time,1/fps);
    assert(Math.abs(time-.29)<1e-9);
  }
  assert(Math.abs(advanceSun(.735,59.4)-.78)<1e-12);
  const Z=new t.Vector3(),nightWatch={camp:Z.clone()},$=1,ut={},o=0.04;
  const sheep={position:Z.clone(),userData:{}},mt={sheep:[sheep],player:{position:Z.clone()}};
  const campTick=()=>{},rest={assigned:new Map([[sheep,{arrived:true}]])};
  let rewards=[],O=1,et=0;
  const e=()=>null,eo=()=>{},ne=()=>{},Oe=()=>1,Ke=n=>rewards.push(n),releaseNightFlockAtCamp=()=>{};
  function tick(){${watch}}
  for(const [time,lost,expected] of [[advanceSun(.78,59.99),false,25],[advanceSun(.78,60.01),false,15],[.79,false,25],[.8,true,15],[.999,false,15]]) {
    ut.worldTime=time;tick();assert(nightWatch.active);
    if(lost)nightWatch.perfect=false;
    ut.worldTime=.002;tick();assert(!nightWatch.active);assert.equal(rewards.pop(),expected);
  }
`)(T,assert);
console.log("Day lengths, sunset warning, watch cutoff, sheep loss and late arrival rewards passed");
const mouse=part('document.addEventListener("mousemove",','  a.addEventListener("click",');
const orbit=part("      const d = F[A],\n        mobileFocusedAim", "        (() => {\n          const remaining = combatFeedback.shakeUntil");
new Function("t","assert","followPivot",`
  let B=0,I=0,E=.006,callback,musicView=null,mt={};const isCamel=()=>false;
  const c={domElement:{}},b=false,specialSlingAttack={},document={
    pointerLockElement:c.domElement,addEventListener:(type,fn)=>{callback=fn;}
  };
  ${mouse}0;
  callback({movementX:200,movementY:10});
  assert(Math.abs(B+1.2)<1e-6 && Math.abs(I+.0408)<1e-6);
  for (const fps of [24,60,120]) for(const firstPerson of [true,false]){
    const F=[{distance:190,height:135,fov:58,firstPerson}],A=0;
    const mt={},IS_MOBILE_DEVICE=false,G=false,e=1/fps,o=new t.Group(),i=new t.Vector3();
    const te=()=>0,shortenCameraBoom=()=>{},r=new t.PerspectiveCamera();
    let R=190,V=135,U=58;
    r.position.set(0,5,-190);
    {
      ${orbit}true)){}
    }
    const direction=r.getWorldDirection(new t.Vector3());
    assert(Math.abs(Math.atan2(direction.x,direction.z)-B)<1e-6);
  }
`)(T,assert,followPivot);
console.log("Mouse and desktop camera yaw agree on the first frame");
// A truncated water trough can leave a mission prop invisible even though
// the asset request succeeded. Check the actual asset used by both profiles.
const trough=source.match(/name: "CampWaterTrough",[\s\S]*?url: "([^"]+)"/)[1];
const glb=fs.readFileSync(new URL("../"+trough,import.meta.url));
assert.equal(glb.toString("ascii",0,4),"glTF");
assert.equal(glb.readUInt32LE(8),glb.length);
console.log("Camp water trough GLB byte count passed");

const worker=read("service-worker.js");
for(const id of ["food","water","care"]) {
  const path="assets/ui/market-"+id+"-v25.svg";
  assert.equal(html.split(path).length-1,4);
  assert(worker.includes(path) && read(path).includes("<svg"));
}
assert(!html.includes("Q / E") && !html.includes("Q/E"));
console.log("30 sheep limit, notices and all item image paths passed");
