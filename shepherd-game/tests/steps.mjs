import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {footstep,loadSteps,drip} from "../soundscape.js";
const clips=[],gains=[],clicks=[];
const node=()=>({frequency:param(),gain:param(),Q:param(),playbackRate:param(),
  connect(to){return to},disconnect(){},stop(){},start(at,start,duration){
    if(this.buffer)clips.push({at,start,duration,buffer:this.buffer});
    else clicks.push(at);
  }});
function param(){return {value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(v){gains.push(v)}}}
const ctx={currentTime:1,sampleRate:48000,state:"running",createBufferSource:node,createOscillator:node,
  createBiquadFilter:node,createGain:node,createBuffer:(n,len,hz)=>({duration:len/hz,getChannelData:()=>new Float32Array(len)}),
  decodeAudioData:bytes=>{assert(bytes.byteLength<50000&&bytes.byteLength>30000);return recording;}};
const recording={duration:3.2};
let loads=0;
globalThis.fetch=async path=>{loads++;const data=readFileSync(new URL("../"+path,import.meta.url));return {ok:true,arrayBuffer:()=>data}};
loadSteps(ctx);loadSteps(ctx);await new Promise(r=>setImmediate(r));
assert.equal(loads,1);
let last=-1;
for(const [name,parts] of Object.entries({sand:1,rock:1,grass:1,water:2,stone:1,cave:2,shaft:3,rill:4,bare:1})){
  for(let i=0;i<16;i++){
    clips.length=0;
    footstep(ctx,{},name,i%2===0);assert.equal(clips.length,parts);
    if(name==="bare"){
      assert.notEqual(clips[0].buffer,recording);
      assert.equal(clips[0].duration,.11);continue;
    }
    assert.equal(clips[0].buffer,recording);assert.notEqual(clips[0].start,last);
    last=clips[0].start;assert(last>=0&&last+.397<recording.duration);
    if(parts>2)assert.deepEqual(clips.slice(0,3).map(x=>x.at),[1,1.093,1.179]);
  }
}
assert(!clicks.length);
drip(ctx,{});assert.equal(clicks.length,2);assert(Math.max(...gains)<.007);
ctx.state="suspended";clips.length=0;footstep(ctx,{},"sand",true);
assert.equal(clips.length,0);assert.equal(loads,1);
console.log("Ground layers, barefoot isolation, cache, echo, soft drips and pause passed");
