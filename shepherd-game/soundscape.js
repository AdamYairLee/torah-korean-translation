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

// Short heel/toe transients and a filtered scrape. Cache two takes of each
// surface per audio context. The master gain handles mute, pause and volume.
const profiles={
  stone:[156,.16,.36,.23], bare:[116,.11,.13,.095],
  grass:[88,.19,.47,.24], cave:[132,.36,.33,.26],
  water:[91,.27,.29,.36]
};
const stepBanks=new WeakMap();
// Granular scuff with a slow pressure envelope, no tonal attack. A narrow
// low band carries the foot's weight while loose grains trail behind it.
function dryScuff(ctx,rock){
  const hz=ctx.sampleRate,duration=.27+Math.random()*.08;
  const buffer=ctx.createBuffer(1,Math.ceil(hz*duration),hz),data=buffer.getChannelData(0);
  const cutoff=f=>1-Math.exp(-2*Math.PI*f/hz);
  const low=cutoff(168),high=cutoff(rock?1750:1120),dc=cutoff(63);
  const push=.062+.039*Math.random();
  let body=0,rumble=0,sift=0,grain=0;
  for(let j=0;j<data.length;j++){
    const time=j/hz,noise=Math.random()*2-1;
    body+=low*(noise-body);rumble+=dc*(body-rumble);
    sift+=high*(noise-sift);
    grain*=.989;
    if(Math.random()<150/hz)grain=.3+.7*Math.random();
    const weight=time/.044,slide=Math.max(0,(time-push)/.057);
    const press=weight*Math.exp(1-weight),drag=slide*Math.exp(1-slide);
    const shape=MathUtils.smoothstep(time,0,.024)*(1-MathUtils.smoothstep(time,duration*.72,duration));
    data[j]=shape*((body-rumble)*.51*press+(sift-body)*(.15+grain*.24)*(.28*press+.75*drag));
  }
  return buffer;
}
export function footstep(ctx,master,surface,fast){
  if(!master || ctx?.state!=="running")return;
  let bank=stepBanks.get(ctx);
  if(!bank){bank=new Map();stepBanks.set(ctx,bank);}
  const dry=surface==="sand" || surface==="rock";
  const side=Math.floor(Math.random()*(dry?6:2)),key=surface+side;
  if(dry && !bank.has(key))bank.set(key,dryScuff(ctx,surface==="rock"));
  if(!bank.has(key)){
    const [pitch,length,filter,grit]=profiles[surface];
    const hz=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.ceil(hz*length),hz);
    const data=buffer.getChannelData(0);
    const lag=Math.floor(.097*hz);
    let grain=0;
    for(let j=0;j<data.length;j++){
      const t=j/hz,toe=t-(.055+.01*side);
      grain+=((2*Math.random()-1)-grain)*filter;
      const hit=Math.sin(6.283*t*pitch*(1-.23*t/length))*Math.exp(-45*t);
      const scrape=Math.exp(-19*t)+.62*Math.exp(-42*Math.abs(toe));
      let sample=.19*hit+grain*grit*scrape;
      if(surface==="water")sample+=.097*Math.sin(t*(1780+3100*t))*scrape;
      if(surface==="cave" && j>=lag)sample+=.32*data[j-lag];
      data[j]=sample*Math.min(1,530*t,80*(length-t));
    }
    bank.set(key,buffer);
  }
  const source=ctx.createBufferSource(),volume=ctx.createGain();
  source.buffer=bank.get(key);
  source.playbackRate.value=.94+.12*Math.random()+(fast?.05:0);
  volume.gain.value=dry ? (fast?.195:.145)*(.86+Math.random()*.22) : (fast?.48:.36);
  source.connect(volume).connect(master);
  source.onended=()=>{source.disconnect();volume.disconnect();};
  source.start();
}
