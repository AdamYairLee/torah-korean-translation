import * as T from "./three.module.js";
const copy={
 ask:['지붕 달리기 도전','Rooftop challenge','אתגר הגגות'],
 title:['예루샬라임의 지붕을 달려라','Rooftops of Jerusalem','מרוץ גגות ירושלים'],
 start:['도전한다','Race','למרוץ'],again:['다시 도전','Race again','מרוץ חוזר'],
 later:['다음에 하자','Maybe later','בפעם אחרת'],back:['경기로 돌아가기','Resume','חזרה למרוץ'],
 roll:['다른 길 뽑기','Draw another route','הגרלת מסלול אחר'],
 quit:['경기 포기','Forfeit','פרישה מהמרוץ'],exit:['경기 종료','Leave race','סיום'],
 invite:['“어이, 목동! 지붕 위에서도 그렇게 잘 달릴 수 있나?”','“Shepherd! Are you as quick on the rooftops?”','״רועה צאן! גם על הגגות אתה רץ מהר כל כך?״'],
 course:['남문 시장의 지붕|동쪽 공방의 다리|서쪽 성벽의 도전자|왕궁으로 향하는 질주|예루샬라임 대일주','South Gate Market|Workshop Bridge|West Wall Challenge|The Palace Run|Jerusalem Circuit','שוק שער הדרום|גשר בית המלאכה|אתגר החומה המערבית|המרוץ לארמון|סובב ירושלים'],
 racers:['다비드|첫째 주자|둘째 주자|강도','David|First runner|Second runner|Bandit','דוד|רץ ראשון|רץ שני|שודד'],
 goal:['지점','Gates','תחנות'],best:['개인 최고 기록','Personal best','שיא אישי'],
 record:['개인 최고 기록 갱신!','New personal best!','שיא אישי חדש!'],
 rules:['붉은 화살표를 따라 깃발 사이 또는 바로 옆을 지나세요.','Follow the red arrows. Pass between the flags or beside either one.','עקבו אחרי החצים האדומים ועברו בין הדגלים או סמוך לאחד מהם.'],
 keys:['Space 달리기 · Shift 점프 · R 복귀 (+3초) · Esc 중단','Space run · Shift jump · R return (+3s) · Esc pause','Space ריצה · Shift קפיצה · R חזרה (3 שניות נוספות) · Esc השהיה'],
 touch:['달리기와 점프를 함께 누르세요. ↶ 복귀 (+3초)','Hold Run and tap Jump. ↶ returns you (+3s).','החזיקו את כפתור הריצה ולחצו על קפיצה. ↶ חזרה (3 שניות נוספות)'],
 coins:['셰켈','shekels','שקלים'],respect:['존중','Respect','כבוד'],
 pay:['1 · 2 · 3위 상금','Prizes for 1st, 2nd, 3rd','פרסים לשלושת הראשונים'],
 reduced:['오늘의 재경기 상금 30%','Repeat prize today · 30%','מרוץ נוסף היום · 30% מהפרס'],
 go:['출발!','Go!','צאו!'],last:['이제 마지막이다!','Last stretch!','הישורת האחרונה!'],
 hit:['강도가 밀치려 합니다!','Watch the bandit’s shove!','זהירות מדחיפה של השודד!'],
 fall:['어이쿠!','Whoa!','אוי!'],lost:['반대 방향입니다','Wrong way','כיוון הפוך'],
 reset:['지점 복귀  +3초','Back to gate  +3s','חזרה לתחנה  +3 שניות'],
 pass:['“이 녀석, 제법인데!”','“Quick feet, shepherd!”','״אתה זריז, רועה!״'],
 taunt:['“양 떼도 그렇게 느리게 따라오나?”','“Are your sheep that slow too?”','״גם הכבשים שלך איטיות כל כך?״'],
 busy:['전투와 추격이 끝나면 도전하세요.','Finish combat or escape pursuit first.','סיימו את הקרב או את המרדף תחילה.'],
 day:['아침부터 오후까지만 참가할 수 있습니다.','Enter during morning, midday or afternoon.','אפשר להצטרף מהבוקר ועד אחר הצהריים.'],
 ready:['주자들이 모이고 있습니다…','Gathering runners…','הרצים מתאספים…'],
 error:['경기를 준비하지 못했습니다. 다시 시도해 주세요.','Race unavailable. Please try again.','המרוץ אינו זמין כרגע. נסו שוב.'],
 result:['경기 결과','Race results','תוצאות המרוץ'],pause:['경기 일시정지','Race paused','המרוץ מושהה'],
 pending:['미완주','Unfinished','לא סיים'],time:['기록','Time','זמן'],place:['순위','Place','מקום'],
 };
export const say=k=>copy[k][({ko:0,en:1,he:2})[window.ShepherdI18n?.getLanguage()]??1];
export const stamp=t=>[Math.floor(t/60),Math.floor(t%60),Math.floor(t*100)%100].map(n=>String(n).padStart(2,'0')).join(':').replace(/:(\d\d)$/,'.$1');
export function display(host,action,lapTitle){
 const main=document.createElement('div');main.id='roofRace';main.dataset.noI18n='';
 main.dir=document.documentElement.lang==='he'?'rtl':'ltr';
 host.append(main);
 const names=say('racers').split('|'),courses=say('course').split('|');
 main.innerHTML=`<div class="raceBoard"></div><div class="raceInfo" dir="ltr">
 <b></b><time></time><strong></strong></div><canvas width="440" height="440"></canvas>
 <div class="raceEdge" hidden></div><div class="raceNames"></div><div class="raceCount"></div><div class="raceHint"></div><div class="raceCurtain"></div>`;
 const get=k=>main.querySelector(k),board=get('.raceBoard'),counter=get('.raceCount'),hint=get('.raceHint'),clock=get('time'),pos=get('b'),count=get('strong'),map=get('canvas'),curtain=get('.raceCurtain');curtain.style.opacity=0;
 const edge=get(".raceEdge");
 const tags=names.map((n,id)=>{let span=document.createElement('span');get('.raceNames').append(span);return span});
 const mobile=document.body.classList.contains('mobile-device');
 // Keep high DPI detail without painting a 440px map for a ~100px HUD.
 const pixels=mobile?Math.min(440,Math.max(224,Math.ceil(Math.min(innerWidth*.14,innerHeight*.25)*devicePixelRatio))):440;
 map.width=map.height=pixels;
 const goal=new T.Vector3(),runner=new T.Vector3();
 let messageUntil=0,next=0,mapAt=0,lastGate=-1;
 const button=(k,main=false)=>`<button type="button" data-act="${k}" class="${main?'gold':''}">${say(k)}</button>`;
 function menu(mode,course,stats,lines=[]){
  main.dataset.mode=mode;
  document.body.classList.toggle('race-card',mode!=='play');
  if(mode==='play'){board.replaceChildren();return}
  const best=stats?.best?.[course],win=mode==='result';
  const entry=mode==='offer';
  board.innerHTML=`<article><small>${lapTitle||say('title')}</small><h2>${entry?courses[course]:say(mode)}</h2>
  ${entry?`<p>${say('invite')}</p><div class="raceRoute"></div><p>${say('rules')}</p>`:''}
  ${lines.map(l=>'<div class="raceRow">'+l+'</div>').join('')}
  ${mode!=='ready'?`<footer>${mode!=='pause'?say('best')+' &nbsp; '+(best?stamp(best):'—'):courses[course]}</footer>
  ${!win?'<p>'+say(document.body.classList.contains('mobile-device')?'touch':'keys')+'</p>':''}
  <nav>${entry?button('start',true)+button('roll')+button('later'):win?button('again',true)+(lapTitle?'':button('roll'))+button('exit'):button('back',true)+button('quit')}</nav>`:''}</article>`;
  board.querySelector('button')?.focus({preventScroll:true});
 }
 board.onclick=e=>{const k=e.target.closest('button')?.dataset.act;if(k)action(k)};
 function sketch(index,course,buildings){
  atlas??=city(buildings);
  const route=get('.raceRoute'),h=get('h2'),cover=new Image(),title=new Image();
  const lang=({ko:0,en:1,he:2})[window.ShepherdI18n?.getLanguage()]??1;
  title.onload=()=>{h.classList.add('carved');h.style.backgroundPosition=(lang*50)+'% '+(course*25)+'%';h.style.backgroundImage='url("'+title.src+'")'};
  title.src=new URL('./assets/ui/roofs/titles.webp',import.meta.url);
  cover.alt=courses[course];cover.src=new URL('./assets/ui/roofs/course'+index+'.webp',import.meta.url);
  route.append(cover);
 }
 function ranks(sorted){
  for(const rank of [0,3]){
   const tag=document.createElement('div');tag.className='raceRank rank'+rank;
   tag.textContent=(rank+1)+' · '+names[sorted[rank]];board.append(tag);
  }
 }
 // Cache the street plan once. The per-frame map only transforms one image
 // and adds competitors and the route, instead of walking every wall mesh.
 let atlas=null;
 function city(buildings){
  const a=document.createElement('canvas');a.width=mobile?424:848;a.height=mobile?816:1632;
  const c=a.getContext('2d');const scale=mobile?.2:.4;c.scale(scale,scale);c.translate(1060,1060);
  c.fillStyle='#7d583348';c.strokeStyle='#885d37';c.lineWidth=3;
  for(const s of buildings){
   c.save();c.translate(s.x,s.z);c.rotate(-s.rotation||0);c.fillRect(-s.w/2,-s.d/2,s.w,s.d);c.strokeRect(-s.w/2,-s.d/2,s.w,s.d);c.restore();
  }
  return a;
 }
 function hud(time,order,j,points,racers,cam,yaw,buildings){
  if(time+1e-6<next)return;next=time+.05;
  const set=(el,s)=>{if(el.textContent!==s)el.textContent=s};
  set(clock,stamp(time));set(pos,say('place')+'  '+(1+order.indexOf(0))+' / 4');set(count,say('goal')+'  '+Math.min(j,points.length-1)+' / '+(points.length-1));
  const hero=racers[0].body.position;
  edge.hidden=true;
  if(points[j]){
   goal.copy(points[j]);goal.y+=119+7*Math.sin(time*3.4);goal.project(cam);
   if(Math.abs(goal.x)>.93||Math.abs(goal.y)>.78||goal.z>1){
    const side=goal.z>1?-Math.sign(goal.x||1):Math.max(-1,Math.min(1,goal.x));
    edge.hidden=false;edge.style.left=(50+side*45)+'%';
    edge.style.top=(goal.z>1?50:Math.max(16,Math.min(84,50-50*goal.y)))+'%';
    edge.style.rotate=(Math.abs(side)>.93?-90*side:goal.y<0?180:0)+'deg';
   }
  }
  for(const [id,r] of racers.entries()){
   if(!id)continue;
   const p=runner.copy(r.body.position);p.y+=56;
   const dist=hero.distanceTo(p);p.project(cam);
   const tag=tags[id];tag.hidden=dist>600||p.z>1||p.z< -1||Math.abs(p.x)>.9||Math.abs(p.y)>.83;
   if(!tag.hidden){tag.style.left=(p.x+1)*50+'%';tag.style.top=(1-p.y)*50+'%';set(tag,(order.indexOf(id)+1)+' · '+names[id])}
  }
  // Keep clock and steering hints responsive. Paint the map on its
  // own cadence and always update immediately on passing a gate.
  if(time<mapAt&&j===lastGate)return;
  mapAt=time+(mobile?.095:.064);lastGate=j;
  const c=map.getContext('2d');
  const ratio=pixels/440;
  c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,440,440);
  c.translate(220,220);c.rotate(yaw+Math.PI);c.scale(.35,.35);c.translate(-hero.x,-hero.z);
  c.drawImage(atlas??=city(buildings),-1060,-1060,2120,4080);
  c.strokeStyle='#702e13';c.lineWidth=7;c.beginPath();c.setLineDash([18,15]);
  for(let n=j-1;n<points.length;n++)c.lineTo(points[n].x,points[n].z);c.stroke();c.setLineDash([]);
  function dot(p,size,color){c.beginPath();c.arc(p.x,p.z,size,0,7);c.fillStyle=color;c.fill();c.strokeStyle='#ffeed0';c.lineWidth=5;c.stroke()}
  dot(points.at(-1),28,'#dc9407');
  if(points[j])dot(points[j],28+8*Math.sin(time*6),j===points.length-1?'#ffb322':'#009c9a');
  for(const id of [1,2,3])dot(racers[id].body.position,19,['','#b33a23','#72347a','#241c19'][id]);
  c.setTransform(ratio,0,0,ratio,pixels/2,pixels/2);c.beginPath();c.moveTo(0,-22);c.lineTo(-13,14);c.lineTo(0,9);c.lineTo(13,14);c.closePath();c.fillStyle='#0e3960';c.fill();c.lineWidth=3;c.stroke();
 }
 return {names,menu,sketch,ranks,hud,reset(){next=mapAt=0;lastGate=-1;hint.textContent='';counter.textContent='';tags.forEach(n=>n.hidden=true)},
  toast(k){hint.textContent=say(k);messageUntil=performance.now()+1550},
  frame(fade,text){curtain.style.opacity=fade;if(counter.textContent!==text)counter.textContent=text;if(hint.textContent&&performance.now()>messageUntil)hint.textContent=''},
  dispose(){main.remove();document.body.classList.remove("race-card")}
 };
}
