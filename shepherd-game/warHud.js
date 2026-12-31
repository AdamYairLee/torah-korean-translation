import {tr,title} from './warCamp.js?v=3.43.4';
import {Vector3} from './three.module.js';
const css=`
body.desertDuel #gameScreen>:not(#rendererHost):not(#warHUD){display:none!important}
body.desertDuel #rendererHost:before,body.desertDuel #rendererHost:after{display:none!important}
#warHUD{position:absolute;inset:0;z-index:1900;font:700 clamp(13px,1.3vw,22px) system-ui,sans-serif;color:white;pointer-events:none;text-shadow:0 2px 4px #160e09;direction:ltr;overflow:hidden}
#warHUD [hidden]{display:none!important}
#warHUD .panel{position:absolute;top:4%;width:25%;padding:12px 20px 16px;background:linear-gradient(100deg,#190e0bea,#291b1999);border-top:2px solid #ffdf9b;clip-path:polygon(2% 0,100% 0,96% 100%,0 95%)}
#warHUD b{float:right;color:#ffe0a4}
#warHUD i{display:block;height:10px;background:#170f0c;border:1px solid #967454;margin-top:5px}
#warHUD em{display:block;height:100%;background:linear-gradient(#ff946d,#b12812);transition:width .1s}
#warHUD .energy em{background:linear-gradient(#adffff,#0096df)}
#warHUD .cap{font-size:.74em;color:#f4daae;margin-top:5px}
#warHUD .line{position:absolute;bottom:3%;left:50%;transform:translateX(-50%);background:#19100dd9;padding:8px 20px;border:1px solid #d4ac66;border-radius:4px;text-align:center;font-size:.82em;white-space:nowrap}
#warHUD .call{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;background:linear-gradient(transparent,#170c0988,transparent)}
#warHUD .call strong{font-size:clamp(36px,5.4vw,94px);font-family:Georgia,'Noto Serif CJK KR',serif;color:#ffe3a9;text-shadow:0 3px #a36936,0 6px #402617,0 8px 16px #150601}
#warHUD .call span{padding:9px 25px;border-block:1px solid #ffd9a5;background:#1b100bcb;color:#ffedd3;margin-top:17px;white-space:pre-line;line-height:1.65}
#warHUD .vignette{opacity:0;position:absolute;inset:-6%;background:radial-gradient(ellipse at center,transparent 44%,#f0090955 68%,#b40000 92%)}
#warHUD .fade{position:absolute;inset:0;background:#090604}
#warHUD .tag{position:absolute;top:0;left:0;height:5px;width:55px;border:1px solid #412318;background:#26160fbf;margin-left:-27px}
#warHUD .tag em{background:#ee6340}
#warHUD .tag.ready{box-shadow:0 0 8px #f90;border-color:#ffef9f}
#warHUD canvas{position:absolute;width:24%;height:auto;right:2%;top:33%}
`;
export function hud(n,front=false){
 const el=document.createElement('div');el.id='warHUD';
 const role=[tr('검객','Swordsman','סייף'),tr('방패병','Shield bearer','נושא מגן'),tr('창병','Spearman','נושא חנית'),tr('철퇴병','Mauler','לוחם אלה'),tr('척후병','Skirmisher','סייר')];
 const boss=tr('강도 두목','Bandit chief','ראש השודדים'),foes=tr('강도단','Raiders','שודדים');
 const menu=tr('J 길게 · 연속 공격　 좌클릭 길게 · 강타　 Q · 회전 강타　 E · 도약 강타　 Esc · 메뉴','Hold J · Combo   Hold click · Heavy   Q · Grand swing   E · Skyfall   Esc · Menu','החזקת J · רצף   לחיצת עכבר ארוכה · מכה חזקה   Q · סחרור   E · זינוק   Esc · תפריט');
 el.innerHTML='<style>'+css+'</style><div class="vignette"></div><section hidden><div class="panel" style="left:3%"><b></b>'+tr('다비드','David','דוד')+'<i><em></em></i><div class="cap"></div><i class="energy"><em></em></i></div><div class="panel" style="right:3%"><b></b><span></span><i><em></em></i><div class="cap"></div></div><div class="line">'+menu+'</div><canvas width="600" height="334"></canvas></section><div class="call"><strong></strong><span></span></div><div class="fade"></div>';
 const get=q=>el.querySelector(q),all=q=>el.querySelectorAll(q),panel=get('section'),bars=all('em'),nums=all('b'),caps=all('.cap'),enemy=get('.panel span'),red=get('.vignette'),fade=get('.fade'),card=get('.call'),canvas=get('canvas'),g=canvas.getContext('2d');
 const tags=Array.from({length:front?Math.min(n,18):n},()=>{const t=document.createElement('div');t.className='tag';t.innerHTML='<em></em>';panel.prepend(t);return t});
 const cached=[],pos=new Vector3(),energy=tr('필살기','Special','מכה מיוחדת'),ready=tr('필살기 준비 완료','Special ready','מכה מיוחדת מוכנה');
 function text(node,s){if(node.textContent!==s)node.textContent=s}
 document.querySelector('#gameScreen').append(el);document.body.classList.add('desertDuel');
 let comboTime=0,lastTitle,lastLine;
 function bar(node,value){
  if(node._fraction===value)return;
  node._fraction=value;node.style.width=value*100+'%';
 }
 return {el,fade,call(a='',b=''){
  if(panel.hidden&&a===lastTitle&&b===lastLine)return;
  lastTitle=a;lastLine=b;red.style.opacity=0;card.hidden=!a;panel.hidden=true;text(get('strong'),a);text(get('.call span'),b);
 },combo(k,line){
  if(!k){comboTime=0;canvas.style.opacity=0;return}
  comboTime=.82;
  if(cached[k]){g.clearRect(0,0,600,334);g.drawImage(cached[k],0,0);return}
  g.clearRect(0,0,600,334);g.save();g.translate(297,168);g.rotate(-.16);
  for(let j=0;j<44;j++){
   g.fillStyle=j%4?'#0f1c2b':'#1eafff';g.beginPath();
   const y=Math.random()*152-76,x=Math.random()*270-158;
   g.moveTo(x,y);g.lineTo(x+(Math.random()-.4)*410,y+Math.random()*41-17);g.lineTo(x+9,y+18);g.fill();
  }
  g.textAlign='center';g.lineJoin='round';g.font='italic 1000 89px "Noto Sans CJK KR",sans-serif';
  const s=tr(k+'단 콤보',k+' HIT',k+' ברצף');
  g.lineWidth=24;g.strokeStyle='#041323';g.strokeText(s,0,28,480);
  g.lineWidth=9;g.strokeStyle='#1171be';g.strokeText(s,0,28,480);
  const col=g.createLinearGradient(0,-45,0,40);col.addColorStop(0,'white');col.addColorStop(1,k===5?'#ffba36':'#70ebff');g.fillStyle=col;
  g.fillText(s,0,28,480);g.restore();
  const tile=cached[k]=document.createElement("canvas");tile.width=600;tile.height=334;tile.getContext("2d").drawImage(canvas,0,0);
 },draw(game,camera,dt,actors=game.foes){
  if(!card.hidden)card.hidden=true;if(panel.hidden)panel.hidden=false;
  const {h,foes:list,focus,kill}=game;
  const target=focus||list.find(a=>a.hp>0)||list[0];
  text(nums[0],h.hp+' / '+h.max);if(!front)text(nums[1],target.hp+' / '+target.max);
  text(caps[0],!front&&h.meter===100?ready+'  Q / E':energy+'  '+h.meter+'%');
  if(!front)text(caps[1],foes+'  '+kill+' / '+n);
  if(!front)text(enemy,target.id===0?boss:role[target.kind]);
  bar(bars[0],h.hp/h.max);bar(bars[1],h.meter/100);bar(bars[2],target.hp/target.max);
  comboTime=Math.max(0,comboTime-dt);canvas.style.opacity=Math.min(1,comboTime*5);
  canvas.style.transform='scale('+(1+Math.max(0,comboTime-.7)*2)+')';
  red.style.opacity=h.pain;red.style.transform='translateX('+Math.sin(game.time*89)*h.pain*2+'%)';
  const w=innerWidth,ht=innerHeight;let used=0;for(let idx=0;idx<actors.length;idx++){
   const a=actors[idx];if(a===h||front&&(!a.hp||!(a.bar>0)||a.rankHidden||(a.x-h.x)**2+(a.z-h.z)**2>275**2||used>=tags.length))continue;const t=tags[front?used++:a.id];if(!a.hp||(front&&!(a.bar>0))){if(!t.hidden)t.hidden=true;continue}pos.set(a.x,(a.ground||0)+a.y+(a.down&&a.y<3?29:a.height?76*a.height:77),a.z).project(camera);
   const hide=!a.hp||pos.z<0||pos.z>1||Math.abs(pos.x)>1||Math.abs(pos.y)>.88;
   if(t.hidden!==hide)t.hidden=hide;
   if(!hide){
    t.style.transform='translate3d('+Math.round(w*(1+pos.x)/2)+'px,'+Math.round(ht*(1-pos.y)/2)+'px,0)';
    if(front)t.firstChild.style.background=a.height?"#ee6340":"#81cded";bar(t.firstChild,a.hp/a.max);t.classList.toggle('ready',!front&&a.mode==='strike'&&a.phase<.67);
   }
  }
  if(front)for(;used<tags.length;used++)if(!tags[used].hidden)tags[used].hidden=true;
 },destroy(){el.remove();document.body.classList.remove('desertDuel')}};
}
