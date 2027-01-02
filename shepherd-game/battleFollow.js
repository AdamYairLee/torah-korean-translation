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
export function battleFollow(yaw){
 let base=yaw,heading=yaw,travel=yaw,last='',hold=0,driving=false;
 let manual=yaw,velocity=0;
 const limit=(v,m)=>min(m,max(-m,v));
 return {
  reset(){last='';hold=velocity=0;driving=false;manual=base=heading=travel=yaw},
  look(angle){
   // Pointer lock can emit synthetic mousemove events on every layout.
   // A zero horizontal delta (including a tilt) is not manual steering.
   if(!angle)return;
   if(!hold)manual=yaw;
   manual+=angle;base+=angle;heading+=angle;travel+=angle;hold=.48
  },
  step(dt,keys,h){
   const x=keys.axisX||(+!!keys.KeyD-!!keys.KeyA),z=keys.axisZ||(+!!keys.KeyW-!!keys.KeyS);
   const analog=!!(keys.axisX||keys.axisZ),key=analog?'pad':x+','+z;
   hold=max(0,hold-dt);
   if(x||z){
    if(key!==last){
     base=driving&&x===0&&z>0?heading:hold?manual:yaw;
     if(!driving)travel=yaw;
     last=key
    }
    const offset=atan2(x,z);
    heading=base-offset;
    travel+=wrap(heading-travel)*(1-exp(-dt*24));
    driving=true;
    // The simulation uses camera minus input angle. Supply a virtual basis
    // so stick angles and held J use exactly the same world direction.
    keys.motionYaw=travel+offset
   }else{
    driving=false;last='';
    // A stationary combo can auto-lock a different foe with every
    // strike. Keep the framing instead of orbiting between targets.
    if(hold)heading=manual;
    keys.motionYaw=yaw
   }
   // Ease into a turn, brake before the desired heading and take the
   // shortest path at the north seam. Walking input stays responsive.
   const delta=wrap((hold?manual:heading)-yaw);
   const cap=hold?4.25:3.05;
   const request=limit(delta*(hold?12:6.8),cap);
   velocity+=(request-velocity)*(1-exp(-dt*(hold?21:14)));
   const amount=velocity*dt;
   if(amount*delta>=0&&Math.abs(amount)>=Math.abs(delta)){
    yaw+=delta;velocity=0
   }else yaw+=amount;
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
