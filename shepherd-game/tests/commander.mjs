import assert from 'node:assert/strict';
import {campaignBattle} from '../frontBattle.js';
import {clips} from '../warBand.js';
assert(clips.includes('sweep'));
const fx={combo(){},slam(){},burst(){}};
function trial(heroFirst){
 const b=campaignBattle({site:4,seed:43},true,fx,()=>{},()=>{},false);
 const {s,game}=b, {h,foes}=game;
 const leader=foes.at(-1);
 for(const q of foes)if(q!==leader){q.gone=true;q.hp=0}
 for(const a of s.guards)a.hp=0;
 const [a,c,rear,far]=s.guards;
 Object.assign(leader,{x:0,z:0,yaw:0,cool:0,plan:0,mode:'hunt'});
 Object.assign(h,{x:0,z:heroFirst?44:78,protect:0});
 for(const [guard,x,z] of [[a,-20,56],[c,65,39],[rear,0,-84],[far,0,154]]){
  Object.assign(guard,{x,z,hp:140,timer:9,swing:5});
 }
 b.tick(1/60,{},0,false);
 assert.equal(leader.mark,heroFirst?-1:a.id);
 assert.equal(leader.mode,'strike');
 // Isolate the impact. Hold four guards at known angles and distances.
 Object.assign(leader,{x:0,z:0,yaw:0,timer:.674*1.42});
 Object.assign(s,{think:1});
 for(const [guard,x,z] of [[a,-20,56],[c,65,39],[rear,0,-84],[far,0,154]])Object.assign(guard,{x,z});
 b.tick(1/60,{},0,false);
 assert.equal(leader.clip,'sweep');
 assert.equal(a.hp,36);assert.equal(c.hp,68);
 assert.equal(rear.hp,140);assert.equal(far.hp,140);
 assert.equal(h.hp,368);
 for(let i=0;i<8;i++)b.tick(1/60,{},0,false);
 assert.equal(a.hp,36);assert.equal(c.hp,68);assert.equal(h.hp,368);
}
trial(true);trial(false);
console.log('Commander selects the closest fighter, sweeps once, spares rear and distant guards');

// A flanker touching the outside wagon must not walk into its drawbar
// forever while trying to reach the middle wagon.
{
 const b=campaignBattle({site:1,seed:1023},false,fx,()=>{},()=>{},false);
 const {s,game}=b,q=game.foes[46];
 for(const a of s.guards)a.hp=0;
 for(const f of game.foes)if(f!==q){f.hp=0;f.gone=true}
 const cart=s.goals[0];
 Object.assign(q,{x:cart.x-37,z:cart.z-65,turned:true,role:'left',detachment:0,mode:'hunt'});
 b.tick(1/60,{},0,false);assert.equal(q.goal,0);
}
