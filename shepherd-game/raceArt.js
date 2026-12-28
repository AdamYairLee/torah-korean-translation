import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
export function courseArt(scene,points) {
 const root=new T.Group(),geos=new Set(),mats=new Set();
 scene.add(root);
 const tex=document.createElement('canvas');tex.width=256;tex.height=128;
 const c=tex.getContext('2d');
 c.fillStyle='#ece2cd';c.fillRect(0,0,256,128);
 for(let x=0;x<256;x+=2){c.fillStyle='rgba(56,33,15,.17)';c.fillRect(x,0,1,128)}
 for(let y=0;y<128;y+=2){c.fillStyle='rgba(86,57,32,.15)';c.fillRect(0,y,256,1)}
 for(let y of [6,10,115,119]){
   c.fillStyle='#ffe6ae';c.fillRect(0,y,256,2);
 }
 // Embroidered selvedges, split hem and double woven diamonds.
 c.lineJoin="round";
 for(let i=0;i<256;i+=12){
  c.fillStyle="#7a4926";c.fillRect(i,9,7,2);c.fillRect(i,117,7,2);
 }
 for(let i=0;i<2;i++){
  c.strokeStyle=i?"#fff4c0":"#402e25";c.lineWidth=i?4:7;
  for(let r of [18,27]){
   c.beginPath();c.moveTo(128,59-r);c.lineTo(128+2*r,59);
   c.lineTo(128,59+r);c.lineTo(128-2*r,59);c.closePath();c.stroke();
  }
  for(let x of [23,233]){c.beginPath();c.moveTo(x,19);c.lineTo(x,106);c.stroke()}
 }
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;
 function mat(color,cloth=false){
  const m=new T.MeshStandardMaterial({color,roughness:.88,side:cloth?T.DoubleSide:T.FrontSide,map:cloth?map:null});
  if(cloth){
   m.bumpMap=map;m.bumpScale=.24;
   m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float thread=texture2D(map,vMapUv).g;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.55,.18),smoothstep(.70,.84,thread));`)};
  }
  mats.add(m);return m
 }
 function attach(parent,g,m,x,y,z){
  const mesh=new T.Mesh(g,m);geos.add(g);parent.add(mesh);mesh.position.set(x,y,z);mesh.receiveShadow=true;return mesh;
 }
 const wood=mat(0x76452b),cord=mat(0xd3a165),red=mat(0xaf3823,true),teal=mat(0x13b5ae,true),dim=mat(0x677974,true);
 const pole=new T.CylinderGeometry(1.5,2.18,101,9),lash=new T.CylinderGeometry(2.17,2.18,4,9);
 const tag=new T.PlaneGeometry(30,47,10,12),finish=new T.PlaneGeometry(102,20,22,3);
 for(let j=0;j<tag.attributes.position.count;j++){
  const p=tag.attributes.position;
  const u=p.getX(j)/15,t=.5-p.getY(j)/47;
  p.setY(j,p.getY(j)+t**5*(9*(1-Math.abs(u))+.63*Math.sin(7*u)));
  p.setZ(j,1.15*Math.sin(u*8)+t*.8*Math.cos(u*5));
 }
 // Cloth geometries are shared across the entire route.
 const bases=[tag,finish].map(g=>g.attributes.position.array.slice());
 // Batch the four bindings and both poles into two indexed draws per gate.
 function batch(g,xs,ys){
  const parts=xs.flatMap(x=>ys.map(y=>g.clone().translate(x,y,0)));
  const combined=mergeGeometries(parts);
  parts.forEach(p=>p.dispose());g.dispose();
  return combined;
 }
 const posts=batch(pole,[-51,51],[46]),wraps=batch(lash,[-51,51],[48,91]);
 const finials=mergeGeometries([wraps,...[-1,1].flatMap(s=>[
   new T.SphereGeometry(3.1,9,6).translate(s*51,98,0),
   new T.CylinderGeometry(.85,1.22,33,7).rotateZ(Math.PI/2).translate(s*66,93,0),
   new T.CylinderGeometry(2.45,2.45,2,8).translate(s*51,86,0)])]);
 wraps.dispose();
 const gates=Array.from({length:4},()=>{
  const group=new T.Group();root.add(group);
  attach(group,posts,wood,0,0,0);attach(group,finials,cord,0,0,0);
  const flags=[-66,66].map(x=>attach(group,tag,teal,x,70,0));
  const ribbon=attach(group,finish,red,0,87,0);
  return {group,flags,ribbon};
 });
 function place(id){
  gates.forEach(({group,flags,ribbon},slot)=>{
   const j=id+slot-1,p=points[j];group.visible=!!p&&j>0;
   if(!group.visible)return;
   const prev=points[j-1],end=j===points.length-1;
   group.position.copy(p);group.rotation.y=Math.atan2(p.x-prev.x,p.z-prev.z);
   ribbon.visible=end;
   for(const flag of flags)flag.material=j<id?dim:end?red:teal;
  });
 }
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
   if(id!==last){place(id);last=id}
   arrow.visible=!!points[id];
   if(arrow.visible){
    arrow.position.copy(points[id]);arrow.position.y+=119+7*Math.sin(t*3.4);
    arrow.scale.setScalar(T.MathUtils.clamp(eye.distanceTo(points[id])/400,.75,2.8));
    arrow.rotation.y=t*1.6;
   }

   if(t-stamp<.045)return;
   stamp=t;
   [tag,finish].forEach((g,k)=>{
    const p=g.attributes.position,base=bases[k];
    for(let j=0;j<p.count;j++){
     const x=base[j*3],y=base[j*3+1];
     const s=k?Math.cos(x*.03):(.5-y/47);
     p.setZ(j,base[j*3+2]+s*(3.5*Math.sin(x*.19+y*.1+t*4)+2*Math.sin(y*.35-t*3)));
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
 model.traverse(b=>{if(b.isBone&&/^(Spine01|[LR]_(Thigh|Calf|Upperarm|Forearm|Foot|ToeBase))$/.test(b.name)){rig[b.name]=b;bones.push([b,b.quaternion.clone()])}});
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
   }else if(mode==='ride'){
    tilt(side+'_Thigh',.97,k*.32);tilt(side+'_Calf',-1.15);
    tilt(side+'_Upperarm',.63+stride*.042,k*.1);tilt(side+'_Forearm',.58);
   }else if(mode==='slip'){
    tilt(side+'_Upperarm',1.05+a*.62,k*1.1);tilt(side+'_Thigh',.7-k*.42);tilt(side+'_Calf',-.8);
   }else if(mode==='cheer'){
    tilt(side+'_Upperarm',1.3,k*.2);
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

// The result stage reuses the actual dressed runners. It never drives a
// gameplay transform while input is live. Restore parent, pose and visibility
// before replay, route selection, or leaving the activity.
export function podium(sorted,hero,pt,mobile,audio,outlaw){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-100,100,60,-60,1,600);
 scene.background=new T.Color(0x20140f);
 if(mobile&&(hero===sorted[0]||hero===sorted[3]))scene.onBeforeRender=()=>hero.userData.refreshMobileSurface?.();
 const key=new T.DirectionalLight(0xffe5b8,2.55),rim=new T.DirectionalLight(0xffbc65,2);
 key.position.set(-50,112,70);rim.position.set(40,60,-100);
 scene.add(key,rim,new T.HemisphereLight(0xffead6,0x906655,1.65));
 const saved=[],players=[],parts=[],vec=new T.Vector3(),q=new T.Quaternion(),inv=new T.Quaternion();
 function mesh(g,m){
  const o=new T.Mesh(g,m);parts.push(o);scene.add(o);return o
 }
 const base=new T.CylinderGeometry(27,29,4,36);
 for(const rank of [0,3]){
  const actor=sorted[rank],isDavid=actor===hero,model=isDavid?actor.userData.importedAvatar:actor.userData.importedModel;
  // Movement edits yaw alone. A quaternion round trip in XYZ can turn a
  // yaw beyond 90 degrees into an equivalent pose with X and Z both at pi.
  // Preserve the original Euler angles AND their order across the podium.
  const origin=actor.position.clone(),turn=actor.rotation.clone(),parent=actor.parent,visible=actor.visible,shown=model.visible;
  const rig={},joints=[];
  model.traverse(b=>{if(b.isBone&&/^(Head|Spine0[12]|[LR]_(Thigh|Calf|Upperarm|Forearm|Hand))$/.test(b.name)){
   rig[b.name]=b;joints.push([b,b.quaternion.clone()]);
  }});
  const restore=()=>{for(const [b,orig] of joints)b.quaternion.copy(orig)};
  saved.push(()=>{restore();parent.add(actor);actor.position.copy(origin);actor.rotation.copy(turn);actor.visible=visible;model.visible=shown});
  scene.add(actor);actor.visible=model.visible=true;
  const first=rank===0;
  actor.rotation.set(0,first?.19:-.23,0);
  const step=mesh(base,new T.MeshStandardMaterial({color:first?0xbf8542:0x867361,roughness:.83}));
  const shade=mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x22140e,transparent:true,opacity:.35}));
  shade.rotation.x=-Math.PI/2;
  function tilt(b,angle){
   if(!b)return;
   b.parent.getWorldQuaternion(inv).invert();
   b.quaternion.premultiply(q.setFromAxisAngle(vec.set(1,0,0).applyQuaternion(inv),angle));
  }
  const axis=new T.Vector3(),other=new T.Vector3();
  function direct(a,b,x,y,z,power){
   if(!a||!b)return;
   a.parent.getWorldQuaternion(inv).invert();
   b.getWorldPosition(axis).sub(a.getWorldPosition(other)).normalize().applyQuaternion(inv);
   vec.set(x,y,z).normalize().applyQuaternion(inv);
   a.quaternion.slerp(q.setFromUnitVectors(axis,vec).multiply(a.quaternion),power);
  }
  players.push((time,x,floor)=>{
   restore();
   const u=time%1.48,air=Math.max(0,1-((u-.6)/.38)**2);
   const jump=first?air:0,load=first?Math.max(0,1-Math.abs(u-.16)*6.25,1-Math.abs(u-1.06)*7):0;
   const shake=Math.max(0,Math.sin(time*5))*(.5+.5*Math.sin(time*23));
   const lift=T.MathUtils.smoothstep(time,0,.32),bend=first?.22*load:(.35+.09*shake)*lift;
   actor.position.set(x,floor+(isDavid?pt:0)+jump*21-3*load+(first?0:shake*.75),0);
   step.position.set(x,floor-2,0);shade.position.set(x,floor+.15,0);shade.scale.set(13-4*jump,7-2*jump,1);
   tilt(rig.Spine01,bend*.64);tilt(rig.Spine02,bend*.36);tilt(rig.Head,first?-.24*jump:lift*(.53+shake*.13));
   for(const side of ['L','R']){
    const k=side==='L'?1:-1,arm=rig[side+'_Upperarm'],elbow=rig[side+'_Forearm'],hand=rig[side+'_Hand'];
    if(first){
     tilt(rig[side+'_Thigh'],-.55*load-jump*(k>0?.73:.32));tilt(rig[side+'_Calf'],1.04*load+jump*.83);
     direct(arm,elbow,k*(.56+.29*load),.58+jump-.85*load,.2,lift);
     direct(elbow,hand,k*(.16+.15*Math.sin(time*13)),1,.27,lift);
    }else{
     direct(arm,elbow,k*.24,-.6,.83,lift);
     direct(elbow,hand,-k*.34,.98,.18+shake*.21,lift);
    }
   }
   if(actor===outlaw&&rig.R_Hand){
    rig.R_Hand.parent.getWorldQuaternion(inv).invert();
    rig.R_Hand.quaternion.premultiply(q.setFromAxisAngle(vec.set(0,0,1).applyQuaternion(inv),-1.68));
   }
  });
 }
 let started,last=-1,prevW,prevH;
 const [ctx,out]=audio;
 if(ctx&&out&&ctx.state==='running'){
  // A short cheer and two softer, falling breaths.
  for(const [offset,hz,end,vol] of [[.18,242,486,.038],[1.02,295,188,.018],[1.34,272,176,.015]]){
   const osc=ctx.createOscillator(),gain=ctx.createGain(),f=ctx.createBiquadFilter(),t=ctx.currentTime+offset;
   osc.type='triangle';osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+.23);
   f.type='bandpass';f.frequency.value=hz*1.65;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+.055);gain.gain.exponentialRampToValueAtTime(.0001,t+.3);
   osc.connect(f).connect(gain).connect(out);osc.start(t);osc.stop(t+.32);
  }
 }
 return {
  draw(renderer,now){
   started??=now;
   const {width:w,height:h}=renderer.domElement;
   if(w===prevW&&h===prevH&&now-last<(mobile?42:32))return;
   last=now;prevW=w;prevH=h;
   const aspect=w/h,narrow=aspect<1,half=narrow?88/aspect:Math.max(66,88/aspect);
   cam.left=-half*aspect;cam.right=-cam.left;cam.top=half;cam.bottom=-half;
   cam.position.set(0,54,295);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
   const x=cam.right*(narrow?.45:.737),floor=narrow?half*.21:-31;
   players[0]((now-started)/1000,-x,floor);players[1]((now-started)/1000,x,floor);
   renderer.render(scene,cam);
  },
  dispose(){saved.forEach(f=>f());for(const o of parts){o.geometry.dispose();o.material.dispose()}}
 };
}
