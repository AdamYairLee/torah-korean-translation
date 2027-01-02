// One private rig per battle. Latch the input basis on a change of direction,
// never feed the orbiting camera back into an unchanged strafe/back key.
const {sin,cos,atan2,exp,min,max}=Math;
const wrap=a=>atan2(sin(a),cos(a));
export function battleFollow(yaw){
 let base=yaw,heading=yaw,travel=yaw,last='',hold=0,driving=false;
 return {
  reset(){last='';hold=0;driving=false;base=heading=travel=yaw},
  look(angle){
   yaw+=angle;base+=angle;heading+=angle;travel+=angle;hold=.55
  },
  step(dt,keys,h){
   const x=keys.axisX||(+!!keys.KeyD-!!keys.KeyA),z=keys.axisZ||(+!!keys.KeyW-!!keys.KeyS);
   const analog=!!(keys.axisX||keys.axisZ),key=analog?'pad':x+','+z;
   hold=max(0,hold-dt);
   if(x||z){
    if(key!==last){
     base=driving&&x===0&&z>0?heading:yaw;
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
    if(h.attack&&!h.attack.ult&&!hold)heading=h.yaw;
    keys.motionYaw=yaw
   }
   if(!hold){
    const delta=wrap(heading-yaw),rate=driving?5.5:3.8;
    yaw+=Math.abs(delta)<.001?delta:max(-rate*dt,min(rate*dt,delta*(1-exp(-dt*8))));
   }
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
 let x,z,heading,offset=0,goal=0,since=0;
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
  else offset+=min(dt*.74,max(-dt*.74,delta*(1-exp(-dt*5.4))));
  return max(.10,min(.98,base+offset))
 }
}
