import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {ground,district} from "../geography.js";
import {start,end,towns,pens,sites,camps,eastLimit,spring,waterY,road} from "../north.js";
import {outside,confine} from "../travel.js";
import {reward} from "../bandit.js";
import {miniControls,chart} from "../northMap.js";
import {samples,cols,rows} from "../ridgeData.js";
assert.equal(samples.length,cols*rows);
for(let x=-3660;x<=3660;x+=30){
 assert(!outside(x,start-1));
 assert(Math.abs(ground(x,start-.001)-ground(x,start))<.01);
}
for(let z=start;z>end;z+=-10){
 const x=road(z);
 assert(!outside(x,z));
 assert(Math.abs(ground(x,z)-ground(road(z-10),z-10))<48);
 assert(outside(eastLimit(z)+1,z));
}
assert.equal(towns.length,3);
assert.equal(camps.length,21);
for(const site of [...sites,...pens]){
 assert(!outside(site.x,site.z,32));
 assert(Number.isFinite(ground(site.x,site.z)));
 if(site.name)assert.equal(district(site.x,site.z),site.name);
}
assert(ground(spring.x,spring.z)<waterY);
for(const [x,z] of camps){
 assert(!outside(x,z,340));
 for(let a=0;a<6.28;a+=.1)assert(Math.abs(ground(x+288*Math.cos(a),z+288*Math.sin(a))-ground(x,z))<5);
}
const q={x:4732,z:end-55};confine(q);assert.equal(q.z,end);
for(const lang of ['ko','he','en']){
 const window={};
 runInNewContext(readFileSync(new URL('../i18n.js',import.meta.url),'utf8'),{window,document:{addEventListener(){}},location:{search:'?lang='+lang},
    URLSearchParams,localStorage:{getItem:()=>null,setItem(){}}});
 const translate=window.ShepherdI18n.tr;
 for(const key of ['가축 보호소','동물 맡기기 · 50셰켈','동물 찾기 · 무료',...sites.map(t=>t.name),'셰켈 +15','늑대 떼를 모두 물리쳤습니다. · +15 셰켈']){
   if(lang!=='ko')assert(!/[가-힣]/.test(translate(key)),translate(key));
 }
 for(const mode of ['escape','fallen'])for(const respect of [99,100]){
  const player={respect,money:10},line=reward({hp:0,mode},player,6);
  assert.equal(player.respect,100);assert.equal(player.money,mode==='escape'?10:25);
  assert.equal(line.includes('존중 +1'),respect===99);
  if(respect===100)assert(!/존중|Respect|כבוד/.test(translate(line)));
 }
}
const events={},canvas={style:{},addEventListener:(k,f)=>events[k]=f,getBoundingClientRect:()=>({width:180,height:232})};
const view=miniControls(canvas,{player:{position:{x:0,z:0}}});
view.yaw=Math.PI;
const ev={button:0,pointerId:4,clientX:50,clientY:0,deltaY:100,stopPropagation(){},preventDefault(){}};
for(let i=0;i<20;i++)events.wheel(ev);
events.pointerdown(ev);events.pointermove({...ev,clientY:180});
assert(view.dz<end);events.pointermove({...ev,clientY:229});
assert.equal(view.dz,chart.top);assert(view.dz< -35700);events.pointercancel(ev);assert.equal(view.dz,0);
for(let i=0;i<30;i++)events.wheel({...ev,deltaY:-100});
assert.equal(view.scale,.131);
console.log("North seam, road, 21 camps, shelters, terrain data, pan/zoom, reward caps and three languages passed.");
