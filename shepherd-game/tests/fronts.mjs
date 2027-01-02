// node --experimental-default-type=module tests/fronts.mjs
import assert from 'node:assert/strict';
import {schedule,enlist,settleWar,region,fronts,rewards} from '../fronts.js';
import {campaignBattle} from '../frontBattle.js';
assert.deepEqual(fronts.map(s=>s.allies),[50,50,150,50,10]);
assert.deepEqual(fronts.map(s=>s.waves.reduce((a,b)=>a+b)),[360,300,480,360,36]);
assert.deepEqual(rewards,{camp:30,win:150,rep:30});
const clock=schedule({seed:321});
for(let k=0;k<1000;k++)assert.equal(enlist(clock,2,false),null);
const event=enlist(clock,2,true);
assert.equal(event.site,2);
assert.deepEqual(enlist(schedule(clock),0,false),event);
for(const [start,outcome,end] of [[79,false,49],[5,false,0],[93,true,100],[81,null,81]]){
 const state={respect:start,money:600};
 assert.equal(settleWar(state,outcome),end-start);assert.equal(state.respect,end);
 assert.equal(state.money,outcome===true?750:600)
}
assert.equal(region(0,0,true),-1);
assert.equal(region(5320,4000,true),4);
let wins=0;
for(let site=0;site<5;site++)for(let seed of [1023,110801]){
 const enter=x=>campaignBattle({site,seed,...x},site===4,{combo(){},slam(){},burst(){}},()=>{},()=>{});
 const trial=enter();
 trial.game.h.hp=250;trial.s.bread.push({id:5,x:trial.game.h.x,z:trial.game.h.z});
 trial.tick(1/60,{},0,false);assert.equal(trial.game.h.hp,302);assert.equal(trial.s.bread.length,0);
 trial.game.h.hp=0;trial.tick(1/60,{},0,false);assert.ok(trial.s.failed);trial.retry();
 assert.equal(trial.game.h.hp,420);assert.ok(!trial.s.failed);
 let b=enter(),t=0,m=0,yaw=3.14,energy=0,maxT=0;
 for(;t<60000&&!b.s.won&&!b.s.failed;t++){
 let {game:g,s}=b,h=g.h;
 // Prioritize raiders that have broken through the shield line.
 let target,dist=1e5,score=Infinity;
 for(const q of g.foes)if(q.hp&&!q.down){
  const d=Math.hypot(q.x-h.x,q.z-h.z),goal=s.goals[q.goal];
  const attacking=goal?.hp&&!goal.boarded&&Math.hypot(q.x-goal.x,q.z-goal.z)<127;
  const rank=d-(attacking?230:0);
  if(rank<score){score=rank;dist=d;target=q}
 }
 for(const q of s.bread)if(h.hp<=h.max-52){const d=Math.hypot(q.x-h.x,q.z-h.z);if(d<190&&(d<score||h.hp<200)){dist=d;target=q}}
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

for(const mobile of [true,false]){
 const battle=campaignBattle({site:mobile?4:3,seed:31},mobile,{combo(){},slam(){},burst(){}},()=>{},()=>{});
 const {h}=battle.game;
 const tick=keys=>battle.tick(1/60,keys,Math.PI,false);
 tick(mobile?{jump:true}:{ShiftLeft:true});
 assert.ok(h.air>0);
 for(let j=0;j<60;j++)tick({});
 assert.equal(h.air,0);
 let moves=0,last;
 for(let j=0;j<210;j++){
  tick({KeyJ:true});
  if(h.attack&&last!==h.attack)moves++;
  last=h.attack
 }
 assert.ok(moves>=5);
 for(let j=0;j<80;j++)tick({});
 assert.equal(h.attack,null);
}

// The projected terrain camera and the foot-height sampler must rotate
// together on the two bridge decks and on Jerusalem's western approach.
import {warLand} from '../warLand.js';
import {PerspectiveCamera} from '../three.module.js';
for(const [site,{waves}] of fronts.entries()){
 const s={site,stage:0},cam=new PerspectiveCamera();
 const ground=(x,z)=>.125*x-.25*z;
 let world;
 const field=warLand({inlet:{x:9110,z:-36810,halfLength:216,halfWidth:72},
  ground,stream(){},hide:[],renderTerrain(c){world=c.position.clone()}},{s});
 for(s.stage=0;s.stage<waves.length;s.stage++){
  field.locate();
  for(const [x,z] of [[0,125],[26,-192],[-20,100]]){
   cam.position.set(x,field.floor(x,z),z);
   field.draw(null,cam);
   assert.ok(Math.abs(world.y-ground(world.x,world.z))<.001);
   if(!site)assert.ok(Math.abs(world.z)<3800);
  }
 }
}

// Held J and a rapid tap may coincide with a special early in a long swing.
for(const phone of [false,true])for(const mode of ['quake','homer']){
 const b=campaignBattle({site:phone?4:0,seed:145},phone,{combo(){},slam(){},burst(){}},()=>{},()=>{});
 const g=b.game,h=g.h,keys={KeyJ:true};
 g.press('charge');b.tick(1/60,keys,Math.PI,false);
 assert.ok(h.attack.len-h.attack.time>.36);
 h.meter=100;g.press(mode);g.press('tap');
 for(let j=0;j<80&&!h.attack?.ult;j++)b.tick(1/60,keys,Math.PI,false);
 assert.equal(h.attack.mode,mode);assert.equal(h.meter,0);
 while(!h.attack.done)b.tick(1/60,keys,Math.PI,false);
 const before=h.attack.time;
 b.tick(1/60,keys,Math.PI,false);assert.ok(h.attack.time>before);
}


import {watch,gatePosts} from '../muster.js';
import {BoxGeometry,Mesh,Scene} from '../three.module.js';
const gates=gatePosts();
assert.equal(new Set(gates.map(g=>g.tag)).size,22);
assert.deepEqual(fronts.map((_,i)=>gates.filter(g=>g.site===i).length),[4,5,6,6,1]);
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const model=new Mesh(new BoxGeometry(1,100,1));
for(const phone of [true,false]){
 let loads=0;
 const sentries=watch(new Scene(),()=>0,async()=>{loads++;return model},()=>[],phone);
 for(const g of gates){
  const p={x:g.x,y:1,z:g.z},id=region(p.x,p.z,phone);
  sentries.update(.016,p,id,true);await Promise.resolve();sentries.update(.016,p,id,true);
  assert.equal(sentries.choice,g.site);assert.ok(sentries.onDuty,g.tag);
  if(!g.existing){
   const actor=sentries.sentry.getObjectByName('Gate watch '+g.tag);
   assert.ok(actor.visible&&actor.scale.y===g.height/100);
  }
  for(const [lang,join] of [['ko','참전'],['he','הצטרפות'],['en','Join']]){
   globalThis.window={ShepherdI18n:{getLanguage:()=>lang}};
   assert.ok(sentries.prompt.endsWith(join));
  }
  sentries.update(.016,p,id,false);assert.equal(sentries.prompt,'');
  sentries.update(.016,{...p,y:150},id,true);assert.ok(!sentries.onDuty);
  sentries.update(.016,{...p,z:p.z+111},id,true);assert.ok(!sentries.onDuty)
 }
 assert.equal(loads,1);
}
delete globalThis.document;delete globalThis.window;

// Both ultimate footprints sample exactly the same terrain as a cold lookup.
// The work per tick is bounded, including interruptions and sector changes.
for(const [mode,size] of [['quake',715],['homer',510]]){
 const s={site:1,stage:0},env={hide:[],stream(){}};
 const sample=(x,z)=>13*Math.sin(x*.03)-8*Math.cos(z*.04);
 let count=0;
 const hot=warLand({...env,ground(x,z){count++;return sample(x,z)}},{s});
 const cold=warLand({...env,ground:sample},{s});
 for(s.stage=0;s.stage<2;s.stage++){
  hot.locate();cold.locate();count=0;
  hot.prime({});assert.equal(count,0);
  const attack={ult:true,time:.16,contact:.66,len:1,mode};
  const h={attack,x:127,z:-49,yaw:Math.PI/2};
  for(let tick=0;tick<32;tick++){
   const prior=count;hot.prime(h);
   assert.ok(count-prior<=144);
  }
  const prior=count;
  if(s.stage===0)assert.ok(prior>0);
  else assert.equal(prior,0,"resident terrain was resampled during a same-map objective");
  attack.done=true;hot.prime(h);assert.equal(count,prior);
  for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){
   const x=157+size*i/24,z=-49+size*j/24;
   assert.equal(hot.floor(x,z),cold.floor(x,z));
  }
  assert.equal(hot.floor(1710,-1500),cold.floor(1710,-1500));
 }
}

// Returning to the palace stows the encounter. A different guard must
// neither launch it nor overwrite progress from the previous front.
for(const site of [0,1,2,3,4]){
 const entry={site,id:33,seed:74,version:2,state:{stage:1},camYaw:-1.8,pitch:.38};
 const home=schedule(JSON.parse(JSON.stringify({suspended:{[site]:entry}})));
 assert.equal(enlist(home,site,false),null);
 const other=(site+1)%5;
 assert.equal(enlist(home,other,true).site,other);
 home.active=null;
 const loaded=schedule(JSON.parse(JSON.stringify(home)));
 assert.deepEqual(enlist(loaded,site,true),entry);
 assert.equal(loaded.suspended[site],undefined)
}
