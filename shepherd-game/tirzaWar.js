import {compileWorld} from './daylight.js?v=3.33.0';
import {theatre,clamp,dist} from './tirza.js?v=3.49.0';
import {panorama} from './tirzaView.js?v=3.49.0';
import {dashboard} from './tirzaHud.js?v=3.49.0';
import {horn} from './muster.js?v=3.48.3';
export async function launch(env){
 const controller=new AbortController(),keys={},canvas=env.renderer.domElement;
 const sim=theatre(env.active?.battle,notify),{state,h}=sim;
 let yaw=env.active?.yaw??h.yaw,pitch=env.active?.pitch??.38;
 const ratio=env.renderer.getPixelRatio(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const view=await panorama(env,sim),ui=dashboard(sim);
 let paused=false,closed=false,ending=false,prior=0,autosave=state.time+35,slow=0,tight=false,special='',wait=0;
 const snapshot=()=>({battle:sim.save(),yaw,pitch});
 function sound(f,len,volume,type,slide=0){env.sound(f,len,volume,type,slide)}
 function notify(key,level,item){
  if(closed||ending)return;
  if(key==='end'){
   ending=true;env.finish(item);ui.ending(item);clear();free();horn(env.audio,!item.won);
   setTimeout(close,4700);return
  }
  if(key==='strike'){
   view.strike(item);sound(item.ult?130:level?172:240,item.ult?.48:.11,item.ult?.08:.033,'triangle',-83);
   if((level||item.ult)&&!reduced)view.tremor(item.ult?1:.23);return
  }
  if(key==='crush'){
   if(dist(h,item)<26){view.blast(item);if(!reduced)view.tremor(1.32);sound(125,.54,.092,'sawtooth',-81)}
   return
  }
  if(key==='pain'){if(!reduced)view.tremor(.6);sound(92,.15,.045,'triangle',-37);return}
  if(key==='capture'){
   view.blast(item);sound(560,.65,.065,'sine',420);sound(1070,.86,.035,'triangle',190)
  }else if(key==='parry'||key==='heal')sound(762,.18,.037,'sine',218);
  else if(level>=2){horn(env.audio,level===2);if(!reduced)view.tremor(level*.34)}
  ui.message(key,level,item)
 }
 function clear(){
  for(const k of Object.keys(keys))delete keys[k];
  h.charging=false;h.hold=0;special=''
 }
 function free(){if(document.pointerLockElement)document.exitPointerLock?.()}
 function lock(){if(!document.pointerLockElement)canvas.requestPointerLock?.()?.catch?.(()=>{})}
 function close(){
  if(closed)return;closed=true;controller.abort();free();ui.el.remove();
  try{view.destroy()}finally{env.exit()}
 }
 function resume(){
  paused=false;ui.menu.hidden=true;prior=0;lock()
 }
 function pause(){
  if(paused||ending||closed)return;
  paused=true;clear();free();ui.pause(resume,async()=>{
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
 const actions={KeyJ:'tap',KeyR:'stones',KeyT:'roar',KeyH:'call',KeyF:'ride',Space:'jump',ShiftLeft:'jump',ShiftRight:'jump'};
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
   if(document.pointerLockElement||e.buttons===4){yaw-=e.movementX*.003;pitch=clamp(pitch+e.movementY*.002,.14,.86)}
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
  yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*2.42;
  pitch=clamp(pitch+((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*dt,.14,.86);
  const steps=Math.max(1,Math.ceil(dt/.04));
  for(let j=0;j<steps;j++)sim.tick(dt/steps,keys,yaw);
  if(ending)return;
  view.draw(dt,yaw,pitch,tight);ui.draw(yaw,!!keys.Tab);
  if(state.time>autosave){autosave=state.time+35;env.save().then(ok=>{if(!ok)ui.message('saveFail',2)})}
 }
 const on=(target,k,fn)=>target.addEventListener(k,fn,{capture:true,signal:controller.signal,passive:false});
 try{
  resize();view.draw(0,yaw,pitch,false);
  // Submit and compile under the muster parchment. No loading barrier on an objective change.
  await compileWorld(env.renderer,view.scene,view.camera);
  for(const name of ['keydown','keyup','mousedown','mouseup','mousemove','wheel','contextmenu'])on(window,name,input);
  on(window,'blur',e=>{if(e.target===window)pause()});on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  on(window,'resize',resize);ui.draw(yaw,false);horn(env.audio);
  return {frame,snapshot}
 }catch(e){ui.el.remove();controller.abort();view.destroy();throw e}
}
