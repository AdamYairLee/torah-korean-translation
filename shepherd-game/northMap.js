import {samples,cols} from './ridgeData.js?v=3.24.0';
import {eastLimit,sites,pens,spring,path} from './north.js?v=3.24.0';
export {sites,pens};
let tile;
export function relief(){
 if(tile)return tile;
 const map=tile=document.createElement("canvas");map.width=324;map.height=546;
 const c=map.getContext("2d"),data=c.createImageData(map.width,map.height);
 const at=(x,z)=>samples.charCodeAt((x>>1)+40+(z>>1)*cols);
 for(let j=0;j<map.height;j++)for(let i=0;i<map.width;i++){
  const x=i*47.5-3800,z=-3800-j*47.5;
  const k=4*(i+map.width*(map.height-1-j));
  if(x>eastLimit(z))continue;
  const y=at(i,j),light=22+(at(i+2,j)-at(i-2,j))*.81+(y-at(i,j+2))*.93-y*.22;
  const green=Math.max(0,Math.min(1,(j-24)/52))*Math.min(1,y/114);
  data.data.set([Math.max(76,Math.min(251,218+light-41*green)),Math.max(68,Math.min(228,179+light-8*green)),Math.max(28,Math.min(181,107+light)),255],k);
 }
 c.putImageData(data,0,0);
 c.translate(3800/47.5,546+3800/47.5);c.scale(1/47.5,1/47.5);
 c.beginPath();for(const [x,z] of path)c.lineTo(x,z);
 c.strokeStyle='#77422d';c.lineWidth=66;c.stroke();c.strokeStyle='#f1d099';c.lineWidth=33;c.stroke();
 c.beginPath();for(let i=0;i<4250;i+=28)c.lineTo(spring.x+i,spring.z-44*Math.sin(i*.006)-52*Math.sin(i*.002)-i*.028);
 c.strokeStyle='#247782';c.lineWidth=88;c.stroke();
 for(const p of sites)if(p.id){
  c.beginPath();c.ellipse(p.x,p.z,p.rx,p.rz,0,0,Math.PI*2);
  c.fillStyle='#d8b37a';c.strokeStyle='#5c3119';c.lineWidth=53;c.fill();c.stroke();
 }
 return tile;
}
export function miniControls(el,state){
 const view={dx:0,dz:0,scale:.061,yaw:0};
 let drag=null;
 function move(dx,dy){
  view.moving=true;
  const c=Math.cos(view.yaw),s=Math.sin(view.yaw),p=state.player.position;
  view.dx=Math.max(-3720-p.x,Math.min(22500-p.x,view.dx+(dx*c+dy*s)/view.scale));
  view.dz=Math.max(-29700-p.z,Math.min(11200-p.z,view.dz+(dy*c-dx*s)/view.scale));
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
  move((e.clientX-drag.x)*180/b.width,(e.clientY-drag.y)*232/b.height);
  drag.x=e.clientX;drag.y=e.clientY;e.stopPropagation();
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{if(drag?.id===e.pointerId)end()});
 el.addEventListener('wheel',e=>{if(!state.tunnel){view.zoom(e);e.stopPropagation()}},{passive:false});
 for(const ev of ['mousedown','mouseup','click'])el.addEventListener(ev,e=>e.stopPropagation());
 return view;
}
