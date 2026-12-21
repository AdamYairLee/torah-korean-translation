import assert from "node:assert/strict";
import {begin,trails,advance,action,use,combat,active,strike,loot,warning} from "../tsinor.js";
const restore=p=>begin(p.source,JSON.parse(JSON.stringify(p)));
const entry=(level,index,roll=.0199)=>{
  const route=level?trails.upper:trails.lower;
  const values=[.42,.875,roll,level?.75:.25,(index-6+.5)/(route.length-12)];
  return begin(level,null,()=>values.shift());
};
const place=(p,[x,z])=>Object.assign(p,{x:x*104,z:z*104});
const counts={};
for(let i=0;i<10000;i++){
  const n=loot(i/10000);counts[n]=(counts[n]||0)+1;
}
assert.deepEqual(counts,{0:5000,1:3000,2:1400,5:500,10:100});
assert.equal(entry(0,6,.07).foe,null);
assert.equal(restore(entry(0,6,.99)).foe,null);
for(let k=0;k<10;k++){
  const p=begin(0,null,()=>(k+.5)/10);
  const next=begin(0,null,()=>(k+.5)/10,p.jar);
  assert.notEqual(p.jar,next.jar);
  const saved=restore(p);
  assert.equal(saved.jar,p.jar);assert.equal(saved.amount,p.amount);
  let found=false;
  for(const [x,z] of trails.room){
    if(action(place(p,[x,z]))==="조사하기"){
      assert.equal(use(p),"found");
      assert.equal(use(restore(p)),undefined);
      found=true;break;
    }
  }
  assert(found,"inaccessible "+k);
}
for(const fps of [24,30,60,120]){
  const dt=1/fps;
  for(const [level,route] of [trails.lower,trails.upper].entries()){
    for(let i=6;i<route.length-6;i++)for(const direction of [-1,1]){
      let p=place(entry(level,i),route[i+4*direction]);
      assert.equal(combat(p,dt,0),"warning");
      assert(!active(p)&&strike(p));
      for(let t=0;t<2*fps;t++)assert.equal(combat(p,dt,0),undefined);
      p=restore(p);let hurt=false;
      for(let t=0;t<13*fps;t++){
        if(combat(p,dt,0)==="damage"){hurt=true;break;}
      }
      assert(hurt,"approach "+[fps,level,i,direction]);
      const yaw=Math.atan2(p.foe.x-p.x,p.foe.z-p.z);
      assert(strike(p));assert(!strike(p));
      for(let t=0;t<fps*.7;t++)combat(p,dt,yaw+Math.PI);
      assert.equal(p.foe.hp,164,"facing");
      let hits=0;
      for(let t=0;t<fps*8&&p.foe;t++){
        strike(p);if(combat(p,dt,yaw,()=>1)==="hit")hits++;
      }
      assert.equal(hits,5);assert.equal(p.foe,null);
    }
  }
  const p=entry(0,7);place(p,[6,15]);
  Object.assign(p.foe,{x:p.x,z:p.z-44,mode:"wind",timer:.51,seen:true,lit:true});
  for(let t=0;t<fps*1.5;t++){
    advance(p,dt,1,0,0,true);
    assert.notEqual(combat(p,dt,Math.PI),"damage");
  }
  assert.equal(use(p),0);
}
console.log("All ambush starts both ways at 24/30/60/120 Hz, wind-up evasion, escape, loot, restore passed");
for(const [level,route] of [trails.lower,trails.upper].entries()){
  for(const [roll,kind,name] of [[.02,"snake","뱀"],[.04499,"snake","뱀"],[.045,"scorpion","전갈"],[.06999,"scorpion","전갈"]]){
    let p=place(entry(level,7,roll),route[9]);
    assert.equal(combat(p,.02,0),"warning");
    p=restore(p);assert.equal(p.foe.kind,kind);
    const yaw=Math.atan2(p.foe.x-p.x,p.foe.z-p.z);
    assert.equal(warning(p,yaw),"앞쪽에서 "+name+"의 소리가 들립니다");
    assert.equal(warning(p,yaw+Math.PI),"뒤쪽에서 "+name+"의 소리가 들립니다");
    let damage=false;
    for(let i=0;i<600&&!damage;i++)damage=combat(p,1/30,yaw)==="damage";
    assert(damage);
    const aim=Math.atan2(p.foe.x-p.x,p.foe.z-p.z);
    assert(strike(p));
    for(let i=0;i<12;i++)combat(p,1/30,aim,()=>0);
    assert.equal(p.foe.mode,kind==="snake"?"escape":"fallen");
  }
}
for(const [roll,prob] of [[.01,.19],[.03,.4],[.05,0]]){
  for(const fear of [false,true]){
    if(fear&&!prob)continue;
    const p=place(entry(0,7,roll),[6,15]);
    Object.assign(p.foe,{x:p.x,z:p.z-68,mode:"recover",timer:1,lit:true,seen:true});
    const before=p.z;
    assert(strike(p));
    for(let i=0;i<9;i++){
      advance(p,1/30,1,0,Math.PI,true);
      combat(p,1/30,Math.PI,()=>prob-(fear?.001:0));
    }
    assert(Math.abs(before-p.z-27.9)<.001);
    assert.equal(p.foe.mode==="escape",fear);
    if(!fear)assert.equal(p.foe.hp,roll===.03?17:roll===.01?126:0);
  }
}
const encounters={none:0,robber:0,snake:0,scorpion:0};
for(let i=0;i<10000;i++){
  const foe=entry(0,6,(i+.5)/10000).foe;
  encounters[foe?(foe.kind||'robber'):'none']++;
}
assert.deepEqual(encounters,{none:9300,robber:200,snake:250,scorpion:250});
