import {brocade} from "./formal.js?v=3.16.1";
import {wares,special} from "./attire.js?v=3.16.0";
import {fallTime} from "./bandit.js?v=3.24.0";
// Close-range first person props. Static details share one indexed draw per part.
import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
import {seed,stoneNoise} from "./limestone.js?v=3.4.0";
const v=(...p)=>new T.Vector3(...p),Y=v(0,1,0),smooth=T.MathUtils.smoothstep;
export function sculpt(){
  const parts=[];
  function add(g,color,detail=0){
    g.deleteAttribute("uv");
    const p=g.attributes.position,c=new T.Color(color),a=[];
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      const grain=.18*stoneNoise(x*6,y*.33,z*6)+.24*stoneNoise(x*1.6,y*.13,z*1.6);
      const k=.95+detail*grain+.046*stoneNoise(x*3,y*4,z*5);
      a.push(c.r*k,c.g*k,c.b*k);
    }
    g.setAttribute("color",new T.Float32BufferAttribute(a,3));parts.push(g);
  }
  function oval(x,y,z,a,b,c,col,turn=0){
    add(new T.SphereGeometry(1,12,9).scale(a,b,c).rotateZ(turn).translate(x,y,z),col);
  }
  function band(r,y,t,col,tilt=0){
    add(new T.TorusGeometry(r,t,6,22).rotateX(Math.PI/2).rotateZ(tilt).translate(0,y,0),col);
  }
  function lathe(rows,col,grain=0){
    add(new T.LatheGeometry(rows.map(a=>new T.Vector2(...a)),32),col,grain);
  }
  function finish(){
    const m=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.73}));
    return m;
  }
  return {add,oval,band,lathe,finish,geometry:()=>mergeGeometries(parts)};
}
const skin=0xb77047,light=0xc07c53,hide=0x4b2417,gold=0xbc8145;
function palm(){
  const {add,oval,finish}=sculpt();
  oval(3.24,-.2,.55,1.6,4.2,2.85,skin,-.13);
  oval(3.1,-1,2.05,1.55,2.8,1.58,skin,-.42);
  // Curl each finger around the rope with progressively shorter distal joints.
  for(let i=0;i<4;i++){
    const y=2.46-i*1.62,r=[.86,.9,.84,.74][i],s=1-i*.048;
    const path=new T.CatmullRomCurve3([[3.82,y,-.28],[2.86,y+.14,-2.02],
      [1.07,y+.18,-2.87],[-1.4*s,y+.12,-2.6],[-2.87*s,y,-.98],[-3.02*s,y-.18,.8*s]].map(p=>v(...p)));
    add(new T.TubeGeometry(path,14,r,8,false),i%2?skin:light);
    oval(-3.02*s,y-.18,.8*s,r,r,r,light);
    oval(-3.03*s,y-.18,1.34*s,r*.73,r*.66,.29,0xd49771);
    oval(3.08,y,-1.65,1.08,r*1.08,1,skin);
  }
  const thumb=new T.CatmullRomCurve3([v(3.7,-1.7,1.9),v(2.67,.34,2.83),v(.69,1.8,3.04),v(-.96,2.35,2.83)]);
  add(new T.TubeGeometry(thumb,12,1.02,9,false),light);
  oval(-.98,2.35,2.83,1.12,1,1.02,light);
  oval(-1,2.46,3.68,.83,.65,.22,0xe4ab86,.24);
  return finish();
}
// The two camera rigs have different lighting but share a single cut per
// rig. Dress only on changes, never bake cloth colours into the hand.
function sleeveCut(formal,small){
  const {lathe,band,geometry:buildWrist}=sculpt();
  lathe([[0,-.6],[2.04,-.5],[2.37,2],[2.56,formal?3:7.6],[0,formal?3.1:7.7]],skin);
  if(!formal){
    lathe([[2.37,2],[2.76,2.3],[2.96,7.1],[2.73,7.35]],hide);
    for(const y of [2.6,6.76])band(2.76+(y-2.6)*.037,y,.19,gold);
    for(let j=0;j<4;j++)band(2.79+.04*j,3.2+.83*j,.11,0x7e4427,.08);
  }else{
    lathe([[2.1,1.25],[2.68,1.28],[2.8,1.55],[2.91,3.9],[2.4,4]],0xfff9ed);
    band(2.77,1.64,.073,0xd1cabe);
  }
  const start=formal?3.2:4.72,r=formal?3.16:3.38;
  const rows=[[r-.69,0,.52],[r-.15,.06,.8],[r,.26,1],[r+.06,.53,1],
    [r+.08,.71,.7],[r+.12,.86,.94],[r+.14,1.38,1],[r+.17,1.58,.73],
    [r+.2,1.74,.93],[r+.24,2.85,1],[r+.14,3.14,.68],[r+.18,3.46,.83],
    [r+.5,4.6,1],[r+.36,5.25,.72],[r+.54,6.4,.97],[4.46,10,.92],[5.16,17,1],[5.81,38-start,.89]];
  const cloth=new T.LatheGeometry(rows.map(([radius,y])=>new T.Vector2(radius,y+start)),small?20:32);
  const {position:p,uv}=cloth.attributes,shade=new Float32Array(p.count),color=new T.Float32BufferAttribute(new Float32Array(p.count*3),3);
  for(let i=0;i<p.count;i++){
    const j=i%rows.length,[,y,k]=rows[j],u=uv.getX(i),a=u*Math.PI*2;
    const fold=Math.sin(7*a+y*.28)+.48*Math.sin(11*a-y*.16);
    const ripple=fold*(y<3.45?.008:.028);
    p.setXYZ(i,p.getX(i)*(1+ripple),p.getY(i)+.075*Math.sin(a*3+y*.12),p.getZ(i)*(1+ripple));
    shade[i]=k*(1+.056*fold);
    uv.setXY(i,u*4,y/6.5);
  }
  cloth.computeVertexNormals();cloth.setAttribute("color",color);
  const wrist=buildWrist();
  if(!formal)wrist.scale(1,.65,1);
  wrist.setAttribute("uv",new T.Float32BufferAttribute(new Float32Array(wrist.attributes.position.count*2),2));
  const geometry=mergeGeometries([wrist,cloth]),offset=wrist.attributes.position.count;
  const colors=geometry.attributes.color,c=new T.Color();
  function tint(inner,outer){
    const base=inner===7?0x242633:inner===8?0xc7ccdb:wares[2][inner].tint;
    const trim=outer===special?0xf6bc54:0xe6e5db;
    for(let i=0;i<p.count;i++){
      const j=i%rows.length;
      let hex=base;
      if(!formal&&outer){
        if(j>=3&&j<=10)hex=wares[1][outer].tint;
        if(j===4||j===9||(j===6&&Math.floor(i/rows.length)%2===0))hex=trim;
      }else if(inner===7&&j>=4&&j<=6)hex=0x383947;
      c.setHex(hex).multiplyScalar(shade[i]);
      colors.setXYZ(offset+i,c.r,c.g,c.b);
    }
    colors.needsUpdate=true;
  }
  return {geometry,tint};
}
export function sleeves(small=false){
  const cuts=[],arms=[];
  let key=-1;
  function attach(){
    const linen=cuts[0]??=sleeveCut(false,small);
    const plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.73});
    const mesh=new T.Mesh(linen.geometry,plain);mesh.name="DavidSleeve";
    arms.push({mesh,plain});return mesh;
  }
  function dress(look){
    const inner=look?.[2]??0,formal=inner>=7,outer=formal?0:look?.[1]??0;
    const next=inner*8+outer;
    if(key===next)return;
    key=next;
    const cut=cuts[+formal]??=sleeveCut(formal,small);
    cut.tint(inner,outer);
    for(const arm of arms){
      const {mesh,plain}=arm;
      if(inner===8&&!arm.silver){
        const silver=plain.clone();
        // Preserve the torch's near-field light correction on the new material.
        silver.onBeforeCompile=plain.onBeforeCompile;
        silver.customProgramCacheKey=plain.customProgramCacheKey;
        Object.assign(silver,brocade(small));silver.roughness=.5;
        arm.silver=silver;
      }
      mesh.geometry=cut.geometry;
      mesh.material=inner===8?arm.silver:plain;
    }
  }
  return {attach,dress};
}
export function grip(root,side,wardrobe){
  const hand=palm(),limb=wardrobe.attach();
  hand.scale.x=side;root.add(hand,limb);
  const axis=v();
  return (x,y,z,elbow,scale,opening=0)=>{
    hand.position.set(x+side*opening,y,z);
    hand.scale.set(side*scale,scale,scale);
    hand.rotation.y=side*opening*.1;
    limb.position.copy(hand.position);
    limb.position.x+=3.35*side*scale;
    limb.position.y-=1.56*scale;limb.position.z+=scale;
    axis.subVectors(elbow,limb.position);
    limb.scale.set(scale,Math.max(.45,axis.length()/27),scale);
    limb.quaternion.setFromUnitVectors(Y,axis.normalize());
  };
}
function torchHandle(){
  const {lathe,band,finish}=sculpt();
  lathe([[0,-7],[1.05,-7],[.91,1],[1.1,9],[1.5,11.2],[0,11.2]],0x572b16,1.6);
  for(let j=0;j<17;j++)band(1.12,-4.15+j*.49,.28,j%3?hide:0x713b22,.15);
  for(let j=0;j<11;j++)band(1.15+j*.047,8.2+j*.39,.28,j>7?0x1f1512:j%2?0x6f4229:0x38231a,.11);
  band(1.29,8,.21,gold);
  return finish();
}
function flame(){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock:{value:0}},
    vertexShader:`varying vec2 st;
    void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float clock;
    float hash(vec2 a){return fract(sin(dot(a,vec2(34.12,86.13)))*1537.1);}
    float noise2(vec2 a){
      vec2 i=floor(a),f=fract(a); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec2 p=st-vec2(.5,.26); float t=clock;
      vec2 flow=p*vec2(12.,8.)-vec2(0.,t*5.);
      float n=noise2(flow)+.51*noise2(flow*2.07)-.74;
      float x=p.x+.06*sin(13.*p.y-t*6.)*p.y+.11*n;
      float h=p.y+n*.21;
      float heat=(.15-.225*h-abs(x))*smoothstep(-.14,.04,h);
      float a=smoothstep(.0,.045,heat);
      float core=smoothstep(.016,.099,heat);
      float glow=.48*exp(-13.*length(p-vec2(0.,.11)));
      vec3 c=mix(vec3(1.5,.155,.009),vec3(6.,2.6,.54),core);
      float spark=0.;
      for(int j=0;j<5;j++){
        float id=float(j),k=fract(t*.75+id*.217);
        vec2 q=p-vec2(.15*sin(id*4.+k*6.)*(.5+k),.12+.66*k);
        spark+=exp(-240.*length(q*vec2(1.,.54)))*(1.-k);
      }
      gl_FragColor=vec4(c+spark*3.,min(1.,a+glow+spark*2.));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(15,15),mat);
  mesh.position.set(0,15.82,2.38);return mesh;
}
export function equipment(scene,camera,small=false){
  const wardrobe=sleeves(small);
  const climbing=new T.Group(),lamp=new T.Group();
  scene.add(climbing);camera.add(lamp);
  const holds=[grip(climbing,-1,wardrobe),grip(climbing,1,wardrobe)],elbow=v();
  const stick=torchHandle(),fire=flame();
  lamp.add(stick,fire);
  const holding=grip(lamp,1,wardrobe),armEnd=v();
  // Keep props in front of close walls without detaching them from their hands.
  for(const item of [lamp,climbing]){
    if(item!==climbing)item.scale.setScalar(.36);
    item.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){
      o.material.roughness=.84;
      if(item===climbing)o.material.color.multiplyScalar(.63);
      // Camera props sit inside the point light falloff. Limit near-field glare
      // while retaining soft fill on the knuckles facing away from the flame.
      o.material.customProgramCacheKey=()=>"close-wood";
      o.material.onBeforeCompile=shader=>{
        shader.vertexShader="varying vec3 craft;\n"+shader.vertexShader.replace("#include <begin_vertex>",
          "#include <begin_vertex>\n craft=position;");
        shader.fragmentShader="varying vec3 craft;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
          float lines=sin(craft.x*25.+craft.z*18.+sin(craft.y*1.7)+sin(craft.x*37.+craft.z*27.));
          float fleck=.95+.05*lines;
          vec3 nFill=diffuseColor.rgb*(.35+.5*max(0.,dot(normal,normalize(vec3(-.45,.73,.56)))));
          vec3 illumination=outgoingLight/(.001+diffuseColor.rgb);
          outgoingLight=fleck*(nFill+diffuseColor.rgb*(illumination/(2.+.49*illumination)));
          #include <opaque_fragment>`);
      };
    }});
  }
  return (p,time,pitch,light,look)=>{
    wardrobe.dress(look);
    const climb=p.rope!=null;
    climbing.visible=climb;lamp.visible=!climb;
    if(climb){
      light.set(0,6,-15);
      // A planted hand remains at a fixed point on the rope. The other
      // releases, clears the rope to the side, reaches up and curls back in.
      for(let j=0;j<2;j++){
        const side=j?1:-1,offset=24*j;
        const cycle=(p.rope+offset)/48;
        const phase=cycle-Math.floor(cycle),lift=smooth(phase,.52,.98);
        const y=48*Math.floor(cycle)-offset+62+48*lift+14*Math.sin(pitch);
        const release=Math.sin(Math.PI*lift);
        elbow.set(side*21,p.rope+30,32);
        holds[j](0,y,release*3,elbow,1,release*5.5);
      }
      return;
    }
    const t=p.step*.044,bob=.47*Math.sin(t*1.85)+.12*Math.sin(time*3.1);
    const edge=Math.min(1,camera.aspect/1.56);
    const beat=p.swing>0?.61-p.swing:0;
    const sweep=smooth(beat,.105,.316),wind=smooth(beat,0,.105)-sweep;
    const cross=sweep-smooth(beat,.34,.61),reach=Math.sin(Math.PI*sweep);
    lamp.position.set((15.3*edge+.4*Math.cos(t)+1.9*wind-21*cross)*.36,
      (-10.5+bob+3*wind+6*reach+2*cross)*.36,-8.9+wind-3.1*reach);
    lamp.rotation.set(.41*wind-.95*reach-.48*cross,-.47*cross,
      .14+.038*Math.sin(t)-.49*wind+1.07*cross,"YXZ");
    // The elbow stays at the right edge of the screen as the wrist rotates.
    armEnd.set(12,-7.35,-4.7).sub(lamp.position).applyQuaternion(lamp.quaternion.clone().invert()).divideScalar(.36);
    holding(0,0,0,armEnd,.52);
    fire.quaternion.copy(lamp.quaternion).invert();
    fire.rotation.z-=.39*reach;
    fire.position.set(0,12.6,0).add(v(0,3.22,1.35).applyQuaternion(fire.quaternion));
    fire.material.uniforms.clock.value=time;
    light.copy(fire.position).multiplyScalar(.36).applyQuaternion(lamp.quaternion).add(lamp.position);
    light.z-=5;
  };
}

export function pottery(){
  const {lathe,band,finish}=sculpt();
  lathe([[0,0],[6,0],[9,3],[11.5,10],[12.2,16],[11,19],[7,23],[5.1,24],[5.1,27],[6.5,28],[6.5,29],[4.4,29],[4,26],[4,22],[0,17]],0xb56034,.76);
  for(const y of [14,16,18])band(12.1-Math.abs(y-16)*.22,y,.46,y===16?0x7c3922:0xd6aa6a);
  band(5.46,27.44,.42,0xe0b173);
  const jar=finish();jar.name="Cistern jar";return jar;
}

// Both bandit LODs have a thin bridge from the grip to the right sandal.
// Remove only that bridge, then lock the blade to the wrist in bind pose.
// Do this once on the loaded template, never on each frame or each clone.
export function fitSword(model){
  model.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(model),center=box.getCenter(v());
  const scale=70/(box.max.y-box.min.y),point=v();
  model.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return;
    const hand=mesh.skeleton.bones.findIndex(b=>b.name==="R_Hand");
    const g=mesh.geometry,{position,skinIndex,skinWeight}=g.attributes;
    if(hand<0||!g.index||![54564,8264].includes(position.count))return;
    const bridge=new Uint8Array(position.count);
    for(let i=0;i<position.count;i++){
      mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
      const x=(point.x-center.x)*scale,y=(point.y-box.min.y)*scale,z=(point.z-center.z)*scale;
      if(x> -8||z<2.7)continue;
      if(y>5.8&&y<25.5)bridge[i]=1;
      if(y>=25.5){
        skinIndex.setXYZW(i,hand,0,0,0);
        skinWeight.setXYZW(i,1,0,0,0);
      }
    }
    const kept=[],a=g.index.array;
    for(let j=0;j<a.length;j+=3){
      if(!bridge[a[j]]&&!bridge[a[j+1]]&&!bridge[a[j+2]])kept.push(a[j],a[j+1],a[j+2]);
    }
    g.setIndex(kept);
    skinIndex.needsUpdate=skinWeight.needsUpdate=true;
    mesh.material.metalness=.12;
  });
}
export function curvedSword(){
  const {add,finish}=sculpt();
  add(new T.CylinderGeometry(1.35,1.6,10,8).toNonIndexed(),0x573423);
  add(new T.BoxGeometry(3,1.7,10).toNonIndexed().translate(0,5,0),0xa37435);
  const edge=new T.Shape();
  edge.moveTo(-2,5);edge.lineTo(2,5);edge.quadraticCurveTo(5,31,-8,40);
  edge.quadraticCurveTo(-.7,27,-2,5);
  add(new T.ExtrudeGeometry(edge,{depth:.65,bevelSize:.16,bevelThickness:.1,bevelSegments:1,curveSegments:9})
    .rotateY(Math.PI*.5),0xb2bcc1);
  return finish();
}

// The surface bandit's skinned asset is cloned by the game, never registered
// in the outdoor enemy list. Keep a jointed silhouette for offline asset errors.
export function adversary(scene){
  const body=new T.Group(),standIn=new T.Group();
  const {oval,finish}=sculpt();
  oval(0,28,0,11,18,7,0x38251f);
  oval(0,48,1,7,9,7,skin);
  oval(0,52,0,8.5,6,8,0x181316);
  oval(0,45,4,7,5,5,0x21191c);
  for(const side of [-1,1])oval(side*6,12,0,4.6,13,5,0x453024);
  const blade=curvedSword();blade.position.set(-10,37,5);
  standIn.add(finish(),blade);body.add(standIn);
  body.visible=false;body.userData={type:"bandit",banditFallback:standIn};
  scene.add(body);
  return body;
}
const q=new T.Quaternion(),parentInv=new T.Quaternion(),delta=new T.Quaternion(),axis=v();
// Fade only private materials. The imported rig and other clones share maps.
const fades=new WeakMap();
export function resetFade(body){
  const entries=fades.get(body);
  if(!entries)return;
  for(const [part,original,copies] of entries){
    part.material=original;
    for(const m of copies)m.dispose();
  }
  fades.delete(body);
}
function fade(body,alpha){
  if(alpha>=1){resetFade(body);return;}
  let entries=fades.get(body);
  if(entries&&entries.some(([part])=>!part.parent)){resetFade(body);entries=null;}
  if(!entries){
    entries=[];
    body.traverse(part=>{
      if(!part.isMesh)return;
      const original=part.material,copies=[original].flat().map(m=>m.clone());
      for(const m of copies){m.transparent=true;m.depthWrite=false;}
      part.material=Array.isArray(original)?copies:copies[0];
      entries.push([part,original,copies]);
    });
    fades.set(body,entries);
  }
  for(const [part,original,copies] of entries)for(const m of copies)m.opacity=alpha;
}
export function animate(body,f,height){
  body.visible=!!f?.lit;
  if(!body.visible){resetFade(body);return;}
  const down=f.mode==="fallen",age=fallTime-f.timer;
  fade(body,down||f.mode==="escape"?smooth(f.timer,0,.96):1);
  const death=down?smooth(age,.12,.85):0;
  const buckle=down?Math.sin(Math.PI*smooth(age,0,.75)):0;
  const t=f.mode==="wind" ? .56-f.timer : f.mode==="recover" ? 1.13-f.timer : 0;
  const swing=smooth(t,.403,.607),follow=1-smooth(t,.695,1.13);
  const raised=smooth(t,0,.385)*(1-swing),cut=swing*follow;
  const stagger=(f.stun||0)/.28;
  const stride=f.moving?Math.sin(f.phase):0;
  const crouch=(f.city ? .14 : .96)*(1-.6*raised)*(1-death)+buckle*.72;
  body.position.set(f.x,height+1+.88*Math.abs(stride)-4.2*crouch+15*death,f.z);
  body.rotation.set(-death*1.51,f.yaw+(f.turn||0)*death,death*.13-.12*Math.sin(Math.PI*(f.dodge||0)/.29),"YXZ");
  const rig=body.userData.banditRig;
  if(!rig){
    const stand=body.userData.banditFallback;
    if(stand){
      stand.rotation.x=.19*crouch+cut*.22;
      const blade=stand.children.at(-1);
      if(blade)blade.rotation.x=.28-.89*raised+1.35*cut;
    }
    return;
  }
  if(!rig.R_Hand){
    const bone=body.userData.importedModel.getObjectByName("R_Hand");
    if(bone)rig.R_Hand={bone,base:bone.rotation.clone()};
  }
  for(const entry of Object.values(rig))entry.bone.rotation.copy(entry.base);
  // Parent-space delta around the character's lateral axis, independent of
  // mirrored joint rest orientations in the rig.
  body.getWorldQuaternion(q);
  function bend(name,amount,x=1,y=0,z=0){
    const bone=rig[name]?.bone;
    if(!bone)return;
    bone.parent.getWorldQuaternion(parentInv).invert();
    axis.set(x,y,z).applyQuaternion(q).applyQuaternion(parentInv);
    bone.quaternion.premultiply(delta.setFromAxisAngle(axis,amount));
  }

  bend("Spine01",.36*crouch+.27*cut-.43*stagger-.12*raised);
  bend("Spine02",.21*crouch+.19*cut);
  bend("Spine02",.44*raised-.58*cut,0,1,0);
  bend("Head",-.45*crouch-.11*cut);
  for(const side of [-1,1]){
    const leg=side<0?"R_":"L_";
    bend(leg+"Thigh",-.54*crouch+side*stride*.45);
    bend(leg+"Calf",1.03*crouch+Math.max(0,-side*stride)*.4);
  }
  bend("L_Upperarm",-.78-.24*stride-.27*raised+.86*death);
  bend("L_Forearm",-.54+.43*death);
  bend("R_Upperarm",-.71+.26*stride-1.19*raised-.97*cut+.78*death);
  bend("R_Upperarm",-.50*raised+.61*cut-.59*death,0,0,1);
  bend("R_Forearm",-.24-.12*raised+.39*cut);
  bend("R_Hand",.28+.62*raised+2.19*cut-.26*death);
}

// Units match the 40-unit metre in town.js. One batched mesh and one
// material per species, built only on first sight in torchlight.
export function crawler(kind,mobile){
  const snake=kind==="snake",parts=[];
  function add(g,color,segment=0){
    const p=g.attributes.position,c=new T.Color(color),rgb=[],flex=[];
    for(let j=0;j<p.count;j++){
      const z=p.getZ(j),x=p.getX(j),y=p.getY(j);
      const mottling=.91+.13*Math.sin(x*22+z*16)+.09*Math.sin(y*42+z*24);
      const patch=Math.cos(2.6*z+1.62*Math.abs(x));
      const shade=mottling*(snake&&segment===0?(y<.53?1.46:patch>.24?.37:patch>-.13?1.36:1):1);
      rgb.push(c.r*shade,c.g*shade,c.b*shade);flex.push(segment);
    }
    g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    g.setAttribute("partId",new T.Float32BufferAttribute(flex,1));parts.push(g);
  }
  function oval(x,y,z,a,b,c,col,id=0){
    add(new T.SphereGeometry(1,mobile?8:14,mobile?5:9).scale(a,b,c).translate(x,y,z),col,id);
  }
  function bone(a,b,r,s,col,id){
    const d=b.clone().sub(a),m=a.clone().lerp(b,.5);
    add(new T.CylinderGeometry(s,r,d.length(),mobile?6:9,1,true)
      .applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,d.normalize())).translate(m.x,m.y,m.z),col,id);
  }
  if(snake){
    const tube=new T.CylinderGeometry(1,1,24,mobile?10:16,mobile?56:82, true).rotateX(Math.PI/2);
    const p=tube.attributes.position;
    for(let j=0;j<p.count;j++){
      const z=p.getZ(j),r=(.04+.98*smooth(z,-12,-3))*(1-.3*smooth(z,5,11));
      p.setXYZ(j,p.getX(j)*r,r*(.83+.8*p.getY(j)),z);
    }
    tube.computeVertexNormals();add(tube,0x986431);
    oval(0,1,12.4,1.13,.72,1.72,0x97602c,1);
    oval(0,.61,12.88,.94,.42,1.38,0xe3bb76,1);
    for(const k of [-1,1]){
      oval(.92*k,1.31,12.96,.216,.22,.25,0xe9bc5a,1);
      oval(1.035*k,1.38,13.08,.084,.165,.11,0x170d08,1);
      bone(v(0,.8,13.9),v(.32*k,.65,15.1),.072,.018,0xb93323,1);
    }
  }else{
    for(let j=0;j<6;j++)oval(0,.85,-2.08+j*.79,.9+.23*Math.sin(j*.64),.65,.59,j%2?0xb06925:0x854017);
    for(const k of [-1,1]){
      for(let j=0;j<4;j++){
        const z=-1.84+j*.89,id=k*(j%2?1:-1);
        const knee=v(k*(2.06+.22*Math.sin(j)),1.2,z+.35*(j-1.5));
        bone(v(k*.52,.8,z),knee,.2,.164,0x97451d,id);
        oval(knee.x,knee.y,knee.z,.197,.19,.193,0x8e4218,id);
        bone(knee,v(k*3.22,.04,z+.98*(j-1.5)),.18,.048,0xb0662b,id);
      }
      bone(v(k*.57,.8,1.3),v(2.29*k,1,2.88),.295,.23,0x864216,2);
      oval(2.25*k,1,3.05,.59,.56,.98,0x9e5218,2);
      for(const j of [-1,1]){
        const hinge=v(k*2.21+j*.425,1.03,4.08);
        bone(v(k*2.25+j*.28,1,3.45),hinge,.283,.172,0x763311,2);
        oval(hinge.x,hinge.y,hinge.z,.175,.17,.18,0x61260e,2);
        bone(hinge,v(k*2.08+j*.14,1.18,4.75),.169,.022,0x4a1c0c,2);
      }
      oval(.36*k,1.39,1.82,.17,.19,.19,0x100902);
    }
    let tail=v(0,.84,-2.12);
    for(let j=0;j<8;j++){
      const a=(j+1)*.459,next=v(0,2.57-1.82*Math.cos(a),-2.12-1.74*Math.sin(a));
      bone(tail,next,.31,.385,0xb26218,3);
      oval(next.x,next.y,next.z,.41,.4,.38,j===7?0x6a2d10:0xc98430,3);tail=next;
    }
    bone(tail,v(0,2.93,-.62),.23,.018,0x27140c,3);
  }
  const g=mergeGeometries(parts),material=new T.MeshStandardMaterial({vertexColors:true,roughness:snake?.29:.235,metalness:.045});
  const mesh=new T.Mesh(g,material),motion=new T.Vector4(),tilt=new T.Vector2();
  mesh.name=kind;g.computeBoundingSphere();g.boundingSphere.radius+=7;
  material.customProgramCacheKey=()=>"cave-"+kind;
  material.onBeforeCompile=s=>{
    s.uniforms.crawl={value:motion};s.uniforms.tilt={value:tilt};
    s.vertexShader="attribute float partId; uniform vec4 crawl; uniform vec2 tilt;\n"+s.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n"+(snake?`
        float neck=smoothstep(3.,12.,position.z);
        transformed.x+=sin(crawl.x-position.z*.43)*(1.-neck*.86)*1.56;
        transformed.y+=neck*(1.23+.24*sin(crawl.x)+3.44*crawl.z);
        transformed.z+=neck*4.7*crawl.w;`:`
        if(abs(partId)==1.){
          float stepPhase=crawl.x+position.z*.62;
          transformed.z+=.48*partId*sin(stepPhase)*crawl.y;
          transformed.y+=.38*max(0.,partId*cos(stepPhase))*crawl.y;
        }else if(partId==2.)transformed.z+=crawl.w*1.02;
        else if(partId==3.){
          float tip=smoothstep(1.2,4.1,position.y);
          transformed.z+=tip*(.43*sin(crawl.x*.36)+2.3*crawl.w);
          transformed.y+=tip*(crawl.z-.91*crawl.w);
        }`)+`
        transformed.y+=dot(tilt,clamp(vec2(-position.z,position.z)/${snake?"9.":"3.5"},0.,1.));`);
    // Microscale relief in rest coordinates, so highlights move with the skin.
    s.vertexShader="varying vec3 skinCoord;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nskinCoord=position;");
    s.fragmentShader="varying vec3 skinCoord;\n"+s.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      ${snake?`float stripe=cos(skinCoord.z*2.4+abs(skinCoord.x)*2.25);
      float pattern=smoothstep(.1,.36,stripe)*smoothstep(.6,1.0,skinCoord.y)*(1.-smoothstep(10.5,11.6,skinCoord.z));
      diffuseColor.rgb*=1.-.75*pattern;`:''}
      vec2 scaleUV=vec2(skinCoord.z,skinCoord.x+.6*skinCoord.y)*${snake?'17.':'32.'};
      vec2 facet=sin(scaleUV.xx+vec2(1.,-1.)*scaleUV.yy);
      float relief=1.-smoothstep(.5,2.8,length(fwidth(scaleUV)));
      normal=normalize(normal+.034*relief*vec3(facet,0.));
      roughnessFactor+=.092*(1.-facet.x*facet.y*relief);
      diffuseColor.rgb+=vec3(.15,.107,.051)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    `);
  };
  const h=mesh.userData.heights=[0,0,0];
  mesh.userData.motion=(f,time)=>{
    const attack=f.mode==="wind"?smooth(.56-f.timer,.44,.56):f.mode==="recover"?1-smooth(.57-f.timer,0,.22):0;
    motion.set(time*1.65+f.phase*(snake?2.5:4),f.moving?1:0,f.mode==="wind"?1-attack:0,attack);
    tilt.set(h[0]-h[1],h[2]-h[1]);
    mesh.scale.setScalar(f.mode==="fallen"?smooth(f.timer,0,.79):f.mode==="escape"?smooth(f.timer,0,.47):1);
  };
  return mesh;
}

// Both guard LODs are baked into one mesh. Reuse the same vertex buffers
// and texture, partition only the index buffer around the shaft and fist.
export function guardRig(model,k){
  const part=model.getObjectByProperty("isMesh",true),src=part?.geometry;
  if(!src?.index)return;
  const pos=src.attributes.position,pts=[],weights=new Float32Array(pos.count*2);
  const fist=v(-35.5,78,28);
  for(let j=0;j<pos.count;j++){
    const p=v().fromBufferAttribute(pos,j).applyMatrix4(part.matrixWorld).divideScalar(k);
    pts.push(p);
    weights[2*j]=Math.sign(p.x)*(1-smooth(p.y,9,48));
    weights[2*j+1]=1-smooth(p.distanceTo(fist),13,29);
  }
  const armor=[],pole=[],center=v(),ix=src.index.array;
  for(let j=0;j<ix.length;j+=3){
    const a=ix[j],b=ix[j+1],c=ix[j+2];
    const {x,y,z}=center.copy(pts[a]).add(pts[b]).add(pts[c]).divideScalar(3);
    const shaft=(y<69||y>88)&&Math.abs(x+24+.144*y)<(y>128?11:5.3)&&Math.abs(z-28)<(y>128?8:5.2);
    (shaft?pole:armor).push(a,b,c);
  }
  if(!pole.length)return;
  function share(indices){
    const g=new T.BufferGeometry();
    for(const [name,attr] of Object.entries(src.attributes))g.setAttribute(name,attr);
    g.setIndex(indices);return g;
  }
  const pivot=new T.Group(),spear=new T.Mesh(share(pole),part.material);
  spear.name="Guard spear";
  const grip=fist.multiplyScalar(k).applyMatrix4(part.matrixWorld.clone().invert());
  spear.position.copy(grip).negate();pivot.add(spear);part.add(pivot);
  part.geometry=share(armor);
  part.geometry.setAttribute("guardWeight",new T.BufferAttribute(weights,2));
  part.material=part.material.clone();
  const stride={value:new T.Vector3()},unit=k/part.matrixWorld.elements[0];
  part.material.onBeforeCompile=shader=>{
    shader.uniforms.guardStep=stride;
    shader.vertexShader="attribute vec2 guardWeight;uniform vec3 guardStep;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>",`#include <begin_vertex>
      transformed.z+=dot(guardWeight,guardStep.xy);
      transformed.y+=abs(guardWeight.x)*max(0.,sign(guardWeight.x)*guardStep.z);`);
  };
  return (step,ready,lunge)=>{
    const reach=ready*(6+10*lunge)*unit;
    stride.value.set(step*17*unit,reach,step*6*unit);
    pivot.position.copy(grip);pivot.position.z+=reach;
    pivot.rotation.x=ready*(1.39+.06*lunge+.025*step);
    pivot.rotation.z=-ready*.125;
  };
}
