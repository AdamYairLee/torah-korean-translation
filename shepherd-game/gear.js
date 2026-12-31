import {recital,harpMotion} from "./kinnor.js?v=3.14.0";
export {openingHarp} from "./kinnor.js?v=3.14.0";
import {mergeGeometries} from "./BufferGeometryUtils.js";
import {closedHand,cup,detail} from './fletcher.js?v=3.47.0';
import {grip as wrap,sculpt,sleeves} from "./shaftArt.js?v=3.16.1";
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
// Mounted third-person LOD, sampled along the original 152-unit staff.
// Keep the irregular crook, oval sections, worn tip and torch socket.
function saddleStaff(parent){
  const profile=[
    [0,-2,.3,3.7,4],[1,-2,.3,4.9,5],[9,-2.3,.9,4.7,5.2],[24,-2.6,3.2,4.4,5],
    [38,-2.2,4.2,4.5,4.8],[46,-2.3,4.4,5,4.7],[56,-1,4.7,4.7,4.6],[76,-.2,4.7,4.5,4.7],
    [88,0,3.6,5.4,5.3],[94,-.5,3.4,5.9,6],[106,.4,1,5,6],[115,1.2,-1,5.6,6.4],
    [124,2.4,-2,6.3,7.2],[130,1.8,-2.3,6.4,6.4],[137,.1,-.8,6,6.7],
    [144,-1.4,1,6.8,8],[148,-1.9,1.4,7,7.6],[151,-1,.7,5.5,6],[152,-1,.6,3,4]
  ];
  const mesh=new T.BufferGeometry(),pos=[],tint=[],index=[],sides=14;
  for(const [i,[y,x,z,w,d]] of profile.entries()){
    for(let j=0;j<sides;j++){
      const a=j*Math.PI*2/sides,grain=Math.sin(5*a+.033*y)+.5*Math.cos(3*a-.11*y);
      const radius=1+.045*grain+.024*Math.sin(j*139+i*37);
      pos.push(x+Math.cos(a)*w*radius,y,z+Math.sin(a)*d*radius);
      const bark=new T.Color(i===0||i===18?0xc18a55:i===15||i===16?0x83462b:0x6f3b22);
      bark.multiplyScalar(1+.31*grain+.15*Math.sin(29*i+17*j)).toArray(tint,tint.length);
      const k=i*sides+j,n=i*sides+(j+1)%sides;
      if(i)index.push(k-sides,k,n,n,n-sides,k-sides);
      if(j>0&&j<sides-1){
        if(!i)index.push(0,k,n);
        if(i===profile.length-1)index.push(i*sides,n,k);
      }
    }
  }
  mesh.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  mesh.setAttribute("color",new T.Float32BufferAttribute(tint,3));
  mesh.setIndex(index);mesh.computeVertexNormals();
  const model=new T.Mesh(mesh,new T.MeshStandardMaterial({roughness:.84,vertexColors:true}));
  model.name="SaddleStaff";parent.add(model);return model;
}
export function equipDavid(root,rig,posed,staff,club,random=Math.random){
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
  // Distal vertices of the right hand on both David meshes, in wrist
  // coordinates. Aim the actual contact point, not the middle of the palm.
  const tipR=new T.Object3D();
  tipR.name="R_Pluck";
  tipR.position.set(.007,.104,-.0023);
  rig.R_Hand?.add(tipR);
  function aim(joint,end,direction){
    const q=joint.quaternion;
    posed.push([joint,q.clone()]);
    const inv=joint.parent.getWorldQuaternion(new T.Quaternion()).invert();
    const current=end.getWorldPosition(V()).sub(joint.getWorldPosition(V())).applyQuaternion(inv).normalize();
    const target=direction.clone().applyQuaternion(root.getWorldQuaternion(new T.Quaternion())).applyQuaternion(inv).normalize();
    q.premultiply(new T.Quaternion().setFromUnitVectors(current,target));
  }
  // Two link IK. Use a lateral elbow pole so neither arm folds through the chest.
  function reach(side,target,forward,contact=palms[side],relax=false){
    const a=rig[side+"_Upperarm"],b=rig[side+"_Forearm"],c=rig[side+"_Hand"],p=contact;
    if(!a||!b||!c||!p)return target;
    const base=local(a),u=local(b).distanceTo(base),v=local(c).distanceTo(local(b));
    const hand=forward.normalize().multiplyScalar(local(c).distanceTo(local(p)));
    const axis=target.clone().sub(hand).sub(base);
    const d=T.MathUtils.clamp(axis.length(),Math.abs(u-v)+.01,u+v-.01);
    axis.normalize();
    const pole=V(side==="L"?1:-1,relax?.5:-1,relax?.44:-.68);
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
    // Left-handed swing. Plant the right foot before the hips turn,
    // then release the shoulders, hands and finally the barrel.
    const ramp=(a,b)=>smooth((time-a)/(b-a));
    const set=ramp(-2.96,-2.12),load=ramp(-2.14,-.94),plant=ramp(-.78,-.29);
    const hips=ramp(-.49,.10),chest=ramp(-.34,.22),drive=ramp(-.23,.23);
    const carry=ramp(.06,.58),finish=ramp(.74,1.39),hold=1-finish;
    const knee=load*(1-plant),coil=(.78*set+.45*load)*hold;
    function yaw(bone,turn){
      if(!bone)return;
      posed.push([bone,bone.quaternion.clone()]);
      const axis=V(0,1,0).applyQuaternion(root.getWorldQuaternion(new T.Quaternion()))
        .applyQuaternion(bone.parent.getWorldQuaternion(new T.Quaternion()).invert());
      bone.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,turn));
    }
    const hipTurn=.58*coil-1.17*hips*hold,torso=.49*coil-1.16*chest*hold;
    yaw(rig.Hip,hipTurn);yaw(rig.Spine01,torso*.65);yaw(rig.Spine02,torso*.35);
    yaw(rig.Head,-.78*(hipTurn+torso));
    // Shift body mass over the supporting foot, keeping both soles
    // planted through the strike. Save the offset with the FK pose.
    if(rig.Hip){
      const shift=V((10*knee-5*hips)*hold,-(3*set+4*plant+3*drive)*hold,(-6*load+13*hips)*hold);
      const base=local(rig.Hip).add(shift);
      const q=rig.Hip.parent.worldToLocal(root.localToWorld(base));
      posed.push([rig.Hip,null,rig.Hip.position.clone()]);
      rig.Hip.position.copy(q);
    }
    function foot(side,target,pole){
      const a=rig[side+"_Thigh"],b=rig[side+"_Calf"],c=rig[side+"_Foot"];
      if(!a||!b||!c)return;
      const base=local(a),u=local(b).distanceTo(base),v=local(c).distanceTo(local(b));
      const axis=target.sub(base),d=T.MathUtils.clamp(axis.length(),1,u+v-.001);
      axis.normalize();pole.addScaledVector(axis,-pole.dot(axis)).normalize();
      const f=(u*u-v*v+d*d)/(2*d);
      const thigh=pole.multiplyScalar(Math.sqrt(Math.max(0,u*u-f*f))).addScaledVector(axis,f);
      leg(side,thigh,axis.multiplyScalar(d).sub(thigh));
    }
    foot("R",V(-16+6*knee,-53+41*knee,1+14*knee+24*plant*hold),V(-.7,0,1));
    foot("L",V(17,-53+5*hips*hold,1-11*set*hold),V(.53-1.12*hips,0,1));
    const sweep=.98*coil-2.41*drive-.26*carry;
    const hands=V(32*Math.sin(sweep),34+16*coil+18*carry-10*chest,8+37*Math.cos(sweep));
    hands.lerp(V(24,19,17),finish);
    const angle=2.87*set-5.74*ramp(-.25,.25)-.2*carry;
    const elevation=.93*set-1.04*ramp(-.54,-.04)+1.08*carry;
    const direction=V(Math.sin(angle)*Math.cos(elevation),Math.sin(elevation),Math.cos(angle)*Math.cos(elevation))
      .lerp(V(0,.84,.54),finish).normalize();
    const left=reach("L",hands.clone().addScaledVector(direction,4.4),V(-.31,.09,1));
    const right=reach("R",hands.clone().addScaledVector(direction,-4.4),V(.31,.09,1));
    club.quaternion.setFromUnitVectors(up,direction);
    club.scale.y=1+.28*set*hold;
    club.position.copy(left).lerp(right,.5).addScaledVector(direction,13*club.scale.y);
    staff.visible=false;club.visible=true;equipTime=.32;
  }
  // Share the footwork layer. Place both grips on the selected weapon.
  root.userData.warPose=function({yaw,lift,turn,wind,bend,knee,plant,nod,lean,swing,extend,moving},shortClub=false){
    g.visible=club.visible=action.visible=false;
    staff.visible=true;
    if(lightStaff)lightStaff.visible=false;
    if(staff.userData.optimizedModel)staff.userData.optimizedModel.visible=true;
    function rotate(bone,x,y){
      if(!bone)return;
      posed.push([bone,bone.quaternion.clone()]);
      const space=bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(root.getWorldQuaternion(new T.Quaternion()));
      bone.quaternion.premultiply(space.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(x,y,0))).multiply(space.invert()));
    }
    rotate(rig.Hip,lean*.26,turn*.45);
    rotate(rig.Spine01,lean*.43,turn*.36);
    rotate(rig.Spine02,lean*.31,turn*.19);
    rotate(rig.Head,nod-lean*.45,-turn*.68);
    if(!moving||swing){
      const hip=rig.Hip;
      if(hip){
        const base=local(hip).add(V(wind*5,-bend,plant*9-wind*6));
        posed.push([hip,null,hip.position.clone()]);
        hip.position.copy(hip.parent.worldToLocal(root.localToWorld(base)));
      }
      for(const s of [-1,1]){
        const side=s===1?'L':'R',a=rig[side+'_Thigh'],b=rig[side+'_Calf'],c=rig[side+'_Foot'];
        if(!a||!b||!c)continue;
        const base=local(a),u=local(b).distanceTo(base),v=local(c).distanceTo(local(b));
        const axis=V(s*(15+4*plant),-53+knee*(s<0?39:6),s<0?11+15*knee+12*plant:-10-8*wind).sub(base);
        const d=T.MathUtils.clamp(axis.length(),1,u+v-.01);axis.normalize();
        const pole=V(s*.52,0,1);pole.addScaledVector(axis,-axis.dot(pole)).normalize();
        const along=(u*u-v*v+d*d)/(2*d);
        const thigh=pole.multiplyScalar(Math.sqrt(Math.max(0,u*u-along*along))).addScaledVector(axis,along);
        leg(side,thigh,axis.multiplyScalar(d).sub(thigh));
      }
    }
    const dir=V(Math.sin(yaw)*Math.cos(lift),Math.sin(lift),Math.cos(yaw)*Math.cos(lift));
    const grip=V(22*Math.sin(turn),25-bend+18*Math.sin(lift)-lean*9,26+12*extend+9*plant-9*wind);
    if(shortClub){
      staff.visible=false;club.visible=true;club.scale.y=1;equipTime=.32;
      const right=reach('R',grip.clone().addScaledVector(dir,-4.5),V(.32,-.14,1));
      const left=reach('L',grip.clone().addScaledVector(dir,4.5),V(-.32,-.14,1));
      club.quaternion.setFromUnitVectors(up,dir);
      club.position.copy(right).lerp(left,.5).addScaledVector(dir,13);
      return;
    }
    const right=reach('R',grip.clone().addScaledVector(dir,-10),V(.32,-.14,1));
    const left=reach('L',grip.clone().addScaledVector(dir,10),V(-.32,-.14,1));
    staff.quaternion.setFromUnitVectors(up,dir);
    staff.position.copy(right).lerp(left,.5).sub(V(-1.5,37,3).applyQuaternion(staff.quaternion));
  };
  const musicPlayer=recital(random),motion={};
  const target=V(),pluckDirection=V(),brace=V(),holdDirection=V();
  let equipTime=0,lit=-1;
  root.userData.stopHarp=musicPlayer.stop;
  let lightStaff;
  return function pose({dt,rod,swing,phase,moving,running,idle,pet,ctx,out,disabled,finishTime=null,batTime=null,seated=false,ridingCamel=false,aiming=false,slingFinish=false,afloat=0,swim=null,boat=null}){
    // Water poses temporarily hide the equipment. Recompute visibility every
    // frame, including the first land pose with a drawn or holstered rod.
    club.visible=!(boat||swim||afloat>0);
    if(!club.visible)equipTime=0;
    club.scale.y=1;
    const original=staff.userData.optimizedModel;
    if(original){
      const saddle=ridingCamel&&rod&&!aiming;
      if(saddle&&!lightStaff)lightStaff=saddleStaff(staff);
      if(lightStaff)lightStaff.visible=saddle;
      original.visible=!saddle;
    }
    const music=idle>12&&!disabled;
    g.visible=music;
    if(!music){
      musicPlayer.stop();
      if(idle>8&&!disabled&&out)musicPlayer.warm(ctx);
    }
    action.visible=finishTime!==null;
    if(boat){
      staff.visible=action.visible=false;
      if(boat.sail){
        for(const side of ["L","R"]){
          const sign=side==="L"?1:-1;
          reach(side,V(sign*17,13,14),V(-sign*.15,-.86,.35));
        }
      }else for(const side of ["L","R"]){
        const sign=side==="L"?1:-1;
        leg(side,V(sign*.17,-.12,1),V(sign*.07,-1,-.12));
        // Follow the actual moving handles, including roll and body lean.
        const oar=boat.ship.userData.oars[sign===1?0:1];
        const grip=root.worldToLocal(oar.localToWorld(V(0,0,sign*(boat.size*.163-7))));
        reach(side,grip,V(-sign*.22,-.48,1));
      }
      return;
    }
    if(swim){
      staff.visible=action.visible=false;
      const cycle=swim.phase,stroke=Math.cos(cycle),sweep=Math.sin(cycle);
      for(const side of ["L","R"]){
        const sign=side==="L"?1:-1;
        const base=local(rig[side+"_Upperarm"]);
        const extension=Math.max(0,stroke);
        // Simultaneous breaststroke pull, outward recovery and frog kick.
        const goal=base.add(V(sign*(5+30*Math.max(0,sweep)),34*stroke+9,10-7*extension));
        const forward=V(sign*.14,.8*stroke,.48),punch=swim.punch;
        if(punch){
          // David is pitched forward, so local +Y reaches ahead underwater.
          const drive=punch.side===sign?punch.extend:0;
          const guard=local(rig[side+"_Upperarm"]).add(V(sign*(3-15*drive),8+58*drive,22-16*drive));
          goal.lerp(guard,punch.weight);
          forward.lerp(V(-sign*.18,1,.14),punch.weight);
        }
        reach(side,goal,forward,palms[side],true);
        const bend=.5-.5*Math.cos(cycle-.6);
        leg(side,V(sign*(.09+.45*bend),-1,.54*bend),V(-sign*.23*bend,-1+.67*bend,-.94*bend));
      }
      if(rig.Head){posed.push([rig.Head,rig.Head.quaternion.clone()]);rig.Head.rotateX(-.67*swim.blend)}
      return;
    }
    if(afloat>0){
      staff.visible=action.visible=false;
      const u=smooth(afloat);
      for(const side of ["L","R"]){
        const sign=side==="L"?1:-1;
        const head=rig.Head?local(rig.Head):V(0,55,3);
        const rest=V(sign*26,13,7);
        const goal=rest.lerp(head.add(V(sign*10,10,-12)),u);
        reach(side,goal,V(-sign*.67,.68,-.35),palms[side],true);
        leg(side,V(sign*.13,-1,(side==="L"?.53:.42)*u),V(sign*.055,-1,.05*u));
      }
      return;
    }
    if(batTime!==null&&!ridingCamel){bat(batTime);return;}
    if(ridingCamel){
      // The saddle owns the legs even during a cinematic. Leave both arms
      // free for the sling animation or the drawn Y frame below.
      equipTime=0;staff.visible=false;club.visible=true;
      if(aiming)return; // Only the separate first-person arms are visible.
      club.position.set(25,4,-9);club.rotation.set(0,0,0);
      for(const side of ["L","R"]){
        const sign=side==="L"?1:-1;
        leg(side,V(sign*1.1,-.48,.82),V(sign*.08,-1,-.34));
      }
      if(slingFinish)return;
      if(!action.visible){
        reach("L",V(12,13,29),V(-.24,-.29,1));
        if(!rod){reach("R",V(-12,13,29),V(.24,-.29,1));return;}
        // Hold the long shaft near its butt, bring it up behind the
        // right shoulder, drive down outside the neck and pull it back.
        const charged=batTime!==null;
        const time=charged?batTime:.15-swing;
        const lift=charged?smooth((time+2.91)/1.75):smooth((time+.21)/.094);
        const drive=smooth((time+(charged?.36:.116))/(charged?.36:.116));
        const recover=smooth((time-.012)/(charged?.65:.138));
        const wind=lift*(1-drive),hit=drive*(1-recover);
        const grip=reach("R",V(-36-9*wind-14*hit,29+27*wind-23*hit,22-34*wind+12*hit),
                         V(.11,-.29-.36*hit,1));
        const angle=.18-(charged?1.39:1.06)*wind+2.21*hit;
        const side=-.18-.48*wind-.27*hit;
        const axis=V(Math.sin(side),Math.cos(side)*Math.cos(angle),Math.cos(side)*Math.sin(angle));
        staff.quaternion.setFromUnitVectors(up,axis);
        staff.position.copy(grip).sub(V(-2.3,46-24*hit,4.4-1.4*hit).applyQuaternion(staff.quaternion));
        staff.visible=true;
        return;
      }
    }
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
    if(music){
      const song=musicPlayer.play(ctx,out,idle);
      harpMotion(song,motion);
      g.scale.setScalar(.15+.85*lift);g.position.set(14-11*lift,1+(seated?22:16)*lift,9+15*lift);
      g.rotation.set(-.16,.45-.71*lift,.38-.46*lift);
      if(lit!==motion.lit){
        if(lit>=0)strings[lit].material.emissive.setHex(0);
        lit=motion.lit;
        if(lit>=0)strings[lit].material.emissive.setHex(0xa95210);
      }
      // Interpolate between the actual bridge and tuning pin coordinates.
      // The harp is a direct child of the pose root, so no world round trip.
      const h=(motion.y-4)/24;
      g.updateMatrix();
      target.set((motion.index-3)*(2.35+1.07*h),motion.y,5-3*h+motion.z).applyMatrix4(g.matrix);
      pluckDirection.set(.86,-.21,-.39).applyQuaternion(g.quaternion);
      reach("R",target,pluckDirection,tipR);
      reach("L",brace.set(12,6,1).applyMatrix4(g.matrix),holdDirection.set(-.22,-.5,1));
    }
    if(pet&&palms.R){
      // Flex at the waist and chest independently, keeping both feet planted.
      const axis=V(1,0,0).applyQuaternion(root.getWorldQuaternion(new T.Quaternion()));
      for(const [joint,amount] of [[rig.Spine01,.42],[rig.Spine02,.3],[rig.Head,-.12]]){
        if(!joint)continue;
        posed.push([joint,joint.quaternion.clone()]);
        const lateral=axis.clone().applyQuaternion(joint.parent.getWorldQuaternion(new T.Quaternion()).invert());
        joint.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(lateral,amount*pet.bend));
      }
      // Follow the moving crown in rig coordinates, with two short strokes.
      const contact=root.worldToLocal(pet.head.clone());
      contact.z+=8*Math.sin(pet.time*5);contact.y+=3;
      const palm=local(palms.R).lerp(contact,pet.bend);
      staff.visible=false;
      reach("R",palm,V(0,-.45,1),palms.R,true);
      return;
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
function handRig(wardrobe,group,sign,size=.5){
  const hold=group.name==="ClubView"?wrap(group,sign,wardrobe):closedHand(group,sign,wardrobe,group.name==="Fork"&&sign===1,wardrobe.lite);
  return (at,edge,roll)=>hold(at.x,at.y,at.z,group.name==="Fork"?V(sign*22,-8.5,13):V(sign*edge*.99,-12,-14),size,roll);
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
    ends.push([V(s*4,0,0),detail(stick(fork,0xb48452,.13,V(),up),"hide")]);
  }
  for(const s of [-1,1]){
    const pts=Array.from({length:77},(_,i)=>V(s*(3.99+.86*Math.sin(i*.39)),.069+i*.015-.88,.86*Math.cos(i*.39)));
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),76,.061,5),0xbd9665);
    for(let j=0;j<10;j++)add(new T.TubeGeometry(new T.LineCurve3(V(s*.11,-9+j*.38,1.081),V(-s*.11,-8.84+j*.38,1.081)),2,.044,4),0xd6a773)
  }
  const frame=detail(finish(),'ash');fork.add(frame);return {frame,ends};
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
  const pocket=cup(spin,1.56);pocket.position.y=-42;
  add(new T.TorusGeometry(3.15,.81,6,18).rotateY(.52).translate(1,-.4,0),0xbb8446,1);
  spin.add(detail(finish(),'hide'));
}
// Project the fork between the two tips, 77% down the viewport.
// Both render and launch must share this camera-local point during zoom.
export function forkMuzzle(cam){
  return V(0,-.54*30*Math.tan(cam.fov*Math.PI/360),-30);
}
export function viewHands(root,grip,spin,stone,small=false){
  const wardrobe=sleeves(small);
  const old=new T.Group(),fork=new T.Group();
  wardrobe.lite=small;fork.name="Fork";root.add(old,fork);old.add(grip);
  const right=handRig(wardrobe,old,1,.49),brace=handRig(wardrobe,fork,-1,.49),pull=handRig(wardrobe,fork,1,.415);
  const {frame,ends}=yoke(fork);
  braid(spin);
  const pouch=cup(fork,.49);pouch.rotation.x=-.88;
  fork.name="Fork";pouch.name="Sling pouch";
  for(const [,band] of ends)band.name="Band";
  const shot=new T.Mesh(stone.geometry,stone.material);
  shot.scale.set(.85/3.9,.82/3.9,.81/3.9);fork.add(shot);
  const rod=new T.Group(),head=new T.Group();rod.name="ClubView";root.add(rod);rod.add(head);
  const holdRod=handRig(wardrobe,rod,-1);
  stick(head,wood,1,V(0,-3,0),V(0,12,0),1.8);
  bead(head,honey,0,12,0,1.78,1.9,1.78);
  const axis=V(-.84,0,.54).normalize();
  let phase=0,release=1,draw=0,wasPulling=false,castFrom=0,castTo=0;
  return (dt,cam,isFork,charging,power,loaded,eyeRod,swing,look,attack,hold=0)=>{
    wardrobe.dress(look);
    const half=30*Math.tan(cam.fov*Math.PI/360),edge=Math.min(18,half*cam.aspect*.87);
    rod.visible=eyeRod;old.visible=!isFork&&!eyeRod;fork.visible=isFork&&!eyeRod;
    if(eyeRod){
      const a=1-swing/.36,h=Math.sin(Math.PI*clamp((a-.24)/.76));
      head.position.set(-edge*.64+7*h,-6,-25-9*h);
      head.rotation.set(-.23-1.48*h,0,-.24-.6*h);
      if(attack||hold){
        const p=attack?attack.time/attack.len:0,mode=attack?.mode;
        const hit=attack?.contact||.5,dir=mode==="right"||mode==="low"?-1:1;
        const coil=attack?Math.sin(Math.PI*.5*clamp(p/hit))*(1-smooth(clamp((p-hit+.2)/.21))):clamp(hold/.4);
        const drive=Math.sin(Math.PI*clamp(p<hit?.5*p/hit:.5+.5*(p-hit)/(1-hit)));
        const overhead=mode==="slam",jab=mode==="jab",lift=mode==="lift",low=mode==="low";
        const cross=dir*(drive*(jab?5:11)-coil*3);
        head.position.set(-edge*.64+cross,-6+coil*(overhead?10:3)+drive*(lift?4:low?-3:0),-25+3*coil-drive*(jab?15:9));
        head.rotation.set(-.23+.27*coil-drive*(overhead?1.83:1.37),0,-.24-cross*.071);
      }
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
      pull(mid.clone().add(V(.99+recoil*5,-.89-2*recoil,-.26+recoil*2)),edge);
    }else{
      if(charging)phase=(phase+dt*(8+power*6))%(Math.PI*2);
      else if(release<.18)phase=T.MathUtils.lerp(castFrom,castTo,smooth(release/.18));
      else phase=T.MathUtils.lerp(Math.PI,Math.PI*2,smooth((release-.18)/.34))%(Math.PI*2);
      const cast=charging?0:Math.sin(Math.PI*clamp(release/.36));
      grip.position.set(edge*.64+Math.sin(phase)*1.17,-3.4-Math.cos(phase)*1.14,-34-6*cast);
      right(grip.position,edge,.14*Math.sin(phase)+cast*.29);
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
