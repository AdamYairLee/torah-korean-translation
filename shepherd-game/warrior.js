import {compileWorld} from "./daylight.js?v=3.33.0";
import * as T from './three.module.js';
import {band} from './warBand.js?v=3.47.1';
import {groundSet,effects} from './warArt.js?v=3.48.0';
import {combat,posture} from './warMoves.js?v=3.48.0';
import {hud} from './warHud.js?v=3.48.0';
import {tr,title,campAsset} from './warCamp.js?v=3.44.3';
const {sin,cos,min,max,PI,atan2}=Math;
const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
const flat=()=>0;
export function voices(audio){
 const [ctx,bus]=audio();
 if(!ctx||!bus)return ()=>{};
 const sample=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.35),ctx.sampleRate),pcm=sample.getChannelData(0);
 for(let i=0;i<pcm.length;i++)pcm[i]=Math.random()*2-1;
 return (what,amount)=>{
  const sw=what==='swing',hurt=what==='hurt',at=ctx.currentTime;
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  source.buffer=sample;filter.type='bandpass';filter.Q.value=sw?.82:1.36;
  filter.frequency.setValueAtTime(sw?390:1970,at);filter.frequency.exponentialRampToValueAtTime(sw?2650:147,at+.145);
  gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.32*amount,at+(sw?.088:.008));gain.gain.exponentialRampToValueAtTime(.001,at+.31);
  source.connect(filter).connect(gain).connect(bus);source.start(at);source.stop(at+.32);
  if(!sw){
   const thud=ctx.createOscillator(),g=ctx.createGain();thud.type=hurt?'triangle':'sine';
   thud.frequency.setValueAtTime(hurt?163:106,at);thud.frequency.exponentialRampToValueAtTime(37,at+.19);
   g.gain.setValueAtTime(.33*amount,at);g.gain.exponentialRampToValueAtTime(.0001,at+.25);
   thud.connect(g).connect(bus);thud.start();thud.stop(at+.26);
  }
 };
}
export function release(scene){
 const disposable=new Set();
 scene.traverse(o=>{
  if(o.isInstancedMesh)disposable.add(o);
  if(o.userData.borrowedOlives||o.userData.borrowedActor)return;
  if(o.geometry&&!o.isSprite)disposable.add(o.geometry);
  if(o.material){disposable.add(o.material);if(!o.userData.keepMaps&&o.material.map)disposable.add(o.material.map)}
 });
 for(const item of disposable)item.dispose();
}
export function encounter(env){
 const {renderer,world,site,state}=env,hero=world.player,d=hero.userData,root=d.bodyRoot;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,innerWidth/innerHeight,2,7500);
 const name=env.nest?tr('길보아산 · 둥지를 지켜라','Mount Gilboa · Defend the Nest','הר הגלבוע · הגנו על הקן'):title();
 const count=env.nest?6:10+Math.floor(Math.random()*6),keys={},controls=new AbortController();
 const ui=hud(count),saved=[],oldRatio=renderer.getPixelRatio();
 const fullscreen=document.createElement('span');
 fullscreen.dir='auto';
 fullscreen.textContent=tr('F11키 - 전체 화면 켜기 / 끄기','F11 - Toggle fullscreen','מקש F11 להפעלה או לכיבוי של מסך מלא');
 fullscreen.style.cssText='position:absolute;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);padding:4px 10px;background:#140e09ad;border-radius:0 0 8px 8px;color:#fff2ca;font-size:12px;white-space:nowrap';
 ui.el.append(fullscreen);
 let mode='prepare',prev=0,prevGap=0,time=0,closed=false,paused=false,held=null,heldAt=0,cam=PI,pitch=.62;
 let game,crowd,fx,weather,resizeTo=0,ready=false,performanceDebt=0,checkAt=2,finishing=0;
 const flock=world.boarded||env.nest?[]:world.sheep.filter(o=>!o.userData.safeHold&&o.parent);
 const dog=flock.length?world.dog:null,camel=world.camel&&dog?new world.camel.constructor({mobile:true}):null;
 if(camel)camel.scale.copy(world.camel.scale);
 const fleece=flock.flatMap(o=>[o.userData.importedSheepModel,o.userData.flockRig?.mesh]).filter(Boolean).map(m=>[m,m.visible]);
 const delay=dog?6.2:0,road=atan2(-site.x,-site.z);
 const animals=[...flock,dog,camel].filter(Boolean),allies=[hero,...animals];
 const lock=()=>renderer.domElement.requestPointerLock?.()?.catch?.(()=>{});
 function clear(){held=null;for(const k in keys)keys[k]=false}
 let resultTimer;
 function leaveResult(){
  if(closed||mode!=='result')return;
  mode='leaving';
  ui.fade.style.opacity=1;
  const fade=ui.fade.animate([{opacity:0},{opacity:1}],{duration:400,easing:'ease-in-out'});
  fade.finished.then(close,close);
 }
 function close(){
  if(closed)return;
  closed=true;clearTimeout(resultTimer);clear();controls.abort();
  d.restoreFallPose?.();
  for(const [m,visible] of fleece)m.visible=visible;
  camel?.dispose();
  // Locomotion edits Euler yaw alone. Converting a saved quaternion to XYZ
  // folds headings past 90 degrees and leaves half-turns on X and Z.
  for(const [actor,parent,pos,rot,vis] of saved){
   parent?.add(actor);actor.position.copy(pos);actor.rotation.copy(rot);actor.visible=vis;
  }
  if(dog){dog.parts.visible=true;dog.far.visible=false}
  root.rotation.set(0,0,0);root.position.set(0,d.bodyBaseY,0);
  for(const o of allies)if(o.parent===scene)scene.remove(o);
  const curtain=mode==='leaving'?ui.fade:null;
  if(curtain){
   // Keep the completed fade over the canvas until the first overworld draw.
   curtain.className='';curtain.style.cssText='position:absolute;inset:0;background:#090604;z-index:1901;pointer-events:none';
   ui.el.parentNode.append(curtain);
  }
  ui.destroy();env.exit(oldRatio,curtain);
  // Return input immediately. Retire only encounter-owned GPU objects.
  const retire=()=>{
   for(const p of crowd?.pools||[])p.vat.dispose();
   release(scene);
  };
  if(window.requestIdleCallback)window.requestIdleCallback(retire,{timeout:800});
  else setTimeout(retire,80);
 }
 function halt(){
  if(mode==='result'||mode==='leaving'||mode==='prepare')return;
  clear();paused=true;env.score('pause');
  ui.call(tr('메뉴','Menu','תפריט'),tr('Enter  계속하기     Esc  전투 포기','Enter  Resume     Esc  Leave','Enter  המשך     Esc  יציאה'));
 }
 function handle(e){
  const key=e.code;
  if(e.type==='mousemove'){
   if(mode==='fight'&&!paused){cam-=e.movementX*.003;pitch=T.MathUtils.clamp(pitch+e.movementY*.002,.21,.77)}
   return;
  }
  const press=e.type==='keydown'||e.type==='mousedown';
  if(press&&e.repeat)return;
  if(mode==='leaving')return;
  if(mode==='result')return;
  if(press&&key==='Escape'){if(paused||mode==='prepare')close();else halt();return}
  if(paused){
   if(press&&(key==='Enter'||e.button===0)){paused=false;prev=0;lock();ui.call();env.score('resume')}
   return;
  }
  if(press&&e.button===0&&!document.pointerLockElement)lock();
  if(mode==='intro'&&press&&(key==='Space'||key==='Enter')){time=delay+4.7;ui.fade.style.opacity=0;return}
  if(mode!=='fight'||finishing)return;
  if(key)keys[key]=press;
  if(press&&(key==='KeyQ'||key==='KeyE'))game.press(key==='KeyQ'?'homer':'quake');
  if(key==='KeyJ'&&press)game.press('tap');
  if(e.button===0){
   const id=key||'mouse';
   if(press&&held===null){held=id;heldAt=performance.now()}
   else if(!press&&held===id){held=null;game.press(performance.now()-heldAt>=420?'charge':'tap')}
  }
 }
 function listen(type,fn){
  window.addEventListener(type,fn,{capture:true,signal:controls.signal});
 }
 for(const type of ['keydown','keyup','mousemove','mousedown','mouseup','pointerdown','pointerup','wheel','contextmenu']){
  listen(type,e=>{
   if(e.code==='F11'||e.key==='F11')return;
   e.stopImmediatePropagation();
   if(!type.startsWith('pointer')&&type!=='mousemove'&&e.cancelable)e.preventDefault();
   if(type==='pointerdown'||type==='pointerup')return;
   if(type!=='wheel'&&type!=='contextmenu')handle(e);
  });
 }
 listen('click',e=>{
  if(mode!=='result'&&mode!=='leaving')return;
  e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();handle(e);
 });
 listen('blur',halt);
 const wait=tr('전투 준비 중…','Preparing battle…','הכנת הקרב…');
 ui.call(name,wait);ui.fade.style.opacity=0;
 function hideParty(hidden){
  for(const a of allies)if(a!==hero)a.visible=!hidden;
 }
 function heroPose(dt,t,nod=0){
  const h=game.h;
  hero.position.set(h.x,30+h.y,h.z);hero.rotation.set(0,h.yaw+h.turn,0);
  root.position.set(0,d.bodyBaseY,0);root.rotation.set(0,0,0);
  d.restoreFallPose?.();d.updateLocomotionAnimation?.(dt,h.moving,h.moving);
  posture(h,t);h.pose.nod+=nod;if(mode==="intro"&&time<delay){h.pose.yaw=1.45;h.pose.lift=-.26;}
  root.userData.warPose?.(h.pose);
 }
 // compileAsync alone leaves buffer creation, first uploads and pipeline setup
 // to the first displayed frame. Exercise the actual screen shader variants.
 async function prime(){
  const scissor=renderer.getScissor(new T.Vector4()),test=renderer.getScissorTest();
  const gl=renderer.getContext();
  try{
   renderer.setScissor(0,0,16,16);renderer.setScissorTest(true);
   renderer.render(scene,camera);
  }finally{
   renderer.setScissor(scissor);renderer.setScissorTest(test);
  }
  if(!gl.fenceSync)return;
  const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(!fence)return;
  gl.flush();
  try{
   while(!closed&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)
    await new Promise(resolve=>requestAnimationFrame(resolve));
  }finally{gl.deleteSync(fence)}
 }
 async function prepare(){
  await new Promise(r=>requestAnimationFrame(r));
  if(closed)return;
  if(!root.userData.warPose)throw Error('David rig unavailable');
  ui.el.style.background="#090604";
  for(let k=1;k<=5;k++)ui.combo(k);ui.combo(0);
  const cap=Math.min(oldRatio,Math.sqrt(1450000/(innerWidth*innerHeight)));
  if(cap<oldRatio)renderer.setPixelRatio(cap);
  const [models,tents]=await Promise.all([env.bandits(),env.nest?null:campAsset()]);if(closed)return;
  weather=groundSet(scene,world.dirtMap,tents,world.openTent,env.nest?{site,levels:world.northOlives}:null);fx=effects(scene);fx.combo=ui.combo;
  crowd=band(scene,models);game=combat(count,fx,voices(env.audio));
  for(const o of allies){
   saved.push([o,o.parent,o.position.clone(),o.rotation.clone(),o.visible]);
   scene.add(o);o.visible=true;
  }
  if(dog){dog.parts.visible=true;dog.far.visible=false}
  for(const [m] of fleece)m.visible=true;
  for(const o of flock)o.userData.fleece?.(420**2,true,o.userData.animalRig,false);
  d.staff.visible=true;
  for(const actor of animals)actor.position.set(0,0,0);
  camera.position.set(0,160,370);camera.lookAt(0,30,0);
  heroPose(0,0);
  crowd.draw(game.foes,camera,time);weather(0,crowd.view);
  fx.slam(0,0,true);fx.frame(.02,game.actors,d.staff,true,camera);
  fx.frame(.02,game.actors,d.staff,true,camera);
  await compileWorld(renderer,scene,camera);
  if(closed)return;
  await prime();
  if(closed)return;
  ui.el.style.background="";
  ui.fade.style.opacity=1;
  // Drain the warm-up burst without showing it on the opening shot.
  fx.frame(2,game.actors,d.staff,false,camera);ready=true;prev=0;mode='intro';ui.call();env.score('intro');
 }
 const fail=error=>{console.error(error);close()};
 prepare().catch(fail);
 const aim=new T.Vector3(),eye=new T.Vector3();
 function intro(dt){
  const h=game.h,s=time-delay;
  h.yaw=PI;h.z=125;
  const nod=.53*sin(PI*smooth(time,.62,1.58));
  heroPose(dt,time,nod);
  hideParty(s>=0);
  if(dog&&s<0){
   const f=smooth(time,3.14,3.87),path=max(0,time-3.36)*140*f;
   function run(o,x,z,angle,lag){
    const d=max(0,path-lag);o.position.set(x+d*sin(road),0,z+d*cos(road));
    const end=road-PI/2;o.rotation.set(0,angle+atan2(sin(end-angle),cos(end-angle))*f,0);
    return d>0;
   }
   const running=run(dog,25,69,-1.98,0);dog.gait(running?143:0,dt,flat);
   dog.head.rotation.z-=.62*sin(PI*smooth(time,2.13,3.13));
   for(let j=0;j<flock.length;j++){
    const o=flock[j],move=run(o,94+(j%4)*40,130+floorRow(j)*42,road-PI/2,j*5);
    o.position.y=2;
    env.animate(o,move,1);
   }
   if(camel)camel.updateProceduralGait(run(camel,280,221,road-PI/2,20)?3.9:0,0,dt,flat);
   if(time<1.87){camera.position.set(27,54,67+time*7);camera.lookAt(0,50,126)}
   else if(time<3.28){camera.position.set(14,24,109-time*2);camera.lookAt(27,22,72)}
   else{
    const zoom=smooth(time,3.28,6);
    camera.position.set(-35-135*zoom,72+240*zoom,208+282*zoom);
    camera.lookAt(70+path*.53*sin(road),17,114+path*.53*cos(road));
   }
   ui.fade.style.opacity=max(1-smooth(time,0,.4),smooth(time,5.56,6.19));
  }else{
   ui.fade.style.opacity=1-smooth(s,0,.41);
   if(s<1.6){
    camera.position.set(605*cos(.7+s*.53),485-s*92,605*sin(.7+s*.53));camera.lookAt(0,0,0);
   }else if(s<3){
    const a=game.foes[0];a.clip='rally';a.phase=clamped((s-1.6)/1.4);
    a.yaw=PI;camera.position.set(49,62,a.z-145+12*(s-1.6));camera.lookAt(a.x,53,a.z);
   }else{
    camera.position.set(0,136,342);camera.lookAt(0,28,26);
    ui.call(name,tr('강도단을 물리치세요!   좌클릭 연타 · 길게 누르기','Defeat the raiders!   Click repeatedly or hold','הביסו את השודדים! לחצו ברצף או לחיצה ארוכה'));
   }
   if(s>4.85){mode='fight';ui.call();clear();env.score('fight')}
  }
  for(const a of game.foes){
   a.gone=s<0;
   if(a.id||s<1.6){a.yaw=atan2(h.x-a.x,h.z-a.z);a.phase=(time*.62+a.id*.19)%1}
  }
 }
 function finish(win){
  mode='result';fullscreen.hidden=true;clear();ui.el.style.pointerEvents='auto';ui.el.style.cursor='default';
  const money=win&&!env.nest?count-1:0,rep=win&&!env.nest?min(max(0,100-state.respect),1):0;
  env.complete(win,money,rep);
  const earned=win&&!env.nest?'    +'+money+' '+tr('셰켈','shekels','שקלים')+(rep?'    +'+rep+' '+tr('존중','Respect','כבוד'):''):'';
  ui.call(win&&env.nest?tr('둥지를 지켰습니다','Nest defended','הקן ניצל'):win?tr('광야의 승리','Victory','ניצחון'):tr('전투 종료','Battle over','הקרב הסתיים'),
   tr('퇴치','Defeated','הובסו')+'  '+game.kill+' / '+count+earned);
  resultTimer=setTimeout(leaveResult,2200)
 }
 function fight(dt){
  const {h,foes}=game;
  if(!finishing){
   const steps=Math.ceil(dt*60);
   for(let j=0;j<steps;j++){
    game.tick(dt/steps,keys,cam,held!==null);
    if(!h.hp||game.kill===count){finishing=1.31;clear();env.score('end');break}
   }
  }else{
   game.h.protect=1;game.tick(dt,keys,cam,false);finishing-=dt;
   if(finishing<=0){finish(h.hp>0);return}
  }
  heroPose(dt,time);
  const target=h.attack?.mode==='quake';
  const distance=target?592:276,angle=target?1.04:pitch;
  const sh=game.shake*6;
  eye.set(h.x-distance*sin(cam)*cos(angle),55+distance*sin(angle)+h.y*.41,h.z-distance*cos(cam)*cos(angle));
  camera.position.lerp(eye,1-Math.exp(-dt*12));camera.position.y+=sh*sin(time*71);
  aim.set(h.x+sin(cam)*38+sh*cos(time*87),26+h.y*.44,h.z+cos(cam)*38);
  camera.lookAt(aim);
 }
 function frame(stamp){
  if(!ready||paused||closed||mode==='result'||mode==='leaving')return;
  try{
   const elapsed=prev?(stamp-prev)/1000:1/60;
   const dt=elapsed>.18&&prevGap<.1?1/60:min(.075,max(.001,elapsed));
   prevGap=elapsed;prev=stamp;time+=dt;
   if(camera.aspect!==innerWidth/innerHeight){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
   if(mode==='intro')intro(dt);else fight(dt);
   crowd.draw(game.foes,camera,time);weather(time,crowd.view);
   const a=game.h.attack;
   fx.frame(dt,game.actors,d.staff,a&&Math.abs(a.time/a.len-a.contact)<.29?a:null,camera,mode==="intro"?animals:null);
   // setPixelRatio clears the drawing buffer. Never discard a finished frame.
   if(resizeTo){renderer.setPixelRatio(resizeTo);resizeTo=0}
   renderer.render(scene,camera);
   if(mode==='fight'){
    ui.draw(game,camera,dt);
    performanceDebt=max(0,performanceDebt+(dt>.029?dt:-dt*.56));
    if(time>checkAt&&performanceDebt>.91&&renderer.getPixelRatio()>.69){
     resizeTo=max(.68,renderer.getPixelRatio()*.9);performanceDebt=0;checkAt=time+6;
    }
   }
  }catch(error){fail(error)}
 }
 return {frame,get mode(){return mode},get game(){return game}};
}
const floorRow=j=>Math.floor(j/4),clamped=x=>min(1,max(0,x));
