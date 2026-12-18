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
function masonry(){
  const parts=[];
  let seed=781;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function put(geo,x,y,z,color){
    const g=geo.index?geo.toNonIndexed():geo;
    g.translate(x,y,z);g.deleteAttribute("uv");
    const c=new T.Color(color),p=g.attributes.position,a=[];
    for(let i=0;i<p.count;i++){
      const k=.89+.1*Math.cos(p.getY(i)*.25+p.getX(i)*.016);
      a.push(k*c.r,k*c.g,k*c.b);
    }
    g.setAttribute("color",new T.Float32BufferAttribute(a,3));parts.push(g);
  }
  function box(x,y,z,w,h,d,color){put(new T.BoxGeometry(w,h,d),x,y,z,color);}
  const palette=[0x9b7858,0xa88869,0x89694b,0x987b60,0x746356,0xb1936f];
  const tint=()=>palette[Math.floor(rand()*palette.length)];
  function face(x,y,z,side,rows){
    const axis=side%2,sgn=side<2?1:-1;
    const brick=(a,b,c,r,h,d,color)=>box(x+(axis?a:sgn*c),y+b,z+(axis?sgn*c:a),
      axis?r:d,h,axis?d:r,color);
    brick(0,rows*12-10,half+5,span+12,rows*24+18,12,0x4a3b2c);
    for(let j=0;j<rows;j++){
      let n=-half;
      while(n<half){
        const w=Math.min(half-n,26+rand()*49);
        const a=n+w/2;
        brick(a,j*24,half-1,w-.65,23.3,5+rand()*6,tint());
        if(w>32){
          const r=rand()*6+6;
          put(new T.IcosahedronGeometry(1,0).scale(axis?w*.45:r,10,axis?r:w*.45),
            x+(axis?a:sgn*50),y+j*24,z+(axis?sgn*50:a),tint());
        }
        n+=w;
      }
    }
  }
  const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
  for(const {x:u,z:v,level} of grid.values()){
    const x=u*span,z=v*span,y=floor(z);
    const slab=new T.BoxGeometry(span+.08,10,span+.08,2,1,2);
    if(level){
      const points=slab.attributes.position;
      for(let j=0;j<points.count;j++){
        const dz=points.getZ(j);
        points.setY(j,points.getY(j)-dz*.136);
      }
      slab.computeVertexNormals();
    }
    put(slab,x,y-5,z,level?0xb89a72:0x716251);
    const tall=u<=-6;
    box(x,y+(tall?142:113),z,span+1,19,span+1,0x574738);
    dirs.forEach(([a,b],side)=>{
      if(grid.has(key(u+a,v+b))||(u+a===0&&v+b===0))return;
      face(x,y,z,side,tall?7:6);
    });
    // A thin channel carries water along the lower route.
    if(!level&&u>=-3){
      const ix=lower.findIndex(([a,b])=>a===u&&b===v);
      for(const [a,b] of [lower[ix-1],lower[ix+1]].filter(Boolean)){
        const dx=a-u,dz=b-v;
        box(x+dx*26,.3,z+dz*26,dx?53:9,1,dz?53:9,0x407d78);
      }
    }
    if((u+v)%3===0){
      for(const s of [-1,1]){
        const cross=grid.has(key(u+1,v))&&grid.has(key(u-1,v));
        box(x+(cross?0:s*43),y+45,z+(cross?s*43:0),10,106,10,0x705038);
        box(x+(cross?0:s*40),y+89,z+(cross?s*40:0),14,13,14,0xbfa27d);
        if(s===1)box(x,y+98,z,cross?12:99,11,cross?99:12,0x6c4831);
      }
    }
  }
  // The lower gallery opens at +Z. The upper gallery is 13 metres higher.
  box(0,-5,0,104,10,104,0x685b48);
  face(0,0,0,0,28);face(0,0,0,2,28);
  face(0,126,0,1,22);face(0,0,0,3,22);
  // Uneven natural rock throat between the two cut openings.
  for(let y=137;y<H-30;y+=32){
    for(let j=0;j<9;j++){
      const a=j*Math.PI*2/9+.36*rand(),radius=52+rand()*5;
      const g=new T.IcosahedronGeometry(1,0).scale(24,26+rand()*10,13+rand()*7).rotateY(a);
      put(g,Math.sin(a)*radius,y,Math.cos(a)*radius,tint());
    }
  }
  box(0,H+135,0,114,24,114,0x312b26);
  box(0,H+89,0,104,12,13,0x69472a);
  put(new T.CylinderGeometry(2.1,2.1,H+90,9),0,(H+90)/2,0,0xd9ac5b);
  for(let j=0;j<31;j++){
    const y=j*18+9;
    put(new T.CylinderGeometry(3,3,3,9),0,y,0,0xa37441);
    if(j%3===1)box((j%2?1:-1)*37,y,-20,24,8,32,tint());
  }
  for(const [x,z,r] of jars){
    const path=[[0,0],[.48,0],[.82,.72],[.9,1.3],[.4,1.67],[.38,1.98],[.46,2],[.45,2.14],[.26,2.14],[.26,1.6]];
    put(new T.LatheGeometry(path.map(([x,y])=>new T.Vector2(x*r,y*r)),14),x,0,z,0xc27042);
    put(new T.TorusGeometry(.88*r,1,6,14).rotateX(Math.PI/2),x,1.26*r,z,0xf4c68c);
  }
  for(const [u,v] of exits){
    const z=v*span,y=floor(z);
    for(const side of [-1,1])box(u*span+side*32,y+35,z+Math.sign(v)*40,10,84,15,0xd4b98e);
    box(u*span,y+78,z+Math.sign(v)*40,81,10,17,0xb59b73);
  }
  const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.name="Rock galleries and water store";
  return mesh;
}
export function create(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(71,1,1,950);
  scene.background=new T.Color(0x151518);
  scene.fog=new T.FogExp2(0x151518,.004);
  scene.add(masonry(),camera,new T.HemisphereLight(0xdbe0ff,0xc69978,.76));
  const torch=new T.PointLight(0xffb254,10800,360,1.8);
  camera.add(torch);torch.position.set(9,6,-17);
  const dawn=new T.PointLight(0x8ddcff,15800,480,1.8);
  dawn.position.set(5,H+52,10);scene.add(dawn);
  const chamber=new T.PointLight(0x57bccd,8300,270,1.8);
  chamber.position.set(-7*span,45,7*span);scene.add(chamber);
  for(const [u,v] of exits){
    const light=new T.Mesh(new T.PlaneGeometry(54,78),new T.MeshBasicMaterial({color:0xffedbc,side:T.DoubleSide}));
    light.position.set(u*span,floor(v*span)+34,v*span+Math.sign(v)*42);scene.add(light);
  }
  const stick=new T.Mesh(new T.CylinderGeometry(.85,.66,14,8),new T.MeshLambertMaterial({color:0x704025}));
  stick.rotation.z=.2;stick.position.set(13,-13,-21);camera.add(stick);
  const fire=new T.Mesh(new T.OctahedronGeometry(1.5),new T.MeshBasicMaterial({color:0xffbf4e}));
  fire.position.set(11.5,-4.6,-21);camera.add(fire);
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
  function pose(p,yaw,pitch,aspect,time){
    if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix();}
    const climb=p.rope!==null;
    torch.intensity=10600+710*Math.sin(time*13)+610*Math.cos(time*21);
    stick.visible=fire.visible=!climb;
    fire.scale.y=1.55+.42*Math.cos(time*18);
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
