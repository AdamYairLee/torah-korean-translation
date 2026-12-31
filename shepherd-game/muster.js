import * as T from './three.module.js';
import {smokeMap,tr} from './warCamp.js?v=3.44.3';
import {fronts} from './fronts.js?v=3.46.1';
const posts=[
 [[-170,3135],[485,3770]],[[4770,2240],[5250,4230]],
 [[1525,-11540],[1525,-11002]],[[7850,-32797],[8404,-33102]],[[5140,4175],[5260,4380]]
];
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
export function watch(scene,ground,guard,audio){
 const pole=new T.Group(),smoke=new T.Group(),map=smokeMap();
 const logs=new T.InstancedMesh(new T.CylinderGeometry(4,5,47,7),new T.MeshStandardMaterial({color:0x52311c}),8);
 const dummy=new T.Object3D();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;dummy.position.set(10*Math.sin(a),20,10*Math.cos(a));dummy.rotation.set(0,a,.57,'YXZ');dummy.updateMatrix();logs.setMatrixAt(i,dummy.matrix)
 }
 pole.add(logs,smoke);scene.add(pole);
 for(let j=0;j<13;j++)smoke.add(new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,color:j<4?0xff9b26:0x514941})));
 let sentry,request=0,last=-1,next=65,kind='',busy=false;
 const near=(p,spot,d)=>Math.hypot(p.x-spot[0],p.z-spot[1])<d;
 function update(dt,p,id,eligible){
  kind='';pole.visible=false;if(sentry)sentry.visible=false;
  if(id!==last){request=0;last=id}
  if(id<0)return;
  const [post,fire]=posts[id];
  if(near(p,fire,2450)){
   pole.visible=true;pole.position.set(fire[0],ground(...fire),fire[1]);const t=performance.now()*.001;
   smoke.children.forEach((m,j)=>{
    const f=j<4?(j*.25+t*1.46)%1:((j-4)/9+t*.15)%1;
    m.position.set(j<4?5*Math.sin(j*6+t*3):65*f+18*Math.sin(f*7+t),24+f*(j<4?42:455),f*9);
    m.scale.setScalar(j<4?45-20*f:69+142*f);m.material.opacity=(j<4?1:.57)*(1-f*f)
   });
  }
  if(id&&near(p,post,1050)){
   if(!sentry&&!busy){
    busy=true;guard().then(g=>{
     const actor=g.clone(true);sentry=new T.Group();sentry.add(actor);scene.add(sentry);
     const box=new T.Box3().setFromObject(actor),size=78/(box.max.y-box.min.y);
     actor.position.y-=box.min.y; sentry.scale.setScalar(size);sentry.visible=false
    }).catch(()=>{busy=false})
   }
   if(sentry){sentry.visible=true;sentry.position.set(post[0],ground(...post),post[1]);sentry.rotation.y=Math.atan2(p.x-post[0],p.z-post[1])}
  }
  if(!eligible)return;
  next-=dt;request=Math.max(0,request-dt);
  if(next<=0){horn(audio,true);next=300;request=26}
  if(near(p,fire,115))kind='fire';
  else if(near(p,post,108))kind='guard';
  else if(request>0)kind='call'
 }
 return {update,pole,get sentry(){return sentry},reset(){request=0;next=300;kind=''},get prompt(){
  if(!kind)return '';
  const prefix=kind==='call'?tr('원군 요청','Call for aid','קריאה לעזרה'):kind==='guard'?tr('경비병','Guard','שומר'):tr('봉화','Beacon','משואה');
  return prefix+' · '+tr(...reason[last])+' · '+tr('참전','Join','הצטרפות')
 }}
}

