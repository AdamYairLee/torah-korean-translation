import {submit} from './battleStreams.js?v=3.47.3';
import {ground as hills} from './geography.js?v=3.42.1';
import {seed} from './limestone.js?v=3.4.0';
import * as T from './three.module.js';

import {smokeMap,awnings} from './warCamp.js?v=3.43.4';
const {cos,sin,PI,random,max,min}=Math, V=T.Vector3;
// The arena is static in world space. Keep one draw per material while
// compacting only when a bounding box enters or leaves the camera frustum.
function visibility(boxes,commit){
 const shown=new Uint8Array(boxes.length).fill(1);
 return view=>{
  let changed=false;
  for(let i=0;i<boxes.length;i++){
   const visible=view.intersectsBox(boxes[i])?1:0;
   if(visible!==shown[i]){changed=true;shown[i]=visible}
  }
  if(changed)commit(shown);
 };
}
function staticBatch(mesh){
 const {instanceMatrix:m,instanceColor:c,geometry:g}=mesh;
 const matrices=m.array.slice(),colors=c?.array.slice(),matrix=new T.Matrix4();
 g.computeBoundingBox();
 const boxes=Array.from({length:mesh.count},(_,i)=>
  g.boundingBox.clone().applyMatrix4(matrix.fromArray(matrices,i*16)).expandByScalar(.05));
 mesh.frustumCulled=false;
 m.setUsage(T.DynamicDrawUsage);if(c)c.setUsage(T.DynamicDrawUsage);
 return visibility(boxes,shown=>{
  let n=0;
  for(let i=0;i<shown.length;i++)if(shown[i]){
   for(let j=0;j<16;j++)m.array[16*n+j]=matrices[16*i+j];
   if(c)for(let j=0;j<3;j++)c.array[3*n+j]=colors[3*i+j];
   n++;
  }
  mesh.count=n;m.needsUpdate=true;if(c)c.needsUpdate=true;
 });
}
function terrainTiles(field){
 const {widthSegments:w,heightSegments:h}=field.parameters;
 const pos=field.attributes.position,point=new V(),boxes=[],tile=6;
 const index=field.index.setUsage(T.DynamicDrawUsage),all=index.array.slice();
 // Every vertex including the shared edges contributes to its tile bounds.
 for(let y=0;y<h;y+=tile)for(let x=0;x<w;x+=tile){
  const box=new T.Box3();
  for(let j=y;j<=y+tile;j++)for(let i=x;i<=x+tile;i++)
   box.expandByPoint(point.fromBufferAttribute(pos,j*(w+1)+i));
  boxes.push(box.expandByScalar(.1));
 }
 return visibility(boxes,shown=>{
  let n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x+=tile){
   if(!shown[Math.floor(y/tile)*(w/tile)+x/tile])continue;
   const start=6*(y*w+x);
   for(let j=0;j<tile*6;j++)index.array[n++]=all[start+j];
  }
  field.setDrawRange(0,n);index.needsUpdate=true;
 });
}
// Preserve the flat combat radius (535). Sample the world's Gilboa relief
// beyond the playable shelf, then seat the foliage on its exact triangles.
function shelfHeight(field){
 const v=field.attributes.position,step=6400/114;
 return function yAt(x,z){
  const a=(x+3200)/step,b=(z+3200)/step,i=Math.floor(a),j=Math.floor(b);
  const u=a-i,w=b-j,k=i+115*j;
  return u+w<1?v.getY(k)*(1-u-w)+v.getY(k+1)*u+v.getY(k+115)*w:
   v.getY(k+116)*(u+w-1)+v.getY(k+1)*(1-w)+v.getY(k+115)*(1-u);
 }
}
function meadow(scene,levels,rng,yAt){
 const batches=[],o=new T.Object3D(),colour=new T.Color();
 const add=m=>{scene.add(m);batches.push(staticBatch(m))};
 if(levels){
  const [geo,mat]=levels[2],n=geo.index.count<=500?196:12;
  const trees=new T.InstancedMesh(geo,mat,n);
  trees.userData.borrowedOlives=true;
  for(let j=0;j<n;j++){
   const a=j*2.39996+sin(j*4.7)*.13,r=950+(rng()**1.5)*1820;
   const x=r*sin(a),z=r*cos(a);
   o.position.set(x,yAt(x,z)-3,z);o.rotation.set(0,rng()*6.28,0);
   o.scale.setScalar(84+75*rng());o.updateMatrix();trees.setMatrixAt(j,o.matrix);
  }
  add(trees);
 }
 // Tufts are one instanced patch, with darker bases and straw tips.
 const tufts=new T.BufferGeometry(),verts=[],colors=[];
 for(let j=0;j<19;j++){
  const a=j*2.4,l=rng()*1.25,x=sin(a)*l,z=cos(a)*l,h=.42+.67*rng(),w=.057+.05*rng();
  verts.push(x-w*cos(a),-.11,z+w*sin(a),x+w*cos(a),-.11,z-w*sin(a),x+.31*sin(a)+.19,h,z+.33*cos(a));
  colors.push(.34,.36,.19,.48,.52,.28,1,.96,.54);
 }
 tufts.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 tufts.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const grass=new T.InstancedMesh(tufts,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),1680);
 for(let j=0;j<grass.count;j++){
  const a=2.4*Math.floor(j/8)+rng()*.19,r=112+((j*53%197)/197)**.65*1010;
  const x=r*sin(a)+rng()*55,z=r*cos(a)+rng()*55,sz=(7+17*rng())*(r<510?.34:1);
  o.position.set(x,yAt(x,z)-.25,z);o.rotation.set(0,6.28*rng(),0);
  o.scale.set(sz*1.34,sz,sz);o.updateMatrix();grass.setMatrixAt(j,o.matrix);
  grass.setColorAt(j,colour.setHex([0x819840,0x94ab48,0xb8ac58,0x668637][j%4]));
 }
 add(grass);
 const twigs=new T.InstancedMesh(new T.CylinderGeometry(.9,1.55,1,5),new T.MeshStandardMaterial({roughness:.99}),245);
 for(let j=0;j<twigs.count;j++){
  const a=j*2.4,r=16+38*rng();
  o.position.set(sin(a)*r,1+11*(r/54)**3+rng()*3,-594+cos(a)*r);
  o.rotation.set(0,a+.48*sin(j),PI/2+.23*sin(j*19),'YXZ');
  o.scale.set(1,17+18*rng(),1);o.updateMatrix();twigs.setMatrixAt(j,o.matrix);
  twigs.setColorAt(j,colour.setHex([0x714624,0xb89155,0x593c27][j%3]));
 }
 add(twigs);
 return view=>{for(const run of batches)run(view)};
}

export function groundSet(scene,dirt,asset,full,nest){
 const rng=nest?seed(8484):random;
 const summit=nest?hills(nest.site.x,nest.site.z):0;
 const sun=new T.DirectionalLight(nest?0xffefd4:0xffd6a6,3.12);sun.position.set(-700,560,220);
 scene.add(new T.HemisphereLight(nest?0xdcefff:0xfff6e5,nest?0x85955b:0xc78a62,1.56),sun);
 scene.fog=nest?new T.FogExp2(0xbed1dc,.00046):new T.FogExp2(0xe2b68d,.00061);
 const sky=new T.Mesh(new T.SphereGeometry(5200,28,22),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;void main(){
 vec3 d=normalize(ray);float s=max(dot(d,normalize(vec3(-.87,.29,.26))),0.);
 vec3 c=mix(${nest?'vec3(.92,1.15,1.29),vec3(.064,.28,.62)':'vec3(1.38,.79,.43),vec3(.095,.33,.64)'},smoothstep(-.04,.56,d.y));
 gl_FragColor=vec4(c+vec3(1.,.66,.2)*(pow(s,20.)*1.3+pow(s,420.)*3.),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));
 sky.renderOrder=10;scene.add(sky);
 const texture=dirt?.image?dirt.clone():null;
 if(texture){texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(21,21);texture.needsUpdate=true;texture.anisotropy=4}
 const field=new T.PlaneGeometry(6400,6400,114,114).rotateX(-PI/2);
 const v=field.attributes.position,colors=[];
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=v.getZ(i),dist=Math.hypot(x,z),a=Math.atan2(z,x);
  if(nest){
   const edge=T.MathUtils.smoothstep(dist,622,1350);
   const sample=hills(nest.site.x+x,nest.site.z+z)-summit;
   const ridge=sin(x*.004+.84*cos(z*.005))*cos(z*.003)+.39*sin(z*.007+x*.002);
   const relief=sample*.69+ridge*119+73+max(0,dist-1640)*(.34+.13*cos(a*5));
   v.setY(i,edge*relief);
   const path=Math.exp(-Math.pow((x-80*sin(z*.009))/67,2));
   const wet=.55+.17*sin(x*.009-z*.003)+.11*cos(z*.018+x*.004)+rng()*.14;
   const growth=T.MathUtils.clamp(wet+.21*edge-.46*path,0,1);
   colors.push(.92-.55*growth,.77+.49*growth,.58-.41*growth);
   continue;
  }
  const w=.5+.14*sin(7*a)+.08*cos(a*21+z*.001)+.035*sin(a*41)+.11*cos(dist*.007+a*3)+.025*sin(89*a)+random()*.03;
  const y=max(0,dist-1000)*w*.69;
  v.setY(i,y);const b=.85+.12*sin(x*.008-z*.013)+random()*.07;
  colors.push(b*1.12,b*.92,b*.72);
 }
 field.setAttribute('color',new T.Float32BufferAttribute(colors,3));field.computeVertexNormals();
 const ground=new T.Mesh(field,new T.MeshStandardMaterial({map:texture,vertexColors:true,color:nest?0xeaffcf:texture?0xfff1cb:0xd6ae81,roughness:.96}));ground.renderOrder=4;scene.add(ground);
 const rockMap=texture?.clone();
 if(rockMap){rockMap.repeat.set(1.4,1.35);rockMap.needsUpdate=true}
 const dummy=new T.Object3D(),mat=new T.MeshStandardMaterial({roughness:.93,map:rockMap});
 const strata=new T.IcosahedronGeometry(1,1),p=strata.attributes.position;
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),z=p.getZ(j),y=p.getY(j);
  const f=1+.15*sin(x*9+4*z+3*y)+.07*cos(z*19);
  p.setXYZ(j,x*f,Math.tanh(y*2)*.88+.05*sin(5*x),z*f);
 }
 strata.computeVertexNormals();
 const yAt=nest?shelfHeight(field):null;
 const rocks=new T.InstancedMesh(strata,mat,376);
 for(let j=0;j<rocks.count;j++){
  const a=random()*PI*2,r=j<172?963+random()*532:40+random()*865,s=j<172?(nest?6+rng()**2*42:18+random()*123):1+random()**3*6;
  if(nest){
   const d=j<172?658+95*sin(5*a)*cos(3*a)+rng()*166:r*.62;
   const dx=cos(a)*d,dz=sin(a)*d;
   dummy.position.set(dx,yAt(dx,dz)-s*.2,dz);
  }else dummy.position.set(cos(a)*r,max(0,r-1020)*.38-s*.09,sin(a)*r);
  dummy.rotation.set(.25*random(),a,.36*random());dummy.scale.set(s*1.45,s*(.42+random()*.49),s);dummy.updateMatrix();
  rocks.setMatrixAt(j,dummy.matrix);rocks.setColorAt(j,new T.Color(nest?0xbab496:0xf7dbb6).multiplyScalar(.46+random()*.69));
 }
 scene.add(rocks);
 if(nest){
  const land=terrainTiles(field),stone=staticBatch(rocks),green=meadow(scene,nest.levels,rng,yAt);
  return (_,view)=>{land(view);stone(view);green(view)};
 }
 const where=[],shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),
  new T.MeshBasicMaterial({color:0x231407,map:flareTexture(),transparent:true,opacity:.74,depthWrite:false}),7);
 for(let k=0;k<7;k++){
  const a=k*2*PI/7+.12*sin(8*k),r=662+random()*65;
  const x=r*sin(a),z=r*cos(a),size=242+random()*60;
  where.push([x,-1,z,a+PI+.09*cos(k),size,[0xf7dbc1,0xbca89c,0xe2b298][k%3]]);
  dummy.position.set(x+23,.6,z-9);dummy.rotation.set(0,a,0);
  dummy.scale.set(size*1.45,1,size*1.26);dummy.updateMatrix();shadows.setMatrixAt(k,dummy.matrix);
 }
 const tents=awnings(asset,full,where);
 scene.add(tents,shadows);
 const terrain=terrainTiles(field),stones=staticBatch(rocks),huts=staticBatch(tents),shade=staticBatch(shadows);
 const fog=smokeMap(),fire=[];
 for(const x of [-380,420])for(let j=0;j<6;j++){
  const o=new T.Sprite(new T.SpriteMaterial({map:fog,depthWrite:false,color:j?0x402b23:0xff8d1f,blending:j?T.NormalBlending:T.AdditiveBlending}));
  scene.add(o);fire.push({x,j,o});
 }
 return (time,view)=>{
  terrain(view);stones(view);huts(view);shade(view);
  for(const {x,j,o} of fire){
  const f=j?(j/5+time*.21)%1:0,s=j?52+112*f:64;
  o.position.set(x+73*f*f,21+f*332,-477);o.scale.set(s,s*1.6+sin(32*time)*5,1);
  o.material.opacity=j?.5*(1-f):1;
 }};
}
function flareTexture(){
 const cv=document.createElement('canvas');cv.width=cv.height=96;
 const g=cv.getContext('2d'),p=g.createRadialGradient(48,48,0,48,48,48);
 p.addColorStop(0,'white');p.addColorStop(.58,'#ffffff77');p.addColorStop(1,'#ffffff00');
 g.fillStyle=p;g.fillRect(0,0,96,96);
 return new T.CanvasTexture(cv);
}
// Continuous ray profiles with pixel-width antialiasing, no vertical flames.
export function radiance(scene,plane){
 const mat=new T.ShaderMaterial({uniforms:{age:{value:0},sweep:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 xy;void main(){xy=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 xy;uniform float age,sweep;
 vec3 ray(float d,float w){
  d=abs(d);float edge=max(.0012,fwidth(d)*.64);
  return vec3(.74,1.,1.)*(1.-smoothstep(w-edge,w+edge,d))+
   vec3(.016,.57,1.)*exp(-76.*d)+vec3(.008,.108,.75)*exp(-23.*d);
 }
 void main(){
  float outer=length(xy);vec3 c;
  // Alpha is exactly zero here. Keep a margin for derivative quads.
  if(outer>1.035)discard;
  float wave=.08+.91*(1.-exp(-age*4.6));
  if(sweep>.5){
   vec2 uv=xy/max(outer,.00001);
   vec2 phase=vec2(cos(age*6.),sin(age*6.));
   float x=dot(uv,phase*vec2(1.,-1.)),y=dot(uv.yx,phase);
   float band=outer-wave+.089+.18*x*y;
   c=ray(band,.003)*(x*x)*(1.-smoothstep(.07,.58,age));
  }else{
  float f=clamp(age*4.5,0.,1.),g=.24+.76*(1.-pow(1.-f,3.));
  vec2 p=abs(xy/g);float r=length(p);
  float l=min(length(p-vec2(0.,.684)),length(p-vec2(.59236,.342)));
  float d=dot(p,vec2(.8660254,.5))-.342;
  float mask=1.-smoothstep(.59,.61,p.x);
  c=ray(d,.004)*(1.-smoothstep(.68,.70,p.y));
  c+=ray(p.y-.342,.004)*mask;
  c+=ray(dot(p,vec2(.8660254,-.5))-.342,.004)*mask*(1.-smoothstep(.34,.36,p.y));
  c+=ray(r-.704,.0025)*.79+ray(r-.733,.0012)*.51;
  float axis=min(p.x,abs(.5*p.x-.8660254*p.y));
  c+=ray(axis,.0016)*smoothstep(.58,.68,max(p.y,dot(p,vec2(.8660254,.5))))*(1.-smoothstep(.7,.975,r))*.85;
  c+=vec3(.31,.87,1.)*exp(-l*26.);
  }
  c+=(ray(outer-wave,.003)+.55*ray(outer-wave+.039,.0015))*max(0.,1.-age*1.22);
  c+=vec3(.03,.16,.42)*exp(-outer*5.)*max(0.,1.-age*2.)*smoothstep(.01,.19,outer);
  gl_FragColor=vec4(c,(1.-smoothstep(.81,1.,outer))*(1.-smoothstep(.70,1.48,age)));
 }`});
 const mesh=new T.Mesh(plane,mat);mesh.visible=false;mesh.renderOrder=3;scene.add(mesh);
 return mesh;
}

export function effects(scene,ground=()=>0){
 const plane=new T.PlaneGeometry(1,1).rotateX(-PI/2),dummy=new T.Object3D();
 function decal(map,cap,alpha){
  const b=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map,transparent:true,opacity:alpha,depthWrite:false,color:0x331d10}),cap);
  b.frustumCulled=false;scene.add(b);return b;
 }
 const puff=flareTexture(),shade=decal(puff,672,.78);
 const star=radiance(scene,new T.PlaneGeometry(1,1,24,24).rotateX(-PI/2));
 function project(x,z){
  const pts=star.geometry.attributes.position;
  for(let i=0;i<pts.count;i++)pts.setY(i,ground(x+pts.getX(i)*star.scale.x,z+pts.getZ(i)*star.scale.z));
  pts.needsUpdate=true;star.frustumCulled=false;
 }
 const glow=new T.PointLight(0x008bff,0,430);scene.add(glow);
 const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({roughness:.87}),110);
 const dust=decal(puff,32,.24);dust.material.color.set(0xe4bd8b);dust.geometry=new T.PlaneGeometry(1,1);
 const fragments=[chips,dust].map((b,index)=>{const k=index*2;
  b.frustumCulled=false;b.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(b);
  return {b,k,i:0,slots:Array.from({length:b.count},()=>({age:5,life:0,p:new V(),v:new V()}))};
 });
 const rock=new T.Color(0xb77b52),sand=new T.Color(0x684234);
 function burst(x,y,z,power){
  const originY=y+ground(x,z);
  for(const pool of fragments){
   const {k,slots}=pool,count=k===0?Math.floor(44*power):Math.ceil(9*power);
   for(let j=0;j<count;j++){
    const q=slots[pool.i++%slots.length],a=random()*PI*2,f=(.34+random()*.83)*(k===2?95:169)*power;
    q.age=0;q.life=(k===2?1.1:.92)*(.66+random()*.57);
    q.p.set(x+cos(a)*7,originY,z+sin(a)*7);q.v.set(cos(a)*f,(k===2?37:70+random()*164)*Math.sqrt(power),sin(a)*f);
    q.size=k===2?77*power:(.85+random()*3.9)*Math.sqrt(power);
    q.color=random()<.5?rock:sand;
   }
  }
 }
 let rune=0;
 const blade=new T.BufferGeometry(),strips=21,xyz=new Float32Array(strips*6),uv=[],ind=[];
 for(let j=0;j<strips;j++){uv.push(j/(strips-1),0,j/(strips-1),1);const i=j*2;if(j)ind.push(i-2,i-1,i,i-1,i+1,i)}
 blade.setIndex(ind);blade.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
 blade.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const trail=new T.Mesh(blade,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{power:{value:0}},
 vertexShader:'varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 tex;uniform float power;void main(){
 float f=tex.x, edge=tex.y;
 float a=smoothstep(.04,.7,edge)*(1.-smoothstep(.85,1.,edge))*pow(1.-f,.71);
 float line=exp(-abs(edge-.86)*39.)+.6*exp(-abs(edge-.69)*63.);
 gl_FragColor=vec4(mix(vec3(.014,.46,1.),vec3(.86,1.,1.),min(line*(1.45+1.6*power),1.)),min(1.,a*(.83+.48*power)+line*(1.-f)));
 }`}));
 trail.material.forceSinglePass=true;trail.frustumCulled=false;trail.renderOrder=5;scene.add(trail);
 const pt=new V();let history=0;
 return {burst,sweep(x,z){rune=1.48;star.material.uniforms.sweep.value=1;star.position.set(x,1.2,z);star.scale.set(510,1,510);project(x,z);glow.position.set(x,ground(x,z)+63,z)},slam(x,z,superHit){
   burst(x,3,z,superHit?2.2:1.3,true);
   if(superHit){star.material.uniforms.sweep.value=0;rune=1.48;star.scale.set(715,1,715);star.position.set(x,1.1,z);project(x,z);glow.position.set(x,ground(x,z)+67,z)}
  },
  frame(dt,actors,staff,active,camera,animals){
   let n=0;
   for(const a of actors){
    if(a.gone||a.rankHidden)continue;
    if(a.ground==null)dummy.rotation.set(0,a.yaw||0,0);dummy.position.set(a.x,(a.ground||0)+1.3,a.z);
    if(a.ground!=null){
     const dx=(ground(a.x+12,a.z)-ground(a.x-12,a.z))/24,dz=(ground(a.x,a.z+12)-ground(a.x,a.z-12))/24;
     dummy.rotation.set(-Math.atan(dz),0,Math.atan(dx));dummy.rotateY(a.yaw||0)
    }
    const w=(a.width||1)*(a.down?73:52);
    dummy.scale.set(w,1,a.down?88:49);dummy.updateMatrix();shade.setMatrixAt(n++,dummy.matrix);
   }
   if(animals)for(const o of animals){
    if(n>=672||!o.visible)continue;
    dummy.rotation.set(0,o.rotation.y,0);dummy.position.set(o.position.x,o.position.y+.62,o.position.z);
    dummy.scale.set(63,1,33);dummy.updateMatrix();shade.setMatrixAt(n++,dummy.matrix);
   }
   shade.count=n;submit(shade.instanceMatrix,n);
   rune=max(0,rune-dt);star.visible=!!rune;
   star.material.uniforms.age.value=1.48-rune;
   glow.intensity=Math.max(0,rune-(star.material.uniforms.sweep.value?.8:0))*8900;
   for(const {b,k,slots} of fragments){
    let i=0;
    for(const q of slots){
     q.age+=dt;if(q.age>q.life)continue;
     q.v.y-=dt*(k===2?9:477);q.p.addScaledVector(q.v,dt);
     if(q.p.y<ground(q.p.x,q.p.z))continue;
     dummy.position.copy(q.p);
     const s=q.size*(k===2?sin(PI*q.age/q.life):1-q.age/q.life);
     if(k===2){dummy.quaternion.copy(camera.quaternion);dummy.scale.set(s,s*.73,1)}
     else{dummy.rotation.set(q.age*8,q.age*15,i);dummy.scale.set(s,s*.66,s*.65);b.setColorAt(i,q.color)}
     dummy.updateMatrix();b.setMatrixAt(i++,dummy.matrix);
    }
    b.count=i;b.visible=!!i;if(i){submit(b.instanceMatrix,i);submit(b.instanceColor,i);}
   }
   trail.material.uniforms.power.value=active?.ult?1:0;
   if(active){
    staff.updateWorldMatrix(true,false);
    const skip=Math.max(1,Math.min(6,Math.round(dt*(active.ult?61:105))));
    xyz.copyWithin(skip*6,0,xyz.length-skip*6);
    for(let j=0;j<2;j++){
     pt.set(0,j?166:68,0).applyMatrix4(staff.matrixWorld);
     for(let k=0;k<skip;k++)for(let d=0;d<3;d++){
      const p=j*3+d,target=pt.getComponent(d);
      xyz[k*6+p]=history?target+(xyz[skip*6+p]-target)*k/skip:target;
     }
    }
    history=min(strips,history+skip);
    submit(blade.attributes.position,history*2);blade.setDrawRange(0,(history-1)*6);
   }else history=0;
   trail.visible=history>1;
  }};
}
