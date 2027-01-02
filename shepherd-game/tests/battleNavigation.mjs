import assert from 'node:assert/strict';
import {terrainPitch} from '../battleFollow.js';
import {fitScale,mapEdge,projectMap,alertLight} from '../battleMap.js';
import {ordersFor} from '../dispatch.js';
import {theatre,elevation} from '../tirza.js';
const {PI,sin,cos,abs}=Math;
const close=(a,b)=>assert(abs(a-b)<1e-7,a+' vs '+b);
// Screen up agrees with the 3D camera, for both positive and negative yaw.
for(let i=-360;i<=360;i++){
 const a=i*PI/180,forward=projectMap(sin(a),cos(a),a),right=projectMap(-cos(a),sin(a),a);
 close(forward[0],0);close(forward[1],-1);close(right[0],1);close(right[1],0);
 const [x,y,out]=mapEdge(400*sin(a),400*cos(a),135,75);
 assert(out&&abs(x)<=135.0001&&abs(y)<=75.0001);
 close(x*cos(a)-y*sin(a),0);
 assert(x*sin(a)+y*cos(a)>0);
 const scale=fitScale(862,504,260,525,a);
 for(const s of [1,-1])for(const t of [1,-1]){
  const [x,y]=projectMap(s*130,t*262.5,a);
  assert(abs(x*scale)<=431.0001&&abs(y*scale)<=252.0001)
 }
}
for(const hz of [20,30,60,144])for(const unit of [1,40]){
 const track=terrainPitch(),h={x:0,z:0},floor=(x,z)=>z*.38;
 const up=track(0,h,0,.38,floor,unit);
 assert(up>=.10&&up<.19);
 h.y=190;h.mounted=true;
 close(up,track(1/hz,h,0,.38,floor,unit));
 let last=up;
 for(let j=0;j<3*hz;j++){
  const p=track(1/hz,h,PI,.38,floor,unit);
  assert(abs(p-last)<=.741/hz);last=p
 }
 assert(last>.63&&last<=.71);
 const plain=terrainPitch();close(plain(0,h,0,.53,(x,z)=>z*.008,unit),.53);
 assert(plain(.1,h,PI,.98,(x,z)=>z*10,unit)<=.98)
}
const h={x:177,z:-376};
assert(terrainPitch()(0,h,PI/2,.38,elevation)>.51);
assert(terrainPitch()(0,h,-PI/2,.38,elevation)<.16);
const sim=theatre(),nav=ordersFor(sim),{sites,state,carts}=sim;
nav.accept('orders',1);assert.equal(nav.current().point,sites[5]);
nav.accept('incoming',1,{...sites[7]});assert.equal(nav.current().point,sites[5]);
nav.accept('cartHit',3,carts[2]);carts[2].x+=20;
assert.equal(nav.current().point,carts[2]);
state.time+=13;nav.accept('melee',1,sites[4]);assert.equal(nav.current().point,carts[2]);
nav.accept('flagHit',3,sites[0]);assert.equal(nav.current().point,sites[0]);
state.time+=43;assert(!nav.current());
nav.accept('incoming',1,{...carts[1],key:'carts',id:8});assert.equal(nav.current().point,carts[1]);
nav.accept('signal',2);assert.equal(nav.current().point,sites[2]);sites[2].ours=true;assert(!nav.current());
nav.accept('chiefs',3,sim.bosses[1].s);assert.equal(nav.current().point,sim.bosses[1]);
sim.bosses[1].hp=0;assert(!nav.current());
nav.accept('ambush',2,sim.squads[83]);sim.squads[83].n=0;assert(!nav.current());
console.log('Pitch, 721 headings, overview fit, moving targets and alert priorities passed')

// A cart dispatch stays selected for a long approach. At the target,
// dismiss the pointer and let the next report take over.
const trip=theatre(),guide=ordersFor(trip);
guide.accept('cartHit',3,trip.carts[0]);
for(let i=0;i<10;i++){
 trip.h.x-=12;trip.state.time+=6;guide.accept('open',1,trip.sites[7]);
 assert.equal(guide.current().point,trip.carts[0])
}
Object.assign(trip.h,{x:trip.carts[0].x,z:trip.carts[0].z});
assert(!guide.current());

let peaks=0;
for(let i=1;i<420;i++){
 const v=alertLight(i/100);
 if(v>alertLight((i-1)/100)&&v>alertLight((i+1)/100)&&v>.9)peaks++;
 close(alertLight(i/100,true),.92)
}
assert.equal(peaks,3);assert.equal(alertLight(4.2),0);assert.equal(alertLight(6,true),0);
console.log('Long approach and three 1.4-second marker pulses with reduced motion passed')
