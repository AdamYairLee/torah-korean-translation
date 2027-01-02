import assert from 'node:assert/strict';
import {battleFollow} from '../battleFollow.js';

const rad=Math.PI/180;
const check=(angle,want,tolerance)=>assert(Math.abs(angle/rad-want)<tolerance,`${angle/rad}° expected ${want}° ± ${tolerance}°`);
const h={yaw:0,attack:{mode:'spin'}};
for(const hz of [20,30,60,90,144]){
 const step=1/hz;
 for(const code of ['KeyA','KeyD','KeyS','ArrowLeft','ArrowRight']){
  // No full 90/180-degree sweep on a tap. Attacks must not attract the lens.
  const initial=Math.PI-.01;
  const cam=battleFollow(initial);
  let yaw=initial;
  const hold=(keys,count)=>{
   for(let i=0;i<count;i++){
    h.yaw=i%2?i:-i;
    const next=cam.step(step,keys,h);
    assert(Math.abs(next-yaw)<=step*(code.startsWith('Arrow')?1.081:1.321));
    yaw=next
   }
  };
  hold({[code]:true,KeyJ:true,Space:true},Math.round(hz/10));
  hold({KeyJ:true},hz);
  check(Math.abs(yaw-initial),1.71,.14);
  const stationary=yaw;
  hold({},hz);
  assert.equal(yaw,stationary);
  hold({[code]:true},Math.round(hz/2));
  check(Math.abs(yaw-stationary),code.startsWith('Arrow')?22.79:25.64,.07);
  const released=yaw;
  hold({},hz);
  assert(Math.abs(yaw-released)<5.6*rad);
  const stable=yaw;hold({},hz);assert.equal(yaw,stable)
 }
 // Reversing must brake through zero, and an about-face on the seam
 // must continue the previous turn until the new heading comes into view.
 for(const sign of [1,-1]){
  const follow=battleFollow(-Math.PI+.04);
  const key=sign===1?'KeyA':'KeyD',other=sign===1?'KeyD':'KeyA';
  let a=0;
  for(let i=0;i<hz;i++)a=follow.step(step,{[key]:true},h);
  const next=follow.step(step,{KeyS:true},h);
  assert(sign*(next-a)>0);
  let value=next;
  for(let i=0;i<hz*2;i++){
   const prior=value;
   value=follow.step(step,{[other]:true},h);
   if(!i)assert(sign*(value-prior)>0);
   assert(Math.abs(value-prior)<=1.321*step)
  }
  check(value-next,-sign*90,.02)
 }
 // A short sidestep while sprinting forward must not keep steering when
 // the player has already gone back to W.
 const f=battleFollow(0),keys={KeyW:true,KeyD:true,KeyJ:true,Space:true};
 let yaw=0;
 for(let i=0;i<Math.round(hz/10);i++)yaw=f.step(step,keys,h);
 assert(Math.abs(keys.motionYaw-Math.PI/4)>35*rad);
 keys.KeyD=false;
 for(let i=0;i<hz;i++)yaw=f.step(step,keys,h);
 check(yaw,-1.71,.14);check(yaw-keys.motionYaw,0,.01);
 const a=f.step(step,{KeyA:true},h);
 assert(a>yaw);
 f.reset();
 assert.equal(f.step(step,{},h),a);
 // Held arrows pan continuously across the seam. They cannot leave drift
 // after pause or spin when both opposite keys are pressed.
 const pan=battleFollow(0);
 for(let i=0;i<hz*8;i++)yaw=pan.step(step,{ArrowRight:true,KeyW:true},h);
 assert(yaw< -2*Math.PI);
 for(let i=0;i<hz;i++)yaw=pan.step(step,{ArrowLeft:true,ArrowRight:true},h);
 assert.equal(pan.step(step,{},h),yaw);
 const p=pan.tilt(step,{ArrowUp:true},.5,.14,.86);
 assert(p<.5&&p>.5-step*.46);
 pan.reset();assert.equal(pan.tilt(step,{},p,.14,.86),p);
 let pitch=.5;
 for(let i=0;i<hz*3;i++)pitch=pan.tilt(step,{ArrowDown:true},pitch,.14,.86);
 assert.equal(pitch,.86);
 // Independent input paths retain their original rate and settling.
 const mouse=battleFollow(0),stick=battleFollow(0);
 mouse.look(.8);
 let m=0,s=0;
 for(let i=0;i<hz;i++){m=mouse.step(step,{},h);s=stick.step(step,{axisX:1},h)}
 check(m,.8/rad,.01);check(s,-90,1)
}
console.log('Keyboard taps, braking, sprinting, continuous pan, pitch, mouse and touch passed at 20–144 Hz');
