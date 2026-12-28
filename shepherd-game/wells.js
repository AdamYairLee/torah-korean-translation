import * as Lake from "./kinneret.js?v=3.42.0";
import {currents} from './hydrology.js?v=3.33.0';
import * as T from "./three.module.js";
import * as R from "./travel.js?v=3.42.0";
import {harodZ,basin,surfaceY} from "./north.js?v=3.42.0";
import {finish} from "./craft.js?v=3.9.0";
import {seed,tint,surface,limestone} from "./limestone.js?v=3.4.0";
import {mergeGeometries} from "./BufferGeometryUtils.js";

import {peak,stops,trail,summit} from "./azazel.js?v=3.39.2";
export {peak,trail};
export const atSummit=p=>summit(p)&&R.floor(p.x,p.z)>-145;
export function sites(key){
 const random=seed(key);
 return stops.map(([cx,cz])=>{
   const angle=random()*Math.PI*2,radius=33*Math.sqrt(random());
   const x=cx+Math.cos(angle)*radius,z=cz+Math.sin(angle)*radius;
   return {x,z,y:R.floor(x,z)};
 });
}
// Both maps use the same path, including the three actual well centres.
export function drawTrail(c,wells,X,Z){
 c.beginPath();
 for(let i=0;i<trail.length;i++){
  const w=i>=4&&i<4+stops.length?wells?.[i-4]:null;
  const x=X(w?.x??trail[i][0]),z=Z(w?.z??trail[i][1]);
  if(i)c.lineTo(x,z);else c.moveTo(x,z);
 }
 c.stroke();
}
// A narrow drinking channel around the shaft lets lambs reach water without
// climbing the coping. This is also the target surface used by the rig.
const trough=14.2,tau=Math.PI*2;
const models=new Map(),clock={value:0};
function build(mobile){
 const random=seed(575),parts=[],root=new T.Group(),p=[],idx=[],rgb=[],wet=[];
 const {sin,cos}=Math;
 function course(n,inside,outside,bottom,top,offset,damp){
   const step=tau/n;
   for(let i=0;i<n;i++){
     const a=(i+offset)*step,start=p.length/3;
     const base=.44+.35*random(),lift=(random()-.5)*.64;
     // Closed, chamfered voussoirs with fractured corners, packed in one buffer.
     const bevel=Math.min((outside-inside)*.22,.86);
     const corners=[[inside+.84,-1],[outside-.87,-1],[outside,-.83],[outside,.8],
      [outside-.94,1],[inside+.7,1],[inside,.76],[inside,-.8]];
     for(let row=0;row<4;row++)for(const [r,edge] of corners){
       const inset=row===0||row===3;
       const v=a+step*(.485-(inset?.043:0))*edge+(random()-.5)*.014;
       const rad=r+(inset?(r<(inside+outside)*.5?1:-1)*bevel:0)+random()*.52;
       const y=[bottom,bottom+.72,top-.85,top][row]+lift+.18*sin(v*27+rad)+random()*.21;
       const x=rad*sin(v),z=rad*cos(v);
       const [R,G,B,W]=tint(x,y,z,[.39,.74,1,1.03][row],base,damp*(y<trough+1?.81:.23));
       p.push(x,y,z);rgb.push(R,G*.89,B*.78);wet.push(W);
     }
     // Row winds from the inner radius outwards and clockwise.
     for(let k=0;k<8;k++){
       const j=(k+1)%8;
       for(let row=0;row<3;row++){
         const b=start+row*8,u=b+k,v=b+j;
         idx.push(u,v,u+8,v,v+8,u+8);
       }
     }
     for(let k=1;k<7;k++)idx.push(start+24,start+24+k,start+25+k);
   }
 }
 course(15,19,30,-24,8,0,.6);
 course(14,19,30,7.8,15.7,.5,.8);
 course(15,19,30,15.6,23.5,.02,.4);
 course(24,41.3,46.1,-24,8,.22,.64);
 course(23,41.3,46.1,7.8,15.3,.78,1);
 const rock=new T.Mesh(surface(p,idx,rgb,wet),limestone(mobile));
 rock.receiveShadow=true;rock.castShadow=!mobile;root.add(rock);
 function part(g,color,x=0,y=0,z=0){
   const geo=g.index?g.toNonIndexed():g;
   geo.translate(x,y,z);
   const count=geo.attributes.position.count,a=new Float32Array(3*count),col=new T.Color(color);
   for(let j=0;j<count;j++)col.toArray(a,3*j);
   geo.setAttribute('color',new T.BufferAttribute(a,3));parts.push(geo);
 }
 // Recessed lining and a heavy stone channel bed in the shadow of the wall.
 part(new T.CylinderGeometry(26,26,34,36,1,true),0x35261c,0,4.7);
 part(new T.CylinderGeometry(43.6,43.6,34,48,1,true),0x403429,0,-3);
 part(new T.CylinderGeometry(44,44,27,48),0x594935,0,-3);
 const beam=(x,y,z,r,h,c,axis=0)=>{
   const g=new T.CylinderGeometry(r*.91,r*1.08,h,10,5);
   const pos=g.attributes.position;
   for(let j=0;j<pos.count;j++){
     const a=pos.getY(j),b=pos.getX(j),f=1+.052*sin(3*b+.11*a);
     pos.setXYZ(j,b*f+.29*sin(.13*a+x),a,pos.getZ(j)*f+.24*sin(.16*a+x));
   }
   g.computeVertexNormals();part(g.rotateZ(axis),c,x,y,z);
 };
 for(const x of [-25,25]){
   beam(x,44,0,3.1,53,0x86512b);
   for(const y of [28,58,68])for(let k=-1;k<=1;k++)
     part(new T.TorusGeometry(3.38,.59,5,14).rotateX(1.56+.08*sin(y+k)),0xb78044,x,y+k*1.09,0);
   part(new T.CylinderGeometry(1.45,1.45,8,8).rotateX(1.57),0x463021,x,63,0);
 }
 beam(0,63,0,2.35,70,0xa76836,Math.PI/2);
 const rope=(pts,r,col)=>part(new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length-1,r,5,false),col);
 const path=[];
 for(let k=0;k<=128;k++){const a=k*tau/13;path.push(new T.Vector3(k*.096-6,63+3.08*cos(a),3.08*sin(a)))}
 path.push(new T.Vector3(6.38,60,3),new T.Vector3(6.1,44,3));
 rope(path,.63,0xd9ad70);
 for(let k=0;k<12;k++)part(new T.CylinderGeometry(5.6,4.5,9,2,1,true,k*tau/12,.5),k%2?0x9e602f:0xb37b47,6,34,3);
 for(const y of [31,37])part(new T.CylinderGeometry(y===31?5.02:5.78,y===31?4.9:5.68,1.08,16,1,true),0x4e3422,6,y,3);
 part(new T.TorusGeometry(5.55,.48,5,14,Math.PI),0x635036,6,38.5,3);
 const wood=new T.Mesh(mergeGeometries(parts),finish('oak'));wood.material.side=T.DoubleSide;
 wood.castShadow=!mobile;wood.receiveShadow=true;root.add(wood);
 const pool=new T.MeshStandardMaterial({color:0x31777a,roughness:.2,metalness:.09});
 pool.onBeforeCompile=q=>{
   q.uniforms.wellTime=clock;q.uniforms.slopeMap={value:currents(mobile)};
   q.vertexShader="varying vec3 spring;\n"+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspring=position;');
   q.fragmentShader="varying vec3 spring; uniform float wellTime;uniform sampler2D slopeMap;\n"+q.fragmentShader.replace('#include <normal_fragment_maps>',`
     vec2 st=spring.xz;
     float t=wellTime;
     float d=length(st);
     vec2 ripple=.04*vec2(sin(st.x*.8+t*1.8)+cos(st.y*.64-t*2.1),sin(st.y*.9+t*1.3+st.x*.3));
     ripple+=.19*(texture2D(slopeMap,st*.018+vec2(-.012,.014)*t).rg-.5);
     diffuseColor.rgb*=mix(vec3(.18,.34,.4),vec3(1.),smoothstep(2.,23.,d));
     ripple+=.046*cos(length(st-vec2(6.,3.))*2.4-t*4.)*normalize(st+vec2(.01,.01));
     normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y));
     float border=min(abs(d-41.5),min(abs(d-30.),abs(d-19.)));
     diffuseColor.rgb*=.47+.55*smoothstep(.0,2.3,border)+ripple.x;
   `).replace('#include <opaque_fragment>',`
     float fres=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
     outgoingLight+=vec3(.42,.68,.79)*(.18+fres)*(.22+abs(ripple.y))*min(1.,length(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*12.);
     #include <opaque_fragment>`);
 };
 const surfaceMesh=new T.Mesh(mergeGeometries([new T.CircleGeometry(21,48).rotateX(-Math.PI/2).translate(0,19.2,0),
 new T.RingGeometry(28.4,43,64).rotateX(-Math.PI/2).translate(0,trough,0)]),pool);
 surfaceMesh.receiveShadow=true;root.add(surfaceMesh);
 // At a distance the trough, frame, spindle and bucket share one draw call.
 parts.length=0;
 part(new T.CylinderGeometry(46,46,38,16),0xa38d71,0,-4);
 part(new T.CircleGeometry(42,16).rotateX(-Math.PI/2),0x468083,0,15.1);
 part(new T.CylinderGeometry(30,30,9,14),0xb3a18b,0,19.4);
 part(new T.CircleGeometry(20,14).rotateX(-Math.PI/2),0x387279,0,24);
 for(const x of [-25,25])part(new T.CylinderGeometry(3,3.3,49,6),0x80502b,x,46);
 part(new T.CylinderGeometry(2.6,2.6,70,6).rotateZ(Math.PI/2),0x905730,0,63);
 part(new T.CylinderGeometry(5.7,4.5,9,7),0x6c4126,6,34,3);
 part(new T.CylinderGeometry(.65,.65,25,4),0xaa8445,6,51,3);
 const distant=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}));
 distant.visible=false;root.add(distant);
 return root;
}
export function install(mt,scene,colliders,key,mobile=false){
 mt.wellSeed=key>>>0;
 mt.wells=sites(mt.wellSeed);
 mt.wellGroup?.removeFromParent();
 for(let k=colliders.length-1;k>=0;k--)if(colliders[k].type==='well')colliders.splice(k,1);
 const group=mt.wellGroup=new T.Group();scene.add(group);
 if(!models.has(mobile))models.set(mobile,build(mobile));
 const model=models.get(mobile);
 for(const w of mt.wells){
  const m=model.clone();m.position.set(w.x,w.y,w.z);m.rotation.y=w.x%Math.PI;
  group.add(m);m.visible=false;
  colliders.push({shape:'circle',type:'well',r:33,x:w.x,z:w.z});
 }
}
// Sample the rendered bed at each slot. Keep targets stable while the shepherd
// is standing still or swimming, including the inlet and the rounded spring.
function freshwater(mt,p){
 const lake=Lake.zone(p.x,p.z),brook=p.z< -27900&&p.z> -29200&&p.x>3100&&p.x<9250&&basin(p.x,p.z)<440;
 if(!lake&&!brook)return;
 const old=mt.freshBank;
 if(old&&old.lake===lake&&Math.hypot(p.x-old.x,p.z-old.z)<75)return old;
 const level=lake?()=>Lake.surface:surfaceY;
 const signed=lake?Lake.distance:(x,z)=>basin(x,z)-85;
 let x=p.x,z=p.z;
 // Project onto a local segment, then walk along the shoreline by its tangent.
 function project(x,z){
   let u,v;
   for(let k=0;k<5;k++){
     const h=signed(x,z);
     u=(signed(x+9,z)-signed(x-9,z))/18;
     v=(signed(x,z+9)-signed(x,z-9))/18;
     if(u*u+v*v<.03){u=0;v=1}
     const step=h/(u*u+v*v);
     x-=step*u;z-=step*v;
     if(Math.abs(h)<.8)break;
   }
   const n=Math.hypot(u,v);
   return {x,z,u:u/n,v:v/n};
 }
 if(brook&&x<3470){x=3470;z=harodZ(x)+(p.z<harodZ(p.x)?-55:55)}
 if(brook&&x>=3470)z=harodZ(x)+(p.z<harodZ(x)?-55:55);
 const center=project(x,z),slots=[];
 function add(q){
   const {x,z,u,v}=q;
   if(R.outside(x,z,36)||Math.abs(x-8550)<220&&Math.abs(z+33270)<47||
      Math.abs(x-10670)<50&&Math.abs(z+36111)<175||Math.hypot(x-8500,z+35710)<108)return;
   const test=t=>R.floor(x+u*t,z+v*t)-level(x+u*t,z+v*t);
   let low=-32,high=28;
   if(test(low)>0||test(high)<0)return;
   for(let i=0;i<8;i++){
    const mid=(low+high)*.5;
    if(test(mid)<0)low=mid;else high=mid;
   }
   const a=x+u*high,b=z+v*high;
   if(test(high+8)>3.75||test(high-6)>0)return;
   if(slots.some(s=>Math.hypot(s.x-a,s.z-b)<41))return;
   slots.push({x:a,z:b,level:level(a,b),face:Math.atan2(v,-u),u,v});
 }
 add(center);
 let left=center,right=center;
 for(let j=1;j<=18&&slots.length<Math.max(4,mt.sheep.length);j++){
   left=project(left.x-51*left.v,left.z+51*left.u);
   right=project(right.x+51*right.v,right.z-51*right.u);
   add(left);add(right);
 }
 if(!slots.length)return;
 return mt.freshBank={fresh:true,river:true,lake,x:p.x,z:p.z,slots,
   valid:p=>Math.abs(R.floor(p.x,p.z)-level(p.x,p.z))<4.6};
}

export function source(mt,p,mobile){
 if(!mt.wells)return;
 clock.value=performance.now()*.001;
 let site=null;
 for(let j=0;j<mt.wells.length;j++){
  const w=mt.wells[j],d=(p.x-w.x)**2+(p.z-w.z)**2;
  const m=mt.wellGroup.children[j];
  m.visible=d<(mobile?1250:2250)**2;
  if(m.visible){
    const close=d<(mobile?530:790)**2;
    for(let i=0;i<m.children.length;i++)m.children[i].visible=i===m.children.length-1?!close:close;
  }
  if(d<310**2)site=w;
 }
 if(mt.boarded)return;
 if(site)return site;
 const water=freshwater(mt,mt.swim?.entry??p);
 if(water)return water;
 if(p.z< -31100)return;
 if(p.x>8400&&p.z<430&&R.shore(p.x,p.z)<300){
  return {river:true,z:p.z};
 }
}
// Arrive using the usual collision sweeps. Never give water for the player's
// proximity alone. The group may graze along either bank, never at the sea.
// Y of the muzzle on the shared sheep skeleton, sampled over the neck
// and shoulder flexion curve, in the smallest animal's local scale.
const heights=[22.3,17.62,12.79,9.06,5.57,3.2,1.07,-.76,-2.28,-3.47,-4.3];
const angles=[0,.25,.5,.7,.9,1.05,1.2,1.35,1.5,1.65,1.8];
const reach=[19.87,20.83,20.7,19.84,18.34,16.83,15.05,13.03,10.83,8.48,6.06];
function sample(h,table){
 let k=1;while(k<heights.length-1&&heights[k]>h)k++;
 return T.MathUtils.lerp(table[k-1],table[k],T.MathUtils.clamp((heights[k-1]-h)/(heights[k-1]-heights[k]),0,1));
}
export function drinkAngle(s,phase){
 const d=s.userData;
 return sample((d.sipSurface-s.position.y-.16+.17*Math.sin(phase*3))/(2*s.scale.y),angles);
}
// Assign the closest free approach once per visit. Pairs keep their spacing
// without swapping sides of the shaft every time two animals cross.
export function settle(site,flock){
 if(!site||site.river)return;
 const n=Math.min(flock.length,8);
 if(site.size===flock.length && flock.every(s=>s.userData.atWell===site))return;
 site.size=flock.length;
 const used=new Set();
 for(const sheep of flock){
   let best=Infinity,slot=0;
   for(let k=0;k<flock.length;k++){
     if(used.has(k))continue;
     const a=tau*((k%8)+.5)/n-site.x%Math.PI+Math.floor(k/8)*.4;
     const r=58+Math.floor(k/8)*48;
     const cost=Math.hypot(sheep.position.x-site.x-r*Math.cos(a),sheep.position.z-site.z-r*Math.sin(a))+(k>=8?150:0);
     if(cost<best){best=cost;slot=k}
   }
   used.add(slot);sheep.userData.atWell=site;sheep.userData.drinkSlot=slot;
 }
}
export function forage(site,s,j,count,time){
 const d=s.userData,p=s.position;
 if(!site){d.feeding=null;return}
 const target=d.waterTarget??=new T.Vector3(),scale=2*s.scale.y;
 let x,z,kind='water',face;
 if(site.fresh){
  const q=site.slots[j%site.slots.length],back=6*scale+Math.floor(j/site.slots.length)*48;
  x=q.x+q.u*back;z=q.z+q.v*back;face=q.face;
  d.sipSurface=q.level;
  if(j>=site.slots.length)kind=null;
 }else if(site.river){
  const m=Math.min(count,8),row=Math.floor(j/m);
  z=Math.min(292,Math.max(-29470,site.z))+((j%m)-(m-1)/2)*47+row*7;
  // Avoid assigning a drink stop on the submerged mouth of the tributary.
  if(z< -28200&&z> -28900){
    const center=harodZ(R.banks(z).left);
    if(Math.abs(z-center)<113)z=center+(z>=center?1:-1)*(113+Math.abs(z-center)*.35);
  }
  const b=R.banks(z),west=p.x<(b.left+b.right)/2;
  if(((time+j*1.83)%11)>6||row>0)kind='grass';
  const bank=west?b.left:b.right,dir=west?-1:1;
  if(kind==='water'){
    // Find the real shoreline on the triangles, not the ideal bank spline.
    let lo=-35,hi=35;
    for(let k=0;k<7;k++){
      const t=(lo+hi)*.5;
      if(R.floor(bank+dir*t,z)>b.level)hi=t;else lo=t;
    }
    x=bank+dir*(lo+4.4*scale);d.sipSurface=b.level;
  }else x=bank+dir*(82+row*49);
  face=west?0:Math.PI;
 }else{
  j=d.atWell===site?d.drinkSlot:j;
  const a=tau*(j%8)/Math.min(count,8)+(d.atWell===site?Math.PI/Math.min(count,8)-site.x%Math.PI:0)+Math.floor(j/8)*.4;
  let r=58+Math.floor(j/8)*48;
  d.sipSurface=site.y+trough;
  if(j>=8)kind=null;
  else for(let k=0;k<2;k++){
    const ground=R.floor(site.x+r*Math.cos(a),site.z+r*Math.sin(a));
    r=Math.max(52,36.5+scale*sample((d.sipSurface-ground-1)/scale,reach));
  }
  x=site.x+r*Math.cos(a);z=site.z+r*Math.sin(a);face=Math.PI-a;
 }
 if(!site.river){
  const dx=p.x-site.x,dz=p.z-site.z,from=Math.atan2(dz,dx);
  const diff=Math.PI-face-from,arc=Math.atan2(Math.sin(diff),Math.cos(diff));
  if(Math.abs(arc)>.68){
    const a=from+Math.sign(arc)*.52,r=Math.max(62,Math.hypot(x-site.x,z-site.z));
    x=site.x+r*Math.cos(a);z=site.z+r*Math.sin(a);kind=null;
  }
 }
 const dist=Math.hypot(x-p.x,z-p.z);
 d.feeding=dist<12?kind:null;
 d.sipFacing=face;
 return target.set(x,0,z);
}
