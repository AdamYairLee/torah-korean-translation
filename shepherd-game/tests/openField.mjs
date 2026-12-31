import assert from 'node:assert/strict';
import {campaignBattle} from '../frontBattle.js';
import {fronts} from '../fronts.js';
import {warLand} from '../warLand.js';
const effects={combo(){},slam(){},burst(){}};
for(const [site,config] of fronts.entries()){
 const enter=(record={})=>campaignBattle({site,seed:421,...record},site===4,effects,()=>{},()=>{});
 const b=enter(),{game:g,s}=b;
 const land=warLand({hide:[],ground:()=>0,stream(){}},b);
 land.locate();const start=land.origin.clone();
 const total=config.waves.reduce((a,n)=>a+n);
 assert.equal(s.reserve,0);
 assert.equal(s.issued,total);
 assert.equal(g.foes.filter(q=>q.hp>0&&!q.gone).length,total);
 assert.equal(b.stageAlly(),config.allies);
 assert.equal(g.h.max,420);
 for(const role of ['raid','left','right','line','pursue','command'])assert(g.foes.some(q=>q.role===role));
 for(const role of ['escort','wing','screen','line'])assert(s.guards.some(a=>a.role===role));
 const positions=g.foes.map(q=>[q.x,q.z]);
 b.tick(.016,{},0,false);
 assert.equal(s.report,'advance');assert(s.shock>0);
 assert(g.foes.some(q=>q.role==='raid'&&q.goal>=0));
 assert(g.foes.some(q=>q.way?.route));
 for(let j=0;j<30;j++)b.tick(1/60,{},0,false);
 assert(g.foes.every((q,i)=>Math.hypot(q.x-positions[i][0],q.z-positions[i][1])>0));
 const codes=g.foes.map(q=>q.code);
 g.h.x=1550;g.h.z=-2250;
 for(let stage=1;stage<config.waves.length;stage++){
  s.mode='clear';s.wait=0;
  b.tick(1/60,{},0,false);land.track(g.h);land.locate();
  assert.equal(s.stage,stage);assert.deepEqual(land.origin,start);
  assert.deepEqual(g.foes.map(q=>q.code),codes);
  assert.equal(g.h.x,1550);assert.equal(g.h.z,-2250);
 }
 const old=b.record();delete old.state.openField;
 old.game.foes.length=site===4?8:24;
 old.state.guards.length=site===4?2:5;
 old.state.reserve=config.allies-old.state.guards.length;
 old.game.h.hp=old.game.h.max=520;
 const converted=enter(old);
 assert.equal(converted.game.h.hp,420);
 assert.equal(converted.stageAlly(),config.allies);
 assert.equal(converted.game.foes.filter(q=>q.hp).length,total);
 console.log('Full deployment, roles, migration and continuous stages',site,total,config.allies);
}

import {timber,spindle,felloe,amphora,lash} from '../joinery.js';
let pieces=0;
function valid(geo){
 for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite));
 if(geo.index)assert(geo.index.array.every(i=>i<geo.attributes.position.count));
 assert(geo.attributes.uv.count===geo.attributes.position.count);
 geo.computeBoundingSphere();assert(geo.boundingSphere.radius>0);
 pieces++;
}
valid(timber(70,5,7,2));valid(timber(8,4,60,19,p=>{p[0]+=.002*p[2]**2}));
valid(spindle(3.2,1.4,29,8));valid(felloe(0,Math.PI/4,18,22,6,8));
amphora(valid,2,3,4);lash(valid,0,0,0,3,4);
console.log('Geometry, UVs and indices checked for',pieces,'parts');
