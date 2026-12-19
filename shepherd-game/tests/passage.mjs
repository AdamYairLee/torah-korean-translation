// Run with node tests/passage.mjs. No GPU or browser is required.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import * as water from "../tsinor.js";
import * as T from "../three.module.js";
const {lower,upper}=water.trails;
const world=water.create();
const resume=p=>water.begin(p.source,JSON.parse(JSON.stringify(p)));
for(const fps of [24,30,60,120]){
  let p=water.begin(0,null,()=>.41);
  const step=(angle,forward=1)=>water.advance(p,1/fps,forward,0,angle,false);
  const walk=path=>{
    for(const [x,z] of path){
      let n=0;
      while(Math.hypot(x*104-p.x,z*104-p.z)>2){
        assert(n++<fps*2,"blocked "+[x,z]);
        step(Math.atan2(x*104-p.x,z*104-p.z));
      }
      world.pose(p,0,0,16/9,n/fps);
      assert(Number.isFinite(world.camera.position.y));
    }
  };
  for(let i=0;i<fps*4;i++)step(Math.PI/2);
  assert(p.x<6*104+40,"wall stop");
  p=water.begin(0,null,()=>.41);
  walk(lower.slice(0,18));
  walk([[-4,8],[-5,8],[-6,8],[-7,8]]);
  assert.equal(water.use(p),"found");
  walk([[-6,8],[-5,8],[-4,8],[-3,8]]);
  walk(lower.slice(18));
  assert.equal(water.use(p),"rope");
  for(let j=0;j<fps*8;j++)step(0);
  p=resume(p);
  assert(p.found&&Math.abs(p.rope-248)<1e-5);
  world.pose(p,Math.PI,1,2,0);
  assert.equal(world.camera.position.z,27);
  for(let j=0;j<fps*10&&p.rope!==null;j++)step(0);
  assert.equal(p.z,-104);
  walk(upper);
  assert.equal(water.use(p),1);
  p=water.begin(1,null,()=>.5);
  walk(upper.toReversed());
  assert.equal(water.use(p),"rope");
  for(let j=0;j<fps*18&&p.rope!==null;j++)step(0,-1);
  assert.equal(p.z,104);
  walk(lower.toReversed());
  assert.equal(water.use(p),0);
}
const src=readFileSync(new URL("../game.js",import.meta.url),"utf8");
function part(start,end){
  const a=src.indexOf(start),b=src.indexOf(end,a+1);
  assert(a>=0&&b>a);
  return src.slice(a,b);
}
const run=new Function("t","assert",`
  const mt={player:new t.Group(),sheep:[],guide:{clear:()=>true}};
  let mount=null,rest=null,citySheepWaitingForPickup=false,message="";
  let G=false,P=false,N=false;
  const e=()=>({style:{}}),town={sheepHeight:()=>32},y=false,specialSlingAttack={},combatFeedback={};
  mt.player.userData.bodyRoot=new t.Group();
  mt.player.userData.bodyBaseY=0;
  const nightWatch={},pt=30,playerRadius=13,playerInCity=()=>false;
  const te=()=>0,jt=()=>false,eo=m=>message=m,updateRiggedAnimalAnimation=()=>{};
  ${part("function chooseRiders()","function interact()")}
  ${part("function rideFrame(","function tryBuySheep()")}
  mt.player.position.set(0,pt,0);
  mt.player.userData.grounded=true;
  for(let j=0;j<10;j++){
    const a=new t.Group();
    a.position.set(j*110,1,0);
    a.userData={hp:100,runPhase:0,lastPos:a.position.clone(),target:new t.Vector3()};
    mt.sheep.push(a);
  }
  chooseRiders();
  const eligible=mt.sheep.filter(s=>s.userData.rideable);
  assert.equal(eligible.length,2);
  for(const sheep of mt.sheep){
    mt.player.position.x=sheep.position.x;
    assert.equal(nearbyMount(),eligible.includes(sheep)?sheep:null);
  }
  const animal=mount=eligible[0];
  rest={};
  for(let j=0;j<2699;j++)rideFrame(mt.player,mt.player.position.x,0,1/30,false);
  assert.equal(mount,animal);
  rideFrame(mt.player,mt.player.position.x,0,1/30,false);
  assert.equal(message,"양이 지쳤습니다");
  assert.equal(mount,animal);
  for(let j=0;j<12;j++)tumbleFrame(mt.player,1/30);
  assert.equal(mount,null);assert.equal(message,"어이쿠!");
  assert(mt.player.userData.bodyRoot.position.y>10);
  for(let j=0;j<15;j++)tumbleFrame(mt.player,1/30);
  assert(mt.buck.landed && Math.abs(mt.player.userData.bodyRoot.rotation.z)>1.35);
  for(let j=0;j<36;j++)tumbleFrame(mt.player,1/30);
  assert(!mt.buck);assert.equal(mt.player.userData.bodyRoot.rotation.z,0);
  assert.equal(animal.userData.rideRest,60);
`);
run(T,assert);
console.log("Passage, chamber, rope, mid-climb restore, reverse route and ride fatigue passed");
