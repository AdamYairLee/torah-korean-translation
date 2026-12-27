import {mapSize} from "./mapMarker.js?v=3.38.5";
import {banks,lakeX,lakeZ,lakeEdge} from "./jordan.js?v=3.26.0";
import {samples,cols,rows} from './ridgeData.js?v=3.24.0';
import {eastLimit,sites,pens,spring,path,harodZ} from './north.js?v=3.33.0';
export const chart={top:-37050,width:26600,height:33250};
export {sites,pens,banks};
export function drawNorth(c,x,y,w,h){
 c.drawImage(relief(),x,y,w,h+.25);
}
let tile;
export function relief(){
 if(tile)return tile;
 const map=tile=document.createElement("canvas");map.width=chart.width/47.5;map.height=chart.height/47.5;
 const c=map.getContext("2d"),data=c.createImageData(map.width,map.height);
 const fade=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
 const at=(x,z)=>samples.charCodeAt(Math.min(cols-1,(x>>1)+40)+Math.max(0,Math.min(rows-1,z>>1))*cols);
 for(let j=0;j<map.height;j++){
  const z=-3800-(j+.5)*47.5,limit=eastLimit(z),edge=fade(-z,29300,32300);
  for(let i=0;i<map.width;i++){
   const x=(i+.5)*47.5-3800;
   const k=4*(i+map.width*(map.height-1-j));
   const weight=fade(x,-3860,-2760)*fade(-z,37100,35800)*
     fade(x,limit+1210+4230*edge,limit+320)*
     (1-edge*fade(x,6050,2700));
   if(weight<=0)continue;
   const y=at(i,j),light=22+5*Math.cos(.33*i+.13*j)+(at(i+2,j)-at(i-2,j))*.81+(y-at(i,j+2))*.93-y*.22;
   const green=Math.max(0,Math.min(1,(j-24)/52))*Math.min(1,y/114);
   const rgba=data.data;
   rgba[k]=Math.max(76,Math.min(251,218+light-41*green));
   rgba[k+1]=Math.max(68,Math.min(228,179+light-8*green));
   rgba[k+2]=Math.max(28,Math.min(181,107+light));rgba[k+3]=255*weight;
  }
 }
 c.putImageData(data,0,0);
 c.translate(3800/47.5,700+3800/47.5);c.scale(1/47.5,1/47.5);
 // One cached water polygon, not a moving line relative to the camera.
 c.beginPath();
 for(let z=-3800;z>=lakeZ;z-=26)c.lineTo(banks(z).left,z);
 for(let z=lakeZ;z< -3800;z+=26)c.lineTo(banks(z).right,z);
 c.lineTo(banks(-3800).right,-3800);c.closePath();c.fillStyle="#397f8e";c.fill();
 c.beginPath();
 for(const sign of [-1,1])for(let j=0;j<=168;j++){
   const z=lakeZ+sign*2110*(1-j/84);
   c.lineTo(lakeX+280*Math.sin(z*.003)+sign*lakeEdge(z),z);
 }
 c.closePath();c.fill();
 c.beginPath();for(const [x,z] of path)c.lineTo(x,z);
 c.strokeStyle='#77422d';c.lineWidth=66;c.stroke();c.strokeStyle='#f1d099';c.lineWidth=33;c.stroke();
 c.beginPath();for(let i=0;i<6100;i+=28)c.lineTo(spring.x+i,harodZ(spring.x+i));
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
  view.dz=Math.max(chart.top-p.z,Math.min(11200-p.z,view.dz+(dy*c-dx*s)/view.scale));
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
