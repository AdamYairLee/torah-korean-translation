// node --experimental-default-type=module tests/fronts.mjs
import assert from 'node:assert/strict';
import {schedule,advance,region,fronts,rewards} from '../fronts.js';
import {campaignBattle} from '../frontBattle.js';
assert.deepEqual(fronts.map(s=>s.allies),[100,100,200,100,30]);
assert.deepEqual(fronts.map(s=>s.waves.reduce((a,b)=>a+b)),[360,300,480,360,36]);
assert.deepEqual(rewards,{camp:30,win:150,rep:30});
const clock=schedule({seed:321});
assert.equal(advance(clock,1799,0,true),null);
assert.equal(advance(clock,1,0,false),null);
assert.equal(advance(clock,1,-1,true),null);
const event=advance(clock,1,2,true);
assert.equal(event.site,2);
assert.deepEqual(advance(schedule(clock),321,1,true),event);
assert.equal(region(0,0,true),-1);
assert.equal(region(5320,4000,true),4);
let wins=0;
for(let site=0;site<5;site++)for(let seed of [1023,110801]){
 const enter=x=>campaignBattle({site,seed,...x},site===4,{combo(){},slam(){},burst(){}},()=>{},()=>{});
 const trial=enter();
 trial.game.h.hp=250;trial.s.bread.push({id:5,x:0,z:125});
 trial.tick(1/60,{},0,false);assert.equal(trial.game.h.hp,302);assert.equal(trial.s.bread.length,0);
 trial.game.h.hp=0;trial.tick(1/60,{},0,false);assert.ok(trial.s.failed);trial.retry();
 assert.equal(trial.game.h.hp,520);assert.ok(!trial.s.failed);
 let b=enter(),t=0,m=0,yaw=3.14,energy=0,maxT=0;
 for(;t<60000&&!b.s.won&&!b.s.failed;t++){
 let {game:g,s}=b,h=g.h;
 let target,dist=1e5;
 for(const q of g.foes)if(q.hp&&!q.down){const d=Math.hypot(q.x-h.x,q.z-h.z);if(d<dist){dist=d;target=q}}
 for(const q of s.bread)if(h.hp<463){const d=Math.hypot(q.x-h.x,q.z-h.z);if(d<190&&(d<dist||h.hp<300)){dist=d;target=q}}
 if(target)yaw=Math.atan2(target.x-h.x,target.z-h.z);
 if(t%5===0&&target&&target.hp&&dist<121){g.press(h.meter===100?'quake':'tap');if(h.meter===100)energy++}
 const now=performance.now();
 b.tick(1/30,{KeyW:target&&dist>(target.hp?62:3)},yaw,false);
 maxT=Math.max(maxT,performance.now()-now)
 if(t===300){
  const save=b.record();
  b=enter(JSON.parse(JSON.stringify(save)));
  assert.equal(b.game.h.hp,save.game.h.hp);
  assert.equal(b.s.seed,save.state.seed);
  assert.equal(b.s.issued,save.state.issued)
 }
 assert.ok(b.s.bread.length<=6);
 assert.ok(b.s.guards.every(a=>[140,206,253].includes(a.max)));
 assert.ok(h.meter>=0&&h.meter<=100)
 }

 assert.ok(b.s.won||b.s.failed,'stalled campaign');
 if(b.s.won){
  wins++;
  assert.equal(b.s.direct+b.s.friendly+b.s.retreat,fronts[site].waves.reduce((a,b)=>a+b));
  assert.ok(energy>0)
 }
 console.log({site,seed,won:b.s.won,seconds:t/30|0,specials:energy})
}
assert.ok(wins>=8);

