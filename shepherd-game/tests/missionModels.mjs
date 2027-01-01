// Exercise the production object hierarchy without a GPU. Canvas colours
// and skeletons are supplied by the browser in the screenshot tests.
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {missionArt} from '../missionArt.js';
import {updateGoals} from '../mission.js';
const context={
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
 putImageData(){},createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
};
const old=globalThis.document;
globalThis.document={createElement:()=>({getContext:()=>context})};
try{
 for(const site of [0,1,2,3,4]){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,16/9,1,3200);
  const env={land:{floor:()=>0,origin:{y:0}},water:1,propMaps:[null,null,null],civilian:[0,1,2,3,4]};
  const s={site,stage:0,phase:0,point:100,carts:[100,100,100],lanes:[100,100]};
  function person(){
   const model=new T.Group();
   for(const part of ['L_Hand','R_Hand']){
    const arm=new T.Group(),hand=new T.Group();
    model.add(arm);arm.add(hand);hand.name=part;hand.position.set(part==='L_Hand'?-12:12,26,0)
   }
   return model
  }
  const draw=missionArt(scene,env,{s},person);
  cam.position.set(0,730,960);cam.lookAt(0,0,0);
  const named=key=>scene.children.filter(c=>c.name===key);
  const carts=named('Provision wagon'),ships=named('Harbour transport');
  assert.equal(carts.length,[1,3,0,0,1][site]);
  assert.equal(ships.length,site===3?3:0);
  const parts=root=>{const a=[];root.traverse(o=>{if(o.isMesh)a.push(o.geometry)});return a};
  for(const group of [carts,ships])for(const [i,model] of group.entries()){
   let vertices=0,corners=0;
   for(const [j,g] of parts(model).entries()){
    assert(g.index);
    vertices+=g.attributes.position.count;corners+=g.index.count;
    if(i)assert.equal(g,parts(group[0])[j]);
   }
   assert(vertices<corners*.3)
  }
  for(const stage of (site===4?[0,1,2]:[0,1,2,3])){
   s.stage=stage;s.goals=[];
   for(const phase of [0,.25,.8,1]){
    s.phase=phase;updateGoals(s,.016);draw(s,phase+stage,cam);
    for(const [i,cart] of carts.entries()){
     assert(cart.visible&&scene.getObjectByName('Cart hauler '+(i+1)).visible);
     const handles=cart.children[1].children.filter(o=>o.isGroup);
     assert.equal(handles.length,2);
     assert(handles.every(o=>o.scale.y>40&&Number.isFinite(o.scale.y)));
    }
   }
  }
  draw.dispose()
 }
}finally{globalThis.document=old}
console.log('Five scenes, indexed cargo, wheels, shared geometries and two moving grips per hauler passed')
