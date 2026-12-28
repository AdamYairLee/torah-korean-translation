// Flowering patches in dry pockets above the shingle. Coordinates are
// composed for the game, not a survey of present-day plant populations.
import * as T from './three.module.js';
import {seed} from './limestone.js?v=3.4.0';
import {distance,ports,piers,job,beach,surface,range} from './kinneret.js?v=3.42.0';
const {sin,cos,hypot,PI}=Math;
const sites=[
 [8915,-31680,72,119,.07],[8852,-32240,61,82,.45],
 [7774,-34150,57,124,-.71],[7847,-35090,74,111,.62],
 [9111,-36120,127,76,-.48],[11115,-35160,54,98,-.18],
 [10890,-33600,69,144,-.06]
];

// Draw four different branching racemes once. Alpha-tested cutouts use
// opaque depth writes; no overlapping transparent planes or flower objects.
function botanicalMap(low){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 canvas.width=canvas.height=low?512:768;
 c.scale(canvas.width/768,canvas.height/768);
 const rand=seed(3578);
 function oval(x,y,w,h,a,paint){
  c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fillStyle=paint;c.fill();
 }
 function stem(x,y,a,b,width,paint){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(.54*x+.46*a+2,(y+b)*.5,a,b);
  c.lineWidth=width;c.strokeStyle=paint;c.stroke();
 }
 function leaf(x,y,dir,size){
  c.save();c.translate(x,y);c.scale(dir*size,size);c.rotate(-.74+rand()*1.14);
  const shade=c.createLinearGradient(0,-15,4,13);
  shade.addColorStop(0,'#9fba48');shade.addColorStop(.46,'#709039');shade.addColorStop(1,'#304f1b');
  c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(18,-1,11,-17,27,-6);c.bezierCurveTo(24,-17,37,-16,40,-8);
  c.bezierCurveTo(50,-26,61,-12,76,-8);c.bezierCurveTo(61,9,52,17,39,4);
  c.bezierCurveTo(31,17,25,9,24,4);c.bezierCurveTo(14,12,16,2,0,0);
  c.fillStyle=shade;c.fill();
  stem(0,0,73,-8,1.4,'#b2bd63');
  for(let j=0;j<3;j++)stem(19+j*13,-2-j,25+j*14,-10,.78,'#a2ae63');
  c.restore();
 }
 function flower(x,y,r){
  c.save();c.translate(x,y);c.scale(1,.52+.5*rand());c.rotate(rand()*PI);
  for(let i=0;i<4;i++){
   c.rotate(PI/2+(rand()-.5)*.12);
   const p=c.createLinearGradient(0,0,0,-r);
   p.addColorStop(0,'#c68406');p.addColorStop(.54,rand()<.4?'#ffd314':'#ffe126');p.addColorStop(1,'#fff983');
   c.beginPath();c.moveTo(0,0);
   c.bezierCurveTo(-.21*r,-.19*r,-.81*r,-r,0,-r);
   c.bezierCurveTo(.77*r,-r,.23*r,-.25*r,0,0);
   c.fillStyle=p;c.fill();
  }
  oval(0,0,r*.21,r*.21,0,'#b7830f');oval(1,-1,r*.11,r*.12,0,'#ffed62');c.restore();
 }
 function crown(x,y,s){
  for(let j=0;j<9;j++){
   const a=rand()*PI*2,u=x+cos(a)*rand()*13*s,v=y+sin(a)*rand()*11*s;
   stem(x,y+28*s,u,v,1.9*s,'#91a338');oval(u,v,3.9*s,6*s,a,j%2?'#a6b536':'#d5ce41');
  }
  for(let j=0;j<10;j++){
   const a=j*2.4,r=s*(11+rand()*17),u=x+cos(a)*r,v=y+sin(a)*r*.64+s*11;
   stem(x,y+33*s,u,v,1.7*s,'#98a342');flower(u,v,(6.5+rand()*6.5)*s);
  }
 }
 for(let n=0;n<4;n++){
  c.save();c.translate((n%2)*384,(n>>1)*384);c.beginPath();c.rect(4,4,376,376);c.clip();
  for(const k of [-1,1,0]){
   const x=192+k*(20+rand()*23),u=x+rand()*44-22+k*28,y=42+Math.abs(k)*(52+rand()*58)+rand()*29;
   const s=k?.8:1;
   stem(x,380,u,y,5*s,'#526923');stem(x+1,380,u+1,y,1.68,'#c6ca61');
   for(let j=0;j<9;j++){
    const f=.04+.073*j;
    leaf(x+(u-x)*f,380+(y-380)*f,j%2?1:-1,s*(1.17-f)*(.78+.48*rand()));
   }
   for(const d of [-1,1]){
    const b=u+d*(27+rand()*22),h=y+33+rand()*44;
    stem((x+u)/2,(380+y)/2,b,h,2.8*s,'#829832');
    crown(b,h,s*.69);
   }
   crown(u,y,s);
  }
  c.restore();
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return map;
}

export function mustard(scene,ground,low){
 const time={value:0},reach=low?690:930,patches=[];
 const material=new T.MeshLambertMaterial({map:botanicalMap(low),alphaTest:.34,side:T.DoubleSide});
 material.customProgramCacheKey=()=>'lake-mustard-1';
 material.onBeforeCompile=shader=>{
  shader.uniforms.galileeWind=time;
  shader.vertexShader='uniform float galileeWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 foot=instanceMatrix[3].xyz;
   float gust=sin(galileeWind*1.57+dot(foot.xz,vec2(.058,.027)))+.39*sin(galileeWind*2.7+foot.z*.12);
   float h=position.y;
   transformed.x+=.053*gust*h*h;
   transformed.y*=1.-smoothstep(${(reach-206).toFixed(1)},${reach.toFixed(1)},distance(cameraPosition,foot));
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal*=faceDirection;
  `);
 };
 // One shared crossed pair per variant, gently tilted at the tops. The
 // sideways offset lets stems separate in profile and on downward views.
 const shapes=[];
 for(let i=0;i<4;i++){
  const p=[],uv=[],idx=[],norm=[];
  for(let face=0;face<2;face++){
   const v=(i+face)%4;
   for(const h of [0,.53,1])for(const side of [-1,1]){
    const w=side*.424,b=h*h*(face?-.22:.22);
    p.push(face?b:w,h,face?w:b);norm.push(.08*side,.98,.13);
    uv.push(((v%2)+(side+1)*.5)*.5,((v>>1)+h)*.5);
   }
   for(let j=6*face;j<6*face+4;j+=2)idx.push(j,j+1,j+2,j+2,j+1,j+3);
  }
  const g=new T.BufferGeometry();g.setIndex(idx);
  for(const [k,data,n] of [['position',p,3],['normal',norm,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(data,n));
  shapes.push(g);
 }
 for(const [i,[x,z,a,b,angle]] of sites.entries()){
  const rand=seed(78311+1669*i),o=new T.Object3D(),tint=new T.Color();
  const n=Math.ceil(a*b*(low?.022:.036));
  const mesh=new T.InstancedMesh(shapes[i%4],material,n);
  mesh.name='Galilee wild mustard '+i;
  let used=0;
  for(let j=0;j<n;j++){
   const t=rand()*2*PI,rad=Math.sqrt(rand())*(.94+.14*sin(3*t+i)+.12*cos(t*7));
   const u=cos(t)*a*rad,v=sin(t)*b*rad,px=x+u*cos(angle)-v*sin(angle),pz=z+u*sin(angle)+v*cos(angle);
   const [west,east]=range(pz,0);
   if(px<west+6||px>east-6||distance(px,pz)<49||beach(px,pz)||
      ports.some(q=>hypot((px-q.x)/q.rx,(pz-q.z)/q.rz)<1.32)||
      piers.some(q=>hypot(px-q.x,pz-q.z)<226)||hypot(px-job.x,pz-job.z)<161)continue;
   const y=ground(px,pz);
   if(y<surface+4||y>surface+65||Math.abs(ground(px+7,pz)-y)+Math.abs(ground(px,pz+7)-y)>3.4)continue;
   const thick=.5+.24*sin(px*.088+pz*.047)+.26*cos(pz*.117);
   if(thick<.21&&rand()>.16)continue;
   const size=14+rand()*12+thick*6;
   o.position.set(px,y-1.6,pz);o.rotation.y=rand()*PI*2;o.scale.set(size*(low?1.16:1),size,size);o.updateMatrix();
   mesh.setMatrixAt(used,o.matrix);
   mesh.setColorAt(used++,tint.setRGB(.85+.15*rand(),.76+.24*rand(),.6+.31*rand()));
  }
  mesh.count=used;mesh.receiveShadow=true;mesh.visible=false;
  mesh.computeBoundingSphere();mesh.boundingSphere.radius+=5;
  scene.add(mesh);patches.push(mesh);
 }
 let active=false;
 return (p,dt)=>{
  if(p.z> -29600&&!active)return;
  time.value+=dt;active=p.z< -29600;
  for(const mesh of patches){
   const {center,radius}=mesh.boundingSphere;
   mesh.visible=active&&center.distanceToSquared(p)<(reach+radius+275)**2;
  }
 };
}
