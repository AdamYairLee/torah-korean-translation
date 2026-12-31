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
    kind==='hide'?219+45*n+8*cos(20*a+4*sin(b))+6*sin(16*b-a):239+n*16+2*sin(19*a+3*sin(b*7));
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
import {hands} from './palm347.js?v=3.47.0';
const grips=[];
function sculptedGrip(pinch,small,cord){
 const variant=(pinch?2:0)+(small?1:0),id=variant+(cord?4:0);
 if(!grips[id]){
  const [count,data]=hands[variant],bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0));
  const view=new DataView(bytes.buffer),g=new T.BufferGeometry(),xyz=new Float32Array(count*3);
  const rgb=new Float32Array(count*3),tint=new T.Color(),start=count*9;
  for(let k=0;k<xyz.length;k++)xyz[k]=view.getInt16(2*k,true)/4096;
  // Curl the distal pads around the thinner pair of cords. Deform once,
  // including the nail beds, leaving the wrist attachment unchanged.
  if(cord)for(let k=0;k<xyz.length;k+=3){
   const x=xyz[k],y=xyz[k+1],z=xyz[k+2];
   const close=1-T.MathUtils.smoothstep(x,0,2.9);
   xyz[k]+=close*(.6+.56*T.MathUtils.smoothstep(z,-1.8,1.6))*(1-.35*T.MathUtils.smoothstep(y,.6,2));
   xyz[k+2]-=close*.33*Math.max(-1,Math.min(1,z));
  }
  for(let k=0,u=count*6;k<rgb.length;k+=3,u+=3)
   tint.setRGB(bytes[u]/255,bytes[u+1]/255,bytes[u+2]/255,T.SRGBColorSpace).toArray(rgb,k);
  const faces=new Uint16Array((bytes.length-start)/2);
  for(let k=0;k<faces.length;k++)faces[k]=view.getUint16(start+2*k,true);
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  g.setAttribute('color',new T.BufferAttribute(rgb,3));g.setIndex(new T.BufferAttribute(faces,1));g.computeVertexNormals();
  grips[id]=detail(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true})),'skin')
 }
 return grips[id].clone()
}
export function closedHand(parent,side,wardrobe,pinch,small){
 const hand=sculptedGrip(pinch,small,side>0&&!pinch),limb=wardrobe.attach(),axis=V(),up=V(0,1,0);parent.add(hand,limb);
 hand.rotation.y=side*(pinch?.09:.19);
 return (x,y,z,elbow,scale,roll=0)=>{
  hand.rotation.z=roll;
  hand.position.set(x,y,z);hand.scale.set(side*scale,scale,scale);
  hand.updateMatrix();limb.position.set(3.56,-1.64,1.08).applyMatrix4(hand.matrix);
  axis.subVectors(elbow,limb.position);
  limb.scale.set(scale,Math.max(.45,axis.length()/27),scale);
  limb.quaternion.setFromUnitVectors(up,axis.normalize())
 }
}
