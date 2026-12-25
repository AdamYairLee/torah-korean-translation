import * as T from './three.module.js';
import {strataAtlas} from './strata.js?v=3.35.0';
import * as water from './travel.js?v=3.33.0';
import {inHarod} from './north.js?v=3.33.0';
import {ground,waterAt} from './geography.js?v=3.33.0';

const types=['거친 돌','둥근 돌','좋은 돌','큰 돌'];
const tints=[0x968674,0xb6a993,0xd1be99,0x867d72];
const geometries=new Map(),surfaces=new Map();
function pebble(radius,detail){
 const id=radius+'-'+detail;
 if(geometries.has(id))return geometries.get(id);
 const g=new T.IcosahedronGeometry(radius,detail),p=g.attributes.position,n=g.attributes.normal;
 const colors=[];
 for(let k=0;k<p.count;k++){
   let x=p.getX(k)/radius,y=p.getY(k)/radius,z=p.getZ(k)/radius;
   const chip=Math.sin(5*x+z*2)*Math.cos(3*y-2*z),d=radius*(1+.092*chip-.07*x*z);
   p.setXYZ(k,x*d*1.08,Math.max(-.76,Math.min(.89,y))*d*.76,z*d*.89);
   const shade=.83+.16*y+.095*chip;
   colors.push(shade,shade,shade);

   n.setXYZ(k,x-.12*chip,y*1.38,z*1.1);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.attributes.uv.array.forEach((v,k,a)=>{a[k]=v*(k%2?1:1.85)});
 geometries.set(id,g);return g;
}
// Share existing limestone and silt tiles with the terrain. Local UVs remain
// attached when a loaded stone rotates with the sling or the pouch.
export function mineral(mobile,color=0xffffff,power=false){
 const id=[mobile,color,power].join('/');
 if(surfaces.has(id))return surfaces.get(id);
 const m=new T.MeshStandardMaterial({color,vertexColors:true,roughness:.86,emissive:power?0x0d55b8:0,emissiveIntensity:1.25});
 m.onBeforeCompile=q=>{
  q.uniforms.chips={value:strataAtlas(mobile)};
  const uv='varying vec2 rockCoord;\n';
  q.vertexShader=uv+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrockCoord=uv;\n#ifdef USE_INSTANCING\nrockCoord+=fract(instanceMatrix[3].xz*.233);\n#endif\n');
  q.fragmentShader=uv+'uniform highp sampler2DArray chips;\n'+q.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec4 chip=texture(chips,vec3(rockCoord,1.));
    vec4 grit=texture(chips,vec3(rockCoord*2.3,0.));
    vec2 relief=chip.rg+grit.rg-1.;
    float groove=smoothstep(.83,.98,cos(27.*rockCoord.y+rockCoord.x*9.+chip.b*6.));
    diffuseColor.rgb*=clamp(1.26*chip.b+grit.b-.14-.16*groove,.48,1.41);
    roughnessFactor=clamp(.61+.31*chip.a+.15*groove,.62,1.);
    vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
    vec2 st1=dFdx(rockCoord),st2=dFdy(rockCoord);
    vec3 tg=dp1*st2.y-dp2*st1.y,bt=dp2*st1.x-dp1*st2.x;
    normal=normalize(normal+(tg*relief.x+bt*relief.y)*(.72*sign(st1.x*st2.y-st1.y*st2.x))/max(.0000001,max(length(tg),length(bt))));`);
 };
 surfaces.set(id,m);return m;
}
export function stoneMesh(radius,mobile,quality,power=false){
 return new T.Mesh(pebble(radius,mobile?2:3),mineral(mobile,tints[types.indexOf(quality)]??0xa69885,power));
}
export function dryStone(x,z){
 return !water.outside(x,z,18)&&water.shore(x,z)>36&&!inHarod(x,z)&&!water.depth(x,z)
  &&!waterAt(x,z)&&!waterAt(x-11,z)&&!waterAt(x+11,z)&&Math.hypot(x-1220,z-760)>130&&(Math.abs(x+690)>165||Math.abs(z-2910)>125);
}
// Keep a bounded window of stable cell IDs. Only a cell crossing or a
// cooldown expiry rebuilds the instance buffer. Picking never allocates a mesh.
export function scatter(scene,mobile,blocked){
 const reach=mobile?3:4,size=260,capacity=(2*reach+1)**2;
 const batch=new T.InstancedMesh(pebble(1,2),mineral(mobile),capacity);
 const slots=Array.from({length:capacity},()=>({position:new T.Vector3(),userData:{}}));
 const pose=new T.Object3D(),color=new T.Color(),taken=new Map();
 batch.name='Wadi sling stones';batch.visible=false;batch.receiveShadow=true;batch.count=0;scene.add(batch);
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
 batch.setColorAt(0,color);(scene.userData.prewarm??=[]).push(batch);
 let cx,cz,expiry=Infinity;
 function update(x,z,now=performance.now()){
   const a=Math.floor(x/size),b=Math.floor(z/size);
   if(a===cx&&b===cz&&now<expiry)return;
   cx=a;cz=b;expiry=Infinity;
   for(const [key,t] of taken)if(t<=now)taken.delete(key);else expiry=Math.min(t,expiry);
   let count=0;
   for(let i=a-reach;i<=a+reach;i++)for(let j=b-reach;j<=b+reach;j++){
     const id=i+j*512;
     if(taken.has(id))continue;
     let seed=(Math.imul(i,73856093)^Math.imul(j,19349663))>>>0;
     const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
     const x=(i+.1+.8*rand())*size,z=(j+.1+.8*rand())*size;
     if((x<3750&&z> -3750)||!dryStone(x,z))continue;
     const y=ground(x,z);
     if(!Number.isFinite(y)||Math.max(...[ground(x+11,z),ground(x-11,z),ground(x,z+11),ground(x,z-11)].map(v=>Math.abs(v-y)))>5||blocked(x,y,z))continue;
     const k=Math.floor(rand()*4),s=k===3?9:6.2,o=slots[count];
     o.id=id;o.index=count;o.userData.quality=types[k];o.position.set(x,y+.46*s,z);
     pose.position.copy(o.position);pose.rotation.set(rand()*.3,6.28*rand(),rand()*.4);
     pose.scale.set(s,.94*s,(.86+.39*rand())*s);pose.updateMatrix();
     batch.setMatrixAt(count,pose.matrix);batch.setColorAt(count++,color.setHex(tints[k]));
   }
   batch.count=count;batch.visible=count>0;
   batch.instanceMatrix.needsUpdate=batch.instanceColor.needsUpdate=true;
   if(count)batch.computeBoundingSphere();
 }
 function collect(p,limit,now=performance.now()){
   let found=null;
   for(let k=0;k<batch.count;k++){
    const o=slots[k],q=o.position,d=(p.x-q.x)**2+(p.z-q.z)**2;
    if(d<limit&&Math.abs(p.y-q.y)<80){limit=d;found=o;}
   }
   if(found){
     found={...found,position:found.position.clone(),userData:{...found.userData}};taken.set(found.id,now+90000);expiry=Math.min(expiry,now+90000);cx=null;
     update(p.x,p.z,now);
   }
   return found;
 }
 return {update,collect,batch,slots};
}
