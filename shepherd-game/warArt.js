import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
import {smokeMap,tent} from './warCamp.js?v=3.43.0';
const {cos,sin,PI,random,max,min}=Math, V=T.Vector3;
export function groundSet(scene,dirt){
 const sun=new T.DirectionalLight(0xffd6a6,3.12);sun.position.set(-700,560,220);
 scene.add(new T.HemisphereLight(0xfff6e5,0xc78a62,1.56),sun);
 scene.fog=new T.FogExp2(0xe2b68d,.00061);
 const sky=new T.Mesh(new T.SphereGeometry(5200,28,22),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;void main(){
 vec3 d=normalize(ray);float s=max(dot(d,normalize(vec3(-.87,.29,.26))),0.);
 vec3 c=mix(vec3(1.38,.79,.43),vec3(.095,.33,.64),smoothstep(-.04,.56,d.y));
 gl_FragColor=vec4(c+vec3(1.,.66,.2)*(pow(s,20.)*1.3+pow(s,420.)*3.),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));
 scene.add(sky);
 const texture=dirt?.image?dirt.clone():null;
 if(texture){texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(21,21);texture.needsUpdate=true;texture.anisotropy=4}
 const field=new T.PlaneGeometry(6400,6400,114,114).rotateX(-PI/2);
 const v=field.attributes.position,colors=[];
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=v.getZ(i),dist=Math.hypot(x,z),a=Math.atan2(z,x);
  const w=.5+.14*sin(7*a)+.08*cos(a*21+z*.001)+.035*sin(a*41)+.11*cos(dist*.007+a*3)+.025*sin(89*a)+random()*.03;
  const y=max(0,dist-1000)*w*.69;
  v.setY(i,y);const b=.85+.12*sin(x*.008-z*.013)+random()*.07;
  colors.push(b*1.12,b*.92,b*.72);
 }
 field.setAttribute('color',new T.Float32BufferAttribute(colors,3));field.computeVertexNormals();
 scene.add(new T.Mesh(field,new T.MeshStandardMaterial({map:texture,vertexColors:true,color:texture?0xfff1cb:0xd6ae81,roughness:.96})));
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
 const rocks=new T.InstancedMesh(strata,mat,376);
 for(let j=0;j<rocks.count;j++){
  const a=random()*PI*2,r=j<172?790+random()*585:40+random()*865,s=j<172?18+random()*123:1+random()**3*6;
  dummy.position.set(cos(a)*r,max(0,r-1020)*.38-s*.09,sin(a)*r);
  dummy.rotation.set(.25*random(),a,.36*random());dummy.scale.set(s*1.45,s*(.42+random()*.49),s);dummy.updateMatrix();
  rocks.setMatrixAt(j,dummy.matrix);rocks.setColorAt(j,new T.Color(0xf7dbb6).multiplyScalar(.46+random()*.69));
 }
 scene.add(rocks);
 const wood=new T.MeshStandardMaterial({color:0x59402f}),cloth=new T.MeshStandardMaterial({color:0xc28457,map:rockMap,side:T.DoubleSide});
 const hut=tent(cloth,wood),posts=[],tops=[];
 for(let k=0;k<9;k++){
  const a=k*2.39996,r=674+random()*48;
  hut.position.set(r*sin(a),0,r*cos(a));hut.rotation.y=a+PI;
  hut.updateMatrixWorld(true);
  for(const m of hut.children)(m.material===cloth?tops:posts).push(m.geometry.clone().applyMatrix4(m.matrixWorld));
 }
 scene.add(new T.Mesh(mergeGeometries(posts),wood),new T.Mesh(mergeGeometries(tops),cloth));
 for(const g of [...posts,...tops])g.dispose();
 for(const child of hut.children)child.geometry.dispose();
 const fog=smokeMap(),fire=[];
 for(const x of [-380,420])for(let j=0;j<6;j++){
  const o=new T.Sprite(new T.SpriteMaterial({map:fog,depthWrite:false,color:j?0x402b23:0xff8d1f,blending:j?T.NormalBlending:T.AdditiveBlending}));
  scene.add(o);fire.push({x,j,o});
 }
 return time=>{for(const {x,j,o} of fire){
  const f=j?(j/5+time*.21)%1:0,s=j?52+112*f:64;
  o.position.set(x+73*f*f,21+f*332,-477);o.scale.set(s,s*1.6+sin(32*time)*5,1);
  o.material.opacity=j?.5*(1-f):1;
 }};
}
function flareTexture(star=false){
 const cv=document.createElement('canvas');cv.width=cv.height=star?768:96;
 const g=cv.getContext('2d'),r=cv.width/2;g.translate(r,r);
 if(!star){
  const p=g.createRadialGradient(0,0,0,0,0,r);
  p.addColorStop(0,'white');p.addColorStop(.58,'#ffffff77');p.addColorStop(1,'#ffffff00');g.fillStyle=p;g.fillRect(-r,-r,2*r,2*r);
 }else{
  g.shadowColor='#0066ff';g.lineJoin='round';
  for(let j=0;j<4;j++){
   g.beginPath();
   for(const s of [-1,1]){
    g.moveTo(0,s*327);g.lineTo(283,-s*163.5);g.lineTo(-283,-s*163.5);g.closePath();
   }
   g.moveTo(346,0);g.arc(0,0,346,0,PI*2);
   g.shadowBlur=[38,18,10,5][j];g.lineWidth=[38,21,13,5][j];g.strokeStyle=['#004bff8c','#036dfe','#00dfff','white'][j];g.stroke();
  }
  for(let j=0;j<172;j++){
   const a=random()*PI*2,s=308+random()*63;
   g.fillStyle='#40dcff';g.fillRect(cos(a)*s,sin(a)*s,random()*6,4);
  }
 }
 return new T.CanvasTexture(cv);
}
export function effects(scene){
 const plane=new T.PlaneGeometry(1,1).rotateX(-PI/2),dummy=new T.Object3D();
 function decal(map,cap,alpha){
  const b=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map,transparent:true,opacity:alpha,depthWrite:false,color:0x331d10}),cap);
  b.frustumCulled=false;scene.add(b);return b;
 }
 const puff=flareTexture(),shade=decal(puff,38,.73);
 const star=new T.Mesh(plane,new T.MeshBasicMaterial({map:flareTexture(true),transparent:true,depthWrite:false,toneMapped:false}));
 star.visible=false;star.renderOrder=3;scene.add(star);
 const glow=new T.PointLight(0x008bff,0,430);scene.add(glow);
 const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({roughness:.87}),110);
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({toneMapped:false}),220);
 const dust=decal(puff,32,.24);dust.material.color.set(0xe4bd8b);dust.geometry=new T.PlaneGeometry(1,1);
 const fragments=[chips,sparks,dust].map((b,k)=>{
  b.frustumCulled=false;scene.add(b);
  return {b,k,i:0,slots:Array.from({length:b.count},()=>({age:5,life:0,p:new V(),v:new V()}))};
 });
 const cool=new T.Color(0x15aaff),ice=new T.Color(0xafffff),rock=new T.Color(0xb77b52),sand=new T.Color(0x684234);
 function burst(x,y,z,power,blue=false){
  for(const pool of fragments){
   const {k,slots}=pool,count=k===0?Math.floor(44*power):k===1?Math.floor(70*power):Math.ceil(9*power);
   for(let j=0;j<count;j++){
    const q=slots[pool.i++%slots.length],a=random()*PI*2,f=(.34+random()*.83)*(k===2?95:169)*power;
    q.age=0;q.life=(k===2?1.1:k===1?.52:.92)*(.66+random()*.57);
    q.p.set(x+cos(a)*7,y,z+sin(a)*7);q.v.set(cos(a)*f,(k===2?37:70+random()*164)*Math.sqrt(power),sin(a)*f);
    q.size=k===2?77*power:(.85+random()*3.9)*Math.sqrt(power);
    q.color=k===0?(random()<.5?rock:sand):blue||random()<.4?cool:ice;
   }
  }
 }
 let rune=0;
 const jets=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0x27cfff,transparent:true,blending:T.AdditiveBlending,toneMapped:false,depthWrite:false}),120);
 jets.frustumCulled=false;jets.renderOrder=4;scene.add(jets);
 const tips=Array.from({length:120},(_,j)=>{
  const a=Math.floor(j/20)*Math.PI/3,t=j%20/20;
  return [Math.sin(a)*(1-t)+Math.sin(a+Math.PI*2/3)*t,Math.cos(a)*(1-t)+Math.cos(a+Math.PI*2/3)*t];
 });
 const blade=new T.BufferGeometry(),strips=21,xyz=new Float32Array(strips*6),uv=[],ind=[];
 for(let j=0;j<strips;j++){uv.push(j/(strips-1),0,j/(strips-1),1);const i=j*2;if(j)ind.push(i-2,i-1,i,i-1,i+1,i)}
 blade.setIndex(ind);blade.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
 blade.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const trail=new T.Mesh(blade,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{clock:{value:0}},
 vertexShader:'varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 tex;uniform float clock;void main(){
 float f=tex.x, edge=tex.y+.055*sin(f*42.-clock*54.)+.045*sin(f*99.+clock*25.);
 float a=smoothstep(.04,.79,edge)*(1.-smoothstep(.84,1.,tex.y))*pow(1.-f,.66);
 gl_FragColor=vec4(mix(vec3(.01,.34,1.),vec3(.65,1.,1.),smoothstep(.62,.91,edge)),min(1.,a*1.38));
 }`}));
 trail.frustumCulled=false;trail.renderOrder=5;scene.add(trail);
 const pt=new V();let history=0;
 return {burst,slam(x,z,superHit){
   burst(x,3,z,superHit?2.2:1.3,true);
   if(superHit){rune=1.48;star.position.set(x,1.1,z);glow.position.set(x,67,z)}
  },
  frame(dt,actors,staff,active,camera,animals){
   let n=0;
   for(const a of actors){
    if(a.gone)continue;
    dummy.rotation.set(0,a.yaw||0,0);dummy.position.set(a.x,.7,a.z);
    const w=(a.width||1)*(a.down?63:39);
    dummy.scale.set(w,1,a.down?86:35);dummy.updateMatrix();shade.setMatrixAt(n++,dummy.matrix);
   }
   if(animals)for(const o of animals){
    if(n>=38||!o.visible)continue;
    dummy.rotation.set(0,o.rotation.y,0);dummy.position.set(o.position.x,.62,o.position.z);
    dummy.scale.set(63,1,33);dummy.updateMatrix();shade.setMatrixAt(n++,dummy.matrix);
   }
   shade.count=n;shade.instanceMatrix.needsUpdate=true;
   rune=max(0,rune-dt);star.visible=jets.visible=!!rune;
   if(rune){
    const r=526*min(1,.2+(1.48-rune)*4);star.scale.set(r,1,r);
    star.material.opacity=min(1,rune*1.72);
    jets.material.opacity=.74*star.material.opacity;
    for(let j=0;j<tips.length;j++){
     const [x,z]=tips[j],f=(rune*2.7+.618*j)%1;
     dummy.position.set(star.position.x+x*r*.426+f*9,2+f*33,star.position.z+z*r*.426);
     dummy.scale.set(3*(1-f),13*(1-f),3*(1-f));dummy.rotation.set(0,0,-.24*sin(21*rune+j));dummy.updateMatrix();jets.setMatrixAt(j,dummy.matrix);
    }
    jets.instanceMatrix.needsUpdate=true;
   }
   glow.intensity=rune*7300;
   for(const {b,k,slots} of fragments){
    let i=0;
    for(const q of slots){
     q.age+=dt;if(q.age>q.life)continue;
     q.v.y-=dt*(k===2?9:k===1?273:477);q.p.addScaledVector(q.v,dt);
     if(q.p.y<0)continue;
     dummy.position.copy(q.p);
     const s=q.size*(k===2?sin(PI*q.age/q.life):1-q.age/q.life);
     if(k===2){dummy.quaternion.copy(camera.quaternion);dummy.scale.set(s,s*.73,1)}
     else{dummy.rotation.set(q.age*8,q.age*15,i);dummy.scale.set(s,s*(k===1?2.7:.66),s*.65);b.setColorAt(i,q.color)}
     dummy.updateMatrix();b.setMatrixAt(i++,dummy.matrix);
    }
    b.count=i;b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true;
   }
   trail.material.uniforms.clock.value+=dt;
   if(active){
    staff.updateWorldMatrix(true,false);
    const skip=Math.max(1,Math.min(6,Math.round(dt*105)));
    xyz.copyWithin(skip*6,0,xyz.length-skip*6);
    for(let j=0;j<2;j++){
     pt.set(0,j?166:68,0).applyMatrix4(staff.matrixWorld);
     for(let k=0;k<skip;k++)for(let d=0;d<3;d++){
      const p=j*3+d,target=pt.getComponent(d);
      xyz[k*6+p]=history?target+(xyz[skip*6+p]-target)*k/skip:target;
     }
    }
    history=min(strips,history+skip);
    blade.attributes.position.needsUpdate=true;blade.setDrawRange(0,(history-1)*6);
   }else history=0;
   trail.visible=history>1;
  }};
}
