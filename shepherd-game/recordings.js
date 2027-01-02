export function riderWhistle(clips){clips.cue("rider-whistle",()=>clips.play("rider-whistle",0,0,.14))}
// Decoded once per AudioContext. A voice always belongs to its scene, even
// when the next visit can reuse the decoded recording.
const banks=new WeakMap();
export function recordings(ctx,out,cap=12){
 if(!banks.has(ctx))banks.set(ctx,new Map());
 const bank=banks.get(ctx),live=new Set();
 let generation=0;
 function load(name){
  if(!bank.has(name)){
   const entry={};
   bank.set(name,entry);
   entry.ready=fetch(new URL('./assets/audio/'+name+'.mp3',import.meta.url))
    .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
    .then(data=>ctx.decodeAudioData(data))
    .then(buffer=>entry.buffer=buffer)
    .catch(()=>{bank.delete(name);return null})
  }
  return bank.get(name).ready
 }
 // Short impacts never queue up behind a slow network request. Important
 // cues can wait for a cold cache but are invalidated by pause or exit.
 function cue(name,fn,deadline=1.6,fallback){
  if(bank.get(name)?.buffer)return fn();
  const stamp=generation,until=ctx.currentTime+deadline;
  load(name).then(b=>{
   if(stamp!==generation||ctx.currentTime>=until)return;
   if(b)fn();else fallback?.()
  })
 }
 function play(name,offset,len,level,rate=1,pan=0,delay=0,loop=false){
  const buffer=bank.get(name)?.buffer;
  if(!buffer||level<0||live.size>=cap||offset>=buffer.duration)return;
  const node=ctx.createBufferSource(),gain=ctx.createGain();
  const spread=pan&&ctx.createStereoPanner?ctx.createStereoPanner():null;
  node.buffer=buffer;node.playbackRate.value=rate;node.loop=loop;
  if(spread){spread.pan.value=pan;node.connect(spread).connect(gain)}
  else node.connect(gain);
  gain.connect(out);gain.gain.value=level;
  const voice={node,gain:gain.gain};
  live.add(voice);
  node.onended=()=>{live.delete(voice);node.disconnect();spread?.disconnect();gain.disconnect()};
  const when=ctx.currentTime+delay;
  if(len)node.start(when,offset,len);else node.start(when,offset);
  return voice
 }
 function clear(fade=.055){
  generation++;
  const now=ctx.currentTime;
  for(const {node,gain} of live){
   const level=gain.value;
   gain.cancelScheduledValues(now);gain.setValueAtTime(level,now);
   gain.linearRampToValueAtTime(0,now+fade);node.stop(now+fade+.002)
  }
  live.clear()
 }
 return {play,load,cue,clear}
}

export function flightSounds(audio){
 let clips,ctx,wind,beat=0,call=0,callAt=-10,nextCry=0,nextWind=0,last=-1;
 const bird='gilboa-eagle',air='gilboa-wind',whistle='rider-whistle';
 function warm(){
  const [context,out]=audio();
  if(!context||!out)return false;
  if(ctx!==context){
   stop();ctx=context;clips=recordings(ctx,out,7);
   callAt=last=-10
  }
  clips.load(bird);clips.load(whistle);clips.load(air);return true
 }
 function cry(loud=false,delay=0){
  if(!warm()||ctx.currentTime+delay-callAt<1.9)return;
  const index=call++%4;
  clips.cue(bird,()=>{
   callAt=ctx.currentTime+delay;
   clips.play(bird,1.28+index*1.7,1.69,loud?.29:.175,.975+Math.random()*.045,0,delay)
  })
 }
 function stroke(strength,pan=0){
  if(!clips||!strength||ctx.currentTime-last<.34)return;
  last=ctx.currentTime;
  // The four strokes come from different passes of the wings, with no
  // insect bed or spoken tail being looped between them.
  beat=(beat+1+(Math.random()<.38?1:0))%4;
  clips.play(bird,beat*.32,.315,.286*strength,.78+Math.random()*.105,pan)
 }
 function stop(){
  clips?.clear(.18);wind=null;nextWind=0;nextCry=0
 }
 function fly(dt,mode,speed,strength,bank){
  if(!clips&&!warm())return;
  stroke(strength,bank*.43);
  nextCry-=dt;
  if(nextCry<=0){
   if(mode==='flap'||mode==='fast')cry();
   nextCry=26+Math.random()*23
  }
  nextWind-=dt;
  if(nextWind>0)return;
  nextWind=.11;
  wind??=clips.play(air,0,0,0,1,0,0,true);
  if(wind){
   const speed01=Math.min(1,speed/1440);
   wind.gain.setTargetAtTime(.022+.153*speed01,ctx.currentTime,.23);
   wind.node.playbackRate.setTargetAtTime(.81+.31*speed01,ctx.currentTime,.28)
  }
 }
 return {warm,cry,stroke,fly,stop,
  launch(){stop();callAt=-10;cry(true,.07);nextCry=22+Math.random()*16},
  whistle(){if(warm())riderWhistle(clips)}
 }
}
