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
export function tent(canvas,wood){
 const group=new T.Group();
 // Woven strips sag between the posts. The open front faces local +Z.
 const geom=new T.PlaneGeometry(1,1,16,6),v=geom.attributes.position;
 for(let i=0;i<v.count;i++){
  const x=v.getX(i)*2,z=v.getY(i)*2;
  v.setXYZ(i,x*100,97-63*Math.pow(Math.abs(x),.65)+9*z*z+2*Math.sin(16*x+z),70*z);
 }
 geom.computeVertexNormals();group.add(new T.Mesh(geom,canvas));
 for(const x of [-98,0,98])for(const z of [-65,65]){
  const pole=new T.Mesh(new T.CylinderGeometry(2,3,1,6),wood);
  pole.scale.y=x?74:137;pole.position.set(x,pole.scale.y/2-25,z);group.add(pole);
 }
 return group;
}
export function outposts(scene,ground,valid,mobile){
 const map=smokeMap(),wood=new T.MeshStandardMaterial({color:0x533628});
 const cloth=new T.MeshStandardMaterial({color:0x8c4c32,side:T.DoubleSide});
 const hut=tent(cloth,wood),sites=[];
 const d=new T.Object3D();
 for(const [sx,sz] of [[4630,2600],[5600,9930],[5434,14698]]){
  const group=new T.Group();scene.add(group);
  let score=Infinity;
  for(let i=0;i<80;i++){
   const x=sx+(sz<4000?690+Math.random()*1150:-1050+Math.random()*1650);
   const z=sz+(sz<4000?340:720)+Math.random()*1470;
   if(!valid(x,z))continue;
   const y=ground(x,z);
   let slope=0,crest=0;
   for(let k=0;k<8;k++){
    slope=Math.max(slope,Math.abs(y-ground(x+121*Math.cos(k*.7854),z+121*Math.sin(k*.7854))));
    const f=k/8;
    crest=Math.max(crest,ground(x+(sx-x)*f,z+(sz-z)*f)-T.MathUtils.lerp(y+460,ground(sx,sz)+120,f));
   }
   const cost=slope+crest+Math.random()*19;
   if(cost<score){group.position.set(x,y,z);score=cost}
  }
  if(!isFinite(score)){scene.remove(group);continue}
  const site=new T.Group();group.add(site);
  const poles=new T.InstancedMesh(new T.CylinderGeometry(2,3,1,6),wood,12);
  const top=new T.InstancedMesh(hut.children[0].geometry,cloth,2);
  site.add(poles,top);
  for(let j=0;j<2;j++){
   const x=j?118:-118,z=-94;
   hut.position.set(x,ground(group.position.x+x,group.position.z+z)-group.position.y,z);
   hut.rotation.y=j?-.62:.62;hut.updateMatrixWorld(true);top.setMatrixAt(j,hut.matrix);
   for(let k=0;k<6;k++){d.matrix.multiplyMatrices(hut.matrix,hut.children[k+1].matrix);poles.setMatrixAt(j*6+k,d.matrix)}
  }
  const smoke=[];
  for(let j=0;j<(mobile?9:16);j++){
   const sp=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,color:0x312628}));
   sp.renderOrder=7;smoke.push(sp);group.add(sp);
  }
  const flame=new T.Sprite(new T.SpriteMaterial({map,color:0xff8b22,blending:T.AdditiveBlending,depthWrite:false}));
  flame.position.y=16;flame.scale.set(41,72,1);group.add(flame);
  sites.push({group,site,smoke,flame});
 }
 return {sites,near:null,update(p,time,open){
  this.near=null;
  for(const camp of sites){
   const {group,site,smoke,flame}=camp;
   const q=group.position,gap=Math.hypot(q.x-p.x,q.z-p.z);
   group.visible=open&&gap<4400;
   if(!group.visible)continue;
   site.visible=flame.visible=gap<2740;
   if(gap<210&&Math.abs(q.y-p.y)<140)this.near=camp;
   flame.scale.y=61+Math.sin(time*23)*8;
   for(let k=0;k<smoke.length;k++){
    const f=(time*.078+k/smoke.length)%1,s=78+f*315,sp=smoke[k];
    sp.position.set(f*f*205+f*48*Math.sin(11*f-time),22+f*995,31*f*Math.cos(time+13*f));
    sp.scale.set(s,s*1.35,1);sp.material.opacity=(1-f)*(mobile?.76:.62)*(.27+.73*T.MathUtils.smoothstep(gap,50,400))*Math.min(1,(4400-gap)/800);
   }
  }
 }};
}
