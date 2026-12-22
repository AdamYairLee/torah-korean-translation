// North is -Z. This is a compressed game route between the authored lake
// and the original southern reach, not a survey of the river.
import * as south from "./rift.js?v=3.17.0";
const {sin,cos,max,min,sqrt}=Math;
const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
export const seam=-3800,lakeZ=-33700,lakeX=9380,lakeY=(-208-715)*1.28;
export function waterLevel(z){
 return south.level+(lakeY-south.level)*ease((seam-z)/27600);
}
export function banks(z){
 if(z>=seam)return south.banks(z);
 const d=seam-z,t=ease(d/1360),u=ease((d-1300)/26300);
 const bend=219*sin(.00117*z)+108*sin(.00305*z)+39*sin(.0073*z);
 const x=18420-(18420-lakeX)*u+bend*(1-ease((d-24800)/2800));
 const r=166+24*cos(z*.004)+13*sin(z*.0074)+9*cos(z*.012);
 const old=t<1?south.banks(z):null;
 const left=old?old.left+(x-r-old.left)*t:x-r;
 const right=old?old.right+(x+r-old.right)*t:x+r;
 return {left,right,level:waterLevel(z)};
}
// Merge the outflow into an irregular lake margin. Negative inside.
export function margin(x,z,b=banks(z)){
 const main=max(b.left-x,x-b.right,lakeZ-z);
 if(z> -31000)return main;
 const v=(z-lakeZ)/2110;
 const lake=Math.hypot((x-lakeX-280*sin(z*.003))/1630,v);
 return min(main,(lake-1)*1630+26*sin(x*.013+v)+33*cos(z*.011-x*.004));
}
export function channel(x,z,y){
 if(x<6800)return y;
 const b=banks(z),d=margin(x,z,b);
 if(d>2400)return y;
 const grain=sin(.011*x+.016*z)*cos(.023*x-.015*z);
 const rough=sin(z*.0034+x*.005)+cos(.0045*z-x*.002);
 const bed=b.level-(31.8+grain*1.4)*ease(-d/86);
 const beach=b.level+.105*d+(grain*2.7+1.46*rough)*ease(d/76);
 const bank=beach+(max(y,b.level+23+.065*d+rough*7)-beach)*ease((d-135)/2265);
 if(d<=0)return bed;
 // Match the old valley by distance from its bank, not by fixed world X.
 // Otherwise carrying the last row north dams the first meander.
 if(z>seam-1350&&d>76){
   const b0=south.banks(seam);
   const dx=x<b.left?b0.left-b.left:b0.right-b.right;
   const rim=south.floor(x+dx*(1-ease((d-1450)/950)),seam);
   return bank+(rim-bank)*ease((d-76)/113)*(1-ease((seam-z)/1350));
 }
 return bank;
}
export function lakeEdge(z){
 const v=(z-lakeZ)/2110;
 return sqrt(max(0,1-v*v))*1630;
}
