import {MathUtils} from "./three.module.js";
const fade=MathUtils.smoothstep;
export function flockLevel(p,inside,waiting) {
  if(!inside && !waiting) return 1;
  const gate=Math.hypot(p.x,p.z-3000);
  return 1-fade(gate,105,795);
}

// Distant, unintelligible syllables. One short voice at a time with an
// occasional answer at the stall, without a repeating crowd loop.
let nextVoice=0,marketReply=false;
const vowels=[[390,1840],[670,1150],[480,880],[340,2150],[520,1460]];
export function streets(ctx,master,world,inside,night,enabled) {
  if(!ctx || ctx.state!=="running" || !enabled || !inside || ctx.currentTime<nextVoice) return;
  const p=world.player.position,shop=world.market;
  const stall=shop ? 1-fade(Math.hypot(shop.x-p.x,shop.z-p.z),95,510) : 0;
  let resident=0;
  for(const person of world.cityCitizens){
    if(!person.visible || !person.parent)continue;
    const q=person.position;
    resident=Math.max(resident,1-fade(Math.hypot(p.x-q.x,p.z-q.z),80,600));
  }
  const level=Math.max(stall,resident*.62)*(night ? .55:1);
  const start=ctx.currentTime+.035;
  nextVoice=start+1;
  if(level<.05)return;
  const reply=!marketReply && Math.random()<.43*stall;
  nextVoice=start+(reply?1.15:(night?1.6:1)*(5+Math.random()*7)*(1-.55*stall));
  marketReply=reply;
  const source=ctx.createOscillator(), envelope=ctx.createGain(),mix=ctx.createGain();
  source.type="sawtooth";
  source.connect(envelope);
  const formants=[6,9].map(q=>{
    const f=ctx.createBiquadFilter();
    f.type="bandpass";f.Q.value=q;envelope.connect(f);f.connect(mix);
    return f;
  });
  const muffle=ctx.createBiquadFilter();
  muffle.frequency.value=910+360*stall;
  mix.connect(muffle);muffle.connect(master);
  mix.gain.value=level*.105;
  const base=115+Math.random()*108;
  let time=start;
  envelope.gain.setValueAtTime(0,start);
  const length=3+Math.floor(Math.random()*5);
  for(let i=0;i<length;i++){
    const span=.117+Math.random()*.114;
    const vowel=vowels[Math.floor(Math.random()*vowels.length)];
    formants.forEach((filter,j)=>filter.frequency.linearRampToValueAtTime(vowel[j]*base/162,time+.04));
    const pitch=base*(1+.12*Math.sin(i*1.5)+Math.random()*.09-.17*i/length);
    source.frequency.setValueAtTime(pitch,time);
    source.frequency.linearRampToValueAtTime(pitch*(.91+Math.random()*.16),time+span);
    envelope.gain.linearRampToValueAtTime(.34+Math.random()*.59,time+.042);
    envelope.gain.linearRampToValueAtTime(.018,time+span);
    time+=span+(Math.random()<.22 ? .12:0);
  }
  envelope.gain.linearRampToValueAtTime(0,time+.03);
  source.start(start);source.stop(time+.05);
  source.onended=()=>{source.disconnect();envelope.disconnect();formants.forEach(f=>f.disconnect());mix.disconnect();muffle.disconnect();};
}

// Eight isolated, level-matched contacts. Decode once and play by distance,
// never by holding a key or looping an entire recording.
const banks=new WeakMap();
export function loadSteps(ctx){
  if(!ctx?.decodeAudioData||banks.has(ctx))return;
  const bank={last:-1,feet:[]};
  banks.set(ctx,bank);
  fetch("./assets/audio/gravel-steps.mp3").then(response=>{
    if(!response.ok)throw Error("step bank "+response.status);
    return response.arrayBuffer();
  }).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{bank.buffer=buffer;})
    .catch(err=>{banks.delete(ctx);console.warn("Walking audio unavailable",err);});
}
// Walk gain, low pass (Hz), rate, first reflection. Wet steps use a soft
// high-frequency water wash instead of a second percussive source.
const surfaces={
  sand:[.32,2450,.94,0],rock:[.42,6500,1,0],grass:[.26,1700,.91,0],
  stone:[.36,4100,1.04,0],water:[.21,1450,.92,0],cave:[.34,3700,.98,.10],
  shaft:[.34,3400,.97,.16],rill:[.23,1850,.94,.16],bare:[.14,560,1,0]
};
function softContact(ctx,water,side){
  const hz=ctx.sampleRate,length=water?.24:.11;
  const buf=ctx.createBuffer(1,Math.ceil(length*hz),hz),data=buf.getChannelData(0);
  let grain=0;
  for(let j=0;j<data.length;j++){
    const t=j/hz;
    grain+=((Math.random()*2-1)-grain)*(water?.53:.13);
    // Restore the old bare sole profile (116 Hz, 110 ms) with a softer
    // onset and no stone layer. The toe rolls off instead of clicking.
    const hit=Math.sin(6.283*t*116*(1-.23*t/length))*Math.exp(-45*t);
    const scrape=Math.exp(-19*t)+.62*Math.exp(-42*Math.abs(t-.055-.01*side));
    data[j]=Math.min(1,78*t,80*(length-t))*(water?
      grain*.23*Math.exp(-13*t):.19*hit+grain*.095*scrape);
  }
  return buf;
}
function play(ctx,out,buffer,at,offset,duration,rate,level,hz){
  const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
  source.buffer=buffer;source.playbackRate.value=rate;
  filter.type="lowpass";filter.frequency.value=hz;filter.Q.value=-3;
  gain.gain.value=level;
  source.connect(filter).connect(gain).connect(out);
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
  source.start(at,offset,duration);
}
export function footstep(ctx,out,kind,fast){
  if(!out||ctx?.state!=="running")return;
  loadSteps(ctx);
  const bank=banks.get(ctx);
  if(!bank)return;
  const [gain,hz,pitch,echo]=surfaces[kind];
  const now=ctx.currentTime,rate=pitch*(.97+Math.random()*.06)*(fast?1.06:1);
  if(kind==="bare"){
    const side=bank.side=bank.side?0:1;
    const buf=bank.feet[side]??=softContact(ctx,false,side);
    play(ctx,out,buf,now,0,buf.duration,rate,gain*(fast?1.1:1),hz);
    return;
  }
  if(!bank.buffer)return;
  const pick=bank.last=(bank.last+1+Math.floor(Math.random()*7))%8;
  const level=gain*(fast?1.18:1);
  const strike=(delay,g,cut)=>play(ctx,out,bank.buffer,now+delay,.4*pick,.397,rate,level*g,cut);
  strike(0,1,hz);
  if(echo){
    strike(.093,echo,1900);
    if(kind!=="cave")strike(.179,.065,1250);
  }
  if(kind==="water"||kind==="rill"){
    const buf=bank.wash??=softContact(ctx,true,0);
    play(ctx,out,buf,now+.028,0,buf.duration,rate,.12,5400);
  }
}
export function drip(ctx,out){
  if(ctx?.state!=="running"||!out)return;
  const start=ctx.currentTime,base=590+Math.random()*260;
  for(const [delay,level] of [[0,.006],[.136,.0012]]){
    const a=ctx.createOscillator(),g=ctx.createGain(),t=start+delay;
    a.frequency.setValueAtTime(base,t);
    a.frequency.exponentialRampToValueAtTime(base*1.76,t+.055);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.005);
    g.gain.exponentialRampToValueAtTime(.00001,t+.19);
    a.connect(g).connect(out);a.start(t);a.stop(t+.2);
    a.onended=()=>{a.disconnect();g.disconnect();};
  }
}
