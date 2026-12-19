import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import * as T from "../three.module.js";
import * as b from "../bandit.js";
import {animate,resetFade,curvedSword} from "../shaftArt.js";
import {begin,combat,strike} from "../tsinor.js";
import {splash} from "../field.js";
import {waterAt,creek,kidron,cropRuns,addMarkers} from "../geography.js";

assert(curvedSword().geometry.attributes.position.count>60);
const origin={x:0,z:0,y:0},hero={x:0,z:55,y:0};
const make=()=>b.start(origin,0);
const nav={sight:()=>true,ground:()=>0,clear:()=>true,path:(_,to)=>[to]};
for(const [club,damage,hits] of [[true,38,5],[false,45.5,4],[false,71.5,4]]){
  const f=make();
  for(let j=0;j<hits;j++){
    assert(f.hp>0);
    b.hurt(f,damage,club,()=>1);
  }
  assert.equal(f.mode,"fallen");
  const u={respect:0,money:0};
  assert(b.reward(f,u,5));
  assert(!b.reward(f,u,5));
  assert.deepEqual(u,{respect:5,money:15});
  assert(!b.depart(f,hero,1.25,nav));
  assert.equal(b.distance(f,origin),0);
  assert(b.depart(f,hero,1.5,nav));
}
for(let i=0;i<100;i++){
  const u={respect:0,money:7},f=make();
  b.hurt(f,38,true,()=>0);assert.equal(f.mode,"chase");
  b.hurt(f,38,true,()=>i/100);
  if(i<22){
    assert.equal(f.mode,"escape");b.reward(f,u,10);b.reward(f,u,10);
    assert.deepEqual(u,{respect:5,money:7});
    for(let j=0;j<60;j++)b.depart(f,hero,1/60,nav);
    assert(b.distance(f,hero)>185);
  }else assert.equal(f.mode,"chase");
}
const translations=readFileSync(new URL("../i18n.js",import.meta.url),"utf8");
for(const lang of ["ko","he","en"]){
  const window={};
  runInNewContext(translations,{window,document:{addEventListener(){}},location:{search:"?lang="+lang},
    URLSearchParams,localStorage:{getItem:()=>null,setItem(){}}});
  for(const [mode,count] of [["escape",10],["fallen",4],["fallen",5]]){
    const u={respect:99,money:7};
    const text=window.ShepherdI18n.tr(b.reward({hp:0,mode},u,count));
    if(lang!=="ko")assert(!/[가-힣]/.test(text),text);
    assert.equal(u.money,count===5?22:7);assert.equal(u.respect,100);
  }
  const scene=new T.Scene();
  addMarkers(scene,()=>{},window.ShepherdI18n,{map:new T.Texture(),normalMap:new T.Texture()});
  for(const o of scene.children){
    const shader={vertexShader:"",fragmentShader:"",uniforms:{}};
    o.material.onBeforeCompile(shader);
    assert(shader.uniforms.chisel.value.image.data.some((v,j)=>j%4===3&&v>200));
  }
}
for(const fps of [24,30,60,120]){
  const dt=1/fps;
  for(const miss of [true,false]){
    const f=make();
    assert.equal(b.pursue(f,hero,dt,nav,false,null),"wind");
    const events=[];
    for(let i=0;i<fps*1.3;i++){
      const event=b.pursue(f,miss?{...hero,z:-55}:hero,dt,nav,false,null);
      if(event)events.push(event);
    }
    assert.deepEqual(events,[miss?"miss":"damage"]);
  }
  for(const threat of ["club","stone"]){
    const f=make();
    for(let j=0;j<fps*.21;j++)b.pursue(f,hero,dt,nav,false,threat,()=>0);
    assert(threat==="club"?b.distance(f,hero)>99:Math.abs(f.x)>40);
  }
  const p=begin(0,null,()=>.01);
  Object.assign(p.foe,{x:p.x,z:p.z-44,mode:"chase",seen:true,lit:true,cool:2});
  for(let n=0;n<2;n++){
    assert(strike(p));
    for(let k=0;k<fps*.65;k++)combat(p,dt,Math.PI,()=>n===0||k===0?1:0);
  }
  assert.equal(p.foe.mode,"escape");
  assert(!strike(p));
  for(let k=0;k<fps*3;k++)combat(p,dt,Math.PI);
  assert.equal(p.foe,null);
}
const body=new T.Group(),original=new T.MeshStandardMaterial(),mesh=new T.Mesh(new T.BoxGeometry(),original);
body.add(mesh);
animate(body,{...make(),mode:"fallen",timer:.48},0);
assert(mesh.material!==original&&mesh.material.opacity>.45&&mesh.material.opacity<.55);
assert.equal(original.opacity,1);resetFade(body);assert.equal(mesh.material,original);
for(const mobile of [true,false]){
  const scene=new T.Scene(),step=splash(scene,mobile),spray=scene.children[0];
  const h={position:{},userData:{grounded:true}};
  for(const [a,end] of cropRuns){
    const z=(a+end)*.5,x=creek(z).x;
    assert(waterAt(x,z)&&!waterAt(x+42,z));
    h.position={x,z};
    for(let j=0;j<55;j++)step(h,0,3,false,1/60);
    assert(spray.visible&&spray.count>0&&spray.count<=(mobile?32:60));
    for(let j=0;j<60;j++)step(h,0,0,false,1/60);
    assert(!spray.visible);
    step(h,0,0,true,1/60);assert(spray.count>0);
  }
  h.position={x:kidron(0),z:0};
  for(let j=0;j<60;j++)step(h,0,3,false,1/60);
  assert(!spray.visible);
}
console.log("Bandit duel, breaks, reward limits, translations, fade isolation, waystone relief and splash pools passed");
const clipped=make();
b.fallDirection(clipped,(x,z)=>z< -15?100:0);
assert(-61*Math.cos(clipped.turn)>=-15);

globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({height:1,width:1});
const {GLTFLoader}=await import("../GLTFLoader.js");
const {fitSword}=await import("../shaftArt.js");
for(const folder of ["","mobile/"]){
  const data=readFileSync(new URL("../assets/models/"+folder+"bandit_rigged_game.glb",import.meta.url));
  const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),"");
  let mesh;
  scene.traverse(m=>{if(m.isSkinnedMesh)mesh=m;});
  const count=mesh.geometry.index.count;
  fitSword(scene);
  assert(mesh.geometry.index.count<count&&mesh.geometry.index.count>count*.95);
  const hand=mesh.skeleton.bones.findIndex(b=>b.name==="R_Hand");
  const {skinWeight,skinIndex}=mesh.geometry.attributes;
  let locked=0;
  for(let j=0;j<skinWeight.count;j++)if(skinIndex.getX(j)===hand&&skinWeight.getX(j)===1)locked++;
  assert(locked>100);
}
console.log("Both shipped bandit skeletons and ledge support passed");
