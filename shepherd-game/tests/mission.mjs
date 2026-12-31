import assert from 'node:assert/strict';
import {fronts} from '../fronts.js';
import {campaignBattle} from '../frontBattle.js';
import {warLand,relocates} from '../warLand.js';
import {ground,passage} from '../geography.js';
import {updateGoals} from '../mission.js';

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
Object.assign(q,{x:g.x,z:g.z-58,code:1,kind:2,hp:120,gone:false,yaw:0,cool:0});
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
 const a=land.origin.x+x,c=land.origin.z+z;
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
