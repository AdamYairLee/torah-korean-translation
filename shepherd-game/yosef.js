// Yosef • cut in the 164-unit neutral space of the shepherd skeleton.
// The outfit, limbs, head and wrap form one indexed surface with three
// contiguous visibility cuts. No vertex colours are read from David's atlas.
import * as T from './three.module.js';
import {fibers} from './living.js?v=3.36.1';
import {wares} from './attire.js?v=3.16.0';
const tau=Math.PI*2,{sin,cos,abs,sqrt,exp}=Math, {smoothstep:fade,clamp,lerp}=T.MathUtils;
const V=(...p)=>new T.Vector3(...p);
const tan=0xe7a46c, umber=0x392219, red=0x963f33, wheat=0xc48e48,
 blue=0x424f60, cream=0xd8ba8f,rope=0x774123;
const stripes=[red,blue,cream,blue,wheat,red,blue,wheat,red,blue,cream,blue,wheat,red];
const courses=[-40,-35,-30.5,-24.5,-18.7,-13.2,-7.5,-1,6,13,20.4,31.8,38.7,45.5,54.5];
export const armColours=[red,blue,cream,wheat,blue,wheat,red];
export const armBands=[0,.113,.244,.334,.445,.566,.681,1];
const head=['Head'];
const spine=y=>y>35?['Spine02']:y>19?['Spine01','Spine02',fade(y,19,35)]:y>10?['Hip','Spine01',fade(y,10,19)]:['Hip'];
const bell=(x,w)=>exp(-(x*x)/(w*w));
export function sculptYosef(mesh,transform,small){
 const rig=new Map(mesh.skeleton.bones.map((b,i)=>[b.name,i]));
 const pos=[],uv=[],colors=[],bones=[],weight=[],ix=[];
 const circle=small?28:48, limb=small?12:20, rgb=new T.Color();
 // UV.x identifies a surface family. UV.y runs from selvage to selvage
 // independently on the sleeve, shirt and edge of each woven band.
 function point(x,y,z,c,link,k=1,type=0,v=0){
   const [a,b=a,f=0]=link;
   if(!rig.has(a)||!rig.has(b))throw Error('Unbound Yosef joint '+a+' '+b);
   const id=pos.length/3;
   pos.push(x,y,z);rgb.setHex(c).multiplyScalar(k);colors.push(rgb.r,rgb.g,rgb.b);
   if(link.length===6){
     const mix=link[5];
     bones.push(rig.get(a),rig.get(b),rig.get(link[3]),rig.get(link[4]));
     weight.push(mix*(1-f),(1-mix)*(1-f),mix*f,(1-mix)*f);
   }else{
     bones.push(rig.get(a),rig.get(b),0,0);weight.push(1-f,f,0,0);
   }
   uv.push(type,v);
   return id;
 }
 const seams=[];
 function grid(n,h,emit,ring=true,flip=false){
   for(let j=0;j<=h;j++){
     const start=pos.length/3;
     for(let i=0;i<=n;i++){
       const q=emit(i/n,j/h,i,j),a=q-n-2;
       if(i&&j){
         if(flip)ix.push(a,q,a+1,a,q-1,q);
         else ix.push(a,a+1,q,a,q,q-1);
       }
     }
     if(ring)seams.push(start,start+n);
   }
 }
 function oval(x,y,z,w,h,d,c,link,type=0,roll=0,N=small?10:16,H=small?6:10,shape=null){
   grid(N,H,(u,v)=>{
     const a=u*tau,b=(v-.5)*3.139,L=cos(b),p=sin(a)*L,q=sin(b),r=cos(a)*L;
     const X=p*w,Y=q*h;
     const P=[x+X*cos(roll)-Y*sin(roll),y+Y*cos(roll)+X*sin(roll),z+r*d];
     const k=shape?shape(P,p,q,r,u,v):1;
     return point(...P,c,link,k*(.93+.07*q),type,v);
   });
 }
 // Sweep a rounded cross-section along a continuous path. Use a transported
 // frame to keep a brow, braid or leather strap from twisting at its peak.
 function sweep(path,radius,c,link,n=18,rings=small?5:8,type=0,ref=V(0,0,1),flat=1){
   let up=ref.clone(),a,b,center,tint,r;
   grid(rings,n,(u,v,i)=>{
     if(i===0){
       center=path(v);const dir=path(Math.min(1,v+.001)).sub(path(Math.max(0,v-.001))).normalize();
       a=V().crossVectors(up,dir).normalize();b=V().crossVectors(dir,a).normalize();up=b;
       tint=typeof c==='function'?c(v):c;r=typeof radius==='function'?radius(v):radius;
     }
     const p=center.clone().addScaledVector(a,r*cos(u*tau)).addScaledVector(b,flat*r*sin(u*tau));
     return point(p.x,p.y,p.z,tint,typeof link==='function'?link(v):link,1,type,v);
   });
 }
 function rings(rows,tint,N=limb,type=0){
   grid(N,rows.length-1,(u,v,i,j)=>{
     const [x,y,z,w,d,l,k=1]=rows[j],a=u*tau;
     return point(x+w*sin(a),y,z+d*cos(a),tint,l,k,type,v);
   });
 }
 const sides=[-1,1], leg=s=>s>0?'L_':'R_';
 // Leather soles, arched straps and articulated ankles.
 for(const s of sides){
   const x=s>0?17:-15.7,z=s>0?1.4:-1.4,l=[leg(s)+'Foot'];
   grid(limb,4,(u,v)=>{
      const a=tau*u;
      return point(x+5.52*sin(a),-46.9+3.12*(v-.5)+1.16*cos(a),z+6.08*cos(a),rope,l,.66+.36*sin(Math.PI*v),6,v);
   });
   for(const sign of sides)grid(5,3,(u,v)=>{
     const w=u**.8;
     return point(x+sign*(7.22-2*w+.43*sin(u*Math.PI)),-55.3+8.64*u,z-3.2+4.1*v+1.1*w,rope,l,.8+.2*sin(v*Math.PI),6,v);
   },false,sign>0);
   const footRows=rows=>rows.map(([y,cz,w,d,k])=>[x,y,z+cz,w,d,l,k]);
   rings(footRows([[-57.99,4,.1,.1,.5],[-58,4,7,12.1,.62],[-57.4,4,7.65,12.6,.75],[-55.5,4,7.6,12.7,1],[-55,4,7.1,12.2,1],[-54.8,4,.2,.2,.6]]),0x83451e,limb,6);
   rings(footRows([[-55.4,4,6.68,11.4,.6],[-53.1,4,6.95,10.8,.9],[-51,2,6.35,8.15,1],[-47,.3,5.1,6.3,1],[-44,0,5,5.3,.85]]),tan);
   for(let j=0;j<5;j++)oval(x+s*(j*2.46-4.9),-53.65,z+13.32-j*.42,1.68-j*.09,1.66-j*.08,2.4,tan,l,0,0,small?6:9,5);
   for(const [at,h,angle]of [[9.16,6.54,.05],[3.5,11.8,-.045]]){
     grid(limb,6,(u,v)=>{
       const a=(u-.5)*Math.PI,flank=sin(a),arch=cos(a);
       const toe=at>6,k=(toe?4.68:3.8)*(v-.5)+angle*6.9*flank;
       const w=toe?6.76-.16*k:7.44;
       return point(x+w*flank,-55.8+(h-(toe?.42:.88)*k)*arch**.71+.19*sin(v*Math.PI),z+at+k+(toe?0:3.8*(1-arch)),0x814121,l,.61+.41*fade(sin(v*Math.PI),0,.5),6,v);
     },false);
   }
 }
 const feet=ix.length;
 for(const s of sides){
   const k=leg(s),x=s>0?17:-15.7,z=s>0?1.4:-1.4;
   rings([[-50,0,4.65],[-45,0,5],[-37,-.5,5.3],[-32,-.8,5.4]].map(([y,w,r])=>[x+s*w,y,lerp(z,5,fade(y,-50,-15)),r,r*1.05,[k+'Calf',k+'Thigh',fade(y,-28,-13)],.63+.32*fade(-y,29,42)]),tan);
 }
 // Single tapered robe. The knee weights ease through the centre so neither
 // leg splits the skirt. Each colour course has its own edge and shared normals.
 const profile=[[-40,25.4,18.6],[-29,24.9,17.9],[-14,22.5,16.3],[6,20.6,15.1],[18.4,17.8,13.6],[22,17,13],[26,18.5,13.8],[36,19.3,14],[44,20,13.5],[48,20.3,12.3],[51,18.3,10.7],[53,13.28,9.4],[54.5,7.45,7.8]];
 function cut(y,a){
   const n=profile.findIndex(row=>row[0]>=y),lo=profile[Math.max(0,n-1)],hi=profile[n],t=hi===lo?0:(y-lo[0])/(hi[0]-lo[0]);
   const s=sin(a),c=cos(a),drape=1-fade(y,-37,18);
   const wave=.42*sin(3*a+.01*y)+.33*sin(5*a-.03*y)+.09*cos(9*a);
   const fold=(.44*sin(a*9+.036*y)+.22*cos(a*13-.015*y)+.15*sin(a*6))*(.32+drape+.39*bell(y-25,4));
   return [s*(lerp(lo[1],hi[1],t)+fold),y+wave*(.5+.56*drape),3.4+c*(lerp(lo[2],hi[2],t)+fold),fold];
 }
 const skirt=(y,s)=>{
   if(y>=10)return spine(y);
   const p=s>0?'L_':'R_';
   const flex=fade(-y,-10,18),shin=fade(-y,16,34);
   const left=.5+.5*Math.sign(s)*fade(abs(s),0,.44);
   if(y< -15)return ['L_Thigh','R_Thigh',shin,'L_Calf','R_Calf',left];
   return ['Hip',p+'Thigh',(.31+.69*fade(abs(s),0,.44))*flex];
 };
 function bands(stops,palette,N,sample){
   let prev=-1;
   for(let k=0;k<palette.length;k++){
     const start=pos.length/3;
     const rows=stops[k]>44&&stops[k+1]>50||stops[k+1]===1?6:small?2:4;
     grid(N,rows,(u,v)=>sample(lerp(stops[k],stops[k+1],v),u*tau,palette[k],v));
     if(prev>=0)for(let i=0;i<=N;i++)seams.push(prev+i,start+i);
     prev=start+rows*(N+1);
   }
 }

 bands(courses,stripes,circle,(y,a,col,v)=>{
   const [x,h,z,fold]=cut(y,a);
   return point(x,h,z,col,skirt(y,sin(a)),(.925+.084*fold-.21*bell(y-22,3.8)-.14*bell(y-54,3))*(1-.08*cos(v*tau)),4,v);
 });
 grid(circle,2,(u,v)=>{
   const a=u*tau,[x,h,z]=cut(-40,a);
   return point(x*(1-.14*v),h-.24*sin(v*Math.PI)+1.9*v,3.4+(z-3.4)*(1-.14*v),red,skirt(-40,sin(a)),.55-.32*v,4,v);
 },true,true);
 // Long tapered bell sleeves, with bands perpendicular to the arm rather
 // than horizontal slices through world space.
 for(const s of sides){
   const k=leg(s),l=k+'Upperarm',b=k+'Forearm',hand=k+'Hand';
   const side=s>0?1:0;
   const curve=new T.CatmullRomCurve3([V(s*(37+side*2),15.6,1),V(s*(28+side*1.4),30.5,.6+side),V(s*(17.9+side*.47),43.62,3.5),V(s*10.2,47.4,3.5)]);
   const link=t=>t<.2?[b,hand,.23*(1-t/.2)]:t>.79?[l,'Spine02',fade(t,.79,1)*.84]:[b,l,fade(t,.22,.61)];
   function sleeve(t,a,col,v,inset=0){
     const c=curve.getPoint(t),d=curve.getTangent(t),normal=V(d.y,-d.x,0).normalize();
     const r=8.45-.9*sin(Math.PI*t)+.7*bell(t-.72,.14)+.17*cos(a*6+t*3)-inset;
     const cap=1-fade(t,.74,1)*.92;
     c.addScaledVector(normal,sin(a)*r*cap);c.z+=r*cos(a)*(1.09-.78*fade(t,.78,1));
     c.y+=.15*cos(4*a)-1.47*fade(t,.61,.83);
     return point(c.x,c.y,c.z,col,link(t),(.95+.038*cos(6*a)-.17*bell(t-.41,.06))*(1-inset*.17),5,v);
   }
   bands(armBands,armColours,limb,sleeve);
   grid(limb,2,(u,v)=>sleeve(.033*v,u*tau,red,v,v*3.9),true,true);
 }
 // Curved placket sits on the actual breast surface.
 for(const s of sides){
   const edge=t=>{
     const y=40.1+13.4*t,a=s*(.058+.39*fade(t,.68,1));
     const [x,h,z]=cut(y,a);
     return V(x,h,z+.24);
   };
   sweep(edge,.62,0x672d21,['Spine02'],16,6,6);
   sweep(t=>edge(t).add(V(.36*s,0,.42)),.13,0xe7b460,['Spine02'],14,4);
 }
 sweep(t=>V(2.5*t-1.25,40.1,17.18),.54,0x632619,['Spine02'],6);
 // Recessed leather core with an alternating three-strand plait.
 const belt=['Spine01','Spine02',.19];
 rings([[0,19.5,3.4,17.4,13.8,belt],[0,20,3.4,18.8,14.6,belt],[0,24,3.4,18.8,14.6,belt],[0,24.5,3.4,17.5,13.6,belt]],0x522510,circle,6);
 for(let j=0;j<3;j++)sweep(t=>{
   const a=t*tau,b=a*(small?20:30)+j*tau/3;
   return V((18.94+.43*cos(b))*sin(a),22+1.29*sin(b),(14.9+.43*cos(b))*cos(a)+3.4);
 },.87,[0x774223,0x945127,0x613318][j],belt,small?80:156,small?4:6,6,V(0,1,0));
 const body=ix.length;
 // Neck and hands are retained with formal shop outfits.
 rings([[0,49,3.4,7.15,7.5,['Spine02']],[0,54,3.4,7.5,7.65,['NeckTwist02']],[0,60,3,8.4,8.2,head],[0,64,3,8,8,head]],tan,limb);
 for(const s of sides){
   const k=leg(s),w=k+'Hand',el=k+'Forearm',l=[w],x=s>0?38.56:-36.08,z=s>0?.5:1.4;
   rings([[x+3*s,10,z,3.3,3.55,l],[x+s,15,z,3.95,4.1,[w,el,.34]],[x-s,18,z,4.28,4.32,[w,el,.8]],[x-4*s,23,z,4.9,4.9,[el]]],tan);
   oval(43*s,10.3,1.45,4.75,6.55,3.05,tan,l,0,.59*s);
   for(let j=0;j<4;j++){
     oval(s*(43.3+j*1.73),4.55+1.22*j+abs(j-1)*.63,1,1.4,4.35-Math.max(0,j-1)*.46,1.6,tan,l,0,s*(.39+j*.085),small?6:9,6);
   }
   oval(39.51*s,8.38,3.64,2.14,3.95,1.98,tan,l,0,s*.08);
 }
 // Sculpt the cheeks and jaw in the same continuous surface. Facial features
 // follow that curvature, so the profile has no floating eyes or flat decals.
 const shade=0x4b2618,faceColor=0xeead72;
 function face(y){
   const q=clamp((y-74.2)/18.65,-.99999,.99999);
   const r=sqrt(1-q*q);
   return [20.1*r*(1+.068*bell(y-65,5.5)),17.1*r*(1+.081*bell(y-65,6)),3+.86*bell(y-64,6)];
 }
 function front(x,y){
   const [w,d,z]=face(y);
   return z+d*sqrt(Math.max(.001,1-(x/w)**2))-.45*bell(abs(x)-8,5)*bell(y-73,3.8)+.51*bell(abs(x)-10,4.5)*bell(y-67,3.4);
 }
 grid(small?42:70,small?26:44,(u,v)=>{
   const a=u*tau,y=74.2+18.65*sin((v-.5)*3.14),[w,d,z]=face(y),x=w*sin(a);
   const cheek=bell(abs(x)-10,5)*bell(y-67,3.7)*Math.max(0,cos(a));
   const f=cos(a)>0?front(x,y):z+d*cos(a);
   const k=(.86+.14*fade(y,56,64))*(1-.27*fade(y,77,86))*(1-.21*bell(abs(x)-8,4.5)*bell(y-75,2.6));
   const j=point(x,y,f,faceColor,head,k);colors[3*j+1]*=1-.22*cheek;colors[3*j+2]*=1-.09*cheek;
   return j;
 });
 for(const s of sides){
   oval(s*19.45,68.75,3.45,4.05,5.3,3.18,faceColor,head,0,-s*.32);
   oval(s*20.76,68.95,5.52,2.08,3.07,.88,0xc87d51,head,0,-s*.36);
   oval(s*19.38,67.5,6,1.55,1.9,.66,0xe4a370,head);
   // Almond-shaped whites, soft upper lash and concentric, curved iris.
   const eye=(a,r)=>{
     const x=s*(8.06+4.35*cos(a)*r),y=71.92+4.12*sin(a)*r+.19*cos(a)*r;
     return V(x,y,front(x,y)+.12+1.12*(1-r*r));
   };
   grid(small?20:32,5,(u,v)=>{
     const p=eye(tau*u,v);
     return point(p.x,p.y,p.z,0xfff2d8,head,1-.27*v*v-.16*Math.max(sin(tau*u),0)*v,1);
   },true,s>0);
   const iris=(w,h,d,col,type)=>{
     grid(small?18:28,5,(u,v)=>{
       const dx=w*v*cos(u*tau)-.46,dy=h*v*sin(u*tau)-.06,x=s*(8.06+dx),y=71.92+dy;
       const z=front(x,y)+.13+1.12*(1-(dx/4.35)**2-((dy-.045*dx)/4.12)**2)+d+.12*(1-v*v);
       return point(x,y,z,col,head,1-.42*sin(u*tau)*v,type);
     },true,s>0);
   };
   iris(3.22,3.82,.08,0x30180f,1);iris(2.96,3.42,.16,0x783e20,1);iris(2.11,2.77,.26,0x210f09,1);
   for(const [dx,dy,r]of [[-1,1.26,.76],[.83,-1.6,.29]]){
     const x=s*7.7+dx,y=71.7+dy;
     oval(x,y,front(x,y)+1.59,r,r,.28,0xfffcda,head,8,0,8,5);
   }
   sweep(t=>eye(-.27+3.70*t,1),t=>.08+.39*sin(Math.PI*t)**.64,0x391c12,head,small?14:24,6,3);
   sweep(t=>eye(Math.PI+.31+2.54*t,1),t=>.04+.15*sin(Math.PI*t),0xce8953,head,12,5);
   sweep(t=>{
     const x=s*(3.23+10.53*t),y=78.78+1.04*sin(t*Math.PI)-.62*t;
     return V(x,y,front(x,y)+.32);
   },t=>.055+1.3*(1-t*.47)*sin(t**.72*Math.PI)**.41,umber,head,small?14:22,7,3,V(0,0,1),.58);
 }
 oval(0,67.65,front(0,67.65)-.42,2.28,1.66,2.17,0xe49960,head,0,0,18,11);
 sweep(t=>{
   const x=10.5*t-5.25,y=62.99+1.05*(x/5.25)**2;
   return V(x,y,front(x,y)+.12);
 },t=>.08+.19*sin(Math.PI*t)**.46,0x8e432d,head,small?14:24,6);
 // Brown curls remain visible under optional shop headwear.
 oval(0,77.2,-2.8,20.1,18.9,18.45,0x331c14,head,3,0,circle,12);
 for(let j=0;j<3;j++){
   const count=[11,14,18][j];
   for(let i=0;i<count;i++){
     const a=j===2?tau*i/count:(1.44+.21*(1-j))+(Math.PI-1.44-.21*(1-j))*2*i/(count-1);
     const seed=i*5.45+2.3*j,f=cos(a);
     const gather=j===2?fade(f,-.62,.52)*.18+.82:1;
     const x=(j===0?17.7:18.65)*sin(a)*gather,y=[64.3+2.6*f,72.3+2.4*f,81.8+5.75*f][j]+1.46*sin(seed);
     const z=(j===0?16:18.25)*f*gather-1.36;
     oval(x,y,z,4.88+.83*cos(seed*2),5.7+.67*sin(seed*5),5.18,[0x412218,0x42251a,0x47271b,0x361d14][(i+j)%4],head,3,.48*sin(seed),small?8:13,small?6:10,
       (p,l,h,r,u,v)=>{
         const twist=12.56*u+2*h+seed,k=(.28*sin(twist)+.17*cos(twist*2.5))*(1-h*h);
         p[0]+=l*k+.37*h*h;p[2]+=r*k;
         return (.76+.14*r+.18*h)*(1+.065*cos(6*twist));
       });
   }
 }
 // A row of distinct swept forelocks, tucked just below the front fold.
 for(let i=0;i<7;i++){
   const a=(i-3)*.323;
   oval(17.6*sin(a),83.78+2.99*cos(a)+.75*sin(2.28*i),18.74*cos(a),4.12,4.82,3.08,
     [0x4b281b,0x3b1e12,0x482318][i%3],head,3,.41*sin(1.63*i),small?9:15,small?6:10,
     (p,x,y,z)=>{p[0]+=.76*y*y;return .9+.14*y+.07*sin(x*17.+y*3);});
 }
 const cap=ix.length;
 // Wound linen. Individual padded folds overlap on alternating diagonals.
 oval(0,89.55,-1.75,23,15.85,22.9,0xe2b881,head,2,0,circle,14);
 for(const [i,base] of [85.6,89.5,94.4,98.9,102.9].entries()){
   grid(small?9:15,small?40:68,(u,v)=>{
     const a=v*tau,b=u*tau,phase=sin(a+.35*i),f=cos(a);
     const y=base+(1-i*.222)*(6.25*f+3.56*phase*(i%2?-1:1)+.9*cos(2*a+i));
     const w=(23.4-.46*i)*sqrt(Math.max(.095,1-((y-87)/20)**2));
     const radius=w+((i===4?5.6:2.82)+.13*sin(3*a))*cos(b)-.32*bell(cos(b),.8)+.81*(1-fade(f,-.81,-.22))*(1-i*.2);
     const y1=y+(i===4?2.74:4.15)*sin(b)-(i===4?.064*(radius-11.):0);
     return point(sin(a)*radius,y1,-1.8+cos(a)*radius*.98,[0xdfb580,0xe8bf89,0xe1b67f,0xe8ba84,0xeac08d][i],head,.88+.105*sin(b)+.09*cos(b)+.035*sin(5*b+a),2,u);
   },true,true);
 }
 const g=new T.BufferGeometry();
 for(const [key,values,stride] of [['position',pos,3],['color',colors,3],['uv',uv,2],['skinWeight',weight,4]])g.setAttribute(key,new T.Float32BufferAttribute(values,stride));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));g.setIndex(ix);g.computeVertexNormals();
 const normals=g.attributes.normal,p=V(),q=V();
 for(let i=0;i<seams.length;i+=2){
   const a=seams[i],b=seams[i+1];
   p.fromBufferAttribute(normals,a).add(q.fromBufferAttribute(normals,b)).normalize();
   normals.setXYZ(a,p.x,p.y,p.z);normals.setXYZ(b,p.x,p.y,p.z);
 }
 g.applyMatrix4(transform.clone().invert());
 mesh.userData.yosefFrame=transform.clone();
 mesh.geometry=g;mesh.name='Yosef · Ketonet Passim';
 return (hat,formal,bare)=>{
   const start=formal?body:bare?feet:0;
   g.setDrawRange(start,(hat?cap:ix.length)-start);
 };
}

export function weaveYosef(piece,[hat,outer,inner]){
 if(!piece.tailored){
   const mat=piece.tailored=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide});
   mat.name='Yosef · weaver';
   const state=piece.state={frameToRig:{value:piece.mesh.userData.yosefFrame},woven:{value:fibers(piece.small)},motion:piece.motion,
      suit:{value:new T.Vector2()},over:{value:new T.Color()},under:{value:new T.Color()}};
   mat.customProgramCacheKey=()=>'yosef-passim-3371';
   mat.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,state);
     shader.vertexShader='varying vec3 cloth; varying vec2 region; uniform vec3 motion; uniform mat4 frameToRig;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       cloth=(position+vec3(0.0));
       cloth=((frameToRig*vec4(cloth,1.)).xyz+vec3(0.,58.,0.))/164.;
       region=uv;
       if(region.x==4.0){
          float edge=1.0-smoothstep(.12,.45,cloth.y);
          transformed.z+=164./frameToRig[2][2]*edge*(motion.x*.013*sin(cloth.x*19.+motion.y)+.0011*sin(motion.z*2.6));
       }`);
     shader.fragmentShader='varying vec3 cloth; varying vec2 region; uniform sampler2D woven; uniform vec2 suit; uniform vec3 over,under;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       float kind=floor(region.x+.5), band=region.y;
       vec2 fabricUV=vec2(cloth.x+.61*cloth.z,cloth.y+.38*cloth.z)*7.;
       vec4 loomSample=texture2D(woven,fabricUV);
       float grain=loomSample.a-.5;
       float yarn=.038*sin(480.*fabricUV.y/7.+4.*cloth.x)+.026*cos(fabricUV.x*84.);
       yarn*=1.-smoothstep(.016,.066,fwidth(fabricUV.y));
       if(kind==4.||kind==5.){
         if(suit.y>.5)diffuseColor.rgb=under*(.92-.09*cos(6.283*band));
         if(suit.x>.5&&kind==5.&&cloth.y<.48){
           float cuff = 1.-smoothstep(.466,.475,cloth.y);
           diffuseColor.rgb=mix(diffuseColor.rgb,over,cuff);
         }
         if(suit.x>.5&&kind==4.&&cloth.y>.295){
           float y=cloth.y,x=abs(cloth.x);
           float line=min(abs(y-.317),abs(x-.087+.012*sin(11.*y)));
           float w=clamp(fwidth(line),.0004,.006);
           float thread=.005+abs(fract((x+y)*37.)-.5)*.015;
           if(suit.x==2.)thread=.009+.005*sin(y*183.);
           if(suit.x==3.)thread=.008-.005*sin(y*137.);
           if(suit.x==4.)thread=.005+.01*fract(x*34.);
           float foil=1.-smoothstep(.001,.001+w,min(abs(line-.018),abs(line-thread)));
           diffuseColor.rgb=mix(over,suit.x==5.?vec3(1.3,.74,.21):vec3(1.1,1.18,1.3),foil);
           roughnessFactor=mix(.83,.41,foil);
         }
         diffuseColor.rgb*=1.+.47*grain+.18*(loomSample.b-.5)+yarn;
       }else if(kind==1.)roughnessFactor=.41;
       else if(kind==2.)diffuseColor.rgb*=1.+.48*grain+yarn;
       else if(kind==3.){roughnessFactor=.62;diffuseColor.rgb*=1.+.33*(loomSample.b-.5);}
       else if(kind==6.)diffuseColor.rgb*=1.+.27*(loomSample.b-.5);
       else if(kind==8.)totalEmissiveRadiance+=vec3(.56,.49,.37);
       else roughnessFactor=.66;
     `);
   };
 }
 const s=piece.state;
 s.suit.value.set(outer,inner);s.over.value.setHex(wares[1][outer].tint);s.under.value.setHex(wares[2][inner].tint);
 return piece.tailored;
}
