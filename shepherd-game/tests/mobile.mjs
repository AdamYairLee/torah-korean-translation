// node tests/mobile.mjs — input sequences without synthesized touch clicks.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import * as t from "../three.module.js";
import {forkMuzzle} from "../gear.js";
const read=name=>readFileSync(new URL("../"+name,import.meta.url),"utf8");
const source=read("game.js"),html=read("index.html");
function part(a,b){
  const start=source.indexOf(a),end=source.indexOf(b,start+1);
  assert(start>=0&&end>start,a);
  return source.slice(start,end);
}
const guide=html.split('class="touchGuide">')[1].split('class="key-guide-list">')[0];
const buttons=[...guide.matchAll(/data-pad="(\w+)"/g)].map(m=>m[1]);
assert.deepEqual(buttons,["mobilePauseBtn","mobileView","mobileJoystick",
  "mobileRunBtn","mobileCollectBtn","mobileWeaponBtn","mobileCallBtn","mobileJump","mobileAttackBtn"]);
assert(!/WASD|Shift|Ctrl/.test(guide));
for(const lang of ["he","en","ko"]){
  const window={};
  vm.runInNewContext(read("i18n.js"),{window,document:{addEventListener(){}},
    location:{search:"?pwa=1&lang="+lang},URLSearchParams,localStorage:{getItem(){}}});
  const words=buttons.map(id=>html.split('id="'+id+'"')[1].split('aria-label="')[1].split('"')[0]);
  for(const m of guide.matchAll(/>([^<>]*[가-힣][^<>]*)</g))words.push(m[1]);
  for(const m of html.matchAll(/class="shaft(?:Desktop|Touch)">([^<]+)</g))words.push(m[1]);
  words.push("달리기 길게 누르기 · 횃불 버튼으로 공격","Space 달리기 · 좌클릭 횃불 휘두르기","횃불 휘두르기","뱀","전갈");
  for(const side of ["앞쪽","뒤쪽"])for(const kind of ["전갈","뱀"])words.push(side+"에서 "+kind+"의 소리가 들립니다");
  for(const word of words){
    const label=window.ShepherdI18n.tr(word);
    assert(label&&(!/[가-힣]/.test(label)||lang==="ko"),word);
  }
}
const dom=new Map();
function e(id){
  if(!dom.has(id)){
    const listeners={};
    dom.set(id,{
      setAttribute(){},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
      getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),
      addEventListener(type,fn){listeners[type]=fn},
      emit(type,pointerId,clientX=60,clientY=60){
        (listeners[type]||this["on"+type])({type,button:0,pointerId,clientX,clientY,
          stopPropagation(){},preventDefault(){}});
      }
    });
  }
  return dom.get(id);
}
const run=new Function("t","assert","e",[
  'const mt={},n=true, a=e("canvas"),wares=[],specialSlingAttack={},at={},marketText=x=>x;',
  'const addEventListener=()=>{},Re=()=>{},Be=()=>{},F=[{},{},{firstPerson:true},{}];',
  'let L="staff",S=true,b=false,G=false,P=false,T=0,ct=false,N=false,A=3,E=.006,B=0,I=0;',
  'const document={addEventListener,dispatchEvent(ev){if(ev.button===2)G=ev.type==="mousedown";if(ev.button===0&&ev.type==="mouseup")shots++;}};',
  'class MouseEvent{constructor(type,data){this.type=type;this.button=data.button}}',
  'let shots=0,swings=0;function tunnelStrike(){swings++;}',
  part("const mobileInput = {","let pausedForPortrait"),
  part('  e("#mobileJump").onclick=',"\n}"),
  part("function updateMobileCharge","let Fe = null"),
  'return {mobileInput,mt,get swings(){return swings},get flags(){return [ct,N,G,A,shots]}}'
].join("\n"));
const state=run(t,assert,e),stick=e("#mobileJoystick"),attack=e("#mobileAttackBtn"),d=state.mobileInput;
stick.emit("pointerdown",11,61,55);assert(!d.active);
stick.emit("pointermove",11,60,5);assert(d.active);
stick.emit("pointerdown",12);assert.equal(d.joystickPointerId,11);
e("#mobileRunBtn").emit("pointerdown",12);
e("#mobileJump").emit("pointerdown",13);
e("#mobileCollectBtn").emit("pointerdown",14);
assert.deepEqual(state.flags,[true,true,false,3,0]);
assert(d.active&&d.running);
e("#mobileRunBtn").emit("pointerup",13);assert(d.running);
e("#mobileRunBtn").emit("pointerup",12);assert(!d.running);
attack.emit("pointerdown",13);attack.emit("pointerup",11);assert(state.flags[2]);
attack.emit("pointercancel",13);assert.equal(state.flags[4],0);
attack.emit("pointerdown",14);attack.emit("pointerup",14);attack.emit("lostpointercapture",14);
assert.equal(state.flags[4],1);
for(const a of [0,1,2,3]){
  e("#mobileView").emit("pointerdown",15);
  e("#mobileView").onclick({detail:1});
  assert.equal(state.flags[3],a);
}
attack.emit("pointerdown",16);d.cancelAll();
assert.deepEqual(state.flags,[false,false,false,3,1]);assert(!d.active);
state.mt.tunnel={};
stick.emit("pointerdown",21,60,5);
e("#mobileRunBtn").emit("pointerdown",22);
e("#mobileWeaponBtn").emit("pointerdown",23);
assert(d.active&&d.running&&state.swings===1&&state.flags[4]===1);
d.cancelAll();state.mt.tunnel=null;
const cam=new t.PerspectiveCamera(43,16/9,.75,20000);
const launch=new Function("r","t","forkMuzzle",part("function forkShot","function stoneHitsWall")+"return forkShot")(cam,t,forkMuzzle);
for(const yaw of [-2,-1,.6,2])for(const pitch of [-.98,-.1,0,.6,1.05]){
  cam.position.set(300,220,-50);cam.rotation.set(pitch,yaw,0,"YXZ");cam.updateMatrixWorld();
  for(const charge of [0,.5,1]){
    const {origin,velocity}=launch(charge);
    for(let j=0;j<120;j++){
      const time=j/64,p=origin.clone().addScaledVector(velocity,time);
      p.y-=60*time*time;
      assert(Math.abs(p.project(cam).x)<1e-7);
    }
  }
}
const perf={mobileTargetFps:30,mobileFrameInterval:1000/30,mobileRenderCostMs:0,mobileThermalTier:0,
  mobileThermalPressure:0,nextThermalEvaluationAt:0};
const budget=new Function("performanceState","t",
  "const IS_MOBILE_DEVICE=true,c={info:{render:{calls:800,triangles:960000}}};"+
  part("function updateMobileThermalBudget","function frameDue(")+"return updateMobileThermalBudget")(perf,t);
let time=0;
for(let i=0;i<950;i++)budget(9,i%2?1000/36:1000/24,time+=1000/30);
assert.equal(perf.mobileTargetFps,30);
for(let i=0;i<350;i++)budget(45,55,time+=55);
assert.equal(perf.mobileThermalTier,2);
assert.equal(perf.mobileTargetFps,30);
for(let i=0;i<1450;i++)budget(8,perf.mobileFrameInterval,time+=perf.mobileFrameInterval);
assert.equal(perf.mobileThermalTier,0);
console.log("Mobile guide in three languages, multitouch, aim alignment, frame budgets and recovery passed");
