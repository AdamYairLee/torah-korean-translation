// Local coordinates: +z faces south. The playable quays keep their own gates.
// Plans draw on the Tiberias southern gate and the Iron Age gate at et-Tell.
// Unexcavated superstructures and domestic buildings are artistic interpretations.
import * as T from './three.module.js';
import {carve} from './masonry.js?v=3.31.0';

export function lakeTown(site,{walls,far,beams,house,collide,base,rng,mobile,terracotta}){
 const roman=site.id===4,pi=Math.PI,{sin,cos,hypot}=Math;
 const color=roman?0x838080:0x595558;
 const collision=(x,z,w,d,a,y,h)=>collide(site.x+x,site.z+z,w,d,a,'galileeWall',base+y,base+y+h);
 const tone=new T.Color();
 function paint(g,hex,scale=1){
  const p=g.attributes.position,t=new T.BufferAttribute(new Float32Array(3*p.count),3);
  tone.setHex(hex).multiplyScalar(scale);
  for(let i=0;i<p.count;i++)t.setXYZ(i,tone.r,tone.g,tone.b);
  return g.setAttribute('color',t);
 }
 function block(x,z,w,d,y,h,a=0,kind='wall',hex=color,solid=true){
  const detail=kind==='trim'||kind==='brick'||kind==='wood';
  const make=low=>carve(w,h,d,hex,rng()*1e7|0,low?'remote':'house',low||mobile).rotateY(a).translate(x,y+h*.5,z);
  if(kind==='brick'||kind==='wood'){
   const geo=paint(make(true),hex);
   (kind==='brick'?terracotta:beams).push(geo);
  }else walls.push(make(detail||h<15));
  if(!detail)far.push(make(true));
  if(solid)collision(x,z,w,d,a,y,h);
 }
 function span(a,b){
  const [x,z]=a,[u,v]=b,A=Math.atan2(z-v,u-x),w=hypot(x-u,z-v)+10,X=(x+u)*.5,Z=(z+v)*.5;
  const H=roman?109:78+10*rng(),D=roman?30:46;
  block(X,Z,w,D,-23,H+23,A,'wall',color,false);
  collision(X,Z,w,D,A,-23,H+23+(roman?7:20));
  block(X,Z,w+3,D+10,-12,32,A,'trim',0x453e37,false);
  if(roman){
   block(X,Z,w+1,D+7,H,7,A,'trim',0xe4cdad,false);
   for(let j=17;j<w-10;j+=41)block(X+(j-w/2)*cos(A),Z-(j-w/2)*sin(A),22,23,H+7,15,A,'trim',color,false);
  }else{
   block(X,Z,w,D-7,H,15,A,'brick',0xbf9565,false);
   block(X,Z,w+2,D-3,H+15,5,A,'trim',0x827663,false);
   for(let j=50;j<w-23;j+=76)block(X+(j-w/2)*cos(A),Z-(j-w/2)*sin(A),19,D+18,-12,H+15,A,'trim',0x706359);
  }
 }
 function chain(points){for(let i=1;i<points.length;i++)span(points[i-1],points[i])}
 // Elliptical and circular courses are unwrapped in metres, never stretched around one UV tile.
 function round(x,z,r,top,y,h,hex,high=false,flutes=false){
  const sides=flutes?(mobile?9:13):(mobile?18:28);
  const geo=new T.CylinderGeometry(top,r,h,sides),{uv,position:p}=geo.attributes;
  for(let i=0;i<p.count;i++)uv.setXY(i,(uv.getX(i)*pi*(r+top)+x)/265,(p.getY(i)+y)/167);
  paint(geo,hex).translate(x,y+h*.5,z);walls.push(geo);
  if(high){
   const reduced=new T.CylinderGeometry(top,r,h,10);
   far.push(paint(reduced,hex).translate(x,y+h*.5,z));
   for(let i=0;i<4;i++)collision(x,z,1.86*r,.764*r,i*pi/4,y,h+7);
  }
 }
 function tower(x,z,R,H){
  round(x,z,R,R*.92,-16,H+16,0xaea196,true);
  for(const [y,r,h] of [[0,1.06,23],[H-22,.96,5],[H-.5,.99,8]])round(x,z,r*R,r*R-.8,y,h,0xd3c4ad);
  for(let j=0;j<12;j++){
   const a=j*pi/6;
   block(x+sin(a)*R*.8,z+cos(a)*R*.8,R*.29,12,H+7,15,a,'trim',0xa39888,false);
   if(j%2===0)block(x+sin(a)*R*.944,z+cos(a)*R*.944,6,2,H-53,22,a,'wood',0x211811,false);
  }
 }
 function arch(x,z,A){
  // Semicircular voussoirs. Low collision plane starts above the player's head.
  const n=15;
  for(let i=0;i<n;i++){
   const g=new T.BoxGeometry(1,1,39),{position:p,uv}=g.attributes;
   for(let j=0;j<p.count;j++){
    const a=pi*(i+.5+p.getX(j)*.98)/n,r=56+(p.getY(j)+.5)*(i===7?24:18);
    p.setXYZ(j,-r*cos(a),77+r*sin(a),p.getZ(j));
    uv.setXY(j,uv.getX(j)*.04+.02,uv.getY(j)*.068+.01);
   }
   g.computeVertexNormals();paint(g,i===7?0xffefd1:0xd4c1a4);
   walls.push(g.rotateY(A).translate(x,0,z));
  }
  collision(x,z,120,36,A,114,40);
  for(const s of [-1,1]){
   const u=x+s*66*cos(A),v=z-s*66*sin(A);
   block(u,v,20,39,-6,82,A);
   block(u,v,26,44,71,7,A,'trim',0xffeed3,false);
  }
 }
 function roof(x,z,w,d,h){
  // Shallow steps follow the pitch of the visible clay roof.
  for(let k=-3;k<=3;k++)collide(site.x+x,site.z+z+d*k/7,w,d/7,0,'galileeTile',base+h,base+h+24-6*Math.abs(k));
  const a=Math.atan2(21,d*.5),slope=hypot(d*.5,21);
  for(const s of [-1,1]){
   const put=(g,hex,dx,dy)=>terracotta.push(paint(g,hex).rotateX(a*s).translate(x+dx,h+dy,z+s*d*.25));
   put(new T.BoxGeometry(w,4,slope),0xa45332,0,10);
   for(let k=-w/2+1;k<w/2;k+=mobile?10:7)
    put(new T.CylinderGeometry(1.5,1.65,slope,5,1,true).rotateX(pi/2),rng()>.5?0xce7143:0xc06639,k,12.3);
  }
  block(x,z,w+1,5,h+20,5,0,'brick',0xdd8752,false);
 }
 if(roman){
  // Chamfered quarters around a straight cardo and a transverse harbour street.
  for(const s of [-1,1])for(const t of [-1,1]){
   chain([[s*64,t*395],[s*217,t*395],[s*433,t*176],[s*456,t*64]]);
   tower(433*s,176*t,37,139);
  }
  for(const s of [-1,1]){
   tower(117*s,395,55,176);tower(456,108*s,44,154);
   block(85*s,-395,48,52,-14,140);block(-456,86*s,48,52,-14,140);
  }
  arch(0,395,0);arch(456,0,pi/2);arch(0,-395,pi);arch(-456,0,-pi/2);
  for(const s of [-1,1])for(const t of [-1,1]){
   for(let j=0;j<5;j++){
    const x=78*s,z=t*(78+j*54);
    round(x,z,12,12,0,7,0xeddfc7,false,true);
    round(x,z,8,6.5,7,76,0xf1e4d2,false,true);
    round(x,z,7,12,83,9,0xffebd2,false,true);
    collide(site.x+x,site.z+z,16,16,0,'northernStone',base,base+105);
   }
   block(78*s,186*t,23,243,92,9,0,'trim',0xffefcf,false);
   block(78*s,186*t,29,247,101,4,0,'brick',0xc68c61,false);
   if(s===1&&t===-1)continue; // Shelter lot by the harbour street.
   house(205*s,148*t,131,101,97,-s*pi/2);
   roof(205*s,148*t,132,155,118);
  }
  for(const s of [-1,1])house(s*326,-96,88,76,122,pi);
  // Turn the basalt flag courses diagonally across the cardo.
  const avenue=carve(135,3,767,0xaba398,63,'remote',true),{position:p,uv}=avenue.attributes;
  for(let j=0;j<p.count;j++)uv.setXY(j,(p.getX(j)+p.getZ(j))/349,(p.getZ(j)-p.getX(j))/247);
  walls.push(avenue.translate(0,-.7,0));
  for(const s of [-1,1])block(261*s,0,385,111,-2.4,3,0,'trim',0x8b867d,false);
 }else{
  // Deliberately non-concentric perimeter with a broad double gate to the lake.
  chain([[-48,-236],[-146,-210],[-258,-115],[-291,23],[-227,138],[-91,209]]);
  chain([[48,-236],[123,-226],[243,-135],[296,20],[233,154],[91,209]]);
  for(const s of [-1,1]){
   const keep=(x,z,w,d,h)=>{
    block(x,z,w,d,-15,h+15,0,'wall',color,false);
    collision(x,z,w,d,0,-15,h+47);
    block(x,z,w+7,d+7,-9,28,0,'trim',0x413b36,false);
    block(x,z,w-6,d-6,h,27,0,'brick',0xcda779,false);
    for(const j of [-1,0,1]){
     block(x+j*17,z+d*.5-2.5,5,1.5,h+7,14,0,'wood',0x36261b,false);
     block(x+j*17,z+d*.5-1.5,9,3.5,h+20,2,0,'wood',0x94603b,false);
    }
    block(x,z,w,d,h+27,5,0,'wood',0x805334,false);
    for(let i=-1;i<=1;i++)block(x+i*20,z+d*.5+1,6,9,h-4,6,0,'wood',0x775438,false);
   };
   keep(s*92,213,85,76,111);keep(s*74,-232,56,46,79);
   // Two open chambers on either side of the inner passage.
   block(s*115,109,16,118,-8,101);
   for(const z of [54,109,164])block(s*81,z,76,13,-5,106);
   block(s*82,109,89,126,101,11);
   block(s*82,109,89,126,112,13,0,'brick',0xc5a277,false);
   for(const z of [79,137])block(s*87,z,20,33,0,13,0,'trim');
   house(s*176,-27,92,71,86,-s*1.55);
   if(s<0)house(s*92,-136,81,68,92,-s*.17);
  }
  for(const z of [55,163,209]){
   block(0,z,116,23,85,12,0,'wood',0x7a452a,false);
   collision(0,z,116,23,0,85,30);
   block(0,z,118,20,97,18,0,'brick',0xc2986c,false);
  }
  block(0,-232,105,18,84,10,0,'wood',0x754530);
  for(let j=0;j<11;j++)block(0,17+j*23,91+rng()*6,22.6,-2,3+rng()*.35,0,'trim',0x948679,false);
 }
}
