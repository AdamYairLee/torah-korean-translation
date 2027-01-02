import * as T from './three.module.js';
import {tr} from './warCamp.js?v=3.44.3';
import * as lake from './kinneret.js?v=3.42.4';
import * as land from './travel.js?v=3.42.4';
import * as north from './north.js?v=3.42.4';
const {abs,sin,cos,min,max,hypot,atan2,PI}=Math;
const {clamp,damp,smoothstep:smooth}=T.MathUtils;
const summit=north.sites.find(s=>s.name==='길보아산');
const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z);
const city=(x,z)=>north.pens.some(({site:q})=>hypot((x-q.x)/(q.rx+120),(z-q.z)/(q.rz+120))<1);
const fish=[];
for(const [j,p] of lake.piers.entries())for(const v of j?[-111,116]:[-111,116,223])
 fish.push({x:p.x+(j?-v:-115),z:p.z+(j?-115:v),j});
function atFish(p){
 if(p.z>-32900)return false;
 return fish.some(q=>abs(q.x-p.x)<(q.j?88:65)&&abs(q.z-p.z)<(q.j?65:88));
}
const pc=()=>tr('거대 독수리는 PC 모드에서만 얻을 수 있습니다.','The great eagle can only be obtained on PC.','אפשר להשיג את העיט הענק רק במחשב.');
const trust=()=>tr('독수리가 당신을 신뢰하기 시작했습니다','The eagle has begun to trust you.','העיט מתחיל לתת בך אמון.');
const free=()=>tr('이제부터 자유롭게 독수리를 타고 비행할 수 있습니다','You can now ride the eagle and fly freely.','מעכשיו אפשר לרכוב על העיט ולעוף בחופשיות.');
const open=()=>tr('성 밖의 넓고 평평한 육지를 찾으세요.','Find open, level ground outside town.','חפשו שטח ישר ופתוח מחוץ לעיר.');
const whistle=()=>tr('H · 독수리 부르기','H · Call eagle','H · קריאה לעיט');
const danger=()=>tr('전투가 끝나면 다시 시도하세요.','Try again after combat.','נסו שוב אחרי הקרב.');
const range=()=>tr('비행할 수 없는 구역입니다. 방향을 바꿔 주세요.','Restricted airspace. Turn back.','אזור אסור לטיסה. שנו כיוון.');
const held=()=>tr('독수리를 맡긴 곳에서 G로 찾아주세요.','Press G where you left your eagle to collect it.','לחצו G במקום שבו השארתם את העיט.');
const guide=()=>tr('W 전진 · S 감속 · A/D 선회 · 마우스 상하 · Space 가속 · Shift 급강하 · 우클릭 둘러보기 · F 착륙','W Fly · S Slow · A/D Turn · Mouse Pitch · Space Boost · Shift Dive · RMB Look · F Land','W קדימה · S האטה · A/D פנייה · עכבר גובה · רווח האצה · Shift צלילה · קליק ימני מבט · F נחיתה');
const lerp=T.MathUtils.lerp;
function panel(){
 const node=document.createElement('div');
 node.style.cssText='position:absolute;left:50%;bottom:4%;transform:translateX(-50%);pointer-events:none;z-index:21;max-width:92%;width:max-content;text-align:center;color:#fff2c3;font:600 clamp(12px,1.14vw,19px) system-ui;padding:.55em 1em;background:linear-gradient(90deg,transparent,#251504c9 6% 94%,transparent);text-shadow:0 2px 4px #100800';
 node.hidden=true;document.getElementById('gameScreen').append(node);
 const title=node.cloneNode();
 title.style.cssText='position:absolute;top:27%;width:86%;left:7%;color:#ffe1a0;font:900 clamp(28px,3.1vw,60px)/1.32 Cinzel,serif;text-align:center;text-wrap:balance;text-shadow:0 2px #90541d,0 4px #45260c,0 8px 15px #000,0 0 28px #f90a;z-index:20;pointer-events:none';
 node.after(title);
 return {show(v){if(!v){if(!node.hidden)node.hidden=true;return}if(node.hidden)node.hidden=false;if(node.textContent!==v)node.textContent=v},
  title(text){title.textContent=text;title.hidden=false;title.getAnimations().forEach(a=>a.cancel());title.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,offset:.18,transform:'translateY(0)'},{opacity:1,offset:.79},{opacity:0}],{duration:4350,fill:'forwards'})},
  clear(){title.hidden=node.hidden=true}};
}
function nest(scene,p,g){
 const n=196,m=new T.InstancedMesh(new T.CylinderGeometry(.79,1.24,1,5),new T.MeshStandardMaterial({roughness:.96}),n);
 const o=new T.Object3D(),c=new T.Color();
 for(let k=0;k<n;k++){
  const a=k*2.39996,r=13+30*((k*79)%197)/197;
  const dx=r*cos(a),dz=r*sin(a),len=16+5*cos(k);
  const ux=-sin(a+.46*sin(k))*len*.5,uz=cos(a+.46*sin(k))*len*.5;
  const lo=g(p.x+dx-ux,p.z+dz-uz),hi=g(p.x+dx+ux,p.z+dz+uz);
  o.position.set(dx,(lo+hi)*.5-p.y+.75+4.4*(r/43)**3+sin(k),dz);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(ux*2,hi-lo,uz*2).normalize());
  o.scale.set(1,len,1);o.updateMatrix();m.setMatrixAt(k,o.matrix);m.setColorAt(k,c.setHex([0x795333,0x5a371c,0xb28751,0x956839][k%4]));
 }
 m.position.copy(p);m.name='Gilboa nest';scene.add(m);return m;
}
export function aerie(env){
 const {scene,renderer,cam,world:w,state:u,keys:K,ground:g,mobile,notice,save}=env;
 const sounds=env.sounds;
 const panelUI=mobile?null:panel(),eye=new T.Vector3(),target=new T.Vector3();
 let bird,loading,retry=0,roost,twigs,flag=false,meet=false,phase='',age=0;
 let state={},f=null,site=null,queue=false,feed=0,queuedWhistle=false,firstCall=0;
 const owned=()=>state.stage>=3;
 const eligible=()=>u.respect>=70&&((u.worldTime>=.1&&u.worldTime<.28)||(u.worldTime>=.43&&u.worldTime<.64));
 function reset(x={}){
   state={bought:!!x?.bought,stage:[1,2,3,4].includes(x?.stage)?x.stage:0,stable:x?.stable??null,first:!!x?.first};
   if(state.stage>=2)state.bought=true;
   if(!owned()||state.stable!==0&&!north.penById.has(state.stable))state.stable=null;
   flag=meet=queuedWhistle=queue=false;firstCall=feed=0;phase='';site=null;
   if(owned()&&state.stable==null)firstCall=7;
   if(f)release(f.home,f.heading);
   sounds.stop();bird?.hide();if(twigs)twigs.visible=false;panelUI?.clear();
 }
 reset();
 function load(){
  if(!loading&&!bird&&performance.now()>=retry){
   sounds.warm();
   loading=import('./eagle.js?v=3.49.1').then(m=>m.loadEagle(scene,renderer,cam)).then(v=>{bird=v})
     .catch(err=>{console.error(err);retry=performance.now()+5500;loading=null;queuedWhistle=false;
      notice(tr('독수리를 불러오지 못했습니다. 잠시 후 다시 시도하세요.','Could not load eagle. Please retry.','טעינת העיט נכשלה. נסו שוב.'))});
  }
 }
 const player=()=>w.player;
 const water=(x,z)=>land.depth(x,z)>0||env.stream(x,z)||z< -31100&&lake.distance(x,z)<4||x>4500&&z>580&&land.shore(x,z)<4;
 const floor=(x,z)=>{const a=g(x,z);return a+land.depth(x,z)};
 function safe(x,z,pad=44){
   if(land.outside(x,z,pad)||env.town(x,z,pad)||city(x,z)||env.temple(x,z,pad)||water(x,z))return false;
   const a=g(x,z);
   if(!Number.isFinite(a)||env.blocked(x,a,z,pad))return false;
   for(let k=0;k<8;k++){
    const dx=x+cos(k*.785398)*pad,dz=z+sin(k*.785398)*pad;
    if(water(dx,dz)||abs(g(dx,dz)-a)>pad*.40)return false;
   }
   return true;
 }
 function spot(p,start,radius,pad=50,dir=0){
   for(let k=0;k<86;k++){
    const a=dir+k*2.39996,d=lerp(start,radius,k/85),x=p.x+d*sin(a),z=p.z+d*cos(a);
    if(safe(x,z,pad))return new T.Vector3(x,g(x,z),z);
   }
 }
 function home(){
   if(roost)return roost;
   let best=Infinity;
   for(let j=0;j<34;j++){
     const a=j*2.39996,x=summit.x+cos(a)*(68+j*4),z=summit.z+sin(a)*(68+j*4);
     if(!safe(x,z,53))continue;
     const y=g(x,z),cost=abs(g(x+34,z)-g(x-34,z))+abs(g(x,z+34)-g(x,z-34))+.12*j;
     if(cost<best){best=cost;roost=new T.Vector3(x,y,z)}
   }
   roost??=spot(summit,60,350,34);
   if(roost)twigs=nest(scene,roost,g);
   return roost;
 }
 function arrive(dest,wild){
   phase=wild?'circle':'call';age=0;site=dest.clone();bird.root.visible=true;sounds.cry(wild,wild?0:.62);
 }
 function whistleHere(){
   if(mobile||!owned())return false;
   if(state.stable!=null){notice(held());return true}
   if(!env.free()){notice(open());return true}
   if(env.busy()){notice(danger());return true}
   if(!bird){load();queuedWhistle=!!loading;return true}
   const p=player().position;
   if(env.town(p.x,p.z)||city(p.x,p.z)){notice(open());return true}
   const pos=spot(p,100,215,52,env.yaw());
   if(!pos){notice(open());return true}
   sounds.whistle();arrive(pos,false);return true;
 }
 function stableText(){
  if(!owned()||mobile)return '';
  const id=env.pen();
  if(id==null)return '';
  if(state.stable!=null&&id!==state.stable)return held();
  return state.stable==null?tr('G · 독수리 맡기기 (무료)','G · Board eagle free','G · הפקדת העיט בחינם'):tr('G · 독수리 찾기 (무료)','G · Collect eagle free','G · קבלת העיט בחינם');
 }
 function stable(){
   if(!stableText()||!env.free())return false;
   if(env.busy()){notice(danger());return true}
   const id=env.pen();
   if(state.stable!=null&&state.stable!==id){notice(held());return true}
   if(state.stable==null){
     state.stable=id;phase='';site=null;queuedWhistle=false;bird?.hide();
     notice(tr('독수리를 맡겼습니다. 이곳에서 G로 찾으세요.','Eagle boarded. Return here and press G.','העיט נשאר כאן. לחצו כאן G כדי לקבל אותו.'));
   }else{state.stable=null;notice(tr('독수리를 찾았습니다. 성 밖에서 H로 부르세요.','Eagle collected. Press H outside town.','העיט חזר אליכם. לחצו H מחוץ לעיר.'))}
   save();return true;
 }
 function prompt(){
   if(mobile||f||!env.free())return '';
   const p=player().position;
   if(!state.bought&&atFish(p))return tr('생선 한 마리 구매 · 10셰켈','Buy one fish · 10 shekels','קניית דג אחד · 10 שקלים');
   if(!site||!bird?.root.visible||phase!=='rest'||distance(p,site)>113||abs(p.y-site.y)>99)return '';
   if(queue)return '';
   if(owned())return tr('독수리 타기','Ride eagle','רכיבה על העיט');
   if(state.stage===2)return feed>0?'':tr('강도에게서 둥지 지키기','Defend the nest','הגנה על הקן');
   return state.bought?tr('독수리에게 생선 주기','Feed the eagle','האכלת העיט בדג'):tr('독수리 살펴보기','Examine eagle','בדיקת העיט');
 }
 function use(){
   if(!prompt())return false;
   if(!state.bought&&atFish(player().position)){
    if(u.money<10){notice(tr('셰켈이 부족합니다.','Not enough shekels.','אין מספיק שקלים.'));return true}
    u.money-=10;state.bought=true;env.hud();save();
    notice(tr('생선 한 마리를 샀습니다. 길보아산의 독수리에게 가져가세요.','Take the fish to the eagle on Mount Gilboa.','הביאו את הדג לעיט בהר הגלבוע.'));return true;
   }
   if(env.busy()){notice(danger());return true}
   if(owned())return takeoff();
   if(state.stage===2){env.defend(site);return true}
   if(!state.bought){notice(tr('키네레트의 티베리야 또는 그슈르 항구에서 생선을 사 오세요.','Buy a fish at the Tiberias or Geshur docks.','קנו דג בנמל טבריה או גשור.'));return true}
   state.stage=2;feed=2.2;save();return true;
 }
 function won(){state.stage=3;queue=true;save()}
 function groundTick(dt,time){
   if(mobile&&flag)return;
   const p=player().position,d=distance(p,summit);
   if(mobile&&!flag&&!owned()&&d<555&&eligible()&&!env.busy()){flag=true;notice(pc())}
   if(mobile)return;
   if(w.tunnel||w.insideLoom||w.race||w.journey){bird?.hide();panelUI.clear();return}
   if(!owned()&&d<1450&&(eligible()||state.stage))load();
   if(owned()&&state.stable==null&&!bird&&d<800)load();
   if(twigs)twigs.visible=d<780;
   if(queue){queue=false;panelUI.title(trust());firstCall=5}
   if(queuedWhistle&&bird){queuedWhistle=false;whistleHere()}
   if(!owned()&&d<443&&bird&&(!phase||!site)&&(state.stage||eligible())&&env.free()&&!env.busy()&&home()){
    if(!state.stage){state.stage=1;save()}
    arrive(roost,!meet);meet=true;
   }
   if(!bird||!phase||!site){
    panelUI.show(stableText()||(owned()&&state.stable==null&&firstCall>0?whistle():''));
    firstCall-=dt;return;
   }
   const dx=distance(p,site);
   if(dx>1150){bird.hide();phase='';site=null;panelUI.clear();return}
   age+=dt;feed=max(0,feed-dt);firstCall-=dt;
   const a=bird.root.position,dir=atan2(p.x-site.x,p.z-site.z);
   let mode='rest',t=0,yaw=dir,bank=0,tilt=0;
   if(phase==='circle'&&age<4.5){
     const angle=age*1.41;
     a.set(site.x+sin(angle)*280,site.y+350+30*sin(age*2),site.z+cos(angle)*280);
     yaw=angle+PI/2;bank=.39;mode='flap';
   }else if(phase==='circle'||phase==='call'){
     t=min(1,(age-(phase==='circle'?4.5:0))/2.65);
     const v=smooth(t,0,1),r=1-v;
     a.set(site.x-r*v*285,site.y+31+319*r,site.z+280*r);
     mode='land';tilt=.29*(2*v-1);yaw=dir+atan2(sin(PI-dir),cos(PI-dir))*r;
     if(t>=1){phase='rest';age=0;sounds.cry(false)}
   }else{
     if(phase==='walk'||dx>117&&dx<235&&age>1&&owned()){
       phase='walk';const x=site.x+sin(dir)*dt*28,z=site.z+cos(dir)*dt*28;
       if(dx>88&&dx<255&&safe(x,z,38)){site.set(x,g(x,z),z);mode='walk'}else{phase='rest';age=0}
     }
     a.copy(site);a.y+=31;tilt=.23*smooth(age,0,.45);
     if(feed>0){tilt-=.44*sin(PI*feed/2.2);if(feed<dt*1.5)sounds.cry(false)}
   }
   if(mode==='rest'||mode==='walk'){
     const prev=bird.root.rotation.y;
     yaw=prev+clamp(atan2(sin(dir-prev),cos(dir-prev)),-dt*1.6,dt*1.6);
   }
   const strength=bird.pose(dt,mode,t,yaw,bank,tilt,g(a.x,a.z),state.stage===4);
   if(strength)sounds.stroke(strength*max(0,1-distance(p,a)/520)*.82);
   const hint=!owned()&&phase==='circle'?tr('거대한 독수리가 당신을 바라보고 있습니다.','A great eagle is watching you.','עיט ענק מביט בכם.'):
    feed>0?tr('강도들이 둥지에 접근합니다!','Raiders are approaching the nest!','שודדים מתקרבים לקן!'):
    !owned()&&phase==='rest'&&dx>113?tr('둥지 가까이 다가가세요.','Approach the nest.','התקרבו לקן.'):'';
   panelUI.show(stableText()||hint);
 }

 function suspend(){if(f)return;sounds.stop();panelUI?.clear();bird?.hide();if(twigs)twigs.visible=false;queuedWhistle=false;phase='';site=null}
 function takeoff(){
   const h=player(),d=h.userData;
   if(!safe(site.x,site.z,37)||env.town(h.position.x,h.position.z)){notice(open());return true}
   // A failed reload or a save over deep water returns to the last safe shore.
   const first=!state.first;
   f={home:h.position.clone(),heading:env.yaw(),yaw:first?2.26:env.yaw(),mode:'launch',age:0,first,
     speed:0,bank:0,pitch:0,look:0,up:0,free:false,fov:cam.fov,near:cam.near,clearance:420,
     staff:d.staff.visible,club:d.waistClub.visible,lastMap:0,warn:0,discovered:false,view:cam.position.clone(),spawn:site.clone()};
   if(twigs)twigs.visible=false;env.start();phase='';state.stage=4;firstCall=0;
   d.restoreFallPose?.();d.staff.visible=d.waistClub.visible=false;
   h.rotation.set(0,f.yaw,0,'YXZ');d.bodyRoot.position.set(0,0,0);
   h.visible=true;d.grounded=false;d.verticalVelocity=0;
   h.updateMatrixWorld(true);d.poseJump?.(0,1,0,true);
   sounds.launch();panelUI.clear();save();return true;
 }
 function release(dest,heading){
   const h=player(),d=h.userData;
   cam.fov=f.fov;cam.near=f.near;cam.updateProjectionMatrix();
   d.restoreFallPose?.();d.bodyRoot.position.set(0,d.bodyBaseY,0);d.bodyRoot.rotation.set(0,0,0);
   h.position.copy(dest);h.rotation.set(0,heading,0,'XYZ');h.visible=true;
   d.lastSafePosition.copy(h.position);d.wasFollowing=false;d.cameraFloor=undefined;d.departure=d.takeoff=d.clearFooting=null;d.wallDeparture=false;
   d.grounded=true;d.verticalVelocity=d.landTime=d.airTime=0;
   d.staff.visible=f.staff;d.waistClub.visible=f.club;
   sounds.stop();f=null;env.finish(heading);panelUI.clear();
 }
 function requestLand(){
  if(f.mode!=='flight')return;
  const p=bird.root.position;
  if(water(p.x,p.z)){notice(tr('물 위에서는 착륙할 수 없습니다.','You cannot land on water.','אי אפשר לנחות על המים.'));return}
  if(env.town(p.x,p.z,20)||city(p.x,p.z)){notice(open());return}
  const dest=spot(p,0,140,75,f.yaw);
  if(!dest){notice(open());return}
  const foot=spot(dest,76,106,24,f.yaw+PI/2);
  if(!foot){notice(open());return}
  foot.y+=env.pt;
  f.dest=dest;f.foot=foot;f.from=p.clone();f.age=0;f.mode='land';f.free=false;
  f.duration=clamp((p.y-dest.y)/369,2.15,5.4);
 }
 function key(code){
  if(f){
   if(code==='KeyF')requestLand();
   if(/^(Key[WASDM]|Shift(Left|Right)|Space)$/.test(code))K[code]=true;
   return true;
  }
  if(code==='KeyH')return whistleHere();
  if(code==='KeyG')return stable();
  return false;
 }
 function mouse(dx,dy){
  if(!f||f.mode==='land')return;
  if(f.free){f.look-=dx*.004;f.up=clamp(f.up-dy*.003,-.9,.8)}
  else{f.yaw-=dx*.00265;f.pitch=clamp(f.pitch-dy*.0024,-.82,.69)}
 }
 function allowed(x,z){
  if(env.temple(x,z,202))return false;
  // The open sea may be crossed in flight, even beyond the wading boundary.
  return !land.outside(x,z,12)||(z>580&&z<land.southLimit-12&&x<15000&&land.shore(x,z)<-3);
 }
 function height(x,z){
   const h=floor(x,z);
   return max(h,env.top(x,z,h),env.town(x,z,100)?h+620:city(x,z)?h+236:h);
 }
 function move(dt,time){
   const p=bird.root.position,h=player(),d=h.userData;
   const a=f.age+=dt;
   let heading=f.yaw,bank=0,tilt=0,v=0,mode=f.mode;
   if(mode==='launch'){
     // Integrate from the last position. Turning never swings the bird
     // around its launch point. Input starts on the first wing beat.
     v=min(1,a/1.12);
     const turn=Number(!!K.KeyA)-Number(!!K.KeyD);
     f.yaw+=turn*dt*1.29;heading=f.yaw;
     const delta=heading-bird.root.rotation.y;
     bank=f.bank=damp(f.bank,clamp(-turn*.37-atan2(sin(delta),cos(delta))*2.2,-.59,.59),4.6,dt);
     const lift=smooth(v,0,1),power=K.Space&&!K.KeyS;
     tilt=f.pitch+.32*sin(v*PI);
     f.speed=damp(f.speed,K.KeyS?112:power?1080:720,3.9,dt);
     const travel=dt*f.speed*cos(tilt)*(.06+.94*smooth(v,.03,.94)),steps=max(1,Math.ceil(travel/24));
     const dx=sin(heading),dz=cos(heading);
     for(let k=0;k<steps;k++){
       const x=p.x+dx*travel/steps,z=p.z+dz*travel/steps;
       if(!allowed(x,z)){f.speed=0;break}
       p.x=x;p.z=z
     }
     const wing=198*smooth(v,0,.5),ground=floor(p.x,p.z);
     const clearance=max(height(p.x,p.z),height(p.x+dz*wing,p.z-dx*wing),height(p.x-dz*wing,p.z+dx*wing));
     f.climb=(f.climb||0)+sin(f.pitch)*travel;
     const rise=f.spawn.y+31+(f.first?546:395)*lift+f.climb;
     p.y=max(ground+31,clearance+31+(159+abs(bank)*wing)*smooth(v,0,.73),rise);
     if(v===1){
       f.mode='flight';f.age=0;
       if(f.first){state.first=true;panelUI.title(free());save()}
     }
   }else if(mode==='land'){
     v=min(1,a/f.duration);
     const t=smooth(v,0,1);p.lerpVectors(f.from,f.dest,t);
     p.y=max(floor(p.x,p.z)+31,p.y+31*t);
     tilt=-.26*sin(t*PI)+.27*sin(PI*smooth(v,.56,1));
     f.speed=damp(f.speed,0,3.6,dt);
     if(v===1){
       site=f.dest;phase='rest';age=0;
       bird.pose(dt,'land',1,heading,0,0,site.y,true);
       release(f.foot,heading);save();firstCall=7;notice(whistle());return;
     }
   }else{
     const turn=(K.KeyA?1:0)-(K.KeyD?1:0),dive=!K.KeyS&&(K.ShiftLeft||K.ShiftRight)&&p.y-floor(p.x,p.z)>(f.diving?325:468);
     f.diving=dive;
     f.yaw+=turn*dt*1.29;heading=f.yaw;
     const power=K.Space&&!K.KeyS,cruise=K.KeyS?112:power?1080:720;
     f.speed=damp(f.speed,dive?1440:cruise,3.9,dt);
     const change=heading-bird.root.rotation.y;
     f.bank=damp(f.bank,clamp(-turn*.37-atan2(sin(change),cos(change))*2.2,-.59,.59),4.6,dt);
     bank=f.bank;
     tilt=dive?-.61:f.pitch;
     const speed=f.speed*cos(tilt),vx=sin(heading),vz=cos(heading);
     const step=speed*dt,n=max(1,Math.ceil(step/24));
     let low=-Infinity;
     for(let j=0;j<n;j++){
       const x=p.x+vx*step/n,z=p.z+vz*step/n;
       if(!allowed(x,z)){
        f.speed=0;
        if(time>f.warn){notice(range());f.warn=time+2}
        break;
       }
       p.x=x;p.z=z;
     }
     // Sweep both wing tips, centreline and approach using the game's grid.
     const span=dive?94:198;
     for(let j=-1;j<=1;j++){
       const x=p.x+j*vz*span,z=p.z-j*vx*span;
       low=max(low,height(x,z)+190+abs(j*bank*span));
     }
     const ahead=175+speed*.51;
     const rise=max(height(p.x+vx*ahead,p.z+vz*ahead),height(p.x+vx*146,p.z+vz*146))+270;
     let next=p.y+sin(tilt)*f.speed*dt;
     if(next<rise)next=damp(next,rise,4,dt);
     p.y=max(low,min(max(low,floor(p.x,p.z)+1550),next));
     mode=dive?'dive':power?'fast':f.pitch>.11||K.KeyW||a%6.7<1.9?'flap':'soar';
     if(!f.discovered&&w.goalSite&&distance(p,w.goalSite.position)<850){
       f.discovered=true;w.spottedCamp={x:w.goalSite.position.x,z:w.goalSite.position.z};notice(tr('야영지를 발견했습니다. 지도에 표시됩니다.','Camp spotted. See the map.','התגלה מחנה. הוא מסומן במפה.'));
     }
   }
   const ground=floor(p.x,p.z);
   const strength=bird.pose(dt,mode,v,heading,bank,tilt,water(p.x,p.z)?ground-800:ground,true);
   sounds.fly(dt,mode,f.speed,strength,bank);
   bird.socket.getWorldPosition(h.position);h.rotation.copy(bird.root.rotation);
   d.bodyRoot.rotation.x=.17+(mode==='dive'?.45:mode==='fast'?.24:0);h.visible=true;
   if(!f.free){f.look=damp(f.look,0,6,dt);f.up=damp(f.up,0,6,dt)}
   const rot=heading+f.look+(mode==='launch'?.22*(1-v)**2:0);
   const away=mode==='launch'?338+126*smooth(v,0,.68):mode==='land'?462-129*v:463;
   const angle=clamp(.32-tilt*.41-f.up,-.48,1.14);
   eye.set(p.x-away*sin(rot)*cos(angle),p.y+43+away*sin(angle),p.z-away*cos(rot)*cos(angle));
   eye.y=max(eye.y,height(eye.x,eye.z)+48);
   cam.position.lerp(eye,1-Math.exp(-dt*(mode==='launch'?5.7:10)));
   target.copy(p);target.y+=40;cam.lookAt(target);cam.rotateZ(-bank*.17);
   cam.fov=damp(cam.fov,mode==='dive'?64:mode==='fast'?58:53,4,dt);cam.near=2;
   cam.updateProjectionMatrix();cam.updateMatrixWorld();env.orient(heading);
   env.streamFlight(dt,time,ground,mode);
   if(time>f.lastMap){
     f.lastMap=time+.16;env.map();panelUI.show(f.mode!=='land'?guide():'');
   }
 }
 return {reset,suspend,prompt,use,won,groundTick,move,key,mouse,look(v){if(f)f.free=v},
  get flying(){return !!f},get travel(){return f},get owned(){return owned()},
  get record(){return {...state}},get perch(){return site},get mode(){return f?.mode||phase}};
}

