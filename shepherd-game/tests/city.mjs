import * as rift from "../rift.js?v=3.17.0";
import {lamp} from "../artisan.js";
import * as raider from "../bandit.js";
import * as town from "../town.js";
import * as geo from "../geography.js";
// Run with node shepherd-game/tests/city.mjs. Exercise the actual procedural
// meshes and game update functions without a browser or downloaded GLB files.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {installAtmosphere} from "../atmosphere.js";
import {mergeGeometries} from "../BufferGeometryUtils.js";
import * as THREE from "../three.module.js";
const source = readFileSync(new URL("../game.js", import.meta.url), "utf8");
function part(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a + 1);
  assert(a >= 0 && b > a, start);
  return source.slice(a, b);
}
const setup = [
  "const {lamp,town,dressPalace,coverStall,dressHall,palaceAvenue,springEnclosure}=systems;",
  "const datePalmModelTemplate={},getBakedInstancingSource=()=>({geometry:new t.CylinderGeometry(.2,.2,.9,8).translate(0,.45,0),material:new t.MeshLambertMaterial()});",
  'let mount=null,rest=null,dt=null, citizensPlayerWasInsideJerusalem=false, cityBanditEmergencyActive=false;',
  'const houseModelTemplates=null,i=new t.Scene(),z=[],nightWatch={active:false,camp:new t.Vector3()},performanceState={cityCitizenAccumulator:0},IS_MOBILE_DEVICE=seed===9,routeChoice={};',
  'const addPurchasedFirstTemple=()=>true, cloneSkinnedModel=model=>model.clone();',
  part("const southernJerusalemUpgrade =", "function Dt("),
  part("const Ft = [", "function Qt("),
  part("function $t(", "function oe("),
  part("let ye = null;", "function ve("),
  part("function he(", "function Me("),
  part("function canNpcMoveBetween", "function tryMoveGuard"),
  part("function isInsideTempleCourt", "function moveBanditAlongStreets"),
  part("const CITIZEN_CELL =", "function captureCitizenWalkRig"),
  part("function captureCitizenWalkRig", "async function loadCityCitizenWithRetry"),
  'const window={}, A=0,B=0,I=0,L="",Z={},$=1,citySheepWaitingForPickup=false,playerWasInsideJerusalem=false;',
  part("const JERUSALEM_SHEEP_PICKUP", "function updateJerusalemSheepHold"),
  part("function tryBuySheep()", "function updateRockRespawns"),
  part("const wares =", "function trade("),
  part("function nearMarket()", "function showMarket"),
  part("function buildSaveRecord", "let saveStatusTimer"),
  part("function planCityCitizenRoute", "function updateCityCitizens"),
  part("function updateCityCitizens", "function hitCityCitizen"),
  part("const Xe = [", "function updateAdaptiveRendering"),
  'Math.random=ee(seed);',
  part("!(function (e) {\n              const { x: o, z: n } = e,", "})(Ft[0]),") + "})(Ft[0]);",
  'createSouthernJerusalemUpgrade(); buildGateApproaches(); plantPalacePalms();',
].join("\n");
function run(test, seed=42) {
  return new Function("t","Math","assert","seed","installAtmosphere","mergeGeometries","geo","systems","rift", setup + "\n" + test)(
    THREE, Object.create(Math), assert, seed,installAtmosphere,mergeGeometries,geo,systems,rift);
}
import {createGuide,gather,pasture,slopePace} from "../flock.js";
import {flockLevel} from "../soundscape.js";
import {buildCaves,buildGrain,dressPen,dressPalace,coverStall,dressHall,palaceAvenue,springEnclosure} from "../landscape.js";
const systems={lamp,raider,town,createGuide,gather,pasture,slopePace,flockLevel,buildCaves,buildGrain,dressPen,dressPalace,coverStall,dressHall,palaceAvenue,springEnclosure};
run(`
${part("function caveDepth(", "function updateDavidEvents(")}
const {pasture}=systems;
const m={},M={},y=true,v=1,steps=[],footstep=(a,b,s,q)=>steps.push([s,q]);
const hero=mt.player=new t.Group();
let p=hero.position;

let dust=0;mt.kickDust=()=>dust++;
for(const [x,w,kind] of [[3100,3100,"sand"],[0,400,"stone"],[560,-1900,"bare"],
  [geo.pool.x,geo.pool.z,"water"],[geo.spring.x,geo.spring.z,"water"],
  [geo.kidron(-820)-115,-820,"grass"]]){
  p.set(x,te(x,w)+pt,w);
  assert.equal(footSurface(p),kind);
}
for(const c of geo.caves){
  p.set(c.mouth+80,c.y+pt,c.z);
  assert.equal(footSurface(p),"cave");assert.equal(caveDepth(p),1);
  p.y+=160;assert.equal(caveDepth(p),0);
}
p.set(3100,te(3100,3100)+pt,3100);
hero.userData.grounded=true;
for(let j=0;j<20;j++)davidStride(hero,p.x,p.z,true,true,.04);
assert.equal(dust,0);
for(let j=0;j<13;j++)davidStride(hero,p.x-5,p.z,true,false,.04);
assert.equal(dust,0);
hero.userData.grounded=false;
for(let j=0;j<20;j++)davidStride(hero,p.x-10,p.z,true,true,.04);
assert.equal(dust,0);
hero.userData.grounded=true;
for(let j=0;j<13;j++)davidStride(hero,p.x-10,p.z,true,true,.04);
assert.equal(dust,2);
assert.deepEqual(steps,[["sand",false],["sand",true],["sand",true]]);
p.set(560,te(560,-1900)+pt,-1900);
for(let j=0;j<12;j++)davidStride(hero,p.x-5,p.z,true,false,.04);
assert.deepEqual(steps.at(-1),["bare",false]);
mount={};
for(let j=0;j<12;j++)davidStride(hero,p.x-5,p.z,true,false,.04);
assert.equal(steps.length,4);mount=null;
assert.equal(regionAt({x:620,z:-1300},true),"성전산");
assert.equal(regionAt({x:-45,z:-800},true),"다비드 왕가의 궁전");
assert.equal(regionAt({x:0,z:-690},true),"다비드의 도시");
assert.equal(mt.palacePalms.children.reduce((n,m)=>n+m.count,0),14);
const trunks=z.filter(o=>o.type==="palace-palm");
assert.equal(trunks.length,14);
for(const tree of trunks){
  const {x,z:w}=tree;
  const slab=z.find(o=>["palace","government"].includes(o.type)&&colliderBlocksHorizontal(o,x,w,0));
  if(slab){
    assert.equal(tree.yMin,slab.yMax-2);
    assert(jt({x,y:slab.yMax+pt,z:w},playerRadius));
    assert(!z.some(o=>o.type==="building"&&colliderBlocksHorizontal(o,x,w,11)));
    continue;
  }
  const h=te(x,w);
  assert(jt({x,y:h+pt,z:w},18));
  assert(npcPositionBlocked(x,w,h,38,[4,30,58]));
  const q=x+Math.sign(x+45)*52;
  assert(!jt({x:q,y:te(q,w)+pt,z:w},18));
}
const palace=z.find(o=>o.type==="palace"),hall=z.find(o=>o.type==="government");
const roof=o=>Math.max(...z.filter(c=>c.type==="building" &&
  colliderBlocksHorizontal(o,c.x,c.z,0)).map(c=>c.yMax));
assert(roof(hall)-hall.yMax<roof(palace)-palace.yMax);
assert(roof(hall)<roof(palace));
console.log("Palms, palace, region, cave depth, step timing, dust and actual displacement passed");
`);
run(`
const {createGuide,gather,pasture,slopePace,flockLevel,buildCaves,buildGrain,dressPen}=systems;
const loadKohenModel=()=>Promise.resolve(new t.Group());
${part("function isKohenPatrolPointClear(","function prepareCityCitizenTemplate(")}
mt.player=new t.Group();
const pen=mt.sheepShop=new t.Group();
pen.position.copy(mt.penSite);
dressPen(pen);
buildCaves(i,Ot);
const crops=buildGrain(i,false,ee(42));
assert.equal(crops.length,3);
for(const field of crops){
  assert(field.geometry.attributes.position.array.every(Number.isFinite));
  const flex=field.geometry.attributes.flex.array;
  assert(flex.includes(0) && flex.includes(1) && flex.every(Number.isFinite));
}
const awning=pen.getObjectByName("Stitched hide awning");
assert(awning.geometry.attributes.flex.array.some(v=>v>0));
for(const c of geo.caves) {
  const p=mt.player;
  p.position.set(c.x-240,te(c.x-240,c.z)+pt,c.z);
  p.userData={grounded:true};
  for(const sign of [1,-1]){
    for(let j=0;j<70;j++) {
      movePlayerWithSweptCollision(p,{x:4*sign,z:0});
      updatePlayerHeight(p,1/60,false);
    }
    assert(Math.abs(p.position.x-c.x-(sign===1?40:-240))<.01,"Cave entrance "+c.z);
  }
}
ensureKohen();
assert.equal(mt.kohanim.length,3);
const visited=[new Set(),new Set(),new Set()];
for(let j=0;j<6000;j++){
  updateKohen(.04);
  for(const k of mt.kohanim){
    const p=k.position;
    assert.equal(kohenZone(p),k.userData.zone);
    assert(isKohenPatrolPointClear(p.x,p.z));
    visited[k.userData.zone].add(Math.round(p.x/80)+","+Math.round(p.z/80));
  }
}
console.log("Patrol coverage",visited.map(s=>s.size));
assert(visited.every(s=>s.size>=5));
assert.equal(flockLevel({x:0,z:2000},true,true),0);
assert.equal(flockLevel({x:0,z:3000},true,true),1);
assert.equal(flockLevel({x:980,z:-120},true,true),0);
assert.equal(flockLevel({x:100,z:2750},true,true)>0,true);
assert(pasture(2100,2300,[],true).thirst>1);
assert(pasture(2100,50,[{x:2100,z:50}],true).thirst<1);
const q=[];
(()=>{ ${part("const { x: e, z: o, r: n } = ft,","\n              })();")} 0; })();
mt.guide=createGuide(isSheepBlockedAt);
mt.guide.build();
let stamp=5000,nt=false;
const performance={now:()=>stamp},K={KeyZ:true},Ne=()=>{},updateRiggedAnimalAnimation=()=>{},kt=()=>{};
function simulateFlock(e){
  const frameNow=stamp;
  stamp+=e*1000;
  ${part("      const n = mt.player;\n      const night = Ze(", "    })(o, n),\n    updateKohen(o)")}
}
ut.worldTime=.38;
for(const [x,w,goalX,goalZ] of [[-990,2910,-385,2910],[450,3180,-60,3290],[1380,760,1190,530],[-1530,300,1700,200],[1990,1300,1460,1300]]) {
  const sheep=new t.Group();
  sheep.position.set(x,te(x,w)+1,w);
  sheep.userData={lastPos:sheep.position.clone(),target:new t.Vector3(),hp:100,phase:0,fear:0,stuckTime:0,runPhase:0};
  mt.sheep=[sheep]; mt.player.position.set(goalX,te(goalX,goalZ)+pt,goalZ);
  const prev=sheep.position.clone();
  let dist=Infinity;
  for(let k=0;k<1600;k++){
    simulateFlock(1/30);
    const p=sheep.position;
    assert(Math.hypot(p.x-prev.x,p.z-prev.z)<13,"Unexpected jump");
    assert(!isSheepBlockedAt({x:p.x,y:te(p.x,p.z)+5,z:p.z},18));
    prev.copy(p);
    dist=Math.hypot(goalX-p.x,goalZ-p.z);
    if(dist<150)break;
  }
  console.log("Recall",x,w,dist,sheep.position.x,sheep.position.z);
  assert(dist<150,"Recall failed");
}
mt.sheep=[];
for(let j=0;j<30;j++){
  const x=-1970+(j%6)*72,w=-144+j%5*72;
  const sheep=new t.Group();
  const start=_t(x,w,true);
  sheep.position.set(start.x,te(start.x,start.z)+1,start.z);
  sheep.userData={lastPos:sheep.position.clone(),target:new t.Vector3(),hp:100,phase:j*.33,fear:0,stuckTime:0,runPhase:0};
  mt.sheep.push(sheep);
}
mt.player.position.set(1700,te(1700,200)+pt,200);
for(let j=0;j<1350;j++) simulateFlock(1/30);
const gaps=mt.sheep.map(s=>Math.round(Math.hypot(s.position.x-1700,s.position.z-200)));
console.log("Across Jerusalem",Math.max(...gaps),gaps.filter(x=>x>300).length);
for(const sheep of mt.sheep)assert(!isSheepBlockedAt(sheep.position,18));
assert(Math.max(...gaps)<300,"Stragglers on distant recall");

`);

run(`
mt.player=new t.Group();
mt.sheepShop=new t.Group();
mt.sheepShop.position.copy(mt.penSite);
mt.player.position.copy(mt.sheepShop.position);
mt.player.position.y+=pt;mt.player.position.z+=100;
const at={},specialSlingAttack={};
ut.money=3100;
const eo=()=>{},$e=()=>{};
function Se(){
  const a=new t.Group();
  a.userData={target:new t.Vector3(),lastPos:new t.Vector3()};
  mt.sheep.push(a);
  return a;
}
for(let j=0;j<31;j++)assert(tryBuySheep());
assert.equal(ut.money,100);
assert.equal(mt.sheep.length,30);
function checkPen(){
  for(const [j,a] of mt.sheep.entries()){
    assert(!isSheepBlockedAt(a.position,30));
    for(const b of mt.sheep.slice(0,j))
      assert(Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z)>=64);
  }
}
checkPen();
mt.sheep.forEach(parkSheepAtJerusalemHold);
checkPen();
console.log("30 valid, separated sheep slots on purchase and re-entry passed");
`);
run(`
const hero=mt.player=new t.Group();
function reset(x,w){
  const y=te(x+70,w-2050);
  hero.position.set(x+70,y+pt,w-2050);
  hero.userData={grounded:true,verticalVelocity:0};
  assert(!jt(hero.position,17),"Start blocked "+x+","+w);
}
function approach(dx,dz,jumpFrame=-1){
  for(let j=0;j<120;j++){
    movePlayerWithSweptCollision(hero,{x:dx,z:dz});
    updatePlayerHeight(hero,1/60,j===jumpFrame);
    assert(!forbiddenApproach(hero.position));
  }
  return [hero.position.x-70,hero.position.z+2050,hero.position.y-pt-dt.courtY];
}
for(const jump of [-1,25,43]){
  reset(205,-48);
  const door=approach(-3,0,jump);
  console.log("door",jump,door);
  assert(door[0]>=25 && door[0]<31 && door[2]>57);
  reset(268,-123);
  const altar=approach(0,-2,jump);
  console.log("altar",jump,altar);
  assert(altar[1]>=-222 && altar[1]<-216 && altar[2]>24);
  reset(268,-375);
  assert(approach(0,3,jump)[1]<=-336);
  reset(370,-273);
  assert(approach(-3,0,jump)[0]>=331);
}
for(const [x,w] of [[-646,10],[38,516],[150,-517],[-631,63],[642,210],[24,3],[24,-98],
 [218,108],[-91,-251],[52,-251],[-101,173],[42,173],[-290,65],[-325,-160]]){
  assert(jt({x:x+70,z:w-2050,y:dt.courtY+pt+5},17),"Fixture "+x+","+w);
}
Jt(dt.altarX,dt.altarZ,dt.altarTopY);
assert(!forbiddenApproach(hero.position) && !jt(hero.position,17));
Jt(77,-2098,dt.templeStageTopY);
assert(!forbiddenApproach(hero.position) && !jt(hero.position,17));
console.log("Temple approach, closed areas, jumps, fixtures and old saves passed");
`);
run(`
${part("function updateDavidEvents(", "function wallCry()")}
let cries=0,poses=0,verseShown=false,warnings=0;
const wallCry=()=>cries++;
const e=()=>({classList:{toggle:(_,hide)=>verseShown=!hide}});
let lastDuration=0;
const setTimeout=(_,duration)=>lastDuration=duration,clearTimeout=()=>{};
const document={querySelector:()=>({classList:{add(){},remove(){warnings++}}})};
const actor=mt.player=new t.Group();
const d=actor.userData;
d.poseFall=()=>poses++;d.setBarefoot=value=>d.bare=value;
for(const [x,w,inside] of [[700,-2000,true],[760,-2000,false],[440,-2100,true],[0,500,false]]){
  actor.position.set(x,te(x,w)+pt,w);
  updateDavidEvents(actor,.04);
  assert.equal(d.bare,inside);assert.equal(verseShown,inside);
}
for(const lang of ["ko","en","he"]){
  window.ShepherdI18n={getLanguage:()=>lang};
  actor.position.set(510,dt.courtY+pt,-2020);
  updateDavidEvents(actor,.04);
  assert.equal(lastDuration,lang==="he"?11500:9600);
  actor.position.set(0,0,0);updateDavidEvents(actor,.04);
}
for(const [x,w,dx,dz] of [[28,-47,-4,0],[268,-221,0,-4]]){
  actor.position.set(70+x,dt.courtY+pt+58,-2050+w);
  courtWarning.until=0;
  movePlayerWithSweptCollision(actor,{x:dx,z:dz});
}
assert.equal(warnings,2);assert.equal(lastDuration,1900);
const p=mt.rampartRoute.reduce((best,q)=>q.x>best.x?q:best);
actor.position.set(p.x,p.y+pt+1,p.z);
d.grounded=true;
for(let j=0;j<240;j++){
  if(j<82)movePlayerWithSweptCollision(actor,{x:4,z:0});
  updatePlayerHeight(actor,1/60,j===0);
  updateDavidEvents(actor,1/60);
}
console.log("Rampart fall",p.x,actor.position.x,cries,poses);
assert(d.grounded && !d.fallTime && cries===1 && poses>5);
for(let j=0;j<95;j++){
  updatePlayerHeight(actor,1/60,j===0);
  updateDavidEvents(actor,1/60);
}
assert.equal(cries,1);
console.log("Court shoes, verse, both warnings, wall fall and normal jump passed");
`);
const simulate = `
mt.player=new t.Group();
i.add(mt.player);
for (const [index,kind] of Object.keys(cityCitizenProfiles).entries())
  addCityCitizen(kind,index,new t.Mesh(new t.BoxGeometry(0.3,1,0.3)));
const residents=mt.cityCitizens;
const g=getCitizenGrid();
const tracks=residents.map(()=>({x:[],z:[],seen:new Set(),stalled:0,max:0,goals:0}));
const occupied = z.filter(c=>c.type!=='lintel' && c.type!=='rampart');
const delta=IS_MOBILE_DEVICE ? 1/24 : 1/30;
for (let frame=0;frame<1800/delta;frame++) {
  updateCityCitizens(delta);
  for (const [id,actor] of residents.entries()) {
    assert(actor.userData.entryActive);
    const {x,z,y}=actor.position, track=tracks[id];
    assert(!isInsideTempleCourt(x,z,43.99));
    assert(insideCityPerimeter(x,z));
    assert(Math.abs(y-te(x,z))<0.001);
    if (frame) {
      const d=Math.hypot(x-track.x.at(-1),z-track.z.at(-1));
      assert(d<=actor.userData.walkSpeed*delta+0.001);
      track.stalled=d<.001?track.stalled+delta:0;
      track.max=Math.max(track.max,track.stalled);
    }
    track.x.push(x); track.z.push(z);
    if (track.goal!==actor.userData.path.at(-1)) track.goals++;
    track.goal=actor.userData.path.at(-1);
    track.seen.add(Math.floor((z+3200)/800)*3+(x < -290 ? 0 : x > 290 ? 2 : 1));
    for(const c of occupied) {
      if(c.yMin>=y+town.human.man+4) continue;
      const dx=x-c.x, dz=z-c.z;
      if(c.shape==="circle"){
        assert(dx*dx+dz*dz>=(c.r+(CITIZEN_CLEARANCE-.01))**2);
        continue;
      }
      if(Math.abs(dx)>c.w/2+c.d/2+60||Math.abs(dz)>c.w/2+c.d/2+60)continue;
      const local=new t.Vector3(dx,0,dz).applyAxisAngle(new t.Vector3(0,1,0),-c.rotation);
      assert(Math.abs(local.x)>=c.w/2+(CITIZEN_CLEARANCE-.01)||Math.abs(local.z)>=c.d/2+(CITIZEN_CLEARANCE-.01));
    }
  }
}
const union=new Set(tracks.flatMap(s=>[...s.seen]));
console.log('Hz, district count, combined visits, individual visits, longest stop (s)',
  1/delta,g.districts.size,union.size,tracks.map(s=>s.seen.size),tracks.map(s=>s.max.toFixed(1)));
assert(g.districts.size>=22 && union.size===g.districts.size);
assert(tracks.every(s=>s.seen.size>=14 && s.max<5));
const before=residents.map(a=>a.position.clone());
resetCityCitizensForEntry();
residents.forEach((a,j)=>assert(a.position.equals(before[j])));
ut.worldTime=0.9;
updateCityCitizens(delta);
const night=residents.filter(a=>a.userData.entryActive);
assert.equal(night.length,2);
for(let j=0;j<100;j++)updateCityCitizens(delta);
assert(night.every(a=>a.userData.entryActive));
ut.worldTime=0.2;
updateCityCitizens(delta);
assert.equal(residents.filter(a=>a.userData.entryActive).length,4);
const bandit=new t.Group();
bandit.userData={type:"bandit",hp:100};
i.add(bandit);
mt.enemies.push(bandit);
const origin=residents[0].position.clone();
bandit.position.copy(origin);bandit.position.z-=80;
const expected=residents.map(c=>Math.hypot(c.position.x-origin.x,c.position.z-bandit.position.z)<600);
updateCityCitizens(delta);
assert.deepEqual(residents.map(c=>c.userData.fleeing),expected);
assert(residents[0].userData.startleFor>0);
for(let j=0;j<60;j++)updateCityCitizens(delta);
assert(residents[0].position.distanceTo(origin)>90);
assert(citizenThreatDistance(residents[0].position.x,residents[0].position.z,[bandit])>130);
bandit.position.set(3800,0,3800);
updateCityCitizens(delta);
assert(residents.every(c=>!c.userData.fleeing));
console.log("Local startle, safe escape and calm recovery passed",expected);
for(let j=0;j<500;j++){
  bandit.position.copy(residents[0].position);
  bandit.position.z-=80;
  updateCityCitizens(delta);
  for(const c of residents)assert(citizenGroundClear(c.position.x,c.position.z));
}
mt.enemies.length=0;
updateCityCitizens(delta);
assert(residents.every(c=>!c.userData.fleeing));
`;
run(simulate);
run(simulate,9);
run(`
const david = mt.player=new t.Group();
for(const fps of [24,30,60,120]){
  // The new eastern slope puts the rampart beyond a street jump. Jump
  // from the actual top landing and separately approach roofs from grade.
  const landing=mt.gateFlights.find(f=>f.side==="east").course.at(-2);
  for(const [type,x,z0,angle,run] of [
    ["wall",landing.x,landing.z,Math.PI/2,70],
    ["building",-537,1132,Math.PI,65],
    ["building",-467,944,0,82],
  ]){
    const start=type==="wall"?samplePlayerSurface(x,z0,2000):te(x,z0);
    david.position.set(x,start+pt,z0);
    david.userData.grounded=true;
    assert(!jt(david.position,17));
    let peak=0;
    for(let j=0;j<fps*2;j++){
      if(j*310/fps<run) movePlayerWithSweptCollision(david,
        {x:Math.sin(angle)*310/fps,z:Math.cos(angle)*310/fps});
      updatePlayerHeight(david,1/fps,j===0);
      peak=Math.max(peak,david.position.y-pt-start);
    }
    const pos=david.position.clone();
    const top=z.find(c=>(c.type===type || (type==="wall" && c.type==="rampart")) && Math.abs(c.yMax-pos.y+pt)<0.001 &&
      colliderBlocksHorizontal(c,pos.x,pos.z,0));
    assert(top, JSON.stringify({type,x,z0,fps,pos}));
    assert(peak>59 && peak<=66 && david.userData.grounded);
    const save=JSON.parse(JSON.stringify(buildSaveRecord())).player;
    david.position.set(0,0,0);
    Jt(save.x,save.z,save.floor);
    assert(david.position.distanceTo(pos)<0.001);
    movePlayerWithSweptCollision(david,{x:1,z:1});
    updatePlayerHeight(david,1/fps,false);
    assert(david.position.distanceTo(pos)>0.9 && david.userData.grounded);
  }
}
console.log('Wall and courtyard furniture jumps, walking and saved floors passed at 24/30/60/120 Hz');
// Walk off a free edge, fall, and verify a jump can only cross above the wall.
const x=-2500, z0=200, high=te(x,z0)+140;
Ot(x,z0,120,100,0,"wall",-Infinity,high);
david.position.set(x+59,high+pt,z0);
movePlayerWithSweptCollision(david,{x:3,z:0});
updatePlayerHeight(david,1/30,false);
assert(!david.userData.grounded && david.position.y>high+pt-2);
for(let j=0;j<40;j++){
  movePlayerWithSweptCollision(david,{x:2,z:0});
  updatePlayerHeight(david,1/30,false);
}
assert(david.userData.grounded);
for(let j=0;j<70;j++){
  movePlayerWithSweptCollision(david,{x:-5,z:0});
  updatePlayerHeight(david,1/30,j===0);
  assert(david.position.x>=x+60+playerRadius || david.position.y>=high+pt-.001);
  if(david.userData.grounded&&david.position.y>=high+pt-.001)break;
}
// All gate openings must remain passable below the lintel.
for(const c of z.filter(c=>c.type==="lintel")){
  for(let offset=-100;offset<=100;offset+=5){
    const x=c.x+Math.sin(c.rotation)*offset, z=c.z+Math.cos(c.rotation)*offset;
    assert(!jt({x,z,y:te(x,z)+pt},17));
  }
}
for(const [x,z,id] of [[1220,760,"water"],[-690,2910,"water"],[1150,1350,"wadi"],[2000,100,"ridge"]]){
  david.position.set(x,0,z);
  updateRouteChoice(0);
  assert.equal(routeChoice.id,id);
}
console.log("Ledge, high wall, gates and routes passed");
`);
// The minimap must project the actual outline. A hand-drawn ellipse used to
// put the northern lane outside the city on the HUD.
const fieldSource=readFileSync(new URL("../field.js",import.meta.url),"utf8");
const projectOutline=fieldSource.slice(fieldSource.indexOf("function stroke(points"),fieldSource.indexOf("  c.strokeStyle=\"#705332"));
const drawOutline=fieldSource.match(/stroke\(quarter\.perimeter,.*?;/)[0];
run(`
const drawn=[],quarter=southernJerusalemUpgrade;
const c={moveTo:(x,z)=>drawn.push({x,z}),lineTo:(x,z)=>drawn.push({x,z}),
  beginPath(){},stroke(){},closePath(){},fill(){}};
${projectOutline}
${drawOutline}
assert.deepEqual(drawn,southernJerusalemUpgrade.perimeter);
assert.equal(drawn.length,132);
`);
const thirst=part("const n = mt.player?.position,\n        s = n && playerInCity", "i || (ut.gihonNoticeShown");
run(`
${part("function showHydration(", "function hudValue(")}
const bar={style:{},classList:new Set()}, e=()=>bar, eo=()=>{}, q=[ft];
bar.classList.contains=key=>bar.classList.has(key);
mt.player=new t.Group();
for (const city of [true,false]) {
  ut.thirst=20;
  bar.style.width="20%";
  bar.textContent="20";
  mt.player.position.set(city ? 0 : 2000,0,0);
  mt.sheep=city ? [] : [{position:ft}];
  (()=>{ ${thirst} })();
  assert.equal(ut.thirst,100);
  assert(bar.classList.has("show"));
  assert.equal(bar.style.width,"100%");
  assert.equal(bar.textContent,"100");
}
console.log("Minimap and thirst display passed");
`);
run(`
const player=mt.player=new t.Group();
const route=mt.rampartRoute;
assert.equal(mt.gateFlights.length,4);
assert(route.length>1000);
const oldCrown=z.find(c=>c.type==="lintel" && c.z===3000);
Jt(oldCrown.x,oldCrown.z,oldCrown.yMax);
assert.equal(player.position.x,oldCrown.x);
assert.equal(player.position.z,oldCrown.z);
assert.equal(player.position.y,route[0].y+1+pt);
for(const tower of z.filter(c=>c.type==="wall" && [122,148].includes(c.d))) {
  assert(route.some(p=>colliderBlocksHorizontal(tower,p.x,p.z,0) && p.y>=tower.yMax));
}
const ground=(p)=>te(p.x,p.z)+pt;
// Sample the entire landing including the former side holes. Cut diagonally
// between stair and parapet and return, instead of always taking a 90° turn.
for(const {course,side} of mt.gateFlights) {
  const turn=course.at(-2),top=course.at(-1);
  const normal=top.clone().setY(0).sub(turn).normalize();
  const tangent=new t.Vector3(normal.z,0,-normal.x);
  for(let x=-35;x<=35;x++)for(let y=-17;y<=82;y++){
    const p=turn.clone().addScaledVector(normal,y).addScaledVector(tangent,x);
    const floor=samplePlayerSurface(p.x,p.z,top.y+pt+1);
    assert(Math.abs(floor-top.y-1)<.01,JSON.stringify({side,x,y,floor,top}));
    player.position.set(p.x,floor+pt,p.z);
    assert(!jt(player.position,17) && playerInCity(-80));
  }
  for(const offset of [-34,-24,0,24,34]) {
    const first=turn.clone().addScaledVector(tangent,offset);
    const last=top.clone().addScaledVector(tangent,-offset);
    player.position.copy(first);player.position.y=top.y+1+pt;
    player.userData={grounded:true};
    walk(last,24);walk(first,60);
  }
}
player.position.set(0,te(0,3000)+pt,3000);
assert(!aboveCityWall(player.position));
function walk(goal,fps) {
  for(let j=0;j<200;j++) {
    const p=player.position;
    const dx=goal.x-p.x,dz=goal.z-p.z,dist=Math.hypot(dx,dz);
    if(dist<0.001) return;
    const scale=Math.min(1,310/fps/dist);
    const prev=p.clone();
    movePlayerWithSweptCollision(player,{x:dx*scale,z:dz*scale});
    updatePlayerHeight(player,1/fps,false);
    if(prev.distanceTo(p)<0.001 || !player.userData.grounded) {
      assert.fail("Unreachable step "+JSON.stringify({fps,prev,p,goal}));
    }
  }
  assert.fail("stuck");
}
for(const fps of [24,30,60,120]) {
  for(const {side,course} of mt.gateFlights) {
    player.position.copy(course[0]);
    player.position.y=ground(player.position);
    player.userData={grounded:true};
    assert(!jt(player.position,17),side);
    for(const goal of course) walk(goal,fps);
    const end=course.at(-1);
    assert(Math.abs(end.y+1+pt-player.position.y)<0.01,side);
    for(const goal of [...course].reverse()) walk(goal,fps);
    assert(Math.abs(player.position.y-ground(course[0]))<0.01);
  }
  for(const offset of [0,-14,14]) {
    const ring=route.map((p,j)=>{
      const d=route[(j+1)%route.length].clone().sub(route.at(j-1));
      return p.clone().addScaledVector(new t.Vector3(-d.z,0,d.x).normalize(),offset);
    });
    for(const sign of [1,-1]) {
      player.position.copy(ring[0]);player.position.y+=pt+1;
      player.userData={grounded:true};
      for(let j=1;j<=ring.length;j++) {
        const goal=ring[(ring.length+sign*j)%ring.length];
        walk(goal,fps);
        assert(aboveCityWall(player.position) && playerInCity(-80));
        assert(Math.abs(player.position.y-goal.y-pt-1)<=(offset?7.51:0.01));
      }
    }
  }
}
console.log("Full circuit, both directions, all four flights at 24/30/60/120 Hz passed");
`);
run(`
const david=mt.player=new t.Group();
const x=-2240, w=330, floor=te(x,w)+170;
// A 24-unit slot across a spatial hash boundary, narrower than David (26).
Ot(x-72,w,120,150,0,"building",-Infinity,floor);
Ot(x+72,w,120,150,0,"wall",-Infinity,floor+45);
assert.equal(samplePlayerSurface(x,w,floor+pt+60),floor+45);
assert.equal(samplePlayerSurface(x,w,floor+pt),floor);
for(const fps of [24,30,60,120]) {
  david.position.set(x-60,floor+pt,w);
  david.userData={grounded:true};
  for(let j=0;j<2*fps;j++) {
    if (j<fps*0.83) movePlayerWithSweptCollision(david,{x:145/fps,z:0});
    updatePlayerHeight(david,1/fps,j===0);
    assert(david.position.y>=floor+pt-0.001);
  }
  assert(david.position.x>x+17 && david.userData.grounded);
  assert.equal(david.position.y,floor+45+pt);
}
// A wider closed pit that really does fit David. There is no exit within
// the ordinary jump arc, so the previous clear roof must be restored.
const cx=-2500,cz=900,y=te(cx,cz)+150;
for(const sign of [-1,1]){
  Ot(cx+sign*85,cz,120,300,0,"wall",-Infinity,y);
  Ot(cx,cz+sign*85,50,120,0,"building",-Infinity,y);
}
david.position.set(cx-80,y+pt,cz);
david.userData={grounded:true};
updatePlayerHeight(david,1/60,false);
const safe=david.position.clone();
updatePlayerHeight(david,1/60,true);
for(let j=0;j<150;j++){
  if(j<32) movePlayerWithSweptCollision(david,{x:2.5,z:0});
  updatePlayerHeight(david,1/60,false);
}
assert(david.position.distanceTo(safe)<0.001);
const start=mt.market.clone().addScaledVector(mt.marketForward,89);
start.y=te(start.x,start.z)+pt;
david.position.copy(start);
assert(nearMarket());
const camera=mt.market.clone();
camera.y=start.y;
shortenCameraBoom(start,camera);
assert(camera.distanceTo(start)>0 && camera.distanceTo(start)<41);
assert(!jt(start,17));
for(const dist of [-75,105,180]){
  david.position.copy(mt.market).addScaledVector(mt.marketForward,dist);
  david.position.y+=pt;
  assert(!nearMarket());
}
david.position.copy(start);david.position.y+=97;
assert(!nearMarket());
console.log("Narrow seam, trapped fall, market camera and entrance passed");
`);

// Build real city batches and exercise the fixed-size effects under both quality profiles.
for(const seed of [9,42])run(`
mt.player=new t.Group();
mt.player.position.set(0,230,-2000);
mt.sheep=Array.from({length:20},(_,j)=>{
 const a=new t.Group();a.position.set(50*j,200,-1980);return a;
});
const g=new t.PlaneGeometry(8000,8000,220,220).rotateX(-Math.PI/2);
g.setAttribute("color",new t.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(0.8),3));
const blank=()=>new t.DataTexture(new Uint8Array([128,128,255,255]),1,1);
mt.terrain=new t.Mesh(g,new t.MeshStandardMaterial({map:blank(),normalMap:blank(),vertexColors:true}));
i.add(mt.terrain);
const q=[];
(()=>{ ${part("const { x: e, z: o, r: n } = ft,","\n              })();")} 0; })();
const cam=new t.PerspectiveCamera(58,16/9,0.1,9000);
cam.position.set(0,440,-2900);cam.lookAt(0,0,-1700);
for(const torch of mt.cityTorches){torch.visible=!torch.userData.disabledByRoadValidation && torch.getWorldPosition(new t.Vector3()).distanceTo(mt.player.position)<(IS_MOBILE_DEVICE?1450:1800);torch.userData.flame.material.opacity=1;}
const hand=mt.staffNightLight=new t.Group();
hand.userData.glow=new t.PointLight(0xffb667,490,510,1.15);
hand.add(hand.userData.glow);
mt.player.add(hand);
const runFx=installAtmosphere(i,mt,southernJerusalemUpgrade,IS_MOBILE_DEVICE,te,samplePlayerSurface,pt,z);
for(const tier of (IS_MOBILE_DEVICE?[0,2]:[0])) {
 const start=performance.now();
 for(let step=0;step<600;step++) runFx(10+tier*100+step/(IS_MOBILE_DEVICE?30:60),cam,1,tier);
 const meshes=i.children.filter(node=>node.isInstancedMesh);
 console.log("mobile",IS_MOBILE_DEVICE,"tier",tier,"600 updates ms",performance.now()-start, meshes.map(m=>m.name+"="+m.count));
 for(const m of meshes) {
    assert(m.count<=m.instanceMatrix.count);
    assert(m.instanceMatrix.array.every(Number.isFinite));
 }
 assert(i.getObjectByName("Contact shade").count<=(tier?5:IS_MOBILE_DEVICE?14:32));
 assert(i.getObjectByName("Fire").count>=4);
 const mist=i.getObjectByName("Altar smoke");
 assert(mist.visible && mist.material.uniforms.darkness.value===1);
 assert.equal(mist.material.uniforms.detail.value,tier?0:IS_MOBILE_DEVICE?1:2);
 assert(i.getObjectByName("Fire").count>=(tier?6:IS_MOBILE_DEVICE?9:15));
 const shade=i.getObjectByName("Contact shade");
 assert(shade.instanceColor.getX(0)>shade.instanceColor.getX(shade.count-1) || tier===2);


 assert(performanceState.cityStaticBatches.length<=(IS_MOBILE_DEVICE?90:180));
}
// The staff moves every display frame even with throttled city lighting.
runFx(389,cam,1,2);
mt.kickDust(3000,25,3300);
runFx(389.02,cam,1,2);
assert.equal(i.getObjectByName("Running dust").count,1);
runFx(390,cam,1,2);
assert.equal(i.getObjectByName("Running dust").count,0);
const glow=i.getObjectByName("Torch glow");
const previousX=glow.instanceMatrix.array[12],count=glow.count;
hand.position.x+=18;
runFx(390.01,cam,1,2);
assert.equal(glow.instanceMatrix.array[12],previousX+18);
assert.equal(glow.count,count);
hand.visible=false;
mt.player.position.copy(mt.gihon.position);
runFx(400,cam,0,0);
for(const group of [mt.gihon,mt.siloam]){
  const mesh=group.children.find(a=>a.material?.customProgramCacheKey()==="living-water");
  assert(mesh && mesh.visible);
  const shader={vertexShader:"",fragmentShader:"",uniforms:{}};
  mesh.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.waterState.value.x,400);
  assert.equal(shader.uniforms.waveSlopes.value.image.width,128);
}
assert(mt.wallStone.normalMap && mt.wallStone.normalMap.image.width===256);
// Compare actual rendered geometry against the movement planes, including
// the distant silhouettes. A visual-only change must not move a landing.
const carved=mt.jerusalem.children.filter(o=>o.material?.customProgramCacheKey?.()==="course-relief");
const homes=southernJerusalemUpgrade.proceduralGroup.children.filter(o=>o.userData.lod);
assert(carved.length&&homes.length&&carved.every(o=>o.material.isMeshStandardMaterial));
const packed=carved[0].material.normalMap;
assert(packed.generateMipmaps&&packed.image.width===(IS_MOBILE_DEVICE?512:1024));
assert.equal(packed,homes[0].material.normalMap);
for(const mesh of [...carved,...homes]){
  for(const a of Object.values(mesh.geometry.attributes))assert(a.array.every(Number.isFinite));
}
i.updateMatrixWorld(true);
const down=new t.Raycaster(new t.Vector3(),new t.Vector3(0,-1,0),0,13);
for(const mode of ["fine","coarse"]){
  for(const mesh of homes)mesh.geometry=mesh.userData.lod[mode];
  for(const h of southernJerusalemUpgrade.houses){
    const top=h.ground+h.height+10;
    for(const side of [-1,0,1]){
      down.ray.origin.set(h.x+side*h.width*.29*Math.cos(h.rotation),top+5,h.z-side*h.width*.29*Math.sin(h.rotation));
      assert(down.intersectObjects(homes,false).some(hit=>Math.abs(hit.point.y-top)<.004),"roof "+h.x+" "+mode);
    }
  }
}
for(const step of z.filter(c=>c.type==="civic-step")){
  for(const k of [-.37,0,.37]){
    down.ray.origin.set(step.x+k*step.w,step.yMax+5,step.z);
    assert(down.intersectObjects(carved,false).some(hit=>Math.abs(hit.point.y-step.yMax)<.01),"step "+step.z);
  }
}
for(const wall of z.filter(c=>c.type==="wall"&&c.d===96)){
  const base=te(wall.x,wall.z);
  const dir=new t.Vector3(Math.sin(wall.rotation),0,Math.cos(wall.rotation));
  for(const sign of [-1,1]){
    const origin=new t.Vector3(wall.x,base+110,wall.z).addScaledVector(dir,sign*90);
    const probe=new t.Raycaster(origin,dir.clone().multiplyScalar(-sign),0,58);
    const face=probe.intersectObjects(carved,false);
    assert(face.length && face.some(h=>Math.abs(90-h.distance-48)<4),"stone wall "+wall.x);
  }
}
console.log("Masonry, wall faces, roof LOD and civic tread heights passed",IS_MOBILE_DEVICE);
mt.player.position.copy(mt.market);
runFx(402,cam,0,0);
assert(i.getObjectByName("South gate goods").visible);
assert(i.getObjectByName("Clay jars").count>0);
assert(i.getObjectByName("Striped awnings").count>0);
mt.player.position.set(-3700,10,3700);runFx(404,cam,0,2);
for(const name of ["Clay jars","Striped awnings","South gate goods"])
  assert(!i.getObjectByName(name).visible);
const mist=i.getObjectByName("Altar smoke");
const {clock,detail,darkness}=mist.material.uniforms;
cam.far=5400;cam.updateProjectionMatrix();
let tick=410;
for(const night of [0,1]) for(const x of [-4000,4000]) for(const z of [-4000,4000]) {
  cam.position.set(x,100,z);
  const target=mt.altarFire.clone();target.y+=1300;
  cam.lookAt(target);
  runFx(tick++,cam,night,2);
  assert(mist.visible && detail.value===0 && darkness.value===night);
  const time=clock.value;
  cam.rotateY(Math.PI);
  runFx(tick++,cam,night,2);
  assert(!mist.visible && clock.value===time);
}
console.log("Plume at all map corners by day/night, off-camera cull and held torch passed");

`,seed);
run(`
const q=[];
(()=>{ ${part("const { x: e, z: o, r: n } = ft,","\n              })();")} 0; })();
const ctx=new Proxy({},{get:()=>()=>{}});
const original=globalThis.document;
try {
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 geo.addMarkers(i,Ot,null,{map:new t.Texture(),normalMap:new t.Texture()});
} finally {globalThis.document=original;}
createSheepPen();
function createSheepPen() {
  mt.sheepShop=new t.Group();
  mt.sheepShop.position.copy(mt.penSite);
}
const player=mt.player=new t.Group();
function walk(x,z) {
 const p=player.position;
 const n=Math.max(1,Math.ceil(Math.hypot(x-p.x,z-p.z)/4));
 for(let j=n;j>0;j--) {
   movePlayerWithSweptCollision(player,{x:(x-p.x)/j,z:(z-p.z)/j});
   updatePlayerHeight(player,1/60,false);
   assert(Math.abs(p.y-pt-te(p.x,p.z))<.01,"grade "+JSON.stringify(p));
 }
 assert(Math.hypot(x-p.x,z-p.z)<.01,"blocked "+JSON.stringify({x,z,p}));
}
function from(x,z) {
 player.position.set(x,te(x,z)+pt,z);
 player.userData={grounded:true};
 assert(!jt(player.position,17));
}
for(const side of [-1,1]){
 from(0,side*2850);
 for(let z=2860;z<=3700;z+=10) walk(geo.road(z*side),z*side);
 for(let z=3690;z>=2850;z-=10) walk(geo.road(z*side),z*side);
}
from(0,3200);
walk(-690,3200);walk(-690,2910);walk(-690,3200);
walk(-1000,3100);walk(-2000,2500);walk(-2250,450);walk(-3280,450);
walk(-2240,450);walk(-1320,450);walk(-1320,1870);
from(850,-120);walk(1500,-120);walk(1500,760);walk(1380,760);walk(1380,610);walk(1220,610);walk(1220,760);walk(1220,610);
walk(1500,610);walk(2590,0);walk(2670,-800);
walk(4700,-800);
for(let x=4800;x<16400;x+=100)walk(x,rift.wadi(x));
walk(15800,-1600);walk(geo.banks(-1600).left+130,-1600);
walk(15300,-1600);walk(15300,4750);walk(geo.banks(4750).left+154,4750);
walk(15100,4750);walk(15100,10550);walk(18800,10550);
walk(15100,10550);walk(15100,0);walk(2670,-800);
console.log("Round trip through the dry wadi, river, salt shore and southern tip passed");
for(const [x,z,key] of [[-3280,450,"히놈 골짜기"],[-1320,450,"티로포이온 골짜기"],
 [1400,-120,"키드론 골짜기"],[-2250,450,"서쪽 언덕"],[2670,-800,"올리브산"]]) {
 assert(!insideCityPerimeter(x,z));assert.equal(geo.district(x,z),key);
}
for(const w of [geo.spring,geo.pool]) {
 assert(!insideCityPerimeter(w.x,w.z));
 const edge={x:w.x+w.r-5,z:w.z};
 assert(!isSheepBlockedAt(edge,38),JSON.stringify(edge));
 assert(q.some(v=>Math.hypot(v.x-edge.x,v.z-edge.z)<v.r));
}
for(const x of [-580,720]) for (const z of [-2570,-1530]) {
 assert(insideCityPerimeter(x,z));
 assert(jt({x,z,y:te(x,z)+pt},17));
}
for(const h of southernJerusalemUpgrade.houses) {
 const f=geo.footing(h,te);
 assert(h.ground>=f.high && h.ground+2-h.foundation<=f.low);
}
console.log("Walks to waystones, valleys, springs, both outer summits and all house footings passed");
`);

// Check the drawn triangles, not only the authored height function.
run(`
const panorama=geo.buildVista();
const surface=new t.PlaneGeometry(2*geo.HALF,2*geo.HALF,geo.CELLS,geo.CELLS).rotateX(-Math.PI/2);
const pos=surface.attributes.position;
for(let j=0;j<pos.count;j++) pos.setY(j,geo.ground(pos.getX(j),pos.getZ(j)));
const land=new t.Mesh(surface,new t.MeshBasicMaterial());
const root=new t.Group();
root.add(land);geo.tileGround(land);
assert.equal(root.children.length,16);
systems.buildCaves(i,Ot);
for(const c of geo.caves){
  const mouth=new t.Vector3(c.mouth-20,c.y+48,c.z);
  const probe=new t.Raycaster(mouth,new t.Vector3(1,0,0),0,c.depth+50);
  assert.equal(probe.intersectObjects(root.children).length,0);
  const shell=i.children.find(o=>o.name==="Silwan cave "+(geo.caves.indexOf(c)+1));
  const farWall=probe.intersectObject(shell);
  assert(farWall.length && farWall[0].distance>=c.depth);
  probe.set(new t.Vector3(c.x,c.y+35,c.z),new t.Vector3(0,1,0));
  const ceiling=probe.intersectObject(shell)[0];
  assert(ceiling && ceiling.point.y>c.y+100 && ceiling.point.y<geo.ground(c.x,c.z));
  assert.equal(samplePlayerSurface(c.x,c.z,pt+c.y),c.y);
  assert.equal(samplePlayerSurface(c.x,c.z,pt+geo.ground(c.x,c.z)),geo.ground(c.x,c.z));
}
console.log("Open mouths, interior vaults and continuous overlying terrain passed");
assert.equal(root.children.reduce((n,c)=>n+c.geometry.index.count,0),surface.index.count-geo.caves.length*6*6);
const ray=new t.Raycaster(),dir=new t.Vector3(),v=new t.Vector3();
for(let j=0;j<500;j++){
  const x=3600*Math.cos(j*72.82),z=3600*Math.sin(j*78.32);
  ray.set(v.set(x,2000,z),dir.set(0,-1,0));
  assert(Math.abs(ray.intersectObjects(root.children)[0].point.y-geo.ground(x,z))<.002);
}
for(const w of [-2200,0,4500,5300]) {
  const {left,right,level}=geo.banks(w);
  const target=new t.Vector3((left+right)/2,level,w);
  // The former panorama was visible above the city wall. The new
  // basin lies far below the crest, so check the last approach ridge and
  // the real playable triangles instead of looking through Mount Olives.
  const seen=[];
  for(let x=left-1500;x<left-225;x+=100){
    const y=geo.ground(x,w)+68;
    let open=true;
    for(let u=x;u<target.x;u+=8){
      const line=y+(level-y)*(u-x)/(target.x-x);
      if(geo.ground(u,w)>line){open=false;break;}
    }
    if(open)seen.push(x);
  }
  assert(seen.length>0,"Water obscured at z="+w);
}
console.log("Rendered height at 500 locations, Jordan and Dead Sea sightlines passed");
`);

import {runInNewContext} from "node:vm";
const translations=readFileSync(new URL("../i18n.js",import.meta.url),"utf8");
for(const [lang,expected] of [["ko",["쇼므론","키네레트","베이트 렉헴"]],
    ["he",["שומרון","כנרת","בית לחם"]],["en",["Samaria","Kinneret","Bethlehem"]]]) {
  const window={};
  runInNewContext(translations,{window,document:{addEventListener(){}},location:{search:"?lang="+lang},
    URLSearchParams,localStorage:{getItem:()=>null,setItem(){}}});
  const labels=geo.markers.flatMap(m=>m.lines.map(window.ShepherdI18n.tr));
  assert.deepEqual(labels,expected);
  for(const c of geo.caves) assert.equal(geo.district(c.x,c.z),"실완 동굴");
  for(const key of ["네 발에서 네 신을 벗어라. 네가 서 있는 곳은 거룩한 땅이기 때문이다.","슈모트(출애굽기) 3장 5절","어딜 감히 들어가려 하느냐!","다비드 왕가의 궁전","실완 동굴","기혼 샘","쉴로악흐","성전산","다비드의 도시",
    "티로포이온 골짜기","히놈 골짜기","키드론 골짜기","서쪽 언덕","올리브산",
    "예루샬라임 주변 광야","장비와 물품 왼쪽 전환","장비와 물품 오른쪽 전환"]){
    const label=window.ShepherdI18n.tr(key);
    assert(label && (lang==="ko"?label===key:!/[가-힣]/.test(label)),lang+" missing "+key);
  }
}
console.log("North and south sign translations passed in ko, he, en");

run(`
const actor=mt.player=new t.Group();
for(const {side,course} of mt.gateFlights){
const corner=course.at(-2),top=course.at(-1),ahead=corner.clone().sub(course.at(-3)).normalize();
const inside=top.clone().setY(0).sub(corner).normalize();
const cases=[];let attempts=0;
for(const lateral of [-18,-12,0,12,18,25]){
 for(const turn of [-60,-40,-20,0,20,35,45,55]){
  const p=actor.position.copy(course.at(-7)).addScaledVector(inside,lateral);
  p.y=samplePlayerSurface(p.x,p.z,top.y+pt+1)+pt;
  if(jt(p,17)||p.y<top.y-50)continue;
  actor.userData={grounded:true};
  attempts++;let bad=false;
  for(let j=0;j<35;j++){
   const forward=p.clone().sub(corner).dot(ahead);
   const v=forward<turn?ahead:inside;
   if(p.clone().sub(corner).dot(inside)>=74)break;
   movePlayerWithSweptCollision(actor,{x:v.x*7,z:v.z*7});
   updatePlayerHeight(actor,.04,false);
   if(!actor.userData.grounded||jt(p,17))bad=true;
  }
  for(let k=0;k<60;k++){
   const v=top.clone().sub(p).setY(0);
   if(v.length()<3)break;
   v.normalize().multiplyScalar(5);
   movePlayerWithSweptCollision(actor,v);
   updatePlayerHeight(actor,.032,false);
   if(!actor.userData.grounded||jt(p,17))bad=true;
  }
  if(Math.hypot(p.x-top.x,p.z-top.z)>10)bad=true;
  if(bad)cases.push([lateral,turn,Math.round(p.y-top.y-pt)]);
 }
}
assert(attempts>10);
assert.deepEqual(cases,[],side+" gate turn");
console.log(side,attempts,"early and late turns passed");
}
`)

run(`
const actor=mt.player=new t.Group();
// The stations at z=-60 and -65 are now under the hall stair. The square
// in front remains open, and each tread is both a floor and a solid side.
for(const [x,w] of [[161,-60],[-153,-65]]){
  assert(jt({x,z:w,y:te(x,w)+pt},17));
  assert(protectedQuarter(x,w) && !isBanditStreetPointClear(x,w));
}
for(const [kind,x,edge,run] of [["government",40,-155,125],["palace",-45,-827.5,81]]){
  const top=z.find(q=>q.type===kind).yMax;
  for(const fps of [24,30,60,120]){
    const p=actor.position;
    actor.userData={grounded:true};
    p.set(x,te(x,edge+run+8)+pt,edge+run+8);
    for(const dir of [-1,1]){
      const end=dir<0?edge-9:edge+run+8;
      for(let j=0;j<fps*3 && Math.abs(end-p.z)>.01;j++){
        movePlayerWithSweptCollision(actor,{x:0,z:dir*Math.min(155/fps,Math.abs(end-p.z))});
        updatePlayerHeight(actor,1/fps,false);
        assert(!jt(p,playerRadius),kind+" inside stair");
      }
      assert(Math.abs(p.z-end)<.01,kind+" blocked on tread");
      assert(Math.abs(p.y-pt-(dir<0?top:te(x,end)))<.01,kind+" floor");
    }
  }
}
for(let x=-190;x<=100;x+=5){
  assert(!jt({x,z:-705,y:te(x,-705)+pt},playerRadius));
}
console.log("Civic stairs walked in both directions, passage clear");
for(const [x,w] of [[161,12],[-153,12],[-220,-15]]) {
  const h=te(x,w);
  assert(!jt({x,z:w,y:h+pt},17));
  assert(!npcPositionBlocked(x,w,h,38,[4,30,58]));
  assert(protectedQuarter(x,w) && !isBanditStreetPointClear(x,w));
}
assert(!protectedQuarter(0,1000));
for(const w of [-110,-900,-1820]){
  assert(protectedQuarter(0,w) && !isBanditStreetPointClear(0,w));
}
for(const [x,w,rise,block] of [[0,60,120,false],[0,250,170,false],[0,500,110,true]]){
  const y=te(x,w);
  assert(insideCityPerimeter(x,w) && !jt({x,z:w,y:y+pt},17));
  Ot(x,w+62,96,82,0,"building",-Infinity,y+rise);
  if(block)Ot(x,w,56,38,0,"stairs",y+143,y+158);
  for(const fps of [24,30,60,120]){
    actor.position.set(x,y+pt,w);actor.userData={grounded:true};
    let climbed=false;
    for(let k=0;k<fps*4;k++){
      if(k<fps*.5)movePlayerWithSweptCollision(actor,{x:0,z:145/fps});
      updatePlayerHeight(actor,1/fps,k===0);
      if(actor.userData.climb)climbed=true;
    }
    assert.equal(climbed,!block);
    assert(actor.userData.grounded);
    if(climbed)assert(Math.abs(actor.position.y-y-pt-rise)<.01);
    if(!block){
      // A short jump from an equal-height roof has already fallen below
      // its destination. Releasing movement or just walking off is not a jump.
      actor.position.set(x,y+pt+rise-17,w);
      actor.userData={grounded:false,verticalVelocity:-257};
      assert(!catchLedge(actor,0,1));
      actor.userData.takeoff=y+rise;
      assert(catchLedge(actor,0,1));
      for(let j=0;j<fps*2;j++)updatePlayerHeight(actor,1/fps,false);
      assert(actor.userData.grounded&&!jt(actor.position,playerRadius));
      assert(Math.abs(actor.position.y-y-pt-rise)<.01);
    }
  }
}
`)

// Check saves at the old lower ledges and actual roofs in the southern district.
run(`
const actor=mt.player=new t.Group();
for(const {side,course} of mt.gateFlights){
  const turn=course.at(-2),top=course.at(-1);
  const c=z.find(c=>["wall","lintel","rampart"].includes(c.type)&&Math.hypot(c.x-turn.x,c.z-turn.z)<115 && c.yMax>te(c.x,c.z)+60 && c.yMax<top.y-25);
  assert(c);
  Jt(c.x,c.z,c.yMax);
  assert(Math.abs(actor.position.y-pt-top.y-1)<.001 && !jt(actor.position,17),side);
}
let tested=0;
for(const c of z){
 if(c.type!=="building"||c.z<450||c.z>2100)continue;
 for(const sign of [-1,1]){
   const nx=Math.sin(c.rotation)*sign,nz=Math.cos(c.rotation)*sign;
   const x=c.x-nx*(c.d/2+20),w=c.z-nz*(c.d/2+20),y=te(x,w);
   if(!insideCityPerimeter(x,w)||jt({x,z:w,y:y+pt},17))continue;
   actor.position.set(x,y+pt,w);actor.userData={grounded:true};
   let climb=false;
   for(let k=0;k<360;k++){
     if(k<30)movePlayerWithSweptCollision(actor,{x:nx*145/60,z:nz*145/60});
     updatePlayerHeight(actor,1/60,k===0);
     if(actor.userData.climb)climb=true;
   }
   if(climb&&actor.userData.grounded&&Math.abs(actor.position.y-pt-c.yMax)<.01)tested++;
 }
}
assert(tested>0);
let walls=0;
for(const c of z){
 if(c.type!=="wall"||c.d!==96)continue;
 for(const sign of [-1,1]){
   const nx=Math.sin(c.rotation)*sign,nz=Math.cos(c.rotation)*sign;
   const x=c.x-nx*(c.d/2+20),w=c.z-nz*(c.d/2+20),y=te(x,w);
   if(insideCityPerimeter(x,w)||jt({x,z:w,y:y+pt},17))continue;
   actor.position.set(x,y+pt,w);actor.userData={grounded:true};
   let climb=false;
   for(let k=0;k<540;k++){
     if(k<30)movePlayerWithSweptCollision(actor,{x:nx*145/60,z:nz*145/60});
     updatePlayerHeight(actor,1/60,k===0);
     if(actor.userData.climb)climb=true;
   }
   if(climb&&actor.userData.grounded&&actor.position.y>=c.yMax+pt-.01&&!jt(actor.position,13)){
     if(walls<2)console.log('outer wall',x,w,nx,nz,c.yMax-y);
     walls++;
   }
 }
}
console.log('Exterior wall ascents',walls);
assert(walls>0);
console.log("Recovered gate saves. Real roof approaches climbed:",tested);
`)
run(`
const actor=mt.player=new t.Group();
assert.equal(pt*2,town.human.david);
assert.equal(cityCitizenProfiles.boy2.height,56);
assert.equal(cityCitizenProfiles.girl1.height,cityCitizenProfiles.girl2.height);
const {nodes}=buildCitySheepRoadGraph(),seen=new Set([0]);
for(const j of seen)for(const edge of nodes[j].edges)seen.add(edge.to);
assert.equal(seen.size,nodes.length);
for(const [id,[a,b,width]] of Xt.entries()){
  assert(width>=44 && width<=160);
  for(const [start,end] of [[a,b],[b,a]]){
    const [x,w]=start,dx=end[0]-x,dz=end[1]-w;
    const count=Math.ceil(Math.hypot(dx,dz)/4);
    actor.position.set(x,te(x,w)+pt,w);
    actor.userData={grounded:true};
    for(let j=1;j<=count;j++){
      movePlayerWithSweptCollision(actor,{x:dx/count,z:dz/count});
      updatePlayerHeight(actor,1/60,false);
      const p=actor.position;
      assert(Math.hypot(p.x-x-j*dx/count,p.z-w-j*dz/count)<.001 && !jt(p,playerRadius),
        JSON.stringify({id,j,p}));
      assert(town.streetWear(p.x,p.z)>.99);
    }
  }
}
const houses=southernJerusalemUpgrade.houses;
assert.equal(houses.length,36);
for(const h of houses){
  const x=h.doorX+Math.sin(h.doorDirection)*23,w=h.doorZ+Math.cos(h.doorDirection)*23;
  assert(!jt({x,z:w,y:te(x,w)+pt},playerRadius));
  Jt(h.x,h.z,te(h.x,h.z));
  assert(!jt(actor.position,playerRadius) && insideCityPerimeter(actor.position.x,actor.position.z));
  const roof=h.ground+h.height+10;
  Jt(h.x,h.z,roof);
  assert(Math.abs(actor.position.y-pt-roof)<.001);
}
const bridge=z.find(c=>c.type==="bridge");
assert(citizenGroundClear(355,1485));
assert(citizenSegmentClear({x:355,z:1360},{x:355,z:1559}));
Jt(355,1485,te(355,1485));
assert(Math.abs(actor.position.y-pt-te(355,1485))<.001);
Jt(355,1485,bridge.yMax);
assert(Math.abs(actor.position.y-pt-bridge.yMax)<.001);
console.log("Connected road sections walked both ways, house saves, entrances and overpass passed",Xt.length,houses.length);
`);

run(`
const hero=mt.player=new t.Group(), bridge=z.find(c=>c.type==="bridge");
const upper=southernJerusalemUpgrade.houses.find(h=>h.x===486);
for(const fps of [24,30,60,120]){
  Jt(350,1485,bridge.yMax);
  for(let k=0;k<fps*2;k++){
    if(k<fps*.5)movePlayerWithSweptCollision(hero,{x:240/fps,z:0});
    updatePlayerHeight(hero,1/fps,k===0);
  }
  const p=hero.position;
  assert(hero.userData.grounded && p.x>450 && Math.abs(p.y-pt-upper.ground-upper.height-10)<.001);
  Jt(p.x,p.z,p.y-pt);
  assert(!jt(p,playerRadius) && p.x>450);
}
${part("function projectileTouchesActor", "function Pe(")}
for (const type of ["bandit","wolf","lion","fox"]){
 const actor={position:new t.Vector3(),userData:{type}};
 const y=type==="bandit"?35:town.shoulders[type]*.7;
 assert(projectileTouchesActor({x:-36,y,z:0},{x:36,y,z:0},actor));
 assert(!projectileTouchesActor({x:-36,y,z:45},{x:36,y,z:45},actor));
}
console.log("Bridge-to-roof jumps and scaled impact volumes passed");
`);

run(`
const {createGuide}=systems;
const hero=mt.player=new t.Group();
const wood=southernJerusalemUpgrade.proceduralGroup.getObjectByName("Doors and courtyard furniture");
const mat=new t.Matrix4(),marks=[];
for(let k=0;k<wood.count;k++){
  wood.getMatrixAt(k,mat);
  const e=mat.elements;
  if(Math.abs(Math.hypot(e[4],e[5],e[6])-6.6)<.01)marks.push([...e]);
}
const homes=southernJerusalemUpgrade.houses;
assert.equal(marks.length,homes.length);
for(const [j,h] of homes.entries()){
  const m=marks[j],c=Math.cos(h.doorDirection),s=Math.sin(h.doorDirection);
  const u=(m[12]-h.doorX)*c-(m[14]-h.doorZ)*s;
  const height=["market","craft"].includes(h.district)?80:76;
  assert(u>18 && m[13]-h.sill>=height*2/3);
  assert(m[4]*s+m[6]*c<0 && m[5]>6);
}
const stall=mt.sheepShop=new t.Group();
stall.position.copy(mt.penSite);
stall.rotation.y=Math.PI;
systems.dressPen(stall);
stall.updateMatrixWorld(true);
const ray=new t.Raycaster(new t.Vector3(stall.position.x,stall.position.y+30,stall.position.z+165),
  new t.Vector3(0,0,-1),0,160);
assert(!ray.intersectObject(stall,true).length);
const tower=z.find(c=>c.type==="wall" && c.z===3000 && c.x>0 && c.d===148);
assert.equal(tower.z+tower.d/2,stall.position.z-62);
const {x,z:w}=stall.position;
for(const side of [-60,0,60]){
  hero.position.set(x+side,te(x+side,w+190)+pt,w+190);
  assert(!nearSheepPen());
  hero.userData={grounded:true};
  for(let j=0;j<35;j++){
    movePlayerWithSweptCollision(hero,{x:0,z:-4});
    updatePlayerHeight(hero,1/60,false);
    assert(Math.abs(hero.position.z-w-190+(j+1)*4)<.001);
  }
  assert(nearSheepPen());
}
for(const [dx,dz] of [[0,-100],[120,80],[-120,80],[0,180]]){
  hero.position.set(x+dx,te(x+dx,w+dz)+pt,w+dz);
  assert(!nearSheepPen());
}
// Solid, impassable rock between the hunter and its target.
Ot(-2512,-2050,100,380,0,"rock",-Infinity,Infinity);
mt.huntGuide=createGuide(predatorBlocked);
mt.huntGuide.build();
const target=hero.position,enemy=new t.Group();
enemy.userData={speed:78};
function put(p,x,w){p.set(x,te(x,w)+pt,w);}
put(target,-2290,-2050);put(enemy.position,-2760,-2050);
assert(!mt.huntGuide.clear(enemy.position,target,18));
let action,detour=0;
for(let j=0;j<720;j++){
  action=pursueWildAnimal(enemy,hero,1/30,j*1000/30);
  const p=enemy.position;
  assert(!mt.huntGuide.closed(p.x,p.z,16));
  detour=Math.max(detour,Math.abs(p.z+2050));
  if(action==="attack")break;
}
assert.equal(action,"attack");
assert(detour>190);
for(const w of [1500,4830,8200,9900]){
  const bank=geo.banks(w).left;
  for(const x of [bank-750,bank-70,bank+60]){
    put(target,x,w);
    assert.equal(wildSpawn(target,0),null);
  }
}
let spawns=0;
for(const [x,w] of [[3700,3700],[3700,-3700],[-3700,3700],[-3700,-3700],
  [0,3300],[-1080,120],[2000,200],[-2300,-300]]){
  put(target,x,w);
  for(let j=0;j<12;j++){
    const spawn=wildSpawn(target,j%3);
    if(!spawn)continue;
    spawns++;
    const {p,path}=spawn;
    assert(!rift.outside(p.x,p.z,32)&&!rift.saline(p.x,p.z));
    assert(!insideCityPerimeter(p.x,p.z) && !mt.huntGuide.closed(p.x,p.z,31));
    let from=p;
    for(const to of path){
      assert(mt.huntGuide.clear(from,to,17));
      from=to;
    }
    assert.equal(from.x,x);assert.equal(from.z,w);
  }
}
assert(spawns>=72,spawns);
put(target,0,0);assert.equal(wildSpawn(target,0),null);
put(enemy.position,-2512,-2050);
for(let j=0;j<65;j++)action=pursueWildAnimal(enemy,hero,1/30,30000+j*34);
assert.equal(action,"retire");
console.log("South gate open approaches, detour, retirement and verified wild spawns",spawns);
`);
run(`
${part("function frameDue(", "function Qe(")}
for(const hz of [60,90,120,144])for(const fps of [20,30]){
  const clock={};let frames=0;
  for(let j=0;j<hz*10;j++)if(frameDue(clock,j*1000/hz,1000/fps))frames++;
  assert.equal(frames,10*fps);
}
console.log("Mobile frame pacing passed at 60/90/120/144 Hz");
`);

run(`
${part("function clearCampShapes()", "function updateCampStoneGrounding()")}
const {createGuide}=systems;
const updateRiggedAnimalAnimation=()=>{},eo=()=>{};
mt.guide=createGuide(isSheepBlockedAt);
mt.goalSite=new t.Group();
mt.goalSite.userData.groundAnchors=[];
mt.campStonePlacements=[];
for(let j=0;j<18;j++){
  const a=j*Math.PI/9;
  if(j!==9)mt.campStonePlacements.push({x:326*Math.sin(a),z:240*Math.cos(a),rotation:a});
}
mt.goalSite.userData.campProps=[[205,35,260,224,130],[-236,78,63,32,21],[-204,-76,63,35,21]].map(([x,w,W,D,H],j)=>{
  const obj=new t.Group();
  obj.userData={campLocalX:x,campLocalZ:w,campYaw:j?Math.PI/2:Math.atan2(-x,-w),footprint:new t.Vector3(W,H,D)};
  mt.goalSite.add(obj);
  return obj;
});
const hero=mt.player=new t.Group();
mt.sheep=Array.from({length:30},(_,j)=>{
  const s=new t.Group();
  s.userData={phase:j*.73,runPhase:0,legs:[],target:new t.Vector3(),lastPos:new t.Vector3()};
  return s;
});
for(const [x,w,yaw] of [[-1700,-1300,1.31],[2100,1900,-1.34],[-2800,-2580,.46]]){
  Z.x=x;Z.z=w;
  const y=te(x,w);
  hero.position.set(x,y+pt,w);
  mt.goalSite.position.set(x,y,w);
  mt.goalSite.rotation.y=yaw;
  groundFurniture();mt.guide.build();
  assert.equal(z.filter(q=>q.type==="camp").length,24);
  for(const prop of mt.goalSite.userData.campProps){
    const q=prop.getWorldPosition(new t.Vector3());q.y=te(q.x,q.z)+pt;
    nightWatch.active=true;
    assert(canPlayerMoveTo(hero.position,q));
    const isTent=prop===mt.goalSite.userData.campProps[0];
    const edge=prop.localToWorld(new t.Vector3(0,0,isTent?-70:prop.userData.footprint.z/2));
    edge.y=te(edge.x,edge.z)+pt;
    assert(!canPlayerMoveTo(hero.position,edge));
    if(!isTent)assert(samplePlayerSurface(q.x,q.z,q.y+55)<q.y-pt+6);
    nightWatch.active=false;
  }
  mt.sheep.forEach((s,j)=>{
    const angle=j*Math.PI/15,p=campPoint(417*Math.cos(angle),417*Math.sin(angle));
    s.position.set(p.x,te(p.x,p.z)+1,p.z);
  });
  ut.thirst=18;
  campTick(.05);
  assert.equal(rest.elapsed,0);
  for(let j=0;j<460&&rest.elapsed<10;j++){
    mt.sheep.forEach((s,k)=>{
      const before=s.position.clone();
      campWalk(s,k,.05);
      assert(Math.hypot(before.x-s.position.x,before.z-s.position.z)<6);
    });
    campTick(.05);
  }
  assert.equal(ut.thirst,100);
  assert(rest.elapsed>=10 && rest.assigned.size===30);
  for(const s of mt.sheep)assert(Math.hypot(s.position.x-x,s.position.z-w)<290);
  const roles=new Set([...rest.assigned.values()].map(a=>a.site.kind));
  assert(roles.has("hay")&&roles.has("water")&&roles.has("wander"));
}
console.log("Camp occupancy, night collisions, water, feeding and roaming passed");
`);

// Check actual motion and collisions at four frame rates, including approach to the doors.
run(`
const hero=mt.player=new t.Group(),houses=southernJerusalemUpgrade.houses
const routes=[];
for(const [j,a] of houses.entries())for(const [k,b] of houses.entries()){
 const len=Math.hypot(b.x-a.x,b.z-a.z)
 if(j===k||len>375)continue;
 const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
 const r=h=>Math.min(h.width/Math.abs(dx*Math.cos(h.rotation)-dz*Math.sin(h.rotation)),h.depth/Math.abs(dz*Math.cos(h.rotation)+dx*Math.sin(h.rotation)))*.5
 const ya=a.ground+a.height+10,yb=b.ground+b.height+10
 let works=false
 for(const off of [24,10,36,48]){
  const d=r(a)-off
  const start={x:a.x+dx*d,y:ya+pt,z:a.z+dz*d}
  if(jt(start,playerRadius))continue
  for(const fps of [30,60,24,120]){
   hero.position.copy(start);hero.userData={grounded:true}
   for(let i=0;i<fps*2;i++){
    if(i<Math.floor((len-d)/240*fps))movePlayerWithSweptCollision(hero,{x:dx*240/fps,z:dz*240/fps});
    updatePlayerHeight(hero,1/fps,i===0)
   }
   const p=hero.position
   works=Math.abs(p.y-pt-yb)<.15&&Math.hypot(p.x-b.x,p.z-b.z)<r(b)&&hero.userData.grounded&&!jt(p,playerRadius);
   if(!works)break
  }
  if(works)break;
 }
 if(works)routes.push([j,k])
}
for(const path of town.roofWays)for(let k=1;k<path.length;k++){
  for(const [a,b] of [[path[k-1],path[k]],[path[k],path[k-1]]])
    assert(routes.some(([u,v])=>a===u&&b===v),"marked crossing "+a+" to "+b);
}
assert.equal(new Set(routes.flat()).size,houses.length);
const civic=z.filter(c=>c.type==="palace"||c.type==="government");
const [hall,palace]=civic;
assert(palace.w*palace.d>hall.w*hall.d*1.4);
for(const site of civic){
  for(const side of [-63,0,63]){
    for(let u=0;u<site.d/2-20;u+=3){
      const p={x:site.x+side,z:site.z+site.d/2-u,y:site.yMax+pt};
      assert(!jt(p,playerRadius),site.type+" entrance");
    }
  }
}
console.log("Clear approaches to civic doors. Directional running jumps",routes.length);
`);


// Spawn at street height. Check every gate, then make David leave by the
// same flight and ensure pursuit can return to the street without snapping.
run(`
const {raider}=systems;
${part("function moveBanditAlongStreets", "function wallBandit()")}
const nav=banditNav(),grid=getCitizenGrid(),ring=mt.rampartRoute;
for(const {side,course} of mt.gateFlights){
  const foot=course[0],start=citizenGridStart(grid,foot);
  const origin=grid.points.find(p=>p?.district===start.district&&
    raider.distance(p,foot)>230&&raider.distance(p,foot)<400);
  const p=ring[(ring.indexOf(course.at(-1))+24)%ring.length];
  const target={x:p.x,y:p.y+1,z:p.z};
  const f=raider.start(origin,te(origin.x,origin.z));
  let climbed=false,attack=false;
  for(let k=0;k<1200;k++){
    const last={...f};
    const event=raider.pursue(f,target,1/30,nav,true,null);
    assert(raider.distance(last,f)<4.3&&Math.abs(last.y-f.y)<9,side);
    if(f.node?.step>3)climbed=true;
    if(event==="damage"){attack=true;break;}
  }
  assert(climbed&&attack,side+" wall pursuit");
  const street={x:origin.x,z:origin.z,y:te(origin.x,origin.z)};
  for(let k=0;k<1250&&(f.node||raider.distance(street,f)>65);k++)
    raider.pursue(f,street,1/30,nav,false,null);
  assert(!f.node&&raider.distance(street,f)<66,side+" return to street");
}
console.log("Bandits climbed, attacked and descended on all four flights");
`);

// Walk through both new lintels in either direction. Check the continuous
// ramp against a down-facing ray, not merely the height sampler.
run(`
const hero=mt.player=new t.Group();
const q=[];
(()=>{ ${part("const { x: e, z: o, r: n } = ft,","\n              })();")} 0; })();
assert.equal(z.filter(c=>c.type==="lintel").length,5);
function place(x,w){
  hero.position.set(x,te(x,w)+pt,w);
  hero.userData={grounded:true,verticalVelocity:0};
}
for(const [from,to,w] of [[-735,-1255,-120],[640,1160,-2097]]){
  for(const [a,b] of [[from,to],[to,from]]){
    place(a,w);
    for(let j=0;j<Math.abs(b-a)/2;j++){
      movePlayerWithSweptCollision(hero,{x:2*Math.sign(b-a),z:0});
      updatePlayerHeight(hero,1/60,false);
    }
    assert(Math.abs(hero.position.x-b)<.01,"Gate at "+w);
  }
}
for(const [from,to,w] of [[703,895,792],[1210,960,760]]){
  place(from,w);
  for(let j=0;j<130;j++){
    movePlayerWithSweptCollision(hero,{x:2*Math.sign(to-from),z:0});
    updatePlayerHeight(hero,1/60,false);
  }
  assert(Math.abs(hero.position.x-to)>100);
}
for(const [x,w,dx,dz] of [[1220,985,0,-3],[1421,756,-3,0],[654,792,3,0],[654,749,3,0],[784,654,0,3],[787,931,0,-3]]){
  let climbed=0;
  for(let jump=0;jump<38;jump++){
    place(x,w);let caught=false;
    for(let j=0;j<100;j++){
      movePlayerWithSweptCollision(hero,{x:dx,z:dz});
      updatePlayerHeight(hero,1/60,j===jump);caught ||= !!hero.userData.climb;
      if(caught&&hero.userData.grounded)break;
    }
    const p=hero.position;
    if(caught&&!jt(p,13)&&p.y>te(p.x,p.z)+pt+60)climbed++;
  }
  assert(climbed>=3,"catch the spring ledge");
}
// Walk off rock seams diagonally, including the throat overhang.
for(let x=1030;x<=1350;x+=12)for(let w=666;w<899;w+=12){
  const y=samplePlayerSurface(x,w,500);
  if(y<=te(x,w)+5)continue;
  for(let k=0;k<8;k++){
    place(x,w);hero.position.y=y+pt;
    const step={x:6*Math.cos(k*Math.PI/4),z:6*Math.sin(k*Math.PI/4)};
    for(let j=0;j<23;j++){
      movePlayerWithSweptCollision(hero,step);updatePlayerHeight(hero,1/30,false);
      const p=hero.position;
      if(p.x>1000&&p.x<1380&&p.z>645&&p.z<918)assert(!jt(p,playerRadius),"Spring seam "+[x,w,k,j]);
    }
  }
}
const ramp=i.getObjectByName("Temple altar incline");
ramp.updateWorldMatrix(true,true);
for(let w=-225;w<=-160;w++){
  const ray=new t.Raycaster(new t.Vector3(338,580,w-2050),new t.Vector3(0,-1,0));
  const hit=ray.intersectObject(ramp,false)[0];
  assert(hit&&Math.abs(te(338,w-2050)-hit.point.y)<.002);
}
console.log("West and sight gates, sealed Gihon mouths, rock grips and 66 ramp contacts passed");
`);

// Exercise the active navigation graph at every bench and resume normal schedules.
run(`
const hero=mt.player=new t.Group();
for (const [index,kind] of Object.keys(cityCitizenProfiles).entries())
  addCityCitizen(kind,index,new t.Mesh(new t.BoxGeometry(.3,1,.3)));
const grid=getCitizenGrid(),res=mt.cityCitizens;
assert.equal(southernJerusalemUpgrade.benches.length,4);
for(const b of southernJerusalemUpgrade.benches){
 hero.position.set(b.x,b.top+pt,b.z);hero.userData.musicTime=3;
 mt.seat={seat:b,yaw:b.x===-467?-Math.PI/2:b.w>b.d?0:Math.PI/2};
 const points=grid.points.filter(p=>p?.district!=null&&Math.hypot(p.x-b.x,p.z-b.z)>218&&Math.hypot(p.x-b.x,p.z-b.z)<282);
 citizensPlayerWasInsideJerusalem=true;
 for(const [i,c] of res.entries()){
  const p=points[Math.floor((i+.5)*points.length/4)]
  c.position.set(p.x,te(p.x,p.z),p.z);c.userData.entryActive=true
 }
 for(let j=0;j<460;j++){
  updateCityCitizens(.04)
  for(const c of res)assert(citizenGroundClear(c.position.x,c.position.z))
 }
 const audience=res.filter(c=>c.userData.audienceGoal&&c.userData.pathIndex>=c.userData.path.length);
 assert(audience.length>=1,"No reachable listener at "+b.x);
 for(const c of audience)assert(c.position.distanceTo(hero.position)<180);
 console.log("Listeners at bench",b.x,audience.length);
 mt.seat=null;updateCityCitizens(.04)
 assert(res.every(c=>!c.userData.listening))
}
`)

run(`
const {raider}=systems;
${part("function moveBanditAlongStreets","function wallBandit()")}
${part("function resetSouthGateGuard","function caveDepth(")}
${part("function tryMoveGuard","function loadDatePalmModel()")}
let caught=0;
const showGuardCaught=()=>caught++,setGuardAlerted=(value,g)=>g.userData.alerted=value;
const player=mt.player=new t.Group(),guard=new t.Group();
i.add(guard);
const ring=mt.rampartRoute;
for(const east of [false,true]){
  const home=east?{x:1128,z:-22}:{x:-170,z:3135};
  mt.southGateGuard=east?null:guard;mt.eastGateGuard=east?guard:null;
  const street=(x,z)=>({x,z,y:pursuitFloor(x,z)});
  const targets=[...(east?[street(40,-310),street(-45,-890),street(1230,-53),street(-1230,-79),street(0,1430)]:
    [street(0,1490),street(114,3330)]),...mt.gateFlights.map(({course})=>ring[(ring.indexOf(course.at(-1))+24)%ring.length])];
  for(const p of targets){
    const data=guard.userData={homeX:home.x,homeZ:home.z,isEastGateGuard:east,speed:126,facingOffset:0,caughtCooldownUntil:0,runPhase:0,chasePose:0,sightCheckFor:0};
    resetSouthGateGuard(guard);data.alerted=true;data.dispatch=true;caught=0;
    player.position.set(p.x,p.y+1+pt,p.z);
    let max=0,climbed=false;
    for(let j=0;j<4200&&!caught;j++){
      const old=guard.position.clone();
      updateSouthGateGuard(1/30);
      if(data.pursuit?.node?.step>3)climbed=true;
      max=Math.max(max,Math.abs(old.y-guard.position.y));
      if(!data.alerted||data.returningHome)break;
    }
    console.log('watch',east,p.x,p.z,caught,climbed,guard.position.toArray().map(Math.round),max);
    assert.equal(caught,1);assert.equal(climbed,ring.includes(p));assert(max<14);
    player.position.set(0,pt,3900);
    for(let j=0;j<4200&&(data.returningHome||data.alerted);j++){
      const old=guard.position.clone();
      updateSouthGateGuard(1/30);
      max=Math.max(max,old.distanceTo(guard.position));
    }
    assert(max<15);assert(raider.distance(guard.position,home)<1);
  }
  const d=guard.userData;
  assert(!watchZone(d,street(0,east?2200:1100),false));
  assert(!watchZone(d,street(0,3700),false));
  const a=street(0,1480);guard.position.set(a.x,a.y,a.z);d.alerted=true;beginGuardReturn(guard);
  player.position.set(0,pt+te(0,1540),1540);
  updateSouthGateGuard(.04);
  assert(d.chaseActivated&&!d.returningHome);
}
`);
run(`
const {raider}=systems;
${part("function moveBanditAlongStreets","function wallBandit()")}
const nav=banditNav();
const lots=z.filter(c=>c.type==="building"&&c.z>65&&c.w>=95&&c.d>=95);
const top=c=>({x:c.x,z:c.z,y:c.yMax});
let climbs=0;
for(const lot of lots){
 const f=raider.start({x:0,z:1450},te(0,1450)),p=top(lot);
 const modes=new Set();
 function go(goal){
  for(let j=0;j<1500;j++){
   const y=f.y;
   raider.pursue(f,goal,1/30,nav,false,null);
   if(f.air){
    modes.add(f.air.kind);
    assert(!jt({x:f.x,z:f.z,y:f.y+pt+.05},12));
   }
   assert(Math.abs(y-f.y)<30);
   if(f.mode==="wind"&&raider.distance(f,goal)<61&&Math.abs(f.y-goal.y)<36)return true;
  }
  return false;
 }
 const ok=go(p);
 if(ok&&modes.has("climb"))climbs++;
 assert(go({x:0,z:1450,y:te(0,1450)})&&modes.has("drop"));
}
assert.equal(climbs,lots.length);
console.log('reached',climbs,lots.length);
const f=raider.start({x:0,z:640},te(0,640));
for(const [x,w] of [[650,75],[1130,-120],[1147,760]]){
 for(let j=0;j<1200;j++){
  raider.pursue(f,{x,z:w,y:te(x,w)},1/30,nav,false,null);
  if(raider.distance(f,{x,z:w})<60)break;
 }
 assert(raider.distance(f,{x,z:w})<61);
 console.log("approach",x,w,f.x,f.z);
}
`);
run(`
const {raider}=systems;
${part("function moveBanditAlongStreets","function wallBandit()")}
const nav=banditNav();
const lots=z.filter(c=>c.type==="building"&&c.z>65&&c.w>=95&&c.d>=95);
const top=c=>({x:c.x,z:c.z,y:c.yMax});
let pairs=0;
for(const lot of lots){
  const a=nav.roofs.under(top(lot));
  for(const m of lots){
   if(m===lot||raider.distance(lot,m)>405)continue;
   const goal=top(m),end=nav.roofs.under(goal),f=raider.start(lot,lot.yMax);
   f.roof=a;
   const plan=nav.roofs.choose(f,end,goal);
   if(plan?.kind!=="jump"||plan.next!==end)continue;
   for(let j=0;j<280&&f.roof!==end;j++){
     raider.pursue(f,goal,1/30,nav,false,null);
     assert(!jt({x:f.x,z:f.z,y:f.y+pt+.05},12));
   }
   assert.equal(f.roof===end,true);
   pairs++;
  }
}
assert(pairs>=90);
console.log('roof links',pairs)
`);
run(`
const {raider}=systems;
${part("function ensureGuardAlertIndicator", "function createSouthGateGuard")}
${part("function hitSouthGateGuard", "function resetSouthGateGuard")}
${part("function hitCityCitizen", "function Te()")}
${part("function moveBanditAlongStreets","function wallBandit()")}
${part("function tryMoveGuard","function loadDatePalmModel()")}
${part("function projectileTouchesActor", "function Pe(")}
const eo=()=>{};let marker;
const document={querySelector:key=>key==="#hud"?{appendChild:el=>marker=el}:marker,
  createElement:()=>({setAttribute(k,v){this[k]=v},classList:{toggle(k,v){this[k]=v}}})};
const player=mt.player=new t.Group(),resident=new t.Group();
resident.userData.entryActive=true;i.add(resident);
mt.enemies.push({parent:i,userData:{type:'bandit',hp:100}});
for(const east of [false,true]){
 const g=new t.Group();i.add(g);mt[east?"eastGateGuard":"southGateGuard"]=g;
 g.position.set(east?1128:-170,70,east?-22:3135);
 g.userData={isEastGateGuard:east,isSouthGateGuard:!east,bodyHeight:71,hitRadius:21};
 const x=g.position.x,w=g.position.z;
 assert(projectileTouchesActor({x:x-45,y:100,z:w},{x:x+45,y:100,z:w},g));
 assert(!projectileTouchesActor({x:x-45,y:155,z:w},{x:x+45,y:155,z:w},g));
 player.position.set(0,pt+te(0,east?600:2160),east?600:2160);
 hitCityCitizen(resident);
 assert(g.userData.alerted&&marker.classList.show&&marker.innerHTML.includes("<svg"));
}
setGuardAlerted(false,mt.southGateGuard);assert(marker.classList.show);
setGuardAlerted(false,mt.eastGateGuard);assert(!marker.classList.show);
console.log('Guard stone sweep, resident dispatch, overlapping alerts and HUD passed');
`);
run(`
const {raider}=systems;
${part("function moveBanditAlongStreets","function wallBandit()")}
${part("function fighter(body)", "function settleBandit")}
${part("function cityDuel(", "function finishBandits(")}
const player=mt.player=new t.Group(),body=new t.Group();
const G=false,P=false,T=0,Ut=()=>{},poseBandit=()=>{};
body.visible=false;body.position.set(0,te(0,340),340);body.userData.hp=raider.health;
for(const [x,w] of [[10,43],[600,35],[970,-120],[1130,-120],[1160,434],[ft.x-73,ft.z]]){
 player.position.set(x,te(x,w)+pt,w);
 const inside=playerInCity(-80);
 for(let i=0;i<1200&&raider.distance(body.position,player.position)>62;i++){
   cityDuel(body,1/30,inside&&protectedQuarter(x,w),inside,false);
   assert(body.userData.hp>0);
   assert(!jt({x:body.position.x,y:body.position.y+pt+.05,z:body.position.z},12));
 }
 assert(raider.distance(body.position,player.position)<=62);
}
player.position.set(1700,pt+te(1700,900),900);
cityDuel(body,1/30,false,false,false);assert.equal(body.userData.hp,0);
console.log("East gate and spring pursuit, exit limit passed");
`);
run(`
const player=mt.player=new t.Group(),person=new t.Group();
const grid=getCitizenGrid();
const p=grid.points.find(p=>p?.district!=null&&citizenSegmentClear(p,{x:p.x+72,z:p.z}));
person.position.set(p.x,te(p.x,p.z),p.z);
player.position.set(p.x+72,te(p.x+72,p.z)+pt,p.z);
const d=person.userData={poseEntries:[],walkPhase:0,animationAccumulator:0};
const greet=(score,danger=false)=>{ut.respect=score;return welcomeDavid(person,72,.05,danger)};
assert(!greet(80));assert(!greet(81,true));
assert(greet(81));assert.equal(mt.greeter,person);assert(d.hello>0);
assert(!greet(80));assert(!greet(100));
d.helloWait=mt.helloWait=0;mt.greeter=null;
mt.southGateGuard={userData:{alerted:true}};assert(!greet(100));
mt.southGateGuard=null;player.position.y+=100;assert(!greet(100));
console.log("Greeting boundary, cooldown, pursuit and elevation passed");
`);
