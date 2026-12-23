// Run with node tests/journey.mjs. Exercise the lesson state machine without a GPU.
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {journey} from '../journey.js';
import {lines,translator} from '../journeyText.js';
import {floor} from '../travel.js';
import {settle} from '../wells.js';
const element=()=>({children:[],classList:{add(){},toggle(){},remove(){}},style:{},setAttribute(){},append(){},querySelector(){return element()}});
const panel=element();
panel.children=Array.from({length:5},element);
panel.children[3].children=Array.from({length:3},element);
global.document={createElementNS:()=>({addEventListener(){}}),body:element(),createElement:()=>panel,getElementById:element,documentElement:{}};
const {Vector3:V,Group}=T;
for(const lang of ['ko','en','he'])for(const [id,values] of Object.entries(lines)){
  assert.equal(values.length,3,id);
  const s=translator(lang)(id);
  assert.ok(s.trim().length,id);
  if(lang!=='ko')assert.doesNotMatch(s,/[가-힣]/);
}
for(const lang of ['ko','en','he'])for(const mobile of [false,true]){
  document.documentElement.lang=lang;
  const scene=new T.Scene(),player=new Group(),p=player.position,camera=new T.PerspectiveCamera();
  const camp=new V(-932,0,-6940),well={},state={stones:0,money:49,respect:10};
  scene.fog=new T.FogExp2();
  const mt={dirtMap:null,player,sheep:[new Group(),new Group(),new Group()],enemies:[],projectiles:[],goalSite:new Group(),
    miniView:{end(){this.dx=this.dz=0}},dog:new Group(),wells:[well],wellGroup:{children:[new Group()]}};
  const game={scene,mt,mobile,camp,camera,state,feet:30,ground:floor,yaw:0,pitch:0,position(q){p.set(q.x,30,q.z)},
    placeWell(){},disarm(){this.aim=this.spin=false},bleat(){},animate(){},rock(){},practice(){},startPitch(){},
    spawn(){const w=new Group();scene.add(w);mt.enemies.push(w);return w},refill(){state.stones=6},stop(){},vista(){}};
  const session=journey('title',game);
  const expect=id=>assert.equal(session.step,id,lang+' '+id);
  function tick(count=1){
    for(let k=0;k<count;k++){
      mt.sheep.forEach((s,i)=>session.herd(s,i,.05));
      session.hunt(.05);session.frame(.05);
    }
  }
  tick(70);expect('look');game.yaw=1;tick(20);expect('move');
  p.x+=70;tick();expect('run');p.x+=155;tick();expect('run');game.running=true;p.z-=145;tick();expect('jump');
  player.userData.verticalVelocity=50;tick();expect('call');player.userData.grounded=true;session.call();tick(85);expect('pet');
  tick(130);expect('pan');tick(60);expect('well');assert.equal(mt.miniView.dx,0);assert.equal(session.water,18);
  settle(well,mt.sheep);p.set(well.x,well.y+30,well.z+135);
  for(let i=0;i<360&&session.step!=='pick';i++)tick();
  expect('pick');assert.equal(session.water,100);
  state.stones++;tick();expect('sight');
  camera.position.copy(p);camera.updateMatrixWorld();
  game.aim=true;tick();expect('aim');
  camera.lookAt(mt.practiceTarget.position.clone().add(new V(0,108,0)));camera.updateMatrixWorld();
  tick();expect('spin');session.fire(.05);tick(25);assert.equal(mt.enemies.length,0);
  for(let shot=0;shot<3;shot++){
    game.spin=true;game.charge=.9;tick();expect('shoot');
    session.fire(.9);game.spin=false;tick();
    assert.equal(mt.enemies.length,shot===2?1:0);
  }
  expect('wolf');tick(55);expect('defend');session.fire(.6);tick(83);expect('club');
  // At striking distance the wolf must not disappear behind the player.
  const look=new V();
  session.frameWolf(camera.position,look);camera.lookAt(look);camera.updateMatrixWorld();
  const beast=mt.enemies[0].position.clone();beast.y+=19;
  assert.ok(Math.abs(p.clone().project(camera).x-beast.project(camera).x)>.24);
  game.rod=true;tick();session.won(mt.enemies[0]);expect('camp');
  game.resting=true;tick();expect('rest');session.finish();expect('reward');
  tick(620);expect('finale');assert.ok(session.skyline);assert.ok(mt.seat);
  assert.equal(state.money,49);assert.equal(state.respect,10);
}
console.log('First steps: 3 languages × 2 control schemes passed');
