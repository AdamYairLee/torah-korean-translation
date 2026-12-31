import * as T from './three.module.js';
import {smokeMap,tr} from './warCamp.js?v=3.44.3';
import {towns} from './north.js?v=3.44.4';
import {ports} from './kinneret.js?v=3.44.4';
import {seed} from './limestone.js?v=3.4.0';
import {site as ruins} from './jericho.js?v=3.36.0-r1';
const beacons=[[485,3770],[5250,4230],[1525,-11002],[8404,-33102],[5260,4380]];
// Off-axis posts leave the centre of each gate and the livestock lot open.
// Heights include the entire spear. Gate lintels are 120, 114 and 84–85.
export function gatePosts(){
 const gates=[];
 const add=(site,x,z,height,yaw,tag,existing=false)=>gates.push({site,x,z,height,yaw,tag,existing});
 add(0,-170,3135,0,0,'south',true);
 add(0,1128,-22,0,Math.PI/2,'east',true);
 add(0,-1126,-27,78,-Math.PI/2,'west');
 add(0,136,-3100,78,Math.PI,'north');
 add(1,4770,2240,78,0,'desert');add(4,5140,4175,78,0,'pass');
 for(const site of towns){
  // Same seeded polygon as northView.townModel, including the oblique
  // northwest gate of Shechem. Walk along the wall then out past its pier.
  const rand=seed(392+site.id);
  const pts=Array.from({length:16},(_,j)=>{
   const a=(j-.5)*Math.PI/8,r=.954+.051*rand();
   return [site.x+site.rx*r*Math.cos(a),site.z+site.rz*r*Math.sin(a)]
  });
  for(const j of site.gates){
   const [x,z]=pts[j],[u,v]=pts[(j+1)%16],d=Math.hypot(u-x,v-z),tx=(u-x)/d,tz=(v-z)/d;
   add(2,(x+u)*.5+tz*65+tx*53,(z+v)*.5-tx*65+tz*53,site.id===1?70:74,Math.atan2(tz,-tx),site.name+j)
  }
 }
 const [t,g]=ports;
 for(const sign of [-1,1]){
  add(3,t.x+sign*64,t.z+sign*448,73,sign<0?Math.PI:0,t.name+'Z'+sign);
  add(3,t.x+sign*507,t.z-sign*62,73,sign*Math.PI/2,t.name+'X'+sign);
  add(3,g.x+sign*55,g.z+(sign===1?277:-282),62,sign===1?0:Math.PI,g.name+sign);
  // Jericho is a ruined circuit. Use the four existing breaches.
  add(1,ruins.x+sign*68,ruins.z+sign*(ruins.rz+40),67,sign<0?Math.PI:0,'ruinsZ'+sign);
  add(1,ruins.x+sign*(ruins.rx+43),ruins.z-sign*66,67,sign*Math.PI/2,'ruinsX'+sign);
 }
 return gates
}
const reason=[
 ['남문에 피란민이 갇혔습니다','Civilians are trapped at the south gate','פליטים לכודים בשער הדרומי'],
 ['수레 행렬이 포위됐습니다','The caravan is surrounded','השיירה מוקפת'],
 ['쉴로에서 원군을 요청합니다','Shiloh needs reinforcements','שילה זקוקה לתגבורת'],
 ['티베리야의 승선로가 위험합니다','The docks at Tiberias are under attack','הרציף בטבריה בסכנה'],
 ['협곡의 수레를 지켜 주세요','Defend the cart in the pass','הגן על העגלה במעבר']
];
export const preference=()=>{
 try{const x=localStorage.getItem('shepherd.ambush');return x==='0'?0:x==='30'?30:10}catch{return 10}
};
export function setupOption(change){
 const button=document.querySelector('#ambush');
 const label=()=>{const n=preference();button.textContent=n?tr('기습 전쟁 · '+n+'분마다 40%','Ambush · 40% every '+n+' min','מתקפה · 40% כל '+n+' דקות'):tr('전쟁 · 직접 참전만','War · Volunteer only','מלחמה · הצטרפות בלבד')};
 button.onclick=()=>{
  const n=preference()===10?0:preference()===0?30:10;
  try{localStorage.setItem('shepherd.ambush',String(n))}catch{}
  change(n);label()
 };
 new MutationObserver(label).observe(document.querySelector('#pause'),{attributes:true,attributeFilter:['class']});
 new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});label()
}
let sound;
export async function horn(audio,soft=false){
 const [ctx,out]=audio();if(!ctx||!out)return;
 try{
  sound??=fetch('assets/audio/front-horn.mp3').then(r=>r.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes));
  const b=await sound,node=ctx.createBufferSource(),gain=ctx.createGain();
  node.buffer=b;node.playbackRate.value=soft?1.1:.81;gain.gain.value=soft?.115:.31;
  node.connect(gain).connect(out);node.start();return performance.now()
 }catch{sound=null}
}
export function watch(scene,ground,guard,audio,mobile=false){
 const pole=new T.Group(),smoke=new T.Group(),map=smokeMap();
 const logs=new T.InstancedMesh(new T.CylinderGeometry(4,5,47,7),new T.MeshStandardMaterial({color:0x52311c}),8);
 const dummy=new T.Object3D();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;dummy.position.set(10*Math.sin(a),20,10*Math.cos(a));dummy.rotation.set(0,a,.57,'YXZ');dummy.updateMatrix();logs.setMatrixAt(i,dummy.matrix)
 }
 pole.add(logs,smoke);scene.add(pole);
 for(let j=0;j<13;j++)smoke.add(new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,color:j<4?0xff9b26:0x514941})));
 const sentry=new T.Group(),gates=gatePosts();
 sentry.name='Regional gate watches';scene.add(sentry);
 let request=0,last=-1,next=65,kind='',chosen=-1,model,busy=false,height,offset;
 const near=(p,spot,d)=>Math.hypot(p.x-spot[0],p.z-spot[1])<d;
 const range=(mobile?545:785)**2;
 function update(dt,p,id,eligible){
  kind='';chosen=id;pole.visible=sentry.visible=false;
  if(id!==last){request=0;last=id}
  let best=108*108;
  for(const gate of gates){
   const dx=p.x-gate.x,dz=p.z-gate.z,d=dx*dx+dz*dz;
   if(d>range){if(gate.actor)gate.actor.visible=false;continue}
   if(!gate.existing){
    if(!model){
     if(!busy){busy=true;guard().then(m=>{
      const box=new T.Box3().setFromObject(m);height=box.max.y-box.min.y;
      offset=box.getCenter(new T.Vector3()).negate();offset.y=-box.min.y;model=m
     }).catch(()=>{busy=false})}
     continue
    }
    if(!gate.actor){
     const group=new T.Group(),figure=model.clone(true);
     figure.position.add(offset);group.add(figure);group.scale.setScalar(gate.height/height);
     group.name='Gate watch '+gate.tag;group.position.set(gate.x,ground(gate.x,gate.z),gate.z);
     group.rotation.y=gate.yaw;sentry.add(group);gate.actor=group
    }
    const actor=gate.actor;actor.visible=sentry.visible=true;
    const aim=d<185*185?Math.atan2(dx,dz):gate.yaw;
    actor.rotation.y+=Math.atan2(Math.sin(aim-actor.rotation.y),Math.cos(aim-actor.rotation.y))*Math.min(1,dt*9)
   }
   if(eligible&&d<best&&Math.abs(p.y-ground(gate.x,gate.z))<80){
    best=d;kind='guard';chosen=gate.site
   }
  }
  if(id<0)return;
  const fire=beacons[id];
  if(near(p,fire,2450)){
   pole.visible=true;pole.position.set(fire[0],ground(...fire),fire[1]);const t=performance.now()*.001;
   smoke.children.forEach((m,j)=>{
    const f=j<4?(j*.25+t*1.46)%1:((j-4)/9+t*.15)%1;
    m.position.set(j<4?5*Math.sin(j*6+t*3):65*f+18*Math.sin(f*7+t),24+f*(j<4?42:455),f*9);
    m.scale.setScalar(j<4?45-20*f:69+142*f);m.material.opacity=(j<4?1:.57)*(1-f*f)
   });
  }
  if(!eligible)return;
  next-=dt;request=Math.max(0,request-dt);
  if(next<=0){horn(audio,true);next=300;request=26}
  if(kind)return;
  if(near(p,fire,115))kind='fire';
  else if(request>0)kind='call'
 }
 return {update,pole,sentry,get choice(){return chosen},get onDuty(){return kind==='guard'},reset(){request=0;next=300;kind=''},get prompt(){
  if(!kind)return '';
  const prefix=kind==='call'?tr('원군 요청','Call for aid','קריאה לעזרה'):kind==='guard'?tr('경비병','Guard','שומר'):tr('봉화','Beacon','משואה');
  return prefix+' · '+tr(...reason[chosen])+' · '+tr('참전','Join','הצטרפות')
 }}
}

