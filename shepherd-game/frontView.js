import {currents} from './hydrology.js?v=3.33.0';
import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
import {clone} from './SkeletonUtils.js';
import {guardRig} from './shaftArt.js?v=3.34.0';
import {carve,stoneFinish} from './masonry.js';
import {seed} from './limestone.js?v=3.4.0';
import {kit,loaves} from './frontKit.js?v=3.45.0';
import {band} from './warBand.js?v=3.45.0';
const {sin,cos,PI}=Math;
const V=T.Vector3;
function soldier(model,size,armed){
 const actor=new T.Group(),m=armed?model.clone(true):clone(model);
 m.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(m);
 m.scale.setScalar(size/(box.max.y-box.min.y));m.updateMatrixWorld(true);box.setFromObject(m);
 const c=box.getCenter(new V());
 m.position.set(-c.x,-box.min.y,-c.z);m.updateMatrixWorld(true);
 const pose=armed?guardRig(m,71/152.4):null;
 m.traverse(o=>{if(o.isMesh)o.userData.borrowedActor=true});
 actor.add(m);actor.userData.pose=pose;
 return actor;
}
function merge(items,mat,parent){
 const g=mergeGeometries(items);for(const v of items)v.dispose();
 const m=new T.Mesh(g,mat);parent.add(m);return m
}
function cart(boat){
 const g=new T.Group(),wood=new T.MeshStandardMaterial({color:0x784023,roughness:.84});
 const timber=[],rim=[];
 for(const sign of [-1,1]){
  if(!boat){
   const hub=new T.TorusGeometry(16,2.4,5,20).rotateY(PI/2).translate(sign*25,17,0);
   rim.push(hub);
   for(let i=0;i<5;i++)timber.push(new T.BoxGeometry(2,32,1.6).rotateX(i*.628).translate(sign*25,17,0));
   timber.push(new T.BoxGeometry(3,3,102).translate(13*sign,19,28))
  }
  for(let j=0;j<5;j++){
   const plank=new T.BoxGeometry(3,5,boat?127:58,1,1,boat?12:1);
   const p=plank.attributes.position;
   if(boat)for(let k=0;k<p.count;k++){
    const z=p.getZ(k),f=(z/64)**2;
    p.setX(k,p.getX(k)+sign*(j*1.4-(21+j*1.4)*f));p.setY(k,p.getY(k)+f*13);
   }
   plank.translate(21*sign,(boat?4:21)+j*5.2,0);plank.computeVertexNormals();timber.push(plank);
  }
 }
 for(let i=0;i<5;i++)timber.push(new T.BoxGeometry(41,4,boat?13:11.8).translate(0,boat?6:19,(i-2)*(boat?13:12)));
 if(boat){
  timber.push(new T.BoxGeometry(3,98,3).translate(0,51,0));
  const sail=new T.PlaneGeometry(53,56,10,2),p=sail.attributes.position;
  for(let j=0;j<p.count;j++)p.setZ(j,10*cos(p.getX(j)*.061));
  sail.computeVertexNormals();sail.translate(0,65,0);
  merge([sail],new T.MeshStandardMaterial({side:2,color:0xf1e1bb}),g)
 }else{
  for(let j=0;j<3;j++)timber.push(new T.BoxGeometry(42,6,3).translate(0,24+j*6,-29));
  merge(rim,new T.MeshStandardMaterial({color:0x372319}),g);
  const sack=new T.Mesh(new T.SphereGeometry(16,10,7),new T.MeshStandardMaterial({color:0xc6a875,roughness:.96}));
  sack.position.set(0,34,2);sack.scale.y=1.22;g.add(sack)
 }
 merge(timber,wood,g);return g
}
function theatre(scene,env,sim){
 const id=sim.s.site,desert=id===1||id===4,green=id===2||id===3,lake=id===3,phone=env.mobile;
 const rand=seed(431+id),seg=phone?56:92;
 scene.background=new T.Color(desert?0xb3c4ce:0x85b9e5);
 scene.fog=new T.FogExp2(desert?0xe1c5a2:0xb8ccdb,phone?.00126:.00083);
 const sun=new T.DirectionalLight(desert?0xffdfb7:0xffebca,2.32);
 sun.position.set(-420,671,263);scene.add(sun,new T.HemisphereLight(0xf3f6ff,green?0x8d9167:0xb58a64,1.68));
 const tex=env.world.dirtMap.clone();tex.needsUpdate=true;tex.wrapT=tex.wrapS=T.RepeatWrapping;tex.repeat.set(19,19);
 const ground=new T.PlaneGeometry(5860,5860,seg,seg).rotateX(-PI/2);
 const v=ground.attributes.position,color=[];
 const ease=T.MathUtils.smoothstep;
 const terrain=(x,z)=>{
  const d=Math.hypot(x,z),angle=Math.atan2(x,z),w=sin(z*.007+x*.003)+.6*sin(z*.013-x*.008)+.28*sin(z*.022+x*.02);
  if(lake){
   const bank=ease(d,1160,2110);
   const apron=(1-ease(Math.abs(z+664),123,275))*(1-ease(Math.abs(x),617,990));
   const bed=-2-86*ease(Math.abs(x),132,236);
   return bed*(1-apron)*(1-bank)+(12+w*7)*apron+bank*(155+75*w+58*cos(9*angle))
  }
  const ridge=(285+100*w+50*sin(6*angle)+60*cos(11*angle))*(1+.35*cos(d*.004));
  const level=ease(d,570,1580);
  if(id===4)return level*ridge+ease(Math.abs(x+54*sin(z*.009)),243,640)*(155+36*w);
  if(id===1&&x>0)return level*ridge-145*ease(x,535,800)*(1-ease(x,1410,1900));
  return level*ridge;
 };
 for(let j=0;j<v.count;j++){
  const x=v.getX(j),z=v.getZ(j),y=terrain(x,z),f=.88+.11*sin(x*.014+sin(z*.008))+.075*rand();
  v.setY(j,y);
  const tint=green?ease(Math.abs(x+115*cos(z*.012)),42,333):0;
  color.push(f*(1-.41*tint),f*(1-.17*tint),f*(1-.53*tint))
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(color,3));ground.computeVertexNormals();
 scene.add(new T.Mesh(ground,new T.MeshStandardMaterial({map:tex,color:desert?0xffdfae:0xffebc6,roughness:.97,vertexColors:true})));
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:lake?0x524840:0xad9475,map:tex}),phone?48:120),ghost=new T.Object3D();
 for(let j=0;j<rocks.count;j++){
  let x=(j%2?-1:1)*((id===4?260:525)+rand()**2*518),z=(rand()-.5)*1620;
  const size=4+rand()**2*63;ghost.position.set(x,terrain(x,z)-3,z);ghost.scale.set(size*1.6,size*.74,size);
  ghost.rotation.set(.35*rand(),rand()*PI,.23*rand());ghost.updateMatrix();rocks.setMatrixAt(j,ghost.matrix)
 }
 scene.add(rocks);
 let water,deck,leaves=[];const wave={value:0};
 if(lake||id===1){
  water=new T.Mesh(new T.PlaneGeometry(3580,3110).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x398995,roughness:.23,metalness:.18}));
  water.position.set(0,-18,0);
  // The same band-limited wave slopes used on the exploration map.
  const slopes=currents(false);
  water.material.onBeforeCompile=shader=>{
   shader.uniforms.flow={value:slopes};shader.uniforms.sec=wave;
   shader.vertexShader='varying vec2 shore;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shore=position.xz;');
   shader.fragmentShader='uniform sampler2D flow; uniform float sec; varying vec2 shore;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec2 w=texture2D(flow,shore/331.+vec2(.024,.014)*sec).rg+texture2D(flow,shore.yx/115.-vec2(.016,.035)*sec).rg-1.;
    vec3 n=normalize(vec3(w.x*.25,1.,w.y*.25));
    normal=normalize(mat3(viewMatrix)*n);
    float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
    diffuseColor.rgb=mix(vec3(.025,.15,.19),vec3(.23,.55,.58),clamp(.32+w.x*.18+rim*.82,0.,1.));`)
  };scene.add(water);
 }
 const wall=new T.Group();scene.add(wall);
 if(!desert){
  const mat=new T.MeshStandardMaterial({vertexColors:true,color:lake?0x55535a:0xffebd9});stoneFinish(mat,phone);
  const chunks=[],tower=lake?147:id===2?194:263;
  function cut(x,y,z,w,h,d){chunks.push(carve(w,h,d,0xd2b894,chunks.length+21,'wall',true).translate(x,y,z))}
  for(const side of [-1,1]){
   cut(side*495,tower*.31,-622,650,tower*.73,119);cut(side*167,tower*.45,-590,146,tower*1.1,174);
   for(let m=0;m<19;m++)cut(side*(110+m*34),m<4?tower+11:tower*.675+11,-538,19,26,33);
   for(let j=0;j<3;j++)cut(side*(270+165*j),64,-551,42,tower*.69,50);
   const gate=new T.Mesh(new T.BoxGeometry(88,138,11),new T.MeshStandardMaterial({map:tex,color:0x714024}));
   gate.position.set(side*45,69,-580);wall.add(gate);leaves.push(gate)
  }
  cut(0,151,-578,209,38,95);merge(chunks,mat,wall);
  if(lake){
   const p=[];
   for(let j=0;j<3;j++){
    const sign=j%2?1:-1;
    p.push(carve(90,22,57,0x7e7669,j+4,'wall',true).translate(sign*191,-11,-248+j*214));
   }
   for(let j=-5;j<=5;j++){
    p.push(carve(335,45,96,0x635e55,j+17,'wall',true).translate(0,-22,j*96));
    for(let side of [-1,1])p.push(carve(19,53,96,0x464643,j+20,'wall',true).translate(side*167,-12,j*96))
   }
   deck=merge(p,mat,scene);deck.position.y=-.85;
  }
 }
 if(green&&!lake){
  const trees=env.world.northOlives;
  if(trees?.[2]?.[0]?.isBufferGeometry){
   const treeset=new T.InstancedMesh(trees[2][0],trees[2][1],trees[2][0].index.count>500?10:24);
   treeset.userData.borrowedOlives=true;
   for(let j=0;j<treeset.count;j++){
    const x=(j%2?1:-1)*(541+380*rand()),z=-790+1600*rand();
    ghost.position.set(x,terrain(x,z)-7,z);ghost.scale.setScalar(83+rand()*59);ghost.rotation.set(0,rand()*6,0);ghost.updateMatrix();
    treeset.setMatrixAt(j,ghost.matrix)
   }
   scene.add(treeset)
  }
  const level=trees?.at?.(-1);
  if(level?.isObject3D)for(let k=0;k<8;k++){
   const tree=level.clone();tree.traverse(o=>o.userData.borrowedActor=true);
   const x=(k%2?1:-1)*(537+k*26),z=-400+109*k;tree.position.set(x,terrain(x,z),z);scene.add(tree)
  }
 }
 const group=new T.Group();scene.add(group);
 const items=[];
 for(let i=0;i<(id===4?1:3);i++){
  const o=lake||desert?cart(lake):id===0&&env.civilian?soldier(env.civilian,59,false):null;
  if(o){items.push(o);group.add(o)}
 }
 const lights=[];
 const passengers=env.civilian&&(lake||id===2)?Array.from({length:lake?3:2},()=>soldier(env.civilian,58,false)):[];
 for(const p of passengers)scene.add(p);
 const wagon=id===0?cart(false):null;
 if(wagon)scene.add(wagon);
 if(id===2){
  for(let side of [-1,1]){
   const stand=new T.Mesh(new T.CylinderGeometry(17,27,81,9),new T.MeshStandardMaterial({color:0x846142,map:tex}));
   stand.position.set(side*271,39,-398);scene.add(stand);
   const light=new T.Mesh(new T.IcosahedronGeometry(13,1),new T.MeshBasicMaterial({color:0xffb327,toneMapped:false}));
   scene.add(light);light.position.set(side*271,90,-398);lights.push(light)
  }
 }
 return (s,time)=>{
  const p=s.stage,u=s.phase;
  wave.value=time;if(deck)deck.visible=true;
  if(wagon){wagon.visible=p===1&&u<.97;wagon.position.set(210*(1-u),0,74-534*u);wagon.rotation.y=PI}
  passengers.forEach((a,j)=>{
   if(lake){
    const f=ease(p+u,j===0?0:j===1?.76:2,j===0?.99:j===1?1.42:3);
    a.visible=f<1;
    a.position.set((j%2?1:-1)*(134*f+92*ease(f,.85,1)),1.5*Math.abs(sin(6*time+j)),265*(1-f)+(-248+j*214)*f);
    a.rotation.y=Math.atan2((j%2?1:-1)*238,-513+j*214)
   }else{
    a.visible=p===1&&(!s.choice||u<.66);
    a.position.set((j?1:-1)*192,0,-56+460*u);a.rotation.y=0
   }
  });
  for(const [j,o] of items.entries()){
   if(lake){
    const sails=[1,1,3][j],f=ease((p-sails)+u,j===1?.44:0,1);
    o.position.set((j%2?1:-1)*(238+f*613),-19+1.3*cos(time+j),-248+j*214-f*379);o.rotation.y=j%2?1.9:-1.9;
   }else if(desert){
    o.visible=s.carts[j]>0;
    const f=id===4?(p+u)/3:ease(p+u,j*.67,2.2+j*.82);
    o.position.set(id===4?111:193+(j-1)*87,0,365-810*f);o.rotation.y=PI;
   }else{
    const f=ease(p+u,[0,2,2.46][j],[1,2.53,3][j]);
    o.position.set((j%2?1:-1)*(229*(1-f)+21)+6*sin(time*4+j),Math.abs(1.8*sin(time*7)),388-f*870-j*41);
    o.rotation.y=PI;o.visible=f<1;
   }
  }
  for(let k=0;k<leaves.length;k++)leaves[k].position.x=(k?1:-1)*(45+86*(id===2?ease(p+u,.4,1):1-.52*ease(p+u,.83,1)-.48*ease(p+u,3.77,4)));
  for(let k=0;k<lights.length;k++){lights[k].visible=p+u>=k+.73;lights[k].scale.y=1.4+.37*sin(11*time)}
  if(id===2){wall.visible=p<2;wall.position.z=-p*120;}
 }
}
export function buildView(scene,env,sim){
 const decor=theatre(scene,env,sim),food=loaves(scene,env.mobile);
 const formation=new T.Group();scene.add(formation);
 const uniform=kit(formation,sim.config.team,env.mobile);
 const army=band(formation,env.models,uniform);
 const line=reserveLine(scene,env,sim,formation,army);
 const guards=sim.s.guards.map(()=>{const g=soldier(env.guard,77,true);scene.add(g);return g});
 return {army,dispose(){
   line?.dispose();for(const g of guards)g.traverse(p=>{if(p.material?.onBeforeCompile&&p.geometry?.attributes?.guardWeight)p.material.dispose()});
   for(const p of army.pools)p.vat.dispose()
 },draw(camera,time,intro){
  const s=sim.s;
  uniform.lite=env.mobile||!!s.lowDetail;decor(s,time);food(s.bread,time,camera);line?.draw(s,time,camera,intro);
  for(let j=0;j<guards.length;j++){
   const a=s.guards[j],g=guards[j];g.visible=!intro&&!a.gone;
   if(!g.visible)continue;
   g.position.set(a.x,a.down?8:0,a.z);g.rotation.set(0,a.yaw,a.down?Math.min(1.53,(2.6-a.timer)*3):0,'YXZ');
   g.userData.pose?.(a.run?sin(a.step):0,a.ready||0,(a.swing||0)*2.55)
  }
  army.draw(intro?[]:sim.game.foes,camera,time)
 }};
}

// The units awaiting dispatch are shown behind the fighting line. Draw their
// actual uniform once into an atlas rather than issuing a second skinned army.
function reserveLine(scene,env,sim,formation,army){
 if(env.mobile)return null;
 const {renderer}=env,rt=new T.WebGLRenderTarget(192,256,{depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),clear=renderer.getClearColor(new T.Color());
 const lens=new T.OrthographicCamera(-38,38,90,-10,1,400);
 lens.position.set(0,0,243);lens.lookAt(0,0,0);
 const dummy={...sim.game.foes[0],gone:false,down:false,hp:100,x:0,y:0,z:0,yaw:0,clip:'guard',phase:.3,flag:false,boss:false};
 const stand=new T.Scene();stand.add(formation);
 for(const obj of scene.children)if(obj.isLight)stand.add(obj.clone());
 try{
  renderer.setRenderTarget(rt);renderer.setClearColor(0,0);
  army.draw([dummy],lens,0);renderer.render(stand,lens)
 }finally{
  scene.add(formation);renderer.setRenderTarget(old);renderer.setClearColor(clear,alpha)
 }
 const mat=new T.MeshBasicMaterial({map:rt.texture,alphaTest:.44,side:T.DoubleSide,color:0xebe0d1});
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(76,100),mat,24);
 mesh.userData.keepMaps=true;mesh.frustumCulled=false;scene.add(mesh);
 const o=new T.Object3D();
 return {dispose:()=>rt.dispose(),draw(s,time,camera,hide){
  mesh.count=0;
  const n=Math.min(sim.config.waves[s.stage]-s.issued,24);
  if(!n||hide||s.mode!=='active'||camera.position.z< -450)return;
  const lake=s.site===3,wide=lake?6:12;
  for(let j=0;j<n;j++){
   const r=Math.floor(j/wide),side=(j%2?1:-1),i=Math.floor(j%wide/2);
   const x=side*((lake?22:117)+i*(lake?43:53)+8*(r%2)),z=(lake?-390:-433)-r*(lake?32:53)+7*sin(time*1.46+j);
   const d=Math.hypot(sim.game.h.x-x,sim.game.h.z-z);
   if(d<168)continue;
   o.position.set(x,40+1.35*sin(time*4+j*3.72),z);
   o.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z);
   o.scale.setScalar((.93+.055*cos(j))*T.MathUtils.smoothstep(d,168,274));o.updateMatrix();
   mesh.setMatrixAt(mesh.count++,o.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true
 }}
}
