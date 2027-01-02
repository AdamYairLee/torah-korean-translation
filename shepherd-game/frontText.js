import {cartBars} from './cartBars.js?v=3.50.6';
import {battleMap,fitScale} from './battleMap.js?v=3.50.6';
import {tr} from './warCamp.js?v=3.44.3';
import {hud} from './warHud.js?v=3.48.3';
import {Vector3} from './three.module.js';
const css=`
#warHUD.campaign button.full{position:absolute;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);border:0;border-radius:0 0 8px 8px;padding:4px 13px 3px;background:#140e09ad;color:#ffefc4;font:700 clamp(11px,1.08vw,17px)/1.25 system-ui;white-space:nowrap;z-index:4}
#warHUD .objectives{position:absolute;right:1.8%;top:4%;width:min(17%,244px);box-sizing:border-box;background:linear-gradient(108deg,#26160ede,#150d08bc);border-top:2px solid #f2cf88;box-shadow:0 4px 12px #1d11052e;border-radius:0 0 6px 6px;padding:7px 11px 10px;font-size:clamp(11px,1vw,17px);font-variant-numeric:tabular-nums}
#warHUD .objectives header{margin:0 0 5px;display:flex;align-items:center;gap:6px;color:#ffdda0;font-size:1.04em;letter-spacing:.02em}
#warHUD .objectives header:before{content:"";width:10px;height:12px;background:linear-gradient(90deg,#fff0bd 50%,#d6a65b 50%);clip-path:polygon(0 12%,50% 0,100% 12%,92% 68%,50% 100%,8% 68%)}
#warHUD .objective{line-height:1.25;color:#fff4df;--health:#61e6bc}
#warHUD .objective+.objective{margin-top:6px}
#warHUD .objective div{display:flex;justify-content:space-between;gap:3px;white-space:nowrap}
#warHUD .objective .value{color:var(--health);direction:ltr}
#warHUD .objective.warn{--health:#ffc35b}
#warHUD .objective.critical{--health:#ff7156}
#warHUD .objective.hit{color:#ffbc9b}
#warHUD .track{display:block;margin-top:2px;height:clamp(4px,.66vh,8px);border:1px solid #b0967299;background:#210e08;border-radius:2px;overflow:hidden}
#warHUD .track span{display:block;height:100%;background:linear-gradient(#ffffff34,#0003),var(--health);transform-origin:left;transition:transform .13s ease-out}
#warHUD .worldLife{position:absolute;top:0;left:0;transform-origin:left top;pointer-events:none;--health:#66edca;padding:2px 3px 3px;background:#130e0bd9;border-radius:4px;width:58px;box-sizing:border-box;z-index:1}
#warHUD .worldLife .track{height:4px;margin:0}
#warHUD .worldLife span.index{position:absolute;bottom:-3px;right:100%;padding:1px 4px;border-radius:4px 0 0 4px;background:#130e0bd9;font-size:11px;color:#fff1c8}
#warHUD .worldLife.warn{--health:#ffc35b}
#warHUD .worldLife.critical{--health:#ff7156}
#warHUD .worldLife.hit{box-shadow:0 0 0 1px #ff6234,0 0 10px #ff9239}
#warHUD .down small{font:700 clamp(16px,2vw,30px)/1.4 system-ui;color:#ffe9b0;font-style:normal}
#warHUD .lostReason{font-size:1.25em;margin-bottom:12px;color:#ffe1a1}
#warHUD .choices{z-index:5}
@media(pointer:coarse),(max-height:550px){
 #warHUD .objectives{right:1.8%;top:max(16%,64px);width:19%;padding:5px 8px 7px;font-size:clamp(10px,1.2vw,14px)}
 #warHUD .objective+.objective{margin-top:3px}
 #warHUD .objectives header{margin-bottom:3px}
}
@media(max-height:400px){
 #warHUD .objectives{top:19%;font-size:10px}
 #warHUD .objectives header{display:none}
 #warHUD .track{height:3px;margin-top:1px}
}
#warHUD .job small.threat{color:#fff0ac;background:#621b0aca;padding:3px 8px;display:inline-block;border-left:3px solid #ffac57}
#warHUD.campaign .panel~.panel{display:none}
#warHUD.campaign .line{border:none;background:none;white-space:normal;width:86%;font-size:.91em;text-wrap:balance;word-break:keep-all;pointer-events:none}
#warHUD.campaign .tag.ready{box-shadow:none}
#warHUD .job,#warHUD .alarm,#warHUD .prompt,#warHUD .chief,#warHUD .down{position:absolute;text-align:center;font-weight:950;line-height:1.27}
#warHUD .job{left:29%;top:max(26px,5%);width:53%;font-size:clamp(16px,1.8vw,37px);text-shadow:0 2px 4px #160900,0 0 10px #170800}
#warHUD .job small{display:block;color:#ffde97;font-size:.76em;margin-top:5px}
#warHUD .prompt{bottom:14%;left:25%;width:50%;font-size:clamp(16px,2.1vw,34px);color:#c0ffff;text-shadow:0 2px 4px #011720,0 0 8px #062446}
#warHUD .chief{color:#ffe291;font-size:clamp(15px,1.7vw,32px);top:-7px;left:50%;transform:translate(-50%,-100%);text-shadow:0 2px 4px black,0 0 6px #160a00;white-space:nowrap}
#warHUD .alarm{transform:scale(.78);inset:0;display:grid;place-content:center;background:none}
#warHUD .alarm svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 7px 5px #1b0a0366)}
#warHUD .alarm strong{position:relative;transform:skew(-10deg) rotate(-6deg);font-size:min(10.2vw,19vh);letter-spacing:-.07em;color:#ffe499;paint-order:stroke fill;-webkit-text-stroke:.109em #2e0c08;text-shadow:.02em .08em #ae2d12,.04em .13em #270c06;white-space:nowrap}
#warHUD .alarm span{position:relative;color:#fff;margin-top:6vh;font-size:min(3.1vw,6vh);paint-order:stroke fill;-webkit-text-stroke:.17em #310f08}
#warHUD .down{inset:0;display:grid;place-content:center;font-size:min(12vw,21vh);color:#fc453a;text-shadow:0 5px #640b09,0 10px 8px #270500;background:radial-gradient(#53080037,#110000db);font-style:italic}
body.warLost #rendererHost{filter:grayscale(100%) brightness(.68)}
#warHUD button,#warHUD .pad{color:#fff;pointer-events:auto;touch-action:none;font:inherit;border:1px solid #fff6caaf;cursor:pointer;background:#20180fb5;border-radius:10px;padding:.72em 1.1em}
@media(pointer:fine){#warHUD.campaign .pause{display:none}}
#warHUD .pause{position:absolute;right:3%;top:4%;font-size:1.13em}
#warHUD .choices{position:absolute;inset:0;background:#080502ab;display:flex;flex-direction:column;gap:9px;align-items:center;justify-content:center;pointer-events:auto}
#warHUD .choices button{min-width:230px}
#warHUD .choices button:hover{background:#745128}
#warHUD .touch button,#warHUD .pad{position:absolute;bottom:8%;width:min(19vh,12vw);height:min(19vh,12vw);border-radius:50%;padding:0;display:grid;place-items:center;line-height:1.2}
#warHUD .touch .hit{right:4%}#warHUD .touch .jump{right:4%;bottom:30%;font-size:.87em}
#warHUD .touch .special{right:17%;color:#ccffff;box-shadow:0 0 17px #48e2ff;font-size:.89em}
#warHUD .pad{left:5%;width:min(30vh,19vw);height:min(30vh,19vw);background:#34240555}
#warHUD .pad:after{content:'';height:45%;width:45%;border-radius:50%;background:#fffbdb96;transform:translate(var(--x,0),var(--y,0))}
#warHUD .touch .special span{display:block}
#warHUD .choices small{color:#ffdf9d}
@media(max-height:550px){#warHUD.campaign .panel{padding:6px 10px;font-size:.85em}#warHUD.campaign .panel i{height:6px;margin-top:2px}#warHUD.campaign .prompt{width:40%;left:29%;bottom:8%;text-wrap:balance;word-break:keep-all;font-size:clamp(13px,1.8vw,18px)}}
`;
const reports={
 advance:['적 주력 진격 · 아군 방패대 전진','Main assault · Shields moving forward','מתקפה חזיתית · המגינים מתקדמים'],
 raid:['보급로 습격 · 호위대가 차단합니다','Raid on the supply line · Escorts intercepting','פשיטה על נתיב האספקה · המלווים חוסמים'],
 flank:['양쪽 우회 공격 · 측면을 지키세요','Flanking attack · Cover the wings','איגוף משני הצדדים · הגנו על האגפים'],
 guard:['보호 대상에 적 접근 · 호위대를 지원하세요','Enemy closing in · Help the escorts','האויב מתקרב · עזרו למלווים'],
 breach:['방어선 돌파 위기 · 즉시 지원하세요','Defenses failing · Reinforce now','סכנת פריצה · שלחו תגבורת מיד'],
 pursuit:['적 추격대가 다비드를 노립니다','Enemy hunters are closing on David','האויב רודף אחרי דוד'],
 sweep:['수장이 창을 크게 휘두릅니다 · 뒤로 피하세요','Commander sweeping · Step back','המפקד מניף את החנית במעגל רחב · התרחקו'],
 charge:['수장 돌격 · 옆으로 피하세요','Commander charging · Dodge sideways','המפקד מסתער · התחמקו הצדה'],
 rally:['아군 재집결 · 퇴로를 확보하세요','Allies regrouping · Cover the retreat','הכוחות מתארגנים · אבטחו את הנסיגה'],
 counter:['적 호위대 반격 · 수장을 막으세요','Guard counterattack · Stop the commander','מתקפת נגד · עצרו את המפקד'],
 shift:['전선 이동 · 다음 목표를 지키세요','Front shifting · Cover the next objective','החזית זזה · הגנו על היעד הבא']
};
const tasks=[
 [['남문으로 피란민을 호위하세요','Escort evacuees to the south gate','לווה את הפליטים לשער הדרומי'],['보급 수레를 지키고 적 기수를 막으세요','Protect the supply cart and stop the flag bearer','הגן על עגלת האספקה ועצור את נושא הדגל משמאל'],['동문과 남문 사이의 퇴로를 지키세요','Hold the route between the gates','הגן על הדרך בין השערים'],['수장을 막고 남문을 닫으세요','Defeat the commander and seal the gate','הבס את המפקד וסגור את השער']],
 [['수레를 습격한 매복대를 몰아내세요','Break the ambush','הדוף את המארב'],['계곡의 왼쪽 길이나 오른쪽 우회로를 여세요','Clear the left pass or the right detour','פתח את המעבר משמאל או את המעקף מימין'],['엔 게디 방면 수레 세 대를 호위하세요','Escort all three carts toward Ein Gedi','לווה את שלוש העגלות לעין גדי'],['길목의 수장을 저지하세요','Stop the commander at the pass','עצור את המפקד במעבר']],
 [['쉴로 성문 앞의 방패대를 돌파하세요','Break the shield wall at Shiloh','פרוץ את חומת המגינים בשילה'],['두 전령을 모두 지키세요','Protect both messengers','הגן על שני השליחים'],['적의 기수 부대를 저지하세요','Stop the standard-bearer','עצור את נושא הדגל'],['아군의 퇴로를 여세요','Clear the retreat','פתח דרך נסיגה']],
 [['티베리야의 승선로를 지키세요','Hold the boarding lanes at Tiberias','הגן על הרציף בטבריה'],['항구 남쪽 방어선을 지키세요','Hold the southern barricade','הגן על המחסום הדרומי'],['북쪽 부두의 우회군을 막으세요','Block the flanking force on the north quay','עצור את האיגוף ברציף הצפוני'],['마지막 배가 떠날 때까지 항구를 지키세요','Hold the port until the last boat leaves','הגן על הנמל עד שהסירה האחרונה תפליג']],
 [['수레를 지키세요','Protect the cart','הגן על העגלה'],['협곡의 방패대를 돌파하세요','Break the pass defenses','פרוץ את קו המגינים במעבר'],['수장을 막고 수레를 통과시키세요','Beat the commander and escort the cart','הבס את המפקד והעבר את העגלה']]
];
function burst(){
 let paths='';
 for(let j=0;j<80;j++)paths+='<path fill="'+['#c53611','#ffc347','#360c05','#fae3bf'][j%4]+'" d="M325 -10L'+(540+Math.sin(j*23)*230)+' 0L325 11Z" transform="rotate('+j*4.5+')"/>';
 for(let m=0;m<3;m++){
  let d='';for(let j=0;j<96;j++){
   const u=Math.PI*j/48,r=515-33*m+(j%2?44:0)+26*Math.cos(j*13);
   d+=r*Math.cos(u)+','+r*Math.sin(u)+' '
  }
  paths+='<polygon points="'+d+'" fill="'+['#2b0a04','#d14310','#450d06'][m]+'"/>'
 }
 return '<svg viewBox="0 0 1536 864"><g transform="translate(768 391) rotate(-6) scale(1 .34)">'+paths+'</g>'+[1,-1].map(k=>'<path transform="translate(768 395) scale('+k+' 1)" d="M393 -75L660 -219L569 -94L741 -155L463 -4L537 -104Z" stroke="#61220a" stroke-width="6" fill="#ffdf67"/>').join('')+'</svg>'
}
export function display(sim,mobile,chime){
 let hudTime=0;
 const {game,s,config}=sim,ui=hud(game.foes.length+s.guards.length,true),el=ui.el;
 el.classList.add('campaign');el.classList.toggle('touchWar',mobile);el.style.touchAction='none';
 el.insertAdjacentHTML('beforeend','<style>'+css+'</style><div class="alarm" hidden>'+burst()+'<strong dir="auto"></strong><span dir="auto"></span></div><div class="job" dir="auto" hidden><div></div><small></small></div><div class="prompt" dir="auto"></div><div class="down" hidden dir="auto"></div><button class="pause" hidden>II</button><div class="touch" hidden><div class="pad"></div><button class="special" hidden></button><button class="hit"></button></div><div class="choices" hidden></div>');
 const get=k=>el.querySelector('.'+k),tags=el.querySelectorAll('.tag'),alarm=get('alarm'),job=get('job'),panel=get('choices'),touch=get('touch'),special=get('special'),prompt=get('prompt');
 const chief=document.createElement('div');chief.className='chief';chief.textContent=tr('수장 아라드','Commander Arad','המפקד ערד');el.append(chief);chief.hidden=true;
 const full=document.createElement('button');full.className='full';full.dir='auto';
 full.textContent=tr('F11키 - 전체 화면 켜기 / 끄기','F11 - Toggle fullscreen','מקש F11 להפעלה או לכיבוי של מסך מלא');
 el.append(full);
 const point=new Vector3();
 const rescue=document.createElement('div');el.append(rescue);
 rescue.style.cssText='position:absolute;transform:translate(-50%,-100%);width:24px;height:27px;background:linear-gradient(75deg,#184b9a,#41c5ff);clip-path:polygon(0 13%,50% 0,100% 13%,94% 68%,50% 100%,6% 68%);border-top:3px solid white';
 rescue.hidden=true;rescue.textContent='✦';rescue.style.textAlign='center';
 const set=(el,v)=>{if(el.textContent!==v)el.textContent=v};
 const labels={cart:['수레','Cart','עגלה'],family:['피란민','Evacuee','פליט'],runner:['전령','Messenger','שליח'],pier:['승선로','Pier','רציף'],gate:['방어선','Defense','קו הגנה'],beacon:['봉화대','Beacon','משואה']};
 function caption(g){
  if(g.kind==='family'&&g.id===4)return tr('코헨','Kohen','כהן');
  const label=tr(...labels[g.kind]);
  return s.goals.some(other=>other!==g&&other.kind===g.kind)?label+' '+(g.id+1):label
 }
 // Local fields have moving protection targets, not fixed capture sites.
 const nav=battleMap(el,tr,true),buckets=new Map(),pool=[],center={x:0,z:0};
 const protect=tr('호위','Protect','הגנה'),stop=tr('저지','Intercept','בלימה'),under=tr('피격 중 · 방어','Under attack · Defend','תחת מתקפה · הגנה');
 const commander=tr('적 수장','Enemy chief','מפקד האויב'),standard=tr('적 기수','Flag bearer','נושא הדגל');
 let chosen=null,chosenStage=-1,lockUntil=0,lastWarning='',lastStruck=null;
 function flashAreas(boss,threat){
  const warning=s.reportTime>0?s.report:'';
  if(chosenStage!==s.stage){nav.clearAlerts();lastWarning='';lastStruck=null}
  if(threat&&threat!==lastStruck)nav.alert(threat,s.elapsed);
  lastStruck=threat;
  if(warning===lastWarning)return;
  lastWarning=warning;
  if(['sweep','counter','charge'].includes(warning))nav.alert(boss,s.elapsed);
  if(['guard','breach','raid','shift','rally'].includes(warning)){
   let worst=null,top=-1;
   for(const p of s.goals)if(p.hp&&!p.boarded){
    const score=(p.panic>0?1000:0)+(p.incoming||0);
    if(score>top){top=score;worst=p}
   }
   nav.alert(threat||worst,s.elapsed)
  }
  if(warning==='flank'||warning==='advance'){
   for(const side of warning==='flank'?['left','right']:['line']){
    let front=null,best=Infinity;
    for(const q of game.foes)if(q.hp&&q.role===side){
     const d=(q.x-game.h.x)**2+(q.z-game.h.z)**2;
     if(d<best){front=q;best=d}
    }
    if(front)nav.alert({x:front.x,z:front.z},s.elapsed)
   }
  }
 }
 function radar(yaw,expanded){
  const {h,foes}=game,hot=s.danger>0,threat=hot&&s.goals[s.struck];
  if(!nav.ready(s.elapsed,yaw,expanded,threat,s.stage))return;
  let target=null,boss=null,flag=null,score=Infinity,used=0;
  let x0=h.x,x1=h.x,z0=h.z,z1=h.z;
  const bounds=p=>{
   x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)
  };
  // Reuse cluster storage. Several hundred troops reduce to a few dozen
  // nearby contacts, with enemies and guards in separate buckets.
  buckets.clear();
  function group(list,friend){
   for(const a of list){
    if(!a.hp||a.gone)continue;
    if(expanded)bounds(a);
    if(a.boss){boss=a;continue}
    if(a.flag&&(!flag||(a.x-h.x)**2+(a.z-h.z)**2<(flag.x-h.x)**2+(flag.z-h.z)**2))flag=a;
    const cell=Math.floor(a.x/146)+Math.floor(a.z/146)*8192+(friend?1e9:0);
    let g=buckets.get(cell);
    if(!g){
     g=pool[used]??={};used++;g.x=g.z=g.n=0;g.friend=friend;buckets.set(cell,g)
    }
    g.x+=a.x;g.z+=a.z;g.n++
   }
  }
  group(s.guards,true);group(foes,false);
  flashAreas(boss,threat);
  for(const p of s.goals)if(p.hp&&!p.boarded){
   if(expanded)bounds(p);
   const k=p.hp*10+Math.hypot(h.x-p.x,h.z-p.z)-(p===chosen?90:0);
   if(k<score){target=p;score=k}
  }
  if(threat?.hp&&!threat.boarded){target=threat;lockUntil=s.elapsed+3}
  else if(chosenStage===s.stage&&s.elapsed<lockUntil&&chosen?.hp&&!chosen.boarded&&s.goals.includes(chosen))target=chosen;
  else if(boss&&(s.stage===config.waves.length-1||s.reportTime>0&&['charge','sweep','counter'].includes(s.report)))target=boss;
  else if(flag&&(s.site===0&&s.stage===1||s.site===2&&s.stage===2))target=flag;
  chosen=target;chosenStage=s.stage;
  center.x=(x0+x1)/2;center.z=(z0+z1)/2;
  const scale=expanded?fitScale(nav.width-92,nav.height-80,Math.max(850,x1-x0),Math.max(850,z1-z0),yaw):.096;
  nav.begin(h,expanded?center:h,scale);
  for(let i=0;i<used;i++){
   const g=pool[i];g.x/=g.n;g.z/=g.n;nav.dot(g,g.friend,g.n)
  }
  nav.protect(s.goals,target);
  if(boss)nav.mark(boss,'♛','#ffac96',expanded?26:18);
  if(flag===target&&flag)nav.mark(flag,'⚑','#ffac96');
  const task=target&&{point:target,title:target===boss?commander:target===flag?standard:caption(target),
   action:hot?under:target===boss||target===flag?stop:protect,hot};
  if(expanded){
   if(task)nav.tag(target,task.title,'#ffda70',true);
   nav.tag(h,tr('다비드','David','דוד'),'#91ffff',true);
   for(const p of s.goals)if(p.hp&&!p.boarded&&p!==target)nav.tag(p,caption(p),'#acffdd')
  }
  nav.finish(h,task,40,s.site===0?Math.PI/2:0)
 }
 const drawCarts=cartBars(el);
 const board=document.createElement('aside');
 board.className='objectives';board.hidden=true;
 const title=document.createElement('header');title.dir='auto';title.textContent=tr('보호 대상','Protect','להגנה');board.append(title);
 el.append(board);
 const health=Array.from({length:6},()=>{
  const row=document.createElement('div'),pin=document.createElement('div');
  row.className='objective';row.hidden=pin.hidden=true;
  row.innerHTML='<div><span dir="auto"></span><span class="value"></span></div><span class="track"><span></span></span>';
  pin.className='worldLife';
  pin.innerHTML='<span class="index"></span><span class="track"><span></span></span>';
  board.append(row);el.append(pin);
  return {row,pin,name:row.firstChild.firstChild,read:row.firstChild.lastChild,
    meter:row.lastChild.firstChild,bar:pin.lastChild.firstChild}
 });
 function drawHealth(cam,land){
  drawCarts(cam,s.goals,land.floor);
  const empty=!s.goals.some(g=>g.kind!=='cart'&&!g.boarded);
  if(board.hidden!==empty)board.hidden=empty;
  const w=innerWidth,h=innerHeight;
  for(let j=0;j<health.length;j++){
   const item=health[j],{row,pin}=item,g=s.goals[j];
   if(!g||g.kind==='cart'||g.boarded){if(!row.hidden)row.hidden=true;if(!pin.hidden)pin.hidden=true;continue}
   if(row.hidden)row.hidden=false;
   const hp=Math.ceil(g.hp),struck=g.hit>0;
   if(item.goal!==g){
    item.goal=g;item.title=caption(g);
    set(item.name,item.title);set(pin.firstChild,String(g.id+1));
    pin.firstChild.hidden=!s.goals.some(o=>o.kind===g.kind&&o!==g);
   }
   if(hp!==item.hp||struck!==item.struck){
    item.hp=hp;item.struck=struck;
    const state=(hp<=25?' critical':hp<=50?' warn':'')+(struck?' hit':'');
    row.className='objective'+state;pin.className='worldLife'+state;
    set(item.read,hp+'%');
    item.meter.style.transform=item.bar.style.transform='scaleX('+hp*.01+')'
   }
   if((g.kind==='family'||g.kind==='runner')&&hp===100){if(!pin.hidden)pin.hidden=true;continue}
   const y=land.floor(g.x,g.z)+(g.kind==='beacon'?118:90);
   point.set(g.x,y,g.z).project(cam);
   const x=Math.round((1+point.x)*w*.5),top=Math.round((1-point.y)*h*.5);
   const show=point.z<1&&point.z> -1&&x>58&&x<w-37&&top>Math.max(82,h*.16)&&top<h*.91&&!(x>w*.78&&top<h*.48);
   if(pin.hidden===show)pin.hidden=!show;
   if(show&&(x!==item.x||top!==item.top)){
    item.x=x;item.top=top;
    pin.style.transform='translate3d('+(x-28)+'px,'+top+'px,0)';
   }
  }
 }
 function lostReason(){
  const g=s.goals[s.lostSlot];
  if(!g||g.hp>0)return '';
  return caption(g)+' 0% · '+tr('보호 실패','Protection failed','ההגנה נכשלה')
 }
 const line=get('line');
 const attack=tr('공격','Attack','תקיפה'),skill=tr('필살기','Special','מיוחדת');
 const jump=document.createElement('button');jump.className='jump';jump.textContent=tr('점프','Jump','קפיצה');touch.append(jump);
 if(!mobile)line.textContent+=tr('　 Space · 달리기　Shift · 점프　Tab · 지도','　 Space · Run　Shift · Jump　Tab · Map','　 Space · ריצה　Shift · קפיצה　Tab · מפה');
 get('hit').textContent=attack;special.textContent=skill+' ↑';
 if(mobile)line.style.display='none';
 alarm.querySelector('strong').textContent=tr('적군이다!!','Enemies!!','אויבים!!');
 alarm.querySelector('span').textContent=tr(...({ash:['아슈르군이 쳐들어왔다!','The Assyrian army is attacking!','צבא אשור תוקף!'],bab:['바빌론군이 쳐들어왔다!','The Babylonian army is attacking!','צבא בבל תוקף!'],pel:['플레슈팀군이 쳐들어왔다!','The Philistine army is attacking!','צבא פלשתים תוקף!']})[config.team]);
 let announced=false,clock=0;
 function buttons(items){
  panel.replaceChildren();panel.hidden=!items;
  if(items)nav.holder.hidden=true;
  if(!items)return;
  const heading=document.createElement('strong');heading.textContent=tr('메뉴','Menu','תפריט');panel.append(heading);
  const reason=s.failed&&lostReason();
  if(reason){const p=document.createElement('div');p.className='lostReason';p.dir='auto';p.textContent=reason;panel.append(p)}
  for(const [title,fn] of items){
   const b=document.createElement('button');b.textContent=title;b.onclick=fn;panel.append(b)
  }
  const link=document.createElement('a');link.href='./assets/audio/front-credits.txt';link.target='_blank';link.rel='noopener';link.style.color='#fae6ba';link.textContent=tr('음원 출처','Audio credits','קרדיטים לשמע');panel.append(link);
  const small=document.createElement('small');small.dir='auto';panel.append(small)
 }
 function hide(){
  drawCarts(null);
  for(const {pin} of health)pin.hidden=true;
  for(const o of [nav.holder,board,job,touch,chief,rescue,get('pause'),prompt])o.hidden=true;
  ui.call()
 }
 return {ui,get,buttons,hide,alarm,show(text){if(panel.lastChild)panel.lastChild.textContent=text},
 lost(change){
  hide();document.body.classList.add('warLost');get('down').hidden=false;get('down').textContent=tr('패배','Defeat','תבוסה');
  const reason=[lostReason(),change?tr('존중 ','Respect ','כבוד ‎')+change:''].filter(Boolean).join(' · ');if(reason){const note=document.createElement('small');note.dir='auto';note.textContent=reason;get('down').append(note)}
 },
 reset(){document.body.classList.remove('warLost');get('down').hidden=true;buttons(null);announced=false;clock=0},
 draw(cam,dt,land,present=true,yaw=game.h.yaw,expanded=false){
  radar(yaw,expanded);
  hudTime+=dt;
  if(present){
   drawHealth(cam,land);
   ui.draw(game,cam,hudTime,sim.actorList);hudTime=0
  }
  if(job.hidden)job.hidden=get('pause').hidden=prompt.hidden=false;
  if(touch.hidden===mobile)touch.hidden=!mobile;
  if(special.hidden!==(game.h.meter<100))special.hidden=game.h.meter<100;
  const p=s.stage;
  set(job.firstChild,tr(...tasks[s.site][p]));
  const convoy=s.goals.some(g=>g.kind==='cart');
  const status=s.site===2?tr('봉화','Beacons','משואות'):s.site===3?tr('출항','Departures','הפלגות'):tr('방어','Defense','הגנה');
  const progress=s.site===2?Math.min(2,Math.floor(p+s.phase+.27))+'/2':
   s.site===3?(p===3&&s.phase>=.99?3:p>0||s.phase>=.98?2:s.phase>=.9?1:0)+'/3':Math.ceil(s.point)+'%';
  const alive=config.waves.reduce((a,b)=>a+b,0)-s.direct-s.friendly-s.retreat;
  const threat=s.danger>0;
  const target=s.goals[s.struck];
  const state=threat&&target?caption(target)+' '+tr('피격','under attack','תחת מתקפה')+(convoy?'':' '+s.condition+'%'):convoy?'':status+' '+progress;
  job.lastChild.classList.toggle('threat',threat);
  set(job.lastChild,(state?state+'  ·  ':'')+tr('아군','Allies','שלנו')+' '+(s.reserve+sim.stageAlly())+'  ·  '+tr('적군','Enemy','אויב')+' '+alive);
  const full=game.h.meter>=100;
  if(full&&!announced){clock=3.6;announced=true;chime?.()}
  if(!full){announced=false;clock=0}clock=Math.max(0,clock-dt);
  const order=s.reportTime>0&&reports[s.report];
  const n=s.troops;
  const lines=n?tr('주력 '+n.line+'  ·  습격 '+n.raid+'  ·  우회 '+n.flank+'  ·  추격 '+n.pursue,
   'Front '+n.line+'  ·  Raiders '+n.raid+'  ·  Flanks '+n.flank+'  ·  Pursuit '+n.pursue,
   'חזית '+n.line+'  ·  פשיטה '+n.raid+'  ·  איגוף '+n.flank+'  ·  מרדף '+n.pursue):'';
  const shade=order?s.severity:0;
  if(prompt._rank!==shade){prompt._rank=shade;prompt.style.color=['','#c8efff','#ffe1a3','#ffb093'][shade]}
  set(prompt,order?tr(...order):clock?tr('필살기 게이지가 다 찼습니다. 지금 필살기를 사용하세요!','Your special gauge is full. Use your special attack now!','מד המתקפה המיוחדת מלא. השתמש עכשיו במתקפה המיוחדת!'):s.heal?'+'+s.gain+' '+tr('체력','HP','חיים'):s.volley?tr('돌격을 피하세요!','Dodge the charge!','התחמק מההסתערות!'):s.banner?tr('호위병이 접근합니다','Reinforcements approaching','תגבורת מתקרבת'):s.notice?tr('아군이 길을 확보했습니다','The route is clear','הדרך פנויה'):lines);
  if(!present)return;
  if(!chief.hidden)chief.hidden=true;
  if(!rescue.hidden)rescue.hidden=true;
  if(p===2&&!s.relief){
   const ally=s.guards.find(a=>a.hp>0&&a.hp<a.max*.65);
   if(ally){
    point.set(ally.x,(ally.ground||0)+86,ally.z).project(cam);rescue.hidden=point.z>=1||Math.abs(point.x)>.97||Math.abs(point.y)>.86;
    rescue.style.left=(1+point.x)*50+'%';rescue.style.top=(1-point.y)*50+'%'
   }
  }
  for(const a of game.foes){
   if(!a.hp)continue;
   if(!a.boss)continue;
   point.set(a.x,(a.ground||0)+a.y+a.height*83,a.z).project(cam);
   if(point.y<.58&&point.y>-.89&&Math.abs(point.x)<.65&&point.z<1){
    chief.hidden=false;chief.style.left=(1+point.x)*50+'%';chief.style.top=(1-point.y)*50+'%';
   }
  }
 }};
}
