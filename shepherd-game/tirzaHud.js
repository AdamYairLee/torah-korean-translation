import {cartBars} from './cartBars.js?v=3.50.6';
import {battleMap,fitScale} from './battleMap.js?v=3.50.6';
import {ordersFor} from './dispatch.js?v=3.50.2';
import {cities,bank,highway,bethel,elevation,bounds,U} from './tirzaField.js?v=3.50.0';
import {tr} from './warCamp.js?v=3.44.3';
import {dist,river} from './tirza.js?v=3.50.4';
const words={
 cart:['보급 수레','Supply cart','עגלת אספקה'],ambushParty:['매복 부대','Ambushers','כוח המארב'],
 defend:['방어','Defend','הגנה'],stop:['진격 저지','Intercept','בלימת האויב'],save:['고립 부대 구출','Rescue troops','חילוץ לוחמים'],
 block:['합류 저지','Block the junction','מניעת האיחוד'],assist:['교전 지원','Assist allies','סיוע בקרב'],
 hunt:['수장 추격','Pursue the chief','מרדף אחרי המפקד'],take:['거점 점령','Capture','כיבוש העמדה'],retake:['거점 탈환','Recapture','כיבוש מחדש'],
 clearFord:['도하 저지','Stop the crossing','בלימת הצליחה'],
 melee:['교전 중 · 지원 요청','In combat · Assist','קרב מתנהל · נדרש סיוע'],
 incoming:['적군 집결 · 저지하십시오','Enemy massing · Intercept','האויב מתרכז · בלמו אותו'],
 open:['방어가 비었습니다 · 깃발을 확보하세요','Unguarded · Seize the flag','אין מגינים · כבשו את הדגל'],
 relief:['아군 증원대가 진입합니다','Allied reinforcements arriving','תגבורת מגיעה לעזרתנו'],
 reinforce:['적 증원대가 전장에 진입했습니다','Enemy reinforcements entering the field','תגבורת האויב נכנסת לשדה הקרב'],

 armour:['보급로 확보 · 수레 피해 감소, 접근하면 수리','Road secured · Reduced cart damage, approach to repair','הדרך בידינו · נזק מופחת לעגלות, התקרבו לתיקון'],
 watch:['봉화대 확보 · 왕기 방어 강화','Beacon secured · Standard reinforced','המגדל בידינו · ההגנה על הדגל התחזקה'],
 escort:['호위병이 수장을 보호합니다','Escort protects the chief','המשמר מגן על מפקד האויב'],
 title:['쇼므론 대결전','Battle of Shomron','מערכת השומרון'],
 hq:['왕기','Royal standard','דגל המלך'],road:['쉴로 보급로','Shiloh road','דרך שילה'],tower:['슉헴 봉화대','Shechem beacon','מגדל שכם'],
 cross:['합류 지점','Junction','צומת'],plain:['야르덴 평야','Yarden plain','מישור הירדן'],ford:['야르덴 나루','Yarden ford','מעבר הירדן'],
 bab:['바빌론 본영','Babylonian camp','מחנה בבל'],pel:['플레슈팀 본영','Philistine camp','מחנה פלשתים'],
 chief:['바빌론 수장','Babylonian chief','ראש צבא בבל'],goliath:['골리아트 · 플레슈팀 수장','Goliath · Philistine chief','גוליית · ראש הפלשתים'],
 aim:['두 수장을 쓰러뜨려라','Defeat both chiefs','הכריעו את שני ראשי הצבאות'],
 orders:['야르덴 도하 시작! 나루의 적을 몰아내십시오','The crossing has begun! Clear the ford','הצליחה החלה! הדפו את האויב במעברה'],
 raid:['남쪽 보급로로 적군이 접근합니다','Raiders approaching the supply road','האויב מתקרב לדרך האספקה בדרום'],
 plains:['동쪽 대군이 초원으로 진격합니다','The eastern army advances on the plain','הצבא ממזרח מתקדם למישור'],
 ambush:['북쪽 능선에 매복병이 나타났습니다','Ambush on the northern ridge','מארב ברכס הצפוני'],
 signal:['고립된 병력이 봉화대에서 구조를 기다립니다','Capture the beacon to rescue the isolated troops','כבשו את המגדל וחלצו את הלוחמים המכותרים'],
 west:['쇼므론 고지에 적의 우회 부대가 보입니다','A flanking column approaches the Shomron heights','כוח איגוף מתקרב להרי השומרון'],
 attack:['왕기를 지켜라! 서쪽 고지로 적군이 몰려옵니다','Defend the standard in the western hills','הגנו על דגל המלך בגבעות במערב'],
 join:['두 군대의 합류를 저지하십시오','Hold the junction to keep the armies apart','החזיקו בצומת ומנעו את איחוד הצבאות'],
 chiefs:['남은 적 수장이 본영을 나섰습니다','Enemy leadership is on the march','ראשי האויב יוצאים לקרב'],
 flagHit:['왕기가 공격받고 있습니다!','Royal standard under attack!','דגל המלך תחת מתקפה!'],
 cartHit:['수레를 방어하십시오!','Defend the supply carts!','הגנו על עגלות האספקה!'],
 merged:['적군 합류! 적의 공격력이 상승합니다','The armies have joined. Enemy attacks are stronger','הצבאות התאחדו! כוח ההתקפה שלהם גדל'],
 split:['합류 저지 성공','Enemy junction denied','איחוד הצבאות סוכל'],
 rescued:['고립된 아군 구출','Soldiers rescued','חולצו לוחמים'],rally:['용사의 외침 · 아군 회복','Rally · Allies healed','שאגת הלוחם · ריפוי בעלי ברית'],
 goliathDown:['골리아트가 쓰러졌다!','Goliath has fallen!','גוליית נפל!'],kingDown:['바빌론 수장이 쓰러졌다!','The chief of Babylon has fallen!','ראש צבא בבל נפל!'],
 tally:['명 격파',' defeated',' הוכרעו'],call:['낙타가 달려옵니다','Camel approaching','הגמל בדרך'],ride:['낙타 탑승','Mounted','רכיבה'],walk:['낙타에서 내렸습니다','Dismounted','ירדת מהגמל'],
 capture:['점령 완료','Captured','נכבש'],retaken:['거점 상실','Position lost','העמדה אבדה'],hold:['점령 중','Capturing','כיבוש'],clear:['거점 주변 적군을 4명 이하로 줄이세요','Reduce the defenders to four','הותירו לכל היותר ארבעה מגינים'],
 limit:['체력 25% 이하 · 최대 두 번','At 25% health or less, twice per battle','עד רבע חיים, פעמיים בקרב'],empty:['기력이 부족합니다','Not enough energy','אין מספיק כוח'],
 danger:['강공격! 회피하십시오','Heavy attack! Dodge','מכה חזקה! התחמקו'],parry:['받아치기','Parry','הדיפה'],
 victory:['두 수장이 쓰러졌다','Both chiefs have fallen','שני ראשי האויב נפלו'],fallen:['다비드가 쓰러졌습니다','David fell in battle','דוד נפל בקרב'],flagLost:['왕기가 무너졌습니다','The standard has fallen','דגל המלך נפל'],cartLost:['수레가 파괴되었습니다','A supply cart was destroyed','עגלת אספקה נהרסה'],
 legend:['전설적인 승리','Legendary victory','ניצחון אגדי'],great:['대승','Decisive victory','ניצחון מוחץ'],won:['승리','Victory','ניצחון'],costly:['희생이 큰 승리','Costly victory','ניצחון במחיר כבד'],defeat:['패배','Defeat','תבוסה'],
 respect:['존중','Respect','כבוד'],allies:['아군','Allies','בעלי ברית'],carts:['수레','Carts','עגלות'],saveFail:['저장 실패','Save failed','השמירה נכשלה']
};
const label=k=>words[k]?tr(...words[k]):'';
const time=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const pct=s=>Math.ceil(s.hp*100/s.max)+'%';
export function dashboard(sim){
 const {state,h,sites,carts,squads,bosses}=sim,el=document.createElement('div');
 el.id='tirzaHud';el.dir=tr('ltr','ltr','rtl');
 el.innerHTML=`<style>
 #tirzaHud{position:fixed;inset:0;z-index:5020;color:#fff6df;pointer-events:none;font:600 clamp(12px,1.14vw,17px)/1.48 system-ui;overflow:hidden;text-shadow:0 1px 3px #130a00}
 #tirzaHud [hidden]{display:none!important}
 #tirzaHud section,#tirzaHud canvas,#tirzaHud button,#tirzaHud aside,#tirzaHud footer,#tirzaHud article{position:absolute;box-sizing:border-box}
 #tirzaHud section{inset:2.8% auto auto 1.6%;width:24%;padding:.7em 1em;border-inline-start:3px solid #e8c17b;background:linear-gradient(90deg,#171611e6,#18150c90);box-shadow:0 4px 15px #14100424}
 #tirzaHud b{font:700 1.21em Georgia,serif;color:#ffe4a4}
 #tirzaHud .line{display:block;background:#060706ad;height:.53em;margin:.29em 0 .42em;border:1px solid #f8cf864a;border-radius:4px;overflow:hidden}
 #tirzaHud i{display:block;height:100%;background:linear-gradient(#8ac688,#3c8c45)}
 #tirzaHud .news{position:absolute;top:9%;width:46%;left:27%;text-align:center}
 #tirzaHud .news div,#tirzaHud aside{margin:3px 0;padding:.44em 1em;background:linear-gradient(90deg,transparent,#181511d9 17% 83%,transparent);color:#fff1cb}
 #tirzaHud .news div.hot{background:linear-gradient(90deg,transparent,#6e1c11e8 19% 81%,transparent);color:#fff1bf}
 #tirzaHud .meter{display:block;position:absolute;left:0;bottom:21%;width:100%;font-weight:800;text-align:center;font-size:1.25em;text-shadow:0 1px 4px #000,0 0 8px #000}
 #tirzaHud aside{left:29%;width:42%;bottom:7%;text-align:center;font-size:1.07em}
 #tirzaHud .tally{position:absolute;top:42%;width:100%;text-align:center;font:800 7vw Georgia,serif;color:#fff2c3bb;text-shadow:0 0 24px #e3ac6277;animation:tirzaCount 2.35s ease-out forwards}
 @keyframes tirzaCount{0%{transform:scale(.26);opacity:0}17%{opacity:.92}100%{transform:scale(1.52);opacity:0}}
 #tirzaHud footer{bottom:0;left:0;right:0;background:linear-gradient(transparent,#16150fdf 50%);padding:1.1em .7em .55em;text-align:center;color:#f7edcf;white-space:normal;word-break:keep-all;text-wrap:balance;font-size:.93em}
 #tirzaHud button{pointer-events:auto;border:1px solid #eacf8055;color:#fff4cc;background:#1a1d17a8;cursor:pointer;font:inherit;padding:.28em .91em;left:50%;transform:translateX(-50%)}
 #tirzaHud article{z-index:5;inset:0;background:#100e0cc9;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;overflow:auto}
 #tirzaHud article button{position:static;margin:.5em;transform:none;font-size:1.1em}
 #tirzaHud article h1{font-size:2.55em;color:#ffe1a0;margin:.4em}
 #tirzaHud article p{margin:.36em;font-size:1.11em}
 #tirzaHud article.end{background:radial-gradient(#160e0380,#120b07e6);animation:fadeBattle 4.7s ease both}
 @keyframes fadeBattle{0%{opacity:0}15%,64%{opacity:1}100%{opacity:1;background-color:#000;color:transparent;text-shadow:none}}
 #tirzaHud article.end>*{animation:fadeType 4.7s both}
 @keyframes fadeType{0%,100%{opacity:0}15%,66%{opacity:1}}
 </style><section><b></b><div></div><span class="line"><i></i></span><span class="line"><i style="background:linear-gradient(#75dfff,#187fcb)"></i></span><div></div><div></div><div></div></section>
 <button></button><div class="news"></div><div class="meter"></div><aside hidden></aside><footer></footer><article hidden></article>`;
 document.body.append(el);
 const get=q=>el.querySelector(q),title=get('b'),menu=get('article'),news=get('.news'),meter=get('.meter'),chief=get('aside'),full=get('button');
 const [stats,protection,mission,score]=el.querySelectorAll('section div'),bars=el.querySelectorAll('section i');
 title.textContent=label('title');
 full.textContent=tr('F11키 · 전체 화면 켜기 / 끄기','F11 · Toggle fullscreen','F11 · הפעלה או כיבוי של מסך מלא');
 get('footer').textContent=tr('WASD 이동　J 연격　K 강공격　L 방어　Space 달리기　Shift 점프　Q E R T 필살기　H 낙타 호출　F 타기 / 내리기　Tab 지도　Esc 메뉴',
 'WASD Move　J Combo　K Heavy　L Guard　Space Run　Shift Jump　Q E R T Specials　H Call camel　F Mount / off　Tab Map　Esc Menu',
 'WASD תנועה　J רצף　K מכה חזקה　L הגנה　Space ריצה　Shift קפיצה　Q E R T כוחות　H קריאה לגמל　F רכיבה　Tab מפה　Esc תפריט');
 const nav=battleMap(el,tr),orders=ordersFor(sim);
 const {left,north,south}=bounds;
 const width=bounds.right-left,height=south-north,center={x:left+width/2,z:north+height/2};
 // Keep the relief in world space. Only one bitmap is rotated per refresh.
 const tile=document.createElement('canvas');tile.width=width*2;tile.height=height*2;
 const overlay=tile.cloneNode(),terrain=tile.getContext('2d'),bg=overlay.getContext('2d');
 for(const layer of [terrain,bg]){layer.scale(2,2);layer.translate(-left,-north)}
 const bands=[];
 const contour=new Path2D();
 for(let z=north;z<south;z+=3)for(let x=left;x<bounds.right;x+=3){
  const e=elevation(x,z);
  const color=e< -34?'#675e42':e< -18?'#545839':e< -6?'#384f39':'#605c40';
  terrain.fillStyle=color;terrain.fillRect(x,z,3,3);
  if(x>left&&bands[x-left-3]!==color){contour.moveTo(x,z);contour.lineTo(x,z+3)}
  if(z>north&&bands[x-left]!==color){contour.moveTo(x,z);contour.lineTo(x+3,z)}
  bands[x-left]=color
 }
 bg.beginPath();for(let z=north;z<=south;z++)bg.lineTo(river(z),z);
 for(let z=south;z>=north;z--)bg.lineTo(bank(z),z);
 bg.fillStyle='#317f9c';bg.fill();bg.strokeStyle='#79cadd';bg.lineWidth=1;bg.stroke();
 bg.beginPath();for(let z=north;z<=south;z++)bg.lineTo(highway(z),z);
 bg.lineWidth=2.1;bg.strokeStyle='#e2c593';bg.stroke();
 for(const town of cities){
  bg.beginPath();bg.ellipse(town.x,town.z,town.a,town.b,0,0,Math.PI*2);
  bg.fillStyle='#a08968';bg.fill();bg.strokeStyle='#ffe3b2';bg.lineWidth=1;bg.stroke()
 }
 terrain.drawImage(overlay,left,north,width,height);
 bg.globalCompositeOperation='destination-over';
 bg.lineWidth=.65;bg.strokeStyle='#ffebb766';bg.stroke(contour);
 const relief={tile,overlay,left,top:north,width,height};
 const cityNames=[tr('쉴로','Shiloh','שילה'),tr('슉헴','Shechem','שכם'),tr('베이트 쉐안','Beit Shean','בית שאן'),tr('베이트 엘','Bet El','בית אל')];
 const names=[...cities,bethel];
 const camelName=tr('낙타','Camel','גמל');
 function destination(o){return label(o.title)+(o.title==='cart'?' '+(o.point.id+1):'')}
 function chart(yaw,big){
  const task=orders.current();
  if(!nav.ready(state.time,yaw,big,task,task?.hot))return;
  const target=task&&{point:task.point,title:destination(task),action:label(task.action),hot:task.hot};
  const scale=big?fitScale(nav.width-98,nav.height-72,width,height,yaw):1.8;
  nav.begin(h,big?center:h,scale,relief);
  // One live formation, one mark. Do not reveal unreleased ambushes.
  for(const s of squads)if(s.n&&s.local&&!s.hidden)nav.dot(s,s.ally,s.n);
  for(const p of sites)nav.mark(p,'⚑',p.ours?'#71cbff':'#fbd5a0');
  for(const b of bosses)if(b.hp&&b.s.local)nav.mark(b,'♛','#ffab95',big?27:21);
  nav.protect(carts,target?.point);
  if(!big&&!h.mounted&&dist(h,state.camel)>12)nav.mark(state.camel,camelName,'#ffedc6',12);
  if(big){
   if(task)nav.tag(task.point,destination(task),'#ffdc77',true);
   nav.tag(h,tr('다비드','David','דוד'),'#96ffff',true);
   for(const p of sites)if(p!==task?.point)nav.tag(p,label(p.key),p.ours?'#ace9ff':'#ffe4b1');
   if(!h.mounted&&dist(h,state.camel)>12)nav.tag(state.camel,camelName,'#ffedc6');
   names.forEach((p,i)=>nav.tag(p,cityNames[i],'#fffbef'));
   nav.tag({x:river(-515)+5,z:-515},tr('야르덴강','Yarden','ירדן'),'#92e6ff')
  }
  nav.finish(h,target)
 }
 let next=0,prev=false,until=0;
 const drawCarts=cartBars(el,U);
 function draw(yaw,big,camera){
  chart(yaw,big);
  if(camera?.matrixWorldInverse)drawCarts(camera,carts,elevation);
  if(next>state.time&&prev===big)return;
  next=state.time+.125;prev=big;
  for(const box of news.children){
   const point=box.reportPoint;
   if(!point)continue;
   const a=yaw-Math.atan2(point.x-h.x,point.z-h.z);
   box.lastChild.textContent='　'+(dist(h,point)<1?'':'↑↗→↘↓↙←↖'[(Math.round(a*4/Math.PI)%8+8)%8]+' ')+Math.round(dist(h,point))+' m'
  }
  stats.textContent=time(state.time)+'　 '+tr('다비드','David','דוד')+' '+Math.ceil(h.hp)+' / 420　✦ '+Math.floor(h.energy);
  bars[0].style.width=pct(h);bars[1].style.width=h.energy+'%';
  protection.textContent=label('hq')+' '+pct(sites[0]);
  mission.textContent=label('aim')+'　'+bosses.filter(b=>!b.hp).length+'/2';
  score.textContent=label('allies')+' '+sim.allies()+' · '+state.kills+label('tally')+(h.combo?'　×'+h.combo:'');
  const b=bosses.find(u=>u.hp&&u.s.local&&dist(u,h)<65);
  chief.hidden=!b;
  if(b)chief.innerHTML=(!sites[b.giant?7:6].ours&&sim.near.some(u=>u!==b&&u.hp&&u.team===b.team&&dist(u,b)<22)?'<small>'+label('escort')+'</small><br>':'')+label(b.giant?'goliath':'chief')+'　'+Math.ceil(dist(b,h))+' m　'+pct(b)+'<span class="line"><i style="background:#ca452c;width:'+pct(b)+'"></i></span>';
  if(state.time>=until){
   const p=sites.find(s=>s.id&&!s.ours&&dist(s,h)<9);
   meter.textContent=p?label(p.key)+' · '+(p.defenders>4?label('clear'):label('hold')+' '+Math.floor(100*p.progress)+'%'):''
  }
 }
 function message(key,level=1,item){
  if(key==='thousand'){
   const elmt=document.createElement('div');elmt.className='tally';elmt.textContent=item.toLocaleString('en')+label('tally');el.append(elmt);setTimeout(()=>elmt.remove(),2460);return
  }
  if(!label(key))return;
  const task=orders.accept(key,level,item);
  if(!level){meter.textContent=label(key);until=state.time+1.15;return}
  const slot=key+(task?.title==='cart'?task.point.id:'');
  const prior=news.querySelector('[data-item="'+slot+'"]');
  if(prior){
   if(!task||prior.reportPoint===task.point)return;
   prior.remove()
  }
  const div=document.createElement('div');div.dataset.item=slot;
  div.className=level>=2?'hot':'';
  div.textContent=(task&&['melee','incoming','open','retaken','cartHit'].includes(key)?destination(task)+' · ':
   item?.key&&key!=='flagHit'?label(item.key)+' · ':'')+(key==='tally'?item:'')+(key==='cartHit'?tr('방어 요청','Defend now','נדרשת הגנה'):label(key))+(key==='rescued'?' '+item:'');
  const point=task?.point||(['reinforce','relief'].includes(key)?item:null);
  if(point){
   div.reportPoint=point;
   const value=document.createElement('bdi');value.dir='ltr';div.append(value);next=0
  }
  if(task&&key!=='open'||key==='reinforce')nav.alert(point,state.time);
  news.prepend(div);if(news.children.length>3)news.lastChild.remove();setTimeout(()=>div.remove(),level>=2?6800:4200)
 }
 function pause(resume,leave){
  menu.hidden=false;
  menu.innerHTML='<h1>'+tr('메뉴','Menu','תפריט')+'</h1><p>'+tr('왕기와 보급 수레 3대를 지키며 바빌론 수장과 골리아트를 쓰러뜨리세요.','Protect the standard and all three carts. Defeat Goliath and the Babylonian chief.','הגנו על הדגל ועל שלוש העגלות והכריעו את גוליית ואת ראש צבא בבל.')+'</p><p>'+
  tr('깃발 반경 9m 안에 적 4명 이하일 때 3.6초간 머물러 점령 · 점령지에서 비전투 시 회복','Stay within 9 m with at most four defenders for 3.6 s. Recover there out of combat.','שהו 3.6 שניות בטווח 9 מטרים מול עד ארבעה מגינים. החלימו בעמדה מחוץ לקרב.')+'</p><p>'+
  tr('이동 시 자동 추적 · 마우스와 방향키로 시점 조절 · 왼쪽 연격 뒤 오른쪽 강공격 · 길게 눌러 돌진','Auto follow · Mouse or arrows to look · Left combo, right finisher · Hold right to charge','מעקב אוטומטי · עכבר או חצים למבט · התקפה בשמאל וסיום בימין · לחיצה ארוכה להסתערות')+'</p><p>'+
  tr('Q 휘두르기 40 · E 마겐 다비드 60 · R 다섯 돌 35 · T 용사의 외침 36','Q Sweep 40 · E Magen David 60 · R Five stones 35 · T Rally 36','Q סיבוב 40 · E מגן דוד 60 · R חמש אבנים 35 · T שאגה 36')+'</p><p>'+
  tr('Q + E 결전기 100 · 체력 25% 이하에서 최대 2회','Q + E Last stand 100 · Twice at 25% health or less','Q + E עמידה אחרונה 100 · עד פעמיים ברבע חיים ומטה')+'</p>'+
  '<button>'+tr('계속하기','Resume','המשך')+'</button><button>'+tr('저장하고 궁전으로','Save and return to palace','שמירה וחזרה לארמון')+'</button>';
  menu.children[menu.children.length-2].onclick=resume;menu.lastChild.onclick=leave
 }
 function ending(r){
  drawCarts(null);
  nav.holder.hidden=true;menu.className='end';menu.hidden=false;
  menu.innerHTML='<h1>'+label(r.grade)+'</h1><p>'+label(r.cause)+'</p><p>'+time(r.time)+'　·　'+r.kills+label('tally')+'　·　'+label('allies')+' '+r.left+'</p><p>'+label('respect')+(r.won?' +30　　+600 ₪':' −30')+'</p>'
 }
 return {el,draw,message,pause,menu,full,ending}
}
