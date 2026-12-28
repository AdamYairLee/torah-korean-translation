import {mustard} from './mustard.js?v=3.42.1';
import {portInstances,clipBatch} from './portView.js?v=3.42.7';
import {catchTray} from './lakeFish.js?v=3.42.1';
import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
import {stoneFinish} from './masonry.js?v=3.31.0';
import {seed,outcrops,limestone} from './limestone.js?v=3.4.0';
import {finish} from './craft.js?v=3.9.0';
import {currents} from './hydrology.js?v=3.33.0';
import {summit} from './galileeDem.js?v=3.41.0';
import {surface as level,ports,piers,edges,beach,ease,distance} from './kinneret.js?v=3.42.0';
const {sin,cos,PI,abs,hypot,max,min}=Math;
const V=(...args)=>new T.Vector3(...args);
let volcanic;
export function basalt(mobile){
 if(volcanic)return volcanic;
 const mat=volcanic=new T.MeshStandardMaterial({vertexColors:true});
 stoneFinish(mat,mobile);
 // R: cavity occlusion, GB: tangent-space slopes along the lip of each vesicle.
 const n=mobile?256:512,rng=seed(9121),data=new Uint8Array(n*n*4);
 for(let i=0;i<data.length;i+=4){data[i+1]=data[i+2]=128;data[i+3]=255}
 for(let k=0;k<3200;k++){
  const x=rng()*n,y=rng()*n,r=(.82+3.95*rng()**4)*n/512;
  for(let i=Math.floor(x-r);i<=x+r;i++)for(let j=Math.floor(y-r);j<=y+r;j++){
   const a=(i-x)/r,b=(j-y)/r,d=hypot(a,b*1.25);
   if(d>=1)continue;
   const h=4*((i+n)%n+(j+n)%n*n),v=1-ease(d,.5,1);
   data[h]=max(data[h],235*v);data[h+1]=128-124*a*v;data[h+2]=128-124*b*v;
  }
 }
 const tex=new T.DataTexture(data,n,n);
 tex.wrapT=tex.wrapS=T.RepeatWrapping;tex.generateMipmaps=true;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;
 const stone=mat.onBeforeCompile;
 mat.customProgramCacheKey=()=>'basalt-341';
 mat.onBeforeCompile=q=>{
  stone(q);q.uniforms.pits={value:tex};
  q.fragmentShader='uniform sampler2D pits;\n'+q.fragmentShader.replace('float stoneValue=slab.b;',`
    diffuseColor.rgb*=vec3(.235,.274,.32);
    vec3 pores=texture2D(pits,baseUV*vec2(2.3,1.65)).rgb;
    float stoneValue=slab.b*(1.-.91*reach*pores.r);
    slab.a=min(1.,slab.a+.16*pores.r);`).replace('normal=normalize(tbn*vec3(nxy,',`
    nxy+=(pores.gb-.502)*reach*1.4;
    normal=normalize(tbn*vec3(nxy,`);
 };
 return mat;
}
function batch(){
 const parts=[];
 function put(g,color,x,y,z){

  const a=g.attributes.position,c=new T.Color(color),cols=new Float32Array(3*a.count);
  for(let i=0;i<a.count;i++)c.toArray(cols,3*i);
  g.setAttribute('color',new T.BufferAttribute(cols,3));parts.push(g.translate(x,y,z));
 }
 function box(x,y,z,w,h,d,color,turn=0){put(new T.BoxGeometry(w,h,d).rotateY(turn),color,x,y,z)}
 function spar(a,b,r,color){
  const dir=b.clone().sub(a),mid=a.clone().lerp(b,.5);
  put(new T.CylinderGeometry(.87*r,r,dir.length(),6,1,true).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize())),color,...mid);
 }
 function bake(parent,material){
  const mesh=new T.Mesh(mergeGeometries(parts),material);
  mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh
 }
 return {put,box,spar,bake};
}
function boat(size,sail,wood){
 const group=new T.Group(),hull=batch(),L=size/2,W=size*.163,oars=[];
 group.userData={size,sail,oars};
 const oak=wood.clone();oak.roughness=.65;oak.bumpScale=.75;
 const breadth=a=>W*Math.pow(max(0,1-a*a),.74);
 const strake=(a,b,s)=>V(L*a,W*(b-.45+.68*a**4),s*breadth(a)*Math.sqrt(b));
 // Keel, stems and every strake share vertices at the same stations.
 const boards=[0x65351f,0x7c4126,0x91502a,0xa76637,0x90532d,0xb57945];
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   const g=new T.PlaneGeometry(1,1,24,2),{position:p,uv}=g.attributes;
   for(let i=0;i<p.count;i++){
    const a=p.getX(i)*2,b=(j+p.getY(i)+.5)/6,v=strake(a,b,s);
    v.z+=s*.28*(1-a*a)*(1-2*abs(p.getY(i)));
    p.setXYZ(i,...v);uv.setXY(i,b*1.23,a*1.1+s*.13);
   }
   g.computeVertexNormals();hull.put(g,boards[j],0,0,0);
  }
  for(let j=0;j<24;j++){
   const a=j/12-1,b=(j+1)/12-1;
   hull.spar(strake(a,1,s),strake(b,1,s),1.48,0xce9961);
   hull.spar(strake(a,.81,s),strake(b,.81,s),.48,0x522f24);
  }
 }
 // Continuous cambered sole above the highest ripple, with inset caulking.
 const sole=new T.PlaneGeometry(1,1,24,16),{position:p,uv}=sole.attributes;
 for(let i=0;i<p.count;i++){
  const a=p.getX(i)*2,k=2*p.getY(i);
  p.setXYZ(i,L*a,W*(.24+.68*a**4+.025*(1-k*k)),breadth(a)*.88*k);
  uv.setXY(i,k*.85,a*1.31);
 }
 sole.computeVertexNormals();hull.put(sole,0xba804e,0,0,0);
 for(let k=-.75;k<=.76;k+=.25){
  const seam=a=>V(L*a,W*(.24+.68*a**4+.025*(1-k*k))+.025,breadth(a)*.88*k);
  for(let j=0;j<24;j++)hull.spar(seam(j/12-1),seam((j+1)/12-1),.145,0x4f2c1a);
 }
 for(const k of [-.66,-.32,0,.32,.66]){
  if(!sail&&abs(k)===.32)continue;
  hull.box(L*k,W*(.46+.68*k**4),0,8,1.85,breadth(k)*1.94,0xcf9253);
 }
 if(sail){
  hull.spar(V(2,0,0),V(2,1.38*L,0),1.8,0x854b27);
  hull.spar(V(1,L*1.21,-W*1.53),V(1,L*1.29,W*1.53),1.18,0x9b6533);
  for(const s of [-1,1]){
   hull.spar(V(2,L*1.32,0),strake(-.7,1,s),.36,0xa48c60);
   hull.spar(V(3,L*(.404+.039*s),W*1.28*s),strake(.72,1,s),.38,0xc2a476);
  }
  const panel=new T.PlaneGeometry(1,1,24,18),{position:a,uv}=panel.attributes;
  const canvas=batch();
  for(let j=0;j<a.count;j++){
   const t=2*a.getX(j),v=.5+a.getY(j);
   a.setXYZ(j,1+(1-v)*2+W*sin(PI*v)*(.61-.42*t*t+.039*sin(19*t)),
    L*(.41+v*.84+.039*t)-1.7*(1-v)*(1-t*t),W*1.46*t*(.88+.12*v));
   uv.setXY(j,3*t,v*3);
  }
  panel.computeVertexNormals();canvas.put(panel,0xffedc9,0,0,0);
  const flax=finish('loom');flax.bumpScale=.32;flax.roughness=.82;
  flax.emissive.setHex(0x0d0905);
  const mesh=canvas.bake(group,flax),colors=mesh.geometry.attributes.color;
  for(let j=0;j<a.count;j++){
   const band=j<25||j>=425||j%25===0||j%25===24;
   if(band)colors.setXYZ(j,.48,.21,.09);
  }
 }else{
  for(const s of [-1,1]){
   const pivot=new T.Group(),blade=batch();
   pivot.position.set(10,.88*W,s*W);group.add(pivot);oars.push(pivot);
   hull.box(10,.69*W,s*W,3,.46*W,2.1,0x64391c);
   blade.spar(V(0,0,s*(6-W)),V(0,0,s*34),1.02,0xca8e51);
   blade.put(new T.SphereGeometry(1,8,6).scale(3.25,.71,11),0x8a4c26,0,0,s*35);
   blade.bake(pivot,oak);
   pivot.rotation.x=s*.34;
  }
 }
 hull.bake(group,oak);group.rotation.order='YXZ';return group;
}
function quay(id,ground,collide,mobile){
 const root=new T.Group(),pier=piers[id],wood=finish('oak');wood.side=T.DoubleSide;
 const deck=batch(),cloth=batch(),tables=[],rng=seed(817+id);
 root.position.set(pier.x,level,pier.z);root.rotation.y=pier.angle;
 const world=(u,v)=>id?[pier.x-v,pier.z+u]:[pier.x+u,pier.z+v];
 for(let i=0;i<23;i++)deck.box(i*10+5,12,(rng()-.5)*1.3,9.8,4,54+rng(),i%3?0xb17d4e:0x926039);
 for(let s of [-1,1])for(let u=10;u<=230;u+=44){
  deck.spar(V(u,-70,s*24),V(u,22+rng()*3,s*24),3.3,0x7a4727);
  for(let y=16;y<20;y+=2.14)deck.put(new T.TorusGeometry(3.18,.64,3,mobile?6:8).rotateX(PI/2),0xd7b67a,u,y,s*24);
 }
 for(const v of [-111,116,...(id?[]:[223])]){
  const u=-115,[x,z]=world(u,v),y=ground(x,z)-level;
  collide(x,z,42,83,pier.angle,'northernStone',y+level-10,y+level+30);
  deck.box(u,y+22,v,43,4,82,0xb2854f);
  for(const s of [-1,1])for(const a of [-1,1]){
   deck.spar(V(u+18*s,y-13,v+38*a),V(u+18*s,y+60-5*s,v+38*a),1.5,0x77472a);
  }
  for(let j=-3;j<=3;j++){
   const g=new T.PlaneGeometry(59,14,mobile?5:7,3).rotateX(-PI/2),p=g.attributes.position;
   for(let k=0;k<p.count;k++)p.setY(k,59-p.getX(k)*.29-4*cos(p.getX(k)*.08)+.78*sin(p.getZ(k)*.45)+.77*cos(p.getZ(k)*.9)+.24*cos(p.getX(k)*.63));
   g.computeVertexNormals();cloth.put(g,abs(j)===2?0xe4c68f:v<0?0x416465:0xa34b2f,u,y,v+j*14);
  }
  for(const side of [-1,1])deck.box(u+side*20,y+26,v,2,6,82,0x93613b);
  tables.push([u,y,v]);
 }
 const fish=catchTray(root,deck,tables,mobile);
 clipBatch(deck.bake(root,wood));clipBatch(cloth.bake(root,finish('loom')));
 portInstances(fish.children[0]);
 const vessels=[];
 for(const [x,z,size,yaw,sail] of [[147,57,96,.06,false],[id?318:179,id?-7:-66,134,id?-.12:.14,true],[292,158,84,-.78,false],[387,-210,151,1.1,true]].slice(0,id?3:4)){
  const boatMesh=boat(size,sail,wood);
  boatMesh.rotation.y=yaw;boatMesh.position.set(x,0,z);root.add(boatMesh);
  vessels.push(boatMesh);
 }
 return {root,vessels,fish};
}
function spring(scene,mobile,collide){
 const group=new T.Group(),rng=seed(832),bank=outcrops(rng);
 group.position.set(8500,level,-35710);
 collide(8477,-35710,124,113,0,'spring-rock',level-11,level+41);
 for(let i=0;i<37;i++){
  const a=rng()*PI*2,r=32+27*rng(),h=16+38*rng();
  if(cos(a)>.12&&abs(sin(a))<.77)continue;
  bank.rock(cos(a)*r-29,9,sin(a)*r,19+rng()*15,h*.88,21,.27,10,6,.58,0);
 }
 bank.rock(-27,24,0,37,23,25,.31,14,9,.66,0);
 bank.rock(13,10,0,35,12,28,.26,13,8,.65,0);
 bank.rock(52,4,0,30,6,21,.32,11,8,.72,0);
 const wall=new T.Mesh(bank.geometry(),limestone(mobile));wall.receiveShadow=true;group.add(wall);
 // A single rippled sheet runs from the fissure over the rock lip.
 const sheet=new T.PlaneGeometry(2,1,mobile?8:14,24),a=sheet.attributes.position;
 const tint=[],tone=new T.Color();
 for(let i=0;i<a.count;i++){
   const u=a.getX(i),v=.5-a.getY(i);
   const x=-6+v*116;
   const y=43-16*ease(v,.11,.44)-13*ease(v,.44,.76)-16*ease(v,.75,1);
   a.setXYZ(i,x,y+.93*sin(u*9+v*24)+.49*cos(15*u-12*v),-u*(7+7*v+2*sin(v*21))+3*sin(v*8));
   tone.setHex(0x609eaa).lerp(new T.Color(0xe0f8ef),.2+.24*rng()+.22*abs(u));
   tint.push(tone.r,tone.g,tone.b);
 }
 sheet.setAttribute('color',new T.Float32BufferAttribute(tint,3));sheet.computeVertexNormals();
 const flow=currents(mobile).clone();flow.needsUpdate=true;flow.repeat.set(.48,1.8);
 const mat=new T.MeshStandardMaterial({vertexColors:true,bumpMap:flow,bumpScale:.69,side:T.DoubleSide,transparent:true,opacity:.72,roughness:.17,depthWrite:false});
 mat.forceSinglePass=true;group.userData.wet=mat;
 const sheetMesh=new T.Mesh(sheet,mat);sheetMesh.renderOrder=4;group.add(sheetMesh);
 const mist=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0xd2f1ef,transparent:true,opacity:.59,depthWrite:false}),mobile?16:32);
 const m=new T.Matrix4();mist.frustumCulled=false;group.add(mist);
 group.userData.spray=t=>{
  flow.offset.y=t*.42;
  for(let j=0;j<mist.count;j++){
   const v=(t*1.91+j*.618)%1;
   m.makeTranslation(95+v*19,2+21*v*(1-v),13*sin(57*j+t));
   mist.setMatrixAt(j,m);
  }
  mist.instanceMatrix.needsUpdate=true;
 };
 scene.add(group);return group
}
// The high-frequency slope / snow mask is baked from the same N33E035
// Skadi grid (SRTM, NASA / USGS) as the summit. No second terrain pass.
function hermon(scene,ground,mobile){
 const g=new T.PlaneGeometry(1,1,67,55),a=g.attributes.position,uv=g.attributes.uv;
 const foot=Array.from({length:68},(_,i)=>ground(6090+i*142,-38000));
 for(let j=0;j<56;j++)for(let i=0;i<68;i++){
  const k=i+68*j,x=6090+142*i,z=-38000-j*159;
  const alt=5*(summit.charCodeAt(k)-256);
  const f=ease(j,0,24)*ease(i,0,7)*(1-ease(i,62,67));
  const y=foot[i]+(alt*.93-1020-foot[i])*f-(j===0?140:0);
  a.setXYZ(k,x,y,z);uv.setXY(k,i/67,1-j/55);
 }
 g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({color:0x978974,side:T.DoubleSide,roughness:.93});
 new T.TextureLoader().load(new URL('./assets/ui/hermon342.webp',import.meta.url).href,tex=>{
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=mobile?1:4;
   mat.color.setHex(0xffffff);mat.map=tex;mat.needsUpdate=true;
 });
 const mesh=new T.Mesh(g,mat);mesh.name='Hermon';scene.add(mesh);return mesh;
}
function shingle(scene,ground,mobile){
 const n=mobile?320:770,rng=seed(782),obj=new T.Object3D(),colour=new T.Color();
 const stones=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.73}),n);
 const anchors=[];
 for(let i=0;i<n;i++){
  anchors.push({a:rng(),b:rng(),c:rng(),r:rng(),x:NaN,z:NaN,y:0});
  stones.setColorAt(i,colour.setHex([0x574f48,0x797268,0x403d39,0x978b74,0xb3a492][i%5]));
 }
 scene.add(stones);portInstances(stones);let x0=-1e6,z0=-1e6;
 function place(p){
  if(abs(x0-p.x)+abs(z0-p.z)<116)return;
  x0=p.x;z0=p.z;stones.count=0;
  for(const point of anchors){
   const {a,b,c,r}=point;
   const z=Math.floor((p.z+530-a*1060)/1060)*1060+a*1060,e=edges(z);
   const x=(abs(p.x-e.left)<abs(p.x-e.right)?e.left:e.right)+b*166-32;
   if(z> -31100||z< -36420||beach(x,z)||abs(distance(x,z))>135||abs(p.x-x)>640)continue;
   const size=.88+5.9*c**4;
   // A strip scroll reuses most of the same beach stones.
   if(point.x!==x||point.z!==z){point.x=x;point.z=z;point.y=ground(x,z)}
   obj.position.set(x,point.y,z);obj.scale.set(size,size*.6,size*(.62+r*.52));obj.rotation.set(r*.5,b*6,a*.3);obj.updateMatrix();
   stones.setMatrixAt(stones.count++,obj.matrix);
  }
  stones.visible=!!stones.count;stones.instanceMatrix.needsUpdate=true;stones.boundingSphere=null;
 }
 place.mesh=stones;return place;
}
export function waterfront(scene,ground,collide,mobile,town){
 // Bake static collision once, before the loader releases input or restores a save.
 const cities=ports.map(site=>town(site)),banks=ports.map((_,i)=>quay(i,ground,collide,mobile));
 for(const m of [...cities,...banks.map(b=>b.root)]){m.visible=false;scene.add(m)}
 const fleet=banks.flatMap(bank=>bank.vessels);
 for(const boat of fleet){
  scene.attach(boat);boat.visible=false;
  boat.userData.berth=boat.position.clone();boat.userData.yaw=boat.rotation.y;
 }
 const blooms=mustard(scene,ground,mobile);
 const job=spring(scene,mobile,collide);job.visible=false;
 let summitMesh,pebbles,time=0;
 function frame(p,dt){
  blooms(p,dt);
  if(p.z> -22000&&!summitMesh)return;
  time+=dt;
  if(!summitMesh)summitMesh=hermon(scene,ground,mobile);
  summitMesh.visible=p.z< -24400;
  for(let i=0;i<2;i++){
   const city=ports[i],d=hypot(city.x-p.x,city.z-p.z);
   cities[i].visible=d<(mobile?4370:6390);
   const {root,vessels,fish}=banks[i];
   fish.visible=hypot(p.x-root.position.x,p.z-root.position.z)<(mobile?365:570);
   root.visible=d<(mobile?1370:2150);
  }
  for(let j=0;j<fleet.length;j++){
   const boat=fleet[j];
   boat.visible=hypot(p.x-boat.position.x,p.z-boat.position.z)<(mobile?1260:2040);
   if(!boat.visible)continue;
   boat.position.y=level+.7*sin(time*1.8+j);
   boat.rotation.x=.026*sin(time*1.5+j);boat.rotation.z=.014*cos(time*1.74+j);
  }
  job.visible=hypot(p.x-8500,p.z+35710)<(mobile?1220:2020);
  if(job.visible){job.userData.wet.opacity=.72+.09*sin(time*7);job.userData.spray(time)}
  if(p.z< -30400||pebbles)(pebbles??=shingle(scene,ground,mobile))(p);
 }
 // Representatives include hidden materials on the opposite shore. Never
 // change visibility or add a second instance of a vessel for compilation.
 frame.raceModels=()=>[job,...cities,...banks.map(b=>b.root),...fleet,summitMesh,pebbles?.mesh];
 frame.fleet=fleet;
 frame.pack=pack=>{
  if(pebbles)pack(pebbles.mesh);
  for(let j=0;j<2;j++){
   if(cities[j].visible)pack(cities[j].userData.jars);
   const {root,fish}=banks[j];
   if(root.visible&&fish.visible)pack(fish.children[0]);
  }
 };
 return frame;
}
