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
 const olive=s=>s<-.66?0xd5c797:s<-.33?0x958967:s<.22?0x555d45:s<.52?0x404632:0x253129;
 // Closed, tapered sweeps in arbitrary planes for the lip rims, fin rays and opercula.
 function cord(nodes,color,r,jaw=0){
  const spline=new T.CatmullRomCurve3(nodes.map(p=>new T.Vector3(...p)));
  const count=low?10:18,frames=spline.computeFrenetFrames(count,false);
  for(let i=0;i<=count;i++){
   const u=i/count,p=spline.getPointAt(u),size=r*(.06+.94*sin(PI*u)**.5);
   for(let j=0;j<6;j++){
    const a=j*PI/3,v=p.clone().addScaledVector(frames.normals[i],cos(a)*size)
      .addScaledVector(frames.binormals[i],sin(a)*size);
    const k=point(v.x,v.y,v.z,color,jaw);
    if(i){const b=k+(j===5?-5:1);quad(k-6,b-6,b,k)}
   }
  }
 }
 const n=low?18:30;
 tube([[-19,0,0,.08,.1],[-17,0,0,1,2],[-14,0,.2,1.4,2.6],[-9,0,.3,2.35,3.7],[-3,0,.6,3.4,4.7],[2,0,.75,4.8,5.45],[8,0,.5,6.25,5.65],[12,0,.36,6.8,5.1],[15,0,0,7,4.55],[17,0,0,6.3,3.5],[18,0,0,4,2],[18.6,0,0,.08,.1]],n,olive);
 tube([[12,0,1.1,5,2.4],[16,0,1.7,6.95,2.55],[20,0,1.15,6.6,1.86],[23,0,.85,5.6,1.43],[24.6,0,.48,3.7,.99],[25,0,.4,.02,.02]],n,s=>s<-.65?0x421b19:s<-.25?0x996f49:0x414d38);
 tube([[13,0,-1.4,5.2,2],[16,0,-2.3,6.4,2],[19,0,-1.85,6.6,1.62],[22,0,-1.37,5.88,1.21],[24.1,0,-1.01,4,.89],[24.65,0,-.95,.04,.05]],n,s=>s>.5?0x64322b:s>.04?0xac7348:0xd8be88,1);
 for(const j of [0,1]){
  const rim=[];
  for(let k=-8;k<=8;k++){
   const a=k*PI/16;
   rim.push([6.48*sin(a),j?-1.12+.52*cos(a):.47-.48*cos(a),17.3+(j?7.14:7.54)*cos(a)]);
  }
  cord(rim,j?0xc3a471:0x92754c,.46,j);
 }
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
  cord([[s*3,4.65,12],[s*6,2.64,10.6],[s*6.51,.25,9.8],[s*6,-1.6,10],[s*3,-4,12]],0x232821,.27);
  cord([[s*4,4.25,12],[s*6.26,2.5,11],[s*6.66,.1,10.2],[s*6,-2,10.6],[s*3,-4,13]],0x827954,.29);
  for(let j=0;j<6;j++){
   const a=j/5;
   cord([[s*5,-.72,8],[s*(8.5-a),-1.62-.62*a,7-3*a],[s*(11+sin(PI*a)), -2-a,5-4*a]],0x998158,.1);
  }
  fin([[[s*2,-2,2],[s*3.4,-3,2]],[[s*2,-2,0],[s*5.4,-4,-3]],[[s*1,-2,-3],[s*5,-4.5,-6]],[[0,-2,-5],[s*2.7,-3.7,-6.4]]],0x635733);
  for(const [x,y,z,r,c] of [[6.11,2.18,17.65,1.14,0x22291b],[6.37,2.32,17.96,.79,0xb39755],[6.59,2.48,18.15,.58,0x050909],[6.84,2.78,18.43,.15,0xffffff],[4.24,2.28,21.2,.36,0x292922]]){
   tube(Array.from({length:7},(_,j)=>[z-r*cos(j*PI/6),s*x,y,r*sin(j*PI/6),r*sin(j*PI/6)]),low?7:10,()=>c);
  }
  // Four pairs of tapered barbels. The lower two follow the jaw hinge.
  for(let j=0;j<4;j++){
   const start=pos.length/3,m=low?8:14;
   for(let l=0;l<=m;l++){
    const t=l/m,r=(.4-.36*t)*(j===0?1.3:1);
    const x=s*([5.38,3.6,4.2,2][j]+[12,6,7,4][j]*sin(1.83*t));
    const y=[.2,1.9,-1.7,-2][j]+[2,4,-2,-3][j]*sin(PI*t)-[5,1,7,6][j]*t*t;
    const z=22.35+sin(PI*t)*4-[24,12,10,5][j]*t*t;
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
 mat.customProgramCacheKey=()=>'lake-catfish-2';
 mat.onBeforeCompile=q=>{
  q.uniforms.anim={value:anim};
  q.vertexShader='attribute vec2 bend; uniform vec4 anim; varying vec3 hidePt;\n'+q.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   hidePt=position;
   float tail=1.-smoothstep(-27.,12.,position.z);
   float wave=anim.x+position.z*.156;
   float fan=smoothstep(6.7,11.8,abs(position.x))*(1.-step(.001,abs(bend.y)));
   transformed.y+=fan*1.28*sin(anim.x*.58+position.z*.16);
   transformed.x+=.38*sin(anim.x+position.z*.1);
   transformed.y+=.14*sin(2.*anim.x+position.z*.11);
   transformed.y+=smoothstep(13.,22.,position.z)*(1.-bend.x)*anim.y*.56;
   transformed.x+=anim.z*tail*tail*sin(wave)+bend.y*2.3*sin(.69*anim.x+position.z*.22);
   transformed.y+=abs(bend.y)*1.1*cos(wave);
   float hinge=bend.x*anim.y*.63;
   vec2 pivot=vec2(-1.,14.);
   transformed.yz=pivot+mat2(cos(hinge),sin(hinge),-sin(hinge),cos(hinge))*(transformed.yz-pivot);
  `);
  q.fragmentShader=`uniform vec4 anim; varying vec3 hidePt;
   float grit(vec2 p){
    vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
   }
   float blot(vec2 p){
    vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(grit(a),grit(a+vec2(1,0)),u.x),mix(grit(a+vec2(0,1)),grit(a+1.),u.x),u.y);
   }
   `+q.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 p=hidePt;
   vec2 skinUV=vec2(p.z+.43*p.x,p.y+.62*p.x);
   float s=blot(skinUV*.68)*.58+blot(skinUV*1.89)*.29+blot(skinUV*5.)*.13;
   float flecks=smoothstep(.51,.74,s);
   float rim=1.-abs(dot(normalize(vViewPosition),normal));
   float back=smoothstep(-3.7,.25,p.y)*(1.-smoothstep(15.,24.,p.z)*.68);
   outgoingLight*=1.-back*(.62*flecks+.1*grit(floor(skinUV*22.)));
   outgoingLight+=vec3(.14,.119,.056)*smoothstep(.66,.85,1.-s)*back;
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
 const v=fish.position,last=new T.Vector3();
 let pursuit=0;
 let speed=0,lost=0,gape=0,clock=0,phase=0,hp=0,stun=0,wind=0,rest=0,escape=0;
 function stop(){fish.visible=false;hp=0;escape=0}
 function spawn(p,heading){
  // Approach inside the camera's field of view, on a submerged route.
  for(const side of [.39,-.39,.14,-.14,.65,-.65,0]){
   const x=sin(heading+side),z=cos(heading+side);
   let ok=true;
   for(let d=25;d<=225;d+=25)if(depth(p.x+x*d,p.z+z*d)<46){ok=false;break}
   if(!ok)continue;
   v.set(p.x+188*x,max(surface-depth(p.x+188*x,p.z+188*z)+12,p.y+4),p.z+188*z);
   last.copy(p);pursuit=0;speed=68;lost=gape=0;fish.rotation.set(0,heading+side+PI,0,"YXZ");fish.scale.setScalar(1);fish.visible=true;
   hp=7;clock=phase=stun=wind=escape=0;rest=.6;anim.set(0,.1,6,0);return true;
  }
  return false;
 }
 function strike(p,yaw,power){
  if(!hp)return false;
  const x=v.x-p.x,z=v.z-p.z,d=hypot(x,z);
  if(d>(power?155:69)||abs(v.y-p.y)> (power?62:26)||(!power&&x*sin(yaw)+z*cos(yaw)<.28*d))return false;
  hp=max(0,hp-(power?8:1));stun=.16;
  if(wind>.36){wind=0;rest=.27;}
  if(!hp)escape=1.6;
  return true;
 }
 function frame(dt,p){
  if(!fish.visible)return false;
  const dx=p.x-v.x,dz=p.z-v.z,d=hypot(dx,dz),away=escape>0;
  // Preserve closing speed during the wind-up if the swimmer is fleeing.
  // Only the outward component counts, so a lateral dodge can still work.
  const outward=((p.x-last.x)*dx+(p.z-last.z)*dz)/max(.001,dt*d);
  last.copy(p);
  pursuit+=(min(130,max(0,outward))-pursuit)*(1-Math.exp(-dt*10));
  const sprint=pursuit/130;
  const arc=(1-.88*sprint)*((!away&&!wind&&!stun)?sin(clock*1.85)*min(.76,42/max(1,d)):0);
  const angle=Math.atan2(dx,dz)+(away?PI:arc),turn=angle-fish.rotation.y;
  const change=Math.atan2(sin(turn),cos(turn));
  fish.rotation.y+=change*(1-Math.exp(-dt*(away?6:8)));
  clock+=dt;stun=max(0,stun-dt);rest=max(0,rest-dt);
  if(!away&&!stun&&!rest&&!wind&&d<76&&abs(change)<.8&&abs(v.y-p.y)<22)wind=.72;
  const lunge=wind>0&&wind<.31;
  const target=away?134:stun?-24:lunge?196+46*sprint:wind?-16+1.1*pursuit:
    d>118?166:d>67?112+54*sprint:(rest?32:48)+pursuit;
  speed+=(target-speed)*(1-Math.exp(-dt*(lunge?27:stun?22:8)));
  const step=min(dt*speed,away?Infinity:max(0,d-(lunge?56:wind?59:61)));
  const side=wind||away||stun?0:sin(clock*1.85)*dt*22;
  let x=v.x+step*sin(fish.rotation.y)+side*cos(fish.rotation.y);
  let z=v.z+step*cos(fish.rotation.y)-side*sin(fish.rotation.y);
  let bed=surface-depth(x,z);
  // Stay submerged at shoals. Reacquire David instead of vanishing on contact.
  if(!away&&bed>surface-30){
   const u=min(1,dt*105/max(d,1));
   x=v.x+dx*u;z=v.z+dz*u;bed=surface-depth(x,z);
   if(bed>surface-26){x=v.x;z=v.z;bed=surface-depth(x,z)}
  }
  lost=!away&&(d>510||bed>surface-26)?lost+dt:0;
  if(lost>3.5){stop();return false}
  const dy=p.y+2+1.25*sin(clock*2.35)-v.y;
  fish.rotation.x+=(-max(-.32,min(.32,dy*.02))+.03*sin(phase)-fish.rotation.x)*min(1,dt*6);
  fish.rotation.z+=(max(-.28,min(.28,-change*.48))+.04*sin(phase*.58)-fish.rotation.z)*min(1,dt*7);
  v.set(x,min(surface-12,max(bed+12,v.y+dy*min(1,dt*5))),z);
  let bite=false;
  if(wind>0){
   const before=wind;wind=max(0,wind-dt);
   if(before>.105&&wind<=.105&&hypot(p.x-x,p.z-z)<63&&abs(v.y-p.y)<18&&dx*sin(fish.rotation.y)+dz*cos(fish.rotation.y)>.55*d)bite=true;
   if(!wind)rest=1.2;
  }
  if(away){
   escape-=dt;fish.scale.setScalar(min(1,escape/.44));
   if(escape<=0)stop();
  }
  phase+=dt*(3.8+abs(step/dt)*.043);
  const open=wind?sin(PI*(wind/.72)**.72):.06+.05*sin(clock*4);
  gape+=(open-gape)*(1-Math.exp(-dt*19));
  anim.set(phase,gape,3.6+abs(speed)*.026,stun*3);
  return bite;
 }
 return {fish,spawn,stop,strike,frame};
}
