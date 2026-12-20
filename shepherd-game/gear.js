import {mergeGeometries} from "./BufferGeometryUtils.js";
import {grip as wrap,sculpt} from "./shaftArt.js?v=3.11.0";
import * as T from "./three.module.js";
const V=(...args)=>new T.Vector3(...args), up=V(0,1,0);
const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>T.MathUtils.smoothstep(x,0,1);
function part(parent,shape,color,x=0,y=0,z=0){
  const obj=new T.Mesh(shape,new T.MeshStandardMaterial({color,roughness:.7}));
  obj.position.set(x,y,z);parent.add(obj);return obj;
}
function bead(group,color,x,y,z,w,h,d){
  const a=part(group,new T.SphereGeometry(1,12,8),color,x,y,z);
  a.scale.set(w,h,d);return a;
}
function span(obj,a,b){
  obj.position.lerpVectors(a,b,.5);
  obj.scale.y=a.distanceTo(b);
  obj.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());
  return obj;
}
function stick(group,col,w,a,b,tip=w){
  return span(part(group,new T.CylinderGeometry(tip,w,1,10),col),a,b);
}
const wood=0x894724,honey=0xc17b38,brass=0xe7bb66,hide=0x582c1d;
function kinnor(root){
  // Seven strings, lower sound chest and joined arms (WikiMikdash, כינור).
  const g=new T.Group();g.name="Kinnor";root.add(g);
  bead(g,wood,0,0,0,15,8,5);
  bead(g,honey,0,.7,1,14,7,4.5);
  bead(g,hide,0,-.6,5.42,2.9,2.5,.23);
  for(const sign of [-1,1]){
    const path=new T.CatmullRomCurve3([[10,-1],[12,8],[16,20],[15,29],[12,32]].map(([x,y])=>V(x*sign,y,1)));
    part(g,new T.TubeGeometry(path,16,1.75,8,false),wood);
    bead(g,brass,sign*12,32,1,2,2,2);
  }
  stick(g,wood,1.5,V(-18,28,1),V(18,28,1));
  stick(g,hide,.85,V(-9,4,5),V(9,4,5));
  const strings=[];
  for(let i=-3;i<=3;i++){
    strings.push(stick(g,0xffe5af,.22,V(i*2.35,4,5),V(i*3.42,28,2)));
    stick(g,brass,.6,V(i*3.42,26,2),V(i*3.42,31,2));
  }
  // Shell, arms and tuning pins move together. Only the strings need
  // separate materials for their audio-synchronised highlights.
  const frame=[];
  for(const piece of [...g.children]){
    if(strings.includes(piece))continue;
    piece.updateMatrix();
    const geo=piece.geometry.applyMatrix4(piece.matrix);
    const rgb=new Float32Array(geo.attributes.position.count*3);
    for(let k=0;k<rgb.length;k+=3)piece.material.color.toArray(rgb,k);
    geo.setAttribute("color",new T.BufferAttribute(rgb,3));
    frame.push(geo);
    g.remove(piece);piece.material.dispose();
  }
  g.add(new T.Mesh(mergeGeometries(frame),new T.MeshStandardMaterial({vertexColors:true,roughness:.7})));
  for(const geom of frame)geom.dispose();
  g.visible=false;
  return {g,strings};
}
const tune=[0,2,4,5,4,null,3,2,1,3,5,6,5,null,4,2,0,2,4,6,5,4,3,null,1,3,2,1,0,null,null,null];
const pitches=[293.665,329.628,349.228,440,493.883,523.251,587.33];
const beatTime=.355;
const overtones=[[1,.142,1.84],[2.002,.05,.91],[3.006,.028,.47],[4.01,.012,.19],[6.03,.008,.081]];
// Pre-mix the same kinnor phrase once. Web Audio can loop it even when
// model decoding or shader compilation blocks the main thread.
const phrases=new WeakMap();
function harpPhrase(ctx){
  if(phrases.has(ctx))return phrases.get(ctx);
  const rate=22050, size=Math.round(rate*tune.length*beatTime);
  const buffer=ctx.createBuffer(1,size,rate), mix=buffer.getChannelData(0);
  const notes=new Map();
  tune.forEach((index,beat)=>{
    if(index==null)return;
    let wave=notes.get(index);
    if(!wave){
      wave=new Float32Array(Math.ceil(rate*overtones[0][2]));
      for(const [h,peak,length] of overtones){
        const step=2*Math.PI*h*pitches[index]/rate, attack=.005*rate;
        const decay=Math.pow(.00003/peak,1/(length*rate-attack));
        let gain=peak;
        for(let i=0;i<length*rate;i++)
          wave[i]+=Math.sin(step*i)*(i<attack?peak*i/attack:(gain*=decay));
      }
      notes.set(index,wave);
    }
    const start=Math.round(beat*beatTime*rate);
    for(let i=0;i<wave.length;i++)mix[(start+i)%size]+=wave[i];
  });
  phrases.set(ctx,buffer);
  return buffer;
}
// One pre-mixed phrase on the Web Audio timeline. A blocked animation frame
// can skip a hand pose, but it cannot skip, double or delay a pluck.
function playHarp(ctx,out,delay,release){
  const buffer=harpPhrase(ctx),loop=ctx.createBufferSource(),bus=ctx.createGain();
  loop.buffer=buffer;loop.loop=true;loop.connect(bus).connect(out);
  loop.onended=()=>{loop.disconnect();bus.disconnect();};
  const start=ctx.currentTime+delay;
  loop.start(start);
  let ended=false;
  return {ctx,start,stop(){
    if(ended)return;
    ended=true;
    const now=ctx.currentTime;
    if(now<start || ctx.state==="suspended" || ctx.state==="interrupted"){
      bus.gain.setValueAtTime(0,now);
      loop.stop(now);
      return;
    }
    bus.gain.setValueAtTime(1,now);
    bus.gain.linearRampToValueAtTime(0,now+release);
    loop.stop(now+release+.01);
  }};
}
export function openingHarp(ctx,out){
  return playHarp(ctx,out,0,.34).stop;
}
export function equipDavid(root,rig,posed,staff,club){
  const {g,strings}=kinnor(root);
  const action=new T.Group();root.add(action);action.visible=false;
  const fork=yoke(action),tip=new T.Object3D();fork.frame.add(tip);root.userData.forkTip=tip;
  const pebble=bead(action,0x84dcff,0,0,0,4,4,4);
  const local=obj=>root.worldToLocal(obj.getWorldPosition(V()));
  const palms={};
  for(const side of ["L","R"]){
    const hand=rig[side+"_Hand"];
    if(!hand)continue;
    // Centroids of the actual palm vertices weighted to each wrist.
    const palm=new T.Object3D();hand.add(palm);palm.name=side+"_Palm";
    palm.position.copy(side==="L"?V(-.00021,.05403,-.00243):V(.01103,.06191,-.0006));
    palms[side]=palm;
  }
  function aim(joint,end,direction){
    const q=joint.quaternion;
    posed.push([joint,q.clone()]);
    const inv=joint.parent.getWorldQuaternion(new T.Quaternion()).invert();
    const current=end.getWorldPosition(V()).sub(joint.getWorldPosition(V())).applyQuaternion(inv).normalize();
    const target=direction.clone().applyQuaternion(root.getWorldQuaternion(new T.Quaternion())).applyQuaternion(inv).normalize();
    q.premultiply(new T.Quaternion().setFromUnitVectors(current,target));
  }
  // Two link IK. Use a lateral elbow pole so neither arm folds through the chest.
  function reach(side,target,forward){
    const a=rig[side+"_Upperarm"],b=rig[side+"_Forearm"],c=rig[side+"_Hand"],p=palms[side];
    if(!a||!b||!c||!p)return target;
    const base=local(a),u=local(b).distanceTo(base),v=local(c).distanceTo(local(b));
    const hand=forward.normalize().multiplyScalar(local(c).distanceTo(local(p)));
    const axis=target.clone().sub(hand).sub(base);
    const d=T.MathUtils.clamp(axis.length(),Math.abs(u-v)+.01,u+v-.01);
    axis.normalize();
    const pole=V(side==="L"?1:-1,-1,-.68);
    pole.addScaledVector(axis,-axis.dot(pole)).normalize();
    const along=(u*u-v*v+d*d)/(2*d);
    const elbow=pole.multiplyScalar(Math.sqrt(Math.max(0,u*u-along*along))).addScaledVector(axis,along);
    aim(a,b,elbow);aim(b,c,axis.multiplyScalar(d).sub(elbow));aim(c,p,hand);
    return local(p);
  }
  function leg(side,thigh,shin){
    const a=rig[side+"_Thigh"],b=rig[side+"_Calf"],c=rig[side+"_Foot"],toe=rig[side+"_ToeBase"];
    if(!a||!b||!c)return;
    aim(a,b,thigh);aim(b,c,shin);
    if(toe)aim(c,toe,V(side==="L"?.14:-.14,-.09,1));
  }
  // Hold the grip between both palms. Uncoil the shoulders as the raised
  // knee drops, then carry the barrel past the opposite shoulder.
  function bat(time){
    const wind=smooth((time+2.96)/.83),plant=smooth((time+.52)/.39);
    const hit=smooth((time+.21)/.42),follow=smooth((time-.18)/.49),rest=smooth((time-.69)/.69);
    const knee=wind*(1-plant),turn=.92*wind-1.94*hit-.14*follow;
    const spine=rig.Spine01;
    if(spine){
      posed.push([spine,spine.quaternion.clone()]);
      const axis=V(0,1,0).applyQuaternion(root.getWorldQuaternion(new T.Quaternion()))
        .applyQuaternion(spine.parent.getWorldQuaternion(new T.Quaternion()).invert());
      spine.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,turn*(1-rest)*.64));
    }
    leg("R",V(-.16-.26*plant,-1+1.24*knee,.14+1.16*knee),V(-.09,-1,-.22-.49*knee));
    leg("L",V(.28,-1,.16),V(.03,-1,-.18));
    const swing=turn*1.35;
    const hands=V(Math.sin(swing)*28,32+13*knee+13*follow,10+Math.cos(swing)*32);
    hands.lerp(V(24,19,17),rest);
    const direction=V(Math.sin(swing*1.55),.11+1.25*knee+1.43*follow,Math.cos(swing*1.55))
      .normalize().lerp(V(0,.84,.54),rest).normalize();
    const left=reach("L",hands.clone().addScaledVector(direction,4.4),V(-.31,.09,1));
    const right=reach("R",hands.clone().addScaledVector(direction,-4.4),V(.31,.09,1));
    club.quaternion.setFromUnitVectors(up,direction);
    club.position.copy(left).lerp(right,.5).addScaledVector(direction,13);
    staff.visible=false;club.visible=true;equipTime=.32;
  }
  let song=null,equipTime=0;
  function silence(){song?.stop();song=null;}
  root.userData.stopHarp=silence;
  return function pose({dt,rod,swing,phase,moving,running,idle,ctx,out,disabled,finishTime=null,batTime=null,seated=false}){
    const music=idle>12&&!disabled;
    g.visible=music;
    if(!music || (song && song.ctx!==ctx))silence();
    else if(!song && ctx && out && ctx.state!=="closed")
      song=playHarp(ctx,out,Math.max(0,12.82-idle),.055);
    action.visible=finishTime!==null;
    if(batTime!==null){bat(batTime);return;}
    if(seated){
      for(const side of ["L","R"]){
        const sign=side==="L"?1:-1;
        leg(side,V(sign*.17,-.12,1),V(sign*.07,-1,-.12));
        if(!music)reach(side,V(sign*18,16,29),V(-sign*.21,-.32,1));
      }
    }
    if(action.visible){
      const u=smooth((finishTime+2.9)/2.5),snap=smooth(finishTime/.095),down=smooth((finishTime-.21)/1.1);
      const grip=reach("L",V(13,26+9*u-35*down,47-20*down),V(0,.15,1));
      const pull=reach("R",V(-5-12*u,36+10*u-20*down,29-27*u-6*snap),V(.4,.2,1));
      fork.frame.position.copy(grip).add(V(0,13,0));
      fork.frame.scale.setScalar(2.17);
      const mid=pull.lerp(fork.frame.position,snap);
      for(const [point,band] of fork.ends){
        span(band,point.clone().multiplyScalar(2.17).add(fork.frame.position),mid);
        band.scale.x=band.scale.z=2.2;
      }
      pebble.position.copy(mid);pebble.visible=finishTime<=0;
    }
    if(disabled){equipTime=0;staff.visible=false;club.visible=true;club.position.set(25,4,-9);club.rotation.set(0,0,0);return;}
    const lift=smooth((idle-12)/.72);
    const elapsed=song ? song.ctx.currentTime-song.start : idle-12.82;
    const beat=elapsed/beatTime,j=Math.floor(beat),note=tune[j%tune.length];
    const hit=beat-j;
    if(music){
      g.scale.setScalar(.15+.85*lift);g.position.set(14-11*lift,1+(seated?22:16)*lift,9+15*lift);
      g.rotation.set(-.16,.45-.71*lift,.38-.46*lift);
      strings.forEach((s,i)=>s.material.emissive.setHex(i===note&&hit<.39?0xa95210:0));
      const next=tune[(j+1)%tune.length]??2;
      const pos=T.MathUtils.lerp(note??2,next,smooth((hit-.26)/.74));
      reach("R",root.worldToLocal(g.localToWorld(V((pos-3)*2.86,13+2*Math.sin(beat),3.8+3*Math.sin(Math.PI*hit)))),V(.65,-.38,.8));
      reach("L",root.worldToLocal(g.localToWorld(V(12,6,1))),V(-.22,-.5,1));
    }
    staff.visible=!music&&!seated;
    if(!music&&!seated){
      const stride=moving?Math.sin(phase):0;
      const palm=reach("R",V(-33,31+Math.abs(stride)*4,25+stride*7),V(.05,-.2,1));
      staff.rotation.set((running ? .29 : .09)+.14*stride,0,.045);
      // Offset the curved shaft itself, not its overall bounding-box centre.
      const offset=V(-.6,palm.y+58-(moving?6:0),3.6).applyQuaternion(staff.quaternion);
      staff.position.copy(palm).sub(offset);
    }
    if(music||seated)equipTime=0;
    const equipped=rod&&!music&&!seated;
    equipTime=T.MathUtils.clamp(equipTime+(equipped?(swing>0?dt*2.8:dt):-dt),0,.32);
    const draw=smooth(equipTime/.32);
    const a=1-swing/.36,wind=Math.sin(Math.PI*clamp(a/.36)),strike=Math.sin(Math.PI*clamp((a-.25)/.75));
    const grip=V(25,18,-8).lerp(V(34-27*strike,33+16*wind-10*strike,25+15*strike-12*wind),draw);
    const hold=!music&&draw>0?reach("L",grip,V(-.17,-.24,1)):grip;
    club.rotation.set(draw*(.53-1.1*wind+1.38*strike),0,Math.PI*(1-draw)+draw*(.78*strike-.31*wind));
    club.position.copy(hold).add(V(0,14,0).applyQuaternion(club.quaternion));
  };
}

// Camera-space hands. Distances are in world units. Both bands share one
// moving pouch, while the left wrist stays locked to the fork handle.
function handRig(group,sign,size=.5){
  const hold=wrap(group,sign);
  return (at,edge)=>hold(at.x,at.y,at.z,group.name==="Fork"?V(sign*17,-12,17):V(sign*edge*.99,-12,-14),size);
}
// Tapered fork with inner grain, bound tips and a hide-wrapped handle.
function yoke(fork){
  const {lathe,band,add,oval,finish}=sculpt(),ends=[];
  lathe([[0,-10],[1,-9.9],[.89,-8],[.95,-5],[1.17,-4],[.53,-3.3],[0,-3.28]],wood,1.8);
  for(let j=0;j<12;j++)band(.95,-9.4+j*.39,.235,j%3?hide:0x693521,.13);
  for(const s of [-1,1]){
    const curve=new T.CatmullRomCurve3([[0,-4],[1.9,-3.56],[3.47,-2.5],[3.9,-1.1],[4,.68]].map(([x,y])=>V(x*s,y,.09*Math.sin(y))));
    const g=new T.TubeGeometry(curve,20,1,12);
    const p=g.attributes.position;
    for(let j=0;j<p.count;j++){
      const u=Math.floor(j/13)/20,c=curve.getPointAt(u);
      const v=V().fromBufferAttribute(p,j).sub(c).multiplyScalar(1.07-.41*u+.04*Math.sin(u*16)).add(c);
      p.setXYZ(j,v.x,v.y,v.z);
    }
    g.computeVertexNormals();add(g,0xae6532,1.65);
    oval(4*s,.67,.06,.66,.16,.66,0xcf9651);
    for(let j=0;j<5;j++)add(new T.TorusGeometry(.745,.154,6,16).rotateX(Math.PI/2).rotateZ(-.09*s).translate((3.95+j*.018)*s,-.72+j*.272,0),j===2?brass:hide);
    ends.push([V(s*4,0,0),stick(fork,0xd4a15c,.135,V(),up)]);
  }
  const frame=finish();fork.add(frame);return {frame,ends};
}
function braid(spin){
  const {add,oval,finish}=sculpt();
  for(const s of [-1,1]){
    for(let k=0;k<2;k++){
      const pts=Array.from({length:63},(_,j)=>{
        const a=j*.99+k*Math.PI;
        return V(s*(1.6+j*.05)+.37*Math.cos(a),-j*.612,.37*Math.sin(a));
      });
      add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),86,.49,5),k?0xb98447:0xefd594,1);
    }
    const seam=new T.CatmullRomCurve3([V(-4.7,-37,s),V(-3,-42,s*2.6),V(0,-43,s*2.7),V(3,-42,s*2.6),V(4.7,-37,s)]);
    add(new T.TubeGeometry(seam,20,.55,6),0xe2b778);
    for(let j=0;j<5;j++)add(new T.TorusGeometry(1,.25,5,10).rotateX(Math.PI/2).translate(s*4.53,-35.7-.5*j,0),hide);
  }
  oval(0,-42,0,5.33,2.54,3.71,hide);
  add(new T.TorusGeometry(3.15,.81,6,18).rotateY(.52).translate(1,-.4,0),0xbb8446,1);
  spin.add(finish());
}
// Project the fork between the two tips, 77% down the viewport.
// Both render and launch must share this camera-local point during zoom.
export function forkMuzzle(cam){
  return V(0,-.54*30*Math.tan(cam.fov*Math.PI/360),-30);
}
export function viewHands(root,grip,spin,stone){
  const old=new T.Group(),fork=new T.Group();
  root.add(old,fork);old.add(grip);
  const right=handRig(old,1,.49),brace=handRig(fork,-1,.49),pull=handRig(fork,1,.415);
  const {frame,ends}=yoke(fork);
  braid(spin);
  const pouch=bead(fork,hide,0,0,0,1.55,.84,.55);
  fork.name="Fork";pouch.name="Sling pouch";
  for(const [,band] of ends)band.name="Band";
  const shot=bead(fork,0x898681,0,0,0,.85,.82,.81);
  const rod=new T.Group(),head=new T.Group();root.add(rod);rod.add(head);
  const holdRod=handRig(rod,-1);
  stick(head,wood,1,V(0,-3,0),V(0,12,0),1.8);
  bead(head,honey,0,12,0,1.78,1.9,1.78);
  const axis=V(-.84,0,.54).normalize();
  let phase=0,release=1,draw=0,wasPulling=false,castFrom=0,castTo=0;
  return (dt,cam,isFork,charging,power,loaded,eyeRod,swing)=>{
    const half=30*Math.tan(cam.fov*Math.PI/360),edge=Math.min(18,half*cam.aspect*.87);
    rod.visible=eyeRod;old.visible=!isFork&&!eyeRod;fork.visible=isFork&&!eyeRod;
    if(eyeRod){
      const a=1-swing/.36,h=Math.sin(Math.PI*clamp((a-.24)/.76));
      head.position.set(-edge*.64+7*h,-6,-25-9*h);
      head.rotation.set(-.23-1.48*h,0,-.24-.6*h);
      holdRod(head.position,edge);
      return;
    }
    if(wasPulling&&!charging){
      release=0;castFrom=phase;castTo=Math.PI+2*Math.PI*Math.ceil((phase-Math.PI)/6.283185307179586);
    }
    release+=dt;wasPulling=charging;
    if(isFork){
      draw=charging ? .12+.88*power : release<.12?draw*(1-smooth(release/.09)):0;
      fork.position.copy(forkMuzzle(cam));
      fork.scale.setScalar(half*.051);
      brace(V(0,-6.42,0),edge);
      const mid=V(0,-.2*draw,1+11*draw);
      for(const [tip,band] of ends)span(band,tip.clone().add(frame.position),mid);
      pouch.position.copy(mid);shot.position.copy(mid);shot.position.z-=.62;
      shot.visible=loaded&&(charging||release>.3);
      const recoil=charging?0:Math.sin(Math.PI*clamp(release/.32));
      pull(mid.clone().add(V(.38+recoil*5,-.88-2*recoil,.52+recoil*2)),edge);
    }else{
      if(charging)phase=(phase+dt*(8+power*6))%(Math.PI*2);
      else if(release<.18)phase=T.MathUtils.lerp(castFrom,castTo,smooth(release/.18));
      else phase=T.MathUtils.lerp(Math.PI,Math.PI*2,smooth((release-.18)/.34))%(Math.PI*2);
      const cast=charging?0:Math.sin(Math.PI*clamp(release/.36));
      grip.position.set(edge*.64+Math.sin(phase)*1.17,-3.4-Math.cos(phase)*1.14,-34-6*cast);
      right(grip.position,edge);
      // Positive rotation takes the pouch forward (-Z) across the top.
      spin.quaternion.setFromAxisAngle(axis,phase);
      spin.scale.setScalar(Math.min(.214,half*.69/42,edge*.7/42));
      stone.visible=loaded&&(charging||release>.34);
    }
  };
}
export function makeGuide(scene){
  const path=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(3*257),3);
  path.setAttribute("position",attr);
  const line=new T.Line(path,new T.LineBasicMaterial({color:0x92f5ff,transparent:true,opacity:.64,depthWrite:false}));
  line.frustumCulled=false;line.visible=false;
  const dots=new T.Points(path,new T.PointsMaterial({size:3,sizeAttenuation:false,color:0xffebb4,transparent:true,opacity:.79,depthWrite:false}));
  dots.frustumCulled=false;line.add(dots);
  const ring=new T.Mesh(new T.RingGeometry(.61,1,32),new T.MeshBasicMaterial({color:0xffca66,side:T.DoubleSide,transparent:true,opacity:.89,depthWrite:false}));
  line.add(ring);scene.add(line);
  const a=V(),p=V(),mid=V();
  return (cam,shot,blocked)=>{
    line.visible=!!shot;if(!shot)return;
    a.copy(shot.origin);let k=0,hit=false;
    for(;k<=256;k++){
      const time=k/64;
      p.copy(shot.origin).addScaledVector(shot.velocity,time);p.y-=60*time*time;
      attr.setXYZ(k,p.x,p.y,p.z);
      if(k&&blocked(a,p)){
        // Locate first contact, so the marker stays above the ground.
        for(let n=0;n<6;n++){
          mid.lerpVectors(a,p,.5);
          if(blocked(a,mid))p.copy(mid);else a.copy(mid);
        }
        attr.setXYZ(k,p.x,p.y,p.z);hit=true;break;
      }
      a.copy(p);
    }
    path.setDrawRange(0,Math.min(k+1,257));attr.needsUpdate=true;
    ring.visible=hit;
    ring.position.copy(p).addScaledVector(cam.getWorldDirection(a),-4);
    ring.position.y+=.8;
    ring.scale.setScalar(Math.max(1,cam.position.distanceTo(p)*.009));
    ring.quaternion.copy(cam.quaternion);
  };
}
