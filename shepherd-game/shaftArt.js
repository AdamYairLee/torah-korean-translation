import {fibers} from "./living.js?v=3.32.0";
import {brocade} from "./formal.js?v=3.16.1";
import {wares,special} from "./attire.js?v=3.16.0";
import {fallTime} from "./bandit.js?v=3.27.0";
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
    const digit=new T.TubeGeometry(path,14,r,8,false),a=digit.attributes.position;
    for(let j=0;j<a.count;j++){
      const u=Math.floor(j/9)/14,c=path.getPointAt(u);
      const b=v().fromBufferAttribute(a,j).sub(c).multiplyScalar(1.05-.22*u+.059*Math.cos(u*5*Math.PI)).add(c);
      a.setXYZ(j,b.x,b.y,b.z);
    }
    digit.computeVertexNormals();
    add(digit,i%2?skin:light);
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
    const plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,bumpMap:fibers(small),bumpScale:small?.016:.025});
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
        const silver=plain.clone();silver.bumpMap=null;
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
function torchHandle(small){
  const {lathe,add,finish}=sculpt();
  // Open the back of each binding where it disappears into the wood.
  // Share the same single draw as the handle, with fewer hidden triangles.
  function band(r,y,t,col,tilt=0){
    const points=[[-.12,-.92],[.69,-.74],[1,.19],[.62,.83],[-.17,.94]];
    const g=new T.LatheGeometry(points.map(([a,b])=>new T.Vector2(r+t*a,t*b)),small?11:16);
    add(g.rotateZ(tilt).translate(0,y,0),col,1.55);
  }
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
      // Limit coverage to the flame, even during the sideways torch swing.
      // Kill empty fragments before evaluating the animated noise.
      vec2 dome=vec2(p.x/.405,(p.y-.184)/.516);
      float radius2=dot(dome,dome);
      if(radius2>=1.)discard;
      vec2 flow=p*vec2(12.,8.)-vec2(0.,t*5.);
      float n=noise2(flow)+.51*noise2(flow*2.07)-.74;
      float x=p.x+.095*sin(13.*p.y-t*6.)*p.y+.092*n;
      x+=.038*sin(p.y*24.-t*7.)*smoothstep(.09,.5,p.y);
      float h=p.y+n*.21;
      float heat=(.135-.219*h-abs(x))*smoothstep(-.14,.04,h);
      float tongues=(.061-.105*h-abs(x-.088+.051*sin(h*13.+t*7.)))*smoothstep(-.08,.1,h);
      // Noise must modulate an existing tongue, never create opacity in air.
      heat=max(heat,tongues*(1.+.30*n));
      float a=smoothstep(.0,.036,heat);
      float core=smoothstep(.016,.099,heat);
      float wick=smoothstep(-.138,-.044,p.y);
      float fringe=.32*smoothstep(-.024,.015,heat)*smoothstep(-.075,.04,h);
      vec3 c=mix(vec3(1.65,.081,.002),vec3(5.,1.72,.21),core*core);
      c=mix(c,vec3(1.,.10,.004),smoothstep(.24,.66,h)*.81);
      float spark=0.;
      for(int j=0;j<5;j++){
        float id=float(j),k=fract(t*.75+id*.217);
        vec2 q=p-vec2(.15*sin(id*4.+k*6.)*(.5+k),.12+.66*k);
        spark+=exp(-240.*length(q*vec2(1.,.54)))*(1.-k);
      }
      float coverage=min(1.,(a+fringe)*wick+spark*2.);
      coverage*=1.-smoothstep(.69,1.,radius2);
      if(coverage<.004)discard;
      gl_FragColor=vec4(c+spark*3.,coverage);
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
  const stick=torchHandle(small),fire=flame();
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

export function pottery(small=false){
  // A turned asymmetric earthenware body with a chipped rim and two pulled handles.
  const path=[[0,0],[5.6,0],[6.1,.45],[6.2,1.15],[6.7,1.42],[8,3],[9.9,6],[11.1,9],[11.84,12],[12,14.7],[11.96,16],[11.7,17.6],[11.17,19],[10.5,20.1],[9.2,21.4],[6.1,23.4],[5.37,24.2],[5.14,25.6],[5.17,26.8],[5.48,27.1],[6.28,27.4],[6.54,27.94],[6.41,28.54],[5.73,28.84],[4.8,28.8],[4.45,28.31],[4.4,27],[4.21,25],[4.36,23.5],[6.1,22],[9.4,19],[10.25,16],[9,8],[5.8,3],[0,2.3]];
  const body=new T.LatheGeometry(path.map(a=>new T.Vector2(...a)),small?32:49);
  const p=body.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const k=1+.02*stoneNoise(x*.15,y*.12,z*.15);
    const bite=smooth(y,27.35,28.8)*(1-smooth(Math.hypot(x-3,z-4.4),.64,1.73));
    p.setXYZ(i,x*k,y+.16*stoneNoise(x*.2,y*.1,z*.2)-1.1*bite,z*k);
  }
  body.computeVertexNormals();
  const parts=[body];
  for(const side of [-1,1]){
    const curve=new T.CatmullRomCurve3([[4.73,25.9],[8.2,25.7],[11.42,23.1],[11.94,20.56],[11.1,18.1]].map(([x,y])=>v(x*side,y,0)));
    parts.push(new T.TubeGeometry(curve,small?10:16,1.02,small?6:10));
  }
  const material=new T.MeshStandardMaterial({color:0xb57553,roughness:.82});
  const jar=new T.Mesh(mergeGeometries(parts),material);
  jar.rotation.y=.43;jar.name='Cistern jar';
  // Tile the clay in cylindrical coordinates. Store wear, cracks and pits together.
  const N=small?256:512,H=N/2,pix=new Uint8ClampedArray(N*H*4),r=seed(7123);
  for(let y=0;y<H;y++)for(let x=0;x<N;x++){
    const u=x/N*6.2831853,h=y/H*30,i=(y*N+x)*4;
    const s=Math.sin(u),c=Math.cos(u);
    const dirt=stoneNoise(7*s,.6*h,7*c)+.31*stoneNoise(28*s,4*h,28*c);
    const pore=r(),tool=Math.sin(h*13+.6*dirt+2*s);
    const k=.84+.15*dirt+.049*tool+.12*(r()-.5)-(pore>.988?.33:0);
    pix[i]=k*255;pix[i+1]=dirt*116+109;pix[i+2]=128+14*tool+66*(r()-.5);pix[i+3]=255;
  }
  function crack(x,y,dx,dy,n,branch){
    for(let j=0;j<n;j++){
      x+=dx+1.22*(r()-.5);y+=dy+.73*(r()-.5);
      if(y<0||y>=H)break;
      const i=4*((y|0)*N+((Math.floor(x)+N)%N));
      pix[i]*=.27;pix[i+2]=46;
      if((i/4+1)%N){pix[i+4]*=1.16;pix[i+6]=206}
      if(branch&&r()<.035)crack(x,y,-dx+.74,dy*.48,10+r()*20,false);
    }
  }
  for(let i=0;i<13;i++)crack((i+.15)*N/13,H*(i%2?.96:.54),.42*(i%3-1),-.91,H*(.13+.21*r()),true);
  const tex=new T.DataTexture(new Uint8Array(pix.buffer),N,H);
  tex.wrapS=T.RepeatWrapping;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  material.onBeforeCompile=q=>{
    q.uniforms.clay={value:tex};
    q.vertexShader='varying vec3 pot;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pot=position;');
    q.fragmentShader='varying vec3 pot;uniform sampler2D clay;\n'+q.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float h=pot.y;
      vec3 slip=texture2D(clay,vec2(.5+atan(pot.x,pot.z)/6.2831853,h/30.)).rgb;
      float line=abs(h-15.+.13*slip.g);
      vec3 band=mix(vec3(1.),vec3(.39,.27,.22),1.-smoothstep(.62,.73,line));
      band=mix(band,vec3(1.46,1.64,1.56),1.-smoothstep(.105,.22,abs(line-1.56)));
      diffuseColor.rgb*=slip.r*mix(band,vec3(1.),smoothstep(.55,.88,slip.g));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.217,.122),.47*(1.-smoothstep(0.,6.,h))+.24*slip.g);
      diffuseColor.rgb*=.44+.56*smoothstep(0.,4.,h);
      diffuseColor.rgb*=.16+.84*smoothstep(3.95,5.13,length(pot.xz)+max(0.,h-27.8));
    `).replace('#include <normal_fragment_maps>',`
      normal=normalize(normal+mat3(viewMatrix)*vec3(.44,.77,.37)*(slip.b-.5));
    `);
  };
  material.customProgramCacheKey=()=>'gihon-pot';
  return jar;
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
    const points=[],bridge=new Uint8Array(position.count);
    for(let i=0;i<position.count;i++){
      mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
      const x=(point.x-center.x)*scale,y=(point.y-box.min.y)*scale,z=(point.z-center.z)*scale;
      points.push(v(x,y,z).multiplyScalar(152.4/70));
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
    polishFigure(g,points,false);
    finishFace(mesh.material,false);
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
      copies.forEach((m,j)=>{
        const src=[original].flat()[j];
        m.onBeforeCompile=src.onBeforeCompile;m.customProgramCacheKey=src.customProgramCacheKey;
      });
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
  if(f.air){
    const {kind,t}=f.air,hang=kind==="climb";
    const rise=Math.sin(Math.PI*t),grab=hang?smooth(t,0,.32)*(1-smooth(t,.48,.86)):0;
    bend("Spine01",.38*rise-.29*grab);
    bend("L_Upperarm",-.89*grab-.29*rise);
    bend("L_Forearm",.48*grab);
    bend("R_Upperarm",.66*rise+.26*grab);
    bend("R_Forearm",-.5*rise);
    bend("R_Thigh",-1.06*rise);bend("R_Calf",1.29*rise);
    bend("L_Thigh",-.28*rise-.82*grab);bend("L_Calf",.97*rise);
  }
}

export {crawler} from "./caveAnimals.js?v=3.25.2";

// Paint in bind-space, across the original UV seams. Both LODs sample the
// same portrait. Keep the original head, silhouette, beard and head covering.
// Mobile palette materials are private clones. Attach the portrait after
// cloning to retain both the joint palette and the face shader.
export function paintMobileRaider(model){
  model.traverse(mesh=>{
    if(mesh.isSkinnedMesh&&mesh.geometry.attributes.facePoint)finishFace(mesh.material,false);
  });
}
const portraits=new Map();
function portrait(watch){
  if(portraits.has(watch))return portraits.get(watch);
  const canvas=document.createElement("canvas");
  canvas.width=512;canvas.height=256;
  const c=canvas.getContext("2d");
  c.translate(256,128);c.scale(16,16);
  const rng=seed(watch?79:118);
  function oval(x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fill();
  }
  function blush(x,y,w,h,color){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    oval(0,0,1,1,g);c.restore();
  }
  function stroke(color,w,x,y,a,b,u,v){
    c.strokeStyle=color;c.lineWidth=w;c.lineCap="round";c.beginPath();
    c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v);c.stroke();
  }
  c.fillStyle=watch?'#cf8d58':'#ad6643';c.fillRect(-16,-8,32,16);
  blush(0,-6,12,7,'#ffd09490');
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    blush(7,4.2,5,3.7,'#e69367bd');blush(2.7,2,1.3,5,'#7c3d279b');
    c.translate(watch?5.66:4.96,0);if(!watch)c.scale(.88,.92);
    blush(0,-.6,5,3.35,'#62331f91');blush(0,.65,4.3,1.65,'#652c1e78');
    stroke('#67311e99',.13,-2,.92,.2,2.1,2.59,.68);
    stroke('#d8955944',.14,-2,.78,0,1.61,2.56,.54);
    stroke('#602b1aba',.15,-2.68,-.14,-.5,-2.42,2.45,-.77);
    c.beginPath();c.moveTo(-2.52,.25);c.quadraticCurveTo(-.65,-1.89,2.53,-.23);
    c.quadraticCurveTo(.47,1.13,-2.52,.25);c.closePath();
    const sclera=c.createLinearGradient(0,-.88,0,.68);
    sclera.addColorStop(0,'#583a2f');sclera.addColorStop(.62,'#d1b18f');sclera.addColorStop(1,'#946752');
    c.fillStyle=sclera;c.fill();c.save();c.clip();
    oval(-.16,-.13,1.12,1.12,'#241714');oval(-.16,-.13,.945,.945,'#704325');
    for(let j=0;j<80;j++){
      const a=rng()*6.28,X=Math.cos(a),Y=Math.sin(a);
      stroke(rng()>.45?'#c5863e87':'#4424117f',.035,-.16+X*.51,Y*.5-.13,X*.8-.16,Y*.8-.13,X*.93-.16,Y*.93-.13);
    }
    oval(-.16,-.13,.58,.61,'#100d0c');oval(-.16-side*.335,-.39,.18,.153,'#fff4d9');
    oval(-.16+side*.42,.15,.078,.065,'#f8dfaa');c.restore();
    stroke('#391d13',.235,-2.52,.25,-.65,-1.89,2.59,-.24);
    stroke('#743920',.096,-2.52,.25,.47,1.13,2.53,-.23);
    stroke('#65301db0',.13,2.65,-.18,3.48,-.78,4,-.8);
    // Individual tapered hairs leave a clear gap above the nose.
    for(let j=0;j<185;j++){
      const u=rng(),x=-3.78+u*6.8;
      const y=-2.06-1.06*Math.sin(u*2.98)+(watch?.03:.46)*(1-u)+(.5-rng())*.87*(1.21-u);
      stroke(['#351c14cd','#2e1911d7','#482a1ea6','#1f1513b3'][j%4],.065+rng()*.116,
        x,y,x+.44,y-.44+u*.5,x+.52+u*.74,y-.69+u*1.17);
    }
    c.restore();
  }
  for(let j=0;j<14000;j++)oval(rng()*28-14,rng()*16-8,rng()*.044,.032,j%2?'#6b352426':'#fee5b722');
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  portraits.set(watch,map);return map;
}
// Soften scanned ridges in bind pose. Weld coincident UV splits only for
// filtering; attribute boundaries, bone weights and texture coordinates stay intact.
function polishFigure(g,points,watch){
  if(g.attributes.facePoint)return;
  const {position:p,normal:n}=g.attributes,N=p.count,a=g.index.array;
  const uv=new Float32Array(N*3),ids=new Uint32Array(N),seen=new Map();
  const sums=new Float32Array(4*N),ns=new Float32Array(3*N);
  for(let j=0;j<N;j++){
    const q=points[j],id=(Math.round(q.y*100)*16000+Math.round(q.x*100))*16000+Math.round(q.z*100);
    if(!seen.has(id))seen.set(id,j);
    ids[j]=seen.get(id);q.toArray(uv,3*j);
  }
  for(let j=0;j<a.length;j++){
    const i=4*ids[a[j]],b=a[j+(j%3===2?-2:1)];
    sums[i]+=p.getX(b);sums[i+1]+=p.getY(b);sums[i+2]+=p.getZ(b);sums[i+3]++;
  }
  const dir=v();
  for(let j=0;j<N;j++){
    const i=4*ids[j],count=sums[i+3],{x,y,z}=points[j];
    if(!count)continue;
    const face=1-smooth(Math.hypot(x+2.4,(y-(watch?131:122))*1.4),9,16);
    let w=.19+.56*face*smooth(z,-4,5);
    if(watch&&(x< -28||x>23||z>18))w=.05;
    dir.fromBufferAttribute(p,j).lerp(v(sums[i],sums[i+1],sums[i+2]).divideScalar(count),w);
    p.setXYZ(j,dir.x,dir.y,dir.z);
  }
  // Mobile GLBs store normalized signed bytes. Accumulating unnormalized
  // triangle areas there overflows. Quantize only the final unit vectors.
  p.needsUpdate=true;
  if(n.normalized)g.setAttribute("normal",new T.BufferAttribute(new Float32Array(3*N),3));
  g.computeVertexNormals();
  const calculated=g.attributes.normal;
  for(let j=0;j<N;j++){
    const i=3*ids[j];ns[i]+=calculated.getX(j);ns[i+1]+=calculated.getY(j);ns[i+2]+=calculated.getZ(j);
  }
  for(let j=0;j<N;j++){
    dir.fromArray(ns,3*ids[j]).normalize();
    n.setXYZ(j,dir.x,dir.y,dir.z);
  }
  g.setAttribute("normal",n);
  g.setAttribute("facePoint",new T.BufferAttribute(uv,3));n.needsUpdate=true;
}
function finishFace(mat,watch){
  const previous=mat.onBeforeCompile;
  const key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>watch?'watch-portrait-1':'raider-portrait-1-'+key;
  mat.onBeforeCompile=(shader,renderer)=>{
    previous.call(mat,shader,renderer);
    shader.uniforms.eyePaint={value:portrait(watch)};
    shader.vertexShader="attribute vec3 facePoint; varying vec3 restFace;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>","#include <begin_vertex>\n restFace=facePoint;");
    shader.fragmentShader="uniform sampler2D eyePaint; varying vec3 restFace;\n"+shader.fragmentShader.replace(
      "#include <map_fragment>",`#include <map_fragment>
      vec3 skin=restFace-vec3(${watch?'-2.28,130.65,4.2':'-2.62,122.0,-1.35'});
      float k=(1.-smoothstep(${watch?'9.4,12.3':'7.6,9.65'},abs(skin.x)))*
        (1.-smoothstep(${watch?'4.95,6.69':'3.9,5.3'},abs(skin.y)))*
        smoothstep(0.,3.,skin.z);
      vec3 pigment=texture2D(eyePaint,skin.xy/vec2(32.,16.)+.5).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,pigment,k);
      float grain=fract(sin(dot(floor(restFace*5.),vec3(12.19,33.42,4.72)))*4731.7);
      float fade=1.-smoothstep(180.,425.,length(vViewPosition));
      diffuseColor.rgb*=1.+(grain-.5)*fade*.115;
      ${watch?'':'diffuseColor.rgb+=vec3(.019,.014,.012)*(1.-smoothstep(.01,.06,diffuseColor.g))*(.95+.1*sin(restFace.y*21.)*sin(restFace.x*14.+restFace.z*8.));'}`);
  };
}
const watchBuffers=new WeakMap();
export function guardRig(model,k,stream=null){
  const part=model.getObjectByProperty("isMesh",true),src=part?.geometry;
  if(!src?.index)return;
  const fist=v(-35.5,78,28);
  if(!watchBuffers.has(src)){
    const p=src.attributes.position,pts=[],weights=new Float32Array(p.count*3);
    for(let j=0;j<p.count;j++){
      const q=v().fromBufferAttribute(p,j).applyMatrix4(part.matrixWorld).divideScalar(k);
      pts.push(q);
      const {x,y,z}=q;
      // The embossed blue shield and the palm behind it move as one. The
      // left elbow blends back into the shoulder instead of dragging the tunic.
      const shield=smooth(z+.86*x,24.5,32)*smooth(x,0,5)*(1-smooth(y,98,104));
      weights[3*j]=Math.sign(x)*(1-smooth(y,9,48))*(1-shield);
      weights[3*j+1]=1-smooth(q.distanceTo(fist),13,34);
      weights[3*j+2]=Math.max(shield,smooth(x,17,27)*smooth(z, -13,11)*(1-smooth(y,85,103)));
    }
    polishFigure(src,pts,true);
    // Reproject after smoothing, especially on the coarser phone brow.
    const face=src.attributes.facePoint,bind=v();
    for(let j=0;j<p.count;j++){
      bind.fromBufferAttribute(p,j).applyMatrix4(part.matrixWorld).divideScalar(k);
      face.setXYZ(j,bind.x,bind.y,bind.z);
    }
    const armor=[],pole=[],center=v(),ix=src.index.array;
    for(let j=0;j<ix.length;j+=3){
      const a=ix[j],b=ix[j+1],c=ix[j+2];
      const {x,y,z}=center.copy(pts[a]).add(pts[b]).add(pts[c]).divideScalar(3);
      const shaft=(y<69||y>88)&&Math.abs(x+24+.144*y)<(y>128?11:5.3)&&Math.abs(z-28)<(y>128?8:5.2);
      (shaft?pole:armor).push(a,b,c);
    }
    function share(indices){
      const g=new T.BufferGeometry();
      for(const [name,attr] of Object.entries(src.attributes))g.setAttribute(name,attr);
      g.setIndex(indices);return g;
    }
    const mail=share(armor);
    mail.setAttribute("guardWeight",new T.BufferAttribute(weights,3));
    watchBuffers.set(src,{mail,shaft:share(pole)});
  }
  const {mail,shaft}=watchBuffers.get(src);
  const pivot=new T.Group(),spear=new T.Mesh(shaft,part.material);
  spear.name="Guard spear";
  const grip=fist.multiplyScalar(k).applyMatrix4(part.matrixWorld.clone().invert());
  spear.position.copy(grip).negate();pivot.add(spear);part.add(pivot);
  part.geometry=mail;
  part.material=part.material.clone();
  const stride={value:new T.Vector3()},charge={value:new T.Vector3()},unit=k/part.matrixWorld.elements[0];
  if(stream){
    stream.step=stride.value;stream.charge=charge.value;
  }
  part.material.onBeforeCompile=shader=>{
    if(!stream){shader.uniforms.guardStep=stride;shader.uniforms.charge=charge}
    shader.uniforms.bindUnit={value:unit};
    shader.vertexShader="attribute vec3 guardWeight;"+(stream?"attribute":"uniform")+" vec3 guardStep,charge;uniform float bindUnit;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>",`#include <begin_vertex>
      transformed.z+=dot(guardWeight.xy,guardStep.xy);
      transformed.y+=abs(guardWeight.x)*max(0.,sign(guardWeight.x)*guardStep.z);
      vec2 shield=facePoint.xz-vec2(28.,17.);
      transformed.xz+=(faceTurn*shield-shield)*bindUnit;
      transformed+=charge*guardWeight.z;
      transformed.y+=guardWeight.y*charge.y*.6;`).replace(
      "#include <beginnormal_vertex>",`#include <beginnormal_vertex>
      float turn=-.58*guardWeight.z*charge.x/(-18.*bindUnit);
      mat2 faceTurn=mat2(cos(turn),-sin(turn),sin(turn),cos(turn));
      objectNormal.xz=faceTurn*objectNormal.xz;`);
  };
  finishFace(part.material,true);
  if(stream)part.material.customProgramCacheKey=()=>"watch-formation-1";
  return (step,ready,lunge)=>{
    const reach=ready*(8+12*lunge)*unit;
    stride.value.set(step*17*unit,reach,step*6*unit);
    charge.value.set(-18,16+.9*step,22+3*lunge).multiplyScalar(ready*unit);
    pivot.position.copy(grip);pivot.position.z+=reach;pivot.position.y+=charge.value.y*.6;
    pivot.rotation.x=ready*(1.45+.042*lunge+.017*step);
    pivot.rotation.z=-ready*.14;
  };
}
