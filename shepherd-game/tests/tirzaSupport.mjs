import assert from 'node:assert/strict';
import {theatre,dist} from '../tirza.js';
import {ordersFor} from '../dispatch.js';

const run=(b,seconds)=>{for(let i=0;i<seconds*30;i++)b.tick(1/30)};
function isolate(s,keep){
 for(const u of s.units)if(!u.boss&&!keep(u)){u.hp=0;u.s.n--}
 Object.assign(s.h,{x:7,z:-180});
}
function strike(s,u,v){
 Object.assign(u,{x:v.x+.35,z:v.z,stun:0,target:v,wind:.37,span:1,struck:false,lag:.08});
 s.tick(1/30)
}
// Use actual melee impacts to distinguish line troops from convoy guards.
for(const escort of [false,true]){
 const s=theatre(),guard=s.units.find(u=>u.post===0);
 const fighter=escort?guard:s.squads[120].men.find(u=>u.range<=3);
 const enemy=s.squads[79].men.find(u=>u.range<=3);
 isolate(s,u=>u===fighter||u===enemy||u===guard);
 Object.assign(enemy,{x:guard.x,z:guard.z+1,stun:5});
 strike(s,fighter,enemy);
 assert.equal(enemy.max-enemy.hp,escort?19:14)
}
// A soldier absorbs his own blow; the next direct attack hits only the cart.
// One or two wrecks do not move, heal, attract orders or end the battle.
{
 const events=[],s=theatre(null,(k,l,item)=>events.push(k));
 const q=s.squads[79].men.find(u=>u.range<3),g=s.units.find(u=>u.post===0);
 isolate(s,u=>u===q||u===g);
 const c=s.carts[0];strike(s,q,g);
 assert(g.hp<g.max);assert.equal(c.hp,c.max);
 const orders=ordersFor(s);orders.accept('cartHit',3,c);
 s.sites[1].ours=true;
 for(let i=0;i<2;i++){
  const v=s.carts[i];v.hp=1;strike(s,q,v);assert.equal(v.hp,0);
  run(s,.2);assert(!s.state.result);assert(g.wagon.hp>0)
 }
 assert(!orders.current());
 assert.equal(events.filter(k=>k==='cartDown').length,2);
 assert.equal(orders.accept('melee',1,{key:'carts',x:c.x,z:c.z}).point,s.carts[2]);
 const restored=theatre(JSON.parse(JSON.stringify(s.save())));
 restored.state.time=50;
 const [a,b,d]=restored.carts;
 Object.assign(restored.h,{x:a.x,z:a.z});run(restored,2);
 assert.equal(a.hp+b.hp,0);assert(!a.running&&!b.running&&d.travel>0);
 assert.equal(dist(a,c),0);assert(!restored.state.result);
 d.hp=1;d.blockUntil=0;d.hit=0;
 strike(restored,restored.units[q.id],d);
 assert.equal(restored.state.result?.cause,'cartLost');
}
// The escort leaves its post to intercept a raider beyond the old 5.5 m
// radius. David is far away and no other allied units can deal the damage.
{
 const s=theatre(),guard=s.units.find(u=>u.post>=12&&u.post<30&&u.range<3);
 const c=guard.wagon,q=s.squads[79].men.find(a=>a.range<=3);
 isolate(s,u=>u===q||u===guard);
 Object.assign(guard,{x:c.x,z:c.z,cool:0});
 Object.assign(q,{x:c.x+12,z:c.z,cool:99});
 const home={x:guard.x,z:guard.z};
 let excursion=0;
 for(let i=0;i<180;i++){s.tick(1/30);excursion=Math.max(excursion,dist(home,guard))}
 assert(excursion>5);assert(q.hp<q.max);assert.equal(s.state.kills,0)
}
// Mobile escorts patrol different wagons while close guards stay with each.
{
 const s=theatre();isolate(s,u=>!!u.wagon);
 const rovers=s.units.filter(u=>u.post>=30),sets=rovers.map(()=>new Set());
 for(let j=0;j<26;j++){
  run(s,1);
  rovers.forEach((u,i)=>sets[i].add(u.wagon.id));
  for(const c of s.carts)assert(s.units.filter(u=>u.post<12&&u.wagon===c&&dist(c,u)<5).length>=3)
 }
 assert(sets.every(v=>v.size===3))
}
// Two fronts, no David and no other defenders. Two separate response
// companies must physically arrive, strike and reduce enemy HP.
{
 const events=[],s=theatre(null,(k,l,p)=>events.push(k));
 const pairs=[[145,79,0],[146,3,3]];
 isolate(s,u=>pairs.some(([a,b])=>u.s.id===a||u.s.id===b));
 for(const [a,b,index] of pairs){
  const p=s.sites[index];
  for(const u of s.squads[a].men){u.x=p.x+43+u.dx;u.z=p.z+u.dz}
  for(const u of s.squads[b].men){u.x=p.x+u.dx;u.z=p.z+u.dz;u.stun=60}
 }
 run(s,.5);
 assert.deepEqual(pairs.map(([a])=>s.squads[a].aid),[0,3]);
 run(s,16);
 assert(events.includes('support'));assert.equal(s.state.kills,0);
 for(const [a,b,index] of pairs){
  assert(s.squads[a].men.some(u=>dist(u,s.sites[index])<12&&u.cycle>0));
  assert(s.squads[b].men.some(u=>u.hp<u.max))
 }
}
// After the reserve takes losses idle line companies can take separate calls.
{
 const s=theatre();
 isolate(s,u=>[120,121,79,3].includes(u.s.id));
 for(const [a,b,i] of [[120,79,0],[121,3,3]]){
  const p=s.sites[i];
  for(const u of s.squads[a].men){u.x=p.x+43+u.dx;u.z=p.z+u.dz}
  for(const u of s.squads[b].men){u.x=p.x+u.dx;u.z=p.z+u.dz}
 }
 run(s,.5);
 assert.deepEqual([s.squads[120].aid,s.squads[121].aid],[0,3]);
 const restored=theatre(s.save());run(restored,.5);
 assert.deepEqual([restored.squads[120].aid,restored.squads[121].aid],[0,3])
}
// A surviving garrison of 720 must not block the next wave after a rout.
{
 const s=theatre();
 isolate(s,u=>u.ally||!u.s.local);
 run(s,6);
 assert.equal(s.squads.filter(g=>!g.ally&&g.local&&g.n>0).length,1)
}
// Upgrade a 3.50.7 game without reviving a casualty or losing its convoy.
{
 const before=theatre();run(before,.2);const save=before.save();
 save.hp.length=5760;save.groups.length=144;save.escorts.length=12;
 delete save.watch;save.hp[4800]=0;save.state.carts[1].hp=2222;
 const b=theatre(save);
 assert.equal(b.allies(),1659);assert.equal(b.units[4800].hp,0);assert.equal(b.carts[1].hp,2222);
 assert(b.units.slice(5760).every(u=>u.hp>0));assert.equal(b.units.filter(u=>u.wagon).length,48)
}
// Old 40-man wave offsets must not leak HP or an escort job into the next wave.
{
 const save=theatre().save(),slot=168*40+5;
 save.hp=Array(6760).fill(140);
 save.groups[168].local=true;
 save.hp[slot]=31;save.hp[slot+1]=0;save.xy[slot]=[34,-280,1];
 save.escorts[20]=slot;save.escorts[21]=slot+20;
 const b=theatre(save),u=b.squads[168].men[5];
 assert.equal(b.allies(),1659);
 assert.equal(u.hp,31);assert.equal(u.post,20);
 assert.deepEqual([u.x,u.z,u.yaw],[34,-280,1]);
 assert.equal(b.squads[168].men[6].hp,0);
 assert.equal(b.save().escorts[21],null);
 const resumed=theatre(b.save());
 assert.deepEqual(resumed.save().hp,b.save().hp);
 assert.deepEqual(resumed.save().escorts,b.save().escorts)
}
console.log('Line and escort damage, convoy losses, save upgrades, patrols, interception and independent relief passed');
