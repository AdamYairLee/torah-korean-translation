// Two decks share the audio clock. A late download cannot stop the current loop.
const files=['desert-battle-v1','front-march','front-echo','front-standard','front-horn','front-crowd','front-calls'];
const url=i=>new URL('./assets/audio/'+files[i]+'.mp3',import.meta.url).href;
export function battleAudio(env,restore){
 const [ctx,out]=env.audio();
 if(!ctx||!out)return {begin(){},update(){},set(){},pause(){},resume(){},stop(){},shout(){},record(){return restore}};
 const bus=ctx.createGain(),music=ctx.createGain(),buffers=new Map(),abort=new AbortController();
 bus.connect(out);music.connect(bus);music.gain.value=.19;
 const load=i=>{
  if(!buffers.has(i))buffers.set(i,fetch(url(i),{signal:abort.signal})
   .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(bytes=>ctx.decodeAudioData(bytes))
   .catch(()=>null));
  return buffers.get(i)
 };
 const make=(buffer,dest,offset,level,pan=0,loop=false,len=0,rate=1)=>{
  const node=ctx.createBufferSource(),gain=ctx.createGain(),spread=ctx.createStereoPanner?.();
  node.buffer=buffer;node.loop=loop;node.playbackRate.value=rate;
  if(spread){spread.pan.value=pan;node.connect(spread).connect(gain)}else node.connect(gain);
  gain.connect(dest);gain.gain.value=level;
  const at=ctx.currentTime,start=offset%buffer.duration;
  if(len)node.start(at,start,len);else node.start(at,start);
  node.onended=()=>{node.disconnect();spread?.disconnect();gain.disconnect()};
  return {node,gain,spread,at,start,rate,position:()=>((ctx.currentTime-at)*rate+start)%buffer.duration};
 };
 let ended=false,paused=false,muted=false,calls,crowd,alarm,playing=null,prior=null,current=restore?.id??0,stage=0;
 let queued=-1,request=0,remaining=restore,switched=0,voices=[],cursor=0,last=-1;
 const layers=[null,null,null,null],density=[0,0];
 function mix(next,from,span){
  const now=ctx.currentTime;
  if(prior)prior.node.stop();prior=playing;playing=next;switched=now;
  if(prior){
   prior.gain.gain.cancelScheduledValues(now);prior.gain.gain.setValueAtTime(from,now);prior.gain.gain.linearRampToValueAtTime(0,now+span);
   prior.node.stop(now+span+.02)
  }
  next.gain.gain.setValueAtTime(env.valley&&!prior?0:1-from,now);next.gain.gain.linearRampToValueAtTime(1,now+span);
 }
 async function play(id,pos=0,left=4){
  const key=++request;queued=id;
  let b=await load(id);
  if(ended||paused||key!==request)return;
  queued=-1;
  if(!b){
   if(left>1)return play((id+1)%4,0,left-1);
   if(playing||env.valley)return;
   b=beat()
  }
  if(remaining?.old!=null&&remaining.blend>0){
   const old=await load(remaining.old);
   if(ended||paused||key!==request)return;
   if(old){playing=make(old,music,remaining.oldPos,remaining.blend,0,true);playing.id=remaining.old}
  }
  const deck=make(b,music,pos,0,0,true);deck.id=id;
  const span=env.valley&&!playing?(pos?.14:1.8):3;
  mix(deck,playing?remaining?.blend??1:0,remaining?.blend?remaining.blend*3:span);
  remaining=null;current=id;
  for(let j=0;j<4;j++)if(j!==id&&j!==prior?.id)buffers.delete(j);
 }
 function record(){
  if(!playing)return remaining||{id:current,pos:0};
  return {id:current,pos:playing.position(),old:prior?.id,oldPos:prior?.position(),blend:prior?.gain.gain.value||0}
 }
 function silence(){
  for(const a of [...layers,playing,prior,alarm,...voices])a?.node.stop();
  layers.fill(null);playing=prior=alarm=null;voices=[];queued=-1;request++
 }
 function pause(){if(ended||paused)return;remaining=record();paused=true;silence()}
 function resume(){if(ended||!paused)return;paused=false;play(remaining?.id??current,remaining?.pos||0)}
 function stop(){
  if(ended)return;ended=true;abort.abort();const now=ctx.currentTime;
  bus.gain.cancelScheduledValues(now);bus.gain.setValueAtTime(bus.gain.value,now);bus.gain.linearRampToValueAtTime(0,now+1.55);
  setTimeout(()=>{silence();buffers.clear();bus.disconnect();music.disconnect()},1610)
 }
 // A locally synthesised low drum keeps the pulse if every file is unavailable.
 function beat(){
  const b=ctx.createBuffer(1,Math.floor(2*ctx.sampleRate),ctx.sampleRate),v=b.getChannelData(0);
  for(let j=0;j<4;j++)for(let i=0;i<ctx.sampleRate*.18;i++){
   const u=i/ctx.sampleRate;v[Math.floor(j*ctx.sampleRate*.5)+i]=Math.sin(u*375-110*u*u)*Math.exp(-24*u)*(j===0?.32:.18)
  }
  return b
 }
 const ready=env.valley?Promise.resolve(null):load(4);
 load(6).then(b=>calls=b);load(5).then(b=>crowd=b);load(current);
 return {record,pause,resume,stop,ready,
 cheer(){
  if(crowd&&!paused&&!ended)alarm=make(crowd,bus,1.3,.15,0,false,2.1)
 },
 begin(){
  if(ended||paused)return;
  if(!restore&&!env.warned)ready.then(b=>{if(b&&!ended&&!paused)alarm=make(b,bus,0,.29)});
  play(current,remaining?.pos||0);
 },
 set(s){
  stage=s.stage;music.gain.setTargetAtTime(.34,ctx.currentTime,.4);
 },
 shout(ally,q,pan=ally?-.4:.4){
  if(ended||paused||!calls||ctx.currentTime-last<.135)return;
  const limit=env.mobile?2:6;last=ctx.currentTime;
  const k=cursor++%limit;voices[k]?.node.stop();
  voices[k]=make(calls,bus,[.26,2.1,4.04,5.97,8.1][cursor%5],env.valley?.17:.25,pan,false,.39,.89+Math.random()*.21)
 },
 update(s,foes,h){
  if(ended||paused)return;
  if(env.pauseAudio()!==muted){muted=!muted;bus.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.08)}
  const now=ctx.currentTime;
  if(playing&&queued<0){
   const pos=playing.position(),end=playing.node.buffer.duration-pos;
   const next=s.call||stage===3?3:stage===2?2:1;
   // The long campaign plays the whole score, with a priority change
   // when the armies meet or a chief enters the local fight.
   const urgent=env.valley&&s.call&&current!==3&&now-switched>12;
   const id=env.valley?(urgent?3:(current+1)%4):next===current?(current+1)%4:next;
   if(end<13)load(id);
   if((end<=3.45||(env.valley?urgent:next!==current&&now-switched>23))&&now-switched>5)play(id);
   if(prior&&now-switched>3.2){if(prior.id!==current)buffers.delete(prior.id);prior=null}
  }
  if(env.valley){
   // Tirza uses metres. Its local roster already excludes distant fronts.
   const volume=[.25,.345,.325,.39][current]*(s.engaged?1:.8);
   music.gain.setTargetAtTime(volume,now,.6);
   if(!crowd)return;
   for(let j=0;j<2;j++){
    const {count,pan}=s.sides[j];
    density[j]=count;
    const amount=.173*Math.sqrt(Math.min(1,count/38));
    if(!layers[j]&&amount)layers[j]=make(crowd,bus,1+j*5,0,pan,true,0,j?.965:1.04);
    if(layers[j]){
     layers[j].gain.gain.setTargetAtTime(amount,now,.41);
     layers[j].spread?.pan.setTargetAtTime(pan,now,.38)
    }
   }
   return
  }
  if(!crowd)return;
  for(let j=0;j<2;j++){
   let n=0,x=0;
   for(const a of (j?foes:s.guards))if(a.hp>0&&!a.gone){
    const dist=(a.x-h.x)**2+(a.z-h.z)**2;
    const q=dist<230**2?1:dist<525**2?.5:0;n+=q;x+=q*(a.x-h.x);
   }
   const waiting=j?s.waiting:Math.min(s.reserve,9);
   if(!env.mobile&&n>0&&s.mode!=='clear')n+=Math.min(j?24:9,waiting||0)*Math.max(0,1-Math.abs(h.z-(j?-420:360))/1400);
   density[j]=n;
   if(!layers[j+2]&&n>=25)layers[j+2]=make(crowd,bus,8,0,j?-.56:.56,true,0,.91);
   if(layers[j+2])layers[j+2].gain.gain.setTargetAtTime(n>=25?.16:0,now,.36);
   const amount=n<=3?0:n<=8?.11*Math.max(0,Math.cos(now*1.9+j)):Math.sqrt(Math.min(25,n)/25)*.53;
   if(!layers[j]&&amount)layers[j]=make(crowd,bus,j*5,0,Math.max(-.8,Math.min(.8,x/(n*330)+(j?.19:-.19))),true,0,j?.96:1.07);
   if(layers[j])layers[j].gain.gain.setTargetAtTime(amount,now,.32)
  }
 },density};
}
