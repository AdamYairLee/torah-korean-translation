// Reusable architectural detail. Coordinates and dimensions use the game's
// 40 units/metre. The walkable planes and roof exits live in town.js.
import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
import {finish} from './craft.js?v=3.9.0';
import {grainMap} from './masonry.js?v=3.31.0';

const tau=2*Math.PI;
const clay=(profile,segments)=>new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),segments);
function join(list){
 const geom=mergeGeometries(list);
 for(const part of list)part.dispose();
 geom.computeBoundingSphere();
 return geom;
}
function shade(g,color,val){
 const p=g.attributes.position,base=new T.Color(color),a=new Uint8Array(p.count*3);
 for(let j=0;j<p.count;j++){
   const k=255*val(p.getX(j),p.getY(j),p.getZ(j),j);
   a[3*j]=Math.min(255,base.r*k);
   a[3*j+1]=Math.min(255,base.g*k);
   a[3*j+2]=Math.min(255,base.b*k);
 }
 g.setAttribute('color',new T.Uint8BufferAttribute(a,3,true));return g;
}
function jar(mobile){
 const body=clay([[0,.1],[5,.1],[6.3,1],[8.7,7],[9,11],[8,15],[5.4,18],[3.6,19.3],[3.4,22],[4.4,22.6],[4.4,24],[2.8,24],[2.5,21],[2.8,18],[0,16]],mobile?10:16);
 const parts=[shade(body,0xd59265,(x,y,z)=>Math.hypot(x,z)<3?.2:y<2?.55:y>19||Math.abs(y-11)<.1?.68:1.04)];
 for(const k of [-1,1]){
   const curve=new T.CatmullRomCurve3([[3.3,21],[6.4,20],[9,17.2],[8.2,13.4]].map(([x,y])=>new T.Vector3(k*x,y,0)));
   parts.push(shade(new T.TubeGeometry(curve,mobile?5:9,1.08,mobile?4:6,false),0x9d583b,()=>1));
 }
 return join(parts);
}
function basket(mobile){
 const parts=[],N=mobile?12:20,rows=mobile?6:9;
 const profile=[[0,.1],[8,.1]];
 for(let j=1;j<=rows;j++)profile.push([8+3*j/rows,15*j/rows]);
 profile.push([9.7,15],[8.7,11],[0,11]);
 const body=clay(profile,N);
 parts.push(shade(body,0xc49052,(x,y,z,j)=>y<1?.52:((j+j%(N+1))%3===0?.79:1)));
 for(const y of [4,11,15])parts.push(shade(new T.TorusGeometry(8+y*.2,.74,4,N).rotateX(Math.PI/2).translate(0,y,0),0x805027,()=>1));
 const grain=new T.SphereGeometry(9.9,N,5,0,tau,0,1.55).scale(1,.44,1).translate(0,13.1,0);
 parts.push(shade(grain,0xedbc67,(x,y,z,j)=>.81+.25*Math.cos(x*7+z*5)));
 return join(parts);
}
function rug(mobile){
 const g=new T.PlaneGeometry(40,46,mobile?8:14,mobile?8:12).rotateX(-Math.PI/2);
 const p=g.attributes.position;
 const mat=shade(g,0xf5d6a2,(x,y,z,j)=>{
   p.setY(j,.65+.32*Math.sin(x*.77+z*.022)+1.3*Math.pow(Math.abs(x)/20,7));
   return Math.abs(z)>18?.53:1;
 });
 g.computeVertexNormals();
 const parts=[mat];
 const roll=new T.CylinderGeometry(3.7,3.7,40,mobile?8:14).rotateZ(Math.PI/2).translate(0,3.7,22);
 parts.push(shade(roll,0x9c5a39,()=>1));
 return join(parts);
}
function hardware(mobile){
 const parts=[shade(new T.TorusGeometry(3.05,.63,5,mobile?10:16).rotateX(.19).translate(0,-2.7,1.2),0xb88142,()=>1)];
 parts.push(shade(new T.CylinderGeometry(2.3,3,1.2,8).rotateX(Math.PI/2),0x774424,()=>1));
 return join(parts);
}
// Small spatial lists. Update only when leaving a 40-unit area. Reuse the
// instance buffers and the single draw per type across all neighbourhoods.
export function roofGoods(quarter,mobile){
 const ceramic=new T.MeshStandardMaterial({vertexColors:true,roughness:.76});
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.61,roughness:.43});
 const reed=finish('loom'),linen=finish('loom');
 if(mobile){reed.bumpMap=linen.bumpMap=null}
 else{ceramic.bumpMap=grainMap();ceramic.bumpScale=.065}
 const batches=[],dummy=new T.Object3D();
 function pool(g,mat,name){
   const instances=[];
   const mesh=new T.InstancedMesh(g,mat,quarter.houses.length*2);
   mesh.name=name;mesh.count=0;mesh.visible=false;
   mesh.receiveShadow=true;mesh.castShadow=!mobile&&mat!==metal;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   quarter.proceduralGroup.add(mesh);
   batches.push({instances,mesh});
   return (x,y,z,yaw,size,color)=>{
     dummy.position.set(x,y,z);dummy.rotation.y=yaw;dummy.scale.setScalar(size);
     dummy.updateMatrix();
     instances.push({x,z,matrix:dummy.matrix.clone(),color:new T.Color(color)});
   };
 }
 const pot=pool(jar(mobile),ceramic,'Handled terracotta');
 const bin=pool(basket(mobile),reed,'Bound reed hampers');
 const mat=pool(rug(mobile),linen,'Linen drying rolls');
 const ring=pool(hardware(mobile),metal,'Bronze door pulls');
 quarter.houses.forEach((h,j)=>{
   const {x,z,width:w,depth:d,rotation:a,ground,height,doorDirection:f}=h;
   const wide=h.district==='market'||h.district==='craft';
   const offset=(j%2?1:-1)*(wide?15:12);
   ring(h.doorX+Math.cos(f)*offset+Math.sin(f)*3.05,h.sill+39,h.doorZ-Math.sin(f)*offset+Math.cos(f)*3.05,f,1,0xffdfb9);
   if(j%5===2||x===486&&z===1489)return;
   const c=Math.cos(a),s=Math.sin(a),u=(j%2?1:-1)*(w/2-25),v=d/2-26;
   const place=(item,i,k,yaw,size,color)=>item(x+c*i+s*k,ground+height+10,z-s*i+c*k,a+yaw,size,color);
   place(j%3?pot:bin,u,v,j*.46,.91+.07*(j%3),j%4?0xffedcf:0xeca979);
   if(j%3===1&&w>150)place(pot,u-Math.sign(u)*16,v-8,-.41,.62,0xc49c77);
   if(w>=125)place(mat,-u,v-7,.06*Math.cos(j),.83,[0xcce7ee,0xe1b880,0xde8773][j%3]);
 });
 let prevX=Infinity,prevZ=Infinity,prevRange=0;
 return (p,tier)=>{
   const range=mobile?(tier?380:590):920;
   if(range===prevRange&&(prevX-p.x)**2+(prevZ-p.z)**2<1600)return;
   prevRange=range;prevX=p.x;prevZ=p.z;
   for(const {instances,mesh} of batches){
     let n=0;
     for(const q of instances)if((q.x-p.x)**2+(q.z-p.z)**2<range*range){
       mesh.setMatrixAt(n,q.matrix);mesh.setColorAt(n++,q.color);
     }
     mesh.count=n;mesh.visible=n>0;
     if(!n)continue;
     mesh.computeBoundingSphere();
     for(const [attr,stride] of [[mesh.instanceMatrix,16],[mesh.instanceColor,3]]){
       attr.clearUpdateRanges();attr.addUpdateRange(0,n*stride);attr.needsUpdate=true;
     }
   }
 };
}
