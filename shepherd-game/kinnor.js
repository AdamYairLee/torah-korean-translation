// Each number is one physical string, low D through high D. A dot lets
// the previous note decay. A group sets the accent pattern for that bar.
const rate=22050;
const pitches=[293.665,329.628,349.228,440,493.883,523.251,587.33];
const overtones=[[1,.142,1.84],[2.002,.05,.91],[3.006,.028,.47],[4.01,.012,.19],[6.03,.008,.081]];
function piece(name,seconds,score,accents){
  const bars=score.split(" "),notes=bars.join("");
  const length=Math.round(rate*seconds*notes.length);
  const events=[];
  for(let i=0;i<notes.length;i++){
    if(notes[i]===".")continue;
    const sample=Math.round(i*seconds*rate);
    events.push({sample,time:sample/rate,string:+notes[i],gain:accents[i%accents.length]});
  }
  return {name,events,length,duration:length/rate};
}
export const songs=[
  // Keep the original 11.36 s title phrase, including its rests.
  piece("목동의 노래",.355,"02454.32 13565.42 0246543. 13210...",[1]),
  piece("키드론의 아침",.314,"023.23 546.53 123.21 030... 023.25 653.23 432.31 020...",[1.05,.75,.89,.98,.76,.9]),
  piece("긱혼 샘의 물결",.281,"03132.13 25356.53 24342.12 03130... 03536.53 25432.13 21321.21 030.....",[1,.7,.84,.74,1.03,.79,.88,.74]),
  piece("올리브산의 저녁",.429,"6..53. 4.32.. 3..21. 2.10.. 3..56. 5.43.. 2.31.2 0.....",[.96,.77,.82,.87,.73,.8]),
  piece("양들의 발걸음",.268,"0.203.23 4.345.43 2.123.21 0.310... 0.203.25 6.535.43 2.321.21 0.230...",[1.06,.75,.87,.66,1,.73,.88,.69]),
  piece("성벽 위의 별",.376,"035.6... 5.354.32 135.4... 3.212... 035.653. 4.234.32 1.321.20 3.210...",[.99,.72,.86,.74,.94,.74,.8,.71])
];

// A shuffled deck belongs to one David. The queued track isn't consumed
// until it starts, so interrupting a song cannot discard the next one.
function deck(random){
  const bag=[];
  let previous;
  return consume=>{
    if(!bag.length){
      bag.push(...songs);
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
      if(bag.at(-1)===previous){
        const j=Math.floor(random()*(bag.length-1));
        [bag[j],bag[bag.length-1]]=[bag.at(-1),bag[j]];
      }
    }
    if(consume)previous=bag.pop();
    return consume?previous:bag.at(-1);
  };
}

// Reuse seven plucks, including their release tails. Only mix the current
// piece and its successor. No frame-based oscillators or network requests.
let bank;
function plucks(){
  return bank??=pitches.map(pitch=>{
    const wave=new Float32Array(Math.ceil(rate*overtones[0][2]));
    for(const [h,peak,length] of overtones){
      const step=2*Math.PI*h*pitch/rate,attack=.005*rate;
      const decay=Math.pow(.00003/peak,1/(length*rate-attack));
      let gain=peak;
      for(let i=0;i<length*rate;i++)
        wave[i]+=Math.sin(step*i)*(i<attack?peak*i/attack:(gain*=decay));
    }
    return wave;
  });
}
const mixes=new WeakMap();
// Build at most one note per update during quiet frames. If updates were
// suspended, finish the remaining work before scheduling the whole buffer.
function prepare(ctx,piece,budget){
  let cache=mixes.get(ctx);
  if(!cache)mixes.set(ctx,cache=new Map());
  let job=cache.get(piece);
  if(!job){
    if(cache.size===2)cache.delete(cache.keys().next().value);
    job={buffer:ctx.createBuffer(1,piece.length,rate),cursor:0};
    cache.set(piece,job);
  }
  if(job.cursor===piece.events.length)return job.buffer;
  const mix=job.buffer.getChannelData(0),sounds=plucks();
  const limit=Math.min(piece.events.length,job.cursor+budget);
  while(job.cursor<limit){
    const {string,sample,gain}=piece.events[job.cursor++];
    const wave=sounds[string];
    const end=Math.min(wave.length,piece.length-sample);
    for(let i=0;i<end;i++)mix[sample+i]+=gain*wave[i];
    for(let i=end;i<wave.length;i++)mix[i-end]+=gain*wave[i];
  }
  return job.buffer;
}
export function phrase(ctx,piece){
  return prepare(ctx,piece,Infinity);
}

function voice(ctx,out,piece,when){
  const buffer=phrase(ctx,piece),loop=ctx.createBufferSource(),bus=ctx.createGain();
  loop.buffer=buffer;loop.loop=true;loop.connect(bus).connect(out);
  loop.onended=()=>{loop.disconnect();bus.disconnect();};
  const start=Math.max(when,ctx.currentTime);
  loop.start(start);
  return {loop,start,stop(release){
    const now=ctx.currentTime;
    if(now<start||ctx.state==="suspended"||ctx.state==="interrupted"){
      bus.gain.setValueAtTime(0,now);loop.stop(now);return;
    }
    bus.gain.setValueAtTime(1,now);
    bus.gain.linearRampToValueAtTime(0,now+release);
    loop.stop(now+release+.01);
  }};
}

export function openingHarp(ctx,out){
  const intro=voice(ctx,out,songs[0],ctx.currentTime);
  return ()=>intro.stop(.34);
}

export function recital(random=Math.random){
  const choose=deck(random);
  let current=null,queued=null;
  function stop(){
    current?.audio?.stop(.055);
    queued?.audio?.stop(.055);
    current=queued=null;
  }
  function warm(ctx){
    if(ctx && ctx.state==="running")prepare(ctx,choose(false),1);
  }
  function play(ctx,out,idle){
    const audio=ctx && out && ctx.state!=="closed"?ctx:null;
    const now=audio?audio.currentTime:idle;
    if(current && current.ctx!==audio)stop();
    if(!current){
      const piece=choose(false),start=now+Math.max(0,12.82-idle);
      const source=audio?voice(audio,out,piece,start):null;
      current={ctx:audio,piece,audio:source,start:source?.start??start,elapsed:0};
    }
    if(queued && now>=queued.start){
      current=queued;queued=null;
    }
    if(!current.started && now>=current.start){current.started=true;choose(true);}
    const duration=current.piece.duration,elapsed=now-current.start;
    // If the main thread missed a whole scheduling window, the source
    // was looping in Web Audio. Resume from its actual place in the loop.
    current.elapsed=elapsed<0?elapsed:elapsed%duration;
    const left=duration-current.elapsed;
    if(!queued && left<=6 && left>1.8)warm(audio);
    if(!queued && left<=1.8 && left>.10){
      const piece=choose(false),start=now+left;
      const source=audio?voice(audio,out,piece,start):null;
      current.audio?.loop.stop(source.start);
      current.nextEvent={time:duration,string:piece.events[0].string};
      queued={ctx:audio,piece,audio:source,start:source?.start??start,elapsed:0};
    }
    return current;
  }
  return {play,stop,warm};
}

// The string and the hand use exactly the same sample offsets as the audio.
// Move above the strings between attacks. During rests, relax the wrist
// and prepare for the next actual note instead of plucking a default note.
export function harpMotion(song,pose){
  const {piece,elapsed}=song,events=piece.events;
  let lo=0,hi=events.length;
  while(lo<hi){
    const mid=(lo+hi)>>1;
    if(events[mid].time<=elapsed+1e-8)lo=mid+1;
    else hi=mid;
  }
  const prev=events[lo-1],next=events[lo]??song.nextEvent;
  const age=prev?elapsed-prev.time:Infinity,until=next?next.time-elapsed:Infinity;
  const note=prev?.string??next.string;
  const blend=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const rest=blend((age-.10)/.34)*blend((until-.19)/.33);
  const move=blend(1-until/Math.max(.1,Math.min(.37,age+until-.084)));
  const pos=note+((next?.string??note)-note)*move;
  const lift=blend((age-.080)/.070)*blend(until/.113);
  pose.lit=age<.080?note:-1;
  pose.index=pos;
  pose.y=14+.64*(pos-3)-1.6*rest;
  pose.z=2.5*lift+1.4*rest;
  return pose;
}
