import * as Lake from "./kinneret.js?v=3.42.4";
// Typha spikes, strap leaves, jointed reed culms and branched panicles.
// A few indexed clump templates are reused along both shorelines.
import * as T from "./three.module.js";
import {seed,stoneNoise} from "./limestone.js?v=3.4.0";
import {ground} from "./geography.js?v=3.42.0";
import {spring,harodY,harodZ} from "./north.js?v=3.42.4";
import {banks} from "./jordan.js?v=3.42.0";
const {cos,sin,min,max,abs,hypot}=Math;
function clump(kind,lod,mobile){
 const far=lod>0;
 const rng=seed(1957+kind*349),pos=[],colors=[],uv=[],index=[],c=new T.Color();
 function put(x,y,z,tone,u,v){
   const k=pos.length/3;
   pos.push(x,y,z);colors.push(c.r*tone,c.g*tone,c.b*tone);uv.push(u,v);return k;
 }
 // Tapered folded blades with a lighter midrib and a drooping tip.
 function blade(x,y,z,a,length,reach,drop,width,color){
   const steps=far?2:mobile?4:6,cols=far?2:3;
   const turn=(rng()-.5)*1.54,twist=rng()-.5;
   c.setHex(color);
   for(let i=0;i<=steps;i++){
     const t=i/steps,angle=a+turn*t*.37,r=reach*t*(.26+.74*t);
     const w=width*(.73+.42*sin(t*3.8))*(1-.987*t**3);
     const u=angle+twist*t*2.1,ox=x+r*cos(angle),oz=z+r*sin(angle);
     for(let j=0;j<cols;j++){
       const b=j/(cols-1)*2-1,f=abs(b);
       const mid=(1-f)*w*.33;
       const id=put(ox-w*b*sin(u)+cos(u)*mid,y+t*length-drop*t**3+mid*.7,
         oz+w*b*cos(u)+sin(u)*mid,(.33+.76*t+.2*sin(t*3.14))*(1.09-.15*f+.084*b),b,t);
       if(i&&j)index.push(id-cols-1,id-cols,id-1,id-1,id-cols,id);
     }
   }
 }
 function stalk(x,z,h,ax,az,rings,n,tag){
   const start=pos.length/3;
   for(let i=0;i<rings.length;i++){
     const [y,w,color]=rings[i],k=y/h;
     c.setHex(color);
     for(let j=0;j<n;j++){
       const a=6.283185*j/n,u=start+i*n+j,v=start+i*n+(j+1)%n;
       put(x+ax*k*k+cos(a)*w,y,z+az*k*k+sin(a)*w,.85+.13*sin(3*a+i*.12),tag+.15*cos(a),y);
       if(i)index.push(u-n,u,v-n,v-n,u,v);
     }
   }
 }
 const palette=[0x829243,0x849443,0x617e3d,0x688331,0xa4a34e,0x496934,0x9b9842];
 const stems=kind===0?2:kind===1?3:2;
 // Distant silhouettes still have curved blades and visible seed heads.
 // Reserve folded cross sections and fine branching for the near pass.
 if(lod===2){
   for(let i=0;i<15;i++){
     const a=i*2.4,h=24+36*rng(),x=7*cos(a),z=7*sin(a);
     const dx=cos(a)*14,dz=sin(a)*14;
     c.setHex(palette[i%palette.length]);
     const v=put(x-2*sin(a),-3,z+2*cos(a),.4,-1,0);
     put(x+2*sin(a),-3,z-2*cos(a),.63,1,0);
     put(x+dx,h,z+dz,1.1,0,1);index.push(v,v+1,v+2);
   }
 }

 for(let j=0;j<stems;j++){
   const reed=kind===2||kind===1&&j>0;
   const x=12*(rng()-.5),z=12*(rng()-.5),h=44+15*rng()+(reed?12:0)+5*j;
   const ax=9*(rng()-.5),az=9*(rng()-.5),color=palette[Math.floor(rng()*palette.length)];
   if(lod===2){
     if(j>1)continue;
     for(let i=0;i<2;i++){
       const w=reed?2.7:1.28,u=i?w:0,v=i?0:w;
       c.setHex(0x7a843d);
       const a=put(x-u*.36,-3,z-v*.36,.72,3,0);
       put(x+u*.36,-3,z+v*.36,.91,3,0);
       put(x+ax,h,z+az,1,3,1);index.push(a,a+1,a+2);
       c.setHex(reed?0xc7ac79:0x694122);
       put(x+ax-u,h,z+az-v,.72,5,0);put(x+ax+u,h,z+az+v,.89,5,0);
       put(x+ax-u*.7,h+11,z+az-v*.7,1,5,1);put(x+ax+u*.7,h+11,z+az+v*.7,1,5,1);
       index.push(a+3,a+4,a+5,a+5,a+4,a+6);
     }
     continue;
   }
   const rings=[[-4,.48,0x574826],[h*.47,.39,0x879347],[h,.27,0xb0a358]];
   if(!reed){
     const w=.88+rng()*.37,len=8.9+3.6*rng(),brown=rng()>.45?0x713a1e:0x54321e;
     rings.push([h+.52,w*.86,0x482818],[h+1.13,w,brown],[h+len-1,w,brown],
       [h+len-.4,w*.78,0x83502b],[h+len,.23,0x925d33],[h+len+2.85,.074,0xb38952]);
   }
   stalk(x,z,h,ax,az,rings,far?3:mobile?5:8,reed?3:5);
   if(reed){
     const root=x+ax,tip=z+az;
     for(let i=0;i<(far?4:mobile?8:13);i++){
       const t=i/(far?4:mobile?8:13),a=2.39996*i;
       const yy=h+t*12,spread=(1-t)*4.6+1;
       const ox=root+ax*t*.44,oz=tip+az*t*.44;
       const size=(1-t*.62)*(6.7+rng()*4);
       c.setHex([0xb19669,0xb79570,0xd2b884,0x907354][i%4]);
       const mx=ox+spread*cos(a)*.79,mz=oz+spread*sin(a)*.79;
       const id=put(ox,yy-.92,oz,.65,7,0),r=far?.395:.11+rng()*.169;
       put(mx-r*sin(a),yy+size*.48,mz+r*cos(a),.91,7.2,.5);
       put(mx+r*sin(a),yy+size*.48,mz-r*cos(a),1.02,7.6,.5);
       put(ox+spread*cos(a)+ax*.23,yy+size,oz+spread*sin(a)+az*.23,1.28,7,1);
       index.push(id,id+1,id+2,id+2,id+1,id+3);
       // Fine lateral branchlets on either side of the drooping rachis.
       if(!far)for(let l=0;l<(mobile?4:8);l++){
         const r=.15+.67*rng(),b=a+l*2.4,dx=cos(b),dz=sin(b);
         const px=ox+spread*cos(a)*r*1.32,py=yy+size*r-.82,pz=oz+spread*sin(a)*r*1.32;
         const taper=(1-r)*1.7,sw=.082+.101*rng(),len=1.11+rng()*2.33;
         c.setHex(l%3?0xc3a872:0xe0cba4);
         const a0=put(px,py,pz,.63,7,0);
         put(px+dx*taper*.57+dz*sw,py+len*.44,pz+dz*taper*.57-dx*sw,1,7,.4);
         put(px+dx*taper*.57-dz*sw,py+len*.44,pz+dz*taper*.57+dx*sw,.96,7,.4);
         put(px+dx*taper,py+len,pz+dz*taper,1.26,7,1);
         index.push(a0,a0+1,a0+2,a0+2,a0+1,a0+3);
       }
     }
     stalk(x,z,h,ax,az,[[h-.5,.24,0x987a49],[h+15,.061,0xebc282]],4,3);
   }
   const count=far?4:mobile?6:8;
   for(let i=0;i<count;i++){
     const a=rng()*6.283,t=i/count,y=reed?t*.77*h:0;
     const k=y/h,dry=i===0||rng()<.076;
     const top=reed?12+12*rng():h*(.6+.54*rng());
     const reach=(reed?10:5)+rng()*(reed?16:21);
     blade(x+ax*k*k,y-1.6,z+az*k*k,a,top,reach,top*(dry?.73:reed?.46:.08+.21*rng()),
       .76+.59*rng(),dry?0xb39451:(i%2?color:palette[Math.floor(rng()*palette.length)]));
   }
 }
 const g=new T.BufferGeometry();
 for(const [name,a,n] of [['position',pos,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,n));
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();g.boundingSphere.radius+=6;return g;
}
function finish(clock){
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.74});
 material.onBeforeCompile=s=>{
   s.uniforms.marshTime=clock;
   const vary="varying vec3 localStalk; varying vec2 bladeUV;\n";
   s.vertexShader=vary+"uniform float marshTime;\n"+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    localStalk=position;bladeUV=uv;
    vec2 anchor=instanceMatrix[3].xz;
    float gust=sin(dot(anchor,vec2(.018,.032))+marshTime*1.48)+.32*sin(dot(anchor,vec2(.17,.094))+marshTime*3.27);
    float t=max(position.y*.016,0.);
    vec2 gustVector=vec2(1.52,.54)*t*t*gust;
    vec2 east=instanceMatrix[0].xz;
    transformed.xz+=vec2(dot(gustVector,east),dot(gustVector,instanceMatrix[2].xz))/max(.01,dot(east,east));`);
   s.fragmentShader=vary+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    float u=bladeUV.x;
    float detail=1.-smoothstep(120.,375.,length(vViewPosition));
    if(u<2.){
      float vein=sin(38.*u+2.*bladeUV.y)+.52*sin(87.*u);
      diffuseColor.rgb*=1.+detail*(.069*vein+.21*exp(-147.*u*u))+.21*smoothstep(.75,1.,abs(u));
      roughnessFactor=.58+.054*vein*detail;
      normal=normalize(normal+vec3(.042*vein*detail,0.,0.));
      diffuseColor.rgb+=vec3(.037,.046,.008)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    }else if(u>4.){
      vec3 a=fract(floor(localStalk*9.)*vec3(.1031,.1193,.1357));
      a+=dot(a,a.yzx+31.32);
      float velvet=fract((a.x+a.y)*a.z)-.5;
      diffuseColor.rgb*=1.+.49*velvet*detail;
      diffuseColor.rgb+=vec3(.075,.042,.018)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
      roughnessFactor=.91;
    }`);
 };
 return material;
}
// A single reed batch can extend behind the camera and along both banks.
// Keep the complete local bed on the CPU. Compact only when membership
// changes, retaining the original bounds so hidden stands can reappear.
function bankView(scene,templates){
 const ball=new T.Sphere(),frustum=new T.Frustum(),proj=new T.Matrix4();
 const lists=templates.map(m=>{
  const cap=m.instanceMatrix.count;
  const data=new Float32Array(cap*16),tint=new Float32Array(cap*3),order=new Int16Array(cap);
  m.geometry.computeBoundingSphere();
  const mid=m.geometry.boundingSphere;
  let n=0;
  function capture(){
   n=m.count;
   data.set(m.instanceMatrix.array.subarray(0,16*n));
   tint.set(m.instanceColor.array.subarray(0,3*n));
   for(let j=0;j<n;j++)order[j]=j;
   if(n)m.boundingSphere.radius+=9;
  }
  function clip(){
   let live=0,upload=false;
   for(let j=0;j<n;j++){
    const k=16*j;
    ball.center.set(data[k+12],data[k+13]+data[k+5]*mid.center.y,data[k+14]);
    // Pad for the non-centred geometry, wind, and the short shadows
    // of the nearest stand. Scale never exceeds 1.19 in either biome.
    ball.radius=1.19*(mid.radius+Math.abs(mid.center.x)+Math.abs(mid.center.z))+(m.castShadow?47:7);
    if(!frustum.intersectsSphere(ball))continue;
    if(order[live]!==j){
     order[live]=j;upload=true;
     for(let t=0;t<16;t++)m.instanceMatrix.array[live*16+t]=data[k+t];
     for(let t=0;t<3;t++)m.instanceColor.array[live*3+t]=tint[3*j+t];
    }
    live++;
   }
   m.visible=live>0;m.count=live;
   if(upload)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
  }
  return {capture,clip};
 });
 let active=false;
 const previous=scene.onBeforeRender;
 scene.onBeforeRender=function(renderer,world,camera,target){
  previous.call(this,renderer,world,camera,target);
  if(!active||world!==scene||!camera)return;
  frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const list of lists)list.clip();
 };
 return enabled=>{active=enabled;if(enabled)for(const list of lists)list.capture()};
}
// Stream only local patches. Reuse the same nine instance buffers and
// stable placement on either side of the old southern map boundary.
export function wetlands(scene,mobile){
 const time={value:0},templates=[],matrix=new T.Object3D(),tone=new T.Color();
 // Static, seeded shore rows only. LOD selection and wind remain live.
 const shoreRows=new Map();
 const ranges=mobile?[103,291,676]:[149,378,1000];
 let px=Infinity,pz=Infinity;
 function prepare(){
   const mat=finish(time);
   for(let i=0;i<9;i++){
     const inst=new T.InstancedMesh(clump(i%3,Math.floor(i/3),mobile),mat,i<3?105:315);
     inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
     inst.name="Reed bed "+i;inst.count=0;inst.visible=false;inst.castShadow=i<3&&!mobile;inst.receiveShadow=i<3||!mobile;
     inst.setColorAt(0,tone);scene.add(inst);templates.push(inst);
   }
 }
 prepare();
 const capture=bankView(scene,templates);
 (scene.userData.prewarm??=[]).push(templates[0]);
 return (x,z,dt)=>{
   time.value+=dt;
   if((x-px)**2+(z-pz)**2<35**2)return;
   px=x;pz=z;
   const radius=ranges[2],nearSpring=z> -30300&&z< -26500&&x>1850&&x<10500;
   const nearRiver=z< -31000||x>7500&&z<600+radius&&abs(banks(z).left-x)<radius*2+480;
   if(!nearSpring&&!nearRiver){capture(false);for(const m of templates){m.count=0;m.visible=false}return}
   for(const m of templates)m.count=0;
   function plant(u,v,kind,rand,size,water,point){
     const d=hypot(u-x,v-z);
     if(d>radius||Lake.onBridge(u,v,18))return;
     const m=templates[kind+(d<ranges[0]?0:d<ranges[1]?3:6)];
     const y=point?(point.y??=ground(u,v)):ground(u,v);
     if(y<water-12||y>water+14||m.count>=m.instanceMatrix.count)return;
     matrix.position.set(u,y-1.1,v);matrix.rotation.y=rand*6.283;
     matrix.scale.set(size,size*(.88+.24*rand),size);matrix.updateMatrix();
     tone.setRGB(.82+rand*.25,.84+rand*.19,.75+.32*rand);
     m.setColorAt(m.count,tone);m.setMatrixAt(m.count++,matrix.matrix);
   }
   if(nearRiver){
     const a=max(-3100,Math.floor((z-radius-37)/10)),b=min(52,Math.ceil((z+radius+37)/10));
     for(let j=a;j<=b;j++){
       const row=j*10,bank=banks(row);
       for(let side=0;side<2;side++){
         const rng=seed(928119+12971*j+side*3619),sign=side?1:-1;
         const cover=stoneNoise(row*.0048,side*12.3,7)+.32*sin(row*.036);
         if(cover<-.41||sin(row*.022+side*3)>.93)continue;
         for(let q=0;q<(cover>.18?3:2);q++){
           const v=row+10*rng(),b=banks(v),d=-12+rng()**1.45*(59+22*cover);
           const u=(side?b.right:b.left)+sign*d;
           const type=rng()<.26?1:d<13?0:2;
           const rand=rng(),scale=(.59+.47*rng())*(1-.36*q/3);
           if((q>0&&hypot(x-u,z-v)>ranges[1])||(q===2&&mobile))continue;
           plant(u,v,type,rand,scale,bank.level);
         }
       }
     }
   }
   if(z< -30500)for(let k=Math.floor((z-radius)/15);k*15<Math.min(z+radius,-31120);k++){
    let strip=shoreRows.get(k);
    if(!strip){
     strip=[];shoreRows.set(k,strip);
     const v=k*15,rows=Lake.edges(v);
     for(const side of [-1,1]){
      if(Math.sin(k*.178+side)<-.18)continue;
      const u=(v< -36250?Lake.upper(v)+side*124:side<0?rows.left:rows.right);
      if(Math.hypot(u-8560,v+35710)<95||Lake.beach(u,v)||Math.abs(v+33270)<212&&side<0||Math.abs(u-10670)<248&&v< -35850)continue;
      const rng=seed(5813*k+side);
      for(let j=0;j<2;j++)strip.push({base:u,u:u+side*(rng()*34-14),v:v+rng()*11,j,rand:rng(),size:.48+.42*rng()});
     }
    }
    for(const a of strip)if(abs(a.base-x)<=radius)plant(a.u,a.v,a.j,a.rand,a.size,Lake.surface,a);
   }
   if(nearSpring){
     const {x:sx,z:sz}=spring;
     for(let j=x-sx<radius+175?-88:Math.floor((x-sx-radius-20)/10);j<min(594,Math.ceil((x-sx+radius+20)/10));j++){
       const rng=seed(9899+2157*j);
       if(rng()<.15)continue;
       const a=j*.0714,r=88+rng()*27,u=j<0?1.46*r*cos(a):j*10+rng()*8;
       const v=j<0?r*sin(a):harodZ(sx+u)-sz+(rng()<.5?-1:1)*(48+23*rng());
       if(j<0&&(cos(a)<-.7||cos(a)>.78&&abs(v)<45))continue;
       plant(sx+u,sz+v,j<0&&j%3===0?0:Math.floor(rng()*3),rng(),.51+.42*rng(),harodY(sx+u,sz+v));
     }
   }
   for(const m of templates){
     m.visible=m.count>0;if(!m.visible)continue;
     m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
     m.computeBoundingSphere();
   }
   capture(true);
 };
}
