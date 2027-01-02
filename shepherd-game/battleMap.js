// Both wars use +Z as yaw zero. Screen right is the camera's local +X,
// not world east. Keep the compass, marker, arrow and terrain in one basis.
const {sin,cos,PI,abs,min,max,hypot,atan2}=Math;
export function projectMap(dx,dz,yaw){
 return [-dx*cos(yaw)+dz*sin(yaw),-dx*sin(yaw)-dz*cos(yaw)]
}
export function mapEdge(dx,dy,w,h){
 const k=max(1,abs(dx)/w,abs(dy)/h);
 return [dx/k,dy/k,k>1]
}
export function fitScale(w,h,x,z,yaw){
 return min(w/(abs(cos(yaw))*x+abs(sin(yaw))*z),h/(abs(sin(yaw))*x+abs(cos(yaw))*z))
}
export function alertLight(age,reduced=false){
 if(age<0||age>=4.2)return 0;
 return reduced?.92:.10+.90*(.5+.5*cos(2*PI*(age/1.4-.28)))
}
const navy='#101b20',gold='#ffda69',ice='#6cfbff',ally='#78bdff',foe='#ff7965';
// One red Magen David for the map, legend and protection orders. Drawing
// the two outlines explicitly avoids font fallback and emoji recolouring.
const magen='M0 -9.6 L8.314 4.8 H-8.314 Z M0 9.6 L8.314 -4.8 H-8.314 Z';
const red='#e51128',paper='#fff8e9';
const badge='<svg class="magen" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="11.5" fill="'+paper+'" stroke="'+navy+'"/><path d="'+magen+'" fill="none" stroke="'+red+'" stroke-width="1.65" stroke-linejoin="round"/></svg>';
const css=`
@media(prefers-reduced-motion:no-preference){
 .battleNav.expanded{animation:openBattleMap .24s ease-out}
 .battleNav:not(.expanded){animation:returnBattleMap .18s ease-out}
 @keyframes openBattleMap{from{opacity:.24;transform:translate(-50%,-50%) scale(.93)}}
 @keyframes returnBattleMap{from{opacity:.4;transform:scale(.96)}}
}
:is(#tirzaHud,#warHUD) .battleNav{position:absolute;left:max(1.6%,env(safe-area-inset-left));bottom:max(6%,4.65em);width:min(24vw,44vh,410px);font:700 clamp(11px,1.02vw,17px)/1.25 system-ui;color:#fff7db;box-sizing:border-box;pointer-events:none;overflow:hidden;text-shadow:none;z-index:2;direction:ltr}
:is(#tirzaHud,#warHUD) .battleNav canvas{display:block;position:static;width:100%;height:auto;box-sizing:border-box;border:none;background:none;box-shadow:none}
:is(#tirzaHud,#warHUD) .battleNav .bearing{display:flex;align-items:center;gap:.5em;padding:.48em .6em;border-top:1px solid #ebc16a6b;font-variant-numeric:tabular-nums}
.battleNav .bearing svg{width:1.85em;height:1.85em;flex:none;fill:#ffda69}
.battleNav .bearing span{flex:1;min-width:0;overflow-wrap:anywhere}
.battleNav .bearing strong{display:block;font-size:1.06em;color:#ffdc7d}
.battleNav .bearing small{font-size:.9em;color:#f6f5df;font-weight:600}
.battleNav.expanded .bearing.hot{background:#592415}
:is(#tirzaHud,#warHUD) .battleNav:not(.expanded) .bearing{border:0;background:transparent;text-shadow:0 1px 2px #090b0a,0 0 4px #090b0a,0 0 1px #090b0a}
.battleNav:not(.expanded) .bearing svg{filter:drop-shadow(0 1px 2px #080702)}
.battleNav:not(.expanded) .bearing.hot strong{color:#ffbd95}
.battleNav .bearing output{white-space:nowrap;color:#fff;font-weight:800}
.battleNav .key{display:none}
:is(#tirzaHud,#warHUD) .battleNav.expanded{inset:50% auto auto 50%;width:min(86vw,113vh);transform:translate(-50%,-50%);z-index:3;font-size:clamp(12px,1.18vw,19px);border:1px solid #ddc188ab;border-radius:6px;background:#10191bfa;box-shadow:0 0 0 100vmax #0309087a}
.battleNav.expanded .key{display:flex;justify-content:space-evenly;gap:.45em;padding:.55em;border-bottom:1px solid #ddc1886b;color:#fff2d8}
.battleNav .key span{white-space:nowrap}
.battleNav .magen{vertical-align:middle;margin-inline-end:.36em;width:1.52em;height:1.52em}
.battleNav .bearing svg.magen{width:1.46em;height:1.46em;margin:0}
.battleNav .key span[data-icon]::before{content:attr(data-icon);color:var(--pin);margin-inline-end:.33em}
#warHUD .battleNav:not(.expanded){left:max(2%,env(safe-area-inset-left));bottom:calc(3% + 3.75em + 14px);width:min(22vw,36vh,310px)}
#warHUD .battleNav:not(.expanded) .bearing small{display:none}
#warHUD .battleNav:not(.expanded) .bearing svg{width:1.35em;height:1.35em}
#warHUD .battleNav:not(.expanded) .bearing{padding:.34em .5em}
@media(max-height:550px),(pointer:coarse){
 #warHUD .battleNav:not(.expanded){width:min(24vw,36vh);font-size:10px}
 #warHUD .battleNav:not(.expanded) .bearing{gap:.22em;padding:.25em}
 #warHUD .battleNav:not(.expanded) .bearing strong{font-size:1em}
}
@media(max-aspect-ratio:1/1){
 #warHUD .battleNav:not(.expanded){width:34vw}
}
/* Place the minimap just above the movement pad, clear of its hit area. */
#warHUD.touchWar .battleNav:not(.expanded){bottom:calc(var(--pad-bottom,8%) + min(30vh,19vw) + 7px)}
@media(orientation:landscape){
 #warHUD.touchWar{--pad-bottom:max(4%,env(safe-area-inset-bottom))}
 #warHUD.touchWar .pad{bottom:var(--pad-bottom)}
}
@media(max-height:500px){
 :is(#tirzaHud,#warHUD) .battleNav.expanded{width:101vh;font-size:11px}
}`;
export function battleMap(el,tr,local=false){
 const holder=document.createElement('div');holder.className='battleNav';holder.hidden=true;
 holder.innerHTML='<style>'+css+'</style><div class="key"></div><canvas></canvas><div class="bearing" hidden><svg viewBox="-14 -14 28 28" aria-hidden="true"><path d="M0 -13 L10 6 2 2 2 12 -2 12 -2 2 -10 6Z"/></svg><span dir="auto"><strong></strong><small></small></span><output></output></div>';
 el.append(holder);
 const get=q=>holder.querySelector(q),canvas=get('canvas'),c=canvas.getContext('2d'),strip=get('.bearing'),arrow=get('svg'),name=get('strong'),why=get('small'),range=get('output');
 const lang=tr('ko','en','he'),north=tr('북','N','צ'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const me=tr('다비드','David','דוד'),objective=tr('목표','Objective','יעד');
 const legend=[['▲',ice,me],['◆',gold,objective],['●',ally,tr('아군','Allies','שלנו')],['●',foe,tr('적군','Enemy','אויב')],
  [null,red,local?tr('보호','Protect','להגנה'):tr('수레','Carts','עגלות')],['♛','#ffc5af',tr('수장','Chief','מפקד')]];
 for(const [icon,color,label] of legend){
  const span=document.createElement('span');span.textContent=label;
  if(icon){span.style.setProperty('--pin',color);span.dataset.icon=icon}
  else span.insertAdjacentHTML('afterbegin',badge);
  get('.key').append(span)
 }
 const star=new Path2D(magen);
 arrow.insertAdjacentHTML('afterend',badge);
 const orderBadge=arrow.nextElementSibling;
 canvas.setAttribute('aria-label',tr('전장 지도 · 위가 정면','Battle map · Facing up','מפת הקרב · כיוון המבט למעלה'));
 let big=null,w,h,unit,yaw,sn,cs,cx,cz,scale,px,py,pulse,prev=-1,oldTarget,oldHot;
 const X=p=>w/2+(-(p.x-cx)*cs+(p.z-cz)*sn)*scale;
 const Y=p=>h/2-((p.x-cx)*sn+(p.z-cz)*cs)*scale;
 function ready(t,a,expand,focus,hot){
  // Present turns with the matching 3D frame. An independent 30 Hz
  // throttle made the map advance in jumps at high display rates.
  const interval=abs(a-yaw)>.0008?0:alerts.size&&!reduced?.052:.089;
  if(!dirty&&prev>=0&&big===expand&&oldTarget===focus&&oldHot===hot&&t>=prev&&t-prev<interval)return false;
  dirty=false;prev=t;oldTarget=focus;oldHot=hot;
  if(big!==expand){
   big=expand;holder.classList.toggle('expanded',big);
   w=big?960:local?246:300;h=big?576:local?132:180;
   unit=big?1.25:2;
   canvas.width=w*unit;canvas.height=h*unit
  }
  holder.hidden=false;yaw=a;sn=sin(yaw);cs=cos(yaw);pulse=reduced?.5:.5+.5*sin(t*4);
  return true
 }
 function ring(x,y,r,color,width,fill){
  c.beginPath();c.arc(x,y,r,0,2*PI);
  if(fill){c.fillStyle=fill;c.fill()}
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 const occupied=[];
 function begin(hero,center,zoom,background){
  cx=center.x;cz=center.z;scale=zoom;px=X(hero);py=Y(hero);
  c.setTransform(unit,0,0,unit,0,0);c.lineJoin='round';c.lineCap='round';
  // Only the overview has a solid backing. Clear old pins on every turn.
  if(big){c.fillStyle='#182629';c.fillRect(0,0,w,h)}
  else c.clearRect(0,0,w,h);
  if(background){
   c.save();c.translate(w/2,h/2);c.transform(-cs*scale,-sn*scale,sn*scale,-cs*scale,0,0);
   const {tile,left,top,width,height}=background;
   c.drawImage(big?tile:background.overlay,left-cx,top-cz,width,height);
   c.strokeStyle='#eedaa855';c.lineWidth=1/scale;c.strokeRect(left-cx,top-cz,width,height);c.restore()
  }
  c.strokeStyle=big?'#c3ebd911':'#fff9da22';c.lineWidth=1;c.beginPath();
  const spacing=big?48:30;
  for(let x=w/2%spacing;x<w;x+=spacing){c.moveTo(x,0);c.lineTo(x,h)}
  for(let y=h/2%spacing;y<h;y+=spacing){c.moveTo(0,y);c.lineTo(w,y)}
  c.stroke();
  if(!big){
   ring(px,py,local?42:57,'#bde9e638',1);
   ring(px,py,local?83:114,'#bde9e623',1)
  }
  occupied.length=0;occupied.push([px-24,py-24,px+24,py+24],[0,0,54,54]);
 }
 function glyph(x,y,s,color,size){
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px system-ui, sans-serif';
  c.strokeStyle='#0a171b';c.lineWidth=big?4:3;c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)
 }
 function mark(p,s,color,size=big?21:16){
  const x=X(p),y=Y(p);
  if(x<5||x>w-5||y<5||y>h-5||!big&&hypot(x-px,y-py)<13)return;
  glyph(x,y,s,color,size);
  if(big)occupied.push([x-9,y-10,x+9,y+10])
 }
 // Reserve a single clear marker when escorts or carts overlap. The
 // selected unit keeps its exact position and its gold target ring.
 const pins=[];
 let protectedTarget=false;
 function protect(points,target){
  pins.length=0;protectedTarget=points.includes(target);
  const radius=big?13:local?11:10;
  function add(p){
   if(!p.hp||p.boarded)return;
   const x=X(p),y=Y(p);
   if(x<5||x>w-5||y<5||y>h-5||hypot(x-px,y-py)<radius+12)return;
   for(const pin of pins)if(hypot(x-pin.x,y-pin.y)<radius*1.85)return;
   pins.push({x,y,radius});
   if(big)occupied.push([x-radius,y-radius,x+radius,y+radius])
  }
  if(protectedTarget)add(target);
  for(const p of points)if(p!==target)add(p)
 }
 function drawStar(x,y,radius){
  c.save();c.translate(x,y);c.scale(radius/12,radius/12);
  ring(0,0,11.5,navy,1,paper);
  c.lineWidth=1.65;c.strokeStyle=red;c.stroke(star);c.restore()
 }
 function dot(p,friendly,count=1){
  const x=X(p),y=Y(p);
  if(x<=2||x>=w-2||y<=2||y>=h-2)return;
  ring(x,y,(big?2.6:2.5)+min(2,count*.045),navy,big?.85:1.4,friendly?ally:foe)
 }
 function tag(p,s,color='#ffebbc',prime=false){
  const x=X(p),y=Y(p),size=prime?18:15;
  c.font='bold '+size+'px system-ui, sans-serif';
  const r=c.measureText(s).width/2+6;
  const gap=alerts.has(p)?44:25;
  for(const [a,b] of [[0,-gap],[0,gap],[1,0],[-1,0],[1,-gap],[-1,gap],[0,-55],[0,55],[1,gap],[-1,-gap]]){
   const tx=min(w-r-5,max(r+5,x+a*(r+gap-10))),ty=y+b;
   if(ty<15||ty>h-15||occupied.some(([l,t,rgt,bot])=>tx+r>l&&tx-r<rgt&&ty+12>t&&ty-12<bot))continue;
   occupied.push([tx-r,ty-12,tx+r,ty+12]);
   c.strokeStyle='#eddca770';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();
   c.fillStyle='#101b20ce';c.fillRect(tx-r,ty-11,r*2,22);glyph(tx,ty,s,color,size);return
  }
 }
 function compass(offset=0,flip=false){
  const r=big?22:15,x=flip?w-r-7:r+7,y=r+7;
  const a=yaw-PI+offset;
  ring(x,y,r,'#ffe5ae88',1,'#101b20e6');
  c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#fff2bb';
  c.beginPath();c.moveTo(0,-r+1);c.lineTo(-4,-r*.51);c.lineTo(4,-r*.51);c.closePath();c.fill();c.restore();
  glyph(x,y,north,'#fff6dd',big?15:10)
 }
 // Use the battle clock. Opening the overview does not start another pulse,
 // and the pulse freezes with the game when the menu is open.
 const alerts=new Map();let dirty=false;
 function alert(point,t){
  if(!Number.isFinite(point?.x)||!Number.isFinite(point.z))return;
  if(t-(alerts.get(point)??-Infinity)<2.7)return;
  if(alerts.size>=6)alerts.delete(alerts.keys().next().value);
  alerts.set(point,t);dirty=true
 }
 function warnings(){
  let topLeft=false;
  for(const [point,start] of alerts){
   const age=prev-start,light=alertLight(age,reduced);
   if(light===0||point.boarded||point.n===0){alerts.delete(point);continue}
   const dx=X(point)-px,dy=Y(point)-py;
   const [u,v,out]=big?[dx,dy,false]:mapEdge(dx,dy,w/2-19,h/2-19);
   const x=px+u,y=py+v;
   if(x<58&&y<58)topLeft=true;
   // A protected civilian can stand almost on top of David. Keep the
   // red rim outside the cyan beacon instead of painting it underneath.
   const nearby=hypot(u,v)<(big?30:22);
   const base=nearby?(big?39:27):big?22:out?13:local?13:16;
   const r=base+(reduced?0:light*(big?5:3));
   const halo=c.createRadialGradient(x,y,0,x,y,r+10);
   halo.addColorStop(0,'#fa170914');halo.addColorStop(.48,'#ff2b1d36');
   halo.addColorStop(r/(r+10),'#ff2010e8');halo.addColorStop(1,'#ff240000');
   c.save();c.globalAlpha=light;c.fillStyle=halo;c.fillRect(x-r-10,y-r-10,2*r+20,2*r+20);
   ring(x,y,r,'#860c09',big?6:4.5);ring(x,y,r,'#ff5445',big?4:3);ring(x,y,r-1,'#ffdbb4',1);
   c.restore()
  }
  return topLeft
 }
 function finish(hero,target,meters=1,offset=0){
  let flip=warnings();strip.hidden=!target;
  orderBadge.style.display=protectedTarget?'block':'none';
  if(target){
   const {point,title,action,hot}=target;
   const dx=X(point)-px,dy=Y(point)-py,angle=atan2(dx,-dy);
   const distance=hypot(point.x-hero.x,point.z-hero.z)/meters;
   const [vx,vy,out]=big?[dx,dy,false]:mapEdge(dx,dy,w/2-15,h/2-15);
   const n=hypot(vx,vy),x=px+vx,y=py+vy,r=big?14:10;
   flip=flip||x<52&&y<52;
   strip.classList.toggle('hot',!!hot);
   arrow.style.transform='rotate('+angle+'rad)';arrow.style.visibility=distance<.55?'hidden':'';
   if(name.textContent!==title)name.textContent=title;
   if(why.textContent!==action)why.textContent=action;
   const number=distance<.55?tr('도착','Here','כאן'):Math.round(distance)+(lang==='he'?' מ׳':' m');
   if(range.textContent!==number)range.textContent=number;
   if(n>r+14){
    c.save();c.translate(px,py);c.rotate(angle);c.beginPath();c.moveTo(0,-14);c.lineTo(0,-n+r);
    c.strokeStyle='#3c290c';c.lineWidth=big?5:4;c.stroke();
    c.setLineDash([5,5]);c.strokeStyle=gold;c.lineWidth=big?3:2.4;c.stroke();c.restore()
   }
   if(n>(big?32:24)){
    c.save();c.translate(x,y);c.rotate(out?angle:0);
    if(out){
     c.fillStyle=gold;c.strokeStyle='#261a0d';c.lineWidth=2;
     c.beginPath();c.moveTo(0,-13);c.lineTo(11,8);c.lineTo(0,4);c.lineTo(-11,8);c.closePath();c.stroke();c.fill()
    }else{
     ring(0,0,r+3*pulse+(protectedTarget?2:0),gold,2,'#332509a0');
     if(!protectedTarget)glyph(0,0,'◆',gold,r*1.37)
    }
    c.restore()
   }else{
    const rr=(big?29:21)+pulse*2;
    ring(px,py,rr,gold,1.6);
    if(distance>=.55){
     c.save();c.translate(px,py);c.rotate(angle);c.fillStyle=gold;c.strokeStyle='#3b2a0d';c.lineWidth=2;
     c.beginPath();c.moveTo(0,-rr-8);c.lineTo(-7,-rr+4);c.lineTo(7,-rr+4);c.closePath();c.stroke();c.fill();c.restore()
    }
   }
  }
  for(const pin of pins)drawStar(pin.x,pin.y,pin.radius);
  compass(offset,flip);
  // Paint last, above crowds, labels, even when standing on the target.
  const r=big?18:local?12:13;
  c.save();c.translate(px,py);
  const halo=c.createRadialGradient(0,0,1,0,0,r*2.25);
  halo.addColorStop(0,'#ebffff');halo.addColorStop(.42,'#0fe5fece');halo.addColorStop(1,'#00e5ff00');
  c.fillStyle=halo;c.fillRect(-r*2.3,-r*2.3,r*4.6,r*4.6);
  ring(0,0,r+2*pulse,ice,2.2,'#032837eb');
  c.beginPath();c.moveTo(0,-r-4);c.lineTo(r*.76,r*.61);c.lineTo(0,r*.26);c.lineTo(-r*.76,r*.61);c.closePath();
  c.strokeStyle='#003d53';c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.fill();c.restore()
 }
 return {holder,ready,begin,mark,protect,dot,tag,finish,alert,clearAlerts:()=>alerts.clear(),get width(){return w},get height(){return h}}
}
