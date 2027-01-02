import * as T from './three.module.js';
import {elevation,dist,river,clamp} from './tirza.js?v=3.49.0';
import {guardLine,soldier,ranks} from './frontView.js?v=3.49.0';
import {effects,radiance} from './warArt.js?v=3.49.0';
import {missionArt,prepareProps} from './missionArt.js?v=3.49.0';
import {posture} from './warMoves.js?v=3.48.3';
import {kit,loaves} from './frontKit.js?v=3.48.3';
import {band} from './warBand.js?v=3.48.3';
import {release} from './warrior.js?v=3.48.3';
import {CamelRig} from './CamelRig.js?v=3.25.0';
const {sin,cos,min,max,PI,abs,floor}=Math,U=40;
const step=()=>new Promise(requestAnimationFrame);
const earth=(x,z)=>elevation(x/U,z/U)*U;
const mat=(color,extra)=>new T.MeshStandardMaterial({color,roughness:.88,...extra});
const vec=(...v)=>new T.Vector3(...v);
function put(scene,geo,material,x,y,z){
 const mesh=new T.Mesh(geo,material);scene.add(mesh);mesh.position.set(x,y,z);return mesh
}
async function valley(scene,sim){
 const map=await new T.TextureLoader().loadAsync('./assets/terrain/judean_wilderness_diffuse_2k.jpg');
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const land=mat(0xffffff,{map,vertexColors:true});
 // Tiles keep the full terrain resident. No geometry rebuild on a long ride.
 for(let row=-4;row<4;row++){
  for(let col=-7;col<7;col++){
   const g=new T.PlaneGeometry(8000,8000,64,64).rotateX(-PI/2),p=g.attributes.position,uv=g.attributes.uv,colors=[];
   const x0=(col+.5)*200,z0=(row+.5)*200,c=new T.Color();
   for(let j=0;j<p.count;j++){
    const x=x0+p.getX(j)/U,z=z0+p.getZ(j)/U;
    p.setY(j,elevation(x,z)*U);uv.setXY(j,x/11,z/11);
    const path=Math.min(abs(z-28-9*sin(x*.014)),abs(z-394-38*sin(x*.008)),abs(x+.54*z));
    const grass=clamp((path-3)*.13,0,1)*clamp((abs(x-river(z))-20)/13,0,1);
    const a=.5+.18*sin(z*.14+x*.17)+.24*cos(.066*x-.021*z);
    c.setRGB(1.23-.53*grass*a,1.13+.26*grass,.93-.47*grass*a);
    colors.push(c.r,c.g,c.b)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
   put(scene,g,land,x0*U,0,z0*U)
  }
  await step()
 }
 const water=put(scene,new T.PlaneGeometry(U*236,U*1690,1,290).rotateX(-PI/2),mat(0x298a91,{roughness:.19,metalness:.18}),0,0,0);
 const p=water.geometry.attributes.position;
 for(let j=0;j<p.count;j++)p.setX(j,p.getX(j)+U*river(p.getZ(j)/U));
 water.geometry.computeBoundingSphere();
 let seed=62349;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const o=new T.Object3D();
 // Keep original scenery transforms immutable. Compact only the cells inside
 // the haze every 24 m, independent of the camera heading. No geometry churn.
 const scenery=[];
 function batch(geometry,m,count){
  const b=new T.InstancedMesh(geometry,m,count);scene.add(b);b.count=0;b.frustumCulled=false;
  const cells=new Map();scenery.push({b,cells});
  return (x,y,z,w,h,d,turn=0,lean=0)=>{
   o.position.set(x*U,y*U,z*U);o.scale.set(w*U,h*U,d*U);o.rotation.set(lean,turn,0);o.updateMatrix();
   const col=floor(x/48),row=floor(z/48),id=col+row*1000;
   if(!cells.has(id))cells.set(id,{x:col*48+24,z:row*48+24,matrices:[]});
   cells.get(id).matrices.push(o.matrix.clone())
  }
 }
 let anchorX=Infinity,anchorZ=Infinity;
 function stream(h){
  if((anchorX-h.x)**2+(anchorZ-h.z)**2<24**2)return;
  anchorX=h.x;anchorZ=h.z;
  for(const {b,cells} of scenery){
   b.count=0;
   for(const cell of cells.values()){
    if((cell.x-anchorX)**2+(cell.z-anchorZ)**2>350**2)continue;
    for(const m of cell.matrices)b.setMatrixAt(b.count++,m)
   }
   b.instanceMatrix.clearUpdateRanges();b.instanceMatrix.addUpdateRange(0,b.count*16);b.instanceMatrix.needsUpdate=true
  }
 }
 const crown=batch(new T.IcosahedronGeometry(1,1),mat(0x747433,{map}),4200);
 const bough=batch(new T.CylinderGeometry(.51,1,1,7),mat(0x76462e),4200);
 const rock=batch(new T.DodecahedronGeometry(1,0),mat(0xb89e85,{map}),3600);
 const shade=batch(new T.CircleGeometry(1,12),new T.MeshBasicMaterial({color:0x412901,transparent:true,opacity:.23,depthWrite:false}),1500);
 for(let j=0;j<700;j++){
  const x=random()*2590-1295,z=random()*1590-795,y=elevation(x,z);
  if(y<2||abs(z-32)<7||sim.sites.some(s=>dist(s,{x,z})<12))continue;
  const size=.55+random()*.75;
  bough(x,y+1.45*size,z,.27*size,3.55*size,.27*size,j,.14);
  for(let k=0;k<5;k++){
   const a=j+k*1.257;
   bough(x+.94*size*sin(a),y+2.9*size,z+.94*size*cos(a),.13,2.8*size,.13,a,.87);
   crown(x+1.84*size*sin(a),y+(3.66+random())*size,z+1.84*size*cos(a),2.25*size,1.02*size,2.44*size,a)
  }
  shade(x,y+.07,z,3.7*size,3.2*size,1,0,-PI/2)
 }
 for(let j=0;j<3600;j++){
  const x=random()*2590-1295,z=random()*1590-795;
  const h=.08+random()**4*(abs(z)>545?2.4:.51);
  rock(x,elevation(x,z)-h*.28,z,h*1.6,h,h*1.1,j,j*.41)
 }
 // Wind-swept blade clusters share a single buffer; wrap only at the fog edge.
 const blades=[],colors=[];
 for(let j=0;j<3200;j++){
  const x=random()*84-42,z=random()*84-42;
  for(let k=0;k<7;k++){
   const a=k*2.41,w=.014+random()*.038,h=.11+random()*.33,X=x+.15*sin(a),Z=z+.15*cos(a);
   blades.push(X-w,0,Z-w*cos(a),X+w,0,Z+w*cos(a),X+.1*sin(a),h,Z+.13*cos(a));
   colors.push(.19,.16,.027,.22,.27,.03,.58,.52,.13)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(blades,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const grass=put(scene,g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),0,0,0);grass.scale.setScalar(U);grass.frustumCulled=false;
 const gp=g.attributes.position,roots=new Float32Array(gp.count/21);
 let prevX,prevZ;
 function pasture(h){
  const X=Math.round(h.x/6)*6,Z=Math.round(h.z/6)*6;
  if(X===prevX&&Z===prevZ)return;prevX=X;prevZ=Z;
  for(let j=0;j<roots.length;j++){
   const i=j*21,ox=blades[i*3],oz=blades[i*3+2];
   const x=ox+84*Math.round((X-ox)/84),z=oz+84*Math.round((Z-oz)/84);
   if(gp.getX(i)===Math.fround(x)&&gp.getZ(i)===Math.fround(z)&&roots[j])continue;
   const y=abs(z-28-9*sin(x*.014))<3.2||abs(x-river(z))<22?-15:elevation(x,z)-.04;
   roots[j]=y;
   for(let n=i;n<i+21;n++)gp.setXYZ(n,x+blades[n*3]-ox,y+blades[n*3+1],z+blades[n*3+2]-oz)
  }
  gp.needsUpdate=true
 }
 const flames=new T.InstancedMesh(new T.PlaneGeometry(1,1).translate(0,.5,0),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;void main(){float f=pow(max(0.,1.-abs(2.*p.x-1.)-p.y*.83),2.)*(1.-p.y);gl_FragColor=vec4(.016,.37,1.,f*.93);}'
 }),8*100);flames.frustumCulled=false;scene.add(flames);
 const flags=[],wood=mat(0x664224),cloth=mat(0xc5a777,{map,side:T.DoubleSide});
 for(const s of sim.sites){
  const x=s.x*U,z=s.z*U,y=earth(x,z);
  const pole=put(scene,new T.CylinderGeometry(1.7,3.1,205,9),wood,x,y+100,z);
  pole.name=s.key;
  const flag=put(scene,new T.PlaneGeometry(88,54,12,3),mat(0x822312,{side:T.DoubleSide}),x+44,y+164,z);
  const ring=radiance(scene,new T.PlaneGeometry(1,1,42,42).rotateX(-PI/2));
  ring.position.set(x,2,z);ring.scale.set(620,1,620);
  const v=ring.geometry.attributes.position;
  for(let j=0;j<v.count;j++)v.setY(j,earth(x+620*v.getX(j),z+620*v.getZ(j)));
  ring.geometry.computeBoundingSphere();
  flags.push({s,ring,flag});
  for(let j=0;j<(s.id===0||s.id>5?12:3);j++){
   const a=j*2.4,r=15+j*2.1,tx=x+U*r*cos(a),tz=z+U*r*sin(a),ty=earth(tx,tz);
   const roof=new T.CylinderGeometry(28,131,105,4,1,true).rotateY(PI/4).scale(1.31,1,1);
   put(scene,roof,cloth,tx,ty+45,tz).rotation.y=-a;
   put(scene,new T.CylinderGeometry(2,3,129,6),wood,tx,ty+57,tz)
  }
 }
 return (t,h)=>{
  stream(h);pasture(h);water.position.y=sin(t*1.9)*1.5;
  flames.count=0;
  for(const {s,ring,flag} of flags){
   const near=dist(s,h)<206;ring.visible=s.ours&&near;flag.visible=near;
   if(!near)continue;
   ring.material.uniforms.age.value=.52+.14*sin(4.2*t);
   if(s.ours&&dist(s,h)<52){
    for(let j=0;j<96;j++){
     const a=PI*2*j/96,x=s.x*U+224*cos(a),z=s.z*U+224*sin(a);
     o.position.set(x,earth(x,z)+1.8,z);o.rotation.set(.14*sin(t*8+j),-a-PI/2,.2*sin(t*7+j*2));
     o.scale.set(28,31+15*sin(7*t+j*1.6)+12*cos(j*4.2+4*t),1);o.updateMatrix();flames.setMatrixAt(flames.count++,o.matrix)
    }
   }
   flag.material.color.setHex(s.ours?0x165bcf:0x9e3217);
   const p=flag.geometry.attributes.position;
   for(let j=0;j<p.count;j++)p.setZ(j,(44+p.getX(j))*.15*sin(p.getX(j)*.11+t*5+p.getY(j)*.022));
   p.needsUpdate=true
  }
  if(flames.count)flames.instanceMatrix.needsUpdate=true
 }
}
function formation(scene,env,team){
 const root=new T.Group();scene.add(root);
 const seats=18,allied=12,uniform=kit(root,team,false,40);
 const army=band(root,env.models,uniform,env.rankIndices,40),guards=guardLine(scene,env.guard,40);
 const units={s:{guards:[]},game:{h:{},foes:[{color:new T.Color(0xffffff),kind:1,face:0,id:1,flash:0}]},actorList:{length:900}};
 const crowd=ranks(scene,env,units,root,army,guards,seats,allied);
 const foes=units.game.foes,allies=units.s.guards;
 return {foes,allies,draw(camera,t,h,tight){
  crowd.tight=tight;units.game.h.x=U*h.x;units.game.h.z=U*h.z;
  crowd.draw(camera,false);guards.begin();
  for(const a of crowd.allies){
   const g=guards.model,charge=a.swing?sin(a.swing*PI):0;
   g.position.set(a.x,a.ground,a.z);g.rotation.set(a.down?1.51:.17*charge,a.yaw,0,'YXZ');
   g.userData.pose?.(a.run?sin(a.step):0,.78,charge*2);guards.append()
  }
  guards.end();army.draw(crowd.close,camera,t)
 },dispose(){guards.dispose();crowd.dispose();for(const p of army.pools)p.vat.dispose()}}
}
// The guard's skin, shield hand, spear rig and face are retained. Replace
// the blue cloth with Philistine teal and fit the army's crested cap and scales.
async function champion(scene,guard){
 const g=soldier(guard,77,true);g.name='Goliath';g.scale.setScalar(3);scene.add(g);
 const mail=g.getObjectByProperty('isMesh',true).material;
 const base=mail.onBeforeCompile;
 const emblem=await new T.TextureLoader().loadAsync('./assets/ui/front-pel.webp');
 emblem.colorSpace=T.SRGBColorSpace;mail.userData.emblem=emblem;mail.addEventListener('dispose',()=>emblem.dispose());
 mail.onBeforeCompile=function(shader,r){
  base.call(this,shader,r);
  shader.uniforms.philistine={value:emblem};
  shader.vertexShader='varying float shieldFace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shieldFace=guardWeight.z;');
  shader.fragmentShader='uniform sampler2D philistine;varying float shieldFace;\n'+shader.fragmentShader.replace('#include <map_fragment>',
  '#include <map_fragment>\n float cloth=step(diffuseColor.r*1.06,diffuseColor.b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.023,.29,.233)*(.4+diffuseColor.b),cloth*.92);vec2 arm=vec2(dot(restFace.xz-vec2(26.,10.),vec2(.72,-.694)),restFace.y-58.);float mask=smoothstep(.48,.94,shieldFace)*(1.-smoothstep(21.5,24.,length(arm)));diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(philistine,arm/51.+.5).rgb,mask);')
 };mail.customProgramCacheKey=()=> 'tirza-giant';
 const outfit=new T.Group();g.add(outfit);
 const uniform=kit(outfit,'pel',false,1),palette=new Float32Array(16*11),matrix=new T.Matrix4();
 for(let j=0;j<11;j++)matrix.toArray(palette,j*16);
 matrix.makeScale(1.08,.955,1.14);matrix.setPosition(0,-1,0);
 uniform.begin();uniform.place({boss:true,height:1,yaw:0},matrix,palette,0);uniform.end();
 // Keep the guard's animated spear and shield, not a second static pair.
 outfit.children.forEach((m,j)=>{if(j!==4&&j!==5)m.visible=false});
 g.getObjectByProperty('isMesh',true).addEventListener('removed',()=>mail.dispose());
 return (a,t)=>{
  if(t===null){mail.dispose();return}
  g.visible=!!a;if(!a)return;
  const u=a.unit,p=u.wind?1-u.wind/1.42:0,wind=sin(PI*min(1,p/.59)),strike=sin(PI*clamp((p-.52)/.59,0,1));
  g.position.set(a.x,a.ground,a.z);g.rotation.set(a.down?1.49:.38*strike-.26*wind,a.yaw+wind*1.15-strike*1.36,.045*sin(t*3),'YXZ');
  g.userData.pose?.(u.run?sin(u.step):.18*sin(t*3),.78-.46*wind,2.6*strike-.45*wind)
 }
}
export async function panorama(env,sim){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,innerWidth/innerHeight,2,15900);
 const {renderer,hero,campaignMod}=env,{state,h,sites}=sim;
 const sun=new T.DirectionalLight(0xffe5bd,2.1),hemi=new T.HemisphereLight(0xe9f5ff,0xb59974,1.72);
 scene.add(sun,hemi);sun.position.set(-2,4,2);
 scene.background=new T.Color(0xd2ded8);scene.fog=new T.FogExp2(0xd2ded8,.000177);
 const [rank,_,props,land]=await Promise.all([campaignMod.preload(1),campaignMod.preload(2),prepareProps(false),valley(scene,sim)]);
 env.rankIndices=rank[1];env.propMaps=props;
 const columns=[];
 for(const team of ['bab','pel']){columns.push(formation(scene,env,team));await step()}
 const giant=await champion(scene,env.guard),fx=effects(scene,earth),food=loaves(scene,false);
 const convoy=missionArt(scene,{...env,land:{floor:earth},procession:()=>sim.carts.map(c=>({...c,kind:'cart',x:c.x*U,z:c.z*U,travel:c.travel*U,
  speed:state.time>252&&c.travel<790&&!c.hit?1:0,deck:0}))},{s:{site:1}},soldier);
 const camel=new CamelRig({mobile:false});camel.scale.setScalar(U);scene.add(camel);
 const missiles=new T.InstancedMesh(new T.SphereGeometry(1,6,4),mat(0x473023),48);missiles.frustumCulled=false;scene.add(missiles);
 const obj=new T.Object3D();
 const old={p:hero.position.clone(),r:hero.rotation.clone(),visible:hero.visible,parent:hero.parent,staff:hero.userData.staff.visible};
 const d=hero.userData,body=d.bodyRoot;
 const actors=[],cache=[],pupil=vec(),seat=vec(),at=vec(),dusty=new T.Color(0xeacbb2),tints=[0xfffffe,0xefe9d6,0xf2dfc9].map(c=>new T.Color(c));
 const estimate=new T.Frustum(),sphere=new T.Sphere(),vp=new T.Matrix4(),visible=[];
 const sky=put(scene,new T.SphereGeometry(14400,28,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 ray;void main(){vec3 n=normalize(ray);float k=smoothstep(-.06,.46,n.y);vec3 c=mix(vec3(.79,.866,.86),vec3(.26,.52,.75),k);float glow=pow(max(0.,dot(n,normalize(vec3(.78,.31,.42)))),28.);gl_FragColor=vec4(c+vec3(.27,.18,.06)*glow,1.);}'
 }),0,0,0);
 sky.renderOrder=-2;
 let shake=0,zoom=1;
 function setActor(u){
  const a=cache[u.id]??={unit:u,kind:u.role==='shield'?1:u.role==='pike'?2:0,face:(u.k%5)/5,signal:0,y:0,
   color:tints[u.id%3],width:1,depth:1,height:1,boss:u.boss,flag:u.captain||u.boss};
  const s=u.s,blend=!s.local&&s.run?clamp(1-2*(state.time-s.marched),0,1):0;
  a.x=U*(u.x+((s.lastX??s.x)-s.x)*blend);
  a.z=U*(u.z+((s.lastZ??s.z)-s.z)*blend);
  a.ground=earth(a.x,a.z);a.yaw=u.yaw;
  a.width=a.height=a.depth=u.giant?3:u.boss?1.23:u.captain?1.1:1;
  a.step=u.step+(u.s.local?0:state.time*8);a.run=u.run;
  a.down=!u.hp;a.swing=u.wind>0?1-u.wind/(u.giant?1.42:u.boss?.98:.48):0;
  a.flash=u.flash*4;a.clip=a.down?'flat':u.stun>0?'recoil':u.wind?u.boss?'sweep':'thrust':a.run?'run':'guard';
  a.mode=u.wind?'strike':'move';a.phase=u.wind?a.swing:a.down?.99:(a.step/(2*PI))%1;
  return a
 }
 function drawRanks(t,tight){
  actors.length=visible.length=0;
  for(const l of columns)l.allies.length=l.foes.length=0;
  estimate.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const s of sim.squads){
   if(!s.n&&!s.local)continue;
   const d=dist(s,h);
   if(d>295)continue;
   if(d>68){
    sphere.center.set(s.x*U,earth(s.x*U,s.z*U),s.z*U);sphere.radius=U*27;
    if(!estimate.intersectsSphere(sphere))continue
   }
   for(const u of s.men){
    if(!u.hp&&!(u.fall>0))continue;
    u.dist=(h.x-u.x)**2+(h.z-u.z)**2;
    if(u.dist>300**2)continue;
    sphere.center.set(u.x*U,earth(u.x*U,u.z*U)+42,u.z*U);sphere.radius=u.giant?240:91;
    if(estimate.intersectsSphere(sphere))visible.push(u)
   }
  }
  visible.sort((a,b)=>a.dist-b.dist);
  let champion=null;
  for(let j=0;j<visible.length&&j<(tight?420:656);j++){
   const u=visible[j],a=setActor(u);
   actors.push(a);
   if(u.giant){champion=a;continue}
   const list=u.ally?columns[0].allies:columns[u.team].foes;
   a.id=list.length;list.push(a)
  }
  giant(champion,t);
  for(const c of columns)c.draw(camera,t,h,tight)
 }
 function draw(dt,yaw,pitch,tight){
  const t=state.time,c=state.camel;
  const dusk=clamp((t-1100)/1900,0,1);
  scene.fog.color.setHex(0xcbdedc).lerp(dusty,dusk);scene.background.copy(scene.fog.color);
  sun.color.setHex(0xffe2ba).lerp(new T.Color(0xff9552),dusk);sun.intensity=2.01-.4*dusk;
  land(t,h);
  camel.visible=h.mounted||dist(h,c)<105;
  if(camel.visible){
   camel.position.set(c.x*U,earth(c.x*U,c.z*U),c.z*U);camel.rotation.y=c.yaw-PI/2;
   camel.updateProceduralGait(c.speed||0,0,dt,earth)
  }
  posture(h,t);
  const x=h.x*U,z=h.z*U,y=earth(x,z);
  hero.position.set(x,y+30+h.y,z);hero.rotation.set(0,h.yaw+h.turn,0);
  body.position.set(0,d.bodyBaseY,0);body.rotation.set(0,0,0);
  d.restoreFallPose?.();d.updateLocomotionAnimation?.(dt,h.moving&&!h.mounted,h.moving&&!h.mounted);
  if(h.guard){h.pose.yaw=-.12;h.pose.lift=1.38;h.pose.swing=true}
  body.userData.warPose(h.pose);
  if(h.mounted){
   body.position.copy(hero.worldToLocal(camel.saddleSocket.getWorldPosition(seat)));body.position.y+=2;
   body.rotation.set(-camel.body.rotation.z*.66+.1*camel.gallop,camel.chest.rotation.y,camel.body.rotation.x*.75);
   if(!h.attack)d.poseJump?.(0,1,0,true)
  }
  const faceGiant=sim.bosses[1].hp&&dist(h,sim.bosses[1])<15;
  const radius=(h.mounted?365:278)*zoom;
  at.set(x,y+(h.mounted?115:54)+(faceGiant?clamp((15-dist(h,sim.bosses[1]))/7,0,1)*44:0),z);
  pupil.set(x-radius*sin(yaw)*cos(pitch),at.y+sin(pitch)*radius,z-radius*cos(yaw)*cos(pitch));
  pupil.y=max(pupil.y,earth(pupil.x,pupil.z)+48);
  shake=max(0,shake-dt*2.6);
  sky.position.copy(pupil);camera.position.copy(pupil);at.x+=shake*4*sin(t*59);at.y+=shake*3*cos(t*51);camera.lookAt(at);camera.updateMatrixWorld();
  drawRanks(t,tight);
  convoy(state,t,camera);
  food(state.bread.map(b=>({...b,x:b.x*U,z:b.z*U,ground:earth(b.x*U,b.z*U)})),t,camera);
  missiles.count=0;
  for(const shot of sim.shots){
   const f=1-shot.life/.31,b=shot.to;
   obj.position.set(U*(shot.x+(b.x-shot.x)*f),0,U*(shot.z+(b.z-shot.z)*f));
   obj.position.y=earth(obj.position.x,obj.position.z)+49+110*f*(1-f);
   obj.scale.set(1.9,1.9,shot.team===2?2.5:15);obj.rotation.y=Math.atan2(b.x-shot.x,b.z-shot.z);obj.updateMatrix();
   missiles.setMatrixAt(missiles.count++,obj.matrix)
  }
  if(missiles.count)missiles.instanceMatrix.needsUpdate=true;
  actors.push({x,z,ground:y,yaw:h.yaw});
  fx.frame(dt,actors,d.staff,h.attack,camera,[camel]);renderer.render(scene,camera)
 }
 function destroy(){
  hero.removeFromParent();old.parent?.add(hero);hero.position.copy(old.p);hero.rotation.copy(old.r);hero.visible=old.visible;
  d.restoreFallPose?.();body.position.set(0,d.bodyBaseY,0);body.rotation.set(0,0,0);d.staff.visible=old.staff;
  camel.removeFromParent();camel.dispose();giant(null,null);convoy.dispose();
  for(const col of columns)col.dispose();release(scene)
 }
 scene.add(hero);hero.visible=true;d.staff.visible=true;
 return {draw,destroy,camera,scene,actors,zoom(v){zoom=clamp(zoom+v,.7,1.82)},tremor(power){shake=max(power,shake)},
  strike(a){
   const x=h.x*U,z=h.z*U;
   if(a.name==='homer')fx.sweep(x,z);
   else if(a.ult)fx.slam(x,z,true);
   else fx.burst(x+sin(h.yaw)*75,22,z+cos(h.yaw)*75,.48)
  },blast(s){fx.slam(s.x*U,s.z*U,true)}
 }
}
