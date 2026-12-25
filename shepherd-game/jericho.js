// The sunken circuit follows Berakhot 54b. Stone revetments and sun-dried
// brick are inspired by Tell es-Sultan. The playable plan is interpretive.
import * as T from './three.module.js';
import {seed} from './limestone.js?v=3.4.0';
import {mineral} from './flints.js?v=3.36.0-r1';
export const site={x:16600,z:50,rx:493,rz:422};
const {sin,cos,PI,hypot}=Math;
function block(kind,lite){
 const g=kind===2?new T.IcosahedronGeometry(.57,0):new T.BoxGeometry(1,1,1,kind===3?1:lite?2:3,kind===3?1:2,kind===3?1:lite?2:3);
 const p=g.attributes.position,uv=g.attributes.uv,c=[];
 for(let j=0;j<p.count;j++){
  let x=p.getX(j),y=p.getY(j),z=p.getZ(j);
  const w=sin(x*32+y*13+z*75),r=kind===1?.155:kind===3?.025:.23;
  const bevel=1-r*(2*hypot(x,y,z)-1);
  p.setXYZ(j,x*bevel+r*.27*w,y*bevel+r*.46*sin(x*23+z*15),z*bevel-r*.32*w);
  if(kind!==2)uv.setXY(j,uv.getX(j)*1.36+.11*w,uv.getY(j)*.82+.038*w);
  const f=.83+.24*y+.077*w-(kind<2?.32:0)*Math.pow(Math.max(0,2*hypot(x,y,z)-1),2);c.push(f,f,f);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g;
}
export function buildJericho(scene,ground,collide,mobile){
 const root=new T.Group(),rnd=seed(67552),{x:X,z:Z,rx,rz}=site;
 root.name='Jericho • sunken circuit';root.position.set(X,0,Z);scene.add(root);
 const types=[[],[],[],[]],o=new T.Object3D(),dust=new T.Color();
 function piece(k,x,y,z,w,h,d,a,col,tilt=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(tilt,a,-tilt*.64,'YXZ');o.updateMatrix();
  types[k].push([o.matrix.clone(),dust.setHex(col).multiplyScalar(.78+.43*rnd()).clone()]);
 }
 function land(x,z){return ground(X+x,Z+z)}
 function wall(x,z,w,d,a,courses,ring=false){
   const dx=cos(a),dz=-sin(a);
   const floor=land(x,z),base=Math.min(floor-7,land(x-dx*w*.5,z-dz*w*.5)-5,land(x+dx*w*.5,z+dz*w*.5)-5);
   const sill=floor+(ring?9:12),top=sill+courses*9;
   collide(X+x,Z+z,w-1,d-1,a,'ruin',base,top);
   // Continuous battered core, inset below the surviving facing stones.
   piece(3,x,(base+top-3)/2,z,w+.8,top-base-3,d*.89,a,0x896346);
   for(let row=0;row<=courses;row++){
     const n=Math.ceil(w/(row?19:21))+(row%2),len=w/n;
     let start=-w*.5;
     for(let j=0;j<n;j++){
       const end=j===n-1?w*.5:len*(j+1+.32*(rnd()-.5))-w*.5;
       const t=(start+end)*.5,h=row?9.85:sill-base;
       const erosion=row===courses?1.15*rnd():0;
       piece(row?1:0,x+t*dx,(row?sill+(row-.5)*9:base+h/2),z+t*dz,end-start+1.55,h+1.14*rnd()-erosion,d*(1.14-.021*row+.086*rnd()),a+(rnd()-.5)*.087,
         row?(rnd()<.19?0x946144:0xb98c68):(rnd()<.45?0x897561:0xa29686),.119*(rnd()-.5));
       start=end;
     }
   }
   for(let j=0;j<(ring?21:11);j++){
     const t=w*(rnd()-.5),b=(rnd()<.5?-1:1)*(d*.5+30*rnd()**2),u=x+dx*t-dz*b,v=z+dz*t+dx*b,k=3+rnd()*(ring?15:11);
     piece(2,u,land(u,v)+.13*k,v,k*1.6,k*.94,k,rnd()*PI,rnd()<.47?0xb08a66:0x90755c,rnd()*.7);
   }
 }
 function line(x,z,u,v,d,h,ring=false){
   const a=Math.atan2(z-v,u-x),L=hypot(u-x,v-z),n=Math.ceil(L/49);
   for(let j=0;j<n;j++){
     const t=(j+.5)/n;
     wall(x+(u-x)*t,z+(v-z)*t,L/n+1,d,a,Math.max(0,Math.round(h*(1-t*.48)+rnd()*1.8-1)),ring);
   }
 }
 const perimeter=[];
 for(let j=0;j<64;j++){
   const a=j*PI/32,r=1+.022*sin(5*a)+.018*cos(7*a);
   perimeter.push([rx*r*cos(a),rz*r*sin(a)]);
 }
 for(let j=0;j<64;j++){
   if(j%16<2||j%16>13||[7,23,36,56].includes(j))continue;
   line(...perimeter[j],...perimeter[(j+1)%64],39,Math.round(2.6+2.2*cos(j*.72)),true);
 }
 // Offset lanes on both sides of a clear cross-axis, with open courts.
 for(const [x,z,w,d,a,h] of [
   [-303,-121,132,110,.21,7],[-132,-114,97,94,-.08,4],[-163,-261,146,82,-.25,6],
   [151,-236,136,118,.19,5],[122,-94,99,68,.14,2],[310,-121,108,116,.38,7],
   [-318,114,98,96,-.27,4],[-149,144,123,139,.04,8],[-84,298,112,66,.07,3],
   [149,148,149,132,-.13,6],[311,127,92,94,-.37,4],[130,293,125,74,.14,4]
 ]){
   const pos=(u,v)=>[x+u*cos(a)+v*sin(a),z+v*cos(a)-u*sin(a)];
   const l=-w/2,r=w/2,b=Math.sign(z)*d/2,f=-b;
   line(...pos(l,b),...pos(r,b),19,h);
   line(...pos(l,b),...pos(l,f),18,h-1);
   line(...pos(r,b),...pos(r,f*.8),17,h*.58);
   line(...pos(l,f),...pos(l+w*.32,f),16,h*.5);
   if(w>115)line(...pos(-4,b),...pos(-4,0),14,2);
 }
 const batches=types.map((parts,k)=>{
   const mesh=new T.InstancedMesh(block(k,mobile),mineral(mobile),parts.length);
   parts.forEach(([m,c],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,c)});
   mesh.receiveShadow=true;mesh.castShadow=k===3;
   mesh.computeBoundingSphere();root.add(mesh);return mesh;
 });
 (scene.userData.prewarm??=[]).push(batches[0]);
 root.visible=false;
 return {...site,root,contains:p=>((p.x-X)/rx)**2+((p.z-Z)/rz)**2<1.26,
  update(p,slow){
    const dist=(p.x-X)**2+(p.z-Z)**2;
    root.visible=dist<(mobile?3200:4400)**2;
    batches[0].visible=batches[1].visible=dist<(mobile?1350:2050)**2;
    batches[2].visible=dist<(slow?760:mobile?920:1270)**2;
  }};
}
