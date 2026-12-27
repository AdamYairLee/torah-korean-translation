// Ein Gedi, Nahal David. The hiding cave is an interpretation of 1 Samuel 24.
// Shared west-bank height field, no separate interior or teleport.
import * as T from './three.module.js';
import {seed,limestone,surface,tint,outcrops,stoneNoise as noise} from './limestone.js?v=3.4.0';
import {currents} from './hydrology.js?v=3.33.0';
import * as W from './westBank.js?v=3.40.0';
const {lip,centre,radius,height,bed,channel,waterY,courseRadius,smooth,mix}=W;
const {sin,cos,abs,pow,min,max,PI,hypot}=Math;
function add(parent,g,m,cast=false){
 const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;mesh.castShadow=cast;parent.add(mesh);return mesh;
}
function quad(idx,a,b,c,d){idx.push(a,b,c,b,d,c)}
function gallery(parent,ground,stone,mobile){
 const p=[],idx=[],colors=[],wet=[],unit=95/3;
 function point(x,y,z,light,w){
   const [r,g,b,m]=tint(x,y,z,light,.67,w);
   colors.push(r,g,b);wet.push(m);
   p.push(x,y,z);return p.length/3-1;
 }
 // All profiles share the real end vertices of the eight missing terrain cells.
 const sides=mobile?16:32,count=mobile?45:72;
 let last,first;
 for(let j=0;j<=count;j++){
   const t=lip.length*j/count,z=lip.z+t,y=bed(t),r=radius(t),row=[];
   const light=.151+.61*Math.exp(-t/93)+.082*sin(t*.026);
   for(let k=0;k<=sides;k++){
     const a=PI*(k/sides-.5),u=sin(a),v=cos(a),x=centre(t)+r*u;
     const layer=noise(x*.029,t*.023,v*6),grain=noise(x*.08,t*.089,v*14);
     const h=height(t)*pow(v,.74)+(layer*16+grain*6)*v;
     row.push(point(x+u*(layer*5+grain*2)*v,y+h,z,light*(.64+.45*v+.25*layer),.14+.56*(1-v)));
   }
   for(let k=1;k<8;k++){
     const u=1-k/4,x=centre(t)+r*u;
     row.push(point(x,y+sin(PI*j/count)*(1.5*noise(x*.1,t*.061,8)+pow(u,4)*7),z,light*(1.9-abs(u))*(.47+.53*smooth(0,60,t)),.48));
   }
   if(last)for(let k=0;k<row.length;k++){
     const n=(k+1)%row.length;quad(idx,last[k],last[n],row[k],row[n]);
   }
   if(!j)first=row;last=row;
 }
 const end=point(centre(lip.length),bed(lip.length)+66,lip.z+lip.length+10,.06,.42);
 last.forEach((v,k)=>idx.push(v,last[(k+1)%last.length],end));
 // Recessed, eroded reveal. Interpolate the same straight edges as the terrain.
 last=first;
 for(let j=1;j<=6;j++){
   const f=j/6,row=[];
   for(let k=0;k<=sides;k++){
     const u=2*k/sides-1,i=first[k]*3;
     const x=lip.x+4*unit*u,z=lip.z+unit;
     const erosion=sin(PI*f)*(6+10*noise(x*.05,j,18));
     row.push(point(mix(p[i],x,f)+erosion*u,mix(p[i+1],ground(x,z),f),mix(lip.z,z,f)-erosion,.49+.49*f,.08));
     if(k)quad(idx,last[k-1],row[k-1],last[k],row[k]);
   }
   for(const k of [0,sides]){
     const base=point(lip.x+(k?4:-4)*unit,lip.y,lip.z,.62,.22);
     idx.push(base,last[k],row[k]);
   }
   last=row;
 }
 const shell=add(parent,surface(p,idx,colors,wet),stone,true);
 shell.name='Upper cave • accessible gallery';
 const chips=outcrops(seed(71)),rand=seed(4807);
 for(let j=0;j<(mobile?48:96);j++){
   const t=rand()*lip.length,u=rand()<.5?1:-1,r=1+rand()**2*10;
   chips.rock(centre(t)+u*(radius(t)-rand()*16),bed(t)+.21*r,lip.z+t,r,r*.76,r*1.4,.11+.37*Math.exp(-t/134),6,4,.65,bed(t)+4);
 }
 add(parent,chips.geometry(),stone);
}
function water(parent,air,clock,mobile){
 const geometry=new T.BufferGeometry(),p=[],uv=[],idx=[],kind=[];
 function strip(n,m,mode,at){
   for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){
     const u=k/m,v=j/n,id=p.length/3;
     p.push(...at(u*2-1,v));uv.push(u,v);kind.push(mode);
     if(j&&k)quad(idx,id-m-2,id-1,id-m-1,id);
   }
 }
 strip(mobile?46:88,12,0,(u,v)=>{
   const x=5740+v*408;
   return [x,waterY(x)+.35,channel(x)+u*1.38*courseRadius(x)];
 });
 strip(8,6,0,(u,v)=>[5595+v*119,-1456-4*v,9975+u*(18+6*sin(v*6))]);
 // Narrow lip, fragmented sheets and parabolic free fall.
 for(let n=0;n<3;n++)strip(23,mobile?6:12,1,(u,v)=>{
   const range=[21,7,9][n],offset=[0,-23,24][n];
   return [5706+[80,68,73][n]*v+3*cos(u*6+v*6)+2*sin(13*u),-1458-223*v*v-6*v,
     9975+offset*(1+.31*v)+range*u*(1+.59*v)+3*sin(v*7+n)];
 });
 geometry.setIndex(idx);
 for(const [key,values,size] of [['position',p,3],['uv',uv,2],['fall',kind,1]])geometry.setAttribute(key,new T.Float32BufferAttribute(values,size));
 const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
   uniforms:{air:{value:air},clock,slopes:{value:currents(mobile)}},
   vertexShader:`attribute float fall;varying vec3 wp;varying vec3 st;
     void main(){wp=position;st=vec3(uv,fall);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
   fragmentShader:`uniform sampler2D slopes;uniform float clock;uniform vec4 air;varying vec3 wp;varying vec3 st;
     void main(){
       float t=clock,edge=abs(st.x*2.-1.);
       vec2 q=wp.xz*.008;
       vec2 waves=texture2D(slopes,q-vec2(.066,.009)*t).rg+texture2D(slopes,q.yx*1.94+vec2(.07,-.093)*t).gr-1.;
       float foam,alpha;vec3 col;
       if(st.z>.5){
         vec2 v=vec2(wp.z*.009,st.y*.29-t*.37);
         float threads=texture2D(slopes,v).r+texture2D(slopes,v*vec2(2.5,1.55)).g-.91;
         foam=clamp(.51+threads*.57+st.y*.28,.08,1.);
         alpha=(.53+threads*.46+.18*st.y)*(1.-smoothstep(.6,1.05,edge+.24*threads));
         col=mix(vec3(.09,.26,.26),vec3(1.28,1.46,1.47),foam);
       }else{
         vec2 d=wp.xz-vec2(5784.,9975.);float dist=length(d);
         float ring=sin(dist*.63-t*6.+waves.x*1.9)*exp(-dist*.026);
         vec3 dir=normalize(cameraPosition-wp);
         vec3 n=normalize(vec3(waves.x*.27+ring,.97,waves.y*.27+ring));
         float fres=pow(1.-clamp(dot(dir,n),0.,1.),3.);
         float glint=pow(max(0.,dot(reflect(-dir,n),normalize(vec3(-.66,.6,-.2)))),44.);
         foam=clamp((1.-smoothstep(4.,47.,length(d*vec2(1.,.53))))*(.72+waves.y*.84+ring*.29),0.,1.);
         col=mix(vec3(.019,.195,.175),vec3(.17,.49,.36),edge+.23*waves.x);
         col=mix(col,vec3(.56,.79,.91),.69*fres)+glint*.64;
         col=mix(col,vec3(.99,1.21,1.19),foam);
         alpha=(.89+.11*foam)*(1.-smoothstep(.71,1.,edge));
       }
       gl_FragColor=vec4(col*mix(vec3(.064,.103,.16),vec3(1.),air.x),clamp(alpha,0.,.98));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`});
 mat.forceSinglePass=true;add(parent,geometry,mat).renderOrder=1;
 const spray=new T.BufferGeometry(),rng=seed(101),points=[];
 for(let i=0;i<(mobile?90:260);i++)points.push(rng(),rng(),rng());
 spray.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const plume=new T.Points(spray,new T.ShaderMaterial({uniforms:{clock,air:{value:air}},transparent:true,depthWrite:false,
 vertexShader:`uniform float clock;varying float fade;
 void main(){float age=fract(position.y+clock*(.44+.6*position.z)),theta=6.283*position.x;
  vec3 p=vec3(cos(theta)*36.*age,age*(1.-age)*(26.+104.*position.z),sin(theta)*(25.+age*43.));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(2300.*(1.2-position.z)/gl_Position.w,1.,48.);fade=1.-age;}`,
 fragmentShader:`uniform vec4 air;varying float fade;void main(){
  float d=length(gl_PointCoord-.5);if(d>.5)discard;
  gl_FragColor=vec4(vec3(.79,.94,1.)*(.21+.79*air.x),.6*fade*(1.-smoothstep(.0,.5,d)));
  #include <colorspace_fragment>
 }`}));
 spray.boundingSphere=new T.Sphere(new T.Vector3(),85);plume.position.set(5784,-1667,9975);plume.renderOrder=2;parent.add(plume);
}
// Relief skin on the impassable faces only. Sample the same triangle split
// as the walkable grid. Sink the perimeter under the host rock at transitions.
function terraces(parent,ground,stone,mobile,mesa){
 const p=[],idx=[],colors=[],wet=[],ids=new Map();
 const unit=95/3,n=mobile?3:5;
 const range=mesa?[160,184,449,479]:[169,194,307,326];
 const [l,r,a,b]=range;
 function put(i,j){
   const key=i*8192+j;
   if(ids.has(key))return ids.get(key);
   const k=p.length/3;ids.set(key,k);
   const x=unit*i/n,z=unit*j/n,y=ground(x,z);
   const dx=ground(x-11,z)-ground(x+11,z),dz=ground(x,z-11)-ground(x,z+11),d=hypot(dx,dz);
   const flank=smooth(24,59,d);
   const grain=noise(x*.026,y*.012,z*.032),f=noise(x*.039,.8,z*.041);
   const weather=sin(y*.13+grain*1.5+x*.008+z*.021);
   const seam=smooth(.33,.98,weather),face=pow(abs(f),.61);
   const blend=flank*smooth(0,n*2,min(i-l*n,r*n-i,j-a*n,b*n-j));
   const offset=blend*(5+5*grain+7*face-3*seam);
   const h=y-2.7+blend*(4+grain*2);
   p.push(x+offset*dx/max(1,d),h,z+offset*dz/max(1,d));
   const damp=mesa?0:1-smooth(20,76,abs(z-9975)+.47*abs(x-5731));
   const [red,green,blue,m]=tint(x,y,z,1-.42*seam+.15*f+.08*sin(y*.061+grain),.62+.19*face,damp);
   colors.push(red,green*(mesa?.88:.97),blue*(mesa?.75:.94));wet.push(m);
   return k;
 }
 for(let i=l;i<r;i++)for(let j=a;j<b;j++){
   const x=i*unit,z=j*unit;
   if(!mesa&&j===321&&i>=173&&i<181)continue;
   const h=[ground(x,z),ground(x+unit,z),ground(x,z+unit),ground(x+unit,z+unit)];
   if(max(...h)-min(...h)<20)continue;
   for(let u=i*n;u<(i+1)*n;u++)for(let v=j*n;v<(j+1)*n;v++)
     quad(idx,put(u,v),put(u,v+1),put(u+1,v),put(u+1,v+1));
 }
 add(parent,surface(p,idx,colors,wet),stone,true);
}
function bluffs(parent,ground,stone,mobile,mesa){
 terraces(parent,ground,stone,mobile,mesa);
 if(mesa)return;
 const rng=seed(910),b=outcrops(rng);
 if(!mesa){
   for(let k=0;k<64;k++){
     const z=9975+(rng()-.5)*227,f=rng(),x=5696+f*51;
     b.rock(x,ground(x,z)-12,z,13,12+9*rng(),17+rng()*15,.3+.45*rng(),9,5,.61,-1620);
   }
   // Weathered buttresses wrap around the seam of the opening.
   for(const side of [-1,1])for(let j=0;j<12;j++){
     const x=lip.x+side*(126+10*sin(j*1.52)),y=lip.y+11+j*20;
     b.rock(x,y,lip.z+1+j*2,21+12*rng(),19+17*rng(),18+9*rng(),.44+.29*rng(),10,6,.59,-1700);
   }
   for(let k=0;k<56;k++){
     const x=5485+240*rng(),z=10190+6*rng(),y=ground(x,10196.667)-21-rng()*38;
     b.rock(x,y,z,12+rng()*22,17+rng()*16,20+rng()*8,.45+.36*rng(),8,5,.59,-1700);
   }
   for(let k=0;k<(mobile?55:98);k++){
     const x=5762+rng()*368,z=channel(x)+(rng()<.5?-1:1)*(courseRadius(x)+rng()*31-12);
     const r=2+rng()*7;
     b.rock(x,ground(x,z)-r*.25,z,r,.77*r,r*1.5,.43+rng()*.4,7,4,.68,waterY(x));
   }
 }
 add(parent,b.geometry(),stone,true);
}
const palms=[[5826,9873,103],[5903,10056,97],[5950,9913,84],[6018,10054,111],[6071,9909,108],[6109,9987,75],[5745,9859,74]];
function thicket(parent,ground,mobile){
 const rand=seed(1919),p=[],c=[],idx=[],color=new T.Color();
 function shoot(x,y,z,a,length,h,width,bend,tone,n){
   color.setHex(tone).multiplyScalar(.56+.6*rand());
   for(let j=0;j<=n;j++){
     const t=j/n,u=length*t,v=t*(h-bend*t),r=width*(.07+sin(.47+2.6*t))*(1-.8*t*t);
     const k=p.length/3;
     for(let b of [-1,1]){
       p.push(x+u*cos(a)-b*r*sin(a),y+v+r*b*.27,z+u*sin(a)+b*r*cos(a));
       const ao=.44+.64*t;c.push(color.r*ao,color.g*ao,color.b*ao);
     }
     if(j)quad(idx,k-2,k-1,k,k+1);
   }
 }
 for(let i=0;i<(mobile?184:320);i++){
   const x=5710+432*rand(),z=channel(x)+(rand()<.5?-1:1)*(courseRadius(x)+rand()*49-6);
   const y=ground(x,z);if(y<waterY(x)-5||z>10076||x>5900&&x<6000&&z<9945&&z>9875)continue;
   const l=5+rand()*19;
   for(let j=0;j<8;j++)shoot(x,y-1,z,rand()*6.28,rand()*l,l*(.85+rand()),l*.082,l*.77,j%3?0x70923a:0xabb04c,3);
 }
 for(let i=0;i<(mobile?72:124);i++){
   const z=9975+(rand()<.5?-1:1)*(28+rand()*85),x=5700+rand()*46;
   const y=ground(x,z),l=8+rand()*19;
   for(let j=0;j<5;j++)shoot(x+8,y,z,rand()*PI-1.57,l*.6,l*.78,l*.145,l*1.56,j%3?0x546d28:0x818e3b,4);
 }
 for(const [x,z,h] of palms){
   const y=ground(x,z)-9;
   for(let j=0;j<9;j++){
     const a=j*2*PI/9;
     shoot(x+4*cos(a),y,z,a+PI*.5,0,h+11,2.6,4,0x725737,4);
   }
   for(let k=0;k<16;k++){
     const a=k*2.4,L=h*(.37+.33*rand()),H=L*(1.05+rand()),D=L*(.39+k*.102);
     const tone=k>13?0xa88942:k%3?0x597b36:0x869341;
     shoot(x,y+h,z,a,L,H,2,D,tone,7);
     const n=mobile?6:10;
     for(let j=1;j<n;j++)for(const s of [-1,1]){
       const t=j/n,l=L*(.045+.23*sin(PI*t));
       shoot(x+L*t*cos(a),y+h+t*(H-D*t),z+L*t*sin(a),a+s*1.02,l,.31*l,.11*l,.78*l,tone,2);
     }
   }
 }
 const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
 add(parent,g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}),!mobile);
}
// Construct the expensive, static relief on a short-lived worker. Transfer
// only typed arrays. The main thread keeps its shared PBR materials.
export function buildRelief(root,ground,mobile,mesa,stone){
 if(!mesa)gallery(root,ground,stone,mobile);
 bluffs(root,ground,stone,mobile,mesa);
 if(!mesa)thicket(root,ground,mobile);
}
export function buildWadi(scene,ground,mobile,collide,air){
 const oasis=new T.Group(),mesa=new T.Group(),portal=new T.Group(),clock={value:0};
 oasis.name='Nahal David';mesa.name='Masada • escarpment';
 scene.add(oasis,mesa,portal);oasis.visible=mesa.visible=portal.visible=false;
 let stone;
 for(const [x,z,h] of palms){
   const y=ground(x,z);
   collide(x,z,9,9,0,'palm',y-12,y+h);
 }
 function material(){
   if(!stone){stone=limestone(mobile);stone.side=T.DoubleSide}
   return stone;
 }
 function stream(root){
   if(root.userData.pending||root.userData.built)return;
   root.userData.pending=true;
   const south=root===mesa;
   let worker,timer;
   function finish(data){
     if(root.userData.built)return;
     clearTimeout(timer);worker?.terminate();
     if(!data)buildRelief(root,ground,mobile,south,material());
     else for(const {attrs,index,cast,leaf,name} of data){
       const g=new T.BufferGeometry();
       for(const [key,array,size,norm] of attrs)g.setAttribute(key,new T.BufferAttribute(array,size,norm));
       g.setIndex(new T.BufferAttribute(index,1));
       const m=leaf?new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}):material();
       add(root,g,m,cast).name=name;
     }
     if(!south){
       // Keep the closure of the cut terrain visible throughout the fine
       // tile's draw range, independently of small foliage and spray.
       portal.add(root.children[0]);
       water(root,air,clock,mobile);
     }
     root.userData.built=true;root.userData.pending=false;
   }
   try{
     worker=new Worker(new URL('./oasisWorker.js?v=3.40.0',import.meta.url),{type:'module'});
     worker.onmessage=e=>finish(e.data);
     worker.onerror=()=>finish(null);
     timer=setTimeout(()=>finish(null),9000);
     worker.postMessage({mobile,south});
   }catch{finish(null)}
 }
 function update(p,dt){
   const d=(p.x-5750)**2+(p.z-10120)**2,s=(p.x-5434)**2+(p.z-14698)**2;
   if(d<3940**2)stream(oasis);
   portal.visible=d<3760**2;
   if(s<2170**2)stream(mesa);
   oasis.visible=d<(mobile?1500:1890)**2;
   mesa.visible=s<(mobile?1390:1860)**2;
   if(oasis.visible)clock.value+=min(dt,.1);
 }
 function camera(pos,eye,target,dir,follow){
   const t=pos.z-lip.z;
   if(t>=0&&!W.inside(pos.x,pos.z))return;
   const factor=smooth(-170,-30,t),pitch=follow?-.14:dir.y;
   const k=Math.sqrt(1-pitch*pitch)/max(.001,hypot(dir.x,dir.z)),dx=dir.x*k,dz=dir.z*k;
   let n=0;
   for(let l=4;l<=98;l+=4){
     const x=pos.x-dx*l,z=pos.z-dz*l,y=pos.y+22-pitch*l;
     if(z>=lip.z?W.blocked(x,pos.y,z,16)||y>W.ceiling(x,z)-13||y<bed(z-lip.z)+12:ground(x,z)>y-11)break;
     n=l;
   }
   eye.x=mix(eye.x,pos.x-dx*n,factor);eye.z=mix(eye.z,pos.z-dz*n,factor);
   eye.y=mix(eye.y,pos.y+22-pitch*n,factor);
   target.x=mix(target.x,pos.x+dx*92,factor);target.z=mix(target.z,pos.z+dz*92,factor);
   target.y=mix(target.y,pos.y+22+pitch*92,factor);
 }
 return {update,camera,oasis,mesa};
}
