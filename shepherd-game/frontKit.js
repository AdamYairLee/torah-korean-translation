import {submit} from './battleStreams.js?v=3.47.3';
import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
const {PI,sin,cos}=Math;
// Cached pixels are shared. GPU texture ownership remains per encounter.
const pixels=new Map();
export function preloadKit(team){
 return Promise.all(['metal',team,'crumb'].map(k=>{
  if(!pixels.has(k)){
   const image=new Image();image.src=new URL('./assets/ui/front-'+k+'.webp',import.meta.url).href;
   const job=image.decode().catch(()=>pixels.delete(k));
   pixels.set(k,{image,job})
  }
  return pixels.get(k).job
 }))
}
function surface(k){
 const image=pixels.get(k)?.image;
 if(!image?.naturalWidth)return null;
 const t=new T.Texture(image);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t
}
export function kit(scene,team,lite,capacity=24){
const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
function deco(k){
 const baked=surface(k||'metal');if(baked)return baked;
 let c=document.createElement('canvas');c.width=c.height=512;let a=c.getContext('2d');a.translate(256,256);
 let rnd=Math.random,base=({ash:'#8a251d',bab:'#193b6c',pel:'#0b695e'})[k];a.fillStyle=base||'#ede4d4';a.fillRect(-256,-256,512,512);
 if(k){let line=(r,width,col)=>{a.beginPath();a.arc(0,0,r,0,PI*2);a.strokeStyle=col;a.lineWidth=width;a.stroke()};
 for(let j of [59,72,166,179,212,237]){line(j,9,'#523121');line(j,5,'#eaba6e')}
 for(let j=0;j<48;j++){a.rotate(PI/24);a.beginPath();a.moveTo(-8,193);a.lineTo(0,185);a.lineTo(8,193);a.lineTo(0,202);a.closePath();a.fillStyle='#e0b36b';a.fill()}
 let count=k==='ash'?12:k==='bab'?8:6;
 for(let j=0;j<count;j++){a.rotate(2*PI/count);let d=k==='ash'?'M0 75 Q-34 101 0 162 Q34 101 0 75 M0 86 L0 137':k==='bab'?'M0 72 C-7 120 -72 101 -36 146 Q-41 122 -17 129 Q-13 151 0 162 Q13 151 17 129 Q41 122 36 146 C72 101 7 120 0 72 M0 97 L0 144':'M-31 78 Q56 68 37 136 Q26 169 -12 151 Q-31 127 -5 115 Q18 111 15 131 Q4 139 0 126 Q-6 145 17 137 Q42 98 -31 94Z';
 let path=new Path2D(d);a.lineWidth=5;a.strokeStyle='#552e1e';a.stroke(path);a.fillStyle='#f2c777';a.fill(path)}}
 let u=a.getImageData(0,0,512,512);for(let j=0;j<u.data.length;j+=4){let x=j%2048/4,y=Math.floor(j/2048),d=(rnd()-.51)*58-12+8*sin(x*.09+y*.02)+10*cos(.23*y+x*.31)+9*sin(y*.103-x*.063);for(let f=0;f<3;f++)u.data[j+f]+=d}
 a.putImageData(u,0,0);for(let j=0;j<1350;j++){let x=512*rnd()-256,y=512*rnd()-256;a.strokeStyle=j%3?'#39201955':'#fff2d950';a.lineWidth=.9*rnd()+.3;a.beginPath();a.moveTo(x,y);a.lineTo(x+10*rnd(),y-26*rnd());a.stroke()}
 let tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;return tex
}
const tex=deco();Object.assign(mat,{map:tex,bumpMap:tex,bumpScale:.22,roughnessMap:tex,roughness:.81,metalness:.32});
let em={};
function emboss(s,ts){
 if(!em[s]){let R=s==='pel'?12.8:14.3;let x=deco(s),geo=new T.RingGeometry(.01,R-.52,20,3),p=geo.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,3.6-1.63*(p.getX(j)**2+p.getY(j)**2)/(R*R));geo.computeVertexNormals();em[s]=[geo,new T.MeshStandardMaterial({map:x,bumpMap:x,bumpScale:.25,roughness:.61,metalness:.32,side:2})]}
 return batch(...em[s])}

let pieces=[];
const add=(geom,c,x=0,y=0,z=0,ax=0,ay=0,az=0)=>{
 let g=geom.index?geom.toNonIndexed():geom;g.deleteAttribute('uv');g.rotateX(ax);g.rotateY(ay);g.rotateZ(az);g.translate(x,y,z);let pos=g.attributes.position,uv=[];for(let j=0;j<pos.count;j++){uv.push((pos.getX(j)+pos.getZ(j)*.44)/15,(pos.getY(j)+pos.getZ(j)*.28)/15)} g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const color=new T.Color(c),l=g.attributes.position.count,u=new Float32Array(l*3);
 for(let j=0;j<l;j++){let f=.94+.12*Math.random();u.set([color.r*f,color.g*f,color.b*f],j*3)}
 g.setAttribute('color',new T.BufferAttribute(u,3));pieces.push(g)
};
const oval=(c,x,y,z,a,b,d,ax=0,ay=0,az=0)=>add(new T.SphereGeometry(1,lite?5:7,lite?3:5).scale(a,b,d),c,x,y,z,ax,ay,az);
const box=(c,x,y,z,a,b,d,ax=0,ay=0,az=0)=>add(new T.BoxGeometry(a,b,d),c,x,y,z,ax,ay,az);
const ring=(c,x,y,z,a,b,h=0)=>add(new T.TorusGeometry(a,b,3,14),c,x,y,z,h?PI/2:0);
const profile=(c,x,y,z,coords,d=1)=>add(new T.LatheGeometry(coords.map(v=>new T.Vector2(...v)),11).scale(1,1,d),c,x,y,z);
const rod=(c,x,y,z,b,a,h,ax=0,ay=0,az=0)=>add(new T.CylinderGeometry(b,a,h,6),c,x,y,z,ax,ay,az);
const brass=0xd4a55c,dark=0x37211b,iron=0x48515b,brown=0x7e4c2b,ivory=0xffebbd;
const colors={ash:0x952a23,bab:0x263e7a,pel:0x116263,blue:0x203e66};
function shape(k,s,boss=false){
 const a=s==='ash',p=s==='pel',b=s==='bab',c=colors[s],metal=a?iron:b?0xab723e:0xb68651,trim=boss?0xffdc76:brass;
 if(k==='distantHead'){
  profile(metal,-.4,0,1,[[7,58.4],[7.35,61],[5.4,65],[0,a?73:66]],1.055);
  profile(c,-.4,0,1,[[7.41,59],[7.58,61]],1.05);
  if(p)profile(ivory,-.4,0,1,[[7,62],[9,70]],1.04)
 }
 if(k==='distantMail')profile(metal,0,0,0,[[9.2,31],[10.4,43],[4.6,46]],.695);
 if(k==='distantShield'){
  const R=p?12.8:14.3;
  add(new T.LatheGeometry([[0,-.5],[R,.23],[R,1.6],[.001,2]].map(v=>new T.Vector2(...v)),12).rotateX(PI/2),dark);
  add(new T.CylinderGeometry(3,4,3,8).rotateX(PI/2),trim,0,0,3)
 }
 if(k==='head'){
 profile(metal,-.4,0,1,a?[[7,58.4],[7.35,60],[6.7,63],[5.4,66],[2.6,69],[.6,72],[0,73]]:b?[[7.3,58.5],[7.4,62],[6.3,64],[4,65.4],[0,66]]:[[7,58.5],[7.3,62],[6,64.4],[0,65.6]],1.055);
 for(let j=0;j<2;j++)ring(trim,-.4,58.8+j*2.35,1,7.25,.36,1);
 profile(c,-.4,0,1,[[7.41,59],[7.58,61]],1.05);
 for(let j=-3;j<=3;j++)oval(trim,-.4+7.6*sin(j*.43),60,1+8*cos(j*.43),.32,.37,.32);
 for(const v of [-1,1]){oval(metal,6.1*v-.3,55.4,2,1.45,5.3,2.86,0,0,-v*.106);oval(trim,6.1*v-.3,57,4.35,.82,.91,.57)}
 if(a){ring(brass,-.4,66,1,5.25,.28,1);oval(trim,-.4,72,1,.77,1.31,.77)}
 if(b){for(let j=0;j<11;j++){let u=j*PI/5.5;rod(brass,-.4+4.1*sin(u),63.75,1+4.3*cos(u),.26,.24,7,0,0,0);}}
 if(p)for(let j=0;j<14;j++){let u=j*2*PI/14;add(new T.CylinderGeometry(.77,.62,9+cos(3*u),5).rotateX(.29).translate(0,66,7.3).rotateY(u),j%3===0?0x763829:0xead09a,-.4,0,1)}
 if(boss)for(let j=0;j<16;j++)oval(0xb51e16,0,(a?71:66)+2+cos(j*.15)*1.9,-7+j*.91,.9,4.6,1.12,.35-j*.035);
 }
 if(k==='mail'){
 profile(iron,0,0,0,[[9.2,31],[10,36],[10.4,43],[7,45.5],[4.6,46]],.685);
 for(let j=0;j<4;j++){let y=31.4+j*3.11;let rr=9.7+j*.21;
 profile(j%2?metal:0x846343,0,0,0,[[rr,y],[rr-.33,y+1.85]],.699);
 for(let l=-4;l<=4;l++){let a=(l+.45*(j%2))*.296;let scale=new T.Shape();scale.moveTo(-1.34,2.61);scale.lineTo(-1.32,.25);scale.quadraticCurveTo(0,-2.61,1.32,.25);scale.lineTo(1.34,2.61);scale.closePath();add(new T.ShapeGeometry(scale,lite?2:4),j%2?0xc29761:0x816952,rr*.998*sin(a),y+.1,rr*.716*cos(a),-.22,a);}}
 for(let v of [-1,1]){oval(metal,8.25*v,43.9,0,4,2.1,5.7);box(dark,5.6*v,38.9,6.45,1.5,14,.51,0,0,-v*.133);oval(trim,6.24*v,42,6.8,1.07,1.07,.6)}
 oval(c,0,45.6,.4,7.8,1.6,6.4);oval(trim,0,43.7,7,1.52,1.47,.85);box(brass,0,29.6,6.4,4.3,2.6,.65);
 for(let j=-4;j<=4;j++){let u=j*.34;add(new T.BoxGeometry(2.75,9,.54).rotateX(-.19).translate(0,24,7.4).rotateY(u),j%2?dark:brown);oval(trim,8.1*sin(u),21.6,8.15*cos(u),.37,.37,.37)}
 }

 if(k==='pike'){
 add(new T.LatheGeometry([[0,-16],[1.03,-15],[.85,41],[0,42]].map(v=>new T.Vector2(...v)),7),brown);
 for(let j=0;j<6;j++)rod(j%2?brass:dark,0,39-j*1.14,0,1.21,1.16,1.18);
 add(new T.LatheGeometry([[1.26,39],[1.5,41],[2.75,43],[2.47,46],[1.66,50],[0,56]].map(v=>new T.Vector2(...v)),8).scale(1,1,.38),0xc4c6c6);
 rod(0x656669,0,46.6,.88,.14,.41,9)
 }
 if(k==='shield'){
 const R=p?12.8:14.3;
 add(new T.LatheGeometry([[0,-.5],[R-1,-.8],[R,.23],[R,1],[R-1,1.6],[.001,2]].map(v=>new T.Vector2(...v)),18).rotateX(PI/2),dark);
 ring(trim,0,0,1.33,R-.4,.59);oval(trim,0,0,3.09,3.07,3.07,1.65);
 for(let j=0;j<6;j++){let u=j*PI/3;oval(trim,(R-1.62)*sin(u),(R-1.62)*cos(u),2.15,.35,.35,.31)}
 }
 if(k==='flag'){
 rod(brown,0,61,0,1.05,1.45,122);rod(brass,0,126,0,0,2.9,11);rod(trim,0,114,0,1,1,39,0,0,PI/2);
 for(let j=0;j<20;j++){let x=-15.2+1.6*j,h=40-5.6*cos(x/5);box(j===0||j===19?trim:c,x,113-h/2,2+1.7*sin(j*.59),1.72,h,1.1)}
 for(let j=0;j<8;j++)add(new T.ConeGeometry(1.65,8,4).translate(0,5.6,0).rotateZ(j*PI/4),trim,0,96,5.8);
 oval(ivory,0,96,6,2.7,2.7,1.5);
 }

 let geom=mergeGeometries(pieces);pieces=[];return geom
}

 const parts=[];
 function batch(g,m=mat){
  const mesh=new T.InstancedMesh(g,m,capacity);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.count=0;
  parts.push(mesh);scene.add(mesh);return mesh
 }
 const farHead=batch(shape('distantHead',team)),farMail=batch(shape('distantMail',team)),farShield=batch(shape('distantShield',team));
 const head=batch(shape('head',team)),leader=batch(shape('head',team,true)),
  mail=batch(shape('mail',team)),shaft=batch(shape('pike',team)),shield=batch(shape('shield',team)),coat=emboss(team),standard=batch(shape('flag',team));
 const j=new T.Matrix4(),o=new T.Object3D(),grip=new T.Matrix4().makeRotationFromEuler(new T.Euler(.14,0,.10)).setPosition(-11.45,32.35,12.8);
 function put(b,X){b.setMatrixAt(b.count++,X)}
 return {lite,begin(){for(const p of parts)p.count=0},end(){for(const p of parts){p.visible=p.count>0;if(p.visible)submit(p.instanceMatrix,p.count)}},
  place(q,root,palette,off){
   const far=q.remote&&!q.boss;
   put(q.boss?leader:far?farHead:head,j.fromArray(palette,off+16).premultiply(root));
   put(far?farMail:mail,j.fromArray(palette,off).premultiply(root));
   put(shaft,j.fromArray(palette,off+80).multiply(grip).premultiply(root));
   const yaw=q.yaw+.38;
   o.position.set(15.3,27.5,6.5).applyMatrix4(j.fromArray(palette,off+160).premultiply(root));
   o.position.x+=5*sin(yaw);o.position.y+=2.45;o.position.z+=5*cos(yaw);
   o.rotation.set(.08,yaw,.1,'YXZ');o.scale.setScalar(q.height);o.updateMatrix();
   put(far?farShield:shield,o.matrix);if(!far)put(coat,o.matrix);
   if(q.flag&&!q.down){o.position.set(q.x-9*cos(q.yaw),(q.ground||0)+q.y+11,q.z+9*sin(q.yaw));o.rotation.set(0,q.yaw,q.signal>0?.43*sin(q.signal*7):.06);o.scale.setScalar(.87);o.updateMatrix();put(standard,o.matrix)}
  }
 }
}
export function loaves(scene,lite){
 let geo=new T.SphereGeometry(9.3,lite?16:28,lite?10:16),v=geo.attributes.position,uv=geo.attributes.uv,col=[];
let seed=837;const rnd=()=>((seed=16807*seed%2147483647)/2147483647)
let tex=surface('crumb');if(!tex){
let canvas=document.createElement('canvas');canvas.width=canvas.height=512;let a=canvas.getContext('2d'),data=a.createImageData(512,512);
for(let j=0;j<262144;j++){let x=j%512-256,y=(j>>9)-256,b=.028*x+.015*y,n=sin(.15*x+.07*y)*cos(y*.09)+.7*sin(b*14+.5*sin(y*.16))*cos(y*.03-x*.09)+cos(b*2)*sin(y*.09),m=18*n+65*(rnd()-.5)-.00058*(x*x+y*y);
let d=400;for(let k=-1;k<2;k++){let h=y-24*cos(.012*x)+.5*x-100*k+n*3;d=Math.min(d,Math.abs(h)+(x*x+y*y)*.00055+3*n)}
if(d<17)m+=45;else if(d<23)m-=69;
data.data.set([Math.min(255,218+m*.73),Math.min(255,134+m),Math.min(240,51+.72*m),255],4*j)}
a.putImageData(data,0,0);
for(let j=0;j<3600;j++){let x=512*rnd(),y=512*rnd();a.fillStyle=j%3?'#fff5db80':'#54280f88';a.beginPath();a.arc(x,y,rnd()**3*3,0,PI*2);a.fill()}
for(let j=0;j<128;j++){let x=512*rnd(),y=512*rnd(),k=rnd()*PI;a.fillStyle='#683411';a.beginPath();a.ellipse(x,y+2,3,7,k,0,PI*2);a.fill();a.fillStyle='#ffe3a6';a.beginPath();a.ellipse(x,y,3,7,k,0,PI*2);a.fill()}
tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;}
for(let j=0;j<v.count;j++){let x=v.getX(j),y=v.getY(j),z=v.getZ(j),u=1+.021*cos(x*1.4)*sin(z*1.24)+.02*sin(.47*x+.8*z)+.015*sin(.6*y+.32*z);v.setXYZ(j,x*u,y*.53*u+.28*sin(.8*z+x)*sin(x*.6),z*u);uv.setXY(j,.5+x/19,.5-z/19);let f=(y>0?.84+.016*y:.45);col.push(f,f*.99,f*.93)}
geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
const bread=new T.InstancedMesh(geo,new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.28,roughness:.91,vertexColors:true}),6);
 // Per-instance opacity keeps a fresh loaf solid next to an expiring one.
 const fade=new T.InstancedBufferAttribute(new Float32Array(6),1).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('lifeAlpha',fade);
 bread.material.transparent=true;
 bread.material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float lifeAlpha; varying float foodOpacity;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n foodOpacity=lifeAlpha;');
  shader.fragmentShader='varying float foodOpacity;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=foodOpacity;\n#include <opaque_fragment>');
 };
 const light=document.createElement('canvas');light.width=light.height=128;
 const ctx=light.getContext('2d'),glow=ctx.createRadialGradient(64,64,0,64,64,64);
 glow.addColorStop(0,'#fff6c7');glow.addColorStop(.32,'rgba(255,201,78,.73)');glow.addColorStop(.73,'rgba(255,166,38,.14)');glow.addColorStop(1,'rgba(255,144,25,0)');
 ctx.fillStyle=glow;ctx.fillRect(0,0,128,128);
 const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(light),depthWrite:false,blending:T.AdditiveBlending,transparent:true,toneMapped:false});
 const halo=new T.InstancedMesh(new T.PlaneGeometry(1,1),material,12);
 const ghost=new T.Object3D();
 for(const o of [halo,bread]){o.frustumCulled=false;scene.add(o)}
 return (drops,t,camera)=>{
  bread.count=halo.count=0;
  for(const b of drops){
   const pulse=sin(b.id+t*3),alpha=T.MathUtils.smoothstep(b.life??20,0,2.5);
   fade.setX(bread.count,alpha);
   ghost.position.set(b.x,(b.ground||0)+20+pulse*2.1,b.z);
   ghost.scale.setScalar(.905);ghost.rotation.set(.23,t*.68,.17);ghost.updateMatrix();
   bread.setMatrixAt(bread.count++,ghost.matrix);
   ghost.scale.setScalar((41+4*pulse)*alpha);ghost.quaternion.copy(camera.quaternion);ghost.updateMatrix();halo.setMatrixAt(halo.count++,ghost.matrix);
   ghost.position.y=(b.ground||0)+.58;ghost.rotation.set(-PI/2,0,0);ghost.scale.set(38*alpha,28*alpha,1);ghost.updateMatrix();halo.setMatrixAt(halo.count++,ghost.matrix);
  }
  if(bread.count){fade.needsUpdate=true;submit(bread.instanceMatrix,bread.count);submit(halo.instanceMatrix,halo.count)}
 };
}
