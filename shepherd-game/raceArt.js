import * as T from './three.module.js';
const tau=Math.PI*2;
export function courseArt(scene,points) {
 const root=new T.Group(),cloths=[],geos=new Set(),mats=new Set();
 scene.add(root);
 const tex=document.createElement('canvas');tex.width=256;tex.height=128;
 const c=tex.getContext('2d');
 c.fillStyle='#ece2cd';c.fillRect(0,0,256,128);
 for(let x=0;x<256;x+=2){c.fillStyle='rgba(56,33,15,.17)';c.fillRect(x,0,1,128)}
 for(let y=0;y<128;y+=2){c.fillStyle='rgba(86,57,32,.15)';c.fillRect(0,y,256,1)}
 for(let y of [6,10,115,119]){
   c.fillStyle='#ffe6ae';c.fillRect(0,y,256,2);
 }
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;
 function mat(color,cloth=false){
  const m=new T.MeshStandardMaterial({color,roughness:.88,side:cloth?T.DoubleSide:T.FrontSide,map:cloth?map:null});mats.add(m);return m
 }
 function attach(parent,g,m,x,y,z){
  const mesh=new T.Mesh(g,m);geos.add(g);parent.add(mesh);mesh.position.set(x,y,z);mesh.receiveShadow=true;return mesh;
 }
 const wood=mat(0x76452b),cord=mat(0xd3a165),red=mat(0xaf3823,true),teal=mat(0x13b5ae,true),dim=mat(0x677974,true);
 const pole=new T.CylinderGeometry(1.3,2.15,97,7),lash=new T.CylinderGeometry(2.17,2.18,4,9);
 const tag=new T.PlaneGeometry(26,40,6,10),finish=new T.PlaneGeometry(102,20,22,3);
 for(let j=0;j<tag.attributes.position.count;j++){
  const p=tag.attributes.position;
  if(p.getY(j)<-19)p.setY(j,-20+Math.abs(p.getX(j))*.52+Math.sin(j*2)*1.6)
 }
 // Cloth geometries are shared across the entire route.
 const bases=[tag,finish].map(g=>g.attributes.position.array.slice());
 const gates=points.map((p,j)=>{
  const group=new T.Group();root.add(group);group.position.copy(p);
  const prev=points[Math.max(0,j-1)],end=j===points.length-1;
  group.rotation.y=Math.atan2(p.x-prev.x,p.z-prev.z);
  if(!j)return group;
  const flags=[];
  for(const x of [-51,51]){
   attach(group,pole,wood,x,46,0);
   for(const y of [48,91])attach(group,lash,cord,x,y,0);
   flags.push(attach(group,tag,end?red:dim,x+Math.sign(x)*13,70,0));
  }
  if(end)attach(group,finish,red,0,87,0);
  cloths[j]=flags;
  return group;
 });
 const arrow=new T.Group();root.add(arrow);
 const ruby=new T.MeshBasicMaterial({color:0xff2716,transparent:true,opacity:.88,toneMapped:false,depthTest:false,depthWrite:false});
 mats.add(ruby);
 attach(arrow,new T.ConeGeometry(13,17,6),ruby,0,-8,0).rotation.z=Math.PI;
 attach(arrow,new T.CylinderGeometry(4.6,4.6,15,8),ruby,0,7,0);
 arrow.children.forEach(mesh=>mesh.renderOrder=999);
 const halo=attach(arrow,new T.TorusGeometry(14,.65,6,28),cord,0,0,0);halo.rotation.x=Math.PI/2;
 let last=-1,stamp=-1;
 return {
  frame(id,t,eye){
   if(id!==last){
    for(let j=1;j<gates.length;j++){
     const material=j<id?dim:j===gates.length-1?red:teal;
     for(const flag of cloths[j])flag.material=material;
    }
    last=id;
   }
   arrow.visible=!!points[id];
   if(arrow.visible){
    arrow.position.copy(points[id]);arrow.position.y+=119+7*Math.sin(t*3.4);
    arrow.scale.setScalar(T.MathUtils.clamp(eye.distanceTo(points[id])/400,.75,2.8));
    arrow.rotation.y=t*1.6;
   }
   for(let j=1;j<gates.length;j++)gates[j].visible=j>=id-1&&j<=id+2&&eye.distanceToSquared(points[j])<1050*1050;
   if(t-stamp<.045)return;
   stamp=t;
   [tag,finish].forEach((g,k)=>{
    const p=g.attributes.position,base=bases[k];
    for(let j=0;j<p.count;j++){
     const x=base[j*3],y=base[j*3+1];
     const s=k?Math.cos(x*.03):(.52-y/40);
     p.setZ(j,s*(3.5*Math.sin(x*.19+y*.1+t*4)+2*Math.sin(y*.35-t*3)));
    }
    p.needsUpdate=true;g.computeVertexNormals();
   });
  },
  dispose(){root.removeFromParent();geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());map.dispose()}
 };
}

// Temporarily take over the actual residents, retaining the pose for their return.
export function borrow(actor,shoes=false){
 const data=actor.userData,model=data.importedModel||actor;
 const pos=actor.position.clone(),rotation=actor.rotation.clone(),show=actor.visible,visible=model.visible;
 const bones=[],rig={},sandals=[];
 model.traverse(b=>{if(b.isBone){rig[b.name]=b;bones.push([b,b.quaternion.clone()])}});
 actor.visible=model.visible=true;
 if(shoes)for(const side of ['L','R']){
  const foot=rig[side+'_Foot'],toe=rig[side+'_ToeBase'];if(!foot)continue;
  const s=new T.Group();actor.add(s);
  const leather=new T.MeshStandardMaterial({color:0x5a301d,roughness:.81});
  for(let i=0;i<3;i++){
   const part=new T.Mesh(new T.SphereGeometry(1,10,6),leather);
   part.scale.set(3.15,i?1.1:1.35,i?1.08:5.8);
   part.position.set(0,i?1.6:0,i===1?-2:i?2:0);s.add(part);
  }
  sandals.push({s,foot,toe,leather,p:new T.Vector3()});
 }
 function reset(){for(const [b,q] of bones)b.quaternion.copy(q)}
 function pose(mode,phase,effort=0){
  reset();
  const stride=Math.sin(phase),sway=Math.cos(phase);
  const tilt=(name,x,z=0)=>{const b=rig[name];if(b){b.rotateX(x);if(z)b.rotateZ(z)}};
  const run=mode==='run',up=mode==='climb',jump=mode==='jump';
  for(const side of ['L','R']){
   const k=side==='L'?1:-1,a=stride*k;
   if(run||up||jump){
    tilt(side+'_Thigh',jump?.5+k*.43:up?.69+a*.56:a*.8+.15);
    tilt(side+'_Calf',jump?-.65:up?-.74:-Math.max(0,k*sway)*1.1);
    tilt(side+'_Upperarm',up?2.36-a*.6:jump?1.1-k*.45:-a*.88, jump?.42*k:0);
    tilt(side+'_Forearm',up?.42:1.05);
   }else if(mode==='slip'){
    tilt(side+'_Upperarm',1.05+a*.62,k*1.1);tilt(side+'_Thigh',.7-k*.42);tilt(side+'_Calf',-.8);
   }else if(mode==='cheer'||mode==='win'){
    tilt(side+'_Upperarm',mode==='win'?2.75:1.3,k*(mode==='win'?.32:.2));
    tilt(side+'_Forearm',.72,k*(.5+stride*.24));
   }else if(mode==='prepare')tilt(side+'_Thigh',.16+a*.14);
  }
  tilt('Spine01',mode==='slip'?.38:run?-.24:up?-.1:mode==='rest'?-.58:mode==='prepare'?-.28:0);
  if(effort){tilt('R_Upperarm',1.48*effort,-.28*effort);tilt('R_Forearm',.4*effort);tilt('Spine01',-.36*effort)}
  for(const {s,p,foot,toe} of sandals){
    foot.getWorldPosition(p);actor.worldToLocal(p);s.position.copy(p);
    if(toe){toe.getWorldPosition(p);actor.worldToLocal(p);s.position.lerp(p,.55)}
    s.position.y=1.35;
  }
 }
 return {actor,pose,restore(){
  reset();actor.position.copy(pos);actor.rotation.copy(rotation);
  actor.visible=show;model.visible=visible;
  for(const {s,leather} of sandals){s.removeFromParent();s.children.forEach(p=>p.geometry.dispose());leather.dispose()}
 }};
}

export function trumpet(ctx,out,step){
 if(!ctx||!out||ctx.state!=='running')return;
 const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),now=ctx.currentTime;
 const f=step==='go'?440:step==='end'?523:step==='gate'?700:294;
 const length=step==='gate'?.09:step==='go'||step==='end'?.52:.13;
 osc.type='sawtooth';osc.frequency.setValueAtTime(f*.93,now);osc.frequency.exponentialRampToValueAtTime(f,now+.03);
 filter.frequency.value=f*2.5;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.048,now+.017);gain.gain.exponentialRampToValueAtTime(.0001,now+length);
 osc.connect(filter).connect(gain).connect(out);osc.start();osc.stop(now+length+.01)
}
