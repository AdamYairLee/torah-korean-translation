// West shore of the Dead Sea. Keep the same compressed projection as saltCoast.js.
// Wadi David 31.4711 N, 35.3867 E. UNESCO 1040, Masada 31°18'56"N 35°21'13"E.
// Relative dimensions from the Israel Nature and Parks Authority park guides.
// The local relief is enlarged for play, the hiding place is interpretive.
const {sin,cos,abs,hypot,min,max}=Math;
export const gedi={x:6119,z:10000},masada={x:5434,z:14698};
export const lip={x:5605,z:10165,y:-1460,length:710};
export const cascade={x:5700,z:9975,top:-1460,water:-1670};
export const mix=(a,b,f)=>a+(b-a)*f;
export function smooth(a,b,k){k=max(0,min(1,(k-a)/(b-a)));return k*k*(3-2*k)}
export const channel=x=>9975+smooth(5830,6150,x)*(32*sin((x-5880)*.019)-22);
export function waterY(x){
 return -1670-54*smooth(5880,5965,x)-29*smooth(5965,6110,x)-67*smooth(6110,6290,x)-40*smooth(6290,6420,x);
}
export function courseRadius(x){
 return 17+4*sin(x*.058)+84*(1-smooth(0,140,abs(x-5805)))+21*(1-smooth(0,76,abs(x-6010)));
}
// The aperture replaces one row of eight triangles pairs in the fine tile.
// Floor, clearance and camera use the same centreline as the rendered shell.
export const centre=t=>lip.x-68*smooth(36,292,t)+127*smooth(264,573,t)-36*smooth(550,710,t);
export const radius=t=>97+12*sin(.021*t)+32*smooth(350,550,t)-19*smooth(608,720,t);
export const height=t=>151+12*sin(t*.026)+25*smooth(399,553,t);
export const bed=t=>lip.y-36*smooth(0,414,t)+15*smooth(504,700,t)+2*sin(t*.037);
export function inside(x,z){
 const t=z-lip.z;
 return t>=0&&t<=lip.length&&abs(x-centre(t))<radius(t);
}
export function low(x,y,z){return y< -1300&&inside(x,z)}
export function blocked(x,y,z,pad=16){
 if(z<lip.z||z>lip.z+lip.length+48||y>=-1300||abs(x-lip.x)>236)return false;
 const t=z-lip.z;
 return t>lip.length-pad-8||abs(x-centre(t))>radius(t)-pad-7;
}
export function ceiling(x,z){
 const t=z-lip.z,w=(x-centre(t))/radius(t);
 return bed(t)+height(t)*(1-.31*w*w)-10;
}
export function region(p){
 if(p.z>9320&&p.z<11140&&p.x>5180&&p.x<6450){
   if(low(p.x,p.y,p.z))return '다비드의 동굴';
   if(hypot(p.x-5780,p.z-9975)<188)return '다비드 폭포';
   if(p.z<10540&&p.x<6400)return '엔 게디';
 }
 if(p.z>14000&&p.z<15420&&hypot((p.x-masada.x)/506,(p.z-masada.z)/707)<1)return '마짜다';
}
export function westernRelief(x,z,base,grain,fold){
 if(x<4740||x>6500)return base;
 if(z>13900&&z<15480){
   // Freestanding fault block, narrow north end, broken eastern escarpment
   // and a saddle on the west. Leave the summit entirely bare.
   const v=z-masada.z,u=x-masada.x-.112*v;
   const dx=abs(u),dz=abs(v);
   const w=1-smooth(478,775,dz),fade=smooth(4760,5030,x)*(1-smooth(5840,6060,x));
   if(w*fade<=0)return base;
   const widths=166-.00048*v*v+14*sin(.014*v)+12*fold;
   const fissure=abs(sin(v*.029+1.5*fold+.42*grain));
   const edge=max(dx-widths,dz-351+.29*dx,.75*dx+.44*dz-191)+11*grain+7*sin(u*.037+v*.019);
   const top=-1250+6*grain+9*fold-.042*v-.033*dx;
   const scour=-1786+24*fold+13*grain+.125*max(0,-u-200);
   const face=1-.17*smooth(-8,43,edge)-.58*smooth(29,107+29*fissure,edge)-.25*smooth(101,230,edge);
   const saddle=(1-smooth(42,196,abs(v-62+32*sin(u*.011))))*smooth(70,251,-u);
   const ramp=-1258-.39*max(0,-u-152)+8*fold+3*grain;
   const rock=max(mix(scour,top,face),mix(scour,ramp,saddle));
   return mix(base,rock,w*fade);
 }
 if(z<9260||z>11170||x<5010)return base;
 const dx=x-5700,dz=z-channel(x),bank=abs(dz);
 const blend=smooth(5020,5430,x)*(1-smooth(6240,6410,x))*smooth(9260,9530,z)*(1-smooth(10980,11160,z));
 const walls=46*fold+24*grain+32*cos(.023*x+1.4*fold);
 const high=-1460+min(379,max(0,-dx*.35))+29*fold;
 const drop=smooth(0,54,dx);
 const stream=waterY(x),r=courseRadius(x);
 const pool=stream-15+1.9*grain+(25+8*grain)*smooth(.42,1.34,bank/r);
 const path=stream+20+12*grain+9*fold;
 const bedrock=mix(pool,path,smooth(r,126,bank));
 const cliff=bank+19*grain+18*fold;
 let v=mix(high,bedrock,drop);
 v+=smooth(105,276,cliff)*(285+walls)+smooth(274,480,cliff)*162;
 // Natural lip and the south-bank ascent from the lower plunge pool.
 if(dx<45)v=mix(v,lip.y+1.7*grain,smooth(-133,-10,dx)*(1-smooth(0,33,dx))*(1-smooth(36,82,bank)));
 const route=-1460-287*smooth(5710,6075,x)-56*smooth(6075,6280,x);
 const pathZ=10104+24*smooth(5780,6020,x);
 if(z>9990)v=mix(v,route+2.7*grain,smooth(5300,5460,x)*(1-smooth(6170,6290,x))*(1-smooth(37,91,abs(z-pathZ))));
 // Seal the roof over the passage, leaving a walkable shelf at the door.
 const t=z-lip.z;
 const cover=smooth(0,31.65,t),sides=abs(x-centre(t));
 const rock=-1197+36*grain+27*fold+70*smooth(50,260,t);
 const head=smooth(-70,-14,t)*(1-smooth(730,900,t))*(1-smooth(165,298,sides));
 v=mix(v,mix(lip.y,rock,cover),head);
 return mix(base,v,blend);
}
