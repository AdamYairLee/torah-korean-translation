import * as T from './three.module.js';
import {sculpt} from './shaftArt.js?v=3.16.1';
const V=(...x)=>new T.Vector3(...x), {sin,cos,PI}=Math;
const maps=new Map();
// Object-space grain and wear. Shared mip chain for each surface, including the mirrored hand.
export function detail(mesh,kind){
 let map=maps.get(kind);
 if(!map){
  const size=kind==='ash'?256:128,buf=new Uint8Array(size*size*4);
  let seed=34327;
  for(let v=0,i=0;v<size;v++)for(let u=0;u<size;u++){
   const a=u*2*PI/size,b=v*2*PI/size,n=(seed=seed*16807%2147483647)/2147483647-.5;
   const vein=17*a+2*sin(2*b+a)+.9*sin(4*b-a)+1.5*sin(3*a);
   const value=kind==='ash'?207+13*sin(vein)+9*cos(vein*3)+13*sin(6*a+sin(b))+n*29-35*Math.max(0,cos(vein*2))**10:
    kind==='hide'?219+45*n+8*cos(20*a+4*sin(b))+6*sin(16*b-a):233+n*24+4*sin(11*a+3*sin(b*7));
   buf[i++]=value;buf[i++]=value;buf[i++]=value;buf[i++]=255
  }
  map=new T.DataTexture(buf,size,size);map.wrapT=map.wrapS=T.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;maps.set(kind,map)
 }
 const g=mesh.geometry,p=g.attributes.position,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  uv[i*2]=(x+.39*z+.06*y)/(kind==='ash'?2.8:4.2);uv[2*i+1]=(y-.27*z)/(kind==='ash'?7:4)
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2));
 Object.assign(mesh.material,{map,bumpMap:map,bumpScale:kind==='ash'?.043:kind==='hide'?.032:.012,roughness:kind==='skin'?.63:.81});
 return mesh
}
function loft(rows,n){
 const pts=[],idx=[];
 for(const [i,[y,x,z,w,d]] of rows.entries())for(let j=0;j<n;j++){
  const a=j*2*PI/n,k=i*n+j,r=i*n+(j+1)%n;
  pts.push(x+w*cos(a),y,z+d*sin(a));
  if(i)idx.push(k-n,k,r,r,r-n,k-n)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g
}
export function cup(parent,scale=1){
 const {add,finish}=sculpt();
 // Concave leather pocket, turned lip and waxed saddle stitches
 add(loft([[-1.9,0,0,.02,.02],[-1.67,0,0,1.64,.71],[-.98,0,0,3.21,1.36],[-.26,0,0,3.64,1.42],[.18,0,0,3.18,1.07],[.31,0,0,1.48,.54],[.33,0,0,.03,.03]],28),0x6c351e,.9);
 for(let j=0;j<16;j++){
  const a=j*PI/8;
  add(new T.TubeGeometry(new T.LineCurve3(V(3.6*cos(a),-.46,1.42*sin(a)),V(3.6*cos(a+.21),-.46,1.42*sin(a+.21))),2,.069,4),0xd8ab70)
 }
 const m=detail(finish(),'hide');parent.add(m);m.scale.setScalar(scale);return m
}
export function closedHand(parent,side,wardrobe,pinch,small){
 const {add,finish}=sculpt(),skin=0xbf805a;
 add(loft([[-3.36,3.5,.68,.2,.2],[-2.86,3.47,.77,1.09,1.76],[-1.56,3.2,.55,1.54,2.58],[.4,2.97,.13,1.46,2.71],[2.45,2.82,.06,1.53,2.2],[3.04,2.78,-.13,1.1,1.55],[3.23,2.66,.1,.02,.02]],small?12:20),skin);
 function finger(points,w,thumb=false){
  const line=new T.CatmullRomCurve3(points.map(p=>V(...p))),n=small?14:23,m=small?7:11;
  const g=new T.TubeGeometry(line,n,w,m),p=g.attributes.position;
  for(let i=0;i<=n;i++){
   const f=i/n,c=line.getPointAt(f),r=1.14-.29*f+.043*cos(6*PI*f)-.09*Math.exp(-((f-.66)**2)*510);
   for(let j=0;j<=m;j++){
    let k=i*(m+1)+j,b=V().fromBufferAttribute(p,k).sub(c);
    b.y*=.93;b.multiplyScalar(r*(f>.85?Math.sqrt(Math.max(.0001,1-((f-.85)/.15)**2)):1)).add(c);
    p.setXYZ(k,b.x,b.y,b.z)
   }
  }
  g.computeVertexNormals();add(g,thumb?0xcd8860:skin);
  const tip=line.getPointAt(.865),q=new T.Quaternion().setFromUnitVectors(V(1,0,0),line.getTangentAt(.865));
  const out=V(0,0,1).applyQuaternion(q);
  if(out.z<0)out.negate();
  add(new T.SphereGeometry(1,10,6).scale(w*.62,w*.46,w*.115).applyQuaternion(q).translate(...tip.addScaledVector(out,w*.76).toArray()),0xe6b496)
 }
 for(let j=0;j<4;j++){
  const y=2.25-1.47*j,r=1-.065*j,tip=pinch&&j===0;
  finger([[3.3,y,.11],[3.06,y+.08,-1.47],[1.5,y+.1,-2.4],[-.38*r,y+.04,-2.45*r],[-1.98*r,y,-1.53*r],[-2.19*r,y-.12,.2], [tip?-.8:-1.42*r,y-.16,tip?1.7:1.31*r]],.79-.033*j);
  if(!small)for(let k=0;k<2;k++)add(new T.TubeGeometry(new T.LineCurve3(V(-2.14*r,y-.44,-.75+k*.23),V(-2.67*r,y+.32,-.67+k*.23)),2,.027,4),0x925136)
 }
 finger([[3.49,-1.64,1.14],[2.91,-.02,2.04],[2,1.31,2.46],[.51,1.99,2.64],[-1.16,1.48,2.38]],1.04,true);
 const hand=detail(finish(),'skin'),limb=wardrobe.attach(),axis=V(),up=V(0,1,0);parent.add(hand,limb);
 hand.rotation.y=side*(pinch?.33:.14);
 return (x,y,z,elbow,scale)=>{
  hand.position.set(x,y,z);hand.scale.set(side*scale,scale,scale);
  hand.updateMatrix();limb.position.set(3.41,-1.61,.72).applyMatrix4(hand.matrix);
  axis.subVectors(elbow,limb.position);
  limb.scale.set(scale,Math.max(.45,axis.length()/27),scale);
  limb.quaternion.setFromUnitVectors(up,axis.normalize())
 }
}
