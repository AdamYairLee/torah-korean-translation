import * as hills from "./northMap.js?v=3.26.0";
import * as R from "./travel.js?v=3.26.0";
import * as geo from "./geography.js?v=3.26.0";
import {peak,trail} from "./wells.js?v=3.26.0";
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
let relief;
function terrain(){
 const bmp=document.createElement('canvas'),w=bmp.width=840,h=bmp.height=480;
 const g=bmp.getContext('2d'),a=g.createImageData(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=4*(j*w+i),x=(i+.5)*R.unit-3800,z=(j+.5)*R.unit-3800;
  if(x<3800&&z>3800)continue;
  const y=geo.ground(x,z),d=geo.ground(x+36,z+36)-geo.ground(x-36,z-36);
  const ink=Math.max(-50,Math.min(38,d*.75))+Math.sin(i*83.1+j*273.2)*4;
  const salt=x>14900?R.shore(x,z):900;
  let color=salt<0?[66,137,146]:salt<150&&z>520?[249,232,195]:
   x<3800?[199,187,131]:[218,176,116];
  const tone=salt<0?Math.max(-18,y-R.level)*.9:ink+(Math.abs(y/100-Math.round(y/100))<.038?-14:0);
  for(let v=0;v<3;v++)a.data[k+v]=color[v]+tone;
  a.data[k+3]=255;
 }
 g.putImageData(a,0,0);return bmp;
}
export function bindAtlas(mt,changed,previewCity){
 const by=id=>document.getElementById(id),box=by('worldPanel'),map=by('worldChart'),pause=by('pause');
 const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&!R.outside(p.x,p.z);
 let titlePin=false,left=-3800,top=-3800,zoom=1,drag=null;
 const clamp=()=>{
   const bound=23800;
   left=bound+4800<26600/zoom?(bound-4800-26600/zoom)*.5:Math.max(-4800,Math.min(bound-26600/zoom,left));
   top=Math.max(hills.chart.top,Math.min(12100-15200/zoom,top));
 };
 const locate=e=>{
   const r=map.getBoundingClientRect();
   return {x:left+(e.clientX-r.left)/r.width*26600/zoom,z:top+(e.clientY-r.top)/r.height*15200/zoom};
 };
 const draw=()=>{
  if(box.classList.contains('hidden'))return;
  const rect=map.getBoundingClientRect(),w=rect.width,h=rect.height;
  if(!w||!h)return;
  const dpr=Math.min(2,window.devicePixelRatio||1,1900/w);
  map.width=Math.round(w*dpr);map.height=Math.round(h*dpr);
  const c=map.getContext('2d');c.scale(dpr,dpr);
  const X=x=>(x-left)*w*zoom/26600,Y=z=>(z-top)*h*zoom/15200;
  const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();c.lineWidth=1.6;c.strokeStyle='#fff2c1';c.stroke()};
  const u=Math.max(.65,Math.min(1.25,w/885));
  c.fillStyle='#ecd097';c.fillRect(0,0,w,h);c.drawImage(relief??=terrain(),X(-3800),Y(-3800),w*zoom,h*zoom);
  if(top< -3800)hills.drawNorth(c,X(-3800),Y(hills.chart.top),w*zoom,h*zoom*hills.chart.height/15200);
  if(!mt.cityChart&&previewCity)mt.cityChart=previewCity();
  if(mt.cityChart)c.drawImage(mt.cityChart,X(-3800),Y(-3800),X(3800)-X(-3800),Y(3800)-Y(-3800));
  c.strokeStyle='#754221';c.lineWidth=2*u;c.setLineDash([4*u,4*u]);c.beginPath();
  for(const [x,z] of trail)c.lineTo(X(x),Y(z));c.stroke();c.setLineDash([]);
  for(const a of mt.wells||[])well(c,X(a.x),Y(a.z),6*u);
  c.fillStyle='#69371c';c.beginPath();c.moveTo(X(peak.x),Y(peak.z)-10*u);c.lineTo(X(peak.x)+8*u,Y(peak.z)+3*u);c.lineTo(X(peak.x)-8*u,Y(peak.z)+3*u);c.fill();
  c.textAlign='center';c.lineJoin='round';c.textBaseline='middle';
  function label(s,x,z,size=15,angle=0){
   c.save();c.translate(X(x),Y(z));c.rotate(angle);c.font='bold '+Math.max(10,size*u)+'px Georgia,"Noto Serif CJK KR","Noto Serif CJK JP",serif';
   c.lineWidth=3.5*u;c.strokeStyle='#fae7b8';c.fillStyle='#442513';
   const max=s==='유대 광야'?w*.29:s==='사해'?w*.16:w*.173;
   c.strokeText(tr(s),0,0,max);c.fillText(tr(s),0,0,max);c.restore();
  }
  label('예루샬라임',zoom<.55?-2900:-590,-1290,17);
  if(zoom>=.55){label('올리브산',3900,-2490,15);
  label('키드론 골짜기',2430,-180,13);label('쉴로악흐',-1370,2550,13);}
  label('유대 광야',10700,840,24);if(zoom>=.55)label('아자젤 산',peak.x,peak.z+845,17);
  if(mt.jericho){
    const {x,z,rx,rz}=mt.jericho;
    c.save();c.strokeStyle='#7f4f30';c.lineWidth=Math.max(1,2*u);c.setLineDash([4,2]);
    c.beginPath();c.ellipse(X(x),Y(z),Math.abs(X(x+rx)-X(x)),Math.abs(Y(z+rz)-Y(z)),0,0,TAU);c.stroke();c.restore();
    label("예릭호",x,zoom<.55?1320:800,15);
  }
  label('야르덴 강',zoom<.55?20950:18400,-2090,17);label('사해',18950,6150,21);
  if(top< -3800){
   label("키네레트",9250,-33700,16);
   for(const z of [-28700,-21200,-13100,-7010]){
    if(zoom<.6&&z!==-21200||zoom<1.05&&z===-7010)continue;
    const row=hills.banks(z);label("야르덴 강",row.right+1380,z,14);
   }
   for(const site of hills.sites){
    const dz=site.name==="에발산"?-520:site.name==="그리짐산"?650:0;
    const shift=site.id===2?2020:site.id===3?(zoom<.62?-2110:-1900):site.id?1800:0;
    if(zoom<.55&&["길보아산","하로드 샘"].includes(site.name))continue;
    if(!dz||zoom>.74)label(site.name,site.x+shift,site.z+(dz||(!site.id?410:0)),site.id?16:13);
    dot(X(site.x),Y(site.z),site.id?5:3,site.id?"#863514":"#445b26");
   }
   label("쇼므론 산지",6800,-14220,19,-.26);
   if(zoom>1.95)for(const p of hills.pens)dot(X(p.x),Y(p.z),4,"#244781");
  }
  const ox=w*(top< -4400?.085:.139),oy=h*.724;
  c.save();c.translate(ox,oy);c.scale(Math.min(u,w/910),Math.min(u,w/910));
  c.strokeStyle='#9562388c';
  for(const radius of [43,50,53]){
    c.beginPath();c.arc(0,0,radius,0,TAU);c.lineWidth=radius===50?1.45:.7;c.stroke();
  }
  for(let j=0;j<48;j++){
    c.beginPath();c.moveTo(0,49);c.lineTo(0,j%6?46:40);
    c.lineWidth=j%6?.7:1.3;c.stroke();c.rotate(TAU/48);
  }
  for(let j=0;j<8;j++){
    c.beginPath();c.moveTo(-5,0);c.lineTo(0,j%2?-21:-37);c.lineTo(5,0);c.fillStyle=j?'#896337':'#ac3824';c.fill();c.rotate(TAU/8);
  }
  c.fillStyle='#51391c';c.font='bold 15px serif';c.fillText('N',0,-66);c.restore();
  if(mt.player){
   const p=mt.tunnel?.outside||mt.player.position;
   if(valid(p)&&X(p.x)>=0&&X(p.x)<=w&&Y(p.z)>=0&&Y(p.z)<=h){
     const x=X(p.x),y=Y(p.z),r=Math.max(12,17*u);
     c.save();c.translate(x,y);
     c.shadowColor='#17100799';c.shadowBlur=4;
     dot(0,0,r,'#1463be36');c.shadowBlur=0;
     c.strokeStyle='#124b90';c.lineWidth=2.2;c.stroke();
     for(let j=0;j<4;j++){
       c.rotate(TAU/4);c.beginPath();c.moveTo(r*.76,0);c.lineTo(r*1.32,0);
       c.lineWidth=5;c.strokeStyle='#fffbed';c.stroke();c.strokeStyle='#124b90';c.lineWidth=2.6;c.stroke();
     }
     dot(0,0,r*.52,'#064ba4');dot(0,0,r*.14,'#ffffff');
     c.restore();
     const name=tr('내 위치'),fs=Math.max(11,14*u);
     c.font='bold '+fs+'px Georgia,"Noto Serif CJK KR","Noto Serif CJK JP",serif';
     const width=Math.max(fs*2.9,c.measureText(name).width)+fs*1.4;
     const lx=Math.max(width/2+2,Math.min(w-width/2-2,x)),ly=y+(y<r*3.4?1:-1)*(r*1.4+fs);
     c.fillStyle='#123962';c.strokeStyle='#fff1c8';c.lineWidth=1.5;
     c.beginPath();
     if(c.roundRect)c.roundRect(lx-width/2,ly-fs*.87,width,fs*1.74,fs*.56);
     else c.rect(lx-width/2,ly-fs*.87,width,fs*1.74);
     c.fill();c.stroke();
     c.fillStyle='#fffbeb';c.fillText(name,lx,ly,width-fs);
   }
  }
  if(valid(mt.pin))pin(c,X(mt.pin.x),Y(mt.pin.z),1.25*u);
 };
 function toggle(e){
  e.preventDefault();e.stopPropagation();
  const p=locate(e);
  if(!mt.pin&&!valid(p))return;
  mt.pin=mt.pin?null:p;
  if(!mt.player)titlePin=true;
  changed();draw();
 }
 let touch=0;
 if(map.style){map.style.touchAction="none";map.style.cursor="grab";}
 map.addEventListener("pointerdown",e=>{
  if(e.button!==0)return;
  map.setPointerCapture?.(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,z:e.clientY,left,top};
 });
 map.addEventListener("pointermove",e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.z,r=map.getBoundingClientRect();
  if(!drag.moved&&Math.hypot(dx,dy)<4)return;
  drag.moved=true;left=drag.left-dx/r.width*26600/zoom;top=drag.top-dy/r.height*15200/zoom;
  clamp();draw();
 });
 map.addEventListener("wheel",e=>{
  e.preventDefault();const old=locate(e);
  zoom=Math.max(.305,Math.min(4.5,zoom*Math.exp(-Math.sign(e.deltaY)*.17)));
  const current=locate(e);left+=old.x-current.x;top+=old.z-current.z;clamp();draw();
 },{passive:false});
 map.addEventListener("pointercancel",()=>{drag=null});
 map.addEventListener('pointerup',e=>{
  if(drag&&drag.id!==e.pointerId)return;
  if(e.pointerType==='touch'||e.pointerType==='pen'){touch=performance.now()+650;if(!drag?.moved)toggle(e)}
  drag=null;
 });
 map.addEventListener('contextmenu',e=>{e.preventDefault();if(performance.now()>touch)toggle(e)});
 let fromPause=false;
 by('openWorld').onclick=()=>open(false);
 by('pauseWorld').onclick=()=>open(true);
 function open(paused){
  fromPause=paused;drag=null;left=top=-3800;zoom=1;
  const hero=mt.player?.position;
  if(hero?.z< -3500){zoom=1.58;left=hero.x-7700;top=hero.z-4830;clamp()}
  if(paused)pause.classList.add('hidden');
  else document.body.classList.add('title-settings-open');
  box.classList.remove('hidden');
  by('atlasHint').textContent=tr(matchMedia('(pointer:coarse)').matches?'지도를 탭하여 핀 설정 · 다시 탭하여 해제':'우클릭으로 핀 설정 · 어디서든 다시 우클릭하면 해제');
  by('atlasHint').textContent+=' · '+tr(matchMedia('(pointer:coarse)').matches?'드래그로 이동':'드래그로 이동 · 휠로 확대 및 축소');
  draw();by('closeWorld').focus();
 };
 by('closeWorld').onclick=()=>{box.classList.add('hidden');
  if(fromPause)pause.classList.remove('hidden');
  else document.body.classList.remove('title-settings-open');
  by(fromPause?'pauseWorld':'openWorld').focus()};
 window.addEventListener('resize',draw);
 return {valid,keepTitle:()=>{const v=titlePin;titlePin=false;return v}};
}
