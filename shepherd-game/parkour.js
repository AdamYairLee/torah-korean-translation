import * as T from './three.module.js';
import {routes,lanes,steer,key,chooseLine,purses,award} from './racePaths.js?v=3.38.0';
import {courseArt,borrow,trumpet} from './raceArt.js?v=3.38.0';
import {display,say,stamp} from './raceUI.js?v=3.38.0';

const flat=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z);
const direction=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z);
const progress=(a,p,b)=>T.MathUtils.clamp(1-flat(p,b)/Math.max(1,flat(a,b)),0,.995);
const restricted=(p,env)=>p.z< -1320||p.z>3015||Math.abs(p.x)>1068||env.temple(p.x,p.z,100);
let lineData,last=-1;
function loadLines(){
 return lineData??=fetch(new URL('./raceLines.json?v=3.38.0',import.meta.url)).then(r=>{
  if(!r.ok)throw Error('Missing race routes');
  return r.json();
 }).catch(e=>{lineData=null;throw e});
}
export function raceHost(world){
 const h=world.player;
 if(!h||!h.userData.grounded||h.userData.climb||world.seat||world.journey||world.float||world.tunnel||world.insideLoom||world.race)return;
 return world.cityCitizens.find(c=>c.visible&&c.userData.entryActive&&
   ['boy1','boy2'].includes(c.userData.citizenKind)&&Math.abs(c.position.y-h.position.y)<68&&flat(c.position,h.position)<90);
}
export function openRace(env){
 const {world:w,hero,stats,pt,scene,camera}=env;
 if(w.race)return;
 if(!['아침','점심','오후'].includes(env.phase()))return env.notice(say('day'));
 if(!env.allowed())return env.notice(say('busy'));
 const anchor=hero.position.clone(),yaw=hero.rotation.y;
 const startView=env.view(),guests=[],hidden=[],buildings=env.colliders.filter(c=>['building','government','palace','rampart','bridge'].includes(c.type));
 const boys=['boy1','boy2'].map(kind=>w.cityCitizens.find(c=>c.userData.citizenKind===kind));
 if(boys.some(b=>!b?.userData.importedModel))return env.notice(say('ready'));
 let index,course,route,points,actors=[],audience=[],art,lines,outlaw;
 let elapsed=0,stage=0,clock=0,mode='offer',returnMode,stroke=0,previous=0,behind=0,delay=0,fade=0;
 let times=[],order=[0,1,2,3],finish=[],playerGate=1,aux,restored=false,paid=false;
 const ui=display(env.host,action);
 const layer=hero.userData.bodyRoot,gear=hero.userData;
 const earlier=layer.rotation.clone(),originY=layer.position.y;
 const undo=[];
 const floor=(x,z)=>env.surface(x,z,1500);
 const point=([x,z])=>new T.Vector3(x,floor(x,z),z);
 const facing=()=>direction(points[0],points[1]);
 const noise=k=>trumpet(...env.audio(),k);
 function select(){
  const old=index??last;
  index=Math.floor(Math.random()*(routes.length-(old>=0?1:0)));
  if(old>=0&&index>=old)index++;
  course=index>>1;route=routes[index];points=route.map(point);
  if(points.some(p=>restricted(p,env)))throw Error('Protected area');
  const pay=purses[course],repeat=stats.done&(1<<course);
  mode='offer';env.lock(false);ui.menu(mode,course,{best:{[course]:stats.best[index]}},[
   '<span>'+say('pay')+'</span><b dir="ltr">'+pay.map(p=>repeat?Math.round(.3*p):p).join(' / ')+' '+say('coins')+'</b>',
   '<span>'+say('goal')+' '+(points.length-1)+'</span><span>'+(repeat?say('reduced'):'')+'</span>'
  ]);
  ui.sketch(points,buildings);
 }
 function cleanPose(){
  for(const [bone,q] of undo)bone.quaternion.copy(q);
  undo.length=0;
  if(aux){layer.rotation.copy(aux);layer.position.y=originY;aux=null}
 }
 function pose(name,x,z=0){
  const bone=gear.importedAvatar?.getObjectByName(name);
  if(!bone)return;
  undo.push([bone,bone.quaternion.clone()]);bone.rotateX(x);bone.rotateZ(z);
 }
 function removeCast(){
  cleanPose();art?.dispose();art=null;
  for(const b of guests.splice(0))b.restore();
  for(const [obj,visible] of hidden.splice(0))obj.visible=visible;
  outlaw?.removeFromParent();
  actors=[];audience=[];layer.position.y=originY;layer.rotation.copy(earlier);
  gear.staff.visible=true;gear.waistClub.visible=true;
  env.place(anchor,yaw);env.view(startView);env.clear();
 }
 function exit(){
  if(restored)return;
  restored=true;removeCast();ui.dispose();document.body.classList.remove('racing');
  w.race=null;env.lock(true);env.save();
 }
 function cancel(){if(mode==='offer'||mode==='ready'||mode==='result')return exit();
  if(mode==='pause')return action('back');
  if(mode!=='running'&&mode!=='intro')return;
  returnMode=mode;mode='pause';ui.frame(0,'');env.clear();env.lock(false);ui.menu(mode,course,stats)
 }
 function action(k){
  if(restored)return;
  if(['exit','later','quit'].includes(k))return exit();
  if(['roll','start','again'].includes(k)&&!['아침','점심','오후'].includes(env.phase())){
   exit();env.notice(say('day'));return;
  }
  if(k==='roll'){if(actors.length)removeCast();select();return}
  if(k==='start'||k==='again'){
   if(!['offer','result'].includes(mode))return;
   if(actors.length)removeCast();
   mode='ready';ui.menu('ready',course,stats);env.lock(true);
   Promise.all([loadLines(),env.bandit()]).then(([data,model])=>{
    if(restored)return;
    lines=data;outlaw=model;
    setup();
   }).catch(err=>{console.error(err);exit();env.notice(say('error'))});
  }
  if(k==='back'&&mode==='pause'){mode=returnMode;ui.menu('play');env.lock(true)}
 }
 function reset(reason){
  if(mode!=='running'||delay>0)return;
  const p=points[playerGate-1],angle=direction(p,points[playerGate]);
  env.place(p.clone().setY(p.y+pt),angle);env.view([0,angle,-.31]);env.clear();
  Object.assign(actors[0],{fall:null,vault:0,roll:0});
  delay=3;stroke=0;fade=.26;ui.toast(reason||'reset');
 }
 function safeSeat(mark,side){
  for(const d of [80,96,116,136,158,184])for(const angle of [0,.55,-.55,1,-1,1.5,-1.5,2.4,-2.4,3.14]){
   const x=mark.x+side*d*Math.cos(angle),z=mark.z+d*Math.sin(angle);
   const y=env.ground(x,z),p=new T.Vector3(x,y+pt,z);
   if(!restricted(p,env)&&!env.solid(p,21)&&!env.solid(p.clone().setY(y+47),19)&&
      Math.abs(y-mark.y)<210&&audience.every(o=>flat(p,o.actor.position)>43))return p.setY(y);
  }
 }
 function setup(){
  last=index;mode='intro';clock=elapsed=stage=stroke=behind=delay=0;paid=false;playerGate=1;
  order=[0,1,2,3];times=[];finish=[];previous=0;
  ui.reset();ui.menu('play');env.clear();env.view([0,facing(),-.28]);
  art=courseArt(scene,points);
  for(const obj of [...w.enemies,...w.projectiles,...w.sheep,w.camel,w.dog].filter(Boolean)){
   hidden.push([obj,obj.visible]);obj.visible=false;
  }
  scene.add(outlaw);
  actors=[hero,...boys,outlaw].map((obj,id)=>{
   const body=id?new T.Object3D():hero,a=[route[0][0]+lanes[id],route[0][1]];
   const p=point(a);p.y+=pt;
   if(id){body.position.copy(p);Object.assign(body.userData,{grounded:true,verticalVelocity:0})}
   else env.place(p,facing());
   body.rotation.y=facing();
   const puppet=id?borrow(obj):null;
   if(puppet){guests.push(puppet);obj.position.copy(p);obj.position.y-=pt;obj.rotation.y=facing()}
   return {id,body,puppet,gate:1,a,steps:0,acc:0,pace:[1,.86,.91,1][id],swing:0,cool:0,stop:0,move:new T.Vector3(),far:new T.Vector3()};
  });
  const crowd=[...(w.kohanim||[]),w.southGateGuard,w.eastGateGuard,...w.cityCitizens.filter(c=>!boys.includes(c))].filter(Boolean);
  crowd.forEach((obj,i)=>{
   const mark=i<4?points.at(-1):i===4?points[0]:points[Math.floor(points.length*(i===5?.35:.66))];
   const spot=safeSeat(mark,i%2?1:-1)||safeSeat(points[0],i%2?1:-1);
   if(!spot)return;
   const puppet=borrow(obj,!!obj.userData.isKohen);guests.push(puppet);audience.push(puppet);
   obj.position.copy(spot);obj.rotation.y=direction(spot,mark);
  });
  fade=.55;ui.frame(1,'');
 }
 function npc(r,dt){
  const {body,puppet,id}=r,p=body.position,d=body.userData,actor=puppet.actor;
  const far=flat(hero.position,p)>1250;
  r.acc+=dt*60*r.pace;
  r.swing=Math.max(0,r.swing-dt);r.cool=Math.max(0,r.cool-dt);
  while(!times[id]&&r.acc>=1){
   r.acc--;
   const b=route[r.gate],target=points[r.gate];
   if(!r.plan){
    const list=lines[key(r.a,b)];
    r.plan=chooseLine(list,id);
    r.miss=r.plan[4]>0&&Math.random()<[0,.018,.085,.07][id];r.steps=0;r.stop=0;
   }
   if(r.recover){
    env.vertical(body,1/60,false);
    if(d.grounded){r.recover=false;r.acc=-16;r.fell=true}
    continue;
   }
   const x=p.x,z=p.z;
   steer(body,r.a,b,r.plan,r,env);
   if(d.climb&&id===1)r.acc+=.08;
   if(d.climb&&id===3)r.acc+=.17;
   if(flat(p,target)<1&&Math.abs(p.y-pt-target.y)<3&&d.grounded){
    r.a=b;r.plan=null;r.gate++;
    // Remove sub-unit residuals between two validated legs.
    p.set(target.x,target.y+pt,target.z);
    if(r.gate===points.length){times[id]=elapsed;finish.push(id)}
   }else if(++r.steps>Math.max(450,r.plan[3]+125)||restricted(p,env)||p.z>2970){
    // A blocked runner, like David, must return to the last passed gate.
    const foot=point(r.a);p.copy(foot);p.y+=pt;
    Object.assign(d,{grounded:true,takeoff:null,climb:null,departure:null,clearFooting:null,verticalVelocity:0});
    r.plan=null;r.acc=-180;r.stop=0;r.steps=0;r.fell=true;
   }
   if(Math.hypot(p.x-x,p.z-z)>.1)body.rotation.y=Math.atan2(p.x-x,p.z-z);
  }
  actor.position.copy(p);actor.position.y-=pt;
  actor.rotation.y+=Math.atan2(Math.sin(body.rotation.y-actor.rotation.y),Math.cos(body.rotation.y-actor.rotation.y))*Math.min(1,dt*15);
  if(times[id]){actor.position.x+=lanes[id]*.51;actor.rotation.y=facing()+Math.PI}
  actor.visible=!far;
  if(!far)puppet.pose(times[id]?finish[0]===id?'win':'rest':r.recover?'slip':r.acc<0?'rest':d.climb?'climb':!d.grounded?'jump':'run',elapsed*14+id,Math.sin(r.swing/.55*Math.PI));
 }
 function standings(){
  for(const r of actors){
   const j=r.id?r.gate:playerGate;
   r.score=times[r.id]?points.length+4-finish.indexOf(r.id):j-1+progress(points[j-1],r.body.position,points[j]);
  }
  order.sort((a,b)=>actors[b].score-actors[a].score||a-b);
  const raider=actors[3],q=raider.body.position;
  const now=actors[0].score-actors[3].score;
  if(previous<0&&now>=0&&elapsed>1.5&&!times[0]&&!times[3]&&raider.cool<=0&&flat(hero.position,q)<79&&Math.abs(hero.position.y-q.y)<40&&Math.random()<.48){
   raider.swing=.55;raider.cool=6;
  }
  previous=now;
  if(raider.swing>.13&&raider.swing<.32&&!raider.hit){
   raider.hit=true;
   if(flat(hero.position,q)<74&&Math.abs(hero.position.y-q.y)<38&&gear.grounded){
    stroke=.65;ui.toast('hit');env.bump();
   }
  }
  if(raider.swing===0)raider.hit=false;
 }
 function finishPlayer(){
  times[0]=elapsed;finish.push(0);mode='finish';stage=0;env.clear();
  noise('end');
 }
 function results(){
  if(paid)return;
  paid=true;mode='result';env.lock(false);env.clear();
  finish.sort((a,b)=>times[a]-times[b]);
  const rank=finish.indexOf(0)+1;
  const {coins,gain}=award(stats,course,rank,env.respect());
  const record=!stats.best[index]||times[0]<stats.best[index];
  if(record)stats.best[index]=times[0];
  env.pay(coins,gain,anchor);
  const rows=[...finish,...order.filter(id=>!times[id])].map((id,i)=>'<span>'+(i+1)+' · '+ui.names[id]+'</span><b dir="ltr">'+(times[id]?stamp(times[id]):say('pending'))+'</b>');
  rows.push('<b>+'+coins+' '+say('coins')+'</b><b>'+(gain?'+'+gain+' '+say('respect'):'')+'</b>');
  if(record)rows.push(say('record'));
  ui.menu('result',course,{best:{[course]:stats.best[index]}},rows);
 }
 function playerPose(dt){
  const p=hero.position;
  gear.staff.visible=gear.waistClub.visible=false;
  aux=layer.rotation.clone();
  const u=actors[0];
  if(mode==='intro'||mode==='finish'){
   const win=mode==='finish'&&finish[0]===0;
   layer.rotation.x=win?-.08:mode==='intro'?.16:.39;
   for(const side of ['L','R'])pose(side+'_Upperarm',win?2.62:.5,win?(side==='L'?.43:-.43):0);
   return;
  }
  if(gear.climb){u.fall=null;u.vault=0;return}
  if(!gear.grounded){
   u.fall=Math.max(u.fall??p.y,p.y);
   if(u.vault>0){pose('R_Upperarm',-.8);pose('L_Thigh',.8);layer.rotation.z=.42;u.vault-=dt}
  }else{
   if(u.fall>p.y+115){u.roll=.52;ui.toast('fall')}
   u.vault=0;
   u.fall=null;
   if(u.roll>0){
    const theta=1-u.roll/.52;
    layer.rotation.x=Math.PI*2*theta;layer.position.y-=Math.sin(theta*Math.PI)*9/hero.scale.y;
    pose('L_Thigh',1.18);pose('R_Thigh',1.18);pose('Spine01',-.52);u.roll-=dt;
   }else if(stroke>0){
    layer.rotation.z=.24*Math.sin(stroke*12);pose('L_Upperarm',1.1);pose('R_Upperarm',1.1);
   }else if(env.wall(p)){
    pose('L_Upperarm',.12,1);pose('R_Upperarm',.12,-1);
   }
  }
 }
 function frame(dt){
  if(!actors.length||mode==='pause'||mode==='result')return;
  clock+=dt;stage+=dt;stroke=Math.max(0,stroke-dt);delay=Math.max(0,delay-dt);
  let text='';
  if(mode==='intro'){
   const count=Math.ceil(4.35-stage);
   if(count<=3&&count>0){
    text=String(count);if(count!==behind)noise('tick');behind=count;
   }
   for(const r of actors.slice(1))r.puppet.pose('prepare',clock*4+r.id);
   if(stage>=4.35){mode='running';stage=0;behind=0;noise('go')}
  }else if(mode==='running'){
   elapsed+=dt;
   if(delay>0)text=String(Math.ceil(delay));
   else if(stage<.65)text=say('go');
   const target=points[playerGate],p=hero.position;
   if(restricted(p,env)||(!env.inside(p)&&!env.wall(p)))reset();
   if(delay<=0&&flat(p,target)<59&&Math.abs(p.y-pt-target.y)<39&&!gear.climb){
    playerGate++;noise('gate');
    if(playerGate===points.length)finishPlayer();
    else if(playerGate===points.length-1)ui.toast('last');
   }
   const before=order.indexOf(0);
   for(let id=1;id<4;id++)npc(actors[id],dt);
   standings();
   if(mode==='running'&&stage>3&&order.indexOf(0)!==before&&clock>behind&&Math.random()<.45){
    ui.toast(order.indexOf(0)<before?'pass':'taunt');behind=clock+8;
   }
   if(mode==='running'&&clock>behind&&Math.cos(direction(p,points[playerGate])-env.view()[1])<-.48&&flat(p,target)>115){
    ui.toast('lost');behind=clock+4;
   }
  }else if(mode==='finish'){
   for(let id=1;id<4;id++)npc(actors[id],dt*(stage<1?.32:1));
   elapsed+=dt*(stage<1?.32:1);
   if(stage>3.5)results();
  }
  if(mode==='intro'||mode==='finish'){
   const h=hero.position,yaw=mode==='intro'?facing()+Math.PI*(1-T.MathUtils.smoothstep(stage,0,2.65)):hero.rotation.y+Math.PI+.4*Math.sin(stage);
   camera.position.set(h.x-Math.sin(yaw)*180,h.y+61,h.z-Math.cos(yaw)*180);
   env.shorten(h,camera.position);
   camera.lookAt(h.x,h.y+6,h.z);camera.updateMatrixWorld();
  }
  playerPose(dt);
  for(const g of audience){
   const pos=g.actor.position,dist=flat(pos,hero.position);
   g.actor.visible=dist<1100;
   if(!g.actor.visible)continue;
   g.actor.rotation.y=direction(pos,hero.position);
   g.pose(dist<210||mode==='finish'?'cheer':'idle',clock*9+pos.x);
  }
  art.frame(playerGate,clock,hero.position);
  ui.hud(elapsed,order,playerGate,points,actors,camera,env.view()[1],buildings);
  fade=Math.max(0,fade-dt);ui.frame(Math.min(1,fade*2),text);
 }
 const race={cancel,exit,reset,frame,cleanPose,get active(){return !!actors.length},
  get stopped(){return mode!=='running'||delay>0},get slow(){return stroke>0?.36:1},
  get overlay(){return ['pause','offer','ready','result'].includes(mode)},
  get state(){return {mode,index,points,actors,playerGate,elapsed,order}},
  key(ev){
   if(ev.code==='Escape'){if(!ev.repeat)cancel();return true}
   if(this.overlay)return false;
   if(ev.code==='KeyR'&&!ev.repeat)reset();
   // Holding movement during the countdown starts the runner on the gun.
   // Movement is gated in the physics step, not by dropping the key-down.
   if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(ev.code))return mode==='finish';
   return this.stopped||!['ShiftLeft','ShiftRight'].includes(ev.code);
  },
  vault(move){
   if(!gear.grounded||!actors.length||mode!=='running')return false;
   const p=hero.position,q=move.clone().normalize().multiplyScalar(21).add(p);
   if(!env.solid(q,13)||env.solid(q.setY(q.y+47),13))return false;
   actors[0].vault=.42;return true;
  }
 };
 w.race=race;
 env.clear();document.body.classList.add('racing');select();
}
