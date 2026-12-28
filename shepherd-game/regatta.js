import {mergeGeometries} from './BufferGeometryUtils.js';
import * as T from './three.module.js';
import * as Lake from './kinneret.js?v=3.42.4';
import {borrow,trumpet} from './raceArt.js?v=3.42.6';
import {award} from './racePaths.js?v=3.38.1';
const {sin,cos,PI,min,max,abs,hypot}=Math;
const {clamp,damp}=T.MathUtils;
const V=(...a)=>new T.Vector3(...a);
const words=(ko,en,he)=>window.ShepherdI18n?.getLanguage()==='ko'?ko:window.ShepherdI18n?.getLanguage()==='he'?he:en;
export const title=()=>words('키네레트 양 떼 달리기','Kinneret Sheep Race','מרוץ הכבשים בכינרת');
export function invitation(p,time){
 if(!p||time<.1||time>=.43||abs(p.z+33270)>440)return false;
 const x=abs(p.x-7850),z=abs(p.z+33270);
 return x<68&&z>270&&z<=410||z<65&&x>330&&x<=466;
}
export function circuit(){
 const route=[[9050,-30840],[8970,-31500],[8900,-32100],[8700,-32650],[8555,-32940],[8567,-33030],[8494,-33270],[8514,-33370],[8496,-33448],[8378,-33543],[8260,-33725],[8090,-33942],[7840,-34138],[7645,-34380],[7610,-34670],[7780,-34940],[7930,-35100],[8120,-35350],[8250,-35580],[8340,-35645],[8368,-35779],[8488,-35882],[8640,-36020],[9020,-36170],[9330,-36350],[9580,-36550],[9660,-36810],[10255,-36810],[10255,-36540],[10345,-36317],[10670,-36321],[10945,-36317],[10936,-36100]];
 for(let z=-36000;z<=-31200;z+=60)route.push([Lake.edges(z).right+160,z]);
 route.push([9830,-31070],[9730,-30840]);

 const start=route.findIndex(([x,z])=>z===-33270);
 return [...route.slice(start),...route.slice(0,start),route[start]];
}
// Arc length, not spline parameter, drives speed. Only one lap, always north first.
let course;
export function track(){
 if(course)return course;
 const path=circuit(),knots=[0];
 for(let i=1;i<path.length;i++)knots.push(knots[i-1]+hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
 const length=knots.at(-1);
 function get(d,o){
  d=(d%length+length)%length;
  let lo=0,hi=knots.length-1;
  while(hi>lo+1){const j=(hi+lo)>>1;if(d<knots[j])hi=j;else lo=j}
  const a=path[lo],b=path[hi],u=(d-knots[lo])/(knots[hi]-knots[lo]);
  o.set(a[0]+u*(b[0]-a[0]),0,a[1]+u*(b[1]-a[1]));
 }
 const a=V(),b=V();
 function point(d,side,p){
  get(d,p);get(d-65,a);get(d+65,b);
  const yaw=Math.atan2(b.x-a.x,b.z-a.z);
  // Taper into the two bridge decks and the rock shoulder at Ein Iyov.
  const mouth=Math.min(abs(p.z+36810),abs(p.z+30840));
  const spring=hypot(p.x-8455,p.z+35733);
  side*=min(1,.66+max(0,hypot(p.x-8500,p.z+33154)-48)/186,.44+max(0,hypot(p.x-8470,p.z+33423)-62)/180,.71+max(0,mouth-52)/370,.36+max(0,spring-112)/165);
  p.x-=side*cos(yaw);p.z+=side*sin(yaw);
  return yaw;
 }
 return course={point,length};
}
function kit(env){
 const root=new T.Group(),mats={},pool=[];
 const mat=(c,r=.76)=>mats[c]??=new T.MeshStandardMaterial({color:c,roughness:r});
 function mesh(g,c,parent=root){
  const m=new T.Mesh(g,typeof c==='number'?mat(c):c);parent.add(m);return m
 }
 const pastry=new T.Group();
 const geo=new T.SphereGeometry(1,20,14),p=geo.attributes.position,colors=[];
 const color=new T.Color();
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
  color.setHex(y>.53?0xfff3dc:abs(y)<.14?0xf9c574:0xbe5820);
  color.multiplyScalar(.84+.14*cos(x*24+z*12));colors.push(color.r,color.g,color.b);
  p.setXYZ(j,x*16,10*y-2.9*Math.exp(-10*(x*x+z*z)),z*16);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),pastry);
 mesh(new T.SphereGeometry(3.8,10,6),mat(0xb81928,.23),pastry).position.y=7;
 const ring=mesh(new T.TorusGeometry(21,.8,5,26),new T.MeshBasicMaterial({color:0xffdb79}),pastry);
 ring.rotation.x=PI*.45;
 for(let i=0;i<3;i++){const m=pastry.clone();root.add(m);pool.push(m)}
 const banana=new T.Group(),peels=[];root.add(banana);
 for(let i=0;i<3;i++){
  const peel=new T.TubeGeometry(new T.CatmullRomCurve3([V(0,9,0),V(4,2,0),V(9,1,0),V(14,3,0)]),8,2.8,5);
  peels.push(peel.rotateY(i*2*PI/3));
 }
 mesh(mergeGeometries(peels),0xffcc28,banana);
 mesh(new T.CylinderGeometry(1.22,2,6,6),0x8a5122,banana).position.y=11;
 const hook=new T.Group();root.add(hook);
 const rope=mesh(new T.CylinderGeometry(.85,.85,1,6),0xc69453,root);
 mesh(new T.TorusGeometry(7,1.8,7,17,PI*1.55),mat(0x99938a,.32),hook);
 mesh(new T.ConeGeometry(2,6,6),0xb6a68b,hook).position.set(7,3,0);
 const banner=mesh(new T.BoxGeometry(190,14,3),0xa02d28);
 const route=track(),mark=V();
 banner.rotation.y=route.point(0,0,mark);banner.position.copy(mark);banner.position.y=env.ground(mark.x,mark.z)+123;
 for(const s of [-1,1]){
  route.point(0,s*94,mark);
  mesh(new T.CylinderGeometry(2,3,145,7),0x764527).position.set(mark.x,banner.position.y-61,mark.z);
 }
 // Preserve all 14 raised diamonds, with a single index buffer and draw.
 const diamonds=Array.from({length:14},(_,j)=>new T.BoxGeometry(6,6,3.4)
    .rotateZ(PI/4).translate((j-6.5)*13,0,0));
 mesh(mergeGeometries(diamonds),0xffdb97,banner);
 const dir=V(),axis=V(0,1,0);
 return {root,pool,banana,hook,rope,span(a,b){
  dir.subVectors(b,a);rope.scale.y=dir.length();rope.position.lerpVectors(a,b,.5);
  rope.quaternion.setFromUnitVectors(axis,dir.normalize());
 }};
}
const itemName=i=>[
 words('아이템','Item','פריט'),words('바나나','Banana','בננה'),
 words('갈고리 밧줄','Grapple','וו וחבל'),words('질주 양','Turbo sheep','כבשת בזק')][i];
function display(env,act){
 const div=document.createElement('div');div.id='derby';div.dataset.noI18n="";
 const rtl=window.ShepherdI18n.getLanguage()==='he';div.dir=rtl?'rtl':'ltr';
 div.innerHTML='<div class="lap"><b></b><progress max="1"></progress><span></span></div><div class="go"></div><div class="tip"></div><button class="use"></button><div class="fade"></div><div class="card" hidden></div>';
 env.host.append(div);
 const q=sel=>div.querySelector(sel),card=q('.card'),button=q('.use');
 button.onpointerdown=e=>{e.stopPropagation();e.preventDefault();act('use')};
 let previous=-1,last='',percent=-1;
 const progress=q('progress'),readout=q('span'),place=q('b');
 return {div,card,fade:q('.fade'),go:q('.go'),tip:q('.tip'),
  show(sub,primary,back){
   card.hidden=false;
   card.innerHTML='<article><h2>'+title()+'</h2><p>'+sub+'</p><button>'+primary+'</button><button>'+back+'</button></article>';
   card.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>act(i?'exit':'play'));
  },
  status(rank,f,item){
   const v=rank+' / 4';
   if(last!==v){place.textContent=v;last=v}
   progress.value=f;const value=Math.floor(f*100);
   if(percent!==value){percent=value;readout.textContent=value+'%'}
   if(previous!==item){
    previous=item;button.disabled=!item;button.textContent=(env.mobile?'':'Space · ')+itemName(item);
   }
  }
 };
}
export function openDerby(env){
 const {world:w,hero,scene,camera,pt}=env;
 if(w.race||!env.allowed())return env.notice(words('지금은 경주에 참가할 수 없습니다.','Cannot race right now.','אי אפשר להתחרות כרגע'));
 const people=['boy1','girl1','girl2'].map(name=>w.cityCitizens.find(c=>c.userData.citizenKind===name));
 if(people.some(p=>!p?.userData.importedModel)||!env.ready())return env.notice(words('참가자 준비 중입니다. 잠시 후 다시 눌러 주세요.','Loading riders. Try again shortly.','הרוכבים מתכוננים. נסו שוב בעוד רגע'));
 const anchor=hero.position.clone(),heading=hero.rotation.y,view=env.view();
 const rig=hero.userData,body=rig.bodyRoot,rot=body.rotation.clone(),oldY=body.position.y;
 const route=track(),names=words('다비드|남자 1|여자 1|여자 2','David|Man 1|Woman 1|Woman 2','דוד|איש 1|אישה 1|אישה 2').split('|');
 const keyPlay=words('참가하기','Race','להתחרות'),back=words('돌아가기','Back','חזרה');
 const ui=display(env,act),hidden=[],guests=[],crowd=[],riders=[],axes={};
 const prizes=[];
 let warmStep,warmed=false;
 const noise=k=>trumpet(...env.audio(),k);
 const hint=env.mobile?words('조이스틱 위로 가속 · 좌우 이동 · 아이템 버튼','Stick up to accelerate · Steer sideways · Tap item','דחפו קדימה להאצה ולצדדים להיגוי · לחצו על הפריט'):
  words('W 가속 · S 감속 · A D 좌우 이동 · Space 아이템','W accelerate · S brake · A D steer · Space use item','W האצה · S האטה · A D היגוי · רווח לשימוש בפריט');
 const dest=V(),aim=V(),eye=V(),origin=V(),target=V();
 // Six opportunities per rider, each at a fixed arc length on the lap.
 const placements=[.11,.27,.43,.59,.75,.91].map(f=>route.length*f);
 let mode='offer',previous,clock=0,elapsed=0,tick=0,phase=0,count=0,art,steer=0,tipEnd=0,lastHud=-1;
 const laps=[],order=[0,1,2,3],finish=[],lane=[-51,-17,17,51];
 const trap={d:-1,side:0,owner:-1},lasso={timer:0};
 const guide=words('티베리야에서 북쪽으로 출발해 두 돌다리를 건너 호수를 한 바퀴 돌아오세요.','Head north from Tiberias, cross both bridges and finish one lap.','צאו מטבריה צפונה, חצו את שני הגשרים והקיפו את הכינרת פעם אחת.');
 const instructions=words('6곳에서 쑤프가니야를 먹으면 바나나, 갈고리 밧줄, 질주 양 중 하나를 얻습니다.','Collect sufganiyot at six spots for a banana, grapple or speed boost.','אספו סופגניות בשש נקודות כדי לקבל בננה, וו וחבל או האצה.');
 function panel(){
  ui.show(guide+'\n'+instructions+'\n'+hint,keyPlay,back);env.lock(false)
 }
 function act(id){
  if(id==='exit')return exit();
  if(id==='use')return use(riders[0]);
  if(mode==='result')return exit();
  if(mode!=='offer'&&mode!=='pause')return;
  ui.card.hidden=true;document.body.classList.remove('race-card');env.clear();env.lock(true);
  if(mode==='pause'){mode=previous;return}
  mode='fade';phase=0;
 }
 function cancel(){
  if(mode==='offer'||mode==='result')return exit();
  if(mode==='pause')return act('play');
  previous=mode;mode='pause';env.clear();env.lock(false);
  document.body.classList.add('race-card');
  ui.show(hint,words('계속하기','Resume','להמשיך'),words('경기 포기','Leave race','פרישה'));
 }
 function exit(){
  if(mode==='closed')return;
  mode='closed';
  for(const p of guests)p.restore();
  for(const [obj,show] of hidden)obj.visible=show;
  for(const runner of riders)runner.mount.removeFromParent();
  art?.root.removeFromParent();body.position.y=oldY;body.rotation.copy(rot);hero.visible=true;
  rig.staff.visible=true;rig.waistClub.visible=true;
  env.place(anchor,heading);env.view(view);env.clear();env.fullDetail();
  w.race=null;ui.div.remove();document.body.classList.remove('racing','lakeRace','race-card');
  env.lock(true);env.save();
 }
 function warm(){
  if(warmed)return true;
  if(!w.lakeKit){w.lakeKit=kit(env);return false}
  const mounts=env.mounts(true);
  if(mounts.length<4)return false;
  if(warmStep===undefined)warmStep=env.prepareLakePrograms(w.lakeKit,mounts,[hero,...people]);
  warmed=!warmStep||warmStep();
  return warmed;
 }
 function setup(){
  env.raceBudget();
  art=w.lakeKit??=kit(env);scene.add(art.root);
  art.banana.visible=art.rope.visible=art.hook.visible=false;
  for(const obj of [...w.enemies,...w.projectiles,...w.sheep,w.camel,w.dog,w.goalSite].filter(Boolean)){
   hidden.push([obj,obj.visible]);obj.visible=false;
  }
  for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[lane[i],lane[j]]=[lane[j],lane[i]]}
  const mounts=env.mounts();
  const humans=[hero,...people];
  for(let j=0;j<4;j++){
   const actor=humans[j],puppet=borrow(actor),mount=mounts[j];
   guests.push(puppet);scene.add(mount);mount.visible=true;
   riders.push({actor,puppet,mount,id:j,d:0,side:lane[j],speed:0,slip:0,boost:0,aim:lane[j],item:0,slot:0,cd:0,hook:0});
  }
  rig.staff.visible=rig.waistClub.visible=false;rig.restoreFallPose?.();
  env.view([0,PI,-.17]);
  const audience=[...w.cityCitizens.filter(p=>!people.includes(p)),w.southGateGuard,w.eastGateGuard,...(w.kohanim||[])].filter(Boolean);
  for(const actor of audience.slice(0,env.mobile?5:8)){
   const j=crowd.length,p=borrow(actor,!!actor.userData.isKohen);
   guests.push(p);crowd.push(p);
   route.point(Math.floor(j/2)*32-36,j%2?85:-86,actor.position);
   p.floor=actor.position.y=env.surface(actor.position.x,actor.position.z,0);
   actor.rotation.y=j%2?-PI/2:PI/2;
  }
  for(let k=0;k<placements.length;k++){
   const pos=V();route.point(placements[k],prizeLane(k),pos);
   pos.y=env.ground(pos.x,pos.z)+42;prizes.push(pos);
  }
  mode='count';phase=0;ui.tip.textContent=hint;tipEnd=5.4;
 }
 function toast(msg){ui.tip.textContent=msg;tipEnd=clock+1.6}
 function use(r){
  if(mode!=='go'||!r?.item||r.slip||r.done)return;
  if(r.item===1){
   trap.d=r.d-39;trap.side=r.side;trap.owner=r.id;
   if(!r.id)toast(words('바나나를 떨어뜨렸습니다','Banana dropped','הבננה הונחה'));
  }else if(r.item===2){
   let mark=null;
   for(const q of riders)if(q!==r&&!q.done&&q.d>r.d&&q.d-r.d<590&&(!mark||q.d<mark.d))mark=q;
   if(!mark){
    if(!r.id)toast(words('사정거리 안에 있는 앞 주자를 노리세요','Aim at a rider ahead within range','כוונו לרוכב בטווח שלפניכם'));
    else r.cd=.6;
    return;
   }
   r.hook=1.32;r.mark=mark;
   if(!r.id||!lasso.timer)Object.assign(lasso,{timer:1.32,r,mark});
  }else r.boost=1.35;
  if(!r.id)noise('gate');
  r.item=0;
 }
 const offsets=[-14,23,-30,12,31,-18];
 const prizeLane=j=>offsets[j]??0;
 function advance(r,dt,input){
  if(r.done)return;
  const ai=r.id>0;
  const next=placements[r.slot]??Infinity;
  const side=prizeLane(r.slot);
  if(ai){
   r.aim=next-r.d<330&&!r.item&&(r.slot+r.id)%3!==0?side:lane[r.id]+sin(elapsed*1.2+r.id)*5;
   for(const q of riders)if(q!==r&&abs(q.d-r.d)<65&&abs(q.side-r.aim)<24&&q.id<r.id){
    r.aim=q.side+(q.side<0?30:-30);
   }
   r.aim=clamp(r.aim,-54,54);
   if(r.item&&r.cd<=0)use(r);
  }else{
   r.aim=clamp(r.aim+input.x*dt*140,-54,54);
  }
  r.cd-=dt;
  r.side=damp(r.side,r.aim,8,dt);
  const pace=ai?239+4*r.id+9*sin(r.id+elapsed*.84):203+69*input.y;
  r.slip=max(0,r.slip-dt);r.boost=max(0,r.boost-dt);r.hook=max(0,r.hook-dt);
  const pull=r.hook>.09&&r.hook<1.03;
  if(pull&&r.hook>.83)r.mark.snare=.36;
  r.snare=max(0,(r.snare||0)-dt);
  let speed=r.slip?51:r.snare?128:r.boost?530:pull?464:pace;
  // Hold a short stagger instead of riding through a neighbouring sheep.
  if(ai&&!r.boost&&!r.hook)for(const q of riders){
   const ahead=q.d-r.d;
   if(q!==r&&!q.done&&ahead>=0&&ahead<42&&abs(q.side-r.side)<24&&q.speed>60){
    r.aim=clamp(q.side+(r.side>=q.side?31:-31),-54,54);
    r.side=damp(r.side,r.aim,6,dt);
    speed=min(speed,max(128,q.speed-(42-ahead)*1.7));
   }
  }
  r.speed=damp(r.speed,speed,r.slip?14:5.8,dt);
  const old=r.d;r.d+=r.speed*dt;
  if(r.d>=next-18&&r.d<=next+25&&abs(side-r.side)<=28&&!r.item){
   r.item=1+Math.floor(Math.random()*3);
   if(r.item===2&&riders.every(q=>q.d<=r.d||q.done||q.d>r.d+590))r.item=3;
   r.cd=.4+Math.random()*.65;
   if(!ai){toast(itemName(r.item));noise('gate')}
   r.slot++;
  }else if(r.d>next+25)r.slot++;
  if(trap.d>0&&trap.owner!==r.id&&abs(r.d-trap.d)<22&&abs(r.side-trap.side)<26){
   trap.d=-1;r.slip=1.17;r.boost=r.hook=0;
   if(!ai)toast(words('미끄러졌습니다!','Slipped!','החלקתם!'));
  }
  if(r.d>=route.length){
   r.done=true;laps[r.id]=elapsed-dt*(r.d-route.length)/(r.d-old);
   r.d=route.length;r.side=lane[r.id];r.speed=0;finish.push(r.id);
  }
 }
 function updateProps(me){
  const k=me.slot;
  for(let j=0;j<3;j++){
   const d=placements[k+j],m=art.pool[j];
   m.visible=!!d&&d-me.d<(env.mobile?780:1380);
   if(m.visible){
    m.position.copy(prizes[k+j]);m.position.y+=5*sin(clock*3);
    m.rotation.y=clock*2;m.rotation.x=.27*sin(clock*2);
   }
  }
  const m=art.banana;m.visible=trap.d>0&&abs(me.d-trap.d)<730;
  if(m.visible){route.point(trap.d,trap.side,m.position);m.position.y=env.ground(m.position.x,m.position.z)+1}
  art.rope.visible=art.hook.visible=lasso.timer>0&&abs(me.d-lasso.r.d)<680;
  if(art.hook.visible){
   const f=1.32-lasso.timer;
   origin.copy(lasso.r.actor.position);origin.y=lasso.r.mount.position.y+61;
   target.copy(lasso.mark.actor.position);target.y=lasso.mark.mount.position.y+43;
   const hook=art.hook;
   if(f<.24)hook.position.copy(origin).add(dest.set(38*sin(33*f),37,38*cos(33*f)));
   else hook.position.lerpVectors(origin,target,min(1,(f-.24)*5));
   hook.rotation.y=f*19;art.span(origin,hook.position);
  }
 }
 function place(r,me){
  const {actor,mount,id}=r;
  const visible=!id||abs(r.d-me.d)<(env.mobile?760:1250);
  actor.visible=mount.visible=visible;
  if(!visible)return;
  const p=mount.position,yaw=route.point(r.d,r.side,p);
  const step=sin(r.d*.051+id),bob=abs(step)*min(2,r.speed/95);
  p.y=env.ground(p.x,p.z)+bob;
  const turn=yaw+(r.slip?PI*2*(1-r.slip/1.17):0);
  mount.rotation.set(0,turn-PI/2,0);r.yaw=yaw;
  actor.position.copy(p);actor.position.y+=id?4:pt;
  actor.rotation.set(0,turn,0);
  if(!id){
   body.position.y=rig.bodyBaseY+(31-pt)/hero.scale.y;body.rotation.set(.09+.07*step,0,0);
   rig.drape?.(.016,.95,r.d*.051,true);
  }
  if(!id||abs(r.d-me.d)<(env.mobile?184:340)||!(tick%3)){
   r.puppet.pose('ride',r.d*.051,r.hook>1?.85:0);
   env.animate(mount,r.speed>4,min(1.24,r.speed/240),false,clock*1000);
   mount.userData.fleece?.(id?camera.position.distanceToSquared(mount.position):0,env.mobile&&!!id,mount.userData.animalRig,!id);
  }
 }
 function frame(dt){
  if(mode==='closed'||mode==='pause'||mode==='offer'||mode==='result')return;
  phase+=dt;clock+=dt;tick++;
  if(mode==='fade'){
   ui.fade.style.opacity=min(1,phase*2);
   // Warm from the first invitation or fade frame, even on immediate Enter.
   const ready=warm();
   if(phase<.52||!ready)return;
   setup();
  }
  const me=riders[0];
  if(mode==='count'){
   ui.fade.style.opacity=max(0,1-phase*2.8);
   const n=max(0,Math.ceil(3.42-phase));
   if(n<=3&&n!==count){count=n;ui.go.textContent=n>0?n:words('출발!','Go!','צאו!');noise(n?'tick':'go')}
   if(phase>=3.42){mode='go';phase=0}
  }else if(mode==='go'){
   elapsed+=dt;lasso.timer=max(0,lasso.timer-dt);
   if(phase>.75&&ui.go.textContent)ui.go.textContent='';
   const input=env.input(axes);
   for(const r of riders)advance(r,dt,input);
   order.sort((a,b)=>riders[b].d-riders[a].d||(laps[a]||0)-(laps[b]||0));
  }
  for(const r of riders)place(r,me);
  const nearby=min(me.d,route.length-me.d)<(env.mobile?470:730);
  for(let i=0;i<crowd.length;i++){
   const p=crowd[i];p.actor.visible=nearby;
   if(nearby&&!(tick%2)){
    p.pose('cheer',clock*6+i);
    p.actor.position.y=p.floor+max(0,sin(clock*5+i))*6;
   }
  }
  if(clock>=tipEnd&&ui.tip.textContent)ui.tip.textContent='';
  updateProps(me);
  if(me.done||clock-lastHud>.095){lastHud=clock;ui.status(order.indexOf(0)+1,me.d/route.length,me.item)}
  // Keep a trailing camera while the sheep spins. Smooth direction at bends.
  const yaw=me.yaw;
  steer=tick===1||mode==='count'?yaw:steer+Math.atan2(sin(yaw-steer),cos(yaw-steer))*(1-Math.exp(-6*dt));
  const high=mode==='count'?1:max(0,1-phase*1.8);
  const range=184+high*26+(me.boost?32:0);
  aim.copy(hero.position);aim.y+=17;aim.x+=sin(steer)*43;aim.z+=cos(steer)*43;
  eye.copy(hero.position);eye.y+=82+high*36;eye.x-=range*sin(steer);eye.z-=range*cos(steer);
  eye.y=max(eye.y,env.ground(eye.x,eye.z)+39);
  if(mode==='count')camera.position.copy(eye);else camera.position.lerp(eye,1-Math.exp(-13*dt));
  camera.lookAt(aim);
  if(mode==='go'&&me.done){
   mode='result';env.clear();env.lock(false);noise('end');
   const rank=finish.sort((a,b)=>laps[a]-laps[b]).indexOf(0)+1;
   const {coins}=award(env.lakeStats,4,rank,100);
   env.pay(coins,0);
   document.body.classList.add('race-card');
   ui.show(order.map((id,i)=>(i+1)+' · '+names[id]+'  '+(laps[id]?laps[id].toFixed(2)+' s':'…')).join('\n')+
     '\n+'+coins+' '+words('셰켈','shekels','שקלים'),words('다시 달리기','Race again','שוב'),back);
   ui.card.querySelector('button').onclick=()=>{exit();env.restart()};
  }
 }
 w.race={lake:true,exit,cancel,frame,reset:()=>act('use'),cleanPose(){},clipCast(inView){
   for(const q of riders)if(q.id&&q.actor.visible&&!inView(q.actor))q.mount.visible=q.actor.visible=false;
   for(const p of crowd)if(p.actor.visible&&!inView(p.actor))p.actor.visible=false;
  },drawResult(){if(mode==='offer')warm()},
  get state(){return {mode,riders,order,finish,elapsed,trap,lasso,placements,course:route}},
  get behindCurtain(){return mode==='fade'&&phase>=.5},
  get active(){return riders.length>0},get running(){return mode==='go'},
  get stopped(){return mode!=='go'},get overlay(){return ['offer','pause','result'].includes(mode)},
  key(e){
   if(e.code==='Escape'){if(!e.repeat)cancel();return true}
   if(e.code==='Enter'){if(!e.repeat&&this.overlay)ui.card.querySelector('button').click();return true}
   if(e.code==='Space'){if(!e.repeat)act('use');return true}
   return !['KeyW','KeyS','KeyA','KeyD'].includes(e.code)||this.overlay;
  }};
 env.clear();document.body.classList.add('racing','lakeRace','race-card');panel();
}
