import * as T from './three.module.js';
import {seed} from './limestone.js?v=3.4.0';
const {cos,sin,PI,abs,min,max}=Math;
const recipes=new Map();
// The length axis runs nose to tail. The crown faces +y. Both the live shoal
// and the landed fish use the same tapered profiles and forked tail.
function fishModel(low){
 if(recipes.has(low))return recipes.get(low);
 const p=[],rgb=[],uv=[],index=[],tint=new T.Color(),light=new T.Color();
 function point(x,y,z,c,u=0,v=0){
  p.push(x,y,z);rgb.push(c.r,c.g,c.b);uv.push(u,v);return p.length/3-1;
 }
 function fan(points,c){
  let base=p.length/3;
  for(const [x,y,z] of points)point(x,y,z,tint.setHex(c));
  for(let k=1;k<points.length-1;k++)index.push(base,base+k,base+k+1);
 }
 const slices=low?7:11;
 const rings=[[8,.31,.32,-.32],[7.26,1.22,.94,-.11],[5.68,2.1,1.27,.16],[4.12,2.48,1.44,.21],[3.9,2.4,1.38,.17],[3.64,2.52,1.46,.19],[1.48,2.9,1.5,.21],[-1.6,2.59,1.29,.22],[-4.6,1.52,.78,.18],[-6,.71,.4,.18],[-6.8,.76,.34,.18]];
 rings.forEach(([x,h,w,o],j)=>{
  for(let i=0;i<=slices;i++){
   const a=i/slices*PI*2,side=cos(a);
   tint.setHex(0xe2d5af).lerp(light.setHex(0xafc3ba),min(1,max(0,side+.94)));
   tint.lerp(light.setHex(0x2a4949),max(0,side)**1.28);
   tint.multiplyScalar(j===4?.38:j===3?.78:j<3?.85:.84+.16*cos(3.9*x)*max(0,side+.2));
   const k=point(x,o+h*side,w*sin(a),tint,j>4?(x+7)/13:0,i/slices);
   if(i&&j)index.push(k-slices-2,k-slices-1,k,k-slices-2,k,k-1);
  }
 });
 fan([[-5.8,.28,0],[-10,3.16,0],[-9.18,.22,0],[-10,-2.32,0]],0x795537);
 fan([[4,2.47,0],[1.34,4.06,0],[-2.52,3.56,0],[-5.3,1.31,0]],0x687259);
 fan([[.3,-2.16,0],[-4.56,-2.4,0],[-5.12,-.55,0]],0xaa7748);
 for(const s of [-1,1]){
  fan([[3.72,-.13,1.49*s],[.14,-1.59,1.45*s],[1.31,-.23,1.56*s]],0xc18552);
  fan([[8.08,-.36,.34*s],[6.64,-.69,1.13*s],[8.05,-.59,.4*s]],0x542d25);
  for(const [r,c,d,x,y] of [[.57,0x433127,1.18,6.18,.53],[.44,0xe2b15d,1.23,6.18,.53],[.32,0x111916,1.28,6.18,.53],[.101,0xfffeed,1.33,6.31,.67]]){
   const ring=[];
   for(let j=0;j<(low?6:10);j++){
    const a=2*PI*j/(low?6:10);
    ring.push([x+r*cos(a),y+r*sin(a),s*(d-.24*r*cos(a))]);
   }
   fan(ring,c);
  }
 }
 const g=new T.BufferGeometry();
 for(const [k,b,n] of [['position',p,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(b,n));
 g.setIndex(index);g.computeVertexNormals();
 const N=low?64:128,bytes=new Uint8Array(N*N*4);
 for(let i=0;i<N*N;i++){
  const v=i/N/N*22,u=i%N/N*17+.5*(Math.floor(v)%2),y=v%1-.5;
  const level=216+33*cos(PI*2*(u-y*y))*(1-y*y*3.8);
  bytes.set([level,level,level,255],i*4);
 }
 const map=new T.DataTexture(bytes,N,N);
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 const mat=new T.MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:.12,metalness:.12,roughness:.26,side:T.DoubleSide});
 // Iridescent edge and the silver lateral band share the scales' UVs.
 mat.customProgramCacheKey=()=>'lake-scales-342';
 mat.onBeforeCompile=q=>{
  q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',` 
   float shine=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
   float band=1.-smoothstep(.006,.042,abs(vMapUv.y-.25));
   outgoingLight+=diffuseColor.rgb*(.27*shine+.08*band);
   #include <opaque_fragment>`);
 };
 const model={g,mat};recipes.set(low,model);return model;
}
export function school(low,n){
 const {g,mat}=fishModel(low);
 const fish=new T.InstancedMesh(g,mat,n);
 fish.receiveShadow=true;return fish;
}
export function catchTray(root,deck,tables,mobile){
 const rng=seed(5811),o=new T.Object3D(),shade=new T.Color();
 const row=mobile?5:6,display=new T.Group();
 const colours=[0xd2dcce,0xffeedc,0xcddcef,0xefbe9c];
 const fish=school(mobile,tables.length*row*2);display.add(fish);
 let k=0;
 for(const [u,y,v] of tables){
  for(const side of [-1,1]){
   const b=v+side*19.3;
   for(let j=-3;j<=3;j++)deck.box(u,y+24.4,b+j*4.9,38,.85,4.76,j%2?0x825232:0x936b45);
   for(const a of [-1,1])deck.box(u,y+26,b+a*17.35,39,3.9,1.1,0xb18554);
   // Crosswise rows of mixed sizes on wooden reed trays.
   for(let j=0;j<row;j++){
    const scale=.73+.34*rng(),angle=(j%3===0?PI:0)+side*(.64+.36*rng());
    o.position.set(u+(j-(row-1)/2)*31/row,y+24.88+scale*1.55+(j%2)*.31,b+(rng()-.5)*11);
     o.rotation.set(-PI/2+(rng()-.5)*.18,angle,(rng()-.5)*.12,'YXZ');
    o.scale.set(scale*1.13,scale*(.82+.21*rng()),scale);o.updateMatrix();
    fish.setMatrixAt(k,o.matrix);fish.setColorAt(k++,shade.setHex(colours[((k-1)%(row*2)+1)%4]));
   }
  }
  // Hemmed sunshade ties and a shallow willow creel.
  for(const a of [-1,1])for(const s of [-1,1])for(let j=0;j<2;j++)
   deck.put(new T.TorusGeometry(1.73,.44,3,7).rotateX(PI/2),0xd6af76,u+18*s,y+45-5*s+j*1.02,v+38*a);
  const x=u+12,b=v+49;
  deck.put(new T.CylinderGeometry(8.4,5.5,14,12,1,true),0x865834,x,y+6,b);
  for(let j=0;j<5;j++)deck.put(new T.TorusGeometry(5.77+.68*j,.94,3,mobile?8:10).rotateX(PI/2),j%2?0xbe884b:0xeabe79,x,y+j*3.16,b);
 }
 root.add(display);return display;
}
