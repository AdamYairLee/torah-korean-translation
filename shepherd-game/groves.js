// Local alluvial pockets, not a uniform desert scatter. Coordinates use the
// game's compressed river course. Species placements are artistic estimates.
import * as T from './three.module.js';
import {seed} from './limestone.js?v=3.4.0';
import {wadi,banks} from './travel.js?v=3.33.0';
const tau=2*Math.PI;
export function unpackTrees(data,decoder){
 const source=new DataView(data),models=[];
 let start=0;
 for(let i=0;i<8;i++){
  const n=source.getUint32(start,true),k=source.getUint32(start+4,true);
  const a=source.getUint32(start+8,true),b=source.getUint32(start+12,true);
  start+=16;
  if(!n||n>65535||k>300000||start+a+b>data.byteLength)throw Error('Tree mesh');
  const bytes=new Uint8Array(12*n),index=new Uint16Array(k);
  decoder.decodeVertexBuffer(bytes,n,12,new Uint8Array(data,start,a));
  decoder.decodeIndexBuffer(new Uint8Array(index.buffer),k,2,new Uint8Array(data,start+a,b));
  start+=a+b;
  const xyz=new Float32Array(n*3),rgb=new Uint8Array(n*3),uv=new Uint8Array(n*2);
  const v=new DataView(bytes.buffer);
  for(let j=0;j<n;j++){
   for(let m=0;m<3;m++){
    xyz[j*3+m]=v.getInt16(j*12+2*m,true)/64;
    rgb[j*3+m]=bytes[j*12+6+m];
   }
   uv[j*2]=bytes[j*12+9];uv[j*2+1]=bytes[j*12+10];
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
  g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
  g.setIndex(new T.BufferAttribute(index,1));g.computeVertexNormals();g.computeBoundingSphere();
  g.boundingSphere.radius+=6;
  models.push(g);
 }
 return models;
}
export async function prepareFlora(){
 const load=new T.TextureLoader();
 const [models,...maps]=await Promise.all([
  Promise.all([fetch('./assets/models/groves335.bin'),import('./meshopt_decoder.module.js')]).then(async ([res,{MeshoptDecoder}])=>{
   if(!res.ok)throw Error('Woodland mesh missing');
   await MeshoptDecoder.ready;return unpackTrees(await res.arrayBuffer(),MeshoptDecoder);
  }),
  ...['acacia','tamarisk','groves'].map(n=>load.loadAsync('./assets/terrain/'+n+'335.webp'))
 ]);
 maps[2].colorSpace=T.SRGBColorSpace;
 return {models,maps};
}
export function locations(ground){
 const sites=[],r=seed(9853),random=seed(309912);
 function put(x,z,s,yaw,salt,original=false){
  const y=ground(x,z);
  if(!original){
   const slope=Math.hypot(ground(x+14,z)-ground(x-14,z),ground(x,z+14)-ground(x,z-14))/28;
   if(slope>(salt?.48:.37)||sites.some(q=>(q.x-x)**2+(q.z-z)**2<(salt?46:124)**2))return;
   const moisture=salt?y-banks(z).level:Math.abs(z-wadi(x));
   if(salt?(moisture<1||moisture>50):moisture>162)return;
  }
  sites.push({x,y,z,s,yaw,type:(salt?2:0)+(random()>.5?1:0),last:3});
 }
 // Retain authored desert positions, original random scale and collider.
 for(const [x,z] of [[1934,2954],[2200,3040],[2810,3350],[1110,3470],[3190,2445],
   [3400,1740],[3590,798],[3428,-412],[3500,-1530],[3351,-2980],[2630,-3350],
   [1855,-3080],[-1640,3060],[-2530,3320],[-3210,-2805],[-2770,-3190]])
  put(x,z,.72+r()*.56,r()*tau,false,true);
 for(const cx of [5460,5850,6260,6930,8130,8560,9230,10580,11150,12840,13340,15160,15820]){
  for(let j=0;j<3;j++){
   const x=cx+(j===0?0:random()*622-311);
   const z=wadi(x)+(random()<.5?1:-1)*(50+random()*102);
   put(x,z,.65+.49*random(),random()*tau,false);
  }
 }
 // Tamarisk on the upper fringe of Typha and reeds. Breaking the two
 // banks independently keeps open drinking and crossing approaches.
 for(const sign of [-1,1])for(let row=-30700;row<175;row+=311+random()*460){
  if(random()<.22)continue;
  const count=2+Math.floor(random()*4);
  for(let j=0;j<count;j++){
   const z=row+random()*267,b=banks(z);
   const x=(sign<0?b.left:b.right)+sign*(64+random()*121);
   put(x,z,.45+random()*.72,random()*tau,true);
  }
 }
 return sites;
}
function foliage(map,time,salt,focus){
 const mat=new T.MeshStandardMaterial({map,alphaTest:.37,vertexColors:true,side:T.DoubleSide,roughness:.86});
 mat.shadowSide=T.DoubleSide;
 mat.customProgramCacheKey=()=>salt?'tamarisk335':'acacia335';
 mat.onBeforeCompile=s=>{
  s.uniforms.breezeClock=time;s.uniforms.shepherd=focus;
  const varying='varying vec3 barkSite;\n';
  s.vertexShader=varying+'uniform float breezeClock;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   barkSite=position;
   vec2 site=(instanceMatrix*vec4(position,1.)).xz;
   float flex=smoothstep(6.,${salt?'92.':'120.'},position.y);
   float wave=sin(dot(site,vec2(.012,.005))-breezeClock*1.65)+.35*sin(dot(site,vec2(.032,-.021))-breezeClock*2.77);
   vec2 bend=vec2(1.,.42)*flex*(wave*${salt?'2.9':'1.6'}+step(.04,uv.y)*.58*sin(position.x*.24+breezeClock*4.));
   vec2 axis=instanceMatrix[0].xz;
   transformed.xz+=vec2(dot(axis,bend),dot(instanceMatrix[2].xz,bend))/max(.1,dot(axis,axis));`);
  s.fragmentShader=varying+'uniform vec4 shepherd;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   // Intersect the viewing ray with a capsule around the player. Keep
   // canopy behind the character, all surrounding foliage and the shadow.
   vec4 spray=texture2D(map,vMapUv);
   if(shepherd.w>0. && vViewPosition.z<shepherd.z+13.){
     vec2 q=vViewPosition.xy*shepherd.z/max(.01,vViewPosition.z)-shepherd.xy;
     q.y=max(0.,abs(q.y)-18.);
     float fringe=sin(barkSite.y*.71+barkSite.x*.24)*1.45;
     float width=17.+fringe;
     if(dot(q,q)<width*width)discard;
   }
   float leaves=step(.04,vMapUv.y);
   diffuseColor*=mix(vec4(1.),spray,leaves);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float grain=sin(barkSite.x*3.5+2.3*barkSite.z+sin(.27*barkSite.y+barkSite.z));
   float detail=1.-smoothstep(80.,310.,length(vViewPosition));
   diffuseColor.rgb*=1.+grain*detail*(.21-.17*leaves);
   roughnessFactor=.96-.29*leaves+.039*grain*detail;
   normal=normalize(mix(normal,viewMatrix[1].xyz,.46*leaves)+vec3(.094*detail*grain,0.,0.));`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    #ifdef USE_ENVMAP
     reflectedLight.indirectDiffuse+=diffuseColor.rgb*min(.23,1.8*envMapIntensity)*(.31+.69*leaves);
    #endif`);
 };
 return mat;
}
function distant(map){
 const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.28,roughness:1});
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
   vec3 rightAxis=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x)+vec3(.00001,0.,0.));
   vec3 location=instanceMatrix[3].xyz + rightAxis*position.x*length(instanceMatrix[0].xyz)
                + vec3(0.,position.y*length(instanceMatrix[1].xyz),0.);
   vec4 mvPosition=modelViewMatrix*vec4(location,1.);
   gl_Position=projectionMatrix*mvPosition;`);
 };
 return m;
}
function card(type){
 const g=new T.PlaneGeometry(256,256).translate(0,82,0);
 const {uv,normal}=g.attributes;
 for(let j=0;j<4;j++){
  uv.setXY(j,(uv.getX(j)+type%2)/2,(uv.getY(j)+(type<2?1:0))/2);
  normal.setXYZ(j,0,1,0);
 }
 return g;
}
// Ground cover clumps occur only under/surrounding established plants.
// One shared indexed mesh. The vertex wind is transformed in world space.
function understory(time,mobile){
 const r=seed(802),v=[],rgb=[],idx=[],g=new T.BufferGeometry();
 for(let j=0;j<(mobile?19:33);j++){
  const a=r()*tau,u=Math.cos(a),w=Math.sin(a),l=3+10*r(),extent=r()*10;
  const base=v.length/3;
  for(let k=0;k<=3;k++){
   const t=k/3,b=extent+t*t*l*.75,h=t*l*(1.24-.53*t*t);
   for(const sign of [-1,1]){
    const f=sign*(.53-.52*t);
    v.push(u*b-w*f,h,w*b+u*f);
    const tint=(.32+.82*t)*(.84+.24*r());
    rgb.push(tint,tint*(1-.12*t),tint*.82);
   }
   if(k){const i=base+2*k;idx.push(i-2,i-1,i,i,i-1,i+1)}
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.88,vertexColors:true});
 mat.onBeforeCompile=q=>{
  q.uniforms.clock=time;
  q.vertexShader='uniform float clock;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec2 anchor=instanceMatrix[3].xz;
   float sway=sin(dot(anchor,vec2(.012,.005))-clock*1.65)+.37*sin(dot(anchor,vec2(.032,-.021))-clock*2.77);
   vec2 axis=instanceMatrix[0].xz;
   vec2 gust=vec2(1.,.4)*position.y*.12*sway;
   transformed.xz+=vec2(dot(gust,axis),dot(gust,instanceMatrix[2].xz))/max(.1,dot(axis,axis));`);
  q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(mix(normal,viewMatrix[1].xyz,.58));`);
 };
 const m=new T.InstancedMesh(g,mat,mobile?80:176);
 m.name='Alluvial grass';m.receiveShadow=true;m.visible=false;m.count=0;
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,new T.Color());
 return m;
}
export function groves(scene,ground,collide,mobile,time,assets,contacts=[],world={}){
 const sites=locations(ground),grid=new Map(),batches=[],pose=new T.Object3D(),rng=seed(711);
 const key=(x,z)=>x*4096+z,cell=780;
 const grass=understory(time,mobile),tuft=seed(916);
 scene.add(grass);
 const focus={value:new T.Vector4()},eye=new T.Vector3();
 const previous=scene.onBeforeRender;
 scene.onBeforeRender=function(renderer,root,camera,target){
  previous.call(this,renderer,root,camera,target);
  const hero=world.player;
  focus.value.w=0;
  if(root!==scene||!hero?.visible||!hero.layers.test(camera.layers)||!camera.isPerspectiveCamera)return;
  eye.setFromMatrixPosition(hero.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
  if(eye.z< -20)focus.value.set(-eye.x,-eye.y,-eye.z,1);
 };
 const mats=[foliage(assets.maps[0],time,false,focus),foliage(assets.maps[1],time,true,focus),distant(assets.maps[2])];
 for(const q of sites){
  const {x,y,z,yaw,s,type}=q,salt=type>=2;
  if(!salt)collide(x,z,19*s,19*s,0,'acacia',y-12,y+84*s);
  const id=key(Math.floor(x/cell),Math.floor(z/cell));
  if(!grid.has(id))grid.set(id,[]);
  grid.get(id).push(q);
  pose.position.set(x,y-1,z);pose.rotation.y=yaw;
  pose.scale.set(s,s*(.89+.23*rng()),s);pose.updateMatrix();q.matrix=pose.matrix.clone();
  q.herbs=[];
  if(salt||x>4500)for(let j=0;j<(salt?8:4);j++){
   const a=tuft()*tau,d=11+tuft()*(salt?59:44),u=x+d*Math.cos(a),w=z+d*Math.sin(a),h=ground(u,w);
   if(Math.abs(h-y)>.34*d||salt&&h<banks(w).level+1)continue;
   const scale=.46+tuft()*(salt?1.31:.63);
   pose.position.set(u,h-1.4,w);pose.scale.set(scale,scale*(.87+.5*tuft()),scale);pose.rotation.y=a;pose.updateMatrix();
   q.herbs.push([pose.matrix.clone(),new T.Color(salt?0x909246:0xbda061).multiplyScalar(.61+tuft()*.69)]);
  }
  q.tint=new T.Color().setRGB(.79+.42*rng(),.8+.36*rng(),.73+.43*rng());
 }
 for(let type=0;type<4;type++)for(let level=0;level<3;level++){
  const g=level===2?card(type):assets.models[2*type+level];
  const m=new T.InstancedMesh(g,mats[level===2?2:type>>1],Math.max(1,sites.filter(q=>q.type===type).length));
  m.name=(type<2?'Acacia ':'Tamarisk ')+type+' LOD '+level;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,new T.Color());
  m.receiveShadow=level<2;m.castShadow=level<2;
  m.visible=false;m.count=0;scene.add(m);batches.push(m);
 }
 (scene.userData.prewarm??=[]).push(batches[0],batches[6],batches[2],grass);
 const ranges=mobile?[153,450,1450]:[245,820,2550],active=[],next=new Set();
 let ox=Infinity,oz=Infinity,reduced;
 return function update(p,slow){
  if((p.x-ox)**2+(p.z-oz)**2<28**2&&slow===reduced)return;
  ox=p.x;oz=p.z;reduced=slow;
  const a=ranges[0]*(slow?.68:1),b=ranges[1]*(slow?.74:1),far=ranges[2]*(slow?.81:1);
  let dirty=false;next.clear();
  for(let u=Math.floor((ox-far)/cell);u<=Math.floor((ox+far)/cell);u++)
   for(let v=Math.floor((oz-far)/cell);v<=Math.floor((oz+far)/cell);v++){
    const bucket=grid.get(key(u,v));if(!bucket)continue;
    for(const q of bucket){
     const d=Math.hypot(q.x-ox,q.z-oz);
     // A low riverside shrub covers fewer pixels than a full crown.
     const size=q.type<2?1:q.s*(mobile?.58:.85);
     const level=d<a*size+(q.last===0?19:0)?0:d<b*Math.max(size,.72)+(q.last<=1?51:0)?1:d<far?2:3;
     if(level!==q.last)dirty=true;
     q.last=level;if(level<3)next.add(q);
    }
   }
  for(const q of active)if(!next.has(q)){q.last=3;dirty=true}
  // Only the closest root footprints darken the terrain material. No
  // overlay planes to float over sloping ground or fight the depth buffer.
  let used=0;
  const budget=mobile?4:8;
  for(const q of next){
   const d2=(q.x-ox)**2+(q.z-oz)**2;
   if(d2>320**2||!contacts.length)continue;
   let slot=used;
   if(used<Math.min(contacts.length,budget))used++;
   else{
    let worst=d2;
    for(let j=0;j<used;j++){
     const d=(contacts[j].x-ox)**2+(contacts[j].y-oz)**2;
     if(d>worst){worst=d;slot=j}
    }
    if(slot===used)continue;
   }
   const size=(q.type<2?35:26)*q.s;
   contacts[slot].set(q.x,q.z,1/(size*size),.48*(1-T.MathUtils.smoothstep(d2,200**2,320**2)));
  }
  for(let j=used;j<contacts.length;j++)contacts[j].set(0,0,1,0);
  if(!dirty)return;
  grass.count=0;
  active.length=0;
  for(const m of batches)m.count=0;
  for(const q of next){
   active.push(q);
   if(q.last===0)for(const [matrix,tint] of q.herbs){
    if(grass.count===grass.instanceMatrix.count)break;
    grass.setMatrixAt(grass.count,matrix);grass.setColorAt(grass.count++,tint);
   }
   const m=batches[3*q.type+q.last];
   m.setMatrixAt(m.count,q.matrix);m.setColorAt(m.count++,q.tint);
  }
  grass.visible=grass.count>0;
  if(grass.visible){grass.instanceMatrix.needsUpdate=grass.instanceColor.needsUpdate=true;grass.computeBoundingSphere()}
  for(const m of batches){
   m.visible=m.count>0;
   if(m.visible){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;m.computeBoundingSphere()}
  }
 };
}
