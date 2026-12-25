import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {followPivot,cinema} from '../lens.js';
import {buildJericho,site} from '../jericho.js';
import {dryStone,scatter} from '../flints.js';
import {ground,waterAt} from '../geography.js';
import {inHarod} from '../north.js';
import * as rift from '../travel.js';

for(const fps of [24,30,60,120]){
 const track={},p=new T.Vector3();
 followPivot(track,p,.1,true);p.x=45;
 for(let j=0;j<fps;j++)followPivot(track,p,1/fps,true);
 assert(Math.abs(track.trackingPivot.x-45)<.00001);
 p.set(10,3,7);assert(followPivot(track,p,.016,false).equals(p));
 p.x=220;assert(followPivot(track,p,.016,true).equals(p));
}
for(const mobile of [false,true]){
 const world=new T.Scene(),walls=[],p=new T.Vector3(site.x,ground(site.x,site.z),site.z);
 const ruins=buildJericho(world,ground,(...args)=>walls.push(args),mobile);
 ruins.update(p,false);assert(ruins.contains(p)&&ruins.root.visible);assert(walls.length>100);
 const blocked=(x,y,z)=>walls.some(([u,v,w,d,a,kind,b,t])=>{
    const c=Math.cos(a),s=Math.sin(a);
    return y<t&&y+60>b&&Math.abs((x-u)*c-(z-v)*s)<w*.5+13&&Math.abs((x-u)*s+(z-v)*c)<d*.5+13;
 });
 for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]])for(let k=0;k<=640;k+=2){
   const x=p.x+dx*k,z=p.z+dz*k;
   assert(!blocked(x,ground(x,z),z)&&!rift.outside(x,z)&&!rift.depth(x,z),'breach '+[x,z]);
 }
 ruins.update({x:0,z:0},false);assert(!ruins.root.visible);
 const field=scatter(world,mobile,blocked);
 let checked=0;
 for(const [x,z] of [[8100,410],[16100,50],[17800,-750],[16450,1700],[6000,-28500],[4011,-28345],[575,-8000],[800,-12580],[8280,-24400]]){
   field.update(x,z,200);
   const n=field.batch.count;
   assert(n>0&&n<=(mobile?49:81));
   for(let j=0;j<n;j++){
     const q=field.slots[j].position;
     assert(dryStone(q.x,q.z)&&!waterAt(q.x,q.z)&&!rift.depth(q.x,q.z)&&!inHarod(q.x,q.z));checked++;
   }
   const pos=field.slots[0].position.clone(),id=field.slots[0].id;
   const hit=field.collect(pos,100,300);assert.equal(hit.id,id);
   assert.equal(field.collect(pos,100,320),null);
   field.update(x,z,400);
   assert(!field.slots.slice(0,field.batch.count).some(o=>o.id===id));
   field.update(x,z,90500);assert.equal(field.batch.count,n);
   assert(field.slots.slice(0,n).some(o=>o.id===id));
 }
 console.log(mobile?'Mobile':'PC',walls.length,'wall segments, four clear lanes,',checked,'dry placements');
 const camera=new T.PerspectiveCamera(55,1,.75,36500);
 for(const hdr of [true,false]){
   const calls=[];
   const renderer={extensions:{has:()=>hdr},info:{autoReset:true},getDrawingBufferSize:s=>s.set(1600,900),
    render:()=>calls.push('draw'),setRenderTarget:()=>{},copyFramebufferToTexture:()=>{},compile:()=>{}};
   const lens=cinema(renderer,mobile),u=lens.uniforms;
   const state={cinematic:true,focus:210,blur:true,sun:new T.Vector3(0,.12,-1)};
   lens.warm(()=>{});lens.draw(world,camera,state,.02);assert.equal(calls.length,hdr?3:2);
   assert.equal(u.focus.value,210);assert(u.solar.value.z>0);
   lens.draw(world,camera,state,.02);assert.equal(u.pan.value,!mobile);
   state.aim=true;lens.draw(world,camera,state,.02);assert(!u.pan.value&&!u.focus.value&&!u.solar.value.z);
   state.aim=false;state.cinematic=false;state.cave=true;lens.draw(world,camera,state,.02);
   assert(u.adapt.value<.9&&!u.focus.value);
   for(let j=0;j<100;j++)lens.draw(world,camera,state,.02);
   assert(u.adapt.value>1.14);
   state.cave=false;state.hot=true;
   for(let j=0;j<100;j++)lens.draw(world,camera,state,.02);
   assert(Math.abs(u.adapt.value-1)<.001&&!u.glow.value&&!u.pan.value);
   assert(renderer.info.autoReset);
 }
}
console.log('Damping, HDR and fallback pass count, optional motion blur, focus, glare, adaptation and slow path passed');
