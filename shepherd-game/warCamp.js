import * as T from './three.module.js';
export function tr(ko,en,he){
 const l=window.ShepherdI18n?.getLanguage?.();
 return l==='he'?he:l==='en'?en:ko;
}
export const title=()=>tr('광야의 용사','Warrior of the Wilderness','גיבור המדבר');
export function smokeMap(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d');
 for(let i=0;i<95;i++){
  const a=i*2.4,r=37*Math.sqrt(i/95),x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,w=10+Math.random()*16;
  const p=g.createRadialGradient(x,y,0,x,y,w);
  p.addColorStop(0,'rgba(255,255,255,.28)');p.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=p;g.fillRect(x-w,y-w,2*w,2*w);
 }
 return new T.CanvasTexture(c);
}
// Use the existing camp's reduced mesh with the main tent's woven PBR maps.
import {mergeGeometries} from './BufferGeometryUtils.js';
import {GLTFLoader} from './GLTFLoader.js';
let shelter;
export function campAsset(){
 if(!shelter)shelter=new GLTFLoader().loadAsync('./assets/models/mobile/camp_tent_game.glb')
  .catch(()=>new GLTFLoader().loadAsync('./assets/models/camp_tent_game.glb'))
  .then(({scene})=>{
   scene.updateMatrixWorld(true);
   const mesh=scene.getObjectByProperty('isMesh',true),m=mesh.material;
   const g=mesh.geometry,{position,uv,normal}=g.attributes,geom=new T.BufferGeometry();
   const points=[],coords=[],normals=[],v=new T.Vector3(),st=new T.Vector2();
   m.map.updateMatrix();
   for(let j=0;j<position.count;j++){
    v.fromBufferAttribute(position,j).applyMatrix4(mesh.matrixWorld);
    points.push(v.x,v.y,v.z);v.fromBufferAttribute(normal,j).transformDirection(mesh.matrixWorld);
    normals.push(v.x,v.y,v.z);
    st.fromBufferAttribute(uv,j).applyMatrix3(m.map.matrix);
    coords.push(st.x,st.y);
   }
   geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
   geom.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   geom.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
   geom.setIndex(g.index.clone());geom.computeBoundingBox();
   const box=geom.boundingBox,center=box.getCenter(new T.Vector3()),size=box.max.x-box.min.x;
   geom.translate(-center.x,-box.min.y,-center.z).scale(1/size,1/size,1/size);
   for(const tex of new Set([m.map,m.normalMap,m.roughnessMap,m.metalnessMap])){
    if(tex){tex.repeat.set(1,1);tex.offset.set(0,0);tex.updateMatrix()}
   }
   // Bridge the subpixel gaps left by simplification in the four guy lines.
   const parts=[geom];
   for(const sx of [-1,1])for(const sz of [-1,1]){
    const curve=new T.CatmullRomCurve3([[125,0,109],[122,12,106],[112,35,86],[101,67,60],[92,89,35],[76,109,8]].map(
     ([x,y,z])=>new T.Vector3(x*sx,y,z*sz).multiplyScalar(1/260)));
    const line=new T.TubeGeometry(curve,14,1.05/260,6,false);
    let nearest=Infinity,idx=0;
    for(let k=0;k<position.count;k++){
     const d=v.fromBufferAttribute(geom.attributes.position,k).distanceToSquared(curve.points[2]);
     if(d<nearest){idx=k;nearest=d}
    }
    const tex=geom.attributes.uv;
    for(let k=0;k<line.attributes.uv.count;k++)line.attributes.uv.setXY(k,tex.getX(idx),tex.getY(idx));
    parts.push(line);
   }
   return {geom:mergeGeometries(parts),m};
  }).catch(error=>{shelter=null;throw error});
 return shelter;
}
export function awnings(asset,full,where){
 const src=full?.getObjectByProperty('isMesh',true)?.material;
 const m=(src?.map?src:asset.m).clone();
 m.side=T.DoubleSide;m.metalness=0;m.roughness=.94;m.normalScale?.setScalar(.78);
 const huts=new T.InstancedMesh(asset.geom.clone(),m,where.length),o=new T.Object3D();
 huts.userData.keepMaps=true;
 for(let j=0;j<where.length;j++){
  const [x,y,z,angle,size,col]=where[j];
  o.position.set(x,y,z);o.rotation.y=angle;o.scale.setScalar(size);o.updateMatrix();
  huts.setMatrixAt(j,o.matrix);huts.setColorAt(j,new T.Color(col));
 }
 return huts;
}
function groundShade(parent,ground,q,x,z,width,depth){
 const shape=new T.PlaneGeometry(width,depth,12,12).rotateX(-Math.PI/2);
 const pos=shape.attributes.position,colors=[];
 for(let i=0;i<pos.count;i++){
  const dx=pos.getX(i),dz=pos.getZ(i);
  const f=1-T.MathUtils.smoothstep(Math.hypot(dx/width,dz/depth),.18,.5);
  colors.push(.052,.021,.009,f*.64);
  pos.setXYZ(i,x+dx,ground(q.x+x+dx,q.z+z+dz)-q.y+1.15,z+dz);
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,4));
 const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 parent.add(new T.Mesh(shape,material));
}
function placeShelters(camp,ground,asset,full){
 const q=camp.group.position;
 for(const s of [-1,1]){
  const x=s*163,z=-116,size=s>0?226:260,y=ground(q.x+x,q.z+z)-q.y;
  const hut=awnings(asset,full,[[0,0,0,0,1,s>0?0xc2aaa0:0xffecd0]]);
  const geom=hut.geometry,attr=geom.attributes.position,angle=-s*.68;
  geom.scale(size,size,size).rotateY(angle).translate(x,y,z);
  // Sample a small support grid, then seat hems, pegs and guy ropes along the slope.
  const N=12,cell=size*1.6/N,heights=[];
  for(let j=0;j<=N;j++)for(let k=0;k<=N;k++)heights.push(ground(q.x+x+(k-6)*cell,q.z+z+(j-6)*cell)-q.y-y);
  for(let j=0;j<attr.count;j++){
   const u=(attr.getX(j)-x)/cell+6,v=(attr.getZ(j)-z)/cell+6;
   const a=T.MathUtils.clamp(Math.floor(u),0,N-1),b=T.MathUtils.clamp(Math.floor(v),0,N-1),i=a+b*(N+1);
   const tx=T.MathUtils.clamp(u-a,0,1),tz=T.MathUtils.clamp(v-b,0,1);
   const h=(heights[i]*(1-tx)+heights[i+1]*tx)*(1-tz)+(heights[i+N+1]*(1-tx)+heights[i+N+2]*tx)*tz;
   attr.setY(j,attr.getY(j)-4.1-5.6*(1-T.MathUtils.smoothstep(attr.getY(j)-y,0,27))+h*(1-T.MathUtils.smoothstep(attr.getY(j)-y,3,size*.53)));
  }
  geom.computeBoundingSphere();camp.site.add(hut);
  groundShade(camp.site,ground,q,x,z,size*1.33,size*1.1);
 }
}

export function outposts(scene,ground,valid,mobile,full){
 const map=smokeMap(),sites=[];
 const areas=[[4630,2600],[5600,9930],[5434,14698]];
 function choose([sx,sz],old,grid=false){
  const q=new T.Vector3();
  let score=Infinity;
  for(let i=0;i<(grid?169:80);i++){
   const u=grid?i%13/12:Math.random(),v=grid?Math.floor(i/13)/12:Math.random();
   const x=sx+(sz<4000?690+u*1150:-1050+u*1650);
   const z=sz+(sz<4000?340:720)+v*1470;
   if((old&&Math.hypot(x-old.x,z-old.z)<850)||!valid(x,z))continue;
   const y=ground(x,z);
   let slope=0,crest=0;
   for(let k=0;k<8;k++){
    slope=Math.max(slope,Math.abs(y-ground(x+201*Math.cos(k*.7854),z+201*Math.sin(k*.7854))));
    const f=k/8;
    crest=Math.max(crest,ground(x+(sx-x)*f,z+(sz-z)*f)-T.MathUtils.lerp(y+460,ground(sx,sz)+120,f));
   }
   const cost=slope*1.7+crest+Math.random()*14;
   if(cost<score){q.set(x,y,z);score=cost}
  }
  return isFinite(score)?q:null;
 }
 function build(group){
  const site=new T.Group();group.add(site);
  const hearth=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.98}),13);
  const block=new T.Object3D();
  for(let k=0;k<13;k++){
   const a=k*2*Math.PI/13,x=25*Math.sin(a),z=25*Math.cos(a);
   block.position.set(x,ground(group.position.x+x,group.position.z+z)-group.position.y+1.2,z);
   block.rotation.set(.26*Math.sin(k),a,.23*k);block.scale.set(7,4+Math.sin(k),5);block.updateMatrix();
   hearth.setMatrixAt(k,block.matrix);hearth.setColorAt(k,new T.Color(k%2?0x704932:0x584436));
  }
  site.add(hearth);groundShade(site,ground,group.position,0,0,89,89);
  return site;
 }
 for(const area of areas){
  const q=choose(area);if(!q)continue;
  const group=new T.Group();group.position.copy(q);scene.add(group);
  const site=build(group),smoke=[];
  for(let j=0;j<(mobile?9:16);j++){
   const sp=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,color:0x312628}));
   sp.renderOrder=7;smoke.push(sp);group.add(sp);
  }
  const flame=new T.Sprite(new T.SpriteMaterial({map,color:0xff8b22,blending:T.AdditiveBlending,depthWrite:false}));
  flame.position.y=16;flame.scale.set(41,72,1);group.add(flame);
  sites.push({group,site,smoke,flame,area,initial:q,next:null,fade:0});
 }
 // Prepare the small fixed set behind the loading curtain. Keep the lazy
 // path for tutorial worlds or a slow connection, sharing the same promise.
 function prepare(camp){
   const site=camp.site;
   return camp.pending??=campAsset().then(asset=>{
     if(site===camp.site)placeShelters(camp,ground,asset,full());
   }).catch(error=>{
     console.warn('Camp tent unavailable',error);
   });
 }
 // Retain the shared texture maps, sprites and smoke animation. Refit
 // only the meshes which depend on the slope at the new position.
 function disposeSite(site){
   site.removeFromParent();
   for(const m of site.children){
     if(m.isInstancedMesh)m.dispose();
     m.geometry.dispose();m.material.dispose();
   }
 }
 function stage(q){
   const group=new T.Group();group.position.copy(q);
   const replacement={group,site:build(group)};
   prepare(replacement);
   return replacement;
 }
 function move(camp,q){
   const ready=camp.next===q?camp.replacement:null;
   if(!ready&&camp.replacement)disposeSite(camp.replacement.site);
   const replacement=ready||stage(q);
   disposeSite(camp.site);
   camp.group.position.copy(q);camp.group.visible=false;camp.next=camp.replacement=null;camp.fade=0;
   camp.site=replacement.site;camp.group.add(camp.site);
   camp.pending=replacement.pending;camp.flame.material.opacity=1;
 }
 function opacity(camp,alpha){
   camp.flame.material.opacity=alpha;
   for(const m of camp.site.children){
     const mat=m.material;
     if(!mat.transparent){mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true;mat.needsUpdate=true}
     mat.opacity=alpha;
   }
 }
 return {sites,near:null,prepare:()=>Promise.all(sites.map(prepare)),
  record(){return sites.map(c=>{const q=c.next||c.group.position;return [q.x,q.z]})},
  restore(data){
   this.near=null;
   for(const [i,c] of sites.entries()){
     const pair=data?.[i],q=c.initial.clone();
     if(Array.isArray(pair)){
       const [x,z]=pair;
       if(Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x-c.area[0])<2000&&Math.abs(z-c.area[1])<2300&&valid(x,z))q.set(x,ground(x,z),z);
     }
     if(c.next||!q.equals(c.group.position))move(c,q);
   }
  },
  retire(camp){
   if(!camp||camp.next||!sites.includes(camp))return false;
   const q=camp.group.position;
   const next=choose(camp.area,q)||choose(camp.area,q,true);
   if(!next)return false;
   this.near=null;camp.next=next;camp.fade=0;
   // Fit the new site offscreen while the battle result is held. Returning
   // to exploration swaps a group; it no longer rebuilds 17k tent vertices.
   const buildNext=()=>{if(camp.next===next&&!camp.replacement)camp.replacement=stage(next)};
   if(window.requestIdleCallback)window.requestIdleCallback(buildNext,{timeout:260});
   else setTimeout(buildNext,30);
   return true;
  },
  update(p,time,open,dt=1/60){
  this.near=null;
  for(const camp of sites){
   const {group,site,smoke,flame}=camp;
   const q=group.position,gap=Math.hypot(q.x-p.x,q.z-p.z);
   let alpha=1;
   if(camp.next){
    camp.fade+=dt;
    alpha=1-T.MathUtils.smoothstep(camp.fade,.32,1.97);
    if(!alpha){move(camp,camp.next);continue}
    opacity(camp,alpha);
   }
   group.visible=open&&gap<4400;
   if(!group.visible)continue;
   if(gap<3300&&!camp.pending)prepare(camp);
   site.visible=flame.visible=gap<2740;
   if(!camp.next&&gap<210&&Math.abs(q.y-p.y)<140)this.near=camp;
   flame.scale.y=61+Math.sin(time*23)*8;
   for(let k=0;k<smoke.length;k++){
    const f=(time*.078+k/smoke.length)%1,s=78+f*315,sp=smoke[k];
    sp.position.set(f*f*205+f*48*Math.sin(11*f-time),22+f*995,31*f*Math.cos(time+13*f));
    sp.scale.set(s,s*1.35,1);sp.material.opacity=alpha*(1-f)*(mobile?.76:.62)*(.27+.73*T.MathUtils.smoothstep(gap,50,400))*Math.min(1,(4400-gap)/800);
   }
  }
 }};
}
