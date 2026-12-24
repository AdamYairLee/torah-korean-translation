// Compressed gameplay coordinates. East = +X, south = +Z. One triangulated
// surface for soles, the river bed, shore depth and the render tiles.
import * as T from "./three.module.js";
import {stoneNoise as noise} from "./limestone.js?v=3.4.0";
const {sin,cos,abs,min,max}=Math,{smoothstep:s,lerp:mix,clamp}=T.MathUtils;
export const rim=3800,unit=rim/120,nx=600,nz=480,level=-1860;
const heights=new Float32Array((nx+1)*(nz+1)).fill(NaN);
const bell=x=>Math.exp(-x*x);
export function banks(z){
 const sea=s(z,350,2540);
 const x=18420+328*sin(z*.00135)+147*sin(z*.0035)+65*sin(z*.0063)+sea*(446+238*cos(z*.00127));
 const width=(135+22*cos(z*.004)+12*sin(z*.009))*(1-s(z,10040,10300))+
  sea*(2210+213*sin(z*.0027)+91*cos(z*.0054)+39*sin(z*.011));
 const neck=s(z,8080,9530);
 const center=mix(x,18600+46*sin(z*.0041),neck);
 const radius=mix(width,1420+105*sin(z*.004)+44*cos(z*.011),neck);
 const half=radius*Math.sqrt(max(0,1-(max(0,z-9050)/1240)**2));
 return {left:center-half,right:center+half,level};
}
const rows=Array.from({length:nz+1},(_,j)=>banks(j*unit-rim));
function distance(x,z,row){
 const lateral=max(row.left-x,x-row.right);
 if(z<9560)return lateral;
 // Round the closed southern shore without a cusp in the collision field.
 const end=Math.hypot((x-18600-46*sin(z*.0041))*.87,z-9050)-1240;
 return mix(lateral,end,s(z,9560,10140));
}
export function shore(x,z){
 return distance(x,z,banks(z));
}
export function saline(x,z){return x>14600&&z>510&&shore(x,z)<840}
export function district(x,z){
 if(x<3800)return;
 if(shore(x,z)<(z>580?450:260))return z>580?"사해":"야르덴 강";
 return "유대 광야";
}
export function outside(x,z,pad=0){
 return x< -3720+pad||z< -3720+pad||x>22720-pad||z>11320-pad||
  (z>3720-pad&&x<3880+pad);
}
export function confine(p){
 p.x=clamp(p.x,-3720,22720);
 p.z=clamp(p.z,-3720,p.x<3880?3720:11320);
}
// An incised drainage with a slower, winding grade along the floor.
// Side gullies leave isolated spurs, exposing gently dipping bedding.
export const wadi=x=>-690+493*sin((x-3800)*.00077)+208*sin((x-3800)*.00169)+
  2950*s(x,8900,17300);
// Offset feeder basins, listed by confluence, bank, reach, upstream drift
// and incision. They merge into the broad walkable wash instead of cutting
// across it. These are authored game features, not surveyed valley locations.
const feeders=[
 [5930,1,1550,.54,112],[6940,-1,2630,.34,146],[8220,1,2880,.46,168],
 [9130,-1,1730,.76,133],[10310,1,3950,.62,201],[11400,-1,3370,.41,218],
 [12650,1,2100,.52,178],[14040,-1,3980,.63,160],[15020,1,2930,.61,166]
];
function erosion(x,z,offset,fold,branch,ripple,bed,raw){
 const side=abs(offset),bank=offset<0?-1:1;
 const shield=s(x,4230,5850)*(1-s(x,14600,16430));
 const bend=noise(x*.00132,3.2*bank,84);
 const width=117+49*bend+23*branch;
 const bankDist=side-width;
 const seam=bankDist+64*fold+21*branch+11*ripple;
 // Broken caprock, foot scree and a sloping, softer intermediate bed.
 const steep=s(seam,94,231+39*bend);
 const profile=.22*s(bankDist,0,184)+.38*steep+.24*s(seam,172,446)+.16*s(seam,324,730);
 const shoulder=bed+(266+65*fold+49*bend+29*branch)*profile;
 const edge=s(side,366,884);
 let y=mix(shoulder,raw,edge);
 let cut=0;
 for(const [mouth,sign,len,drift,depth] of feeders){
   if(sign!==bank||side>len||x>mouth+580||x<mouth-len*drift-1310)continue;
   const t=side/len;
   const u=x-mouth+drift*side+(123*fold+52*branch+9*ripple)*s(side,0,440);
   const radius=54+217*(1-t)+31*branch;
   const channel=1-s(abs(u),radius*.11,radius*1.32);
   const fork=1-s(abs(u+(side-.39*len)*.59),17,161);
   const overlap=max(channel,.71*fork*s(t,.35,.59));
   cut=max(cut,depth*overlap*s(bankDist,0,435)*(1-s(t,.65,1)));
 }
 y-=min(cut,max(0,y-bed-12));
 // Beds rise gently across the valley, with unequal intervals and strength.
 const plane=y+.034*x-.017*z+10*fold+4*branch;
 const layer=sin(plane*.074)+.32*sin(plane*.174+.5*fold);
 y+=s(bankDist,25,181)*(7.1*Math.tanh(2.7*layer)+3.2*layer+2.3*ripple);
 return mix(raw,y,shield);
}
function height(x,z,row,start){
 const dx=x-rim;
 if(dx<=.001)return start;
 const d=distance(x,z,row);
 const salt=s(z,380,1350);
 const ripple=noise(x*.007,z*.008,42);
 if(d<0)return level-(31.8+1.45*ripple+salt*8)*s(-d,0,86);
 const sand=noise(x*.00175,z*.002,47);
 const beach=level+.105*d+(.7*ripple+2.9*sand+1.2*sin(d*.094+2*ripple))*s(d,0,79);
 if(d<140)return beach;
 const rift=mix(x>row.right?1:0,s(x,17500,21600),s(z,9980,10380));
 const t=clamp(dx/13200,0,1);
 const branch=noise(.0015*x,.0021*z,51);
 const fold=noise(x*.00068+branch*.12,z*.00095,5);
 const u=abs(noise(x*.00093+.23*fold,z*.00127+.14*branch,3));
 const offset=z-wadi(x),side=abs(offset);
 const ravine=s(side,106,610+115*branch);
 const hills=138*fold+54*branch+48*sand+16*ripple-117*bell(u*5)+94*u;
 const base=139-1280*t-248*s(t,.36,.58)-386*s(t,.72,.89);
 const bed=base-176+15*sin(x*.002)+13*sand+3*ripple;
 let y=mix(mix(bed,base+71+hills,ravine),level+65+.48*d+hills,rift);
 const strata=y*.071+.0021*x+3.1*fold+1.7*branch;
 y+=ravine*(4.1*Math.tanh(3*sin(strata))+4.5*sin(strata*.46));
 if(x<16500&&x>4230)y=erosion(x,z,offset,fold,branch,ripple,bed,y);
 y=mix(beach,max(level+18+.032*d+14*branch+6*ripple,y),s(d,140,2040-790*rift));
 return dx<1640?mix(start,y,s(dx,0,1640))+sin(dx*Math.PI/1640)*(hills*.25-dx*.055):y;
}
const starts=new Float32Array(nz+1);
export function setRim(west){
 for(let j=0;j<=nz;j++)starts[j]=west(j*unit-rim);
 heights.fill(NaN);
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
export const depth=(x,z)=>x<15000?0:max(0,level-floor(x,z));
export function chart(){
 const map=document.createElement('canvas');map.width=600;map.height=480;
 const c=map.getContext('2d'),pixels=c.createImageData(600,480);
 for(let j=0;j<480;j++)for(let i=0;i<600;i++){
   const x=rim+i*unit,z=j*unit-rim,d=shore(x,z);
   const k=(j*600+i)*4,relief=noise(x*.001,z*.002,7)*22+noise(x*.009,z*.006,41)*7;
   const v=d<0?0:relief+(d<167&&z>580?31:0);
   const water=d<0;
   pixels.data[k]=water?64:200+v;pixels.data[k+1]=water?137:164+v;
   pixels.data[k+2]=water?152:102+v;
   pixels.data[k+3]=water?209:min(145,i*4);
 }
 c.putImageData(pixels,0,0);
 c.beginPath();for(let i=0;i<407;i++)c.lineTo(i,(wadi(rim+i*unit)+rim)/unit);
 c.strokeStyle='#96653f';c.lineWidth=1.4;c.stroke();
 return map;
}
