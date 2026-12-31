import {tr} from './warCamp.js?v=3.44.3';
import {hud} from './warHud.js?v=3.46.1';
import {Vector3} from './three.module.js';
const css=`
#warHUD.campaign button.full{position:absolute;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);border:0;border-radius:0 0 8px 8px;padding:4px 13px 3px;background:#140e09ad;color:#ffefc4;font:700 clamp(11px,1.08vw,17px)/1.25 system-ui;white-space:nowrap;z-index:4}
#warHUD .job small.threat{color:#fff0ac;background:#621b0aca;padding:3px 8px;display:inline-block;border-left:3px solid #ffac57}
#warHUD.campaign .panel~.panel{display:none}
#warHUD.campaign .line{border:none;background:none;white-space:normal;width:77%;font-size:1em;pointer-events:none}
#warHUD.campaign .tag.ready{box-shadow:none}
#warHUD .job,#warHUD .alarm,#warHUD .prompt,#warHUD .chief,#warHUD .down{position:absolute;text-align:center;font-weight:950;line-height:1.27}
#warHUD .job{left:29%;top:max(26px,5%);width:53%;font-size:clamp(16px,1.8vw,37px);text-shadow:0 2px 4px #160900,0 0 10px #170800}
#warHUD .job small{display:block;color:#ffde97;font-size:.76em;margin-top:5px}
#warHUD .prompt{bottom:14%;left:14%;width:72%;font-size:clamp(16px,2.1vw,34px);color:#c0ffff;text-shadow:0 2px 4px #011720,0 0 8px #062446}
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
#warHUD .mark{position:absolute;left:0;top:0;color:#ffe495;font-size:1.6em;text-shadow:0 2px 4px #180500}
#warHUD .choices small{color:#ffdf9d}
@media(max-height:550px){#warHUD.campaign .panel{padding:6px 10px;font-size:.85em}#warHUD.campaign .panel i{height:6px;margin-top:2px}#warHUD.campaign .prompt{width:40%;left:29%;bottom:8%;text-wrap:balance;word-break:keep-all;font-size:clamp(13px,1.8vw,18px)}}
`;
const tasks=[
 [['남문으로 피란민을 호위하세요','Escort evacuees to the south gate','לווה את הפליטים לשער הדרומי'],['왼쪽 기수를 막거나 오른쪽 수레를 구하세요','Stop the flag bearer on the left or rescue the cart on the right','עצור את נושא הדגל משמאל או חלץ את העגלה מימין'],['동문과 남문 사이의 퇴로를 지키세요','Hold the route between the gates','הגן על הדרך בין השערים'],['선봉장을 막고 남문을 닫으세요','Defeat the commander and seal the gate','הבס את המפקד וסגור את השער']],
 [['수레를 습격한 매복대를 몰아내세요','Break the ambush','הדוף את המארב'],['계곡의 왼쪽 길이나 오른쪽 우회로를 여세요','Clear the left pass or the right detour','פתח את המעבר משמאל או את המעקף מימין'],['엔 게디까지 수레 두 대를 호위하세요','Escort two carts to Ein Gedi','לווה שתי עגלות לעין גדי'],['길목의 선봉장을 저지하세요','Stop the commander at the pass','עצור את המפקד במעבר']],
 [['쉴로 성문 앞의 방패대를 돌파하세요','Break the shield wall at Shiloh','פרוץ את חומת המגינים בשילה'],['슉헴에서 두 전령 중 한 명을 먼저 구하세요','Rescue a messenger at Shechem','חלץ שליח בשכם'],['베이트 쉐안의 적 기수를 저지하세요','Stop the standard-bearer at Beit She’an','עצור את נושא הדגל בבית שאן'],['길보아에서 아군의 퇴로를 여세요','Clear the retreat at Gilboa','פתח דרך נסיגה בגלבוע']],
 [['티베리야의 승선로를 지키세요','Hold the boarding lanes at Tiberias','הגן על הרציף בטבריה'],['남쪽 다리를 지키세요','Hold the southern bridge','הגן על הגשר הדרומי'],['북쪽 다리의 우회군을 막으세요','Block the flanking force in the north','עצור את האיגוף בגשר הצפוני'],['마지막 배가 떠날 때까지 항구를 지키세요','Hold the port until the last boat leaves','הגן על הנמל עד שהסירה האחרונה תפליג']],
 [['수레를 지키세요','Protect the cart','הגן על העגלה'],['협곡의 방패대를 돌파하세요','Break the pass defenses','פרוץ את קו המגינים במעבר'],['선봉장을 막고 수레를 통과시키세요','Beat the commander and escort the cart','הבס את המפקד והעבר את העגלה']]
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
 const {game,s,config}=sim,ui=hud(game.foes.length+s.guards.length,true),el=ui.el;
 el.classList.add('campaign');el.style.touchAction='none';
 el.insertAdjacentHTML('beforeend','<style>'+css+'</style><div class="alarm" hidden>'+burst()+'<strong dir="auto"></strong><span dir="auto"></span></div><div class="job" dir="auto" hidden><div></div><small></small></div><div class="prompt" dir="auto"></div><div class="down" hidden dir="auto"></div><button class="pause" hidden>II</button><div class="touch" hidden><div class="pad"></div><button class="special" hidden></button><button class="hit"></button></div><div class="choices" hidden></div><div class="mark" hidden>◆</div>');
 const get=k=>el.querySelector('.'+k),tags=el.querySelectorAll('.tag'),alarm=get('alarm'),job=get('job'),panel=get('choices'),touch=get('touch'),special=get('special'),prompt=get('prompt'),mark=get('mark');
 const chief=document.createElement('div');chief.className='chief';chief.textContent=tr('선봉장 아라드','Commander Arad','מפקד החלוץ ערד');el.append(chief);chief.hidden=true;
 const full=document.createElement('button');full.className='full';full.dir='auto';
 full.textContent=tr('F11키 - 전체 화면 켜기 / 끄기','F11 - Toggle fullscreen','מקש F11 להפעלה או לכיבוי של מסך מלא');
 el.append(full);
 const point=new Vector3();
 const rescue=document.createElement('div');el.append(rescue);
 rescue.style.cssText='position:absolute;transform:translate(-50%,-100%);width:24px;height:27px;background:linear-gradient(75deg,#184b9a,#41c5ff);clip-path:polygon(0 13%,50% 0,100% 13%,94% 68%,50% 100%,6% 68%);border-top:3px solid white';
 rescue.hidden=true;rescue.textContent='✦';rescue.style.textAlign='center';
 const set=(el,v)=>{if(el.textContent!==v)el.textContent=v};
 const line=get('line');
 const attack=tr('공격','Attack','תקיפה'),skill=tr('필살기','Special','מיוחדת');
 const jump=document.createElement('button');jump.className='jump';jump.textContent=tr('점프','Jump','קפיצה');touch.append(jump);
 if(!mobile)line.textContent+=tr('　 Shift · 점프','　 Shift · Jump','　 Shift · קפיצה');
 get('hit').textContent=attack;special.textContent=skill+' ↑';
 if(mobile)line.style.display='none';
 alarm.querySelector('strong').textContent=tr('적군이다!!','Enemies!!','אויבים!!');
 alarm.querySelector('span').textContent=tr(...({ash:['아슈르군이 쳐들어왔다!','The Assyrian army is attacking!','צבא אשור תוקף!'],bab:['바빌론군이 쳐들어왔다!','The Babylonian army is attacking!','צבא בבל תוקף!'],pel:['플레슈팀군이 쳐들어왔다!','The Philistine army is attacking!','צבא פלשתים תוקף!']})[config.team]);
 let announced=false,clock=0;
 function buttons(items){
  panel.replaceChildren();panel.hidden=!items;
  if(!items)return;
  for(const [title,fn] of items){
   const b=document.createElement('button');b.textContent=title;b.onclick=fn;panel.append(b)
  }
  const link=document.createElement('a');link.href='./assets/audio/front-credits.txt';link.target='_blank';link.rel='noopener';link.style.color='#fae6ba';link.textContent=tr('음원 출처','Audio credits','קרדיטים לשמע');panel.append(link);
  const small=document.createElement('small');small.dir='auto';panel.append(small)
 }
 function hide(){
  for(const o of [job,touch,chief,rescue,mark,get('pause'),prompt])o.hidden=true;
  ui.call()
 }
 return {ui,get,buttons,hide,alarm,show(text){if(panel.lastChild)panel.lastChild.textContent=text},
 lost(){
  hide();document.body.classList.add('warLost');get('down').hidden=false;get('down').textContent=tr('패배','Defeat','תבוסה')
 },
 reset(){document.body.classList.remove('warLost');get('down').hidden=true;buttons(null);announced=false;clock=0},
 draw(cam,dt){
  ui.draw(game,cam,dt,sim.actorList);
  if(job.hidden)job.hidden=get('pause').hidden=prompt.hidden=false;
  if(touch.hidden===mobile)touch.hidden=!mobile;
  if(special.hidden!==(game.h.meter<100))special.hidden=game.h.meter<100;
  const p=s.stage;
  set(job.firstChild,s.mode==='clear'?tr('길이 열렸습니다','Route secured','הדרך נפתחה'):tr(...tasks[s.site][p]));
  const status=s.site===0?tr('남문','Gate','שער'):s.site===1?tr('수레','Carts','עגלות'):
   s.site===2?tr('봉화','Beacons','משואות'):s.site===3?tr('출항','Departures','הפלגות'):tr('수레','Cart','עגלה');
  const progress=s.site===4?Math.ceil(s.carts[0])+'%':s.site===1?s.carts.filter(x=>x>0).length+'/3':s.site===2?Math.min(2,Math.floor(p+s.phase+.27))+'/2':
   s.site===3?(p===3&&s.phase>=.99?3:p>0||s.phase>=.98?2:s.phase>=.9?1:0)+'/3':Math.ceil(s.point)+'%';
  const alive=config.waves.reduce((a,b)=>a+b,0)-s.direct-s.friendly-s.retreat;
  const threat=s.danger>0;
  const labels={cart:['수레','Cart','עגלה'],family:['피란민','Evacuees','פליטים'],runner:['전령','Messenger','שליח'],pier:['부두','Pier','רציף'],gate:['방어선','Defensive line','קו הגנה'],beacon:['봉화대','Beacon','משואה']};
  const state=threat?tr(...labels[s.alert])+' '+tr('피격','under attack','תחת מתקפה')+' '+s.condition+'%':status+' '+progress;
  job.lastChild.classList.toggle('threat',threat);
  set(job.lastChild,state+'  ·  '+tr('아군','Allies','שלנו')+' '+(s.reserve+sim.stageAlly())+'  ·  '+tr('적군','Enemy','אויב')+' '+alive);
  const full=game.h.meter>=100;
  if(full&&!announced){clock=3.6;announced=true;chime?.()}
  if(!full){announced=false;clock=0}clock=Math.max(0,clock-dt);
  set(prompt,clock?tr('필살기 게이지가 다 찼습니다. 지금 필살기를 사용하세요!','Your special gauge is full. Use your special attack now!','מד המתקפה המיוחדת מלא. השתמש עכשיו במתקפה המיוחדת!'):s.heal?'+'+s.gain+' '+tr('체력','HP','חיים'):s.volley?tr('돌격을 피하세요!','Dodge the charge!','התחמק מההסתערות!'):s.banner?tr('호위병이 접근합니다','Reinforcements approaching','תגבורת מתקרבת'):s.notice?tr('아군이 길을 확보했습니다','The route is clear','הדרך פנויה'):'');
  if(!chief.hidden)chief.hidden=true;
  if(!mark.hidden)mark.hidden=true;
  if(!rescue.hidden)rescue.hidden=true;
  if(p===2&&!s.relief){
   const ally=s.guards.find(a=>a.hp>0&&a.hp<a.max*.65);
   if(ally){
    point.set(ally.x,(ally.ground||0)+86,ally.z).project(cam);rescue.hidden=point.z>=1||Math.abs(point.x)>.97||Math.abs(point.y)>.86;
    rescue.style.left=(1+point.x)*50+'%';rescue.style.top=(1-point.y)*50+'%'
   }
  }
  let closest=null,best=Infinity;
  for(const a of game.foes){
   if(!a.hp)continue;
   const dist=(a.x-game.h.x)**2+(a.z-game.h.z)**2;if(dist<best){closest=a;best=dist}
   if(!a.boss)continue;
   point.set(a.x,(a.ground||0)+a.y+a.height*83,a.z).project(cam);
   if(Math.abs(point.y)<.92&&Math.abs(point.x)<.92&&point.z<1){
    chief.hidden=false;chief.style.left=(1+point.x)*50+'%';chief.style.top=(1-point.y)*50+'%';
   }
  }
  if(closest&&!closest.inView){
   point.set(closest.x,(closest.ground||0)+28,closest.z).project(cam);
   mark.hidden=false;mark.style.top='48%';mark.style.left=(point.x*(point.z>1?-1:1)>0?'95%':'3%');
  }
 }};
}
