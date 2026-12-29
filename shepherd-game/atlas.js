import * as Wadi from "./westBank.js?v=3.40.0";
import {drawPlayer} from "./mapMarker.js?v=3.38.5";
import * as hills from "./northMap.js?v=3.42.0";
import * as R from "./travel.js?v=3.42.0";
import {peak,drawTrail} from "./wells.js?v=3.42.0";
const tr=s=>window.ShepherdI18n?.tr(s)??s;
const TAU=Math.PI*2;
export function pin(c,x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k);
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-2,-4,-7,-8,-7,-12);c.arc(0,-12,7,Math.PI,TAU);c.bezierCurveTo(7,-8,2,-4,0,0);
 c.fillStyle='#ba351d';c.strokeStyle='#fff2cb';c.lineWidth=1.8;c.stroke();c.fill();
 c.beginPath();c.arc(0,-12,2.6,0,TAU);c.fillStyle='#fff5cf';c.fill();c.restore();
}
export function well(c,x,y,r){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle='#fff2c7';c.fill();c.lineWidth=1.6;c.strokeStyle='#50321d';c.stroke();
 c.beginPath();c.arc(x,y,r*.64,0,TAU);c.fillStyle='#097e90';c.fill();
 c.beginPath();c.moveTo(x-r,y-r*.6);c.lineTo(x,y-r*1.45);c.lineTo(x+r,y-r*.6);
 c.stroke();
}
const {top,left,width,height}=hills.chart;
const middle={x:left+width/2,z:top+height/2};
const clamp=(t,a,b)=>Math.max(a,Math.min(b,t));
function compass(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/50,r/50);c.strokeStyle='#73411db0';
 for(const k of [35,42,47,50]){
  c.beginPath();c.arc(0,0,k,0,TAU);c.lineWidth=k===47?1.6:.7;c.stroke();
 }
 for(let j=0;j<48;j++){
  c.beginPath();c.moveTo(0,46);c.lineTo(0,j%6?43:38);c.stroke();c.rotate(TAU/48);
 }
 for(let j=0;j<8;j++){
  const tip=j%2?-27:-44;
  for(const side of [-1,1]){
   c.beginPath();c.moveTo(0,0);c.lineTo(side*6,-7);c.lineTo(0,tip);c.closePath();
   c.fillStyle=side<0?'#f5dca9':j?'#74411d':'#a5311d';c.fill();c.stroke();
  }
  c.rotate(TAU/8);
 }
 c.fillStyle='#623717';c.textAlign='center';c.font='bold 17px Georgia,serif';c.fillText('N',0,-55);
 c.beginPath();c.arc(0,0,5,0,TAU);c.fill();c.restore();
}
export function bindAtlas(mt,changed,previewCity){
 const by=id=>document.getElementById(id),box=by('worldPanel'),map=by('worldChart'),pause=by('pause');
 const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&!R.outside(p.x,p.z);
 const hero=()=>mt.tunnel?.outside||mt.player?.position;
 let titlePin=false,fromPause=false,frame=0,zoom=1,cx=middle.x,cz=middle.z;
 let w=1,h=1,fit=1,scale=1;
 const X=x=>w/2+(x-cx)*scale,Y=z=>h/2+(z-cz)*scale;
 const point=(a,b)=>({x:cx+(a-w/2)/scale,z:cz+(b-h/2)/scale});
 const local=e=>{const r=map.getBoundingClientRect();return {a:e.clientX-r.left,b:e.clientY-r.top}};
 function limit(){
  scale=zoom*fit;
  // Keep the whole landmass centred while it fits. At higher zoom allow
  // any point, including the riverbank, to move clear of the edge tools.
  const k=clamp((zoom-1)*2.4,0,1);
  cx=clamp(cx,middle.x-k*width/2,middle.x+k*width/2);
  cz=clamp(cz,middle.z-k*height/2,middle.z+k*height/2);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
 function size(){
  if(box.classList.contains('hidden'))return;
  const rect=map.getBoundingClientRect();w=rect.width;h=rect.height;
  if(!w||!h)return;
  fit=Math.min((h-12)/height,(w-60)/width);
  const mobile=document.body.classList.contains('mobile-device');
  const dpr=Math.min(window.devicePixelRatio||1,mobile?1.65:2,(mobile?1260:1980)/w,(mobile?950:1400)/h);
  const pw=Math.round(w*dpr),ph=Math.round(h*dpr);
  if(map.width!==pw||map.height!==ph){map.width=pw;map.height=ph}
  limit();schedule();
 }
 function draw(){
  frame=0;
  if(box.classList.contains('hidden')||!w||!h)return;
  const c=map.getContext('2d');
  c.setTransform(map.width/w,0,0,map.height/h,0,0);c.clearRect(0,0,w,h);
  const u=clamp(h/570,.68,1.25),p=hero(),px=p&&X(p.x),py=p&&Y(p.z);
  const me=valid(p)&&px>=0&&py>=0&&px<=w&&py<=h;
  if(!mt.cityChart&&previewCity)mt.cityChart=previewCity();
  c.save();c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-cx,-cz);
  hills.paint(c,cx,cz,w/2/scale,h/2/scale);
  if(mt.cityChart&&Math.abs(cx)<3800+w/2/scale&&Math.abs(cz)<3800+h/2/scale)
   c.drawImage(mt.cityChart,-3800,-3800,7600,7600);
  c.restore();
  const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();c.lineWidth=1.3;c.strokeStyle='#fff2c1';c.stroke()};
  c.strokeStyle='#754221';c.lineWidth=2*u;c.setLineDash([4*u,4*u]);c.beginPath();
  drawTrail(c,mt.wells,X,Y);c.setLineDash([]);
  for(const a of mt.wells||[])well(c,X(a.x),Y(a.z),5*u);
  c.fillStyle='#69371c';c.beginPath();c.moveTo(X(peak.x),Y(peak.z)-8*u);c.lineTo(X(peak.x)+7*u,Y(peak.z)+4*u);c.lineTo(X(peak.x)-7*u,Y(peak.z)+4*u);c.fill();
  for(const site of hills.sites)if(site.id||scale>.026)dot(X(site.x),Y(site.z),(site.id?5:3)*u,site.id?"#863514":"#445b26");
  if(scale>.061)for(const pen of hills.pens)dot(X(pen.x),Y(pen.z),4,"#244781");
  if(mt.jericho){
   const {x,z,rx,rz}=mt.jericho;
   c.save();c.strokeStyle='#7f4f30';c.lineWidth=Math.max(1,2*u);c.setLineDash([4,2]);
   c.beginPath();c.ellipse(X(x),Y(z),rx*scale,rz*scale,0,0,TAU);c.stroke();c.restore();
  }
  const mark=clamp(u,.8,1.2);
  const occupied=[];
  function reserve(x,y,a,b){occupied.push([x,y,a,b])}
  if(me)reserve(px,py,22*mark,22*mark);
  c.textAlign='center';c.lineJoin='round';c.textBaseline='middle';
  if(valid(mt.airHold)){
    const x=X(mt.airHold.x),y=Y(mt.airHold.z);
    flockBadge(c,x,y);reserve(x,y,13,13);
  }
  if(valid(mt.spottedCamp)){
   const x=X(mt.spottedCamp.x),y=Y(mt.spottedCamp.z);
   c.save();c.translate(x,y);c.fillStyle='#ffe16f';c.strokeStyle='#683409';c.lineWidth=2;
   c.beginPath();c.moveTo(-9,6);c.lineTo(0,-8);c.lineTo(9,6);c.closePath();c.stroke();c.fill();
   c.beginPath();c.moveTo(0,-2);c.lineTo(0,6);c.stroke();c.restore();reserve(x,y,12,12);
  }
  if(valid(mt.pin)){pin(c,X(mt.pin.x),Y(mt.pin.z),1.25*u);reserve(X(mt.pin.x),Y(mt.pin.z)-11*u,9*u,12*u)}
  if(me){
    // The minimap turns with the camera. Rotate the same sprite instead
    // on the north-up chart, using the last outdoor heading in a tunnel.
    drawPlayer(c,px,py,Math.PI-(mt.miniView?.yaw??mt.player?.rotation?.y??Math.PI),mark);
    const name=tr('내 위치'),fs=Math.max(11,14*u);
    c.font='bold '+fs+'px Georgia,serif';
    const width=c.measureText(name).width+fs*1.5;
    const lx=clamp(px,width/2+2,w-width/2-2),ly=py+(py<55*mark?1:-1)*(23*mark+fs);
    c.fillStyle='#123962';c.strokeStyle='#fff1c8';c.lineWidth=1.5;c.beginPath();
    if(c.roundRect)c.roundRect(lx-width/2,ly-fs*.86,width,fs*1.72,fs*.56);
    else c.rect(lx-width/2,ly-fs*.86,width,fs*1.72);
    c.fill();c.stroke();c.fillStyle='#fffbed';c.fillText(name,lx,ly);
    reserve(lx,ly,width/2,fs);
  }
  if(w>h*1.06&&zoom<1.25)compass(c,w*.129,h*.25,Math.min(61,h*.099));
  if(zoom>1.1&&w>380){
   const nh=clamp(h*.27,75,166),k=nh/height,nw=width*k;
   const a=12,b=12;
   if(!me||px>a+nw+28||py>b+nh+48){
    c.save();c.translate(a,b);c.fillStyle='#efd6a7ee';c.strokeStyle='#603d1c';c.lineWidth=1.4;
    c.fillRect(-3,-3,nw+6,nh+6);c.strokeRect(-3,-3,nw+6,nh+6);
    c.beginPath();c.rect(0,0,nw,nh);c.clip();
    c.save();c.scale(k,k);c.translate(-left,-top);hills.paint(c,middle.x,middle.z,width/2,height/2);c.restore();
    const x=(cx-left-w/2/scale)*k,y=(cz-top-h/2/scale)*k;
    const l=w*k/scale,t=h*k/scale;
    c.fillStyle='#fff7ce59';c.fillRect(x,y,l,t);c.strokeStyle='#8c291b';c.strokeRect(x,y,l,t);
    if(valid(p))dot((p.x-left)*k,(p.z-top)*k,3,'#0073d8');
    c.restore();reserve(a+nw/2,b+nh/2,nw/2+6,nh/2+6);
   }
  }
  reserve(w-24,h/2,23,88);
  function label(s,x,z,sz=15,offset=0,region=false){
    const tx=X(x),ty=Y(z),name=tr(s),fs=Math.max(10.5,sz*u);
    if(tx< -25||tx>w+25||ty< -14||ty>h+14)return;
    c.font='bold '+fs+'px Georgia,"Noto Serif CJK KR",serif';
    const half=Math.min(c.measureText(name).width/2,w*.17),gap=half+9*u;
    const options=offset?[[offset*gap,0],[-offset*gap,0],[0,-fs-5],[0,fs+6]]:[[0,0],[0,-fs-6],[0,fs+6],[gap,0],[-gap,0]];
    // At the summit the player marker covers the mountain symbol.
    // Keep the destination name legible beside it on narrow screens.
    if((s==='아자젤 산'||s==='엔 게디'||s==='마짜다')&&me&&Math.hypot(px-tx,py-ty)<48){
      const side=half+29*mark+3;
      options.push([px-tx-side,py-ty],[px-tx+side,py-ty],[px-tx,py-ty+fs+26*mark]);
    }
    for(const [dx,dy] of options){
      const a=tx+dx,b=ty+dy;
      if(a<half+1||a>w-half-1||b<fs*.6||b>h-fs*.6)continue;
      if(occupied.some(([l,t,r,d])=>Math.abs(l-a)<r+half+4&&Math.abs(b-t)<d+fs*.64+2))continue;
      c.lineWidth=Math.max(2.6,3.7*u);c.strokeStyle='#f6e0b1';c.fillStyle=region?'#593a20':'#392315';
      c.strokeText(name,a,b,half*2+1);c.fillText(name,a,b,half*2+1);reserve(a,b,half,fs*.55);return true;
    }
  }
  label('예루샬라임',0,-1250,18,-1);
  label('유대 광야',5350,1070,20,0,true);
  label('쇼므론 산지',5100,-14220,19,0,true);
  label('키네레트(갈릴리) 호수',9530,-33900,16,1);
  const seaZ=clamp(cz,5700,22000),sea=hills.banks(seaZ);
  label('엔 게디',Wadi.gedi.x,Wadi.gedi.z,15,-1);
  label('마짜다',Wadi.masada.x,Wadi.masada.z,15,-1);
  if(scale>.11){label('다비드의 동굴',Wadi.lip.x,Wadi.lip.z,13,-1);label('다비드 폭포',Wadi.cascade.x,Wadi.cascade.z,13,-1)}
  label('사해',(sea.left+sea.right)/2,seaZ,19,1);
  for(const site of hills.sites)if(site.id||site.name==='베이트 엘')
    label(site.name,site.x,site.z,15,-1);
  // Show the river name once, attached to the visible reach.
  for(const z of [clamp(cz,-30000,-9800),-21000,-7820,-28000,-13520,-3200]){
    const bank=hills.banks(z);
    if(label('야르덴 강',bank.right,z,15,1))break;
  }
  if(mt.jericho)label('예릭호',mt.jericho.x,mt.jericho.z,15,1);
  if(scale>.009)label('아자젤 산',peak.x,peak.z,14,-1);
  if(scale>.014)for(const site of hills.sites)if(!site.id&&site.name!=='베이트 엘')label(site.name,site.x,site.z,13,1);
  if(scale>.02){label('올리브산',3900,-2490,15);label('키드론 골짜기',2430,-180,13);label('쉴로악흐',-1370,2550,13)}
  by('mapPlus').disabled=zoom>=18;by('mapMinus').disabled=zoom<=1;
 }
 function toggle(e){
  e.preventDefault();e.stopPropagation();
  const {a,b}=local(e),p=point(a,b);
  if(!mt.pin&&!valid(p))return;
  mt.pin=mt.pin?null:p;if(!mt.player)titlePin=true;
  changed();schedule();
 }
 function reset(){zoom=1;cx=middle.x;cz=middle.z;limit();schedule()}
 function focus(k,a=w/2,b=h/2,target=point(a,b)){
   zoom=clamp(k,1,18);scale=fit*zoom;
   cx=target.x-(a-w/2)/scale;cz=target.z-(b-h/2)/scale;limit();schedule();
 }
 const touches=new Map();
 let drag=null,touch=0;
 function pair(){
   const [p,q]=touches.values();
   return {a:(p.a+q.a)/2,b:(p.b+q.b)/2,r:Math.max(1,Math.hypot(p.a-q.a,p.b-q.b))};
 }
 map.addEventListener('pointerdown',e=>{
   if(e.button!==0||touches.size>=2)return;
   map.setPointerCapture?.(e.pointerId);
   const pos=local(e);touches.set(e.pointerId,pos);
   drag={...pos,cx,cz};
   if(touches.size===2){
    const {a,b,r}=pair();drag={zoom,r,anchor:point(a,b),moved:true};
   }
 });
 map.addEventListener('pointermove',e=>{
   if(!drag||!touches.has(e.pointerId))return;
   const pos=local(e);touches.set(e.pointerId,pos);
   if(touches.size===2){
    const {a,b,r}=pair();focus(drag.zoom*r/drag.r,a,b,drag.anchor);return;
   }
   const dx=pos.a-drag.a,dy=pos.b-drag.b;
   if(!drag.moved&&Math.hypot(dx,dy)<5)return;
   drag.moved=true;cx=drag.cx-dx/scale;cz=drag.cz-dy/scale;limit();schedule();
 });
 function release(e){
   if(!touches.delete(e.pointerId))return;
   if(e.pointerType!=='mouse'){
    touch=performance.now()+650;
    if(e.type==='pointerup'&&!drag?.moved)toggle(e);
   }
   drag=touches.size?{...touches.values().next().value,cx,cz,moved:true}:null;
 }
 for(const kind of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(kind,release);
 map.addEventListener('contextmenu',e=>{e.preventDefault();if(!touches.size&&performance.now()>touch)toggle(e)});
 map.addEventListener('wheel',e=>{
   e.preventDefault();const {a,b}=local(e);focus(zoom*Math.exp(-Math.sign(e.deltaY)*.22),a,b);
 },{passive:false});
 by('mapPlus').onclick=()=>focus(zoom*1.65);
 by('mapMinus').onclick=()=>focus(zoom/1.65);
 by('mapFit').onclick=reset;
 by('mapMe').onclick=()=>{if(valid(hero()))focus(Math.max(5,zoom),w/2,h/2,hero())};
 by('openWorld').onclick=()=>open(false);
 by('pauseWorld').onclick=()=>open(true);
 function open(paused){
  fromPause=paused;drag=null;touches.clear();
  if(paused)pause.classList.add('hidden');
  else document.body.classList.add('title-settings-open');
  box.classList.remove('hidden');
  const lang=window.ShepherdI18n?.getLanguage()||'ko',coarse=matchMedia('(pointer:coarse)').matches;
  const [plus,minus,gesture]=({
   ko:['확대','축소','두 손가락으로 확대·축소'],
   en:['Zoom in','Zoom out','Pinch to zoom'],
   he:['הגדלה','הקטנה','שינוי גודל בשתי אצבעות']
  })[lang]||['+','−',''];
  for(const [id,title] of [['mapPlus',plus],['mapMinus',minus],['mapFit',tr('전체 맵')],['mapMe',tr('내 위치')]]){
    by(id).title=title;by(id).setAttribute('aria-label',title);
  }
  by('mapMe').hidden=!valid(hero());
  by('atlasHint').textContent=coarse?tr('지도를 탭하여 핀 설정 · 다시 탭하여 해제')+' · '+gesture:
    tr('우클릭으로 핀 설정 · 어디서든 다시 우클릭하면 해제')+' · '+tr('드래그로 이동 · 휠로 확대 및 축소');
  size();reset();by('closeWorld').focus({preventScroll:true});
 }
 by('closeWorld').onclick=()=>{box.classList.add('hidden');
  if(fromPause)pause.classList.remove('hidden');
  else document.body.classList.remove('title-settings-open');
  by(fromPause?'pauseWorld':'openWorld').focus()};
 window.addEventListener('resize',size);
 if(window.ResizeObserver)new ResizeObserver(size).observe(map);
 hills.relief().addEventListener('load',schedule,{once:true});
 return {valid,keepTitle:()=>{const v=titlePin;titlePin=false;return v}};
}

export function flockBadge(c,x,y){
 c.save();c.translate(x,y);c.fillStyle='#174f58';c.strokeStyle='#fbdda2';c.lineWidth=1.5;
 c.beginPath();c.arc(0,0,10,0,TAU);c.fill();c.stroke();
 c.fillStyle='#fff4d1';
 for(const [x,y] of [[-3,0],[0,-2],[2,0],[0,2]]){c.beginPath();c.arc(x,y,3.5,0,TAU);c.fill()}
 c.fillStyle='#62452f';c.beginPath();c.ellipse(4,1,2.4,3.5,-.32,0,TAU);c.fill();
 c.restore()
}
