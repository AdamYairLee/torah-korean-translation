import assert from 'node:assert/strict';
import {fronts} from '../fronts.js';
import {campaignBattle} from '../frontBattle.js';
import {warLand,relocates} from '../warLand.js';
import {ground,passage} from '../geography.js';
import {updateGoals,damageGoal,repairGoals} from '../mission.js';

const build=(site,entry={})=>campaignBattle({site,seed:9753,...entry},site===4,{combo(){},slam(){},burst(){}},()=>{},()=>{});
const step=(b,n=1,keys={})=>{for(let j=0;j<n;j++)b.tick(1/60,keys,Math.PI,false)};
for(let site=0;site<5;site++){
 const b=build(site),s=b.s;
 assert.equal(s.reserve+b.stageAlly(),[50,50,150,50,10][site]);
 for(let p=0;p<fronts[site].waves.length;p++){
  if(p){
   s.mode='clear';s.wait=.001;b.game.h.x=16;b.game.h.z=4;
   step(b,1,{KeyW:true});
   if(!relocates(site,p-1,p)){
    assert.equal(b.game.h.x,16);assert.ok(b.game.h.z<4)
   }else assert.equal(b.game.h.z,125)
  }
  assert.equal(s.stage,p);assert.ok(s.goals.length);
  step(b,1);
  assert.ok(b.game.foes.some(q=>q.hp&&q.goal>=0));
  const x=build(site,b.record());assert.equal(x.s.goals.length,s.goals.length);
  assert.ok(x.s.goals.every(g=>Number.isFinite(g.x+g.z+g.hp)))
 }
}
const b=build(1),{s,game}=b;
s.next=100;game.h.x=-352;game.h.z=335;
for(const q of game.foes){q.gone=true;q.hp=0}
const q=game.foes[0],g=s.goals[1];
Object.assign(q,{x:g.x,z:g.z-58,code:1,role:'raid',kind:2,hp:120,gone:false,yaw:0,cool:0});
for(const a of s.guards){a.x=-350;a.z=354}
step(b);
assert.ok(s.guards.some(a=>a.intercept&&a.target===q.id));
assert.equal(q.goal,1);assert.equal(q.mode,'strike');
assert.equal(s.carts[1],100);
step(b,50);assert.ok(s.carts[1]<100&&s.danger>0);
const hit=s.carts[1];q.gone=true;q.hp=0;step(b,120);assert.equal(s.carts[1],hit);
const t=build(4);t.s.next=40;t.s.bread.push({x:130,z:260,id:4});
for(const f of t.game.foes){f.hp=0;f.gone=true}
step(t,1080);assert.ok(Math.abs(t.s.bread[0].life-2)<.0001);
const resumed=build(4,t.record());step(resumed,121);assert.equal(resumed.s.bread.length,0);
const h=build(4);h.s.carts[0]=0;step(h);assert.ok(h.s.failed);h.retry();assert.equal(h.s.carts[0],100);
const rt={site:0,stage:2};
const land=warLand({ground:(x,z)=>passage(x,z)?.y??ground(x,z),hide:[],stream(){}},{s:rt});land.locate();
let count=0;
for(let x=-288;x<=288;x+=2)for(let z=-376;z<=380;z+=2){
 const a=land.origin.x+z,c=land.origin.z-x;
 assert.ok(!passage(a,c));assert.ok(Math.abs(land.origin.y+land.floor(x,z)-ground(a,c))<1e-5);count++;
}
console.log('19 objectives, combat, interception, transitions, bread/save, retry and',count,'valley samples passed')

// Saved games from before mission targets existed lose the surplus reserve
// exactly once, including on retry. No second reduction after the next save.
for(let site=0;site<5;site++){
 const base=build(site),old=base.record(),n=site===4?20:50;
 for(const snap of [old,old.checkpoint]){
  delete snap.state.goals;snap.state.reserve+=n;
 }
 const migrated=build(site,old);
 const check=sim=>assert.equal(sim.s.reserve+sim.stageAlly(),fronts[site].allies);
 check(migrated);migrated.retry();check(migrated);
 check(build(site,migrated.record()))
}
for(const site of [1,4]){
 const sim=build(site),g=sim.s.goals[0],a=sim.s.guards[0];
 a.x=g.x;a.z=g.z;step(sim);
 assert.ok(Math.hypot(a.x-g.x,a.z-g.z)>=45.99);
}
console.log('Five save migrations and two cart collision checks passed');

// Apply a hit to every target in isolation. A healthy hero cannot override a
// lost target, and neither the UI's warning nor save/load heals a neighbour.
let slots=0,stages=0;
for(const site of [0,1,2,3,4]){
 const live=build(site);
 for(let p=0;p<fronts[site].waves.length;p++){
  if(p){
   Object.assign(live.s,{mode:'clear',wait:0});
   step(live);
  }
  assert.equal(live.s.stage,p);
  stages++;
  const snapshot=live.record();
  for(const {slot} of live.s.goals){
   const campaign=build(site,snapshot),state=campaign.s,target=state.goals[slot];
   assert.equal(target.hp,100);
   damageGoal(state,target,31);
   assert.ok(target.hp<100&&target.hp>0&&!state.failed);
   for(const other of state.goals)if(target!==other)assert.equal(other.hp,100);
   const loaded=build(site,campaign.record());
   const victim=loaded.s.goals[slot];
   assert.equal(victim.hp,target.hp);
   for(let k=0;k<130&&!loaded.s.failed;k++)damageGoal(loaded.s,victim,31);
   assert.equal(victim.hp,0);assert.equal(loaded.s.failed,true);
   assert.equal(loaded.s.lostSlot,slot);assert.equal(loaded.game.h.hp,420);
   repairGoals(loaded.s,50);step(loaded);
   assert.equal(victim.hp,0);assert.equal(loaded.s.won,false);
   loaded.retry();assert.ok(!loaded.s.failed&&loaded.s.goals.every(g=>g.hp===100));slots++;
  }
 }
}
for(const site of [1,4]){
 const convoy=build(site),s=convoy.s,g=s.goals[0];
 damageGoal(s,g,31);const prior=g.hp;
 s.mode='clear';s.wait=0;step(convoy);assert.equal(s.goals[0].hp,prior);
 damageGoal(s,s.goals[0],5000);assert.ok(s.failed);
 convoy.retry();assert.equal(s.goals[0].hp,prior);
}
const saved=build(3);saved.s.phase=.99;updateGoals(saved.s,.016);
for(const passenger of saved.s.goals.filter(g=>g.kind==='family')){
 assert.ok(passenger.boarded);damageGoal(saved.s,passenger,10000);
 assert.ok(passenger.hp===100&&!saved.s.failed);
}
console.log(stages,'stages and',slots,'individual objective failures, saves, retries, persistent wagons and boarding immunity passed');

import * as T from '../three.module.js';
import {lakeStamp} from '../backdrop.js';
const cam=new T.PerspectiveCamera(54,16/9,1.5,3100),pt=new T.Vector3();
const tests=new Map(),stamp=()=>lakeStamp(cam,tests,10+tests.size,950,pt);
const addTile=(k,x,z)=>tests.set(k,{x,z,obj:{geometry:{id:k},visible:true}});
for(let j=0;j<96;j++){
 cam.position.set(8500,90+j*3,-33200);
 cam.rotation.set(-.02-.016*j,j*.71,0,'YXZ');cam.aspect=.7+.25*(j%10);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 tests.clear();
 const empty=stamp();
 addTile(500,cam.position.x+42000,cam.position.z);
 assert.equal(empty,stamp());
 addTile(1404,cam.position.x+42000,cam.position.z);
 assert.notEqual(empty,stamp());
 tests.get(500).detail={visible:true};
 const resident=stamp();
 for(let i=0;i<24;i++){
  pt.set(Math.sin(39*i),Math.cos(104*i),i%3?1:0).unproject(cam);
  addTile(15,pt.x+950*Math.sin(i),pt.z+950*Math.cos(i));
  assert.notEqual(resident,stamp());tests.delete(15)
 }
}
console.log('2304 frustum points, offscreen attachments and shore masking passed');
