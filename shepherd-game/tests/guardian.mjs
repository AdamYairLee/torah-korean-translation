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
