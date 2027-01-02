import assert from 'node:assert/strict';
import {battleFollow,blocksSight} from '../battleFollow.js';
import {theatre,dist,elevation} from '../tirza.js';
import {river,constrain,bounds} from '../tirzaField.js';
import {ground} from '../geography.js';
import {campaignBattle} from '../frontBattle.js';
const {abs,PI}=Math;
const lens={x:0,y:85,z:-200},hero={x:0,z:0,ground:0};
assert(blocksSight(lens,hero,{x:3,z:-160,ground:0}));
assert(!blocksSight(lens,hero,{x:3,z:80,ground:0}));
assert(!blocksSight(lens,hero,{x:49,z:-160,ground:0}));
for(const hz of [20,30,60,144]){
 for(const [code,angle] of [['KeyD',-PI/2],['KeyS',PI],['KeyA',PI/2],['KeyW',0],['pad',-PI/2]]){
  const ctrl=battleFollow(0),keys=code==='pad'?{axisX:1}:{[code]:true,KeyJ:true};
  let prev=0;
  for(let i=0;i<hz*3;i++){
   const yaw=ctrl.step(1/hz,keys,{yaw:0,attack:{mode:'spin'}});
   assert(abs(yaw-prev)<=5.501/hz);prev=yaw;
  }
  assert(abs(abs(prev)-abs(angle))<.01);
  if(angle!==PI)assert(abs(prev-angle)<.01);
  assert(abs(Math.sin(keys.motionYaw))<.01)
 }
}
for(const site of [0,1,2,3,4]){
 const sim=campaignBattle({site,seed:200},site===4,{combo(){},slam(){},burst(){}},()=>{},()=>{});
 const h=sim.game.h,ctrl=battleFollow(0),keys=site===4?{axisX:1,KeyJ:true}:{KeyD:true,KeyJ:true};
 const x=h.x,z=h.z;let yaw=0;
 for(let i=0;i<90;i++){yaw=ctrl.step(1/60,keys,h);sim.tick(1/60,keys,keys.motionYaw,false)}
 assert(abs(yaw+PI/2)<.01);assert(Math.hypot(h.x-x,h.z-z)>20);assert(h.hp>0)
}
const msgs=[],s=theatre(null,k=>msgs.push(k)),deployed=s.squads.filter(g=>g.local),first=deployed.flatMap(g=>g.men);
assert.equal(first.length,1520);assert.equal(first.filter(u=>u.ally).length,320);
assert.equal(first.filter(u=>u.s.hidden).length,80);
let min=Infinity,steep=0;
for(const [i,p] of first.entries()){
 assert(p.x<river(p.z));assert(p.x>bounds.left&&p.z>bounds.north&&p.z<bounds.south);
 assert.equal(elevation(p.x,p.z),ground(p.x*40,p.z*40)/40);
 const v={...p};constrain(v);assert(dist(p,v)<.01);
 const g=Math.hypot(elevation(p.x+.5,p.z)-elevation(p.x-.5,p.z),elevation(p.x,p.z+.5)-elevation(p.x,p.z-.5));if(g>.57736)steep++;
 for(let j=0;j<i;j++)min=Math.min(min,dist(first[j],p))
}
console.log('Initial clearance',min,'steep slots',steep);
assert(min>=1.05&&steep===0);
const styles=new Set(),attacking=new Set();
for(let i=0;i<240;i++){
 s.tick(1/30,{KeyJ:true});
 for(const u of s.local)if(u.wind){styles.add(u.move);attacking.add(u.team)}
}
assert(styles.size>=4&&attacking.size===3);assert(msgs.some(k=>['incoming','melee','open'].includes(k)));
const save=s.save(),resume=theatre(save);
assert.equal(resume.squads.filter(q=>q.local).length,38);assert.deepEqual(resume.save().hp,save.hp);
resume.h.x=80;resume.h.z=-465;resume.tick(.03);assert(!resume.squads.some(q=>q.hidden));
delete save.state.field;save.state.h.x=820;save.state.h.z=322;
const migrated=theatre(save);
assert(migrated.h.x<245&&migrated.h.z<-170);assert.deepEqual(migrated.save().hp,save.hp);
const test=theatre();test.h.energy=100;
for(const u of test.squads[9].men){u.hp=1;u.x=test.h.x+1;u.z=test.h.z+.1}
test.press('quake');for(let j=0;j<30;j++)test.tick(1/30);
assert(test.state.kills>0&&test.state.kills<=9);
console.log('Shomron deploy, ambush, combat phases, save migration, bounded hits and follow passed')
