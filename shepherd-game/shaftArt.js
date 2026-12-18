// Close-range first person props. Static details share one indexed draw per part.
import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
import {seed,stoneNoise} from "./limestone.js?v=3.4.0";
const v=(...p)=>new T.Vector3(...p),Y=v(0,1,0),smooth=T.MathUtils.smoothstep;
function sculpt(){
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
  return {add,oval,band,lathe,finish};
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
function arm(){
  const {lathe,band,finish}=sculpt();
  lathe([[0,-.6],[2.04,-.5],[2.37,2],[2.66,7],[3.35,16],[4.5,28],[4.7,37],[0,38]],skin);
  lathe([[2.37,2],[2.76,2.3],[2.96,7.1],[2.73,7.35]],hide);
  for(const y of [2.6,6.76])band(2.76+(y-2.6)*.037,y,.19,gold);
  for(let j=0;j<4;j++)band(2.79+.04*j,3.2+.83*j,.11,0x7e4427,.08);
  lathe([[3.35,15],[4.48,15.3],[4.84,16.6],[4.55,17.4],[5.65,26],[5.85,38]],0xf0d6ac);
  band(4.72,16.4,.16,0x947046);
  return finish();
}
function grip(root,side){
  const hand=palm(),limb=arm();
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
function stave(club){
  const {lathe,band,finish}=sculpt();
  const profile=club?[[0,-7],[1.6,-6.9],[1.82,-6.3],[1.13,-4],[1.12,3.6],[1.51,8.8],[1.85,13.3],
    [2.24,15],[2.94,17],[3.05,18.2],[2.8,19.5],[2.1,20.42],[1,20.9],[0,21]]:
    [[0,-7],[1.05,-7],[.91,1],[1.1,9],[1.5,11.2],[0,11.2]];
  lathe(profile,club?0x794522:0x572b16,1.6);
  for(let j=0;j<17;j++)band(1.12,-4.15+j*.49,.28,j%3?hide:0x713b22,.15);
  if(club){
    for(let i=0;i<6;i++)band(1.72+.038*i,12.42+.31*i,.155,i%2?0xb7884a:0x512c19,.045);
    band(1.42,6.4,.16,0x462115);
  }else{
    for(let j=0;j<11;j++)band(1.15+j*.047,8.2+j*.39,.28,j>7?0x1f1512:j%2?0x6f4229:0x38231a,.11);
    band(1.29,8,.21,gold);
  }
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
export function equipment(scene,camera){
  const climbing=new T.Group(),lamp=new T.Group(),rod=new T.Group();
  scene.add(climbing);camera.add(lamp,rod);
  const holds=[grip(climbing,-1),grip(climbing,1)],elbow=v();
  const club=stave(true),stick=stave(false),fire=flame();
  lamp.add(stick,fire);rod.add(club);
  const right=grip(rod,1);right(0,0,0,v(12,-13,17),.54);
  const holding=grip(lamp,1);holding(0,0,0,v(14,-15,14),.52);
  // Keep props in front of close walls without detaching them from their hands.
  for(const item of [rod,lamp,climbing]){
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
  return (p,time,pitch,fighting)=>{
    const climb=p.rope!=null;
    climbing.visible=climb;lamp.visible=!climb;rod.visible=fighting;
    if(climb){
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
    const side=fighting?-1:1,edge=Math.min(1,camera.aspect/1.56);
    lamp.scale.x=side*.36;
    lamp.position.set(side*(16.3*edge+.4*Math.cos(t))*.36,(-12.2+bob)*.36,-8.9);
    lamp.rotation.z=side*(.14+.038*Math.sin(t));
    fire.material.uniforms.clock.value=time;
    const beat=p.swing>0?.61-p.swing:0;
    const cock=smooth(beat,0,.125),sweep=smooth(beat,.125,.285),settle=smooth(beat,.31,.61);
    const arc=sweep-settle,wind=cock-sweep;
    rod.position.set((12.5*edge+3*wind-11*arc)*.36,(-11.5+3*wind+6*arc+bob)*.36,-8-1.6*arc);
    rod.rotation.set(-.33+wind*.51-arc*.96,.19-arc*.68,.24-wind*.85+arc*.74,"YXZ");
  };
}

export function pottery(){
  const {lathe,band,finish}=sculpt();
  lathe([[0,0],[6,0],[9,3],[11.5,10],[12.2,16],[11,19],[7,23],[5.1,24],[5.1,27],[6.5,28],[6.5,29],[4.4,29],[4,26],[4,22],[0,17]],0xb56034,.76);
  for(const y of [14,16,18])band(12.1-Math.abs(y-16)*.22,y,.46,y===16?0x7c3922:0xd6aa6a);
  band(5.46,27.44,.42,0xe0b173);
  const jar=finish();jar.name="Cistern jar";return jar;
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
  const blade=stave(true);blade.position.set(-10,37,5);
  standIn.add(finish(),blade);body.add(standIn);
  body.visible=false;body.userData={type:"bandit",banditFallback:standIn};
  scene.add(body);
  return body;
}
const q=new T.Quaternion(),parentInv=new T.Quaternion(),delta=new T.Quaternion(),axis=v();
export function animate(body,f,height){
  body.visible=!!f?.lit;
  if(!body.visible)return;
  const death=f.mode==="fallen"?smooth(.85-f.timer,0,.73):0;
  const wind=f.mode==="wind"?smooth(.56-f.timer,0,.52):0;
  const attack=f.mode==="recover"?1-smooth(.57-f.timer,.11,.56):0;
  const arc=f.mode==="recover"?smooth(.57-f.timer,0,.14):0;
  const raised=wind+attack*(1-arc),cut=arc*attack;
  const stagger=(f.stun||0)/.28;
  const stride=f.moving?Math.sin(f.phase):0;
  body.position.set(f.x,height+1.7+.88*Math.abs(stride)-4.2*(1-raised),f.z);
  body.rotation.set(-death*1.36,f.yaw,death*.38,"YXZ");
  const rig=body.userData.banditRig;
  if(!rig){
    body.userData.banditFallback.rotation.x=.24+cut*.29;
    body.userData.banditFallback.children[1].rotation.x=.56*raised-1.58*cut;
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
  const crouch=1-.56*raised;
  bend("Spine01",.36*crouch+.18*cut-.43*stagger);
  bend("Spine02",.21*crouch+.19*cut);
  bend("Spine02",.33*raised-.44*cut,0,1,0);
  bend("Head",-.45*crouch-.11*cut);
  for(const side of [-1,1]){
    const leg=side<0?"R_":"L_";
    bend(leg+"Thigh",-.54*crouch+side*stride*.45);
    bend(leg+"Calf",1.03*crouch+Math.max(0,-side*stride)*.4);
  }
  bend("L_Upperarm",-.78-.24*stride-.27*raised);
  bend("L_Forearm",-.54);
  bend("R_Upperarm",-.71+.16*stride-.74*raised-.83*cut);
  bend("R_Upperarm",-.46*raised+.54*cut,0,0,1);
  bend("R_Forearm",-.24-.12*raised+.39*cut);
  bend("R_Hand",.28+1.32*raised+1.76*cut);
}
