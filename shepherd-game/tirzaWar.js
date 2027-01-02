import {battleQueue} from './battleQueue.js?v=3.47.3';
import {battleFollow,terrainPitch} from './battleFollow.js?v=3.50.5';
import {compileWorld} from './daylight.js?v=3.33.0';
import {theatre,clamp,dist,elevation} from './tirza.js?v=3.50.4';
import {panorama} from './tirzaView.js?v=3.50.5';
import {dashboard} from './tirzaHud.js?v=3.50.6';
export async function launch(env){
 const queue=battleQueue(env.renderer.getContext());
 const controller=new AbortController(),keys={},canvas=env.renderer.domElement;
 const sim=theatre(env.active?.battle,notify),{state,h}=sim;
 let yaw=env.active?.yaw??h.yaw,pitch=env.active?.pitch??.38;
 const follow=battleFollow(yaw),incline=terrainPitch();
 const ratio=env.renderer.getPixelRatio(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const view=await panorama(env,sim),ui=dashboard(sim);
 let paused=false,closed=false,ending=false,prior=0,autosave=state.time+35,slow=0,tight=false,special='',wait=0;
 const {soundtrack}=env;
 const snapshot=()=>({battle:sim.save(),yaw,pitch,audio:soundtrack.record()});
 function notify(key,level,item){
  if(closed||ending)return;
  soundtrack.event(key,level,item,h,yaw);
  if(key==='swing'||key==='clash')return;
  if(key==='end'){
   ending=true;env.finish(item);ui.ending(item);clear();free();
   setTimeout(close,4700);return
  }
  if(key==='strike'){
   view.strike(item);
   if((level||item.ult)&&!reduced)view.tremor(item.ult?.72:.10);return
  }
  if(key==='crush'){
   if(dist(h,item)<26){view.blast(item);if(!reduced)view.tremor(1.32)}
   return
  }
  if(key==='pain'){if(!reduced)view.tremor(.6);return}
  if(key==='capture')view.blast(item);
  else if(level>=2&&!reduced)view.tremor(level*.34);
  ui.message(key,level,item)
 }
 function clear(){
  for(const k of Object.keys(keys))delete keys[k];
  follow.reset();h.sprint=0;h.running=false;h.charging=false;h.hold=0;special=''
 }
 function free(){if(document.pointerLockElement)document.exitPointerLock?.()}
 function lock(){if(!document.pointerLockElement)canvas.requestPointerLock?.()?.catch?.(()=>{})}
 function close(){
  if(closed)return;closed=true;queue.reset();controller.abort();free();ui.el.remove();
  try{view.destroy()}finally{env.exit()}
 }
 function resume(){
  paused=false;soundtrack.resume();ui.menu.hidden=true;prior=0;lock()
 }
 function pause(){
  if(paused||ending||closed)return;
  paused=true;soundtrack.pause();clear();free();ui.pause(resume,async()=>{
   if(!await env.save()){ui.message('saveFail',3);return}
   close()
  })
 }
 async function fullscreen(){
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen()
  }catch(e){console.warn(e)}
 }
 ui.full.onclick=fullscreen;
 const actions={KeyJ:'tap',KeyR:'stones',KeyT:'roar',KeyH:'call',KeyF:'ride',ShiftLeft:'jump',ShiftRight:'jump'};
 function input(e){
  const k=e.code,down=e.type==='keydown'||e.type==='mousedown';
  if(k==='F11'){
   if(!document.fullscreenEnabled)return;
   e.preventDefault();e.stopImmediatePropagation();if(down&&!e.repeat)fullscreen();return
  }
  if(!k&&e.target?.closest?.('#tirzaHud button'))return;
  e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();
  if(e.repeat||ending)return;
  if(k==='Escape'&&down){paused?resume():pause();return}
  if(paused){if(k==='Enter'&&down)resume();return}
  if(e.type==='mousemove'){
   if(document.pointerLockElement||e.buttons===4){follow.look(-e.movementX*.003);pitch=clamp(pitch+e.movementY*.002,.14,.86)}
   return
  }
  if(e.type==='wheel'){view.zoom(e.deltaY*.001);return}
  if(e.type==='contextmenu')return;
  if(k)keys[k]=down;
  if(down&&actions[k])sim.press(actions[k]);
  if(k==='KeyK'||!k&&e.button===2)sim.press(down?'heavyStart':'heavy');
  if(!k&&e.button===0){keys.KeyJ=down;if(down){lock();sim.press('tap')}}
  if(down&&(k==='KeyQ'||k==='KeyE')){
   if((keys.KeyQ&&keys.KeyE)||special&&special!==k){special='';sim.press('miracle')}
   else {special=k;wait=state.time+.115}
  }
 }
 function resize(){
  const cap=Math.min(ratio,Math.sqrt(1550000/(innerWidth*innerHeight)));
  if(env.renderer.getPixelRatio()!==cap)env.renderer.setPixelRatio(cap);
  view.camera.aspect=innerWidth/innerHeight;view.camera.updateProjectionMatrix()
 }
 function frame(stamp){
  if(closed||ending||paused)return;
  const raw=prior?Math.max(0,(stamp-prior)*.001):.016;
  const dt=Math.min(.105,raw);prior=stamp;
  slow=clamp(slow+(raw>.034?1:-.4),0,30);tight=slow>16||tight&&slow>5;
  if(special&&state.time>=wait){sim.press(special==='KeyQ'?'homer':'quake');special=''}
  if(keys.ArrowLeft||keys.ArrowRight)follow.look(((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*2.42);
  pitch=clamp(pitch+((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*dt,.14,.86);
  const steps=Math.max(1,Math.ceil(dt/.04));
  for(let j=0;j<steps;j++){
   yaw=follow.step(dt/steps,keys,h);
   sim.tick(dt/steps,keys,keys.motionYaw)
  }
  if(ending)return;
  soundtrack.update(sim,dt,yaw);
  // Keep input and battle clocks live even under GPU back-pressure.
  const angle=incline(dt,h,yaw,pitch,elevation);
  const present=queue.ready();
  if(present){
   view.draw(dt,yaw,angle,tight);queue.submitted()
  }
  ui.draw(view.bearing??yaw,!!keys.Tab,present?view.camera:null);
  if(state.time>autosave){autosave=state.time+35;env.save().then(ok=>{if(!ok)ui.message('saveFail',2)})}
 }
 const on=(target,k,fn)=>target.addEventListener(k,fn,{capture:true,signal:controller.signal,passive:false});
 try{
  resize();view.draw(0,yaw,incline(0,h,yaw,pitch,elevation),false);
  // Submit and compile under the muster parchment. No loading barrier on an objective change.
  await compileWorld(env.renderer,view.scene,view.camera);
  for(const name of ['keydown','keyup','mousedown','mouseup','mousemove','wheel','contextmenu'])on(window,name,input);
  on(window,'blur',e=>{if(e.target===window)pause()});on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  on(window,'resize',resize);ui.draw(view.bearing??yaw,false,view.camera);
  if(document.hidden)pause();
  return {frame,snapshot}
 }catch(e){ui.el.remove();queue.reset();controller.abort();view.destroy();throw e}
}
