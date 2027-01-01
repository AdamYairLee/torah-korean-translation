import {submit} from './battleStreams.js?v=3.47.3';
import {sculpt} from './shaftArt.js?v=3.47.1';
import * as T from './three.module.js';
const {sin,cos,PI}=Math, M=T.Matrix4;
export const clips=['idle','run','cut','thrust','crush','recoil','seated','roll','flat','rally','guard','dazed','rise','sweep'];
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
 case 'sweep':{
  // Plant the left leg, draw the shaft above the shoulder, then drive
  // the hips and shoulders across the arc before recovering balance.
  const load=step(.02,.39,u)*(1-step(.43,.67,u));
  const drive=step(.41,.69,u)*(1-step(.73,1,u));
  const brace=step(.1,.54,u)*(1-step(.7,.99,u));
  hip-=6*brace;z+=5*drive;twist+=1.19*load-1.24*drive;
  lean+=.43*drive-.25*load;wide+=.88*load+.54*drive;
  ar+=1.79*load+.84*drive;er+=.51*load-.66*drive;
  al+=.56*load-.33*drive;el+=.25*brace;
  lr+=.61*brace;ll-=.54*brace;kr+=.53*brace;kl+=.17*brace;
  break}
 case 'cut':case 'crush':case 'thrust':{
  const hit=T.MathUtils.smoothstep(u,.45,.72),finish=T.MathUtils.smoothstep(u,.74,1);
  const draw=T.MathUtils.smoothstep(u,0,.43)*(1-hit),push=hit*(1-finish);
  const heavy=clip==='crush',jab=clip==='thrust';
  twist+=.83*draw-.96*push;lean+=.54*push-.28*draw;hip-=4*push;
  wide+=jab?0:.65*draw;ar+=(jab?-.56:1.92)*draw+(jab?.98:.35)*push;
  er+=.72*draw-.66*push;al+=(heavy?1.63:.5)*draw+(heavy?.44:-.75)*push;
  lr+=.36*push;ll-=.32*push;kr+=.4*push;break}
 case 'guard':al+=.69;el+=.43;ar+=.63;lean=.25;hip-=2;break;
 case 'rally':ar+=1.88*load;wide+=.58*load;er-=.51*load;lean-=.23*load;head-=.2*load;break;
 case 'recoil':lean-=.59*load;head-=.44*load;wide+=1.02*load;twist-=.42*load;break;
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
 // Bind-space offsets measured on the game's own BanditRiggedGameModel.
 // Pose pivots are in the same 70 unit coordinate frame as shaftArt.fitSword.
 const pivot=(parent,x,y,z,rx=0,ry=0,rz=0)=>{
   const m=new M().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
   m.setPosition(x,y,z);m.multiply(new M().makeTranslation(-x,-y,-z));
   return parent?m.premultiply(parent):m;
 };
 const base=pivot(null,0,27.4,0,drop,0,roll);
 base.elements[13]+=hip-31;base.elements[14]+=z;
 const body=pivot(base,0,29,0,lean,twist);
 const bones=[body,pivot(body,0,48,0,head,shake-twist*.44),base];
 const strike=clip==='sweep'||clip==='cut'||clip==='crush'||clip==='thrust';
 const impact=strike?step(.42,.69,u)*(1-step(.72,1,u)):0;
 const prep=strike?step(.02,.4,u)*(1-step(.42,.67,u)):0;
 for(const right of [true,false]){
  const sign=right?-1:1;
  const arm=pivot(body,sign*7.6,43.8,0,-(right?ar:al)+.14,right?.09:-.11,sign*(wide-.23));
  const fore=pivot(arm,sign*11.6,34.6,-1.6,right?1.21-er:.27-el,0,-sign*.13);
  // The right hand already grips the curved blade in the bind pose.
  const wrist=right?pivot(fore,-12.7,30,7,impact*1.42-prep*.25+(clip==='rally'?1.02*load:0),0,.09):fore;
  const thigh=pivot(base,sign*4.7,27,0,-(right?lr:ll),0,sign*.01);
  const knee=pivot(thigh,sign*6.6,14,-.8,right?kr:kl);
  bones.push(arm,fore,wrist,thigh,knee);
 }
 return bones;
}
const step=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
const count=13,stride=count*16;
let poseTable;
function table(){
 if(poseTable)return poseTable;
 const arr=new Float32Array(clips.length*frames*stride);
 for(let c=0;c<clips.length;c++)for(let j=0;j<frames;j++){
  joints(clips[c],j/intervals).forEach((m,k)=>m.toArray(arr,(c*frames+j)*stride+k*16));
 }
 return poseTable=arr;
}
function joint(name){
 const i=name.startsWith('R_')?3:8;
 if(name.includes('Upperarm'))return i;
 if(name.includes('Forearm'))return i+1;
 if(name.includes('Hand'))return i+2;
 if(name.includes('Thigh'))return i+3;
 if(/Calf|Toe|Foot/.test(name))return i+4;
 if(/Head|Neck/.test(name))return 1;
 if(/Hip|Pelvis|Root/.test(name))return 2;
 return 0;
}
function body(source,index,simplified=null,shared=null,maxActors=24){
 const capacity=index===0?1:maxActors; // Only the nearest raider can select the close-up mesh.
 const mesh=source.getObjectByProperty('isSkinnedMesh',true),g=mesh.geometry;
 const {facePoint:rest,skinIndex,skinWeight}=g.attributes;
 if(!rest)throw Error('Missing bandit portrait coordinates');
 const geo=new T.BufferGeometry();
 if(shared){
  for(const key of ['normal','uv','facePoint','position','binding'])geo.setAttribute(key,shared.attributes[key]);
  geo.setIndex(new T.BufferAttribute(simplified,1));
 }else{
 for(const key of ['normal','uv','facePoint'])geo.setAttribute(key,g.attributes[key].clone());
 geo.setIndex(g.index.clone());
 const pos=rest.clone(),binding=new T.BufferAttribute(new Float32Array(rest.count*3),3);
 const ids=mesh.skeleton.bones.map(b=>joint(b.name)),w=new Float32Array(count);
 // Collapse twist helpers into their parent, preserve the two principal influences.
 for(let i=0;i<rest.count;i++){
  const x=rest.getX(i)*70/152.4,y=rest.getY(i)*70/152.4,z=rest.getZ(i)*70/152.4;
  pos.setXYZ(i,x+1.1,y,z+5.7);
  w.fill(0);
  for(let j=0;j<4;j++)w[ids[skinIndex.getComponent(i,j)]]+=skinWeight.getComponent(i,j);
  let a=0,b=1;
  if(w[1]>w[0]){a=1;b=0}
  for(let j=2;j<count;j++)if(w[j]>w[a]){b=a;a=j}else if(w[j]>w[b])b=j;
  if(x< -8&&z>2.7&&y>=25.5)binding.setXYZ(i,5,5,0);
  else binding.setXYZ(i,a,b,w[b]/(w[a]+w[b]||1));
 }
 geo.setAttribute('position',pos);geo.setAttribute('binding',binding);
 }
 const data=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('stance',data);
 // The affine last row is constant. Upload three rows per bone instead of four.
 const palette=new Float32Array(capacity*stride),rows=new Float32Array(capacity*count*12),vat=new T.DataTexture(rows,count*3,capacity,T.RGBAFormat,T.FloatType);
 const mat=mesh.material.clone(),portrait=mesh.material.onBeforeCompile;
 mat.customProgramCacheKey=()=> 'wilderness-bandit-skin-4-'+capacity;
 mat.onBeforeCompile=(s,renderer)=>{
  portrait.call(mat,s,renderer);
  // Same three full-precision rows per joint. Avoid per-frame texture
  // synchronization where the *whole* formation fits, including reinforcements.
  // Reserve room for projection, lighting and engine uniforms on smaller GPUs.
  const length=capacity*count*3;
  // Avoid large uniform arrays on 24-slot desktop ranks. They force
  // a complete upload even when just one soldier occupies this LOD.
  const direct=capacity<=8&&renderer.capabilities.maxVertexUniforms>=length+88;
  const pose=direct?`
   uniform highp vec4 rankRows[${length}];
   mat4 pose(float bone){
    int a=int(bone)*3+gl_InstanceID*${count*3};
    return transpose(mat4(rankRows[a],rankRows[a+1],rankRows[a+2],vec4(0.,0.,0.,1.)));
   }`:`
   uniform highp sampler2D atlasPose;
   mat4 pose(float bone){
    ivec2 a=ivec2(int(bone)*3,gl_InstanceID);
    return transpose(mat4(texelFetch(atlasPose,a,0),texelFetch(atlasPose,a+ivec2(1,0),0),
      texelFetch(atlasPose,a+ivec2(2,0),0),vec4(0.,0.,0.,1.)));
   }`;
  if(direct)s.uniforms.rankRows={value:rows};
  else s.uniforms.atlasPose={value:vat};
  s.vertexShader=`${pose}
   attribute vec3 binding;attribute vec4 stance;
   varying vec3 dye; varying vec4 role;
  `+s.vertexShader.replace('#include <beginnormal_vertex>',`
    mat4 transformBone=pose(binding.x);
    if(binding.z>.001)transformBone=transformBone*(1.-binding.z)+pose(binding.y)*binding.z;
    vec3 objectNormal=mat3(transformBone)*normal;dye=instanceColor;role=stance;
  `).replace('#include <begin_vertex>',`
    vec3 p=position;
    float skull=smoothstep(49.,53.,p.y)*(1.-smoothstep(8.,11.,abs(p.x)));
    p.x*=1.+skull*(role.y-.5)*.16;
    p.z+=skull*(role.y-.5)*.43;
    vec3 transformed=(transformBone*vec4(p,1.)).xyz;
  `).replace('#include <color_vertex>','');
  s.fragmentShader='varying vec3 dye; varying vec4 role;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    vec3 p=restFace*(70./152.4);
    if(role.x>1.5&&role.x<3.5&&p.x< -8.&&p.z>2.7&&p.y>36.45)discard;
    float lum=dot(diffuseColor.rgb,vec3(.33,.53,.14));
    float cloth=1.-smoothstep(.045,.091,lum);
    float tunic=smoothstep(14.,16.,p.y)*(1.-smoothstep(44.,46.,p.y));
    float belt=1.-smoothstep(.85,1.32,abs(p.y-29.4));
    float hood=smoothstep(59.,61.,p.y);
    float hem=1.-smoothstep(.08,.27,abs(p.y-18.4));
    float mask=cloth*max(tunic*(1.-belt),hood*.84);
    vec3 tinted=(.005+lum)*(.51+9.8*dye);
    diffuseColor.rgb=mix(diffuseColor.rgb,tinted,mask);
    diffuseColor.rgb+=cloth*vec3(.45,.26,.075)*(hem*.63+(.18+role.w*.75)*(1.-smoothstep(.15,.37,abs(p.y-62.4))));
    float cheek=(1.-smoothstep(3.4,6.4,abs(p.x+1.1)))*smoothstep(47.,50.,p.y)*(1.-smoothstep(51.,54.,p.y))*smoothstep(-3.,1.,p.z);
    diffuseColor.rgb*=1.-cheek*smoothstep(.45,.96,role.y)*(.56+.27*grain);
    diffuseColor.rgb+=role.z*vec3(.34,.095,.02);
  `);
 };
 const batch=new T.InstancedMesh(geo,mat,capacity);batch.count=0;batch.frustumCulled=false;
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.setColorAt(0,new T.Color());
 batch.userData.keepMaps=true;
 return {batch,data,vat,palette};
}

function toolsFor(scene){
 const sets={};
 for(const kind of [1,2,3]){
  const {add,finish,band,lathe,oval}=sculpt();
  if(kind===1){
   oval(0,0,0,12,12.8,2.25,0x583922);
   add(new T.TorusGeometry(11.9,.76,6,32).scale(1,1.06,1),0x977342);
   oval(0,0,2,4.2,4.2,1.88,0x877147);
   for(let j=0;j<10;j++)oval(10*sin(j*.6283),10.5*cos(j*.6283),1.28,.51,.51,.51,0xc3995b);
  }else{
   const tip=kind===2?40:22;
   lathe([[0,-17],[1,-16],[.94,tip],[1.32,tip+2],[0,tip+2]],0x68422b,.45);
   for(let j=0;j<3;j++)band(1,tip-j*1.45,.34,0xb6955d);
   if(kind===2)lathe([[1.45,41],[2.26,44],[0,55]],0xabb0b3);
   else{
    lathe([[1,21],[4,22],[5,26],[4.4,30],[1.6,32],[0,32]],0x544c42,.28);
    for(let j=0;j<8;j++)add(new T.BoxGeometry(1,8,2.9).translate(0,26,4.6).rotateY(j*PI/4),0x918574);
    band(5,26,.73,0xb48f50);
   }
  }
  const m=finish(),batch=new T.InstancedMesh(m.geometry,m.material,15);
  batch.frustumCulled=false;batch.count=0;sets[kind]=batch;scene.add(batch);
 }
 return sets;
}
export function band(scene,models,uniform=null,lods=null,maxActors=24){
 const pools=models.map((model,i)=>body(model,i,null,null,maxActors)),root=new T.Object3D(),poses=table(),weapons=uniform?{}:toolsFor(scene);
 const hand=new M(),grip=new M().makeRotationFromEuler(new T.Euler(.14,0,.10)).setPosition(-11.45,32.35,12.8),shield=new M().makeRotationX(.67).setPosition(15.3,27.5,6.5);
 // Same bone bindings, UVs and normals in every rank. Only the index lists
 // differ. If a different GLB was loaded, use its original index instead.
 const base=pools[1].batch.geometry;
 if(lods&&base.attributes.position.count===8264&&base.index.count===33015)
  for(const idx of lods)pools.push(body(models[1],pools.length,idx,base,maxActors));
 for(const p of pools)scene.add(p.batch);
 const view=new T.Frustum(),clipMatrix=new M(),bound=new T.Sphere();
 const gear=Object.values(weapons);
 return {pools,view,draw(actors,camera,time,present=true){
  const eye=camera.position;
  camera.updateMatrixWorld();
  view.setFromProjectionMatrix(clipMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  if(present){
   uniform?.begin();
   for(const p of pools)p.batch.count=0;
   for(const b of gear)b.count=0;
  }
  // Limit the highest LOD to one close-up, hysteresis avoids switching at equal range.
  let close=null,nearest=Infinity;
  for(const a of actors){
   if(a.gone)continue;
   bound.center.set(a.x,(a.ground||0)+(a.y||0)+32*a.height,a.z);
   bound.radius=(a.kind===2?101:80)*Math.max(a.height,a.width,a.depth);
   a.inView=view.intersectsSphere(bound);
   if(!a.inView){a.high=false;continue}
   const d=(a.x-eye.x)**2+(a.z-eye.z)**2+(eye.y-38-(a.ground||0))**2;
   const lite=uniform?.lite;
   a.remote=d>((lite?216:344)*(a.remote?.96:1.04))**2;
   if(pools.length>2){
    const near=lite?188:246,mid=lite?300:420,old=a.bandLOD||1;
    a.bandLOD=d>(mid*(old===3?.94:1.04))**2?3:d>(near*(old>=2?.94:1.04))**2?2:1;
   }
   if(!uniform?.lite&&d<(a.high?188:162)**2&&d*(a.high?.76:1)<nearest){close=a;nearest=d*(a.high?.76:1)}
  }
  for(const a of actors){
   if(a.gone||!a.inView)continue;
   a.high=a===close;
   const cursor=clips.indexOf(a.clip)*frames+Math.min(.9999,a.phase)*intervals;
   if(a.lastClip!==a.clip){a.lastClip=a.clip;a.transitionAt=time;a.from=a.cursor??cursor}
   a.cursor=cursor;
   if(!present)continue;
   const {batch,data,vat,palette}=pools[a.high?0:pools.length>2?a.bandLOD:1],i=batch.count++;
   root.position.set(a.x,(a.ground||0)+(a.y||0),a.z);root.rotation.y=a.yaw;
   root.scale.set(a.width,a.height,a.depth);root.updateMatrix();
   batch.setMatrixAt(i,root.matrix);batch.setColorAt(i,a.color);
   const blend=step(0,.115,time-a.transitionAt),from=Math.round(a.from)*stride;
   const low=Math.floor(cursor),start=low*stride,f=cursor-low,off=i*stride;
   for(let j=0;j<stride;j++){
    const v=poses[start+j]*(1-f)+poses[start+stride+j]*f;
    palette[off+j]=poses[from+j]*(1-blend)+v*blend;
   }
   const rows=vat.image.data;
   for(let j=off,k=i*count*12;j<off+stride;j+=16){
    for(let r=0;r<3;r++){
     rows[k++]=palette[j+r];rows[k++]=palette[j+4+r];
     rows[k++]=palette[j+8+r];rows[k++]=palette[j+12+r];
    }
   }
   data.setXYZW(i,a.kind,a.face,a.flash,a.id?0:1);
   if(uniform){uniform.place(a,root.matrix,palette,off);continue}
   const b=weapons[a.kind];
   if(b){
    hand.fromArray(palette,off+16*(a.kind===1?10:5)).multiply(a.kind===1?shield:grip).premultiply(root.matrix);
    b.setMatrixAt(b.count++,hand);
   }
  }
  if(!present)return;
  uniform?.end();
  for(const b of gear)if(b.count)b.instanceMatrix.needsUpdate=true;
  for(const {batch,data,vat} of pools){
   if(uniform)batch.visible=batch.count>0;
   if(!batch.count)continue;
   vat.needsUpdate=true;
   submit(data,batch.count);submit(batch.instanceColor,batch.count);submit(batch.instanceMatrix,batch.count);
  }
 }};
}

