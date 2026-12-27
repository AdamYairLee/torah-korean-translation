import * as Wadi from "./westBank.js?v=3.40.0";
import {ridge} from "./azazel.js?v=3.39.2";
import {shoreAt,relief,toe} from "./saltCoast.js?v=3.39.0-r1";
// Compressed gameplay coordinates. East = +X, south = +Z. One triangulated
// surface for soles, the river bed, shore depth and the render tiles.
import * as T from "./three.module.js";
import {stoneNoise as noise} from "./limestone.js?v=3.4.0";
const {sin,cos,abs,min,max}=Math,{smoothstep:s,lerp:mix,clamp}=T.MathUtils;
export const rim=3800,unit=rim/120,nx=360,nz=920,level=-1860;
const heights=new Float32Array((nx+1)*(nz+1)).fill(NaN);
const bell=x=>Math.exp(-x*x);
export const southLimit=nz*unit-rim-80;
export const columns=nx/40,rowsCount=nz/40;
export function banks(z){
 // Keep the Jordan in the same rift as the Kinneret. Its mouth is a
 // little west of the outlet, with local bends instead of a diagonal.
 const x=9140+87*sin(z*.0021)+61*sin(z*.0048)+27*sin(z*.0091);
 const width=141+15*cos(z*.004)+12*sin(z*.009);
 if(z<400)return {left:x-width,right:x+width,level};
 const k=s(z,400,1030),[a,b]=shoreAt(z);
 return {left:mix(x-width,a,k),right:mix(x+width,b,k),level};
}
const rows=Array.from({length:nz+1},(_,j)=>banks(j*unit-rim));
function distance(x,z,row){
 const lateral=max(row.left-x,x-row.right);
 return z<=toe?lateral:Math.hypot(lateral,z-toe);
}
export function shore(x,z){
 return distance(x,z,banks(z));
}
export function saline(x,z){return x>4200&&z>510&&shore(x,z)<840}
export function district(x,z){
 if(x<3800)return;
 if(shore(x,z)<(z>580?450:260))return z>580?"사해":"야르덴 강";
 return "유대 광야";
}
export function outside(x,z,pad=0){
 return x< -3720+pad||z< -3720+pad||x>15120-pad||z>southLimit-pad||
  (z>3720-pad&&x<3880+pad);
}
export function confine(p){
 p.x=clamp(p.x,-3720,15120);
 p.z=clamp(p.z,-3720,p.x<3880?3720:southLimit);
}
// An incised drainage with a slower, winding grade along the floor.
// Side gullies leave isolated spurs, exposing gently dipping bedding.
export const wadi=x=>-690+325*sin((x-3800)*.0012)+167*sin((x-3800)*.0031)+
  1670*s(x,5100,8800);
// A narrow, dry walking shelf above the salt shore and the cliffs behind
// it. Smooth the playable strip without straightening the measured banks.
function height(x,z,row,start){
 const dx=x-rim;
 if(dx<=.001)return start;
 const d=distance(x,z,row),salt=s(z,400,1130);
 const grain=noise(x*.008,z*.008,42);
 if(d<0)return level-(31.8+1.45*grain+salt*8)*s(-d,0,86);
 const sand=noise(x*.00175,z*.002,47),fold=noise(x*.00078+.1*sand,z*.0013,5);
 const beach=level+.094*d+(1.5*grain+2.9*sand+1.2*sin(d*.064+2*fold))*s(d,0,82);
 if(d<130)return beach;
 const west=x<=row.left;
 const u=abs(noise(x*.00126+.23*fold,z*.0018+.14*sand,3));
 const hills=92*fold+34*sand+14*grain-61*bell(u*5)+52*u;
 let y;
 if(west){
   const shoreWidth=max(1150,row.left-rim);
   const t=clamp(dx/shoreWidth,0,1);
   const ravine=1-s(abs(z-wadi(x)),54,335+48*sand);
   const down=t+.112*sin(3.141593*t)+.044*sin(6.283185*t);
   const slope=mix(start,level+32,down);
   const strata=4*tanhSoft(sin(slope*.084+fold*2+grain*.21));
   y=slope+(hills+strata-ravine*(88+23*fold))*s(dx,0,420)*(1-s(t,.69,.93));
 }else y=level+48+min(2420,d*.49)+hills;
 if(z>1400){
   const elevation=relief(x,z),cliff=level+max(20,(elevation+390)*1.36);
   const shoreland=cliff+.31*hills;
   const w=s(z,1400,5600)*(west?s(dx,0,min(1400,max(860,row.left-rim-600))):1);
   y=mix(y,shoreland,w);
 }
 const plain=level+15+.048*d+6*grain+8*sand;
 y=mix(plain,max(plain,y),s(d,280,west?1100:940));
 const shelf=Math.hypot((x-7650)/540,(z-50)/475);
 if(shelf<1.77)y=mix(level+121+grain*2,y,s(shelf,1.04,1.77));
 // Keep viable, dry camp clearings on the shortened desert.
 for(const [a,b] of ledges){
   if(abs(z-b)>650||abs(x-a)>650)continue;
   const key=a+100000*b;
   let floor=terraces.get(key);
   if(floor===undefined){
    terraces.set(key,NaN);
    floor=height(a,b,banks(b),starts[Math.round((b+rim)/unit)]);
    terraces.set(key,floor);
   }
   if(Number.isFinite(floor))y=mix(floor+grain*2,y,s(Math.hypot(a-x,b-z),325,650));
 }
 const land=mix(beach,ridge(x,z,y,grain,fold),s(d,130,355));
 return x<4740||x>6500||z<9260||z>15480?land:mix(land,Wadi.westernRelief(x,z,land,grain,fold),s(d,130,264));
}
const tanhSoft=x=>Math.tanh(3*x);
export const ledges=[[4980,-2570],[5540,-760],[4610,1030],[4690,3530],[4690,7610],[4690,10300],[4490,13600],[4650,20900]];
const terraces=new Map();
const starts=new Float32Array(nz+1);
export function setRim(west){
 for(let j=0;j<=nz;j++)starts[j]=west(j*unit-rim);
 terraces.clear();heights.fill(NaN);
}
export function vertex(i,j){
 const k=i+j*(nx+1),h=heights[k];
 if(Number.isNaN(h))heights[k]=height(rim+i*unit,j*unit-rim,rows[j],starts[j]);
 // A first read must round exactly like subsequent Float32 cache reads.
 return heights[k];
}
export function floor(x,z){
 const a=clamp((x-rim)/unit,0,nx),b=clamp((z+rim)/unit,0,nz);
 const i=min(nx-1,Math.floor(a)),j=min(nz-1,Math.floor(b)),u=a-i,v=b-j;
 return u+v<=1?vertex(i,j)*(1-u-v)+vertex(i+1,j)*u+vertex(i,j+1)*v:
 vertex(i+1,j)*(1-v)+vertex(i,j+1)*(1-u)+vertex(i+1,j+1)*(u+v-1);
}
export const depth=(x,z)=>x<rim?0:max(0,level-floor(x,z));
