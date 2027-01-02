import {ground} from './geography.js?v=3.42.1';
import {towns,road,sites} from './north.js?v=3.44.4';
import {banks} from './jordan.js?v=3.42.0';
export const U=40, bounds={left:-15,right:245,north:-695,south:-170};
export const elevation=(x,z)=>ground(x*U,z*U)/U;
export const river=z=>banks(z*U).left/U;
export const bank=z=>banks(z*U).right/U;
export const highway=z=>road(z*U)/U;
export const cities=towns.slice(0,3).map(t=>({x:t.x/U,z:t.z/U,a:t.rx/U+1.6,b:t.rz/U+1.6}));
const [shiloh,shechem,shean]=cities;
export const bethel={x:sites[0].x/U,z:sites[0].z/U};
export const positions=[
 [bethel.x+5,bethel.z-10,'hq'],[shiloh.x-4,shiloh.z+19,'road'],[shechem.x+27,shechem.z-14,'tower'],
 [88,-392,'cross'],[161,-368,'plain'],[river(-365)-21,-365,'ford'],
 [shean.x-5,shean.z+23,'bab'],[137,-610,'pel']
];
// Squad ID, sector, centre, rotation. The opening lines were fitted to
// the actual slope samples and town footprints at half-metre resolution.
const placements=[
 [0,3,87,-405,0.32],[1,3,101,-401,1.2],[2,2,126,-375,-0.32],[3,2,118,-381,-0.32],[4,2,138,-383,0.32],
 [5,1,170,-363,0],[6,1,172,-373,0.32],[7,1,170,-381,0.32],[8,1,178,-361,-1.2],[9,0,212,-366,0],
 [10,0,214,-358,0.32],[11,0,210,-374,0],[12,0,222,-366,1.2],[13,0,212,-350,0],[14,0,204,-378,-0.32],
 [15,4,61,-423,0.32],[16,9,183,-651,0],[17,9,183,-643,0.32],[18,10,105,-529,-0.32],[19,10,107,-537,0],
 [75,4,61,-431,0],[76,5,76,-352,0],[77,5,76,-344,0.32],[78,5,70,-358,0],[79,6,59,-319,0],
 [80,6,63,-313,-0.32],[81,8,148,-605,-0.32],[82,8,152,-615,0.7854],[83,11,82,-478,0],[84,11,82,-470,0.32],
 [120,3,87,-387,0],[121,1,154,-369,0],[122,0,200,-366,0],[123,0,200,-358,0.32],[124,4,51,-431,1.5708],
 [125,6,45,-317,0.7854],[126,7,19,-223,0],[127,7,19,-215,0.32],
 [144,6,43,-280,1.3],[145,6,61,-288,0],[146,3,90,-357,1.3],[147,4,49,-398,0],[148,1,150,-342,0],
 [149,0,189,-353,1.3],[150,1,151,-382,1.3],[151,3,100,-372,0],[152,4,74,-433,1.3],[153,6,71,-306,-.32]
];
export const formation=new Map(placements.map(([id,sector,x,z,rot])=>[id,{x,z,sector,rot}]));
export function constrain(o){
 o.x=Math.max(-15,Math.min(245,o.x));o.z=Math.max(-695,Math.min(-170,o.z));
 for(const c of cities){
  const dx=o.x-c.x,dz=o.z-c.z;
  if(Math.abs(dx)>c.a||Math.abs(dz)>c.b)continue;
  const r=Math.hypot(dx/c.a,dz/c.b);
  if(r<1){o.x=c.x+(r?dx/r:c.a);o.z=c.z+(r?dz/r:0)}
 }
}
// Walk round projecting walls instead of pressing against their centres.
export function steer(o,dx,dz){
 for(const c of cities){
  const x=o.x-c.x,z=o.z-c.z;
  if(Math.abs(x)>c.a+4||Math.abs(z)>c.b+4)continue;
  const nx=x/(c.a*c.a),nz=z/(c.b*c.b),into=nx*dx+nz*dz;
  if(into>=0)continue;
  const r=Math.hypot(x/c.a,z/c.b),d=Math.hypot(dx,dz);
  if(r>1.25||d<1.1||into>-.22*d*Math.hypot(nx,nz))continue;
  const sign=nx*dz>nz*dx?1:-1;
  return Math.atan2(-nz*sign,nx*sign)
 }
}
export function arrange(u,s,k,taken){
 const a=s.rot,c=Math.cos(a),v=Math.sin(a);
 const dx=(k%8-3.5)*1.68+Math.sin(u.id)*.34,dz=(Math.floor(k/8)-2)*1.9+Math.cos(u.id)*.37;
 const x=s.x+dx*c-dz*v,z=s.z+dx*v+dz*c;
 for(let j=0;j<=64;j++){
  const r=.57*Math.sqrt(j),X=x+r*Math.cos(j*2.4),Z=z+r*Math.sin(j*2.4);
  if(X>river(Z)-2||cities.some(t=>((X-t.x)/t.a)**2+((Z-t.z)/t.b)**2<1))continue;
  if(Math.hypot(elevation(X+.5,Z)-elevation(X-.5,Z),elevation(X,Z+.5)-elevation(X,Z-.5))>.57735)continue;
  const bucket=Math.floor(X/2)+Math.floor(Z/2)*1024;
  let clear=true;
  for(let i=-1;i<=1&&clear;i++)for(let b=-1;b<=1&&clear;b++){
   const g=taken.get(bucket+i+b*1024);
   if(g&&g.some(p=>(p.x-X)**2+(p.z-Z)**2<1.06**2))clear=false
  }
  if(!clear)continue;
  u.x=X;u.z=Z;if(!taken.has(bucket))taken.set(bucket,[]);taken.get(bucket).push(u);return
 }
 u.x=x;u.z=z;constrain(u)
}
export const cartRoute=[[34,-280],[51,-289],[56,-309],[68,-335],[73,-352],[90,-368],[123,-378],[152,-369]];
export function cartPoint(c){
 const [x,z]=cartRoute[c.leg];return {x:x+c.id*2,z:z+c.id*4.7}
}
