import {portViews,portInstances,clipBatch} from './portView.js?v=3.47.3';
import {diveView,lakeLight} from './lakeDepth.js?v=3.42.1';
import {lakeTown} from './lakeTowns.js?v=3.42.5';
import * as Lake from "./kinneret.js?v=3.44.4";
import {basalt,waterfront} from "./harbor.js?v=3.42.7";
import {terrainField,finishTerrain} from "./strata.js?v=3.47.2";
// Playable interpretations of the mound settlements. No claim that their
// houses or towers coexisted. East and north-west entrances at Tell Balata.
import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
import {ground} from './geography.js?v=3.42.1';
import {towns,penById,start,vertex,unit,road,ease,camps,basin,waterY,spring,inHarod,surfaceY,altarSite,pillowSite} from './north.js?v=3.44.4';
import {carve,stoneFinish,grainMap} from './masonry.js?v=3.31.0';
import {oilJar} from './artisan.js?v=3.13.0';
import {seed,outcrops,limestone,stoneNoise} from './limestone.js?v=3.4.0';
import {finish} from './craft.js?v=3.9.0';
import {dressPen,oliveBatch} from './landscape.js?v=3.26.0';
const {sin,cos,PI,hypot,abs,min,max}=Math,tau=2*PI;
const span=60*unit;
import {earth,fromWorker} from "./basin.js?v=3.47.3";
import {banks,waterLevel,margin} from "./jordan.js?v=3.42.0";
// Sample water only on the same indexed triangles as the banks.
export function tile(ix,iz,step){
 const p=[],n=[],uv=[],colors=[],idx=[],ids=new Map();
 const brown=new T.Color(0xd0aa76),green=new T.Color(0x67924a),stone=new T.Color(0xd1c4a1);
 const color=new T.Color(),normal=new T.Vector3();
 const portTint=new T.Color(),earthTint=new T.Color(),shoreTint=new T.Color(0x738642);
 const at=(i,j)=>vertex(i,j,ground);
 function push(u,v){
  const id=u+v*61;if(ids.has(id))return ids.get(id);
  const i=ix*60+u,j=iz*60+v,x=i*unit,z=start-j*unit,y=at(i,j);
  const dx=at(i+1,j)-at(i-1,j),dz=at(i,j+1)-(j===0?ground(x,start+unit):at(i,j-1));
  normal.set(-dx,2*unit,dz).normalize();
  const a=p.length/3;
  p.push(x,y,z);n.push(...normal);uv.push(x/7600+.012*sin(z*.001),z/7600+.013*cos(.002*x));
  const terraces=stoneNoise(x*.0032,z*.0047,114);
  const patch=.88+.16*stoneNoise(x*.0035,z*.004,152)+.13*stoneNoise(x*.008,z*.006,153)+.12*terraces;
  const path=1-ease(abs(x-road(z)),24,93);
  const bankDistance=banks(z).left-x;
  const dry=ease(-z,4150,6500)*(1-ease(-z,23000,26900));
  const upland=1-ease(x,7000,10600);
  const greenBand=ease(bankDistance+terraces*270,850,4510);
  const field=ease(-z,4800,7590)*ease(normal.y,.65,.982)*upland*(1-dry*(1-greenBand)*.86);
  color.copy(brown).lerp(green,min(1,field*patch)).lerp(stone,min(1,path*.81+(1-normal.y)*2));
  const city=towns.find(t=>hypot((x-t.x)/t.rx,(z-t.z)/t.rz)<1.04);
  if(city)color.lerp(stone,.96);
  if(z< -31200)for(const town of Lake.ports){
   const fade=1-ease(hypot((x-town.x)/town.rx,(z-town.z)/town.rz),.77,1.21);
   if(fade)color.lerp(portTint.setHex(town.id===5?0xad9069:0x998779),.94*fade);
  }
  if(!city){color.g*=1+.43*field; color.b*=1+.24*field;} color.multiplyScalar(.95+.08*stoneNoise(x*.013,z*.011,154)+.06*stoneNoise(x*.0062,z*.0058,127)+.05*terraces);
  if(abs(z-altarSite.z)<260){
    const dist=hypot(x-altarSite.x,z-altarSite.z);
    color.lerp(stone,.9*(1-ease(dist+terraces*39,85,246)));
    color.multiplyScalar(.62+.38*ease(dist,69,240));
  }
  if(abs(z-pillowSite.z)<100)color.lerp(brown,.58*(1-ease(hypot(x-pillowSite.x,z-pillowSite.z),15,78)));
  if(z< -27700&&z> -29300&&x>2870&&x<9500)color.lerp(shoreTint,.91*(1-ease(basin(x,z),40,226)));
  if(x>6800){
    const d=margin(x,z),breaks=33*sin(x*.016+.1*sin(z*.063))+24*sin(z*.027-x*.013);
    color.lerp(shoreTint,.86*(1-ease(d+breaks,28,213)));
    if(d<0)color.multiplyScalar(.61);
    else if(dry>0){
      const fan=(.5+.5*sin(.002*x+.003*z+terraces*2))*ease(d,205,570)*(1-ease(d,1850,3600));
      color.lerp(stone,dry*.30*fan).lerp(shoreTint,dry*.16*fan*patch);
    }
  }
  if(z< -30200&&x>5650){
   const d=Lake.distance(x,z);
   const sand=Lake.beach(x,z);
   earthTint.setHex(sand?0xcfae76:0x736d64).multiplyScalar(.87+.36*patch+.13*terraces);
   color.lerp(earthTint,(1-ease(d,68,170))*ease(-z,30200,31100));
   if(x>11200)color.lerp(earthTint.setHex(0x8b914e).multiplyScalar(patch),.65*ease(d,210,490));
  }
  if(ix>=2&&iz===0){
    color.lerp(earth(earthTint,x,y,z),1-ease(-z,3800,5220));
  }
  colors.push(color.r,color.g,color.b);ids.set(id,a);return a;
 }
 for(let j=0;j<60;j+=step)for(let i=0;i<60;i+=step){
  const a=push(i,j),b=push(i+step,j),c=push(i+step,j+step),d=push(i,j+step);
  if(step===1||i*j!==0&&i+step<60&&j+step<60)idx.push(a,b,c,a,c,d);
  else{
   // Keep every boundary sample at all three resolutions.
   const ring=[a];
   if(!j)for(let k=1;k<step;k++)ring.push(push(i+k,j));ring.push(b);
   if(i+step===60)for(let k=1;k<step;k++)ring.push(push(i+step,j+k));ring.push(c);
   if(j+step===60)for(let k=1;k<step;k++)ring.push(push(i+step-k,j+step));ring.push(d);
   if(!i)for(let k=1;k<step;k++)ring.push(push(i,j+step-k));
   const mid=push(i+step/2,j+step/2);
   ring.forEach((v,k)=>idx.push(mid,v,ring[(k+1)%ring.length]));
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,b,k] of [['position',p,3],['normal',n,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(b,k));
 g.setIndex(idx);g.computeBoundingSphere();
 terrainField(g,ground,(x,y,z)=>abs(z-altarSite.z)<260&&abs(x-altarSite.x)<260?.12+.54*ease(hypot(x-altarSite.x,z-altarSite.z),99,260):.14+.52*ease(-z,4380,7730)*(1-ease(x,6800,9100))+.41*(1-ease(margin(x,z),10,260)));
 return g;
}
export function riverGeometry(g){
 const a=g.attributes.position,idx=g.index.array;
 const ids=[],coords=[],depth=[],lookup=new Map(),wetMask=new Uint8Array(a.count);
 function add(i){
  if(!lookup.has(i)){
   const y=surfaceY(a.getX(i),a.getZ(i));
   lookup.set(i,coords.length/3);
   coords.push(a.getX(i),y,a.getZ(i));depth.push(y-a.getY(i));
  }
  ids.push(lookup.get(i));
 }
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),z=a.getZ(i);
   wetMask[i]=a.getY(i)<surfaceY(x,z)&&(inHarod(x,z)||margin(x,z)<32);
 };
 for(let k=0;k<idx.length;k+=3){
   if(wetMask[idx[k]]||wetMask[idx[k+1]]||wetMask[idx[k+2]]){
     add(idx[k]);add(idx[k+1]);add(idx[k+2]);
   }
 }
 if(!ids.length)return;
 const shape=new T.BufferGeometry();
 shape.setAttribute("position",new T.Float32BufferAttribute(coords,3));
 shape.setAttribute("column",new T.Float32BufferAttribute(depth,1));
 shape.setIndex(ids);shape.computeBoundingSphere();
 return shape;
}
export function riverMesh(g,water,prebuilt){
 const shape=prebuilt===undefined?riverGeometry(g):fromWorker(prebuilt);
 if(!shape)return;
 const m=new T.Mesh(shape,water);m.renderOrder=3;m.name="Kinneret • Jordan";return m;
}
function shelterSign(label){
 const board=document.createElement('canvas');board.width=768;board.height=180;
 const c=board.getContext('2d');
 const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;
 function paint(label){
  const rng=seed(136);
  c.fillStyle='#9b5d32';c.fillRect(0,0,768,180);
  for(let j=0;j<700;j++){
   const y=rng()*180;c.strokeStyle=j%2?'#ffce8121':'#32170528';c.lineWidth=.4+2*rng();c.beginPath();
   for(let i=0;i<=768;i+=6)c.lineTo(i,y+4*sin(.017*i+y*.08)+2*sin(.008*i+y*.15)+rng());
   c.stroke();
  }
  c.strokeStyle='#3a2017';c.lineWidth=4;c.strokeRect(10,10,748,160);
  c.font='bold 94px "Noto Serif CJK KR",Georgia,serif';c.textBaseline='middle';c.textAlign='center';
  c.fillStyle='#edb971';c.fillText(label,384,99,687);
  c.fillStyle='#261107';c.fillText(label,383,93,687);
  map.needsUpdate=true;
 }
 paint(label);
 const plate=new T.Mesh(new T.PlaneGeometry(125,30),new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:1.5,roughness:.79}));
 plate.rotation.y=PI;plate.position.set(0,94,-77);return {plate,paint};
}
function townModel(site,collide,mobile,label,stone,sign){
 const group=new T.Group(),far=[],walls=[],beams=[],jars=[],shades=[],rng=seed(392+site.id);
 group.name=site.name;const base=ground(site.x,site.z);group.position.set(site.x,base,site.z);
 function block(x,z,w,d,y,h,yaw=0,kind='house',solid=true){
  const tone=[0xd0b895,0xbea080,0xbca78a,0x666369,0x545359][site.id-1];
  const place=g=>g.rotateY(yaw).translate(x,y+h/2,z);
  const id=rng()*1e7|0;
  if(kind==='beam')beams.push(place(carve(w,h,d,0x916449,id,'remote',true)));
  else{
   walls.push(place(carve(w,h,d,tone,id,kind,mobile)));
   if(h>47||w>75)far.push(place(carve(w,h,d,tone,id,'remote',true)));
  }
  if(solid)collide(site.x+x,site.z+z,w,d,yaw,site.id>=4?'galileeWall':'northernStone',base+y-(y>0?0:6),base+y+h);
 }
 if(site.id<4){
 const points=Array.from({length:16},(_,i)=>{
  const a=(i-.5)*tau/16,r=.954+.051*rng();
  return [r*site.rx*cos(a),r*site.rz*sin(a)];
 });
 for(let j=0;j<16;j++){
  const [x,z]=points[j],[u,v]=points[(j+1)%16];
  const yaw=Math.atan2(z-v,u-x),len=hypot(x-u,z-v),h=(site.id===1?106:144)+rng()*17;
  const at=(l,w,y,H,d=38)=>block((x+u)/2+l*cos(yaw),(z+v)/2-l*sin(yaw),w,d,y,H,yaw,'wall');
  if(site.gates.includes(j)){
   for(const s of [-1,1]){at(s*(len+102)/4,(len-102)/2+8,-19,h+58,78);at(s*(len+102)/4,(len-102)/2+14,h+39,8,85)}
   at(0,112,120,20,59);
   at(0,106,145,8,63);
  }else{
   at(0,len+12,-19,h+19);at(0,len+10,h,7,45);
   for(let m=17;m<len-8;m+=39)at(m-len/2,23,h+7,17,28);
   if(j%3===site.id%3)block(x,z,78,75,-18,h+53,yaw,'wall');
  }
 }
 }
 // Open inward-facing doorways and furnished roof lines. Central lanes
 // and both gates are intentionally kept clear of house collision boxes.
 function house(x,z,w,d,h,yaw){
  function part(dx,dz,W,D,Y,H,k='house',solid=true){
   block(x+dx*cos(yaw)+dz*sin(yaw),z+dz*cos(yaw)-dx*sin(yaw),W,D,Y,H,yaw,k,solid);
  }
  part(0,-d/2,w,12,-5,h+5);
  for(const k of [-1,1]){
   part(k*w/2,0,12,d,-5,h+5);part(k*(w+57)/4,d/2,(w-57)/2,12,-5,h+5);
   part(k*(w/2-4),0,9,d+12,h+7,14);
   part(k*(w/2-4),0,11,d+13,h+21,3,'house',false);
   // A timber shutter and pegged rails stand proud of the side wall.
   part(k*(w/2+6.4),0,2,24,41,27,'beam',false);
   for(const rise of [44,61])part(k*(w/2+7.6),0,2,25,rise,3,'beam',false);
   part(k*(w/2+6),0,8,30,37,4,'house',false);
  }
  // A sunken stair sill, ochre awnings with striped hems, and storage jars.
  part(0,0,w-11,d-11,-3,4,"house",false);
  part(0,d/2+5,56,19,-2,3,"house",false);
  for(const side of [-1,1]){
   part(side*34,d/2+16,4,38,77,5,"beam",false);
   part(side*(w/2-15),-d/2+17,21,17,0,13,"beam",false);
  }
  const awning=new T.PlaneGeometry(77,36,15,11).rotateX(-PI/2);
  const verts=awning.attributes.position,tint=[],baseTone=new T.Color([0xb97547,0x8c4632,0x556c69][(site.id+shades.length)%3]);
  for(let j=0;j<verts.count;j++){
   const a=verts.getX(j),b=verts.getZ(j),wave=cos(a*.48);
   verts.setY(j,78-.19*b+.004*a*a+1.16*wave-(b>15?6:0));
   const color=(b>11&&b<16||abs(a)>32&&abs(a)<36)?new T.Color(0xd8b889):baseTone;
   tint.push(color.r,color.g,color.b);
  }
  awning.computeVertexNormals();awning.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  shades.push(awning.translate(0,0,d/2+14).rotateY(yaw).translate(x,0,z));
  for(const k of [1,-1]){
   jars.push(new T.Matrix4().makeScale(.9,1.08,.9).setPosition(k*(w/2-16),25,-d/2+17)
      .premultiply(new T.Matrix4().makeRotationY(yaw)).premultiply(new T.Matrix4().makeTranslation(x,0,z)));
  }
  part(0,d/2,61,12,78,h-78);
  part(0,d/2+3,72,16,74,6,'beam');
  part(0,0,w+16,d+16,h,8);
  for(let j=-1;j<=1;j++)part(j*32,d/2+9,5,21,h-8,7,'beam',false);
  if(h>112)part(0,-10,w*.74,d*.64,h+9,48);
 }
 const terracotta=[];
 if(site.id>=4)lakeTown(site,{walls,far,beams,house,collide,base,rng,mobile,terracotta});
 else{
  house(-166,124,116,96,90+rng()*26,2.24);
 if(site.id===1)house(-221,-66,117,80,103,1.17);else if(site.id!==2)house(-159,-121,123,85,92+rng()*19,.62);else house(-87,-211,118,87,96,.32);
 house(163,134,119,88,site.id===3?142:105,-2.3);
 if(site.id===3)house(332,24,108,89,134,-1.55);
 if(site.id===1){house(-121,-253,86,75,89,0);house(312,6,104,79,99,-1.51);}
 if(site.id===2)house(-328,-28,114,102,136,1.7);
 if(site.id===3)house(-320,0,128,113,127,1.56);
 }
 const near=new T.Group(),lod=new T.LOD(),materials=finish('oak');
 for(const parts of [walls,beams,far]){
  const g=mergeGeometries(parts);for(const part of parts)part.dispose();
  const mesh=new T.Mesh(g,parts===beams?materials:stone);
  mesh.receiveShadow=true;mesh.castShadow=parts===walls;
  // Let opaque Tiberias masonry populate depth before shading the ground
  // behind it. Use the same colour draw, geometry and shadow settings.
  // Keep sky, transparent surfaces and the distant town in their own order.
  if(site.id===4&&parts===walls)mesh.renderOrder=-1;
  if(parts===far)lod.addLevel(mesh,mobile?1440:2300);else near.add(mesh);
 }
 if(terracotta.length){
  const clay=new T.MeshStandardMaterial({vertexColors:true,bumpMap:grainMap(),bumpScale:.39,roughness:.92});
  clay.customProgramCacheKey=()=>'earthen342';
  clay.onBeforeCompile=q=>{
   q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 earth=vBumpMapUv;
    float wash=texture2D(bumpMap,earth*3.).b;
    float pits=texture2D(bumpMap,earth*6.).r;
    float brick=abs(fract(earth.y*14.+wash*.045)-.5);
    diffuseColor.rgb*=(.65+.41*wash+.25*pits)*(1.-.17*smoothstep(.435,.497,brick));`);
  };
  const tile=new T.Mesh(mergeGeometries(terracotta),clay);
  tile.castShadow=tile.receiveShadow=true;near.add(tile);
 }
 const textiles=new T.Mesh(mergeGeometries(shades),new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide}));
 textiles.receiveShadow=true;near.add(textiles);
 const piece=oilJar(),pots=new T.InstancedMesh(piece.geometry,piece.material,jars.length);
 jars.forEach((m,j)=>pots.setMatrixAt(j,m));near.add(pots);
 if(site.id>=4){
   portInstances(pots);group.userData.jars=pots;
   for(const item of near.children)if(!item.isInstancedMesh)clipBatch(item);
 }
 const pen=penById.get(site.id),k=pen.scale;
 const shop=new T.Group();shop.position.set(pen.x-site.x,-4,pen.z-site.z);
 shop.scale.set(k,1,k);shop.rotation.y=PI;
 dressPen(shop,label,mobile);shop.add(sign.plate.clone());near.add(shop);
 for(const s of [-1,1])collide(pen.x+s*78*k,pen.z-32*k,10*k,76*k,0,'shelter');
 collide(pen.x,pen.z-67*k,156*k,10*k,0,'shelter');
 lod.addLevel(near,0);group.add(lod);return group;
}

function waters(scene,collide,mobile){
 const group=new T.Group();
 const rng=seed(412),cliffs=outcrops(rng);
 const {x:sx,z:sz}=spring;
 for(let j=0;j<23;j++){
  const a=1.96+j*.109,x=sx+cos(a)*178,z=sz+sin(a)*116;
  if(abs(a-PI)<.28)continue;
  const h=21+28*rng();
  cliffs.rock(x,waterY-10,z,24+rng()*24,h,22,.29+rng()*.12,13,8,.66,waterY);
  if(x<sx-105&&!(j%2))collide(x,z,34,27,0,'spring-rock',waterY-27,waterY+h-11);
 }
 cliffs.rock(sx-183,waterY+46,sz,41,17,72,.34,18,9,.64,waterY);
 cliffs.rock(sx-209,waterY+6,sz,24,50,72,.115,14,9,.6,waterY);
 collide(sx-195,sz,61,119,0,'spring-rock',waterY-35,waterY+58);

 for(let j=0;j<330;j++){
  const a=rng()*tau,r=111+31*rng(),u=j<115?r*cos(a)*1.47:rng()*2500;
  const x=sx+u,z=sz+(j<115?sin(a)*r:-44*sin(u*.006)-52*sin(u*.002)-.028*u+(rng()<.5?-1:1)*(24+19*rng()));
  const y=ground(x,z);
  if(j<115&&cos(a)<-.51)continue;
  if(j%5===0)cliffs.rock(x,y-1,z,7+rng()*14,rng()*12+3,5+rng()*11,.31,8,5,.69,waterY);
  // Consume the old blade random samples to preserve the spring rocks.
  for(let k=0;k<(mobile?20:40);k++)rng();
 }
 const source=new T.Mesh(cliffs.geometry(),limestone(mobile));
 source.receiveShadow=true;group.add(source);scene.add(group);group.visible=false;
 return (p,dt)=>{group.visible=p.z< -19200;source.visible=hypot(p.x-sx,p.z-sz)<3650};
}
// Anchor the plants to the actual visible triangle. A coarse patch
// near a border has a stitched fan rather than a regular quad.
function tileSurface(g,ix,iz,step){
 if(step===1)return ground;
 const {position:p}=g.attributes,faces=g.index.array,n=60/step,groups=Array.from({length:n*n},()=>[]);
 const cell=(x,z)=>min(n-1,max(0,Math.floor((x/span-ix)*n)))+n*min(n-1,max(0,Math.floor(((start-z)/span-iz)*n)));
 for(let f=0;f<faces.length;f+=3){
  const a=faces[f],b=faces[f+1],c=faces[f+2];
  groups[cell((p.getX(a)+p.getX(b)+p.getX(c))/3,(p.getZ(a)+p.getZ(b)+p.getZ(c))/3)].push(f);
 }
 return (x,z)=>{
  for(const f of groups[cell(x,z)]){
   const a=faces[f],b=faces[f+1],c=faces[f+2],x0=p.getX(a),z0=p.getZ(a);
   const dx=x-x0,dz=z-z0,u=p.getX(b)-x0,v=p.getZ(b)-z0,w=p.getX(c)-x0,t=p.getZ(c)-z0;
   const det=u*t-v*w,s=(dx*t-dz*w)/det,r=(u*dz-v*dx)/det;
   if(s>=-.00001&&r>=-.00001&&r+s<=1.00001)return p.getY(a)*(1-s-r)+p.getY(b)*s+p.getY(c)*r;
  }
  return ground(x,z);
 };
}
// Sample the exact LOD mesh in the terrain worker, including its seam triangles.
export function plantData(ix,iz,g,step){
 const groundAt=tileSurface(g,ix,iz,step);
 const rng=seed(53491+88*iz+ix),trees=[],m=new T.Object3D();
 const transforms=new Float32Array(95*16);
 let k=0;
 for(let j=0;j<150;j++){
  const x=(ix+rng())*span,z=start-(iz+rng())*span;
  if(z< -31000&&Lake.ports.some(t=>hypot((x-t.x)/t.rx,(z-t.z)/t.rz)<1.32)||towns.some(t=>hypot((x-t.x)/t.rx,(z-t.z)/t.rz)<1.19)||camps.some(([a,b])=>abs(x-a)<(b< -30000?405:340)&&abs(z-b)<(b< -30000?405:340))||abs(x-road(z))<72||hypot(x-altarSite.x,z-altarSite.z)<157||hypot(x-pillowSite.x,z-pillowSite.z)<65||basin(x,z)<149||(x>6840&&margin(x,z)<139))continue;
  if(x<14200&&(z< -24700||banks(z).left-x>1290)&&j<65&&z< -6380&&sin(.006*x)+cos(.006*z)>-.48){
   trees.push({x,z,y:groundAt(x,z),scale:69+rng()*62,rotation:rng()*tau});continue;
  }
  if(k>=95)continue;
  const r=3+11*rng();m.position.set(x,groundAt(x,z)-r*.23,z);m.scale.set(r*1.5,r*.57,r);
  m.rotation.set(.3*rng(),rng()*tau,rng()*.4);m.updateMatrix();m.matrix.toArray(transforms,16*k++);
 }
 return {transforms,trees,k};
}
export function orchard(b,levels,mobile,groundMat){
 const {i:ix,j:iz}=b;
 const {transforms,trees,k}=b.plants||plantData(ix,iz,b.obj.geometry,b.step);
 b.plants=null;
 const root=new T.Group(),rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),groundMat,Math.max(1,k));
 if(k)rocks.instanceMatrix.array.set(transforms.subarray(0,k*16));
 const heights=new Map(trees.map(t=>[t.x,t.y]));
 const groundAt=x=>heights.get(x);
 rocks.count=k;root.add(rocks);
 if(iz>=14)root.userData.stones=portInstances(rocks);
 const grove=trees.length?oliveBatch(trees,levels,groundAt):null;
 if(grove)root.add(grove);
 // The bounding sphere of a complete cell encloses large empty areas.
 const cx=(ix+.5)*span,cz=start-(iz+.5)*span;
 root.userData.frame=(p,eye,slow)=>{
  const dx=max(0,abs(p.x-cx)-span*.5),dz=max(0,abs(p.z-cz)-span*.5);
  rocks.visible=dx*dx+dz*dz<(mobile?(slow?760:970):1480)**2;
  const budget=slow?(mobile?.72:.88):1;
  grove?.userData.updateTrees(p,(mobile?235:388)*budget,(mobile?670:1120)*budget,(mobile?1640:2230)*budget,eye);
 };
 root.userData.clear=()=>{grove?.userData.release?.();rocks.geometry.dispose();root.traverse(x=>{if(x.isInstancedMesh)x.dispose()})};
 return root;
}

// One worker per world, with a bounded lookahead. Continue preparing
// the next tile between animation frames. Only the render thread attaches
// meshes, still at most one non-urgent tile per frame.
export function northStream(mobile){
 const cap=mobile?2:3,ready=new Map(),future=[];
 let builder=null,active=null,disabled=typeof Worker==='undefined',timer=0;
 const id=q=>q.key*100+q.step;
 function stop(){
  clearTimeout(timer);builder?.terminate();builder=null;
  active=null;future.length=0;ready.clear();disabled=true
 }
 function pump(){
  if(active||disabled||!future.length)return;
  try{
   if(!builder){
    builder=new Worker(new URL('./riftWorker.js?v=3.47.3',import.meta.url),{type:'module'});
    builder.onmessage=({data})=>{
     if(!active)return;
     clearTimeout(timer);ready.set(active.id,data);active=null;
     if(ready.size>cap+2)ready.delete(ready.keys().next().value);
     pump()
    };
    builder.onerror=builder.onmessageerror=stop;
   }
   active=future.shift();
   timer=setTimeout(stop,12000);
   builder.postMessage(active.job)
  }catch{stop()}
 }
 function ahead(queue,cells,p,olives){
  if(disabled)return;
  future.length=0;
  let n=0;
  for(let j=0;j<queue.length&&n<cap;j++){
   const q=queue[j],b=cells.get(q.key);
   if(b?.step===q.step)continue;
   const key=id(q);
   if(!b&&max(abs(p.x-q.x),abs(p.z-q.z))<=span*.5+1)continue;
   n++;
   if(ready.has(key)||active?.id===key)continue;
   future.push({id:key,job:{col:q.i,row:q.j,step:q.step,channel:q.channel,
     plant:!!(q.i<6&&q.gap<(mobile?3020:3540)&&olives)}});
  }
  pump()
 }
 function take(q,urgent){
  const key=id(q),data=ready.get(key);
  if(data){
   ready.delete(key);q.waterData=data.water;q.plants=data.plants;
   return fromWorker(data.land)
  }
  if(disabled||urgent)return tile(q.i,q.j,q.step)
 }
 return {ahead,take,has:q=>ready.has(id(q))};
}
export function highlands(scene,mt,collide,mobile,label,stageBuffers){
 const rock=new T.MeshStandardMaterial({color:0x907b60,roughness:.87,normalMap:mt.terrain.material.normalMap});
 const stone=new T.MeshStandardMaterial({vertexColors:true});stoneFinish(stone,mobile);
 const sign=shelterSign(label);
 const cities=towns.map(site=>{const c=townModel(site,collide,mobile,label,stone,sign);scene.add(c);c.visible=false;return c});
 const material=new T.MeshStandardMaterial({vertexColors:true,map:mt.terrain.material.map,normalMap:mt.terrain.material.normalMap,roughness:.87});
 material.normalScale.set(.68,.68);
 finishTerrain(material,mobile,"north");
 const caustic=lakeLight(material);
 let submerge;
 function dive(camera,paint){
  (submerge??=diveView(scene,mobile,ground,caustic))(camera,mt,paint);
 }
 // The inaccessible eastern horizon never needs the close normal pass.
 const backdrop=new T.MeshLambertMaterial({vertexColors:true,map:material.map});
 const volcanic=basalt(mobile);
 const harbor=waterfront(scene,ground,collide,mobile,site=>townModel(site,collide,mobile,label,volcanic,sign));
 const cells=new Map(),water=waters(scene,collide,mobile);
 portViews(scene,mt,cells,ground);
 const loader=northStream(mobile);
 let anchorX=Infinity,anchorZ=Infinity,queue=[],last=false;
 function removeWater(b){
   if(b.surface){b.surface.geometry.dispose();b.surface.removeFromParent();b.surface=null}
 }
 function fill(b){
   if(!b.channel||!mt.east?.water)return;
   b.surface=riverMesh(b.obj.geometry,mt.east.water,b.waterData);
   b.waterData=undefined;
   if(b.surface){if(b.j>=14)clipBatch(b.surface);b.surface.matrixAutoUpdate=false;b.obj.add(b.surface);}
 }
 function frame(p,dt,eye,slow=false,racing=false,airYaw=null,farCorner=Infinity){
  water(p,dt);harbor(p,dt);
  if(!submerge&&p.z< -30080)submerge=diveView(scene,mobile,ground,caustic);
  for(const c of cities)c.visible=hypot(c.position.x-p.x,c.position.z-p.z)<6800;
  let coverageDirty=false;
  if(abs(anchorX-p.x)+abs(anchorZ-p.z)>144||(!last&&mt.northOlives)){
   coverageDirty=true;anchorX=p.x;anchorZ=p.z;last=!!mt.northOlives;queue=[];
   const reach=p.z< -30500?(mobile?8400:10900):p.z< -21700?12600:mobile?5900:7200;
   for(const [key,b] of cells){
    b.gap=hypot(p.x-b.x,p.z-b.z);
    if(b.gap>reach+2200){
     removeWater(b);b.obj.geometry.dispose();b.obj.removeFromParent();b.detail?.userData.clear();cells.delete(key);
    }else b.obj.visible=b.gap<reach+1280;
   }
   // Only rebuild the square around the current camera, including the
   // eastern backdrop. Keep the same tile index as the collision grid.
   const limit=reach+1270;
   const row0=max(0,Math.floor((start-p.z-limit)/span)),row1=min(17,Math.floor((start-p.z+limit)/span));
   const col0=max(-5,Math.floor((p.x-limit)/span)),col1=Math.floor((p.x+limit)/span);
   const highFlight=airYaw!==null&&p.y-ground(p.x,p.z)>670;
   for(let j=row0;j<=row1;j++)for(let i=col0;i<=min(col1,7);i++){
    const x=(i+.5)*span,z=start-(j+.5)*span,gap=hypot(x-p.x,z-p.z);
    if(gap>limit)continue;
    // Enforce full resolution underfoot and for the next approach,
    // without paying for an entire high-resolution ring at the corners.
    const key=j*100+i,b=cells.get(key);
    const edge=max(abs(p.x-x),abs(p.z-z))-span*.5;
    const row=banks(z),river=(row.left+row.right)*.5;
    const stream=(j===12||j===13)&&i>=1&&i<=4;
    const channel=(z< -30000&&x>5800&&x<12700)||stream||abs(x-river)<(z< -30000?3450:2230);
    // Start the next high-detail strip early. Retain it through the
    // bend instead of evicting and decoding again at each lane change.
    const close=edge<(mobile?405:616)+(b?.step===1?(racing?405:96):racing?95:0);
    // Keep the shoreline at full density. The deep, flat interior and
    // remote hills don't require the same density as the waterline.
    const lakeFar=z< -30400&&gap>(mobile?3030:4480);
    const step=close?(highFlight&&b?.step!==1&&!channel?2:1):stream?2:channel&&z< -30400&&!lakeFar?2:
      (channel||gap<(mobile?3060:3370))?4:10;
    if(!b||b.step!==step||(i<6&&!b.detail&&gap<(mobile?3020:3540)&&last))queue.push({key,i,j,x,z,gap,step,channel});
   }
   const under=q=>max(abs(p.x-q.x),abs(p.z-q.z))<=span*.5+1;
   if(airYaw!==null){
    const x=p.x+Math.sin(airYaw)*820,z=p.z+Math.cos(airYaw)*820;
    for(const q of queue)q.priority=hypot(x-q.x,z-q.z);
   }
   queue.sort((a,b)=>Number(under(b))-Number(under(a))||(a.priority??a.gap)-(b.priority??b.gap));
  }
  // Pause distant jobs only in the bounded battle camera. A far-plane
  // corner can be farther than camera.far. Include the full tile diagonal,
  // the camera offset and anchor drift, and never drop a resident tile.
  let deferred=false;
  if(queue.length&&eye&&Number.isFinite(farCorner)){
   const q=queue[0];
   deferred=hypot(q.x-eye.x,q.z-eye.z)>farCorner+span*Math.SQRT2 &&
    q.gap>farCorner+hypot(eye.x-anchorX,eye.z-anchorZ)+span*Math.SQRT2;
  }
  if(queue.length&&!deferred)loader.ahead(queue,cells,p,last);
  // Only the cell actually underneath the player may exceed our budget.
  // Stable tie breaking at the borders keeps both sides of a seam valid.
  let attached=false;
  for(let n=0;!deferred&&queue.length;n++){
   const q=queue[0];let b=cells.get(q.key),ready;
   const urgent=max(abs(p.x-q.x),abs(p.z-q.z))<=span*.5+1;
   if(n>0&&!urgent)break;
   if(!b||b.step!==q.step){
     // Keep the existing drawable terrain until its worker upgrade is
     // ready. Only a genuinely missing floor requires a blocking build.
     q.plant=q.i<6&&q.gap<(mobile?3020:3540)&&last;
     if(airYaw!==null&&urgent&&!b&&q.step<4&&!loader.has(q)){
       // First paint a welded coarse patch. The worker upgrades it next tick.
       ready=tile(q.i,q.j,4);q.step=4;anchorX=Infinity;
     }else ready=loader.take(q,urgent&&!b);
     if(!ready)break;
   }
   queue.shift();attached=true;
   if(!b){
    b=q;b.obj=new T.Mesh(ready,q.j===0&&q.i>=2&&mt.east?.rock?mt.east.rock:q.i>=6&&!q.channel?backdrop:material);b.obj.receiveShadow=true;
    // The dense port and steep lakeside leave costly gaps in a single
    // coarse draw range. Pack the nearby shore on foot, as on mobile.
    // Select once per tile so shadow passes never toggle policies.
    const port=Lake.ports[0];
    const shore=hypot(b.x-port.x,b.z-port.z)<span*1.35;
    clipBatch(b.obj,!mobile&&!shore);b.obj.updateMatrix();b.obj.matrixAutoUpdate=false;coverageDirty=true;scene.add(b.obj);cells.set(q.key,b);fill(b);
   }else if(b.step!==q.step){
    if(b.detail){b.detail.userData.clear();b.detail.removeFromParent();b.detail=null}
    removeWater(b);b.obj.geometry.dispose();b.obj.geometry=ready;b.step=q.step;b.waterData=q.waterData;b.plants=q.plants;fill(b);
   }
   // Upload near-field vertex attributes as the worker delivers them.
   // Skip remote speculative tiles and never nest a second world pass.
   if(ready&&n===0&&!racing&&eye&&p.z< -30080&&q.gap<5400)stageBuffers?.(ready,b.surface?.geometry);
   if(q.i<6&&!b.detail&&(!racing||!ready)&&q.gap<(mobile?3020:3540)&&last){
    b.detail=orchard(b,mt.northOlives,mobile,rock);b.obj.add(b.detail);
   }
  }
  if(racing&&last&&!coverageDirty&&!attached){
   for(const b of cells.values())if(!b.detail&&b.i<6&&b.gap<(mobile?3020:3540)){
    b.detail=orchard(b,mt.northOlives,mobile,rock);
    b.obj.add(b.detail);break;
   }
  }
  for(const b of cells.values())b.obj.castShadow=b.step===1||!mobile&&b.gap<3290;
  if(coverageDirty)mt.distantMountains?.userData.northCoverage?.(cells);
  for(const b of cells.values())if(b.detail){
   b.detail.visible=b.gap<(mobile?3080:airYaw!==null?2890:3610);if(b.detail.visible)b.detail.userData.frame(p,eye,slow);
   if(b.gap>4170){b.detail.userData.clear();b.detail.removeFromParent();b.detail=null}
  }
 }
 return {raceModels:harbor.raceModels,fleet:harbor.fleet,setShelterLabel:sign.paint,frame,cities,cells,rock,material,volcanic,dive,portObjects:harbor.pack};
}
