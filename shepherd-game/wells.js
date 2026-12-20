import * as T from "./three.module.js";
import * as R from "./rift.js?v=3.17.0";
import {seed} from "./limestone.js?v=3.4.0";
import {mergeGeometries} from "./BufferGeometryUtils.js";

// Gameplay destination on a local summit of the compressed eastern terrain.
export const peak={x:8472,z:6212};
export const trail=[[1020,-120],[1680,420],[2780,1060],[3860,1920],[4700,2580],[5400,3450],[6190,3880],[7140,4960],[7760,5330],[peak.x,peak.z]];
export function sites(key){
 const random=seed(key),wells=[];
 for(let j=3;j<9;j++){
  const [x,z]=trail[j],[u,v]=trail[j+1];
  let best,score=Infinity;
  for(let k=0;k<32;k++){
   const f=j===8?.04+random()*.18:.21+random()*.48,a=x+(u-x)*f+random()*140-70,b=z+(v-z)*f+random()*140-70;
   const h=R.floor(a,b);
   let slope=0;
   for(let n=0;n<12;n++){
    const radius=n<6?32:74;
    slope=Math.max(slope,Math.abs(R.floor(a+Math.cos(n*1.047)*radius,b+Math.sin(n*1.047)*radius)-h)/radius);
   }
   slope=Math.round(slope*1000)/1000;
   if(slope<score){best={x:a,z:b,y:h};score=slope;}
   if(score<.09)break;
  }
  best.y=R.floor(best.x,best.z);
  wells.push(best);
 }
 return wells;
}
let model;
function build(){
 const random=seed(575),parts=[];
 function part(g,color,x=0,y=0,z=0){
  const p=g.index?g.toNonIndexed():g;
  p.translate(x,y,z);
  const col=new T.Color(color),count=p.attributes.position.count;
  const a=new Float32Array(3*count);
  for(let j=0;j<count;j++)col.toArray(a,3*j);
  p.setAttribute('color',new T.BufferAttribute(a,3));parts.push(p);
 }
 for(let j=0;j<4;j++)for(let k=0;k<15;k++){
  const a=(k+.5*(j%2))*Math.PI*2/15;
  const h=j===0?34:6.4+random()*.7;
  // Wedge-shaped facing stones, broader at the outer radius. Recess
  // both edges and leave small joints over a dark inner lining.
  const g=new T.BoxGeometry(10.2,h,8+random(),2,2,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const edge=Math.abs(y)>h*.42;
   x*=(25+z)/25;
   p.setXYZ(i,x*(edge?.956:1),y+.2*Math.sin(a*28+x+z),z-(edge?.54:0)+.35*Math.sin(x*.73+y*.35+a*11));
  }
  g.computeVertexNormals();g.rotateY(a);
  part(g,new T.Color().setHex([0xc9ad87,0xad9270,0x967c5b,0xc7a77b,0xb69978][Math.floor(random()*5)]),
   25*Math.sin(a),j===0?-17:j*7-3.5,25*Math.cos(a));
 }
 part(new T.CylinderGeometry(27,27,38,32,1,true),0x5e4b39,0,1);
 part(new T.CylinderGeometry(22,22,3,30),0x28727a,0,12);
 part(new T.TorusGeometry(17,.32,3,28).rotateX(Math.PI/2),0x78cabc,0,13.6);
 for(const x of [-25,25]){
  part(new T.CylinderGeometry(2.5,3,51,8),0x663820,x,42);
  for(const y of [55,57,59])part(new T.CylinderGeometry(3.2,3.2,1.6,8),0xc89759,x,y);
 }
 part(new T.CylinderGeometry(2.6,2.8,68,10).rotateZ(Math.PI/2),0x82491e,0,62);
 for(let i=-5;i<=5;i++)part(new T.CylinderGeometry(3.5,3.5,1.25,9).rotateZ(Math.PI/2),0xd3ac72,i*1.32,62);
 part(new T.CylinderGeometry(.65,.65,35,5),0xd5ac72,4,44,3);
 part(new T.CylinderGeometry(5,4,8,10,1,true),0x975732,4,25,3);
 for(const y of [22,28])part(new T.CylinderGeometry(5.1,5.1,.95,10),0x49352a,4,y,3);
 part(new T.TorusGeometry(4.8,.55,4,12,Math.PI),0x553621,4,29,3);
 return new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84}));
}
export function install(mt,scene,colliders,key){
 mt.wellSeed=key>>>0;
 mt.wells=sites(mt.wellSeed);
 mt.wellGroup?.removeFromParent();
 for(let k=colliders.length-1;k>=0;k--)if(colliders[k].type==='well')colliders.splice(k,1);
 const group=mt.wellGroup=new T.Group();scene.add(group);
 model??=build();
 for(const w of mt.wells){
  const m=model.clone();m.position.set(w.x,w.y,w.z);m.rotation.y=w.x%Math.PI;
  group.add(m);m.visible=false;
  colliders.push({shape:'circle',type:'well',r:30,x:w.x,z:w.z});
 }
}
export function source(mt,p,mobile){
 if(!mt.wells)return;
 let site=null;
 for(let j=0;j<mt.wells.length;j++){
  const w=mt.wells[j],d=(p.x-w.x)**2+(p.z-w.z)**2;
  mt.wellGroup.children[j].visible=d<(mobile?1250:2250)**2;
  if(d<310**2)site=w;
 }
 if(mt.boarded)return;
 if(site)return site;
 if(p.x>16000&&p.z<430&&R.shore(p.x,p.z)<300){
  return {river:true,z:p.z};
 }
}
// Arrive using the usual collision sweeps. Never give water for the player's
// proximity alone. The group may graze along either bank, never at the sea.
export function forage(site,s,j,count,clock){
 const d=s.userData,p=s.position;
 if(!site){d.feeding=null;return}
 const target=d.waterTarget??=new T.Vector3();
 let x,z,kind='water',face;
 if(site.river){
  const m=Math.min(count,8),row=Math.floor(j/m);
  z=Math.min(292,Math.max(-3490,site.z))+((j%m)-(m-1)/2)*47+row*7;
  const b=R.banks(z),west=p.x<(b.left+b.right)/2;
  const grazing=((clock+j*1.83)%11)>6;
  if(grazing)kind='grass';
  x=(west?b.left:b.right)+(west?-1:1)*((grazing?82:9)+row*49);
  if(row>0)kind='grass';
  face=west?0:Math.PI;
 }else{
  const a=2*Math.PI*(j%8)/Math.min(count,8)+Math.floor(j/8)*.4;
  const r=59+Math.floor(j/8)*43;
  x=site.x+r*Math.cos(a);z=site.z+r*Math.sin(a);face=Math.PI-a;
  if(j>=8)kind=null;
 }
 const close=Math.hypot(x-p.x,z-p.z)<24;
 d.feeding=close?kind:null;
 if(close)s.rotation.y+=Math.atan2(Math.sin(face-s.rotation.y),Math.cos(face-s.rotation.y))*.16;
 return target.set(x,0,z);
}
