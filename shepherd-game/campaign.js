import {battleFollow,terrainPitch,viewBearing} from './battleFollow.js?v=3.50.5';
import {prepareProps} from './missionArt.js?v=3.48.3';
import {warLand} from './warLand.js?v=3.48.3';
import {preloadKit} from './frontKit.js?v=3.48.3';
import {fronts} from './fronts.js?v=3.48.3';
// Cache both reductions before the first wave, including on a manual entry.
let indexLoad;
function prepareRanks(){
 return indexLoad??=Promise.all([import('./meshopt_decoder.module.js'),import('./rankIndex.js?v=3.47.0')])
 .then(async([{MeshoptDecoder:d},{ranks}])=>{
  await d.ready;
  return ranks.map(([count,data])=>{
   const index=new Uint16Array(count);
   d.decodeIndexBuffer(new Uint8Array(index.buffer),count,2,Uint8Array.from(atob(data),v=>v.charCodeAt(0)));
   return index
  })
 }).catch(e=>{console.warn('Using base army mesh',e);return null})
}
export const preload=site=>Promise.all([preloadKit(fronts[site].team),prepareRanks()]);
import * as T from './three.module.js';
import {compileWorld} from './daylight.js?v=3.33.0';
import {effects} from './warArt.js?v=3.48.3';
import {voices,release} from './warrior.js?v=3.48.3';
import {battleQueue} from './battleQueue.js?v=3.47.3';
import {posture} from './warMoves.js?v=3.50.4';
import {campaignBattle} from './frontBattle.js?v=3.50.4';
import {battleAudio} from './frontMusic.js?v=3.46.1';
import {buildView} from './frontView.js?v=3.50.0';
import {display} from './frontText.js?v=3.50.6';
import {tr} from './warCamp.js?v=3.44.3';
const {sin,cos,PI,max,min,atan2}=Math;
const clamp=T.MathUtils.clamp,ease=T.MathUtils.smoothstep;
export function campaign(env){
 const {world,renderer,entry,mobile}=env,hero=world.player,d=hero.userData,root=d.bodyRoot;
 const canvas=renderer.domElement,oldOffset=canvas.style.translate;
 const ratio=renderer.getPixelRatio(),scene=new T.Scene(),cam=new T.PerspectiveCamera(54,innerWidth/innerHeight,1.5,mobile?2050:3100);
 const audio=battleAudio(env,entry.audio),fx=effects(scene,(x,z)=>env.land?.floor(x,z)||0),sim=campaignBattle(entry,mobile,fx,voices(env.audio),audio.shout,false);
 const {s,game}=sim,{h}=game,screen=display(sim,mobile,env.chime),{ui}=screen;
 fx.combo=ui.combo;
 const land=env.land=warLand(env,sim);
 const once=new AbortController(),keys={},saved=[],visibility=[];
 const flock=world.boarded?[]:world.sheep.filter(o=>!o.userData.safeHold&&o.parent);
 const dog=flock.length?world.dog:null,camel=world.camel&&dog?new world.camel.constructor({mobile:true}):null;
 if(camel)camel.scale.copy(world.camel.scale);
 const animals=[dog,...flock,camel].filter(Boolean);
 const stashStaff=d.staff.visible,shift=atan2(-env.site.x,-env.site.z);
 const delay=entry.state?0:dog?4.06:.01;
 let mode='prepare',paused=false,closed=false,clock=entry.clock||0,t=0,prev=0,camYaw=entry.camYaw??(entry.site===1?PI-.86:PI),pitch=entry.pitch??.53,held=null,
  heldAt=0,view,nextAudio=0,wait=0,lastStage=s.stage,load=0,settle=0,resize=0,stick=null,pending=false;
 const follow=battleFollow(camYaw),incline=terrainPitch();
 const eye=new T.Vector3(),aim=new T.Vector3(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const lock=()=>{if(!mobile&&!document.pointerLockElement)renderer.domElement.requestPointerLock?.()?.catch?.(()=>{})};
 const free=()=>{if(document.pointerLockElement)document.exitPointerLock?.()};
 function clear(){
  for(const k in keys)keys[k]=0;
  follow.reset();game.cancelInput();held=stick=null;screen.get('pad').style.cssText='';h.hold=0
 }
 function snapshot(){
  if(mode==='prepare'||mode==='intro')return entry;
  return {...entry,...sim.record(),camYaw,pitch,clock,audio:audio.record(),camera:cam.position.toArray()}
 }
 function finish(result,menu=false,cancel=false){
  if(closed)return;closed=true;canvas.style.translate=oldOffset;queue.reset();env.cover?.remove();land.close();clear();once.abort();audio.stop();screen.reset();ui.destroy();
  d.restoreFallPose?.();root.rotation.set(0,0,0);root.position.set(0,d.bodyBaseY,0);d.staff.visible=stashStaff;
  for(const [m,state] of visibility)m.visible=state;
  for(const [o,parent,p,r,v] of saved){
   scene.remove(o);parent?.add(o);o.position.copy(p);o.rotation.copy(r);o.visible=v;
  }
  camel?.dispose();env.exit(ratio,result,menu,cancel);
  const cleanup=()=>{view?.dispose();release(scene)};
  if(window.requestIdleCallback)window.requestIdleCallback(cleanup,{timeout:850});else setTimeout(cleanup,80)
 }
 function resume(){
  lastPresent=0;
  if(pending||closed)return;
  prev=0;paused=false;screen.buttons(null);lock();audio.resume()
 }
 async function save(menu=false){
  if(pending||closed)return;
  pending=true;const ok=await env.save();pending=false;
  if(ok&&menu)finish(null,true);
  else screen.show(ok?tr('전투가 저장되었습니다.','Battle saved.','הקרב נשמר.'):tr('저장하지 못했습니다.','Save failed.','השמירה נכשלה.'))
 }
 function pause(){
  if(mode!=='fight'||paused||closed)return;
  paused=true;clear();free();audio.pause();
  screen.buttons([[tr('계속하기','Resume','המשך'),resume],[tr('저장','Save','שמירה'),()=>save()],
   [tr('저장 후 종료','Save and exit','שמירה ויציאה'),()=>save(true)],
   [tr('전장 떠나기','Leave battle','יציאה מהקרב'),()=>{if(!pending)finish(null,false,true)}]])
 }
 const on=(el,k,fn)=>el.addEventListener(k,fn,{capture:true,signal:once.signal});
 function press(key,down){
  if(mode!=='fight'||paused)return;
  if(down&&held===null){held=key;heldAt=performance.now()}
  else if(!down&&held===key){game.press(performance.now()-heldAt>=420?'charge':'tap');held=null}
 }
 let switching=false;
 async function toggleFull(){
  if(switching)return;
  switching=true;
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
  }catch{
   screen.get('full').textContent=tr('브라우저 메뉴에서 전체 화면을 선택하세요','Use Full screen in the browser menu','בחרו מסך מלא בתפריט הדפדפן');
  }finally{switching=false}
 }
 on(screen.get('full'),'click',toggleFull);
 function input(e){
  const k=e.code,down=e.type==='keydown'||e.type==='mousedown';
  // Leave browser-managed fullscreen alone when the API is unavailable.
  if(k==='F11'||e.key==='F11'){
   if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen)return;
   if(down&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
    e.preventDefault();e.stopImmediatePropagation();toggleFull()
   }
   return
  }
  if(!k&&e.target?.closest?.('#warHUD button,#warHUD .pad,#warHUD .choices'))return;
  e.stopImmediatePropagation();
  if(e.cancelable)e.preventDefault();
  if(e.repeat)return;
  if(e.type==='keydown'&&k==='Escape'){if(paused)resume();else pause();return}
  if(paused){if(down&&k==='Enter')resume();return}

  if(mode!=='fight')return;
  if(k)keys[k]=down;
  if(e.type==='mousemove'&&!mobile&&document.pointerLockElement){
   follow.look(-e.movementX*.003);pitch=clamp(pitch+e.movementY*.002,.19,.84);
  }
  if(down&&(k==='KeyQ'||k==='KeyE'))game.press(k==='KeyQ'?'homer':'quake');
  if(k==='KeyJ'&&down)game.press('tap');
  if(!mobile&&(e.type==='mousedown'||e.type==='mouseup')&&e.button===0){
   if(down)lock();press(k||'mouse',down)
  }
 }
 for(const k of ['keydown','keyup','mousemove','mousedown','mouseup','wheel','contextmenu'])on(window,k,input);
 on(window,'blur',e=>{if(e.target===window)pause()});on(document,'visibilitychange',()=>{if(document.hidden)pause()});
 on(screen.get('pause'),'click',pause);
 if(mobile){
  on(screen.get('jump'),'pointerdown',e=>{e.preventDefault();keys.jump=true});
  const pad=screen.get('pad'),hit=screen.get('hit'),special=screen.get('special');let lastY=0,rect;
  function move(e){
   if(stick!==e.pointerId)return;
   const x=(e.clientX-rect.left-rect.width*.5)/(rect.width*.47),z=(rect.top+rect.height*.5-e.clientY)/(rect.height*.47);
   const l=Math.hypot(x,z);
   keys.axisX=l<.15?0:x/max(1,l);keys.axisZ=l<.15?0:z/max(1,l);
   pad.style.setProperty('--x',keys.axisX*65+'%');pad.style.setProperty('--y',-keys.axisZ*65+'%')
  }
  on(pad,'pointerdown',e=>{pad.setPointerCapture(e.pointerId);stick=e.pointerId;rect=pad.getBoundingClientRect();move(e)});
  on(pad,'pointermove',move);
  on(pad,'lostpointercapture',()=>{keys.axisZ=keys.axisX=0;stick=null;pad.style.cssText=''});
  on(hit,'pointerdown',e=>{hit.setPointerCapture(e.pointerId);press(e.pointerId,true)});
  on(hit,'pointerup',e=>press(e.pointerId,false));
  on(hit,'pointercancel',()=>{held=null});
  on(special,'pointerdown',e=>{special.setPointerCapture(e.pointerId);lastY=e.clientY});
  on(special,'pointerup',e=>game.press(lastY-e.clientY>18?'quake':'homer'));
 }
 function pose(dt,nod=0){
  posture(h,clock);
  if(nod){h.pose.nod+=nod;h.pose.yaw=1.45;h.pose.lift=-.26}
  h.ground=land.floor(h.x,h.z);hero.position.set(h.x,h.ground+30+h.y,h.z);hero.rotation.set(0,h.yaw+h.turn,0);
  root.position.set(0,d.bodyBaseY,0);root.rotation.set(0,0,0);
  d.restoreFallPose?.();d.updateLocomotionAnimation?.(dt,h.moving,h.moving&&(mobile||h.running));root.userData.warPose(h.pose);
 }
 function intro(dt){
  const visible=dog&&t>1.8;
  for(const o of animals)o.visible=!!visible;
  if(!visible){
   pose(dt);aimCamera(0,true);
   screen.alarm.hidden=true;
  }else{
   screen.alarm.hidden=true;
   const z=t-1.8,k=ease(z,1.04,2.22),length=k*220;
   pose(dt,.001+.57*sin(PI*ease(z,.04,.65)));
   const herd=(o,x,b)=>{o.position.set(x+length*sin(shift),1,b+length*cos(shift));o.position.y=land.floor(o.position.x,o.position.z)+1;o.rotation.set(0,shift-PI/2,0)};
   herd(dog,26,72);dog.rotation.y=-1.98+(shift-PI/2+1.98)*k;
   dog.gait(k?148:0,dt,()=>0);dog.head.rotation.z-=.52*sin(PI*ease(z,.55,1.13));
   flock.forEach((o,j)=>{herd(o,93+(j%4)*46,128+Math.floor(j/4)*45);env.animate(o,k>0,1)});
   if(camel){herd(camel,277,179);camel.updateProceduralGait(k?3.9:0,0,dt,()=>0)}
   // The last sample is the gameplay lens itself. Do not cut between
   // a dog close-up, the departing flock and David's shoulder.
   const orbit=ease(z,.04,.96),pull=ease(z,.65,2.26);
   aimCamera(0,true);
   const cx=34+83*orbit,cz=48+99*orbit;
   cam.position.set(cx+(eye.x-cx)*pull,61+24*orbit+(eye.y-61-24*orbit)*pull,cz+(eye.z-cz)*pull);
   cam.position.y=max(cam.position.y,land.floor(cam.position.x,cam.position.z)+28);
   const tx=34+15*orbit,tz=108-34*orbit;
   cam.lookAt(tx+(aim.x-tx)*pull,42-11*orbit+(aim.y-42+11*orbit)*pull,tz+(aim.z-tz)*pull)
   ui.fade.style.opacity=0
  }
  if(t>=delay){
   mode='fight';clear();screen.alarm.hidden=true;for(const o of animals)o.visible=false;
   ui.fade.style.opacity=0;
   audio.set(s);aimCamera(1,true)
  }
 }
 let lockedEye=null,highView=0,focusY;
 // Short automatic steps in a combo can reuse the exact same landscape.
 // Check both ends of the body against the actual projection, and the
 // moving sight line against the ground. Release at once for manual input.
 const projected=new T.Vector3();
 function inFrame(){
  const dx=h.x-lockedEye.x,dz=h.z-lockedEye.z;
  // Rely on the projection and terrain tests on slopes, where
  // height changes alone would restart the camera mid-strike.
  if(dx*dx+dz*dz>=144*144)return false;
  for(let j=0;j<2;j++){
   projected.set(h.x,h.ground+h.y+72*j,h.z).project(cam);
   if(Math.abs(projected.x)>.58||Math.abs(projected.y)>.82||projected.z>=1||projected.z<=-1)return false;
  }
  const p=cam.position,focus=h.ground+38;
  for(let i=1;i<=5;i++){
   const u=i/5;
   if(land.floor(h.x+(p.x-h.x)*u,h.z+(p.z-h.z)*u)+21>focus+(p.y-focus)*u)return false;
  }
  return true
 }
 function aimCamera(dt,jump=false){
  // Hold the framing through short planted strikes. Never lock while
  // steering, running, tracking a new opponent or jumping.
  // Shake the composited frame in whole pixels. This keeps world and
  // actors together, without invalidating geometry for a subpixel wobble.
  const sh=reduced?0:max(game.shake*2,(s.shock||0)*3);
  const offset=sh>.15?Math.round(sh*cos(clock*83))+'px '+Math.round(sh*sin(clock*71))+'px':oldOffset;
  if(canvas.style.translate!==offset)canvas.style.translate=offset;
  const melee=(h.attack||keys.KeyJ)&&!h.attack?.ult;
  const planted=!jump&&!h.moving&&!h.air&&(h.y===0||(melee&&h.attack?.mode==='slam'))&&h.attack?.mode!=='quake'&&
   !keys.KeyW&&!keys.KeyS&&!keys.KeyA&&!keys.KeyD&&!keys.axisX&&!keys.axisZ;
  const slopePitch=incline(dt,h,camYaw,pitch,land.floor,40);
  if(planted&&lockedEye&&lockedEye.yaw===camYaw&&lockedEye.pitch===slopePitch&&
     (melee?inFrame():Math.hypot(h.x-lockedEye.x,h.z-lockedEye.z)<36&&Math.abs(h.ground-lockedEye.y)<9))return;
  lockedEye=null;
  const slam=h.attack?.mode==='quake',normal=mobile?345:348;
  highView+=(Number(slam)-highView)*(jump?1:1-Math.exp(-dt*6.8));
  const distance=normal+(566-normal)*highView,angle=slopePitch+(1.01-slopePitch)*highView;
  eye.set(h.x-distance*sin(camYaw)*cos(angle),52+distance*sin(angle)+h.y*.39,h.z-distance*cos(camYaw)*cos(angle));
  eye.y+=h.ground;
  for(let i=1;i<=5;i++){
   const u=i/5,x=h.x+(eye.x-h.x)*u,z=h.z+(eye.z-h.z)*u;
   const ceiling=land.floor(x,z)+23,focus=h.ground+38;
   eye.y=max(eye.y,focus+(ceiling-focus)/u)
  }
  cam.position.lerp(eye,jump?1:1-Math.exp(-dt*11));
  // Smooth the aim point as well as the eye. In particular, a planted
  // finishing strike used to recenter both in a single frame.
  if(focusY==null||jump)focusY=h.ground+29+h.y*.4;
  focusY+=(h.ground+29+h.y*.4-focusY)*(1-Math.exp(-dt*9));

  const w=jump?1:1-Math.exp(-dt*18);
  aim.x+=(h.x+sin(camYaw)*44-aim.x)*w;
  aim.z+=(h.z+cos(camYaw)*44-aim.z)*w;
  aim.y=focusY;
  cam.lookAt(aim);
  if(planted&&h.y===0&&highView<.002&&Math.abs(focusY-h.ground-29)<.3&&cam.position.distanceToSquared(eye)<3)lockedEye={x:h.x,z:h.z,y:h.ground,yaw:camYaw,pitch:slopePitch}
 }
 let lastPresent=0,pressure=0,nextTerrain=0,shownYaw=camYaw;
 function draw(dt,preview=false,paced=false){
  const hiding=(mode==='intro'||preview)&&dog&&t>1.8;
  // Poll before posing ranks or updating shadows. Gameplay always advances.
  const present=!paced||queue.ready();
  if(!present){
   // Drain worker results while the previous submission is still pending.
   // Stay within the same bounded queue and never submit another render.
   if((entry.site===2||entry.site===3)&&clock>=nextTerrain){
    nextTerrain=clock+.075;
    env.advanceTerrain?.()
   }
   return
  }
  if(paced&&mode==='fight'){
   // A quiet animation callback can hide a saturated GPU. Use successful
   // submissions to select the number of nearby human rigs, with hysteresis.
   const stamp=performance.now(),gap=lastPresent?stamp-lastPresent:0;
   lastPresent=stamp;
   pressure=clamp(pressure+(gap>225?3:gap>96?1:gap<60?-1:0),0,12);
   if(pressure>=5)view.crowded=true;
   else if(pressure<2)view.crowded=false;
  }else lastPresent=0;
  view.draw(cam,clock,hiding,present);
  fx.frame(dt,hiding?onlyHero:sim.actorList,d.staff,h.attack&&Math.abs(h.attack.time/h.attack.len-h.attack.contact)<.29?h.attack:null,cam,hiding?animals:null);
  if(resize&&!h.attack){renderer.setPixelRatio(resize);resize=0}
  // The walking scene updates the mobile CPU skin before the actor pass.
  // Its bind inverses and bone transforms must come from this same jump frame.
  if(mobile)hero.updateMatrixWorld(true);
  land.draw(renderer,cam,mode==='fight'&&!lockedEye);
  const previous=renderer.autoClear;
  renderer.autoClear=false;
  try{renderer.render(scene,cam)}finally{renderer.autoClear=previous}
  if(paced)queue.submitted();
  return true
 }
 const queue=battleQueue(renderer.getContext());
 const onlyHero=[h];let missed=0;
 // A scissored compile can return before the driver has uploaded the
 // formation and first ground tiles. Poll without blocking input or music.
 async function firstFrameReady(){
  const gl=renderer.getContext();
  if(!gl.fenceSync)return;
  const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(!fence)return;
  const end=performance.now()+(entry.state?220:650);
  try{
   gl.flush();
   while(!closed&&performance.now()<end&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
    await new Promise(requestAnimationFrame)
   }
  }finally{gl.deleteSync(fence)}
 }
 async function warm(){
  // Start the alarm timer immediately. Prepare the scene underneath the
  // existing captured world, without serialising two waits after the horn.
  let announcement;
  const assets=preload(entry.site),surface=prepareProps(mobile);
  ui.call();ui.fade.style.opacity=0;
  if(!entry.state)announcement=(async()=>{
   await new Promise(ok=>setTimeout(ok,Math.max(0,3090-(performance.now()-(env.onset||performance.now())))));
   if(closed)return;
   screen.alarm.hidden=false;
   if(!reduced)env.cover.animate([0,1,-1,.65,-.5,.35,-.27,.11,0].map(x=>({transform:'scale(1.025) translate('+x*9+'px,'+x*5+'px)'})),{duration:480});
   await new Promise(ok=>setTimeout(ok,1250));
  })();
  // Let the existing terrain worker populate the opening terrain during
  // the horn. It uses the normal bounded queue and one update per frame.
  // Neither gameplay nor the duration of the announcement depends on it.
  if(!mobile&&(entry.site===2||entry.site===3)&&!entry.state&&world.north){
   land.locate();
   const a=land.origin,m=cam.projectionMatrix.elements;
   const edge=cam.far*Math.hypot(1,1/m[0],1/m[5])+350;
   let budget=72;
   const prepareNorthernGround=()=>{
    if(mode!=='prepare'||closed||document.hidden||budget--<=0)return;
    try{world.north.frame(a,.016,a,true,true,null,edge)}
    catch(e){console.warn('Northern preparation deferred',e);return}
    requestAnimationFrame(prepareNorthernGround)
   };
   requestAnimationFrame(prepareNorthernGround)
  }
  for(let i=1;i<=5;i++)ui.combo(i);ui.combo(0);
  await Promise.all([new Promise(requestAnimationFrame),assets]);
  env.rankIndices=await prepareRanks();env.propMaps=await surface;
  if(closed)return;
  const cap=Math.min(ratio,Math.sqrt((mobile?330000:1300000)/(innerWidth*innerHeight)));
  if(cap<ratio)renderer.setPixelRatio(cap);
  view=buildView(scene,env,sim);
  for(const o of [hero,...animals]){
   saved.push([o,o.parent,o.position.clone(),o.rotation.clone(),o.visible]);
   scene.add(o);o.visible=true;
  }
  for(const o of flock){
   o.userData.fleece?.(420**2,true,o.userData.animalRig,false);
   for(const m of [o.userData.importedSheepModel,o.userData.flockRig?.mesh])if(m){visibility.push([m,m.visible]);m.visible=true}
  }
  if(dog)for(const m of [dog.parts,dog.far]){visibility.push([m,m.visible]);m.visible=m===dog.parts}
  for(const o of animals)o.position.set(0,0,0);
  land.locate();d.staff.visible=true;pose(0);aimCamera(1,true);
  const baked=s.bread;s.bread=[{id:1,x:0,z:0}];
  fx.slam(0,0,true);view.draw(cam,0,false);fx.frame(.024,sim.actorList,d.staff,true,cam);
  // The ribbon only becomes drawable on the second sample.
  fx.frame(.016,sim.actorList,d.staff,{ult:true},cam);
  await compileWorld(renderer,scene,cam);
  if(closed)return;
  const scissor=renderer.getScissor(new T.Vector4()),test=renderer.getScissorTest();
  try{
   renderer.setScissorTest(true);renderer.setScissor(0,0,12,12);
   renderer.render(scene,cam);
   // Warm the overhead view behind the alarm. The high camera can reveal
   // materials that are absent from the ordinary combat frustum.
   const overhead=cam.clone();
   overhead.position.set(h.x-sin(camYaw)*301,h.ground+531,h.z-cos(camYaw)*301);
   overhead.lookAt(h.x+sin(camYaw)*44,h.ground+29,h.z+cos(camYaw)*44);
   // The combat camera can swing past the city as the player targets a
   // flanking attacker. The residential cells all share one relief shader.
   const cell=entry.site===0?env.scene.getObjectByName('Quarter houses'):null;
   const culled=cell?.frustumCulled;
   if(cell)cell.frustumCulled=false;
   try{
    land.draw(renderer,overhead);
    // The chase view and the flock close-up see different materials.
    if(dog&&!entry.state&&entry.site!==3)land.draw(renderer,cam)
   }
   finally{if(cell)cell.frustumCulled=culled}
  }
  finally{renderer.setScissor(scissor);renderer.setScissorTest(test);s.bread=baked}
  fx.frame(2,sim.actorList,d.staff,false,cam);
  for(const o of animals)o.visible=false;
  if(entry.camera){cam.position.fromArray(entry.camera);cam.lookAt(aim)}
  if(dog&&!entry.state){
   // At Tiberias the dog close-up faces away from the fleet. Prime the
   // actual opening camera once behind the existing cover instead of
   // relying on a 12px landscape scissor to populate the visible tiles.
   // Do not advance AI, input, or the intro clock during this pass.
   if(entry.site===3&&env.cover){
    draw(0);
    await new Promise(requestAnimationFrame);
    if(closed)return;
   }
   // Warm the real close-up (including fleece, dog and the forward shore).
   // Do not advance the intro or consume an input while the cover is up.
   const alarmHidden=screen.alarm.hidden;
   t=1.800001;intro(0);
   screen.alarm.hidden=alarmHidden;
  }
  draw(.016,!entry.state);
  await Promise.all([announcement,firstFrameReady(),
   Promise.race([audio.ready,new Promise(done=>setTimeout(done,720))])]);
  if(closed)return;
  ui.el.style.background='';ui.fade.style.opacity=0;mode=entry.state?'fight':'intro';
  audio.begin();if(entry.state)audio.set(s);
  if(env.cover){
   env.cover.animate([{opacity:1},{opacity:0}],{duration:reduced?0:520,easing:'ease-in-out',fill:'forwards'}).finished.then(()=>env.cover.remove(),()=>env.cover.remove())
  }
  screen.alarm.hidden=true;
  if(dog&&!entry.state)t=1.8
 }
 function fail(error){console.error(error);finish(null,false,true)}
 warm().catch(fail);
 function frame(stamp){
  if(closed||paused||mode==='prepare')return;
  try{
   const elapsed=prev?(stamp-prev)*.001:1/60;prev=stamp;
   const dt=clamp(elapsed>.45?.034:elapsed,.001,.07);
   // Only the non-interactive entrance follows elapsed wall time.
   // A delayed render used to stretch 2.26 seconds into 67 slow frames.
   // Never spend that missed time on attacks, HP or player movement.
   clock+=dt;
   t+=mode==='intro'?max(0,elapsed):dt;
   if(cam.aspect!==innerWidth/innerHeight){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
   if(mode==='intro')intro(dt);
   else if(mode==='fight'){
    const steps=Math.ceil(dt*40);
    for(let j=0;j<steps;j++){
     camYaw=follow.step(dt/steps,keys,h);
     sim.tick(dt/steps,keys,keys.motionYaw,held!==null)
    }
    keys.jump=false;
    if(lastStage!==s.stage){lastStage=s.stage;audio.set(s)}
    land.track(h);land.prime(h);pose(dt);aimCamera(dt);
    if(clock>nextAudio){audio.update(s,game.foes,h);nextAudio=clock+.25}
    if(s.failed||s.won){
     clear();screen.hide();mode=s.won?'win':'down';wait=stamp+2200;
     const change=env.settle?.(s.won)??0;
     if(s.won){
      audio.stop();ui.call(tr('전쟁 승리!','Victory!','ניצחון!'),tr('존중 +'+change+' · 셰켈 +150','Respect +'+change+' · Shekels +150','כבוד ‎+'+change+' · שקלים ‎+150'))
     }else{screen.lost(change);audio.pause()}
    }
   }else{
    if(mode==='down'&&!h.hp){
     const f=ease(2.2-(wait-stamp)/1000,0,.55);hero.rotation.z=1.43*f;hero.position.y=h.ground+30-15*f
    }
    if(stamp>=wait){finish(mode==='win');return}
   }
   // Do not build up a queue of stale herd flyover frames in front of
   // the player's first input. Motion and simulation continue on each tick.
   const painted=draw(dt,false,true);
   if(mode==='fight'){
    // Reproject health bars only when their matching actors are drawn.
    // Still apply alerts and stage changes while the GPU is occupied.
    if(painted)shownYaw=viewBearing(cam.position,aim,shownYaw);
    screen.draw(cam,dt,land,painted===true,shownYaw,!!keys.Tab);
    const ratio=renderer.getPixelRatio(),slow=elapsed>(mobile?.041:.024);
    // Never alter the set of active fighters under load.
    missed=elapsed>.065?missed+1:Math.max(0,missed-2);
    if(missed>=9){if(mobile)s.slow=true;else s.lowDetail=true}
    load=max(0,load+dt*(slow?1:-.8));
    if(load>1.3&&clock>settle){
     const floor=mobile?.56:.67;
     if(ratio>floor)resize=max(floor,ratio*.85);
     else if(mobile)s.slow=true;
     else s.lowDetail=true;
     load=0;settle=clock+6;
    }
   }
  }catch(err){fail(err)}
 }
 return {frame,stats:env.stats,land,get mode(){return mode},get paused(){return paused},game,sim,record:env.record,snapshot};
}
