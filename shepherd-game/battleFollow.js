// One private rig per battle. Latch the input basis on a change of direction,
// never feed the orbiting camera back into an unchanged strafe/back key.
const {sin,cos,atan2,exp,min,max}=Math;
const wrap=a=>atan2(sin(a),cos(a));
// Read the final horizontal sight line after the eye and aim have eased.
// Retain the last submitted heading if the GPU skips a frame or the
// camera is vertical. Never sample a combatant's rapidly changing yaw.
export function viewBearing(eye,aim,last){
 const x=aim.x-eye.x,z=aim.z-eye.z;
 return x*x+z*z<1e-6?last:last+wrap(atan2(x,z)-last)
}
// Keyboard rates in radians/s. Acceleration and braking are time based,
// independent of OS repeats, combat substeps and monitor refresh rate.
const autoRate=1.32,panRate=1.08,accel=4.1,brake=9;
const limit=(v,m)=>min(m,max(-m,v));
export function battleFollow(yaw){
 let base=yaw,heading=yaw,travel=yaw,last='',hold=0,driving=false;
 let manual=yaw,velocity=0,tiltRate=0,direct=false,panning=false;
 // At exactly 180 degrees either arc is equally short. Continue the
 // current turn, even when the heading has crossed the +/- PI seam.
 function keyboardArc(angle){
  const delta=wrap(angle);
  return Math.abs(delta)>Math.PI-1e-10?(velocity>0?Math.PI:-Math.PI):delta
 }
 function coastTarget(){return yaw+velocity*Math.abs(velocity)/(2*brake)}
 function keyboardTurn(dt,pan){
  const delta=keyboardArc(heading-yaw);
  let request=pan*panRate;
  if(!pan&&driving){
   // Brake in time to reach the target without overshoot, allowing
   // for the distance covered in this integration step.
   const half=brake*dt*.5;
   const left=max(0,Math.abs(delta)-Math.abs(velocity)*dt*.5);
   request=Math.sign(delta)*min(autoRate,Math.sqrt(half*half+2*brake*left)-half)
  }
  // Integrate the ramp and any constant-speed remainder separately.
  // On reversal, brake to rest before accelerating the opposite way.
  let amount=0;
  if(velocity*request<0){
   const time=min(dt,Math.abs(velocity)/brake);
   amount=velocity*.5*time;
   velocity-=limit(velocity,brake*time);
   amount+=velocity*.5*time;dt-=time
  }
  const rate=Math.abs(velocity)>Math.abs(request)?brake:accel;
  const t=min(dt,Math.abs(request-velocity)/rate);
  const old=velocity;
  velocity+=limit(request-velocity,dt*rate);
  amount+=(old+velocity)*.5*t+velocity*(dt-t);
  if(!pan&&driving&&amount*delta>=0&&Math.abs(amount)>=Math.abs(delta)){
   yaw+=delta;velocity=0
  }else yaw+=amount;
  if(pan){base+=amount;heading+=amount;travel+=amount}
  if(!driving)heading=yaw
 }
 return {
  reset(){last='';hold=velocity=tiltRate=0;driving=direct=panning=false;manual=base=heading=travel=yaw},
  look(angle){
   // Pointer lock can emit synthetic mousemove events on every layout.
   // A zero horizontal delta (including a tilt) is not manual steering.
   if(!angle)return;
   if(!hold)manual=yaw;
   direct=true;
   manual+=angle;base+=angle;heading+=angle;travel+=angle;hold=.48
  },
  tilt(dt,keys,pitch,low,high){
   const request=(+!!keys.ArrowDown-!!keys.ArrowUp)*.46;
   tiltRate+=limit(request-tiltRate,dt*(request?2.2:4.5));
   const next=pitch+tiltRate*dt;
   if(next<low||next>high)tiltRate=0;
   return min(high,max(low,next))
  },
  step(dt,keys,h){
   const x=keys.axisX||(+!!keys.KeyD-!!keys.KeyA),z=keys.axisZ||(+!!keys.KeyW-!!keys.KeyS);
   const analog=!!(keys.axisX||keys.axisZ),key=analog?'pad':x+','+z;
   hold=max(0,hold-dt);
   const pan=hold||analog?0:+!!keys.ArrowLeft-!!keys.ArrowRight;
   const offset=atan2(x,z);
   if(x||z){
    direct=analog||hold>0;
    if(key!==last||panning&&!pan){
     // Going back to W after a brief diagonal must not commit the
     // remaining 45/90/180 degrees of the previous camera target.
     base=hold?manual:yaw;
     if(x===0&&z>0){
      if(!direct)base=coastTarget();
      else if(driving)base=heading
     }
     if(!driving)travel=yaw;
     last=key
    }
    heading=base-offset;
    const steer=direct?wrap(heading-travel):keyboardArc(heading-travel);
    travel+=steer*(1-exp(-dt*24));
    driving=true
   }else{
    driving=false;last='';
    if(hold)heading=manual;
    if(pan)direct=false
   }
   panning=!!pan;
   if(!direct)keyboardTurn(dt,pan);
   else{
    // Preserve the mouse response and the touch stick's own follow curve.
    const delta=wrap((hold?manual:heading)-yaw);
    const request=limit(delta*(hold?12:6.8),hold?4.25:3.05);
    velocity+=(request-velocity)*(1-exp(-dt*(hold?21:14)));
    const amount=velocity*dt;
    if(amount*delta>=0&&Math.abs(amount)>=Math.abs(delta)){
     yaw+=delta;velocity=0
    }else yaw+=amount
   }
   // Decouple movement and the direction of attacks from the slower lens.
   keys.motionYaw=driving?travel+offset:yaw;
   return yaw
  }
 }
}

// Cull the obstructing representation only. AI, hit tests, mission counts
// and the spatial index continue to use the soldier behind David.
export function blocksSight(eye,h,a){
 const x=eye.x-h.x,z=eye.z-h.z,ax=a.x-h.x,az=a.z-h.z;
 const f=(x*ax+z*az)/(x*x+z*z||1);
 if(f<.1||f>1.28)return false;
 const width=(a.boss?39:26)+(a.screened?6:0);
 if((ax-f*x)**2+(az-f*z)**2>width*width)return false;
 const y=(h.ground||0)+38+(h.y||0),ray=y+(eye.y-y)*Math.min(1,f);
 return ray>=a.ground-8&&ray<a.ground+(a.down?30:90)*(a.height||1)
}

// Positive camera pitch looks down. Sample the path ahead, not the actor's
// animated height: neither a jump nor a camel's stride changes the horizon.
export function terrainPitch(){
 let x,z,heading,offset=0,goal=0,since=0,tilt;
 return function track(dt,h,yaw,base,floor,unit=1){
  since+=dt;
  if(x==null||since>=.05&&((x-h.x)**2+(z-h.z)**2>(unit*.12)**2||Math.abs(wrap(yaw-heading))>.02)){
   const first=x==null;
   x=h.x;z=h.z;heading=yaw;since=0;
   const dx=Math.sin(yaw)*unit,dz=Math.cos(yaw)*unit;
   const at=d=>floor(x+dx*d,z+dz*d)/unit;
   const back=at(-1.5),near=at(3.5),mid=at(8.5),far=at(14);
   // Average two overlapping baselines; small ripples should not move the lens.
   const slope=.67*(mid-back)/10+.33*(far-near)/10.5;
   const a=Number.isFinite(slope)?Math.atan(slope):0;
   goal=-Math.sign(a)*min(.32,max(0,Math.abs(a)-.016)*.86);
   if(first)offset=goal
  }
  const delta=goal-offset;
  if(Math.abs(delta)<.0005)offset=goal;
  else offset+=min(dt*.54,max(-dt*.54,delta*(1-exp(-dt*4.2))));
  if(tilt==null)tilt=base;
  const change=(base-tilt)*(1-exp(-dt*10));
  tilt+=max(-dt*1.18,min(dt*1.18,change));
  return max(.10,min(.98,tilt+offset))
 }
}
