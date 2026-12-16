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
