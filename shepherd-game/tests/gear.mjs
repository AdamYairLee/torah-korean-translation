import {stoneMesh} from "../flints.js";
// node tests/gear.mjs -- project the real view rigs and exercise the music
// clock without WebGL, a browser or a sound device.
import assert from "node:assert/strict";
import {equipment} from "../shaftArt.js";
import {wares} from "../attire.js";
import * as T from "../three.module.js";
import {viewHands,makeGuide,equipDavid,forkMuzzle,openingHarp} from "../gear.js";
import {songs,recital,harpMotion,phrase} from "../kinnor.js";
const group=()=>new T.Group();
const root=group(),grip=group(),spin=group(),stone=stoneMesh(3.9,false);
root.name="View";grip.add(spin);spin.add(stone);stone.position.y=-42;
const pose=viewHands(root,grip,spin,stone);
const cam=new T.PerspectiveCamera(43,1.6,.75,20000);
cam.add(root);cam.updateMatrixWorld();
const point=o=>o.getWorldPosition(new T.Vector3());
for(const fps of [24,60,120]){
  let top=false;
  for(let n=0;n<fps*2;n++){
    const before=point(stone);
    pose(1/fps,cam,false,true,.75,true,false,0);
    const p=point(stone),ndc=p.clone().project(cam);
    assert(Math.abs(ndc.x)<1 && Math.abs(ndc.y)<1);
    if(before.y>3 && p.y>3){
      assert(p.z<before.z && p.x<before.x);
      top=true;
    }
  }
  assert(top);
}
pose(.016,cam,true,true,.01,true,false,0);
const pouch=root.getObjectByName("Sling pouch");
const start=point(pouch);
pose(.016,cam,true,true,1,true,false,0);
assert(point(pouch).z>start.z+5);
for(const band of root.getObjectByName("Fork").children.filter(o=>o.name==="Band")){
  assert(band.localToWorld(new T.Vector3(0,.5,0)).distanceTo(point(pouch))<1e-5);
}
pose(.13,cam,true,false,0,true,false,0);
assert(point(pouch).z<start.z);
const scene=group(),guide=makeGuide(scene);
const origin=forkMuzzle(cam);
for(const aspect of [4/3,16/9,2.2])for(const fov of [43,44,59,68]){
  cam.aspect=aspect;cam.fov=fov;cam.updateProjectionMatrix();
  for(const charge of [0,.5,1]){
    pose(1/30,cam,true,true,charge,true,false,0);
    cam.updateMatrixWorld(true);
    const muzzle=forkMuzzle(cam).project(cam);
    assert(Math.abs(muzzle.x)<1e-6&&Math.abs(muzzle.y+.54)<1e-6);
    assert(Math.abs(point(pouch).project(cam).x)<1e-6);
    const p=new T.Vector3();
    root.getObjectByName("Fork").traverseVisible(o=>{
      if(!o.isMesh)return;
      const vertices=o.geometry.attributes.position;
      for(let i=0;i<vertices.count;i++){
        p.fromBufferAttribute(vertices,i).applyMatrix4(o.matrixWorld).project(cam);
        assert(p.y<-.38,"Hand or fork occludes the sight");
      }
    });
  }
}
for(const speed of [390,512,745]){
  const velocity=new T.Vector3(1,.12,-2).normalize().multiplyScalar(speed);
  guide(cam,{origin,velocity},(a,p)=>p.y<0&&p.z< -100);
  const path=scene.children[0].geometry;
  for(let i=0;i<path.drawRange.count-1;i++){
    const time=i/64;
    const p=origin.clone().addScaledVector(velocity,time);p.y-=60*time*time;
    assert(new T.Vector3().fromBufferAttribute(path.attributes.position,i).distanceTo(p)<.001);
  }
}
guide(cam,null);assert(!scene.children[0].visible);
// A pre-mixed piece must keep its beat through long rendering gaps. Check
// the seven string highlights against the audio clock, not the game clock.
const loops=[],buffers=[];
const ctx={currentTime:0,state:"running",createGain:()=>({connect(){},disconnect(){},
  gain:{setValueAtTime(){},linearRampToValueAtTime(){}}}),
  createBuffer(ch,n,rate){
    const samples=new Float32Array(n);
    buffers.push(samples);
    return {duration:n/rate,getChannelData:()=>samples};
  },
  createBufferSource(){
    const node={connect:g=>g,disconnect(){},start(s){this.startAt=s;},
      stop(s){this.stopAt=s;}};
    loops.push(node);return node;
  }};
const body=group(),staff=group(),rod=group(),play=equipDavid(body,{},[],staff,rod,()=>0);
const step=idle=>play({idle,dt:1/30,swing:0,ctx,out:{},phase:0});
const harp=body.getObjectByName("Kinnor");
step(11.9);assert(staff.visible&&!harp.visible);
step(12.02);assert(!staff.visible&&harp.visible);
assert(Math.abs(loops[0].startAt-.8)<1e-6);
assert(loops[0].loop && loops[0].buffer.duration===11.36);
const strings=harp.children.filter(m=>m.material.color.getHex()===0xffe5af);
assert.equal(strings.length,7);
const melody=[0,2,4,5,4,null,3,2,1,3,5,6,5,null,4,2,0,2,4,6,5,4,3,null,1,3,2,1,0,null,null,null];
for(const j of melody.keys()){
  ctx.currentTime=loops[0].startAt+j*.355+.021;
  step(13+j*.023);
  const glowing=strings.findIndex(s=>s.material.emissive.getHex()!==0);
  assert.equal(glowing,melody[j%32]??-1);
}
assert.equal(loops.length,2);
assert.equal(loops[0].stopAt,loops[1].startAt);
assert(Math.abs(loops[1].startAt-loops[0].startAt-11.36)<1e-7);
ctx.currentTime=loops[1].startAt+.02;
step(14);
assert.equal(strings.findIndex(s=>s.material.emissive.getHex()),songs[5].events[0].string);
step(0);assert(staff.visible);
assert(Math.abs(loops[1].stopAt-ctx.currentTime-.065)<1e-6);
step(12.04);body.userData.stopHarp();assert.equal(loops.at(-1).stopAt,ctx.currentTime);
assert.equal(buffers.length,3);
console.log("Game and audio clocks decoupled through stalls, rests, loop boundaries and cancellation");
// Both controllers share the same mixer. A seated song must release its
// sound bus and expose the rod for the next two-handed swing.
play({idle:14,seated:true,dt:.03,swing:0,ctx,out:{}});
assert(!staff.visible&&body.getObjectByName("Kinnor").visible);
const at=time=>{
  play({idle:0,dt:.03,swing:0,disabled:true,batTime:time,ctx,out:{}});
  assert(rod.visible&&!staff.visible&&!body.getObjectByName("Kinnor").visible);
  return new T.Vector3(0,23,0).applyQuaternion(rod.quaternion).add(rod.position);
};
const ready=at(-1),contact=at(0),follow=at(.32);
assert(ready.x>20&&follow.x< -20&&contact.z>ready.z+25&&contact.z>follow.z+25);
step(0);assert(staff.visible);assert(loops.at(-1).stopAt>ctx.currentTime);
console.log("Seated music, windup, forward contact and follow-through passed");
// Title music is driven by the audio clock, independent of render frames.
{
  let mix,started=0,stopped=0,fade=0;
  const loop={connect:g=>g,start:()=>started++,stop:at=>stopped=at,disconnect(){}};
  const stop=openingHarp({currentTime:7,createBuffer(ch,size,rate){
    assert.equal(ch,1);assert.equal(size/rate,11.36);
    mix=new Float32Array(size);return {getChannelData:()=>mix};
  },createBufferSource:()=>loop,createGain:()=>({connect(){},disconnect(){},
    gain:{setValueAtTime(){},linearRampToValueAtTime(x,at){assert.equal(x,0);fade=at;}}})},{});
  assert.equal(started,1);assert(loop.loop);
  assert(mix.some(x=>Math.abs(x)>.08)&&mix.every(x=>Math.abs(x)<1));
  stop();assert.equal(fade,7.34);assert(Math.abs(stopped-7.35)<1e-6);
  loop.onended();
}

// Exercise every note in three shuffled sets with a deliberately irregular
// render clock. The scheduler must not rely on the accumulated frame count.
{
  let seed=873;
  const player=recital(()=>((seed=seed*16807%2147483647)/2147483647));
  const out={},pose={},seen=new Set();
  const tick=now=>{ctx.currentTime=now;return player.play(ctx,out,15)};
  let now=70,last=null;
  assert.equal(songs.length,6);
  for(let i=0;i<18;i++){
    const song=tick(now),piece=song.piece;
    assert(!seen.has(piece)&&piece!==last);
    seen.add(piece);last=piece;
    if(seen.size===6)seen.clear();
    const source=loops.at(-1);
    assert.equal(source.buffer.duration,piece.duration);
    assert.equal(source.startAt,now);
    const samples=source.buffer.getChannelData(0);
    assert(samples.every(x=>Math.abs(x)<1));
    for(const event of piece.events){
      const at=now+event.time;
      const motion=harpMotion(tick(at),pose);
      assert.equal(motion.lit,event.string);
      assert.equal(motion.index,event.string);
      assert.equal(motion.z,0);
      assert(samples.subarray(event.sample,event.sample+512).some(x=>Math.abs(x)>.04));
      assert.equal(harpMotion(tick(at+.104),pose).lit,-1);
    }
    tick(now+piece.duration-.12);
    now=source.stopAt;
    assert(Math.abs(now-source.startAt-piece.duration)<1e-7);
    assert.equal(loops.at(-1).startAt,now);
  }
  // Cancel both the active loop and its pre-scheduled replacement.
  const pending=loops.at(-1);
  player.stop();
  assert.equal(pending.stopAt,ctx.currentTime);
  assert(loops.at(-2).stopAt<pending.startAt);
  const resumed=tick(now+1);
  assert.equal(loops.at(-1).buffer,pending.buffer);
  assert.equal(harpMotion(tick(resumed.start+resumed.piece.duration*4+.012),pose).lit,resumed.piece.events[0].string);
  player.stop();
  const silent=player.play(null,null,12.3);
  assert.equal(harpMotion(silent,pose).lit,-1);
  const before=buffers.length;
  const first=phrase(ctx,songs[0]);
  phrase(ctx,songs[1]);assert.equal(first,phrase(ctx,songs[0]));
  phrase(ctx,songs[2]);assert.notEqual(first,phrase(ctx,songs[0]));
  assert(buffers.length-before<=4);
  console.log("Six scores, rests, shuffled transitions, missed frames and interrupted queues passed");
}
// Warm-up reserves a song but never plays or discards it before lift-off.
{
  const player=recital(()=>.999),count=loops.length;
  for(let i=0;i<64;i++)player.warm(ctx);
  assert.equal(loops.length,count);
  const song=player.play(ctx,{},12.01);
  player.stop();
  assert.equal(loops.at(-1).stopAt,ctx.currentTime);
  assert.equal(player.play(ctx,{},13).piece,song.piece);
  const samples=loops.at(-1).buffer.getChannelData(0);
  const reference=phrase({...ctx},song.piece).getChannelData(0);
  assert.deepEqual(samples,reference);
  player.stop();
}

// Every first-person pose follows the worn clothes. The colour buffer stays
// shared across hands, and switching from brocade back to linen clears maps.
for(const identity of [[],[1]])for(const mobile of [false,true]){
  const view=group(),handle=group(),spool=group(),rock=group(),cave=group();
  handle.add(spool);spool.add(rock);
  const eye=new T.PerspectiveCamera(55,mobile?2.16:16/9,.1,2000);
  cave.add(eye);
  const move=viewHands(view,handle,spool,rock,mobile);
  const hold=equipment(cave,eye,mobile),light=new T.Vector3();
  const signatures=new Set();
  function inspect(parent,count,silver){
    const arms=[];
    parent.traverseVisible(m=>{if(m.name==="DavidSleeve")arms.push(m)});
    assert.equal(arms.length,count);
    for(const m of arms){
      assert.equal(m.geometry,arms[0].geometry);
      assert.equal(!!m.material.map,silver);
      assert.equal(!!m.material.normalMap,silver);
      if(silver)assert.equal(m.material.map.image.width,mobile?128:256);
    }
    return arms[0];
  }
  for(const inner of [...wares[2].keys(),0])for(const outer of wares[1].keys()){
    const look=[0,outer,inner,...identity],silver=inner===8;
    move(.033,eye,false,true,.65,true,false,0,look);
    const arm=inspect(view,1,silver),ink=arm.geometry.attributes.color;
    const version=ink.version;
    signatures.add(ink.array.slice(-18*3*4).join());
    move(.033,eye,true,true,.85,true,false,0,[3,outer,inner,...identity]);
    assert.equal(inspect(view,2,silver).geometry,arm.geometry);
    move(.033,eye,false,false,0,true,true,.25,look);
    assert.equal(inspect(view,1,silver).geometry,arm.geometry);
    assert.equal(ink.version,version);
    for(const [rope,swing] of [[null,0],[null,.38],[132,0]]){
      hold({step:0,rope,swing},1,.2,light,look);
      const sleeve=inspect(cave,rope===null?1:2,silver);
      assert.deepEqual(sleeve.geometry.attributes.color.array,ink.array);
      assert.equal(sleeve.material.map,arm.material.map);
    }
  }
  assert.equal(signatures.size,7*wares[1].length+2);
}
console.log("David and Yosef desktop and mobile sleeves match in both slings, club, torch and rope poses");
// The on-foot club stays at the belt during saddle strikes. Aiming swaps
// to the view rig without duplicating the bat or the staff.
{
 const model=staff.userData.optimizedModel=group();
 staff.add(model);
 const rider=(swing,opts={})=>{
   play({idle:0,dt:1/30,phase:0,disabled:true,ridingCamel:true,rod:true,swing,...opts});
   return new T.Vector3(0,152,0).applyQuaternion(staff.quaternion).add(staff.position);
 };
 const wind=rider(.26),hit=rider(.15);
 assert(staff.visible&&!model.visible&&rod.visible&&rod.position.x===25);
 assert(hit.y<wind.y-85&&hit.z>wind.z+90);
 const lod=staff.getObjectByName("SaddleStaff");
 assert(lod.visible&&lod.geometry.index.count/3<600);
 const charge=rider(0,{batTime:-1}),strike=rider(0,{batTime:0});
 assert(staff.visible&&strike.z>charge.z+100);
 rider(0,{aiming:true,rod:false});assert(!staff.visible);
 rider(0,{rod:false,finishTime:-1});assert(!staff.visible&&body.userData.forkTip.parent.parent.visible);
 rider(0,{rod:false,slingFinish:true});assert(!staff.visible&&!body.userData.forkTip.parent.parent.visible);
 step(0);assert(staff.visible&&model.visible&&!lod.visible);
 assert.equal(staff.children.filter(x=>x.name==="SaddleStaff").length,1);
 console.log("Mounted staff sweep, charged hit, sling transitions and walking LOD passed");
}
