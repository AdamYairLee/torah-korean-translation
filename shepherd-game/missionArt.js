import {procession} from './mission.js?v=3.48.3';
import {timber,spindle,felloe,amphora,lash} from './joinery.js?v=3.48.3';
import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
const {sin,cos,PI,atan2,min,max,abs}=Math,V=T.Vector3;
const up=new V(0,1,0),dark=0x633e28,oak=0xe1b689,bronze=0xd4a05a;
const loads=new Map();
export function prepareProps(mobile){
 if(!loads.has(mobile)){
  const loader=new T.TextureLoader();
  loads.set(mobile,Promise.all(['oak','grain','wear'].map((key,j)=>loader.loadAsync(
   new URL('./assets/terrain/pen-'+key+(mobile?'-m':'')+'321.webp',import.meta.url).href
  ).then(t=>{
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=mobile?2:4;
   if(!j)t.colorSpace=T.SRGBColorSpace;
   return t
  }).catch(()=>null))))
 }
 return loads.get(mobile)
}
function weave(){
 const a=document.createElement('canvas');a.width=a.height=256;
 const ctx=a.getContext('2d'),p=ctx.createImageData(256,256);
 let state=847;
 for(let i=0;i<65536;i++){
  const x=i%256,y=i>>8,k=(state=16807*state%2147483647)/2147483647;
  const v=196+k*33+11*sin(x*PI/2)+12*sin(y*PI/2)+9*sin((x+y)*PI/4)+6*sin(PI*x/32);
  p.data.set([v,v*.967,v*.89,255],i*4)
 }
 ctx.putImageData(p,0,0);
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex
}
function materials([map,normalMap,roughnessMap]){
 const basic={vertexColors:true,roughness:.84};
 const grain=new T.MeshStandardMaterial({...basic,map,normalMap,roughnessMap,normalScale:new T.Vector2(.76,.76)});
 const cloth=weave();
 return {grain,clay:new T.MeshStandardMaterial({...basic,bumpMap:cloth,bumpScale:.12,roughness:.93}),
  metal:new T.MeshStandardMaterial({...basic,normalMap,normalScale:new T.Vector2(.27,.24),roughnessMap,roughness:.65,metalness:.48}),
  linen:new T.MeshStandardMaterial({...basic,map:cloth,bumpMap:cloth,bumpScale:.22,side:T.DoubleSide})}
}
// Merge fittings by surface and motion. Only axles, sails and fire move
// separately. Each fitting keeps its original UV coordinates and normals.
function bench(group,mat){
 const bins=new Map();
 // Every fitting has indexed UV seams and normals. Keep these vertices
 // shared instead of expanding three full attributes per triangle corner.
 function add(g,col,kind='grain'){
  const c=new T.Color(col),p=g.attributes.position,color=new Float32Array(3*p.count);
  for(let i=0;i<p.count;i++)c.toArray(color,3*i);
  g.setAttribute('color',new T.BufferAttribute(color,3));
  if(!bins.has(kind))bins.set(kind,[]);
  bins.get(kind).push(g)
 }
 function box(x,y,z,w,h,d,col=oak,kind,ax=0,ay=0,az=0){
  add(timber(w,h,d,x*.133+z*.046+y*.014).rotateX(ax).rotateY(ay).rotateZ(az).translate(x,y,z),col,kind)
 }
 function pole(a,b,r,col=oak,kind,r2=r){
  const v=new V(...a),d=new V(...b).sub(v),m=v.addScaledVector(d,.5);
  add(spindle(r,r2,d.length(),a[1]+b[0]+a[2],kind==='metal').applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize())).translate(m.x,m.y,m.z),col,kind)
 }
 function finish(){
  for(const [k,list] of bins){
   const obj=new T.Mesh(mergeGeometries(list),mat[k]);
   obj.receiveShadow=true;obj.castShadow=true;
   if(k==='grain'||k==='metal')obj.userData.keepMaps=true;
   group.add(obj);for(const g of list)g.dispose()
  }
 }
 return {add,box,pole,finish}
}
function wagon(mat,source){
 if(source){
  const root=source.root.clone(),[axle,bed]=root.children;
  return couple(root,bed,axle,bed.children.filter(child=>child.isGroup))
 }
 const root=new T.Group(),axle=new T.Group(),bed=new T.Group();
 root.name='Provision wagon';root.add(axle,bed);axle.position.y=18;
 const {add,box,pole,finish}=bench(bed,mat),w=bench(axle,mat),handles=[];
 w.pole([-33,0,0],[33,0,0],2.3,dark);
 for(const side of [-1,1]){
  const x=side*27;
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   w.pole([x,0,0],[x,16*cos(a),16*sin(a)],1.28,oak,undefined,.84);
   w.add(felloe(a+.004,a+PI/6-.004,14.5,17.9,1.72,5).translate(x,0,0),j%2?oak:0xc78752)
  }
  w.add(felloe(0,PI*2,17.7,18.6,1.9,48).translate(x,0,0),0x584036,'metal');
  w.pole([x-4,0,0],[x+4,0,0],4.2,oak);
  w.pole([x+side*3,0,0],[x+side*5,0,0],3.5,bronze,'metal');
  for(let i=0;i<6;i++){
   const angle=i*PI/3;
   w.pole([x,16*cos(angle),16*sin(angle)],[x+side*2.5,16*cos(angle),16*sin(angle)],.69,bronze,'metal',.51)
  }
  for(const z of [-29,0,29]){
   box(20*side,35,z,3.6,31,3.3,dark);
   for(const y of [28,43]){
    box(20*side,y,z,3.9,2.4,3.6,bronze,'metal');
    pole([side*21.6,y,z],[side*22.8,y,z],.86,0x634035,'metal',.45)
   }
   lash(add,20*side,45,z,2.62,3);
  }
  for(let k=0;k<4;k++)box(18.7*side,26+k*5.6,0,2.7,5.25,62,k%2?oak:0xe9ca96);
  // The two grips follow the actual hand bones, even on a banked road.
  const arm=new T.Group(),grip=bench(arm,mat);
  grip.pole([0,0,0],[0,1.06,0],1.57,oak);
  for(let j=0;j<6;j++)grip.pole([0,.946+j*.019,0],[0,.963+j*.019,0],1.82,j%2?dark:0x96613f,'linen');
  grip.finish();arm.position.set(side*14,19,-16);bed.add(arm);handles.push(arm);
 }
 for(let i=0;i<6;i++)box(0,22,-26+i*10.4,42,3,10.2);
 for(const z of [-29,29])for(let i=0;i<3;i++)box(0,26+i*5.65,z,37,5.35,2.7,i%2?0xd19b61:oak);
 for(let j=0;j<3;j++){
  const x=j===1?6:-5,z=(j-1)*17,y=j===1?6:0;
  const sack=new T.LatheGeometry([[0,22],[9,24],[11.2,31],[10,43+y],[7,48+y],[2,52+y],[4,55+y],[0,54+y]].map(p=>new T.Vector2(...p)),14);
  const p=sack.attributes.position;
  for(let k=0;k<p.count;k++)p.setX(k,p.getX(k)*(1+.055*cos(7*k*PI/4))+.08*(p.getY(k)-30));
  sack.computeVertexNormals();add(sack.translate(x,0,z),[0xddad67,0xf0dab1,0xb0895f][j],'linen');
  pole([x+1.8,50+y,z],[x+1.8,53+y,z],3.45,dark,'linen')
 }
 for(const z of [-18,19])for(const side of [-1,1]){
  pole([side*22,30,z],[side*9,54,z],.7,dark,'linen');
  pole([side*9,54,z],[0,56,z],.7,dark,'linen');
 }
 amphora(add,10,23,18,1.24);amphora(add,10,23,-18,1.1);
 // Dyed woven cover hangs over the rear rim, including embroidered edges.
 for(let j=0;j<9;j++){
  const strip=new T.PlaneGeometry(3.34,36,2,10),a=strip.attributes.position;
  for(let k=0;k<a.count;k++){
   const u=(a.getY(k)+18)/36,x=(j-4)*3.3+a.getX(k);
   a.setXYZ(k,x,24+17*sin(min(1,u*1.55)*PI/2)+.87*cos(x*.98)+4*u,32.7-16*max(0,u-.61)+sin(x*.81))
  }
  strip.computeVertexNormals();add(strip,j===1||j===7?0xe8ba77:0x7c2f25,'linen')
 }
 w.finish();finish();
 return couple(root,bed,axle,handles)
}
function couple(root,bed,axle,handles){
 const left=new V(),right=new V(),dir=new V(),inverse=new T.Matrix4();
 let palms;
 function hitch(driver){
  const [l,r]=palms??=[driver.root.getObjectByName('L_Hand'),driver.root.getObjectByName('R_Hand')];
  if(!l||!r){
   for(const handle of handles){
    dir.set(Math.sign(handle.position.x)*13,35,65).sub(handle.position);
    handle.scale.y=dir.length();handle.quaternion.setFromUnitVectors(up,dir.normalize())
   }
   return
  }
  // The hand joint sits at the wrist. Extend along each forearm to
  // anchor the wrapping inside the palm instead of across the cuff.
  l.updateWorldMatrix(true,false);r.updateWorldMatrix(true,false);
  left.setFromMatrixPosition(l.matrixWorld);right.setFromMatrixPosition(r.matrixWorld);
  left.addScaledVector(dir.subVectors(left,dir.setFromMatrixPosition(l.parent.matrixWorld)).normalize(),2.75);
  right.addScaledVector(dir.subVectors(right,dir.setFromMatrixPosition(r.parent.matrixWorld)).normalize(),2.75);
  bed.updateWorldMatrix(true,false);inverse.copy(bed.matrixWorld).invert();
  left.applyMatrix4(inverse);right.applyMatrix4(inverse);
  for(let j=0;j<2;j++){
   const handle=handles[j],target=(left.x<right.x)===(j===0)?left:right;
   dir.subVectors(target,handle.position);
   handle.scale.y=dir.length();handle.quaternion.setFromUnitVectors(up,dir.normalize())
  }
 }
 return {root,bed,axle,hitch}
}
function ship(mat,source){
 if(source){const root=source.root.clone();return {root,sail:root.children[0]}}
 const root=new T.Group(),sail=new T.Group();root.name='Harbour transport';root.add(sail);
 const {pole,box,add,finish}=bench(root,mat);
 const beam=z=>30*(1-(z/80)**2);
 for(let side of [-1,1]){
  for(let j=0;j<6;j++){
   const g=timber(2.6,4.3,158,j+.3*side,q=>{
    q[0]+=side*(.54+.091*j)*beam(q[2]);q[1]+=j*4.45-4+18*(q[2]/79)**4
   });
   g.computeVertexNormals();add(g,j===4?0x853f2b:j%2?0xf1c689:0xd8975f)
  }
  pole([0,119,0],[side*29,21,1],.65,dark,'linen');
  pole([0,122,0],[0,38,side*79],.6,dark,'linen');
  pole([0,-4,side*78],[0,45,side*81],2.2,oak);
  for(let j=0;j<3;j++)pole([side*17,20,24*j-23],[side*51,1,24*j-12],1.25,oak)
 }
 for(let i=-6;i<=6;i++)box(0,11+9*(i/6)**4,11*i,1.65*beam(i*11),3,10.9);
 for(let i=-2;i<=2;i++)box(0,18,23*i,1.86*beam(i*23),2,4.2,dark);
 pole([0,10,0],[0,126,0],2.55,oak,undefined,1.32);
 pole([-42,111,0],[42,111,0],1.37,oak);
 for(const z of [-58,58]){amphora(add,0,16,z,.86);lash(add,0,15,z,6.4,3)}
 for(const side of [-1,1]){
  for(let i=-3;i<=3;i++){
   const z=i*18,y=20+18*(z/79)**4;
   pole([side*beam(z),y,z],[side*beam(z),y+9,z],1.44,dark);
   if(i<3)pole([side*beam(z),y+8,z],[side*beam(z+18),28+18*((z+18)/79)**4,z+18],1.36,oak)
  }
 }
 const b=bench(sail,mat);
 for(let j=0;j<10;j++){
  const g=new T.PlaneGeometry(7.45,65,3,12),p=g.attributes.position;
  for(let k=0;k<p.count;k++){
   let x=p.getX(k)+(j-4.5)*7.4,y=p.getY(k),u=(y+32.5)/65;
   p.setXYZ(k,x*(.92+.08*u),y+79+3*(1-u)*(x/37)**2,2+sin(PI*u)*(14-5*(x/37)**2+1.5*cos(x*.85)));
  }
  g.computeVertexNormals();b.add(g,j===0||j===9?0x9c4731:j%2?0xffefca:0xf7e6c7,'linen')
 }
 b.finish();finish();return {root,sail}
}
// Wind-driven braided tongues, lit core, fading edges and embers. The
// alpha is procedural in world time so there is no texture upload per tick.
function beaconFlame(){
 const map=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  uniforms:{clock:{value:0}},
  vertexShader:`varying vec2 v;
  void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float clock;varying vec2 v;
  float flame(vec2 p,float t,float seed){
    float h=p.y;
    p.x+=h*(.22*sin(6.*h-5.*t+seed)+.18*sin(h*10.-7.*t)+.24);
    float width=.65*(1.-h)*(.81+.12*sin(t*13.+9.*h+seed));
    float w=abs(p.x)+h*.18*sin(23.*h-11.*t+seed);
    return (1.-smoothstep(width*.21,width+.04,w))*(1.-smoothstep(.5,1.,h));
  }
  void main(){
   vec2 p=vec2(2.*v.x-1.,v.y);
   float a=flame(p,clock,1.);
   float b=flame(vec2(p.x*1.5+.58,p.y*1.24),clock*1.18,3.);
   float c=flame(vec2(p.x*1.9-.64,p.y*1.4),clock*.78,5.);
   float value=clamp(a+b+c,0.,1.);
   vec3 col=mix(vec3(.89,.142,.022),vec3(1.,.69,.12),value);
   col=mix(col,vec3(1.,.97,.7),smoothstep(.45,1.,value*(1.-v.y)));
   gl_FragColor=vec4(col,value*smoothstep(0.,.08,v.y));
  }`});
 map.forceSinglePass=true;
 const planes=[0,PI/3,2*PI/3].map(a=>new T.PlaneGeometry(44,55).translate(0,24,0).rotateY(a));
 const mesh=new T.Mesh(mergeGeometries(planes),map);for(const g of planes)g.dispose();
 return mesh
}
function post(mat,kind){
 const root=new T.Group(),fire=new T.Group();root.add(fire);root.name=kind;
 const {box,pole,add,finish}=bench(root,mat);
 if(kind==='beacon'){
  for(let j=0;j<4;j++){
   const a=PI*j*.5;
   pole([sin(a)*22,-44,cos(a)*22],[sin(a)*12,74,cos(a)*12],3.1);
   pole([sin(a)*19,-3,cos(a)*19],[cos(a)*13,60,-sin(a)*13],1.85,dark)
  }
  for(const y of [25,57,70])add(new T.TorusGeometry(21-y*.122,1.72,6,12).rotateX(PI/2).translate(0,y,0),bronze,'metal');
  add(new T.LatheGeometry([[0,68],[14,72],[20,84],[17,84],[13,76],[0,72]].map(q=>new T.Vector2(...q)),18),0x694029,'metal');
  const flame=beaconFlame();fire.add(flame);fire.userData.clock=flame.material.uniforms.clock;
  for(let k=0;k<12;k++){
   pole([-11,78+k*.32,10*sin(k)],[11,82+k*.32,-10*sin(k)],2,dark);
  }
 }else if(kind==='pier'){
  for(let j=0;j<12;j++)box(0,3+j*.44,j*7-28,49,3.7,6.85,j%3?oak:0xb78759);
  for(const side of [-1,1]){
   const x=22*side;
   pole([x,-3,-33],[x,3,52],2.3,dark);
   for(const z of [-29,10,49]){
    pole([x,-14,z],[x,34,z],2.26,dark);
    lash(add,x,27,z,2.59,4);
    if(z<49)for(let k=0;k<5;k++){
     const f=k/5,b=(k+1)/5;
     pole([x,30-4*sin(f*PI),z+39*f],[x,30-4*sin(b*PI),z+39*b],.78,oak,'linen')
    }
   }
  }
 }else{
  for(let j=0;j<12;j++){
   const x=-33+j*6,y=44+4*sin(j*37);
   pole([x,-9,0],[x,y,0],3.35,j%2?oak:0xc99963,undefined,2.91);
   pole([x,y-.3,0],[x+.67,y+9,0],2.96,0xe2c193,undefined,.33)
  }
  for(const x of [-35,35]){
   pole([x,-8,0],[x,55,0],3.5);
   for(let k=0;k<4;k++)pole([x,43+k*2,0],[x,45+k*2,0],3.88,k%2?dark:oak,'linen');
   pole([x,2,side(x)*16],[x,39,0],2.1,dark)
  }
  for(const y of [11,36]){
   box(0,y,4,78,5,3.5,oak);
   for(const x of [-30,-12,12,30])pole([x,y,5],[x,y,7],1.2,bronze,'metal',.69)
  }
  pole([-36,7,7],[36,45,7],2.45,dark);
  for(const x of [-26,26])box(x,28,6,4,34,1.2,bronze,'metal')
 }
 function side(x){return x<0?1:-1}
 finish();return {root,fire}
}
function walker(template,id,soldier){
 const root=soldier(template,[69,56,66,66,70][id],false),bones=[];
 root.name=['Citizen · ochre','Citizen · sand','Citizen · linen','Citizen · blue','Kohen'][id];
 root.traverse(o=>{if(o.isBone&&/Thigh$|Calf$|Upperarm$|Forearm$|Spine01$|Head$/.test(o.name))bones.push([o,o.quaternion.clone()])});
 return {root,pose(t,g,driver=false){
  const f=g.travel*.106+id*1.47,running=g.panic>0,step=sin(f)*(g.speed>.3?1:running?.33:0),flinch=g.hit/.42;
  for(const [o,q] of bones){
   o.quaternion.copy(q);
   const side=o.name.startsWith('L_')?1:-1;
   if(o.name.endsWith('Thigh'))o.rotateX(step*side*(running?.58:.39));
   if(o.name.endsWith('Calf'))o.rotateX(max(0,-step*side)*.47);
   if(o.name.endsWith('Upperarm'))o.rotateX(driver?-.17:-step*side*.38+.31*flinch);
   if(o.name.endsWith('Forearm'))o.rotateX(driver?.18:.28+.52*flinch+(running?.31:0));
   if(o.name==='Spine01')o.rotateX((driver?-.19:running?-.14:0)+.16*flinch+.027*sin(t*3+id));
   if(o.name==='Head')o.rotateY((running?.58:.18)*sin(t*2+id))
  }
  root.rotation.z=.042*step-.12*flinch;
 }}
}
function contact(scene){
 const c=document.createElement('canvas');c.width=c.height=96;
 const g=c.getContext('2d'),gradient=g.createRadialGradient(48,48,0,48,48,48);
 gradient.addColorStop(0,'rgba(29,15,6,.67)');gradient.addColorStop(.54,'rgba(38,19,9,.39)');gradient.addColorStop(1,'rgba(32,16,7,0)');
 g.fillStyle=gradient;g.fillRect(0,0,96,96);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),mat,32),o=new T.Object3D();
 mesh.frustumCulled=false;mesh.name='Contact · evacuation';scene.add(mesh);
 return {start(){mesh.count=0},end(){mesh.instanceMatrix.needsUpdate=true},put(x,y,z,w,d,yaw,tilt=0,roll=0){
  o.position.set(x,y+1.03,z);o.scale.set(w,1,d);o.rotation.set(tilt,yaw,roll,'YXZ');o.updateMatrix();mesh.setMatrixAt(mesh.count++,o.matrix)
 }}
}
export function missionArt(scene,env,sim,soldier){
 const {site}=sim.s,mat=materials(env.propMaps),shade=contact(scene);
 const display=env.procession||procession(site);
 const people=[],carts=[],posts=[],boats=[],all=[];
 function keep(o){scene.add(o.root);all.push(o);return o}
 function person(id){return keep(walker(env.civilian[id],id,soldier))}
 if(site===0||site===3)for(let j=0;j<5;j++)people.push(person(j));
 if(site===2)people.push(person(0),person(3));
 if(site===0||site===1||site===4)for(let j=0;j<(site===1?3:1);j++){
  const w=keep(wagon(mat,carts[0]));w.driver=person([0,2,3][j]);w.driver.root.name='Cart hauler '+(j+1);
  w.driver.root.traverse(o=>{if(o.isMesh){o.visible=true;o.frustumCulled=false}});
  carts.push(w)
 }
 if(site===3)for(let j=0;j<3;j++)boats.push(keep(ship(mat,boats[0])));
 for(const kind of (site===2?['gate','beacon']:site===3?['gate','pier']:site===0?['gate']:[])){
  posts[kind]=Array.from({length:site===2||site===3&&kind==='gate'?2:1},()=>keep(post(mat,kind)))
 }
 const frustum=new T.Frustum(),vp=new T.Matrix4(),bound=new T.Sphere();
 function visible(x,y,z,r){bound.center.set(x,y,z);bound.radius=r;return frustum.intersectsSphere(bound)}
 const update=(s,t,camera)=>{
  const floor=env.land.floor,p=s.stage,u=s.phase;
  for(const obj of all)obj.root.visible=false;
  camera.updateMatrixWorld();frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  shade.start();
  if(site===3)boats.forEach(({root,sail},j)=>{
   const f=j===2?(p===3?T.MathUtils.smoothstep(u,.915,1):0):
    p===0?T.MathUtils.smoothstep(u,.83+j*.085,1):1+(p-1+u)*2;
   const x=(j===2?418-202*T.MathUtils.smoothstep(p+u,1.95,3):206+j*152)+f*410,y=env.water-env.land.origin.y+1.47*cos(t*1.5+j),z=(-137+j*162*(j===2?1-T.MathUtils.smoothstep(p+u,1.95,3):1))-f*226;
   if(!visible(x,y+51,z,134))return;
   root.visible=true;root.position.set(x,y,z);root.rotation.set(.032*sin(t+j),1.58+.4*min(1,f),.049*cos(t*1.6+j),'YXZ');
   sail.rotation.y=.075*sin(t*2+j);sail.scale.z=.88+.16*sin(t*3+j);
   shade.put(x,y-1,z,72,174,1.98)
  });
  for(const g of display(s)){
   let {x,z,yaw,id,kind}=g;
   if(g.boarded)continue;
   if(kind==='pier')yaw=PI/2
   const y=g.deck>0?T.MathUtils.lerp(floor(x,z),env.water-env.land.origin.y+14,min(1,g.deck*14)):floor(x,z),r=kind==='cart'?119:kind==='beacon'?88:62;
   if(!visible(x,y+38,z,r)&&!(kind==='cart'&&visible(x+66*sin(yaw),floor(x+66*sin(yaw),z+66*cos(yaw))+36,z+66*cos(yaw),56)))continue;
   const hit=g.hit>0?sin(g.hit*PI/.42):0;
   const dx=sin(yaw),dz=cos(yaw);
   const span=kind==='cart'?26:12;
   const tilt=g.deck>.06?0:atan2(floor(x-dx*span,z-dz*span)-floor(x+dx*span,z+dz*span),2*span);
   const roll=g.deck>.06?0:atan2(floor(x+dz*span,z-dx*span)-floor(x-dz*span,z+dx*span),2*span);
   if(kind==='cart'){
    const w=carts[id],{root,bed,axle,driver}=w;
    root.visible=true;root.position.set(x,y+1,z);root.rotation.set(tilt,yaw,roll,'YXZ');
    axle.rotation.x=g.travel/18;bed.rotation.z=g.hp?hit*.14+.015*sin(g.travel*.51):.62;
    bed.rotation.x=g.hp?.016*cos(g.travel*.37):-.31;
    shade.put(x,y,z,81,106,yaw,tilt,roll);
    if(!g.hp)continue;
    const xx=x+dx*66,zz=z+dz*66,yy=floor(xx,zz);

    driver.root.visible=true;driver.root.position.set(xx,yy,zz);
    driver.root.rotation.set(.13+.08*hit,yaw,0,'YXZ');driver.pose(t,g,true);w.hitch(driver);
    shade.put(xx,yy,zz,35,39,yaw,tilt,roll);
    for(const sign of [-1,1]){
     const wx=x+dz*27*sign,wz=z-dx*27*sign;
     shade.put(wx,floor(wx,wz),wz,12,30,yaw,tilt,roll)
    }
   }else if(kind==='family'||kind==='runner'){
    const actor=people[id];actor.root.visible=true;
    actor.root.position.set(x,y+abs(sin(g.travel*.106))*1.6,z);
    actor.root.rotation.set(g.panic?.13:.04,yaw+.13*cos(id+t*2),0,'YXZ');actor.pose(t,g);
    shade.put(x,y,z,34,38,yaw,tilt,roll);
    if(!g.deck)shade.put(x+9,floor(x+9,z-5),z-5,26,52,2.1,tilt,roll)
   }else{
    const {root,fire}=posts[kind][g.model??id];
    // Sink the four piles into the hillside. The brazier and flame
    // remain level even where the ground below the feet is very steep.
    const fixed=kind==='beacon';
    const seat=fixed?max(y,floor(x-22,z),floor(x+22,z),floor(x,z-22),floor(x,z+22))-4:y;
    root.visible=true;root.position.set(x,seat,z);
    root.rotation.set((fixed?0:tilt)+hit*.07,yaw,(fixed?0:roll)+(g.hp?0:1.16),'YXZ');
    fire.position.y=82;fire.visible=kind==='beacon'&&p+u>=id+.73&&!!g.hp;
    if(fire.visible)fire.userData.clock.value=t+id;
    fire.scale.set(1+.12*cos(14*t),1+.28*sin(19*t+id),1);fire.rotation.y=t*2.4;
    shade.put(x,y,z,kind==='beacon'?74:101,46,yaw,tilt,roll)
   }
  }
  shade.end()
 };
 update.dispose=()=>{for(const o of all)o.root.userData.disposeDress?.();for(const obj of Object.values(mat))obj.dispose();mat.linen.map.dispose()};
 return update
}
