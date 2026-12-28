import * as Lake from "./kinneret.js?v=3.42.4";
import * as Wadi from "./westBank.js?v=3.40.0";
import {mapSize} from "./mapMarker.js?v=3.38.5";
import {banks} from "./jordan.js?v=3.42.0";
import {sites as oldSites,pens,spring,path,harodZ} from './north.js?v=3.42.4';
import {wadi} from './rift.js?v=3.40.0';
export const chart={left:-3800,top:-38000,width:19000,height:63333.33333333333};
const sites=[...oldSites,...Lake.places];
export {sites,pens,banks};
// This WebP is hillshaded from the very same ground(x,z) grid used by
// the collision and streaming tiles, sampled at 95/3 game units.
let tile,tracks,northern;
export function relief(){
 if(!tile){
  northern=new Image();northern.decoding='async';northern.src=new URL('./assets/ui/galilee342.webp',import.meta.url).href;
  tile=new Image();tile.decoding='async';
  tile.src=new URL('./assets/ui/watershed.webp?v=3.40.0',import.meta.url).href;
 }
 return tile;
}
function paths(){
 const brook=new Path2D();for(let x=5700;x<=6148;x+=12)brook.lineTo(x,Wadi.channel(x));
 const road=new Path2D(),water=new Path2D(),wash=new Path2D(),towns=new Path2D();
 for(const [x,z] of path)road.lineTo(x,z);
 for(let x=spring.x;x<=banks(harodZ(x)).right;x+=24)water.lineTo(x,harodZ(x));
 for(let x=3800;x<8960;x+=56)wash.lineTo(x,wadi(x));
 for(const p of sites)if(p.id){
   towns.moveTo(p.x+p.rx,p.z);towns.ellipse(p.x,p.z,p.rx,p.rz,0,0,Math.PI*2);
 }
 const bridges=Lake.crossings.map(b=>{
 const bridge=new Path2D();
 bridge.moveTo(b.x-b.halfLength,b.z);bridge.lineTo(b.x+b.halfLength,b.z);
 return {b,bridge};
 });
 return {road,water,wash,towns,brook,bridges};
}
// Caller supplies world-to-screen transform. Only sample the visible
// extent so a close minimap never enlarges the whole north-south sheet.
export function paint(c,cx,cz,rx,rz){
 const image=relief(),{left,top,width,height}=chart;
 const x=Math.max(left,cx-rx),z=Math.max(top,cz-rz);
 const w=Math.min(left+width,cx+rx)-x,h=Math.min(top+height,cz+rz)-z;
 if(w<=0||h<=0)return;
 if(image.naturalWidth){
  const k=image.naturalWidth/width;
  const crop=Math.max(z,-37050),height=h-(crop-z);
  if(height>0)c.drawImage(image,(x-left)*k,(crop+37050)*k,w*k,height*k,x,crop,w,height);
 }
 if(z< -29000&&northern.naturalWidth){
   const k=northern.naturalWidth/width,piece=Math.min(h,northern.naturalHeight/k-(z-top));
   if(piece>0)c.drawImage(northern,(x-left)*k,(z-top)*k,w*k,piece*k,x,z,w,piece);
 }
 const {road,water,wash,towns,brook,bridges}=tracks??=paths();
 const stroke=(p,color,t)=>{c.lineWidth=t;c.strokeStyle=color;c.stroke(p)};
 c.lineCap=c.lineJoin='round';
 if(z<10100&&z+h>9800&&x<6200&&x+w>5650)stroke(brook,'#267a87',32);
 if(z< -3750){
   stroke(road,'#784d2f',70);stroke(road,'#f3d493',34);
   if(z< -27900)stroke(water,'#267a87',88);
   for(const {b,bridge} of bridges)if(z<b.z+b.halfWidth&&z+h>b.z-b.halfWidth){
     c.lineCap='butt';stroke(bridge,'#493b32',2*b.halfWidth);stroke(bridge,'#d7b581',1.25*b.halfWidth);c.lineCap='round';
   }
   c.fillStyle='#d8b37a';c.fill(towns);stroke(towns,'#5c3119',53);
 }
 if(z+h> -3700 && x+w>3710)stroke(wash,'#855537ab',45);
}
export function miniControls(el,state){
 const view={dx:0,dz:0,scale:.061,yaw:0};
 let drag=null;
 function move(dx,dy){
  view.moving=true;
  const c=Math.cos(view.yaw),s=Math.sin(view.yaw),p=state.player.position;
  view.dx=Math.max(-3720-p.x,Math.min(14400-p.x,view.dx+(dx*c+dy*s)/view.scale));
  view.dz=Math.max(chart.top-p.z,Math.min(25250-p.z,view.dz+(dy*c-dx*s)/view.scale));
 }
 function reset(){view.moving=false;view.dx=view.dz=0}
 function end(){drag=null;reset()}
 view.move=move;view.end=end;
 view.zoom=e=>{e.preventDefault();view.scale=Math.max(.006,Math.min(.131,view.scale*Math.exp(-Math.sign(e.deltaY)*.17)))};
 if(!el)return view;
 Object.assign(el.style,{pointerEvents:"auto",touchAction:"none",cursor:"grab"});
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||state.tunnel||!state.player)return;
  e.stopPropagation();e.preventDefault();el.setPointerCapture?.(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 el.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const b=el.getBoundingClientRect();
  move((e.clientX-drag.x)*mapSize/b.width,(e.clientY-drag.y)*mapSize/b.height);
  drag.x=e.clientX;drag.y=e.clientY;e.stopPropagation();
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{if(drag?.id===e.pointerId)end()});
 el.addEventListener('wheel',e=>{if(!state.tunnel){view.zoom(e);e.stopPropagation()}},{passive:false});
 for(const ev of ['mousedown','mouseup','click'])el.addEventListener(ev,e=>e.stopPropagation());
 return view;
}
