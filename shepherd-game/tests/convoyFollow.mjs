import assert from 'node:assert/strict';
import {battleFollow,viewBearing} from '../battleFollow.js';
import {projectMap} from '../battleMap.js';
import {campaignBattle} from '../frontBattle.js';
import {theatre,dist} from '../tirza.js';
const {abs,PI,sin,cos}=Math;
const local=(site,save={})=>campaignBattle({site,seed:1023,...save},site===4,{combo(){},slam(){},burst(){}},()=>{},()=>{},false);
const step=(b,n,k={})=>{for(let i=0;i<n;i++)b.tick(1/60,k,0,false)};
// Hold J and change heading on the seam. Read the actual lagging lens,
// including dropped frames. A direction straight ahead stays at 12 o'clock.
for(const rate of [20,30,60,90,144]){
 const ctrl=battleFollow(PI-.15),h={attack:{},yaw:0},keys={KeyA:true,KeyJ:true};
 let angle=PI-.15,display=angle,eye={x:1-sin(angle)*8,z:3-cos(angle)*8},aim={x:0,z:0};
 for(let i=0;i<rate*2;i++){
  ctrl.look(0); // zero-delta pointer lock notices must not stall a turn
  const a=ctrl.step(1/rate,keys,h);
  assert(abs(a-angle)<=3.051/rate);
  angle=a;
  if(i%5===4)continue;
  aim.x=1+sin(a)*1.5;aim.z=3+cos(a)*1.5;
  eye.x+=(1-sin(a)*8-eye.x)*(1-Math.exp(-11/rate));
  eye.z+=(3-cos(a)*8-eye.z)*(1-Math.exp(-11/rate));
  const next=viewBearing(eye,aim,display);
  assert(abs(next-display)<.55);
  display=next;
  const [x,y]=projectMap(aim.x-eye.x,aim.z-eye.z,display);
  assert(abs(x)<1e-7&&y<0)
 }
 assert(abs(display-1.5*PI+.15)<.002);
 assert.equal(viewBearing(eye,eye,display),display);
 for(let i=0;i<rate;i++){
  h.yaw=i%2?PI:0;
  assert(abs(ctrl.step(1/rate,{KeyJ:true},h)-angle)<.002)
 }
}
console.log('Five camera rates, delayed lens, wrap, skipped renders and stationary melee passed');
for(const site of [0,1,2,3,4]){
 const walk=local(site),run=local(site),p=run.game.h,z=p.z;
 step(walk,18,{KeyW:true});step(run,18,{KeyW:true,Space:true});
 assert(p.z-z>(walk.game.h.z-z)*1.2&&!p.air);
 step(run,2,{KeyW:true,Space:true,KeyJ:true});
 assert(p.running&&p.attack&&!p.air);
 for(const key of ['ShiftLeft','ShiftRight','jump']){
  const b=local(site);step(b,2,{[key]:true});assert(b.game.h.air>0)
 }
}
for(const site of [0,1,4]){
 const b=local(site);
 if(site===0){b.s.mode='clear';b.s.wait=0}
 b.game.h.x=-850;b.game.h.z=620;
 step(b,2);
 const members=b.s.guards.filter(a=>a.wagon>=0);
 for(const g of b.s.goals)assert.equal(members.filter(a=>a.wagon===g.slot&&dist(a,g)<130).length,2);
 // Isolate the actual first enemy and the cart, away from David.
 for(const q of b.game.foes){q.hp=0;q.gone=true}
 const u=members[0],g=b.s.goals[u.wagon],q=b.game.foes[0];
 Object.assign(q,{x:u.x,z:u.z+42,hp:220,gone:false,role:'raid',cool:0,kind:2});
 b.s.think=0;step(b,150);assert(q.hp<220,"protected site "+site+" target "+u.target+" hp "+q.hp);
 const c=local(site,b.record());
 assert.equal(c.s.goals[g.slot].hp,g.hp);
 for(const a of members)assert.equal(c.s.guards[a.id].wagon,a.wagon)
}
console.log('Five movement sets, jump keys, on-foot attacks and three local escort missions passed');
const big=theatre(),escorts=big.units.filter(u=>u.wagon);
assert.equal(escorts.length,48);
for(const c of big.carts){
 assert.equal(escorts.filter(a=>a.wagon===c).length,16);
 assert.equal(escorts.filter(a=>a.post<12&&a.wagon===c&&dist(a,c)<3).length,4)
}
big.state.time=49;
for(let i=0;i<75;i++)big.tick(.04,{KeyW:true,Space:true},0);
assert(big.h.running&&!big.h.air&&big.carts.every(c=>c.travel>1));
assert(escorts.filter(a=>a.post<12).every(a=>dist(a,a.wagon)<4));
big.press('jump');big.tick(.02,{},0);assert(big.h.air>0);
const resume=theatre(big.save());
assert(!resume.h.running);
assert.deepEqual(resume.units.filter(u=>u.wagon).map(u=>u.id),escorts.map(u=>u.id));
console.log('Shomron moving posts, sprint, jump and restore passed');
