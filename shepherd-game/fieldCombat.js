import * as T from './three.module.js';
import {chains,posture} from './warMoves.js?v=3.43.4';

// Contact fraction, range and damage are tuned for the short club, not the staff.
const moves={
 left:[.39,.48,101,.05,27],right:[.41,.48,101,.02,29],jab:[.34,.53,111,.52,32],
 low:[.47,.51,103,-.14,30],lift:[.47,.48,102,.28,35],spin:[.63,.52,111,-1,39],
 bat:[.69,.55,120,-.43,44],slam:[.87,.66,136,-1,46],charge:[.78,.56,128,-.68,64]
};
const {sin,PI,hypot}=Math;
function arc(scene,mobile){
 const count=mobile?6:10,g=new T.BufferGeometry(),xyz=new Float32Array(count*6);
 const p=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage),colors=[],indices=[];
 for(let j=0;j<count;j++){
   const u=j/(count-1),k=j*2;
   colors.push(.02,.25,1,0,.28,.83,1,.87*u*u);
   if(j)indices.push(k-2,k-1,k,k,k-1,k+1);
 }
 g.setAttribute("position",p);g.setAttribute("color",new T.Float32BufferAttribute(colors,4));g.setIndex(indices);
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 m.forceSinglePass=true;
 const mesh=new T.Mesh(g,m),base=new T.Vector3(),tip=new T.Vector3();
 mesh.name="Club afterglow";mesh.visible=mesh.frustumCulled=false;mesh.renderOrder=5;
 scene.add(mesh);(scene.userData.prewarm??=[]).push(mesh);
 return club=>{
   if(!club){mesh.visible=false;return}
   club.updateWorldMatrix(true,false);
   base.set(0,-7,0).applyMatrix4(club.matrixWorld);tip.set(0,25,0).applyMatrix4(club.matrixWorld);
   if(mesh.visible)xyz.copyWithin(0,6);
   for(let j=mesh.visible?count-1:0;j<count;j++){
     base.toArray(xyz,j*6);tip.toArray(xyz,j*6+3);
   }
   p.needsUpdate=true;mesh.visible=true;
 };
}
export function clubFight(scene,mobile,land,sound){
 const ribbon=arc(scene,mobile),h={pose:{},attack:null,hold:0,pain:0,moving:false};
 const label=document.getElementById("fieldChain");
 let key=null,next=null,windowLeft=0,step=0,line=0,offset=0,turn=0,body=null;
 function unpose(){
   if(body){body.position.y-=offset;body.rotation.y-=turn;body=null}
 }
 function cancel(){
   unpose();ribbon(null);key=next=h.attack=null;step=windowLeft=h.hold=0;
   label.classList.remove("show");
 }
 function strike(charged){
   if(charged)step=0;
   else if(!step||step===5){step=0;line=Math.floor(Math.random()*chains.length)}
   const mode=charged?"charge":chains[line][step++];
   const [len,contact,range,arc,power]=moves[mode];
   h.attack={time:0,mode,len,contact,range,arc,power,charge:+charged,done:false,step};
   h.hold=0;sound();
 }
 function release(input){
   if(input!==key)return;
   key=null;
   const charged=h.hold>=.4;
   if(h.attack)next=charged;
   else strike(charged);
 }
 function tick(dt,enabled,full){
   if(!enabled){if(h.attack||key!==null||step||body||next!==null)cancel();return}
   if(key!==null)h.hold=Math.min(.7,h.hold+dt);
   if(!h.attack){
     if((windowLeft-=dt)<=0)step=0;
     if(next!==null){
       const charged=next;next=null;
       if(!full)strike(charged);
     }
   }
   const a=h.attack;if(!a)return;
   a.time+=dt;
   if(!a.done&&a.time>=a.contact*a.len){
     a.done=true;
     if(land(a)){
       if(a.step){
         const lang=window.ShepherdI18n?.getLanguage?.();
         label.textContent=lang==='ko'?a.step+'단 콤보':lang==='he'?'קומבו ×'+a.step:a.step+' HIT';
         label.classList.add('show');
         label.animate([{opacity:0,transform:'rotate(-10deg) scale(1.45)'},{opacity:1,offset:.14},{opacity:1,offset:.68},{opacity:0,transform:'rotate(-7deg) scale(.96)'}],{duration:730});
       }
     }else step=0;
   }
   if(a.time>=a.len){h.attack=null;windowLeft=.7;ribbon(null)}
 }
 function pose(hero,moving){
   const d=hero.userData,root=d.bodyRoot,club=d.waistClub;
   if(!root?.userData.warPose||!club||(!h.attack&&key===null))return false;
   h.moving=moving;
   posture(h,0);
   body=root;offset=h.y*.59/hero.scale.y;turn=h.turn;
   root.position.y+=offset;root.rotation.y+=turn;
   root.userData.warPose(h.pose,true);
   const a=h.attack;
   ribbon(a&&a.time/a.len>a.contact-.26&&a.time/a.len<a.contact+.29&&hero.visible?club:null);
   return true;
 }
 return {get active(){return !!(h.attack||key!==null||next!==null)},get pending(){return this.active||step>0},get hold(){return h.hold},get attack(){return h.attack},get held(){return key},
   press(input){if(key===null&&next===null){key=input;h.hold=0}},
   release,tick,pose,unpose,cancel};
}

// The target is sampled once at takeoff. No steering or hits through walls.
const jumps={lion:[165,.32,.52,46,14,1.53,53],wolf:[145,.21,.4,34,9,1.27,38],fox:[114,.17,.34,23,6,1.16,25]};
export function pounce(animal,target,dt,guide,ground){
 const d=animal.userData,p=animal.position,q=target.position;
 const [reach,wind,fly,height,damage,delay,contact]=jumps[d.type];
 d.rest=Math.max(0,(d.rest||0)-dt);
 let a=d.leap;
 if(!a){
   if(d.rest>0)return;
   const dx=q.x-p.x,dz=q.z-p.z,len=hypot(dx,dz);
   if(len>reach||Math.abs(ground(q.x,q.z)-ground(p.x,p.z))>47||!guide.clear(p,q,17))return;
   const f=1-contact/Math.max(1,len);
   if(f<0&&!guide.clear(p,{x:p.x+dx*f,z:p.z+dz*f},17))return;
   a=d.leap={age:0,target,x:p.x,z:p.z,dx:dx*f,dz:dz*f,landed:false};
   // Make room to spring from close range, only on clear, supported ground.
   const back=Math.min(contact+21,Math.max(0,contact+44-len));
   a.bx=a.bz=0;
   if(back>0&&len>1){
     const bx=-dx/len*back,bz=-dz/len*back;
     if(guide.clear(p,{x:p.x+bx,z:p.z+bz},17)){a.bx=bx;a.bz=bz}
   }
   animal.rotation.set(0,len>1?Math.atan2(dx,dz):animal.rotation.y,0,"YXZ");
   d.huntPath=null;d.huntRefresh=0;
 }
 a.age+=dt;
 const u=T.MathUtils.clamp((a.age-wind)/fly,0,1);
 const coiled=sin(PI*Math.min(1,a.age/wind))+.58*sin(PI*T.MathUtils.clamp((a.age-wind-fly)/.24,0,1));
 d.spring=4*u*(1-u);d.crouch=coiled;d.contact=contact;
 const push=(1-u)*(.5-.5*Math.cos(PI*Math.min(1,a.age/wind)));
 const x=a.x+a.dx*u+a.bx*push,z=a.z+a.dz*u+a.bz*push;
 if(u>0&&!a.landed&&!guide.clear(p,{x,z},16)){
   endJump(animal,ground,.48);return "recover";
 }
 p.set(x,ground(x,z)+1+height*d.spring,z);
 animal.rotation.x=-.23*sin(2*PI*u)+.12*coiled+.15*d.spring;
 animal.scale.y=d.baseSize*(1-.2*coiled);
 if(u===1&&!a.landed){
   a.landed=true;
   const yaw=animal.rotation.y;
   const bx=x+sin(yaw)*contact,bz=z+Math.cos(yaw)*contact;
   if(target===a.target&&hypot(q.x-bx,q.z-bz)<=34&&q.y-p.y<48&&q.y-p.y> -32&&guide.clear(p,q,13)){
     d.bite=damage;return "bite";
   }
 }
 if(a.age>=wind+fly+.24)endJump(animal,ground,delay);
 return "leap";
}
export function endJump(animal,ground,rest){
 const p=animal.position,d=animal.userData;
 d.leap=null;d.rest=rest;d.crouch=d.spring=0;
 p.y=ground(p.x,p.z)+1;animal.scale.y=d.baseSize;animal.rotation.x=0;
}


// A single streamed voice for both districts. The game master owns volume.
export function score(){
 let track="",media,bus,source,timer=0;
 function pause(){
   clearTimeout(timer);timer=0;
   if(!media)return;
   const t=bus.context.currentTime;bus.gain.cancelScheduledValues(t);bus.gain.setValueAtTime(0,t);media.pause();
 }
 function stop(){
   if(!track)return;
   track="";
   if(!media||media.paused){pause();return}
   const t=bus.context.currentTime,g=bus.gain;
   g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+1.2);
   timer=setTimeout(pause,1250);
 }
 function sync(kind,ctx,dest){
   if(!kind)return stop();
   if(!ctx||!dest||document.hidden)return pause();
   if(kind===track&&(!media.paused||media.error))return;
   try{
     if(!media){
       media=new Audio();media.loop=true;bus=ctx.createGain();bus.gain.value=0;
       source=ctx.createMediaElementSource(media);source.connect(bus).connect(dest);
     }
     clearTimeout(timer);timer=0;
     if(kind!==track){
       media.src=new URL('./assets/audio/'+kind+'-skirmish.mp3',import.meta.url).href;
       track=kind;
     }
     bus.gain.cancelScheduledValues(ctx.currentTime);
     bus.gain.setTargetAtTime(.31,ctx.currentTime,.15);
     media.play().catch(()=>{});
   }catch{track="";if(bus)pause()}
 }
 return {sync,pause,stop,get track(){return track},get playing(){return !!media&&!media.paused}};
}
