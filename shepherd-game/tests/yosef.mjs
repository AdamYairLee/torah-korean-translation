import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {loadTracks,terrainFootfalls} from "../animalSteps.js";
const file=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const game=file("game.js");
const intro=game.match(/heroId=lessonMode\?[^;]+;/)[0];
const hero=(lessonMode,e,picked,saved)=>Function("lessonMode","e","picked","readStoredGameSave","let heroId;"+intro+"return heroId")(lessonMode,e,picked,()=>saved);
for (const id of ["david","yosef"]) {
 assert.equal(hero("",false,id,{}),id);
 assert.equal(hero("",true,"david",{hero:id}),id);
 for(const mode of ["title","about"])assert.equal(hero(mode,false,id,{}),"david");
}
for(const input of [undefined,{}, {hero:"unknown"}])assert.equal(hero("",true,"yosef",input),"david");
const index=file("index.html");
assert.equal(index.split('data-character="').length,3);
for (const k of ['data-lang="ko" lang="ko">한국어','data-lang="he" lang="he"','id="beginFilm"','>Back</button>'])assert.ok(index.includes(k));
let played=[],fetched=0,fetch0=globalThis.fetch;
const effect=()=>({gain:{},playbackRate:{},connect(n){return n},disconnect(){},start(t,o,d){played.push([t,Math.round(o/.32),d]);this.onended()}});
const ctx={createBufferSource:effect,createGain:effect,state:'running',currentTime:0,decodeAudioData:async()=>({})};
globalThis.fetch=async()=>{fetched++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(42)}};
await loadTracks(ctx);await loadTracks(ctx);globalThis.fetch=fetch0;assert.equal(fetched,1);
const world={player:{position:{x:0,y:0,z:0}},sheep:[],enemies:[]};
const animal=(x,type)=>({visible:true,parent:true,position:{x,y:0,z:0},userData:{type}});
const move=(a,s)=>{
 for(let i=0;i<60;i++){
   ctx.currentTime+=1/60;
   a.position.z+=s/60;
   terrainFootfalls(ctx,{},world,1/60,0);
 }
};
for(const [gait,id,speed,x] of [[0,0,58,8],[1,0,145,8],[2,1,164,0],[3,1,480,0],[4,2,78,350],[5,2,78,80]]){
 const a=animal(x,'wolf');
 world.sheep=id===0?[a]:[];world.camel=id===1?a:null;world.enemies=id===2?[a]:[];
 played=[];move(a,speed);
 assert.ok(played.length>0&&played.every(([,slot])=>Math.floor(slot/3)===gait),gait);
 played=[];move(a,0);assert.equal(played.length,0);
}
world.tunnel={};move(world.enemies[0],78);assert.equal(played.length,0);
world.tunnel=null;world.enemies=[animal(0,'bandit')];move(world.enemies[0],78);assert.equal(played.length,0);
world.sheep=Array.from({length:35},(_,i)=>animal(5+i,'sheep'));
for(let i=0;i<120;i++){
 for(const a of world.sheep)a.position.z+=2;
 ctx.currentTime+=1/60;
 terrainFootfalls(ctx,{},world,1/60,0);
}
assert.ok(played.length>2&&played.length<=16);
console.log('Character choice, legacy saves, David scenes, six gaits, flock cap and silence passed');
