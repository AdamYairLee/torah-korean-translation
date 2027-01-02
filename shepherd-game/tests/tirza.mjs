import assert from 'node:assert/strict';
import {theatre,dist,river,elevation} from '../tirza.js';
const messages=[];
const make=()=>theatre(undefined,(k,n,v)=>messages.push([k,n,v]));
const run=(s,seconds,keys)=>{for(let j=0;j<Math.round(seconds*30);j++)s.tick(1/30,keys)};
const go=(s,u,dx=0,dz=0)=>{s.h.x=u.x+dx;s.h.z=u.z+dz};
function isolated(){
 const s=make();
 for(const u of s.units)if(!u.boss){u.hp=0;u.s.n--}
 return s
}
{
 const s=make();
 assert.equal(s.squads.length,169);
 assert.deepEqual([0,1,2].map(team=>s.units.filter(u=>u.team===team).length),[3000,1800,1660]);
 assert.equal(s.units.filter(u=>u.captain).length,16);
 assert.equal(s.bosses.length,2);
 assert.equal(s.bosses[1].giant,true);
 assert.equal(s.squads.filter(a=>a.depart===0).length,48);
 assert.equal(s.allies(),1660);
 assert.equal(s.units.length,6460);
 assert.equal(s.units.filter(u=>u.ally&&u.s.local).length,720);
 const waves=s.squads.slice(154);
 assert.equal(waves.length,15);
 assert(waves.every((g,i)=>g.n===20&&g.depart===38+i*48));
 assert.equal(waves.filter(g=>g.mobileReserve).length,5);
 s.press('call');run(s,.7);s.press('ride');assert(s.h.mounted);
 run(s,1,{KeyW:true});assert(s.h.x>215);assert.equal(dist(s.h,s.state.camel),0);
 s.press('ride');assert(!s.h.mounted);
 run(s,2,{KeyJ:true});
 const before=JSON.parse(JSON.stringify(s.save()));
 const a=theatre(before);assert.equal(a.h.hp,s.h.hp);assert.equal(a.state.kills,s.state.kills);
 assert.deepEqual(a.save().hp,before.hp);
 assert.deepEqual(a.bosses.map(b=>b.s.id),[74,119]);
 assert(Math.abs(elevation(river(-300),-300)-elevation(river(-580),-580))>1);
}
{
 const s=isolated(),p=s.sites[3];
 go(s,p);run(s,4);
 assert(p.ours);assert(messages.find(v=>v[0]==='capture'));
 s.state.time=1132;go(s,s.sites[2]);run(s,5);assert(s.sites[2].ours);
 s.state.bread.push({life:1,x:0,z:0});run(s,1.2);assert.equal(s.state.bread.length,0)
}
{
 const s=isolated(),g=s.bosses[1];
 go(s,g,0,3);run(s,3.2);
 assert.equal(s.h.hp,264);
 const ally=s.squads[120].men[0];ally.hp=400;ally.s.n++;ally.s.x=ally.x=g.x;ally.s.z=ally.z=g.z+3;
 run(s,3.4);assert(ally.hp<=88,'giant sweep hits allied guard');
}
{
 const s=isolated();s.state.kills=999;
 for(const u of s.bosses){
  go(s,u,0,2);u.hp=1;s.h.energy=100;s.press('quake');run(s,2)
 }
 assert(s.state.result.won);assert.equal(s.state.kills,s.state.result.kills);
 assert.equal(messages.filter(m=>m[0]==='thousand').length,1);
 const t=s.state.time;run(s,4);assert.equal(t,s.state.time)
}
for(const cause of ['cartLost','flagLost','fallen']){
 const s=isolated(),g=s.bosses[1];
 if(cause==='fallen'){s.h.hp=1;go(s,g,0,2)}
 else{
  const o=cause==='cartLost'?s.carts[0]:s.sites[0];o.hp=1;
  const u=s.squads[cause==='cartLost'?78:23].men[0];
  s.state.time=cause==='flagLost'?1550:180;
  u.hp=99;u.s.n++;u.s.local=true;u.s.x=u.x=o.x;u.s.z=u.z=o.z;
  if(cause==='flagLost')u.s.route=1;
  else s.carts[1].hp=s.carts[2].hp=0;
 }
 run(s,6);
 assert.equal(s.state.result?.cause,cause)
}
console.log('Tirza roster, riding, persistence, capture, combat, milestones, win and loss checks passed');
