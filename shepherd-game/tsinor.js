// A separate underground scene with a tile footprint shared by the mesh,
// player collision, local map and save validation. One metre = 40 units.
import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
const span=104,half=span/2,H=520;
const V=(...args)=>new T.Vector3(...args);
const key=(x,z)=>x+":"+z;
const grid=new Map();
function corridor(points,level){
  const out=[];
  for(let [x,z] of points){
    if(out.length){
      let [u,v]=out.at(-1);
      while(u!==x||v!==z){
        u+=Math.sign(x-u);v+=Math.sign(z-v);
        out.push([u,v]);
      }
    }else out.push([x,z]);
  }
  for(const [x,z] of out)grid.set(key(x,z),{x,z,level});
  return out;
}
// From the spring through a rock-cut channel, by a side cistern, to the shaft.
const lower=corridor([[6,16],[6,13],[2,13],[2,10],[-3,10],[-3,7],
  [2,7],[2,4],[0,4],[0,1]],0);
const upper=corridor([[0,-1],[0,-4],[-4,-4],[-4,-7],[1,-7],[1,-10],
  [-2,-10],[-2,-14]],1);
const room=corridor([[-3,8],[-6,8],[-6,9],[-7,9],[-7,7],[-6,7],[-6,8]],0);
export const trails={lower,upper,room};
const exits=[lower[0],upper.at(-1)];
const cell=(x,z)=>grid.get(key(Math.round(x/span),Math.round(z/span)));
const grade=z=>Math.max(0,-z-half)*.136;
const floor=z=>z<0?H+grade(z):0;
const distance=(p,[x,z])=>Math.hypot(p.x-x*span,p.z-z*span);
const jars=[[-7*span-21,7*span-19,15],[-7*span+11,7*span-29,10],[-6*span+24,9*span+22,13]];
function clear(x,z){
  for(const u of [-17,17])for(const v of [-17,17])if(!cell(x+u,z+v))return false;
  for(const [u,v,r] of jars)if((x-u)**2+(z-v)**2<(r+12)**2)return false;
  return true;
}
export function begin(end,saved){
  const [x,z]=exits[end];
  const p={x:x*span,z:z*span,source:end,rope:null,found:false,step:0};
  if(saved){
    if(saved.rope!==null&&Number.isFinite(saved.rope))
      Object.assign(p,{rope:T.MathUtils.clamp(saved.rope,0,H),x:0,z:0});
    else if(Number.isFinite(saved.x)&&Number.isFinite(saved.z)&&clear(saved.x,saved.z))
      Object.assign(p,{x:saved.x,z:saved.z});
    p.found=!!saved.found;
  }
  return p;
}
export function action(p){
  if(p.rope!==null)return "";
  if(distance(p,exits[0])<68)return "샘으로 나가기";
  if(distance(p,exits[1])<68)return "성 안으로 나가기";
  if(distance(p,[0,1])<65)return "밧줄 잡기 · 오르기";
  if(distance(p,[0,-1])<65)return "밧줄 잡기 · 내려가기";
  if(distance(p,[-7,7])<135&&!p.found)return "토기 살펴보기";
  return "";
}
export function use(p){
  switch(action(p)){
    case "샘으로 나가기":return 0;
    case "성 안으로 나가기":return 1;
    case "토기 살펴보기":p.found=true;return "found";
    case "밧줄 잡기 · 오르기":
    case "밧줄 잡기 · 내려가기":
      p.rope=p.z>0?0:H;p.x=p.z=0;return "rope";
  }
}
export function advance(p,dt,forward,right,yaw,sprint){
  if(p.rope!==null){
    const dy=forward*dt*(sprint?49:31);
    if(!dy)return;
    p.rope+=dy;
    if(p.rope>=H||p.rope<=0){
      const top=p.rope>=H;
      p.rope=null;p.z=top?-span:span;
      return top?"top":"base";
    }
    return;
  }
  const d=dt*(sprint?93:58)/Math.max(1,Math.hypot(forward,right));
  const dx=(Math.sin(yaw)*forward-Math.cos(yaw)*right)*d;
  const dz=(Math.cos(yaw)*forward+Math.sin(yaw)*right)*d;
  if(clear(p.x+dx,p.z)){p.x+=dx;p.step+=Math.abs(dx);}
  if(clear(p.x,p.z+dz)){p.z+=dz;p.step+=Math.abs(dz);}
}
export function section(p){
  if(p.rope!==null)return "수직 갱도";
  if(p.z<0)return distance(p,exits[1])<180?"성 안쪽 출구":"경사 통로";
  if(p.x< -4*span)return "숨겨진 물 저장실";
  if(distance(p,exits[0])<150)return "기혼 샘 입구";
  return distance(p,[0,1])<200?"수직 갱도":"암석 통로";
}
import {limestone,outcrops,seed,stoneNoise as noise,surface,tint} from "./limestone.js?v=3.4.0";
const smooth=T.MathUtils.smoothstep;

// The original cells define the accessible volume, including the side chamber.
// Only its boundary is tessellated. Weld BEFORE relaxing so the arch, floor,
// bends, shaft and both landings share position, colour and normal at every seam.
function carve(scene,mobile){
  const resolution=mobile?8:12,unit=span/resolution;
  const cells=new Set(),points=[],ids=new Map(),batches=new Map(),faces=[];
  const code=(x,y,z)=>x+64*y+1024*z;
  const occupied=(x,y,z)=>cells.has(code(x,y,z));
  for(const {x,z,level} of grid.values())cells.add(code(x,level*5,z));
  for(let j=0;j<=5;j++)cells.add(code(0,j,0));
  const node=(x,y,z)=>{
    const hash=x+y*512+z*131072;
    let id=ids.get(hash);
    if(id===undefined){
      ids.set(hash,id=points.length);
      const pos=V(x*unit-half,y*unit,z*unit-half);
      points.push({pos,origin:pos.clone(),next:V(),edges:[],normal:V()});
    }
    return id;
  };
  function tile(x,y,z){
    const group=x===0&&z===0?'throat':Math.floor(x/3)+':'+Math.floor(z/3);
    if(!batches.has(group))batches.set(group,[]);
    const batch=batches.get(group);
    for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
      const base=[x,y,z],u=(axis+1)%3,v=(axis+2)%3;
      base[axis]+=sign;
      if(occupied(...base))continue;
      if(sign<0)base[axis]++;
      const end=axis===2&&((x===6&&z===16&&sign===1)||(x===-2&&z===-14&&sign===-1));
      const vertex=(i,j)=>{
        const a=base.map(b=>b*resolution);a[u]+=i;a[v]+=j;
        return node(...a);
      };
      for(let j=0;j<resolution;j++)for(let i=0;i<resolution;i++){
        if(end){
          const dx=(i+.5)/resolution-.5,dy=(j+.5)/resolution;
          if(Math.abs(dx)<.295 && dy<.78-2.25*dx*dx)continue;
        }
        const corners=[vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1)];
        if(sign>0)corners.reverse();
        for(let k=0;k<4;k++){
          const p=points[corners[k]];
          p.edges.push(points[corners[(k+1)%4]]);
          p.normal.setComponent(axis,p.normal.getComponent(axis)-sign);
        }
        if((i+j)%2)corners.push(corners.shift());
        const [a,b,c,d]=corners;
        batch.push(a,b,c,a,c,d);faces.push(a,b,c,a,c,d);
      }
    }
  }
  for(const {x,z,level} of grid.values())tile(x,level*5,z);
  for(let j=0;j<=5;j++)tile(0,j,0);
  for(let pass=0;pass<(mobile?5:11);pass++){
    for(const p of points){
      p.next.setScalar(0);
      for(const e of p.edges)p.next.add(e.pos);
      p.next.multiplyScalar(1/p.edges.length);
    }
    for(const p of points)p.pos.lerp(p.next,.76);
  }
  const positions=[],colors=[],wet=[],tmp=V();
  for(const {pos,normal,origin} of points){
    normal.normalize();
    const {x,y,z}=pos;
    const upper=origin.y>=H-1;
    const bottom=normal.y>.6,ceiling=normal.y<-.6;
    const edge=tmp.subVectors(pos,origin).dot(normal);
    const low=noise(.017*x,y*.014,z*.017),mid=noise(.042*x,y*.055,z*.042);
    const strata=Math.cos(y*.21+.03*x+.011*z+1.95*low);
    const joint=smooth(strata,.61,1);
    const crown=smooth(y-(upper?H:0),57,102);
    const shaft=Math.abs(z)<56&&Math.abs(x)<60;
    const side=10.4*low+5.7*mid+2.8*strata-5.7*joint;
    const relief=bottom?1.2*mid+1.45*low:ceiling?side-1:side-1+crown*6;
    // Preserve clearance at the two-cell elbows and underneath the rope camera.
    pos.addScaledVector(normal,Math.min((bottom?4:12)-Math.max(0,edge),relief));
    // A changing arch, narrow flutes and angular shelves break up the cut.
    const localY=y-(upper?H:0);
    const lift=smooth(localY,29,107);
    const reach=1-smooth(Math.abs(localY-94),0,40);
    pos.x+=1.8*mid+lift*6*noise(x*.008,1,z*.011);
    pos.z+=1.6*low+lift*5*noise(x*.01,2,z*.007);
    if(shaft&&y>88&&y<H+10){
      const blend=smooth(y,88,143)*(1-smooth(y,H-52,H+10));
      const d=Math.hypot(pos.x,pos.z);
      const k=1+blend*(.83*(49+4*low-d)/Math.max(1,d));
      pos.x*=k;pos.z*=k;
    }else{
      const arch=reach*(9+7*noise(x*.019,6,z*.014));
      if(!bottom){
        pos.x+=normal.x*arch;pos.z+=normal.z*arch;
        pos.y+=normal.y*4.6*mid;
      }
    }
    if(upper && !shaft)pos.y+=grade(pos.z);
    if(upper&&shaft)pos.y+=grade(pos.z)*smooth(-z,16,52);
    const vault=smooth(-x,472,676);
    pos.y+=vault*smooth(y,7,102)*(31+8*low);
    let moisture=.03;
    if(!upper){
      const u=Math.round(x/span),v=Math.round(z/span);
      const channel=(a,b)=>grid.has(key(a,b))&&a>=-3;
      let bank=100;
      if(channel(u,v)){
        if(channel(u+Math.sign(x-span*u),v))bank=Math.abs(z-v*span);
        if(channel(u,v+Math.sign(z-span*v))||(u===6&&v===16))bank=Math.min(bank,Math.abs(x-u*span));
        bank=Math.min(bank,Math.hypot(x-u*span,z-v*span));
      }
      const bend=7*noise(x*.027,2,z*.027);
      const bed=1-smooth(bank+5*mid+bend,3,21);
      const pool=vault*(1-smooth(Math.hypot(x+681,z-832)+6*mid,38,74));
      if(bottom)pos.y+=2.45-6*Math.max(bed,pool);
      moisture=(1-smooth(y,1,31+18*low))*(.51+.72*Math.max(bed,pool)+.33*vault)
        +.63*smooth(noise(x*.037,y*.006,z*.037),.14,.76);
    }
    const ao=(1-.72*smooth(edge,1,15))*(.89-.32*joint+.14*mid)
      *(.45+.55*smooth(pos.y-(upper?H:0),-.5,14));
    const [r,g,b,m]=tint(x,y,z,ao,bottom?.69:.73,moisture);
    positions.push(pos.x,pos.y,pos.z);colors.push(r,g,b);wet.push(m);
  }
  const shell=surface(positions,faces,colors,wet),mat=limestone(mobile);
  const chunks=[];
  for(const [name,indices] of batches){
    const g=new T.BufferGeometry(),box=new T.Box3();
    for(const [k,a] of Object.entries(shell.attributes))g.setAttribute(k,a);
    g.setIndex(indices);
    for(const id of indices)box.expandByPoint(points[id].pos);
    g.boundingSphere=box.getBoundingSphere(new T.Sphere());
    const mesh=new T.Mesh(g,mat);
    mesh.name="Limestone "+name;scene.add(mesh);chunks.push(mesh);
  }
  return chunks;
}

function furnishings(scene){
  const parts=[];
  function put(geo,x,y,z,color){
    const g=geo.index?geo.toNonIndexed():geo;
    g.translate(x,y,z);g.deleteAttribute("uv");
    const c=new T.Color(color),p=g.attributes.position,a=[];
    for(let i=0;i<p.count;i++){
      const k=.83+.15*Math.cos(p.getY(i)*.34+p.getX(i)*.32);
      a.push(k*c.r,k*c.g,k*c.b);
    }
    g.setAttribute("color",new T.Float32BufferAttribute(a,3));parts.push(g);
  }
  put(new T.CylinderGeometry(5.3,6,114,11).rotateZ(Math.PI/2),0,H+84,0,0x62452a);
  for(let strand=0;strand<3;strand++){
    const path=[];
    for(let k=0;k<=240;k++){
      const a=k*.85+strand*2*Math.PI/3;
      path.push(V(1.05*Math.sin(a),k*(H+86)/240,1.05*Math.cos(a)));
    }
    put(new T.TubeGeometry(new T.CatmullRomCurve3(path),240,1.16,5,false),0,0,0,0xcaa16c);
  }
  for(let j=0;j<31;j++)put(new T.TorusGeometry(2.22,1,5,10).rotateX(1.47),0,j*18+9,0,0x956334);
  for(const [x,z,r] of jars){
    const path=[[0,0],[.48,0],[.82,.72],[.9,1.3],[.4,1.67],[.38,1.98],[.46,2],[.45,2.14],[.26,2.14],[.26,1.6]];
    put(new T.LatheGeometry(path.map(([x,y])=>new T.Vector2(x*r,y*r)),20),x,1,z,0xc27042);
    put(new T.TorusGeometry(.88*r,1,6,20).rotateX(Math.PI/2),x,1+1.26*r,z,0xf4c68c);
  }
  const props=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  props.name="Rope and pottery";scene.add(props);
  return props;
}
// Shallow cut channel: the actual sculpted bed clips the water at its banks.
function stream(scene){
  const p=[],idx=[];
  for(const {x,z,level} of grid.values())if(!level){
    const i=p.length/3;
    for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]])p.push(span*x+u*half,0,span*z+v*half);
    idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(idx);
  const water=new T.ShaderMaterial({
    uniforms:{clock:{value:0},flame:{value:V()},sun:{value:0}},
    transparent:true,depthWrite:false,
    vertexShader:`varying vec3 world;
      void main(){world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 world;
      uniform float clock,sun;
      uniform vec3 flame;
      void main(){
        vec2 p=world.xz;
        float dist=length(cameraPosition-world);
        float waves=sin(dot(p,vec2(.26,.31))+clock*2.1)+sin(dot(p,vec2(.51,-.18))-clock*2.);
        float drips=cos(.61*length(p-vec2(-680.,829.))-clock*4.);
        vec3 N=normalize(vec3(.046*waves,1.,.056*(sin(p.y*.58+clock+waves)+drips)));
        vec3 V=normalize(cameraPosition-world);
        vec3 R=reflect(-V,N),L=flame-world;
        float f=pow(1.-max(0.,dot(N,V)),4.);
        float spec=pow(max(dot(R,normalize(L)),0.),65.);
        float light=clamp(5400./dot(L,L),0.,1.);
        float sky=sun*smoothstep(1360.,1720.,world.z);
        vec3 color=mix(vec3(.009,.058,.061),vec3(.12,.24,.24),f)*(.19+light+sky);
        color+=vec3(1.,.52,.18)*light*(.035+3.4*spec);
        color+=vec3(.69,.86,1.)*sky*pow(max(0.,R.z),12.)*.83;
        gl_FragColor=vec4(color,(.57+.32*f)*(1.-smoothstep(180.,425.,dist)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(g,water);mesh.name="Spring rill";scene.add(mesh);return mesh;
}
function apertures(scene){
  // Backlit relief behind the interaction boundary, without traversable extensions.
  const daylight={value:1};
  const sky=new T.ShaderMaterial({side:T.BackSide,uniforms:{daylight},
    vertexShader:`varying vec3 local;
    void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 local;uniform float daylight;
    void main(){
      float horizon=local.y+5.+5.*sin(local.x*.06);
      vec3 sky=mix(vec3(2.3,2.15,1.75),vec3(.21,.62,1.18),smoothstep(0.,66.,horizon));
      vec3 rock=mix(vec3(.36,.38,.32),vec3(.96,.75,.43),smoothstep(-16.,0.,horizon));
      gl_FragColor=vec4(mix(rock,sky,smoothstep(0.,.7,horizon))*mix(vec3(.024,.058,.14),vec3(1.),daylight),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const deposits=new Map(),stones=[];
  const mat=limestone(true);
  const random=seed(43);
  for(const {x,z,level} of grid.values()){
    const zone=level?Math.floor(-z/6):Math.floor(z/5);
    const id=level*10+zone;
    if(!deposits.has(id))deposits.set(id,outcrops(seed(811+id)));
    const gravel=deposits.get(id);
    for(let k=0;k<7;k++){
      const a=random()*Math.PI*2,r=25+random()*18;
      const px=x*span+Math.sin(a)*r,pz=z*span+Math.cos(a)*r;
      const size=1+random()**3*5;
      gravel.rock(px,floor(pz)+(level?-1:0),pz,size,.68*size+2.2,.83*size,.65,6,3,.68,level?-70:0);
    }
  }
  for(const deposit of deposits.values()){
    const mesh=new T.Mesh(deposit.geometry(),mat);
    mesh.geometry.computeBoundingSphere();
    mesh.name="Talus";scene.add(mesh);stones.push(mesh);
  }
  const ridge=outcrops(seed(143));
  for(const [u,v] of exits){
    const x=u*span,z=v*span,dir=Math.sign(v);
    const hood=new T.Mesh(new T.SphereGeometry(96,18,12,dir>0?0:Math.PI,Math.PI),sky);
    const y=floor(z);
    for(let k=0;k<11;k++){
      const side=k%2===0?-1:1;
      ridge.rock(x+side*(34+random()*15),y+9*k,z+dir*(69+14*random()),21,18,18,.93,10,6);
    }
    for(let k=0;k<8;k++)
      ridge.rock(x+(k-3)*13,y+5*random(),z+dir*(84+random()*14),14,8+random()*11,21,.77,9,6);
    hood.position.set(x,floor(z)+37,z+dir*24);scene.add(hood);
  }
  const lip=new T.Mesh(ridge.geometry(),limestone(true));scene.add(lip);
  return {daylight,stones,lip};
}
export function create(mobile=false){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(71,1,1,650);
  scene.background=new T.Color(0x10151a);
  scene.fog=new T.FogExp2(0x10151a,.0049);
  const chunks=carve(scene,mobile),props=furnishings(scene),water=stream(scene),sky=apertures(scene);
  scene.add(camera,new T.HemisphereLight(0xa3b9d9,0x937961,.315));
  const torch=new T.PointLight(0xffc081,7000,318,1.84);
  camera.add(torch);torch.position.set(9,-2,-15);
  const bounce=new T.PointLight(0x8dc8ed,6000,361,1.8);
  scene.add(bounce);
  const outside=new T.PointLight(0xffedcb,0,395,1.72);
  scene.add(outside);
  const stick=new T.Mesh(new T.CylinderGeometry(.85,.66,14,8),new T.MeshBasicMaterial({color:0x653a20}));
  stick.rotation.z=.2;stick.position.set(13,-13,-21);camera.add(stick);
  // Camera-local flame, the same phase as the light, without a bloom pass.
  const fire=new T.Mesh(new T.PlaneGeometry(10,13),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{phase:{value:0}},
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float phase;
    void main(){
      vec2 p=st-vec2(.5,.35);
      float halo=.43*exp(-15.*dot(p,p));
      float t=phase*11.;
      float y=st.y+.017*sin(phase*21.+st.x*6.);
      float lean=(.077*sin(t+y*9.)+.03*cos(t*1.6-13.*y))*y;
      float v=clamp((y-.18)/.55,0.,1.);
      float w=.157*pow(1.-v,.8)*smoothstep(.14,.32,y);
      float d=abs(p.x-lean);
      float hot=(1.-smoothstep(w*.24,w+.015,d))*smoothstep(.14,.21,y)*(1.-smoothstep(.64,.73,y));
      vec3 c=mix(vec3(1.4,.29,.02),vec3(5.5,2.8,.76),hot*hot);
      gl_FragColor=vec4(c,clamp(halo+hot*1.45,0.,1.));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }));
  fire.position.set(11.5,-3.15,-20.7);camera.add(fire);
  const hands=[-1,1].map(side=>{
    const hand=new T.Group();
    const arm=new T.Mesh(new T.CylinderGeometry(2,2.7,26,8),new T.MeshLambertMaterial({color:0xb87545}));
    arm.position.set(side*7,-8,6);arm.rotation.set(-.56,0,side*.69);hand.add(arm);
    for(let k=0;k<4;k++){
      const finger=new T.Mesh(new T.CapsuleGeometry(.82,4.8,2,7),arm.material);
      finger.rotation.z=Math.PI/2;finger.position.set(side*.45,1.7*k-2.55,2.2);hand.add(finger);
    }
    scene.add(hand);return hand;
  });
  function pose(p,yaw,pitch,aspect,time,day=1){
    if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix();}
    const climb=p.rope!==null;
    torch.intensity=(climb?3100:5900)*(1+.046*Math.sin(time*13)+.042*Math.cos(time*21));
    stick.visible=fire.visible=!climb;
    fire.material.uniforms.phase.value=time;
    hands.forEach((hand,j)=>{
      hand.visible=climb;
      if(climb)hand.position.set((j?1:-1)*1.5,p.rope+48+(j?1:-1)*13*Math.sin(p.rope*.14),0);
    });
    if(climb){
      camera.position.set(0,p.rope+49,27);
      camera.rotation.set(T.MathUtils.clamp(pitch,-1.28,1.28),0,0,"YXZ");
    }else{
      const w=Math.cos(pitch);
      camera.position.set(p.x,floor(p.z)+52+Math.sin(p.step*.072)*.92,p.z);
      camera.lookAt(camera.position.clone().add(V(Math.sin(yaw)*w,Math.sin(pitch),Math.cos(yaw)*w)));
    }
    const eye=camera.position,upper=eye.y>H,entry=exits[upper?1:0];
    for(const mesh of chunks){
      const {center,radius}=mesh.geometry.boundingSphere;
      mesh.visible=eye.distanceToSquared(center)<(radius+442)**2;
    }
    props.visible=eye.z<305&&eye.z> -325||eye.x< -405;
    water.visible=eye.y<252;
    const u=water.material.uniforms;
    u.clock.value=time;u.sun.value=day;
    torch.getWorldPosition(u.flame.value);
    const z=entry[1]*span;
    outside.position.set(entry[0]*span-10,floor(z)+61,z+Math.sign(z)*65);
    outside.intensity=1600+day*17100;
    outside.color.setRGB(.29+day*.71,.47+day*.41,.82-day*.13);
    sky.daylight.value=day;
    for(const mesh of sky.stones){
      const {center,radius}=mesh.geometry.boundingSphere;
      mesh.visible=!climb&&eye.distanceToSquared(center)<(radius+344)**2;
    }
    sky.lip.visible=Math.abs(eye.z)>1070;
    if(eye.x< -420&&eye.z>520){
      bounce.position.set(-690,29,821);bounce.intensity=4900;
    }else{
      bounce.position.set(7,H+54,-37);bounce.intensity=1350+day*6900;
    }
  }
  return {scene,camera,pose};
}
export function drawMap(ctx,p,yaw){
  ctx.clearRect(0,0,180,232);ctx.fillStyle="#38291e";ctx.fillRect(0,0,180,232);
  if(p.rope!==null){
    ctx.fillStyle="#91724d";ctx.fillRect(60,18,60,196);
    ctx.fillStyle="#edbd63";ctx.fillRect(88,18,4,196);
    ctx.fillStyle="#fff8dc";ctx.fillRect(65,210-192*p.rope/H,50,8);
    return;
  }
  const level=p.z<0?1:0;
  const u=x=>90+(x+(level?1:.5))*11,v=z=>116+(z+(level?7:-8))*11;
  for(const c of grid.values())if(c.level===level){
    ctx.fillStyle=c.x< -4?"#79ada0":"#dfc89e";
    ctx.fillRect(u(c.x)-5.6,v(c.z)-5.6,11.3,11.3);
  }
  ctx.fillStyle="#e4a433";ctx.fillRect(u(0)-6,v(0)-6,12,12);
  ctx.save();ctx.translate(u(p.x/span),v(p.z/span));ctx.rotate(-yaw);
  ctx.fillStyle="#9c2017";ctx.beginPath();ctx.moveTo(0,9);ctx.lineTo(-6,-6);ctx.lineTo(6,-6);ctx.fill();ctx.restore();
}
