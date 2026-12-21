import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../three.module.js';
import {Sheepdog,tend} from '../Sheepdog.js';
const src=readFileSync(new URL('../game.js',import.meta.url),'utf8');
const advance=Function(src.slice(src.indexOf('function actionStep('),src.indexOf('function updateSpecialSlingAttack('))+';return actionStep;')();
for(const hz of [8,20,30,60,120]){
 const a={active:true,elapsed:0,releaseAt:2960};
 let contacts=0;
 for(let i=0;i<900&&a.elapsed<4380;i++){
  const dt=advance(a,i%17===0?4.5:1/hz);
  assert.ok(dt>0&&dt<=.05);
  if(a.elapsed===a.releaseAt)contacts++;
 }
 assert.equal(contacts,1);
 assert.ok(a.elapsed>=4380);
}
for(const small of [false,true]){
 const d=new Sheepdog(small),camp=new T.Vector3(300,0,0);
 const mt={player:{position:new T.Vector3(-250,0,0)},sheep:[-35,0,35].map(z=>({position:new T.Vector3(0,0,z)})),guide:{closed:()=>false,clear:()=>true}};
 const step=(active=false)=>tend(d,1/30,mt,camp,{active},x=>.02*x);
 for(let j=0;j<150;j++){
   for(const s of mt.sheep)s.position.x+=2;
   step();
 }
 assert.ok(d.position.distanceTo(camp)<120);
 d.updateMatrixWorld(true);d.skeleton.update();
 const size=new T.Box3().setFromObject(d.near,true).getSize(new T.Vector3());
 assert.ok(size.y>20&&size.y<31);
 assert.ok(d.near.isSkinnedMesh);
 assert.equal(d.near.geometry,d.far.geometry);
 mt.player.position.x=-3000;
 for(let j=0;j<250;j++)step(true);
 const radius=d.position.distanceTo(camp);
 assert.ok(radius>160&&radius<250);
 assert.ok(d.guarding&&!d.visible);
 mt.player.position.copy(camp);step();
 assert.ok(!d.guarding&&d.visible);
 mt.sheep=[];step();
 assert.ok(!d.visible);
 d.dispose();
}
console.log('Guard patrol, flock following, LOD and release frame checks passed');
// Sample the entire contact phase, with both mirrored pairs on a slope.
for(const low of [false,true]){
 const d=new Sheepdog(low),v=new T.Vector3(),k=d.scale.x;
 assert.ok(d.near.geometry.index.count/3<(low?6500:13000));
 const {skinIndex:ids,skinWeight:w}=d.near.geometry.attributes;
 let blended=0;
 for(let i=0;i<w.count;i++){
  assert.ok(ids.getX(i)<d.skeleton.bones.length&&ids.getY(i)<d.skeleton.bones.length);
  assert.ok(Math.abs(w.getX(i)+w.getY(i)-1)<1e-6);
  if(w.getX(i)*w.getY(i)>0)blended++;
 }
 assert.ok(blended>100);
 d.updateMatrixWorld(true);
 for(const {hip,shin,ankle,paw,front} of d.legs){
  assert.equal(paw.parent,ankle);
  assert.equal(ankle.parent,shin);
  const elbow=shin.getWorldPosition(v).x;
  const wrist=ankle.getWorldPosition(v).x;
  if(front){
   assert.ok(elbow<hip.getWorldPosition(v).x);
   assert.ok(Math.abs(wrist-elbow)<k*.04);
  }else assert.ok(elbow>wrist+k*.1&&elbow>hip.getWorldPosition(v).x);
 }
 for(const slope of [-.4,-.18,0,.18,.4])for(const speed of [0,42,95,155]){
  const floor=x=>slope*x;
  for(let j=0;j<90;j++){
   d.phase=j*Math.PI/45;
   d.gait(speed,0,floor);
   d.updateMatrixWorld(true);
   for(const leg of d.legs){
    leg.paw.getWorldPosition(v);
    const clearance=(v.y-floor(v.x))/k-.021;
    assert.ok(clearance>=-.001);
    if(leg.contact)assert.ok(clearance<.001);
   }
  }
 }
 d.dispose();
}
console.log('Anatomy, blend weights and paw support on five grades passed');
