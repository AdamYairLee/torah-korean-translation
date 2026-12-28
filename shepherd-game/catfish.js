// One reusable swimmer. Local +Z points toward the snout. Separate upper
// and lower profiles keep the mouth cavity closed even at maximum gape.
import * as T from './three.module.js';
import {surface} from './kinneret.js?v=3.42.4';
const {sin,cos,PI,hypot,min,max,abs}=Math;
function skin(low){
 const pos=[],rgb=[],weights=[],index=[],tint=new T.Color();
 function point(x,y,z,color,jaw=0,whip=0){
  pos.push(x,y,z);weights.push(jaw,whip);
  tint.setHex(color);rgb.push(tint.r,tint.g,tint.b);
  return pos.length/3-1;
 }
 function quad(a,b,c,d){index.push(a,b,c,a,c,d)}
 function tube(rows,n,shade,jaw=0){
  for(let i=0;i<rows.length;i++){
   const [z,x,y,w,h]=rows[i];
   for(let j=0;j<n;j++){
    const a=j*PI*2/n,k=point(x+w*cos(a),y+h*sin(a),z,shade(sin(a),i),jaw);
    if(i){const next=k+(j===n-1?1-n:1);quad(k-n,next-n,next,k)}
   }
  }
 }
 const olive=s=>s<-.65?0xd6c493:s<-.32?0x9a9868:s<.35?0x68734d:0x3a4835;
 const n=low?14:22;
 tube([[-19,0,0,.08,.1],[-17,0,0,1,2],[-14,0,.2,1.4,2.6],[-9,0,.3,2.35,3.7],[-3,0,.6,3.4,4.7],[2,0,.75,4.8,5.45],[8,0,.5,6.25,5.65],[12,0,.36,6.8,5.1],[15,0,0,7,4.55],[17,0,0,6.3,3.5],[18,0,0,4,2],[18.6,0,0,.08,.1]],n,olive);
 tube([[12,0,1.1,5,2.4],[16,0,1.7,6.95,2.55],[20,0,1.15,6.6,1.86],[23,0,.85,5.6,1.43],[24.6,0,.48,3.7,.99],[25,0,.4,.02,.02]],n,s=>s<-.65?0x472123:s<-.25?0xba9967:0x667353);
 tube([[13,0,-1.4,5.2,2],[16,0,-2.3,6.4,2],[19,0,-1.85,6.6,1.62],[22,0,-1.37,5.88,1.21],[24.1,0,-1.01,4,.89],[24.65,0,-.95,.04,.05]],n,s=>s>.5?0x67312c:s>.04?0xba8859:0xe1ce9f,1);
 // Soft rays along the back, anal fin, paddle tail and paired pectorals.
 function fin(rows,color){
  const start=pos.length/3;
  for(const [j,[a,b]] of rows.entries()){
   point(...a,color);point(...b,j%2?0x908055:0x796842);
   const k=start+2*j;if(j)quad(k-2,k,k+1,k-1);
  }
 }
 fin([[[-.1,0,-15],[0,2.1,-16]],[[0,-2.6,-18],[0,3.4,-18]],[[0,-4.4,-22],[0,5.2,-22]],[[0,-4.3,-24],[0,4.8,-24]],[[0,-3,-25.8],[0,3,-25.8]],[[0,-.4,-26.4],[0,.6,-26.4]]],0x493e29);
 for(const s of [-1,1]){
  fin(Array.from({length:15},(_,j)=>{
   const z=-17+j*(s>0?1.7:1.15),h=2+j*.25;
   return [[0,s*(h-1),z],[0,s*(h+(j===14?0:2.1*sin(PI*j/14)+.45)),z-2]];
  }),0x4e553f);
  fin([[[4*s,0,11],[7*s,-.6,10]],[[5*s,-.8,8],[11*s,-2,5]],[[4*s,-1,6],[12*s,-3,1]],[[3*s,-2,4],[9*s,-3,-.5]]],0x544e31);
  for(const [x,y,z,r,c] of [[6.23,2.38,17.65,1.07,0x374233],[6.54,2.51,17.94,.81,0xd3ae54],[6.84,2.58,18.18,.57,0x090f10],[7.07,2.84,18.45,.18,0xffffff],[4.24,2.28,21.2,.36,0x292922]]){
   tube(Array.from({length:7},(_,j)=>[z-r*cos(j*PI/6),s*x,y,r*sin(j*PI/6),r*sin(j*PI/6)]),low?7:10,()=>c);
  }
  // Four pairs of tapered barbels. The lower two follow the jaw hinge.
  for(let j=0;j<4;j++){
   const start=pos.length/3,m=low?8:14;
   for(let l=0;l<=m;l++){
    const t=l/m,r=(.34-.31*t)*(j===0?1.3:1);
    const x=s*([5.6,3.6,4.2,2][j]+[12,6,7,4][j]*sin(2*t));
    const y=[.2,1.9,-1.7,-2][j]+[2,4,-2,-3][j]*sin(PI*t)-[5,1,7,6][j]*t*t;
    const z=22.5+sin(PI*t)*3-[22,10,9,4][j]*t;
    for(let v=0;v<5;v++){
     const a=2*PI*v/5,k=point(x+r*cos(a),y+r*sin(a),z,j<2?0x98885d:0xd6c392,j>1?1:0,s*t*t);
     if(l){const q=v===4?k-4:k+1;quad(k-5,q-5,q,k)}
    }
   }
  }
 }
 const geo=new T.BufferGeometry();
 for(const [key,data,count] of [['position',pos,3],['color',rgb,3],['bend',weights,2]])geo.setAttribute(key,new T.Float32BufferAttribute(data,count));
 geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();geo.boundingSphere.radius+=10;
 const anim=new T.Vector4();
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.31,metalness:.035});
 mat.customProgramCacheKey=()=>'lake-catfish-1';
 mat.onBeforeCompile=q=>{
  q.uniforms.anim={value:anim};
  q.vertexShader='attribute vec2 bend; uniform vec4 anim; varying vec3 hidePt;\n'+q.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   hidePt=position;
   float tail=1.-smoothstep(-27.,12.,position.z);
   float wave=anim.x+position.z*.133;
   transformed.x+=anim.z*tail*tail*sin(wave)+bend.y*1.7*sin(wave);
   transformed.y+=abs(bend.y)*1.1*cos(wave);
   float hinge=bend.x*anim.y*.63;
   vec2 pivot=vec2(-1.,14.);
   transformed.yz=pivot+mat2(cos(hinge),sin(hinge),-sin(hinge),cos(hinge))*(transformed.yz-pivot);
  `);
  q.fragmentShader='uniform vec4 anim; varying vec3 hidePt;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 p=hidePt;
   float flecks=sin(p.z*2.7+p.x*1.1)*cos(p.y*3.6+p.z*.36)+sin(p.z*.92+p.y*1.24);
   float rim=1.-abs(dot(normalize(vViewPosition),normal));
   outgoingLight*=1.-.38*smoothstep(.37,1.55,flecks)*step(p.z,15.);
   outgoingLight+=diffuseColor.rgb*(.24+.21*rim*rim)+vec3(.23,.46,.51)*rim*rim*.26+anim.w*vec3(.44,.24,.12);
   #include <opaque_fragment>
  `);
 };
 const fish=new T.Mesh(geo,mat);fish.name="Kinneret catfish";fish.visible=false;
 return {fish,anim};
}
export function lakeEncounter(scene,mobile,depth){
 const {fish,anim}=skin(mobile);
 scene.add(fish);(scene.userData.prewarm??=[]).push(fish);
 const v=fish.position;
 let clock=0,phase=0,hp=0,stun=0,wind=0,rest=0,escape=0;
 function stop(){fish.visible=false;hp=0;escape=0}
 function spawn(p,heading){
  // Approach inside the camera's field of view, on a submerged route.
  for(const side of [.39,-.39,.14,-.14,.65,-.65,0]){
   const x=sin(heading+side),z=cos(heading+side);
   let ok=true;
   for(let d=25;d<=225;d+=25)if(depth(p.x+x*d,p.z+z*d)<46){ok=false;break}
   if(!ok)continue;
   v.set(p.x+188*x,max(surface-depth(p.x+188*x,p.z+188*z)+12,p.y+4),p.z+188*z);
   fish.rotation.y=heading+side+PI;fish.scale.setScalar(1);fish.visible=true;
   hp=7;clock=phase=stun=wind=escape=0;rest=.6;anim.set(0,.1,6,0);return true;
  }
  return false;
 }
 function strike(p,yaw,power){
  if(!hp)return false;
  const x=v.x-p.x,z=v.z-p.z,d=hypot(x,z);
  if(d>(power?155:65)||abs(v.y-p.y)> (power?62:26)||(!power&&x*sin(yaw)+z*cos(yaw)<.28*d))return false;
  hp=max(0,hp-(power?8:1));stun=.28;wind=0;rest=.52;
  if(!hp)escape=1.6;
  return true;
 }
 function frame(dt,p){
  if(!fish.visible)return false;
  const dx=p.x-v.x,dz=p.z-v.z,d=hypot(dx,dz),away=escape>0;
  const angle=Math.atan2(dx,dz)+(away?PI:0),turn=angle-fish.rotation.y;
  fish.rotation.y+=Math.atan2(sin(turn),cos(turn))*min(1,dt*(away?8:5));
  clock+=dt;stun=max(0,stun-dt);rest=max(0,rest-dt);
  if(!away&&!stun&&!rest&&!wind&&d<74&&abs(v.y-p.y)<22)wind=.72;
  const lunge=wind>0&&wind<.31;
  const speed=away?122:stun?-55:lunge?142:wind?-13:d>65?81:25;
  const step=min(dt*speed,away?Infinity:max(0,d-44)),side=(wind||away||stun?0:sin(clock*2.5)*dt*21);
  const x=v.x+step*sin(fish.rotation.y)+side*cos(fish.rotation.y);
  const z=v.z+step*cos(fish.rotation.y)-side*sin(fish.rotation.y);
  const bed=surface-depth(x,z);
  if(bed>surface-34||d>308){stop();return false}
  v.set(x,min(surface-12,max(bed+12,v.y+(p.y+2-v.y)*min(1,dt*5))),z);
  let bite=false;
  if(wind>0){
   const before=wind;wind=max(0,wind-dt);
   if(before>.105&&wind<=.105&&hypot(p.x-x,p.z-z)<52&&abs(v.y-p.y)<18&&dx*sin(fish.rotation.y)+dz*cos(fish.rotation.y)>.55*d)bite=true;
   if(!wind)rest=1.2;
  }
  if(away){
   escape-=dt;fish.scale.setScalar(min(1,escape/.44));
   if(escape<=0)stop();
  }
  phase+=dt*(5+abs(speed)*.052);
  anim.set(phase,wind?sin(PI*(wind/.72)**.72):.09+.07*sin(clock*4),4.1+abs(speed)*.043,stun*3);
  return bite;
 }
 return {fish,spawn,stop,strike,frame};
}
