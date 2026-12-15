// Run with node shepherd-game/tests/city.mjs. Exercise the actual procedural
// meshes and game update functions without a browser or downloaded GLB files.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import * as THREE from "../three.module.js";
const source = readFileSync(new URL("../game.js", import.meta.url), "utf8");
function part(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a + 1);
  assert(a >= 0 && b > a, start);
  return source.slice(a, b);
}
const setup = [
  'let dt=null, citizensPlayerWasInsideJerusalem=false, cityBanditEmergencyActive=false;',
  'const houseModelTemplates=null,i=new t.Scene(),z=[],nightWatch={active:false,camp:new t.Vector3()},performanceState={cityCitizenAccumulator:0},IS_MOBILE_DEVICE=seed===9,routeChoice={};',
  'const ge=color=>new t.MeshBasicMaterial({color}), addPurchasedFirstTemple=()=>true, batchJerusalemStaticGeometry=()=>{}, cloneSkinnedModel=model=>model.clone();',
  part("const southernJerusalemUpgrade =", "function Dt("),
  part("const Ft = [", "function Qt("),
  part("function $t(", "function oe("),
  part("function he(", "function we("),
  part("function canNpcMoveBetween", "function tryMoveGuard"),
  part("function isInsideTempleCourt", "function isBanditStreetPointClear"),
  part("const CITIZEN_CELL =", "function suspendGuardForCityBandits"),
  part("function captureCitizenWalkRig", "async function loadCityCitizenWithRetry"),
  'const suspendGuardForCityBandits=()=>{}, window={}, A=0,B=0,I=0,L="",Z={},$=1,citySheepWaitingForPickup=false,playerWasInsideJerusalem=false;',
  part("function buildSaveRecord", "let saveStatusTimer"),
  part("function planCityCitizenRoute", "function updateCityCitizens"),
  part("function updateCityCitizens", "function hitCityCitizen"),
  part("const Xe = [", "function updateAdaptiveRendering"),
  'Math.random=ee(seed);',
  part("!(function (e) {\n              const { x: o, z: n } = e,", "})(Ft[0]),") + "})(Ft[0]);",
  'createSouthernJerusalemUpgrade();',
].join("\n");
function run(test, seed=42) {
  return new Function("t","Math","assert","seed", setup + "\n" + test)(
    THREE, Object.create(Math), assert, seed);
}
const simulate = `
mt.player=new t.Group();
i.add(mt.player);
for (const [index,kind] of Object.keys(cityCitizenProfiles).entries())
  addCityCitizen(kind,index,new t.Mesh(new t.BoxGeometry(0.3,1,0.3)));
const residents=mt.cityCitizens;
const g=getCitizenGrid();
const tracks=residents.map(()=>({x:[],z:[],seen:new Set(),stalled:0,max:0,goals:0}));
const occupied = z.filter(c=>c.type!=='lintel');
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
      const dx=x-c.x, dz=z-c.z;
      if(Math.abs(dx)>c.w/2+c.d/2+60||Math.abs(dz)>c.w/2+c.d/2+60)continue;
      const local=new t.Vector3(dx,0,dz).applyAxisAngle(new t.Vector3(0,1,0),-c.rotation);
      assert(Math.abs(local.x)>=c.w/2+37.99||Math.abs(local.z)>=c.d/2+37.99);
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
  // Actual downhill approaches, not teleports onto synthetic platforms.
  for(const [type,x,z0,angle,run] of [
    ["wall",747.592,-827.864,Math.PI/4,280],
    ["building",718.599,320.919,Math.PI/4,135],
    ["building",408.02,291.593,Math.PI/4,160],
    ["building",408.02,291.593,Math.PI/4,160],
  ]){
    const start=te(x,z0);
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
    const top=z.find(c=>c.type===type && Math.abs(c.yMax-pos.y+pt)<0.001 &&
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
console.log('Wall and roof jumps, walking and saved floors passed at 24/30/60/120 Hz');
// Walk off a free edge, fall, and try to jump through a too-high wall.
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
  assert(david.position.x>=x+77);
}
// All three gate openings must remain passable below the lintel.
for(const c of z.filter(c=>c.type==="lintel")){
  for(let offset=-100;offset<=100;offset+=5){
    const x=c.x+Math.sin(c.rotation)*offset, z=c.z+Math.cos(c.rotation)*offset;
    assert(!jt({x,z,y:te(x,z)+pt},17));
  }
}
for(const [x,z,id] of [[1065,300,"water"],[1035,2380,"water"],[1150,1350,"wadi"],[2000,100,"ridge"]]){
  david.position.set(x,0,z);
  updateRouteChoice(0);
  assert.equal(routeChoice.id,id);
}
console.log("Ledge, unreachable wall, gates and routes passed");
`);
// The minimap must project the actual outline. A hand-drawn ellipse used to
// put the northern lane outside the city on the HUD.
const projectOutline=part("southernJerusalemUpgrade.perimeter.forEach(", "s.closePath()");
run(`
const drawn=[];
const s={moveTo:(x,z)=>drawn.push({x,z}),lineTo:(x,z)=>drawn.push({x,z})};
((i)=>{ ${projectOutline} })(point=>point);
assert.deepEqual(drawn,southernJerusalemUpgrade.perimeter);
assert.equal(drawn.length,132);
`);
const thirst=part("const n = mt.player?.position,\n        s = n && Kt", "i || (ut.gihonNoticeShown");
run(`
const bar={style:{},classList:{add(){}}}, e=()=>bar, eo=()=>{}, q=[ft];
mt.player=new t.Group();
for (const city of [true,false]) {
  ut.thirst=20;
  bar.style.width="20%";
  bar.textContent="20";
  mt.player.position.set(city ? 0 : 2000,0,0);
  mt.sheep=city ? [] : [{position:ft}];
  (()=>{ ${thirst} })();
  assert.equal(ut.thirst,100);
  assert.equal(bar.style.width,"100%");
  assert.equal(bar.textContent,"100");
}
console.log("Minimap and thirst display passed");
`);
