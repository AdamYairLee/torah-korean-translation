import {battleAudio} from './frontMusic.js?v=3.49.1';
import {recordings,riderWhistle} from './recordings.js?v=3.50.0';

const shofar='tirza-shofar',melee='tirza-melee',whistle='rider-whistle';
const pick=n=>Math.floor(Math.random()*n),min=Math.min,max=Math.max;
const silent={enlist(){},update(){},event(){},pause(){},resume(){},stop(){},record(){}};
export function valleySound(audio,restore){
 const [ctx,master]=audio();
 if(!ctx||!master)return silent;
 const out=ctx.createGain(),band=ctx.createGain(),limit=ctx.createDynamicsCompressor();
 limit.threshold.value=-10;limit.ratio.value=5;limit.knee.value=9;limit.attack.value=.003;limit.release.value=.24;
 band.connect(out);out.connect(limit).connect(master);
 const fx=recordings(ctx,out,16),signals=recordings(ctx,out,3);
 const mix={sides:[{count:0,pan:0},{count:0,pan:0}],call:false,engaged:false};
 const score=battleAudio({audio:()=>[ctx,band],valley:true,warned:true,pauseAudio:()=>document.hidden},restore);
 let started=false,closed=false,paused=false,done=false,nextHorn=0,nextHit=0,nextVoice=0,nextMix=0;
 let stride=0,side=0,swipe=0,steel=0,angle=0,alertUntil=0;
 // Loading starts with the scroll. No asset is awaited on the render path.
 signals.load(shofar);signals.load('front-horn');fx.load(melee);fx.load(whistle);
 fx.load('tracks-337');fx.load('gravel-steps');
 function call(index,level,rate=1,force=false){
  const now=ctx.currentTime;
  if(!force&&now<nextHorn)return;
  nextHorn=now+6.5;
  signals.cue(shofar,()=>{
   const t=ctx.currentTime,g=band.gain,v=g.value;
   g.cancelScheduledValues(t);g.setValueAtTime(v,t);
   g.linearRampToValueAtTime(.58,t+.08);g.setValueAtTime(.58,t+(index===2?.77:1.55));
   g.linearRampToValueAtTime(1,t+(index===2?1.48:2.6));
   signals.play(shofar,index*2.6,2.59,level,rate)
  },force?4:1,()=>signals.play('front-horn',0,0,level,rate))
 }
 function enlist(){
  if(started||closed)return;
  started=true;
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  if(!restore)call(0,.215,.94,true);
  score.begin()
 }
 function pan(u,h){
  return max(-.87,min(.87,((u.z-h.z)*Math.sin(angle)-(u.x-h.x)*Math.cos(angle))/16))
 }
 const whoosh=(level,rate=1,dir=0,delay=0)=>fx.play(melee,(swipe++%2)*.5,.49,level,rate,dir,delay);
 const wood=(level,rate=1,dir=0,delay=0)=>fx.play(melee,4+pick(3)*.5,.49,level,rate,dir,delay);
 const thud=(level,rate=1,dir=0,delay=0)=>fx.play(melee,5.5,.49,level,rate,dir,delay);
 const clang=(level,rate=1,dir=0,delay=0)=>{
  steel=(steel+1+pick(4))%6;
  fx.play(melee,1+steel*.5,.49,level,rate,dir,delay)
 };
 function grunt(strong,level,rate=1,dir=0,delay=0){
  const start=strong?11.45+.95*pick(4):7.55+.65*pick(6);
  fx.play(melee,start,strong?.94:.64,level,rate,dir,delay)
 }
 function event(key,n,u,h,yaw){
  if(!started||closed||paused||done)return;
  const now=ctx.currentTime;angle=yaw;
  if(key==='end'){
   done=true;if(u.won)score.cheer();score.stop();fx.clear(.34);signals.clear(.18);
   call(u.won?1:0,.196,u.won?1.03:.73,true);
   return
  }
  if(key==='swing'){
   const heavy=u.ult||u.dmg>100;
   const delay=max(0,u.contact*u.len-(heavy?.23:.15));
   whoosh(heavy?.315:.23,heavy?.71:.94+Math.random()*.1,0,delay);
   if(u.name==='roar')fx.play(melee,15.25,4.64,.19,1.03);
   else if(heavy||Math.random()<.27)grunt(u.ult,.136,1.04,0,delay*.45);
   return
  }
  if(key==='strike'){
   if(n){
    wood(.36,.81+Math.random()*.2);thud(.36,n>1?.78:.98);
    if(n>1||Math.random()<.4)clang(.154,.85+Math.random()*.2,.22,.025);
    if(n>2)grunt(false,.13,.91,-.3,.078)
   }
   if(u.ult){
    thud(.48,.52);whoosh(.26,.59,-.45,.07);
    if(n)clang(.16,.73,.39,.15)
   }
   if(u.name==='stones')for(let k=1;k<=3;k++)whoosh(.09,1.41,(k-2)*.52,.067*k);
   return
  }
  if(key==='clash'){
   // A formation can land hundreds of hits within a single simulation step.
   if(now<nextHit&&now<nextVoice)return;
   const d=Math.hypot(u.x-h.x,u.z-h.z);
   if(d>53)return;
   const gain=(1-d/54)**1.5,dir=pan(u,h);
   if(now>=nextHit){
    nextHit=now+.115+Math.random()*.115;
    if(u.range>9)whoosh(.115*gain,1.38,dir);
    else if(u.role==='sapper'||Math.random()<.28)wood(.24*gain,.91,dir);
    else clang(.21*gain,.81+Math.random()*.32,dir)
   }
   if(now>=nextVoice&&d<31){
    nextVoice=now+.46+Math.random()*.87;
    if(Math.random()<.54)grunt(false,.166*gain,.88+Math.random()*.21,dir);
    else score.shout(u.ally,0,dir)
   }
   return
  }
  if(key==='danger'){grunt(true,.254,u.giant?.73:.87,pan(u,h));return}
  if(key==='crush'){
   if(Math.hypot(u.x-h.x,u.z-h.z)<26){
    const dir=pan(u,h);
    thud(.51,.56,dir);clang(.37,.62,dir);wood(.29,.69,dir,.045)
   }
   return
  }
  if(key==='pain'){thud(.39,.85);grunt(false,.22,1);return}
  if(key==='parry'){fx.play(melee,6,1.54,.39,.96);return}
  if(key==='heal'){fx.play(melee,19.9,.49,.14,.94);return}
  if(key==='call'){riderWhistle(fx);return}
  if(key==='capture'||key==='thousand'){
   call(1,.15,1.01);grunt(true,.16,.95,-.35,.24);score.shout(true,0,.4);return
  }
  if(n>=2){
   alertUntil=now+(n>=3?22:8);
   if(now>=nextHorn){
    nextHorn=now+9;
    signals.play('front-horn',0,0,n>=3?.25:.18,n>=3?.94:1.04)
   }
  }
 }
 function update(sim,dt,yaw){
  if(!started||closed||paused||done)return;
  const now=ctx.currentTime,{h,local,state}=sim;
  angle=yaw;
  if(h.moving&&!h.air){
   stride+=dt*h.speed;
   const length=h.mounted?3.4:1.91;
   if(stride>=length){
    stride%=length;side=1-side;
    if(h.mounted)fx.play('tracks-337',(9+pick(3))*.32,.31,.176,.96,side?.14:-.14);
    else fx.play('gravel-steps',pick(8)*.4,.395,.089,.94+Math.random()*.08,side?.1:-.1)
   }
  }else stride=0;
  if(now<nextMix)return;
  nextMix=now+.23;
  for(const s of mix.sides){s.count=0;s.pan=0}
  let danger=false;
  for(const u of local)if(u.hp>0){
   const d2=(u.x-h.x)**2+(u.z-h.z)**2;
   if(d2>=85*85)continue;
   const s=mix.sides[u.ally?0:1],weight=(1-d2/7225)**2*(u.wind||u.target?.hp?1:.24);
   s.count+=weight;s.pan+=weight*pan(u,h);
   if(u.boss&&d2<40*40)danger=true
  }
  for(const s of mix.sides)s.pan=s.count?s.pan/s.count:0;
  mix.call=danger||now<alertUntil||state.joined&&state.time<2160;
  mix.engaged=mix.call||mix.sides[1].count>4;
  score.update(mix)
 }
 function stop(){
  if(closed)return;
  closed=true;score.stop();fx.clear();signals.clear();
  out.gain.setTargetAtTime(0,ctx.currentTime,.03);
  setTimeout(()=>{band.disconnect();out.disconnect();limit.disconnect()},230)
 }
 return {enlist,event,update,stop,record:score.record,
  pause(){if(closed||paused||done)return;paused=true;score.pause();fx.clear();signals.clear()},
  resume(){if(closed||!paused||done)return;paused=false;nextMix=0;score.resume()}
 }
}
