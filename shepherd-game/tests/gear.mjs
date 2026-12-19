// node tests/gear.mjs -- project the real view rigs and exercise the music
// clock without WebGL, a browser or a sound device.
import assert from "node:assert/strict";
import * as T from "../three.module.js";
import {viewHands,makeGuide,equipDavid,forkMuzzle,openingHarp} from "../gear.js";
const group=()=>new T.Group();
const root=group(),grip=group(),spin=group(),stone=group();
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
const pitches=[],gain={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){this.muted=true;}};
const ctx={currentTime:0,createGain:()=>({gain,connect(){}}),
  createOscillator:()=>({frequency:{},connect(node){return node},start(){pitches.push(this.frequency.value)},stop(){}})};
const body=group(),staff=group(),rod=group(),play=equipDavid(body,{},[],staff,rod);
const step=idle=>play({idle,dt:1/60,swing:0,ctx,out:{},phase:0});
step(11.9);assert(staff.visible&&!body.getObjectByName("Kinnor").visible);
for(let i=0;i<740;i++){ctx.currentTime=i/60;step(12+ctx.currentTime);}
assert(!staff.visible&&body.getObjectByName("Kinnor").visible);
assert.equal(new Set(pitches.filter((x,i)=>i%5===0)).size,7);
step(0);assert(gain.muted && staff.visible);
console.log("Forward rotation, grip, fork draw, guide, seven pitches and cancellation passed");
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
step(0);assert(staff.visible);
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
  stop();assert.equal(fade,7.34);assert.equal(stopped,7.35);
  loop.onended();
}
