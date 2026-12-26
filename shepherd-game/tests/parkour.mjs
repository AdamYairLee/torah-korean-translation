import * as rift from "../rift.js?v=3.17.0";
import {lamp} from "../artisan.js";
import * as raider from "../bandit.js";
import * as town from "../town.js";
import * as geo from "../geography.js";
// Run with node shepherd-game/tests/parkour.mjs. Exercise the actual procedural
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
import * as paths from '../racePaths.js';
systems.paths=paths;

// Use --bake to rebuild the line table after changing city geometry or movement.
import {writeFileSync} from 'node:fs';
const file=new URL('../raceLines.json',import.meta.url);
if(!process.argv.includes('--bake'))systems.verified=JSON.parse(readFileSync(file));
run(`
const floor=(x,z)=>samplePlayerSurface(x,z,1500);
const unit=(x,z)=>{let a=new t.Group();a.position.set(x,floor(x,z)+pt,z);Object.assign(a.userData,{grounded:true,verticalVelocity:0});return a};
const {routes,key,steer,lanes}=systems.paths;
const env={solid:jt,surface:samplePlayerSurface,sweep:movePlayerWithSweptCollision,vertical:updatePlayerHeight,pt};
function test(a,b,plan){
 const obj=unit(...a),d=obj.userData,p=obj.position,from=p.y;
 const dest=floor(...b);
 let jumps=0,climb=0,drop=0;
 const state={move:new t.Vector3(),far:new t.Vector3(),stop:0};
 for(let f=0;f<690;f++){
   if(Math.hypot(b[0]-p.x,b[1]-p.z)<1&&Math.abs(p.y-pt-dest)<3&&d.grounded)return [...plan,f,jumps,climb,Math.round(drop)];
   if(steer(obj,a,b,plan,state,env))jumps++;
   if(systems.verified)assert(insideCityPerimeter(p.x,p.z)||d.wallDeparture||d.climb||aboveCityWall(p),'outside '+key(a,b)+' '+p.toArray());
   if(d.climb)climb++;
   drop=Math.max(drop,Math.min(from-pt,dest)-p.y+pt);
   if(jumps>6||p.z< -1320||isInsideTempleCourt(p.x,p.z,100)||p.x>1060||p.x< -1060)return;
 }
}
const book={};
for(const route of routes)for(let j=0;j<route.length-1;j++)for(const lane of j?[0]:lanes){
 const a=route[j].slice(),b=route[j+1];a[0]+=lane;
 const id=key(a,b);
 if(book[id])continue;
 assert(!jt(unit(...a).position,13)&&!jt(unit(...b).position,13),id);
 if(systems.verified){
  const options=systems.verified[id];assert(options?.length,id);
  for(const plan of options)assert.deepEqual(test(a,b,plan.slice(0,3)),plan,id);
  book[id]=options;continue;
 }
 let plans=book[id]=[];
 search:for(const bend of [0,42,-42,78,-78,120,-120,170,-170,210,-210,26,-26,60,-60])for(const [look,speed] of [[48,232],[32,218],[66,240],[35,232],[24,192]]){
   const r=test(a,b,[bend,look,speed]);
   if(r)plans.push(r);
   if(plans.length>=10||plans.length>=5&&Math.abs(bend)>=78)break search;
 }
 plans.sort((a,b)=>a[3]-b[3]);
 assert(plans.length,id);
}
systems.book=book;

`);
if(!systems.verified)writeFileSync(file,JSON.stringify(systems.book));
else {
 assert.deepEqual(systems.verified,systems.book);
 run(`const floor=(x,z)=>samplePlayerSurface(x,z,1500);
const unit=(x,z)=>{let a=new t.Group();a.position.set(x,floor(x,z)+pt,z);Object.assign(a.userData,{grounded:true,verticalVelocity:0});return a};
const {routes,key,steer,lanes}=systems.paths;
const env={solid:jt,surface:samplePlayerSurface,sweep:movePlayerWithSweptCollision,vertical:updatePlayerHeight,pt};
function test(a,b,plan){
 const obj=unit(...a),d=obj.userData,p=obj.position,from=p.y;
 const dest=floor(...b);
 let jumps=0,climb=0,drop=0;
 const state={move:new t.Vector3(),far:new t.Vector3(),stop:0};
 for(let f=0;f<690;f++){
   if(Math.hypot(b[0]-p.x,b[1]-p.z)<1&&Math.abs(p.y-pt-dest)<3&&d.grounded)return [...plan,f,jumps,climb,Math.round(drop)];
   if(steer(obj,a,b,plan,state,env))jumps++;
   if(systems.verified)assert(insideCityPerimeter(p.x,p.z)||d.wallDeparture||d.climb||aboveCityWall(p),'outside '+key(a,b)+' '+p.toArray());
   if(d.climb)climb++;
   drop=Math.max(drop,Math.min(from-pt,dest)-p.y+pt);
   if(jumps>6||p.z< -1320||isInsideTempleCourt(p.x,p.z,100)||p.x>1060||p.x< -1060)return;
 }
}

 for(const route of routes)for(let id=1;id<=3;id++){
  let a=[route[0][0]+lanes[id],route[0][1]],obj=unit(...a);
  for(const b of route.slice(1)){
   const plan=systems.paths.chooseLine(systems.verified[key(a,b)],id,Math.random);
   const state={move:new t.Vector3(),far:new t.Vector3(),stop:0};
   const p=obj.position, y=floor(...b)+pt;
   let success=false;
   for(let f=0;f<plan[3]+125;f++){
    steer(obj,a,b,plan,state,env);
    assert(p.z>=-1320&&!isInsideTempleCourt(p.x,p.z,100));
    if(Math.hypot(b[0]-p.x,b[1]-p.z)<1&&Math.abs(p.y-y)<3&&obj.userData.grounded){success=true;break}
   }
   assert(success,'chain '+id+' '+key(a,b));p.set(b[0],y,b[1]);a=b;
  }
 }
 `,9);
}
for(let i=0;i<5;i++){
 const stats={done:0,won:0},top=paths.purses[i][0];
 assert.deepEqual(paths.award(stats,i,1,0),{coins:top,gain:i+1,repeat:false});
 assert.deepEqual(paths.award(stats,i,1,0),{coins:Math.round(.3*top),gain:0,repeat:true});
 for(const rank of [2,3,4])assert.deepEqual(paths.award({done:0,won:0},i,rank,0),{coins:paths.purses[i][rank-1]||0,gain:0,repeat:false});
 assert.equal(paths.award({done:0,won:0},i,1,100).gain,0);
}
console.log('Routes',paths.routes.length,'legs',Object.keys(systems.book).length,'lines',Object.values(systems.book).flat().length);

// Reuse each actor as both winner and last finisher. The result scene must
// preserve the original actor, the player's mobile skin update and all poses.
import {podium} from '../raceArt.js';
for(const mobile of [false,true]){
 const city=new THREE.Scene(),group=[];
 for(let i=0;i<4;i++){
  const actor=new THREE.Group(),model=new THREE.Group();
  actor.add(model);city.add(actor);group.push(actor);
  actor.position.set(i*27,60,120);actor.rotation.y=i*.3;
  actor.userData[i?'importedModel':'importedAvatar']=model;
  for(const name of ['Spine01','Head']){
   const bone=new THREE.Bone();bone.name=name;model.add(bone);
  }
 }
 const snapshots=group.map(a=>[a.position.clone(),a.rotation.clone()]);
 const david=group[0];let refreshes=0;
 david.userData.refreshMobileSurface=()=>refreshes++;
 const renderer={domElement:{width:800,height:450},render(scene,camera){scene.updateMatrixWorld(true);scene.onBeforeRender(this,scene,camera)}};
 for(let i=0;i<4;i++){
  const order=group.slice(i).concat(group.slice(0,i)),winner=order[0],last=order[3];
  const show=podium(order,david,32,mobile,[],group[3]);
  show.draw(renderer,0);
  const feet=winner.position.y;
  show.draw(renderer,600);
  assert(winner.position.y>feet+19);
  assert(last.getObjectByName('Head').rotation.x>.38);
  show.draw(renderer,1320);assert.equal(winner.position.y,feet);
  show.dispose();
  group.forEach((actor,j)=>{
   assert(actor.parent===city&&actor.position.equals(snapshots[j][0])&&Math.abs(actor.rotation.y-snapshots[j][1].y)<1e-8);
   assert(Math.abs(actor.getObjectByName('Head').rotation.x)<1e-8);
  });
 }
 assert.equal(refreshes,mobile?6:0);
}
const raceSource=readFileSync(new URL('../parkour.js',import.meta.url),'utf8');
assert(!/mt\.race(?:\?\.)?\.?((vault)|(slow))\b/.test(source));
assert(!/u\.roll|u\.vault|stroke=\.65/.test(raceSource));
console.log('Podium, mobile refresh, transform restoration and manual running passed');
