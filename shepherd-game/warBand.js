// Compact indexed performers. Bake shared object-space positions and normals once per LOD.
// Axes in the bind pose: +Z forward, origin at the soles.
import * as T from './three.module.js';
const {sin,cos,PI}=Math, V=T.Vector3, M=T.Matrix4;
export const clips=['idle','run','cut','thrust','crush','recoil','seated','roll','flat','rally','guard','dazed','rise'];
const intervals=9,frames=intervals+1;
function joints(clip,u){
 const wave=sin(2*PI*u),load=sin(PI*u),s=T.MathUtils.smoothstep(u,.04,.88);
 let hip=31,z=0,drop=0,roll=0,twist=.12,lean=.05,head=.05,shake=0;
 let ar=.68,al=.49,er=.72,el=.76,wide=.15,lr=.17,ll=-.18,kr=.24,kl=.24;
 switch(clip){
 case 'idle':hip+=.6*wave;ar+=.08*wave;head+=.05*wave;break;
 case 'run':
  hip+=1.7*Math.abs(wave)-1.3;twist=-.25*wave;lean=.24;
  lr=.81*wave-.15;ll=-.81*wave-.15;
  kr=.21+.97*Math.max(0,-cos(u*2*PI));kl=.21+.97*Math.max(0,cos(u*2*PI));
  ar=.23-.64*wave;al=.25+.79*wave;el=1.18;er=.84;break;
 case 'cut':case 'crush':case 'thrust':{
  const hit=T.MathUtils.smoothstep(u,.45,.72),finish=T.MathUtils.smoothstep(u,.74,1);
  const draw=T.MathUtils.smoothstep(u,0,.43)*(1-hit),push=hit*(1-finish);
  const heavy=clip==='crush',jab=clip==='thrust';
  twist+=.83*draw-.96*push;lean+=.54*push-.28*draw;hip-=4*push;
  wide+=jab?0:.65*draw;ar+=(jab?-.56:1.92)*draw+(jab?.98:.35)*push;
  er+=.72*draw-.66*push;al+=(heavy?1.63:.5)*draw+(heavy?.44:-.75)*push;
  lr+=.36*push;ll-=.32*push;kr+=.4*push;break}
 case 'guard':al+=.69;el+=.43;ar+=.63;lean=.25;hip-=2;break;
 case 'rally':ar+=2.11*load;er-=.51*load;lean-=.23*load;head-=.2*load;break;
 case 'recoil':lean-=.59*load;head-=.44*load;wide+=1.08*load;twist-=.42*load;break;
 case 'dazed':
  hip=8+wave*.54;lr=1.57;ll=1.35;kr=.16;kl=.34;ar=1.22+.18*wave;al=1.5;el=1.42;
  shake=.53*wave;head=.55+.21*cos(u*PI*2);lean=.2*wave;roll=.12*wave;break;
 case 'seated':case 'flat':case 'roll':case 'rise':{
  const rise=clip==='rise',side=clip==='roll',flat=clip==='flat',f=rise?1-s:s;
  hip-=23*f;wide+=.94*load+.5*f;ar-=.56*f;al-=.52*f;
  if(flat||side){
   roll=side?1.44*f:0;drop=flat?-1.56*f:-.32*f;
   lr+=.74*load;ll+=.44*load;kr+=.55*load;kl+=.32*f;
   head=.27*f;er*=1-f;el*=1-f;lean=0;
  }else{
   lr+=1.4*f;ll+=1.53*f;kr+=.25*load;kl+=.41*load;
   lean+=rise?1.24*load:-.61*load+.12*f;head=.5*f;ar+=.8*load;al+=.72*load;
  }break}
 }
 function join(parent,x,y,z,a=0,b=0,c=0){
  const m=new M().makeRotationFromEuler(new T.Euler(a,b,c,'YXZ'));m.setPosition(x,y,z);return parent?m.premultiply(parent):m;
 }
 const base=join(null,0,hip,z,drop,0,roll),body=join(base,0,0,0,lean,twist),bones=[body,join(body,0,24,0,head,shake-twist*.44)];
 for(const sign of [-1,1]){
  const right=sign<0;
  const a=join(body,sign*10,19,0,-(right?ar:al),right?.14:-.12,sign*wide);
  const b=join(a,0,-11,0,-(right?er:el));
  const thigh=join(base,sign*4.6,0,0,-(right?lr:ll),0,sign*.115);
  const knee=join(thigh,0,-14,0,right?kr:kl);
  bones.push(a,b,thigh,knee);
 }
 return bones;
}
function bake(low){
 const pos=[],norm=[],idx=[],rgb=[],tags=[],bones=[];
 function add(id,shape,col,x,y,z,w,h,d,tag=0,angle=0){
  shape.scale(w,h,d);shape.rotateX(angle);shape.translate(x,y,z);
  const color=new T.Color(col),base=pos.length/3;
  const {position:p,normal:n}=shape.attributes;
  for(let i=0;i<p.count;i++){
   pos.push(p.getX(i),p.getY(i),p.getZ(i));norm.push(n.getX(i),n.getY(i),n.getZ(i));
   const v=.9+.09*sin(p.getX(i)*3+p.getY(i)*.52)+.04*cos(i);
   rgb.push(color.r*v,color.g*v,color.b*v);bones.push(id);tags.push(tag);
  }
  for(const i of shape.index.array)idx.push(base+i);
  shape.dispose();
 }
 function oval(id,col,...args){add(id,new T.SphereGeometry(1,low?6:10,low?4:7),col,...args)}
 function tube(id,col,t,b,...args){add(id,new T.CylinderGeometry(t,b,1,low?6:10),col,...args)}
 const leather=0x603521,brass=0xd8a65e,skin=0xc18760,iron=0xb3bbc1,black=0x302024;
 // Tag 1 dyed cloth, 2 skin, 3 hood, 4 beard, 5 buckler, 6 spear, 7 sabre, 8 maul, 9 sash
 oval(0,0xfff3db,0,12,0,11,14,6.5,1);
 tube(0,0xf3e0bd,8.7,12,0,1,0,1,16,.69,1);
 tube(0,leather,10,10,0,6,0,1,5,.72);
 tube(0,brass,12.1,12.3,0,-6,0,1,1,.71);
 oval(0,brass,0,6,7,2.5,2.4,.8);
 tube(0,skin,4,4,0,24,0,1,6,1,2);
 oval(1,skin,0,6,0,6.8,8,6.3,2);
 oval(1,black,0,7,-2,7.4,8.5,6);
 oval(1,0xf3deba,0,12,-.9,8,5,7.9,3);
 tube(1,0xdcb079,8.1,7.6,0,10,0,1,3,1,3,-.13);
 oval(1,0x43291e,0,2,3.3,5.6,4.7,3.1,4);
 oval(1,skin,0,5.6,6,1.36,1.9,1.45,2);
 if(!low){
  oval(1,black,0,3,6.3,2.78,.67,.47);
  for(let k=0;k<7;k++)oval(1,0x483027,4.2*cos(k*1.04),1.5,3.4+2*sin(k*1.04),1.42,3.3,1.23,4);
  for(let k=0;k<14;k++){
   const x=(k-6.5)*1.43;
   oval(0,k===7?brass:leather,x,8+k*1.13,6.51-x*x*.038,2.13,2.04,.74,9,.2);
  }
  for(const sign of [-1,1]){
   oval(1,0xffd597,sign*2.9,7.15,6.14,.36,.31,.23);
   oval(1,0x4b2c1a,sign*1.41,3.8,6.31,1.9,.71,.5);
   tube(0,brass,10,10,0,4.24,0,1,.51,.73);
  }
  for(let j=0;j<3;j++)tube(1,j===2?brass:0x867161,8.24,8.01,0,10+j,0,1,.51,1,3,-.13);
 }
 for(const s of [-1,1]){
  const a=s<0?2:6;
  oval(1,black,s*2.6,7,5.76,1.28,.61,.48);
  if(!low){oval(1,black,s*2.8,8.1,5.26,1.96,.49,.57);oval(1,skin,s*6.6,5,0,1.14,1.81,1,2)}
  oval(a,0xfbe6ce,0,-4,0,4.66,7.8,4.88,1);
  tube(a,brass,4.3,4,0,-8,0,1,1.45,1);
  oval(a+1,skin,0,-4,0,3.22,6.8,3.15,2);
  tube(a+1,leather,3.63,2.93,0,-6,0,1,5.5,1);
  oval(a+1,skin,0,-11,0,2.79,3.61,2.9,2);
  oval(a+2,0x594130,0,-7,0,4.99,9.8,4.92);
  tube(a+3,leather,4.1,2.72,0,-6.5,0,1,15,1);
  tube(a+3,0xb78a5c,3.96,3.84,0,-4.41,0,1,1.54,1);
  oval(a+3,0x432b21,0,-14.5,1.9,3.62,2.8,6.6);
 }
 // Local -Y follows the striking arm. Curved tip and cross guard.
 tube(3,leather,1,1,0,-15,0,1,17,1);
 tube(3,brass,1,1,0,-15,0,1,2,5,7);
 tube(3,iron,.98,.62,0,-26,0,1,23,2.48,7);
 tube(3,iron,.64,0,0,-41,-1.1,1,9,2.6,7,.29);
 tube(3,leather,.88,.82,0,-21,0,1,63,1,6);
 tube(3,iron,2.44,0,0,-57,0,1,12,1,6);
 tube(3,leather,1.12,1.44,0,-23,0,1,31,1,8);
 oval(3,0x686269,0,-38,0,6,6.6,6,8);
 tube(3,brass,6.16,6.16,0,-38,0,1,1.61,1,8);
 oval(7,leather,0,-8,5.5,12.9,13.9,2.32,5);
 oval(7,brass,0,-8,7.6,5.1,5.1,2,5);
 const geo=new T.BufferGeometry();
 for(const [key,data,n] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['part',tags,1]])geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
 geo.setIndex(idx);
 const row=1024,pages=Math.ceil(bones.length/row),h=pages*clips.length*frames;
 const arr=new Uint16Array(row*h*4),half=T.DataUtils.toHalfFloat;
 const v=new V(),n=new V();
 for(let c=0;c<clips.length;c++)for(let j=0;j<frames;j++){
  const matrices=joints(clips[c],j/intervals);
  for(let i=0;i<bones.length;i++){
   const m=matrices[bones[i]],off=4*((c*frames+j)*row*pages+i);
   v.fromArray(pos,3*i).applyMatrix4(m);n.fromArray(norm,3*i).transformDirection(m);
   arr[off]=half(v.x);arr[off+1]=half(v.y);arr[off+2]=half(v.z);
   // Octahedral normal, packed as an exactly representable integer.
   n.multiplyScalar(1/(Math.abs(n.x)+Math.abs(n.y)+Math.abs(n.z)));
   const x=n.z>=0?n.x:(1-Math.abs(n.y))*Math.sign(n.x||1);
   const y=n.z>=0?n.y:(1-Math.abs(n.x))*Math.sign(n.y||1);
   arr[off+3]=half(Math.round(15.5*(x+1))+32*Math.round(15.5*(y+1)));
  }
 }
 const vat=new T.DataTexture(arr,row,h,T.RGBAFormat,T.HalfFloatType);vat.needsUpdate=true;
 const data=new T.InstancedBufferAttribute(new Float32Array(15*4),4).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('stance',data);
 const blend=new T.InstancedBufferAttribute(new Float32Array(30),2).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('transition',blend);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.81});
 mat.customProgramCacheKey=()=> 'desertVAT'+pages;
 mat.onBeforeCompile=s=>{
  s.uniforms.cycle={value:vat};
  s.vertexShader='uniform highp sampler2D cycle; attribute vec4 stance; attribute vec2 transition; attribute float part;\n'+s.vertexShader
  .replace('#include <beginnormal_vertex>',`
   int page=gl_VertexID/1024+int(floor(stance.x))*${pages};
   ivec2 uv0=ivec2(gl_VertexID%1024,page);
   vec4 p0=texelFetch(cycle,uv0,0),p1=texelFetch(cycle,uv0+ivec2(0,${pages}),0);
   float packedN=p0.w;
   vec2 enc=vec2(mod(packedN,32.),floor(packedN/32.))/15.5-1.;
   vec3 objectNormal=vec3(enc,1.-abs(enc.x)-abs(enc.y));
   objectNormal.xy-=sign(objectNormal.xy)*max(0.,-objectNormal.z);
   objectNormal=normalize(objectNormal);
   int tag=int(part);int type=int(stance.y);
   bool show=tag<3 || (tag==3&&stance.z>.22)||(tag==4&&stance.z<.82)||(tag==5&&type==1)||(tag==6&&type==2)||(tag==7&&type!=2&&type!=3)||(tag==8&&type==3)||(tag==9&&stance.z>.45);
   vColor.xyz=color;
   if(tag==1)vColor.xyz*=instanceColor;
   if(tag==2)vColor.xyz*=.68+.44*stance.z;
   if(tag==3)vColor.xyz*=mix(instanceColor,vec3(.24,.18,.12),.5);
   vColor.xyz*=.89+.074*sin(position.y*7.+position.z*1.4)+.04*cos(position.x*5.);
   vColor.xyz+=vec3(.38,.12,.03)*stance.w;
  `).replace('#include <begin_vertex>',`
   vec3 transformed=show?mix(p0.xyz,p1.xyz,fract(stance.x)):vec3(0.);
   if(show && transition.y<1.){
    int lastPage=gl_VertexID/1024+int(transition.x)*${pages};
    vec3 lastPose=texelFetch(cycle,ivec2(gl_VertexID%1024,lastPage),0).xyz;
    transformed=mix(lastPose,transformed,transition.y);
   }
   if(tag==4)transformed.y-=stance.z*2.;
  `);
 };
 const batch=new T.InstancedMesh(geo,mat,15);batch.frustumCulled=false;batch.count=0;
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
 return {batch,data,vat,blend};
}
export function band(scene){
 const pools=[bake(false),bake(true)],root=new T.Object3D();
 for(const p of pools)scene.add(p.batch);
 return {pools,draw(actors,eye,time){
  for(const p of pools)p.batch.count=0;
  for(const a of actors){
   if(a.gone)continue;
   const d=(a.x-eye.x)**2+(a.z-eye.z)**2;
   a.far=d>(a.far?380:435)**2;
   const {batch,data,blend}=pools[+a.far],i=batch.count++;
   root.position.set(a.x,a.y||0,a.z);root.rotation.y=a.yaw;
   root.scale.set(a.width,a.height,a.depth);root.updateMatrix();
   batch.setMatrixAt(i,root.matrix);batch.setColorAt(i,a.color);
   const cursor=clips.indexOf(a.clip)*frames+Math.min(.9999,a.phase)*intervals;
   if(a.lastClip!==a.clip){
    a.lastClip=a.clip;a.transitionAt=time;a.from=a.cursor??cursor;
   }
   a.cursor=cursor;
   blend.setXY(i,Math.round(a.from),T.MathUtils.smoothstep(time-a.transitionAt,0,.12));
   data.setXYZW(i,cursor,a.kind,a.face,a.flash);
  }
  for(const {batch,data,blend} of pools){
   blend.needsUpdate=true;
   if(!batch.instanceColor)batch.setColorAt(0,new T.Color());
   data.needsUpdate=batch.instanceColor.needsUpdate=batch.instanceMatrix.needsUpdate=true;
  }
 }};
}
