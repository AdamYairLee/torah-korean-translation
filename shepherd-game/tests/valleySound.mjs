// node tests/valleySound.mjs. Controlled clock with no audio hardware.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {valleySound} from '../tirzaSound.js';
import {flightSounds} from '../recordings.js';
import {theatre} from '../tirza.js';
const next=()=>new Promise(resolve=>setImmediate(resolve));
const started=[],requests=[];
const param=()=>({value:0,cancelScheduledValues(){},setValueAtTime(x){this.value=x},
 setTargetAtTime(x){this.value=x},linearRampToValueAtTime(x){this.value=x}});
const node=()=>({connect(x){return x},disconnect(){},gain:param(),pan:param(),playbackRate:param(),
 threshold:param(),ratio:param(),knee:param(),attack:param(),release:param(),
 start(time,offset,length){this.time=time;this.offset=offset;this.length=length;started.push(this)},
 stop(){this.stopped=true;this.onended?.()}});
const ctx={currentTime:0,state:'running',createGain:node,createStereoPanner:node,createDynamicsCompressor:node,
 createBufferSource:node,decodeAudioData:async name=>({name,duration:55})};
const audio=()=>[ctx,node()],count=name=>started.filter(n=>n.buffer.name===name).length;
globalThis.document={hidden:false};
globalThis.fetch=async url=>{
 url=new URL(url);
 assert.ok(existsSync(url),url.href);
 const name=url.pathname.split('/').pop().slice(0,-4);
 requests.push(name);
 return {ok:true,arrayBuffer:async()=>name}
};
const h={x:0,z:0},sim={h,state:{},local:[{x:10,z:0,hp:5,ally:false},{x:-3,z:0,hp:5,ally:true}]};
const quiet=valleySound(()=>[]);
quiet.enlist();quiet.update(sim,.03,0);quiet.stop();
const scroll=valleySound(audio);
scroll.enlist();scroll.stop();await next();
assert.equal(started.length,0,'a cancelled load must not sound in town');
const valley=valleySound(audio);
await next();
assert.equal(started.length,0,'reading the summons is silent');
valley.enlist();valley.enlist();await next();
assert.equal(count('tirza-shofar'),1);assert.equal(count('desert-battle-v1'),1);
valley.update(sim,.03,0);
assert.equal(count('front-crowd'),2);
const before=started.length;
for(let i=0;i<4800;i++)valley.event('clash',0,sim.local[i%2],h,0);
assert.ok(started.length>before&&started.length<=before+2);
valley.event('cartHit',3,null,h,0);
assert.equal(count('front-horn'),0,'opening shofar is never doubled');
ctx.currentTime=10;
valley.event('cartHit',3,null,h,0);valley.event('flagHit',3,null,h,0);
assert.equal(count('front-horn'),1);
valley.pause();assert(started.every(n=>n.stopped));
const saved=valley.record(),n=started.length;
ctx.currentTime=18;valley.event('pain',0,null,h,0);valley.update(sim,.1,0);
assert.equal(started.length,n);assert.equal(saved.pos,10);
valley.resume();await next();
assert.equal(started.at(-1).offset,saved.pos);
assert.equal(count('tirza-shofar'),1);
ctx.currentTime+=43;valley.update(sim,.016,0);await next();
ctx.currentTime+=2;valley.update(sim,.016,0);await next();
assert.equal(count('front-march'),1);
valley.event('end',0,{won:true},h,0);
assert.equal(count('tirza-shofar'),2);
valley.stop();
const voice=flightSounds(audio);
voice.warm();await next();
voice.launch();voice.fly(.03,'launch',200,1,0);
assert.equal(count('gilboa-eagle'),2);assert.equal(count('gilboa-wind'),1);
for(const mode of ['soar','dive']){
 ctx.currentTime+=1;voice.fly(1,mode,900,0,0);
 assert.equal(count('gilboa-eagle'),2)
}
voice.fly(.03,'fast',1000,.6,.4);voice.stop();
assert.equal(count('gilboa-eagle'),3);
assert.equal(requests.filter(n=>n==='gilboa-eagle').length,1);
assert(started.filter(n=>n.buffer.name.startsWith('gilboa-')).every(n=>n.stopped));
const events=[];
const world=theatre(null,key=>events.push(key));
for(let i=0;i<90;i++)world.tick(1/30,{KeyJ:true});
assert(events.indexOf('swing')>=0&&events.indexOf('strike')>events.indexOf('swing'));
assert(events.includes('clash'));
console.log('Valley and eagle cues, voice limits, score transition, cancellation and pause passed');
