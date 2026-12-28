// Fictional crossings at both ends of Kinneret. The river mesh remains
// continuous beneath the three vaults. All heights below are water-relative.
import * as T from './three.module.js';
import {basalt} from './harbor.js?v=3.42.5';
import {bridge as B,crossings,surface,deckRise} from './kinneret.js?v=3.42.4';
import {bridgeY} from './travel.js?v=3.42.4';
import {seed} from './limestone.js?v=3.4.0';

function masonry(detail){
 const pos=[],indices=[],uv=[],col=[],rng=seed(713),tone=new T.Color();
 const w=B.halfWidth;
 function face(a,b,c,d,color,axis=0,flip=false){
  const i=pos.length/3;
  tone.setHex(color);
  for(const v of [a,b,c,d]){
   pos.push(...v);col.push(tone.r,tone.g,tone.b);
   uv.push((axis===2?v[2]:v[0])/216+.44,(axis===1?-v[2]:v[1])/144+.04);
  }
  if(flip)indices.push(i,i+2,i+1,i,i+3,i+2);
  else indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 // Upright stone section, with optional sloping top and bottom.
 function section(x,r,y,h,left,right,bottomA,bottomB,color,ends=true){
  const a=[x,bottomA,left],b=[r,bottomB,left],c=[r,h,left],d=[x,y,left];
  const e=[x,bottomA,right],f=[r,bottomB,right],g=[r,h,right],k=[x,y,right];
  face(a,b,c,d,color,0,true);face(e,f,g,k,color);
  face(d,k,g,c,color,1);face(a,b,f,e,0x777271,1);
  if(ends){face(a,e,k,d,color,2);face(b,c,g,f,color,2)}
 }
 const top=x=>deckRise(x)-5;
 // Piers and abutments extend into the banks, beneath the waterline.
 for(const [a,b] of [[-288,-174],[-66,-54],[54,66],[174,288]]){
  const count=Math.ceil((b-a)/19);
  for(let j=0;j<count;j++){
   const u=a+(b-a)*j/count,v=a+(b-a)*(j+1)/count;
   section(u,v,top(u),top(v),-w,w,-46,-46,0x938d84,false);
  }
 }
 for(const cx of [-120,0,120]){
  const n=detail===2?21:detail?13:9;
  const rise=cx?27:34;
  function arch(angle,outer=0){
   return [cx-(54+outer)*Math.cos(angle),2+(rise+outer)*Math.sin(angle)];
  }
  for(let j=0;j<n;j++){
   const a=j*Math.PI/n,b=(j+1)*Math.PI/n;
   const [u,y]=arch(a),[v,h]=arch(b);
   section(u,v,top(u),top(v),-w,w,y,h,0x95918b,false);
   if(!detail)continue;
   // Slightly proud voussoirs, with a broader crown stone.
   for(const sign of [-1,1]){
    const key=j===(n-1)*.5,r=key?10:7.2+rng(),z=sign*(w+(key?4.2:2.3+rng()));
    const points=[arch(a+.004),arch(b-.004),arch(b-.004,r),arch(a+.004,r)];
    const rim=points.map(([x,h])=>[x,h,z]);
    face(...rim,key?0xc7bbaa:rng()>.5?0xb4a99b:0xa6a19d,0,sign<0);
    for(let t=0;t<4;t++){
     const l=rim[t],k=rim[(t+1)%4];
     face(k,l,[l[0],l[1],sign*w],[k[0],k[1],sign*w],0x796f66,t%2?2:1,sign<0);
    }
   }
  }
 }
 // Exposed soffit jambs, and projecting pillars at the water.
 for(const cx of [-120,0,120])for(const side of [-1,1]){
  const x=cx+54*side;
  face([x,-46,-w],[x,2,-w],[x,2,w],[x,-46,w],0x716f6e,2,side>0);
 }
 for(const x of [-60,60])for(const s of [-1,1]){
  const z=s*w;
  section(x-9,x+9,11,11,z-9,z+9,-46,-46,0x878582);
  section(x-10,x+10,14,14,z-10,z+10,11,11,0xb5aa97);
  if(detail){
   const a=[x-9,9,z+s*9],b=[x+9,9,z+s*9],c=[x,4,z+s*22];
   for(const [p,q] of [[a,c],[c,b]])face([p[0],-42,p[2]],[q[0],-42,q[2]],q,p,0x7f786e,0,s<0);
   face(a,b,c,c,0xb0a493,1,s>0);
  }
 }
 // The continuous upper slab follows the same crown as the collision surface.
 const sections=detail?48:24;
 for(let j=0;j<sections;j++){
  const u=-288+j*576/sections,v=u+576/sections;
  section(u,v,deckRise(u),deckRise(v),-w-1,w+1,top(u)-.3,top(v)-.3,0xbeb6aa,false);
 }
 for(const side of [-1,1]){
  const z=side*(w-6);
  for(let j=0;j<18;j++){
   const u=-216+j*24,v=u+24,y=deckRise(u),h=deckRise(v);
   const lift=15+rng()*.65;
   section(u,v,y+lift,h+lift,z-5.5,z+5.5,y-.8,h-.8,0x948e86);
   section(u+.13,v-.13,y+lift+4,h+lift+4,z-7,z+7,y+lift,h+lift,0xbcb1a1);
   if(j%5===1||j===0||j===17){
    const x=u+12,t=deckRise(x);
    section(x-8,x+8,t+24,t+24,z-8,z+8,t-1,t-1,0x938981);
    section(x-9,x+9,t+27,t+27,z-9,z+9,t+24,t+24,0xc1b6a2);
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [k,data,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(data,n));
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}
export function outletBridge(scene,collide,mobile){
 // Reuse both geometry buffers and the basalt material across the two banks.
 const stone=basalt(mobile),near=masonry(mobile?1:2),far=masonry(0);
 const models=crossings.map(b=>{
  const model=new T.LOD(),k=b.halfLength/B.halfLength,y=b===B?bridgeY:surface;
  model.position.set(b.x,y,b.z);model.scale.setScalar(k);
  model.name=b===B?'Kinneret basalt crossing':'Upper Jordan footbridge';
  for(const shape of [near,far]){
   const mesh=new T.Mesh(shape,stone);
   mesh.castShadow=shape===near;mesh.receiveShadow=true;
   model.addLevel(mesh,shape===near?0:(mobile?850:1510)*k,.1);
  }
  for(const s of [-1,1])for(let u=-216;u<216;u+=24){
   const cap=y+k*(Math.max(deckRise(u),deckRise(u+24))+20);
   collide(b.x+(u+12)*k,b.z+s*(B.halfWidth-6)*k,24*k,14*k,0,'northernStone',y-50*k,cap);
  }
  scene.add(model);model.visible=false;return model;
 });
 return p=>{
  for(const model of models)model.visible=(p.x-model.position.x)**2+(p.z-model.position.z)**2<((mobile?3570:5380)*model.scale.x)**2;
 };
}
