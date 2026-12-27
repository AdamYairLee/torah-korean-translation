import {mapSize,mapCenter,drawPlayer} from "./mapMarker.js?v=3.38.5";
import {currents} from './hydrology.js?v=3.33.0';
import {health,hurt,fallDirection} from "./bandit.js?v=3.27.0";
import {equipment,adversary,animate,pottery,crawler} from "./shaftArt.js?v=3.34.0";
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
const upper=corridor([[0,-1],[0,-4],[-3,-4],[-3,-7],[0,-7],[0,-10]],1);
const room=corridor([[-3,8],[-6,8],[-6,9],[-7,9],[-7,7],[-6,7],[-6,8]],0);
export const trails={lower,upper,room};
const exits=[lower[0],upper.at(-1)];
const cell=(x,z)=>grid.get(key(Math.round(x/span),Math.round(z/span)));
const grade=z=>Math.max(0,-z-half)*.136;
const floor=z=>z<0?H+grade(z):0;
const distance=(p,[x,z])=>Math.hypot(p.x-x*span,p.z-z*span);
// The rim, not the submerged middle of the cistern. A visit fixes the cache
// and the hidden encounter so pausing and reloading cannot reroll either.
const ledges=[[-752,702],[-709,699],[-656,701],[-599,719],[-753,784],
  [-753,864],[-751,957],[-679,973],[-606,962],[-594,895]];
export function loot(roll){
  return roll<.50?0:roll<.80?1:roll<.94?2:roll<.99?5:10;
}
const cache=p=>ledges[p.jar]??ledges[0];
function clear(x,z,p){
  for(const u of [-17,17])for(const v of [-17,17])if(!cell(x+u,z+v))return false;
  const [i,j]=cache(p);
  return (x-i)**2+(z-j)**2>=24**2;
}
const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function sight(a,b,margin=10){
  const count=Math.ceil(range(a,b)/7);
  for(let k=1;k<count;k++){
    const x=a.x+(b.x-a.x)*k/count,z=a.z+(b.z-a.z)*k/count;
    for(const i of [-margin,margin])for(const j of [-margin,margin])
      if(!cell(x+i,z+j))return false;
  }
  return true;
}
export const enemyName=f=>f?.kind==="snake"?"뱀":f?.kind==="scorpion"?"전갈":"강도";
export const maxLife=f=>f?.kind==="snake"?55:f?.kind==="scorpion"?28:health;
export function warning(p,yaw){
  const f=p.foe;
  if(!f?.kind)return "건너편에서 수상한 소리가 들립니다";
  const front=(f.x-p.x)*Math.sin(yaw)+(f.z-p.z)*Math.cos(yaw)>=0;
  return (front?"앞쪽":"뒤쪽")+"에서 "+enemyName(f)+"의 소리가 들립니다";
}
export const encounterPercent=Object.freeze({robber:20,snake:20,scorpion:20});
export function begin(end,saved,random=Math.random,lastJar=-1){
  const [x,z]=exits[end];
  if(!Number.isInteger(lastJar)||!ledges[lastJar])lastJar=-1;
  const keep=Number.isInteger(saved?.jar)&&ledges[saved.jar];
  let jar=keep?saved.jar:Math.floor(random()*(ledges.length-(lastJar>=0?1:0)));
  if(!keep&&lastJar>=0&&jar>=lastJar)jar++;
  const p={x:x*span,z:z*span,source:end,rope:null,found:!!saved?.found,step:0,jar,
    amount:keep&&[0,1,2,5,10].includes(saved.amount)?saved.amount:loot(random()),
    foe:null,swing:0,hurt:0};
  if(saved){
    if(Number.isFinite(saved.rope))
      Object.assign(p,{rope:T.MathUtils.clamp(saved.rope,0,H),descending:!!saved.descending,x:0,z:0});
    else if(Number.isFinite(saved.x)&&Number.isFinite(saved.z)){
      if(!keep&&!clear(saved.x,saved.z,p))p.jar=(jar+5)%ledges.length;
      if(clear(saved.x,saved.z,p))Object.assign(p,{x:saved.x,z:saved.z});
    }
    const f=saved.foe;
    if(f&&[f.x,f.z,f.hp,f.timer,f.cool,f.phase,f.yaw,f.lost].every(Number.isFinite)&&
       clear(f.x,f.z,p)&&(!f.kind||["snake","scorpion"].includes(f.kind))&&f.hp>0&&f.hp<=maxLife(f)&&['waiting','warning','chase','wind','recover','search','retreat'].includes(f.mode)){
      p.foe={...f};
      p.swing=T.MathUtils.clamp(Number(saved.swing)||0,0,.61);
    }
  }else{
    // One mutually exclusive encounter per passage. Existing saves never reroll.
    const {robber,snake,scorpion}=encounterPercent;
    const roll=random();
    if(roll>=(robber+snake+scorpion)/100)return p;
    const kind=roll<robber/100?null:roll<(robber+snake)/100?"snake":"scorpion";
    const route=random()<.5?lower:upper;
    const [i,j]=route[6+Math.floor(random()*(route.length-12))];
    p.foe={kind,x:i*span,z:j*span,hp:maxLife({kind}),mode:"waiting",timer:0,cool:0,phase:0,
      yaw:0,lost:0,stun:0,lit:false,seen:false};
  }
  return p;
}
export function action(p){
  if(p.rope!==null)return "";
  if(distance(p,exits[0])<68)return "샘으로 나가기";
  if(distance(p,exits[1])<68)return "성 안으로 나가기";
  if(distance(p,[0,1])<65)return "밧줄 잡기 · 오르기";
  if(distance(p,[0,-1])<65)return "밧줄 잡기 · 내려가기";
  const [x,z]=cache(p);
  if(!p.found&&Math.hypot(x-p.x,z-p.z)<65&&sight(p,{x,z},4))return "조사하기";
  return "";
}
export function use(p){
  switch(action(p)){
    case "샘으로 나가기":return 0;
    case "성 안으로 나가기":return 1;
    case "조사하기":p.found=true;return "found";
    case "밧줄 잡기 · 오르기":
    case "밧줄 잡기 · 내려가기":
      p.descending=p.z<0;
      p.rope=p.z>0?0:H;p.x=p.z=p.swing=0;
      if(p.foe?.mode!=="waiting")p.foe=null;
      return "rope";
  }
}

// The two galleries only connect via the rope. Shortest routes are cached
// per pair of cells. Never steer straight through the limestone on a bend.
const routes=new Map();
function path(a,b){
  if(!a||!b||a.level!==b.level)return [];
  const id=key(a.x,a.z)+"/"+key(b.x,b.z);
  if(routes.has(id))return routes.get(id);
  const queue=[[a]],visited=new Set([a]);
  for(const list of queue){
    const u=list.at(-1);
    if(u===b){routes.set(id,list);return list;}
    for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
      const c=grid.get(key(u.x+dx,u.z+dz));
      if(c&&!visited.has(c)){visited.add(c);queue.push([...list,c]);}
    }
  }
  return [];
}
const center=c=>({x:c.x*span,z:c.z*span});
export const active=p=>!!(p.rope===null&&p.foe?.lit&&p.foe.hp>0);
export function strike(p){
  if(p.rope!==null||p.swing>0||p.foe?.mode==="escape"||p.foe?.mode==="fallen")return false;
  p.swing=.61;return true;
}
export function combat(p,dt,yaw,random=Math.random){
  const f=p.foe;
  p.hurt=Math.max(0,p.hurt-dt);
  const impact=p.swing>.38&&p.swing-dt<=.38;
  p.swing=Math.max(0,p.swing-dt);
  if(!f||p.rope!==null)return;
  f.moving=false;
  if(f.mode==="escape"||f.mode==="fallen"){
    f.lit=sight(f,p)&&range(f,p)<245;
    if(f.mode==="escape"){
      const here=cell(f.x,f.z),target=cell(p.x,p.z);
      if(here&&target){
        let goal=center(here),best=path(here,target).length;
        for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
          const next=grid.get(key(here.x+dx,here.z+dz));
          if(next&&path(next,target).length>best){goal=center(next);break;}
        }
        f.yaw=Math.atan2(goal.x-f.x,goal.z-f.z);
        const step=Math.min(dt*103,range(f,goal));
        const x=f.x+Math.sin(f.yaw)*step,z=f.z+Math.cos(f.yaw)*step;
        if(clear(x,z,p)){f.x=x;f.z=z;f.moving=step>0;f.phase+=step*.106;}
      }
    }
    if((f.timer-=dt)<=0)p.foe=null;
    return;
  }
  const here=cell(f.x,f.z),target=cell(p.x,p.z);
  if(!here||!target||here.level!==target.level){f.lit=false;return;}
  const route=path(here,target);
  const d=range(f,p);
  if(f.mode==="waiting"){
    if(route.length>5||!route.length||d>475)return;
    f.mode="warning";f.timer=2.85;
    return "warning";
  }
  f.timer=Math.max(0,f.timer-dt);
  f.cool=Math.max(0,f.cool-dt);
  f.stun=Math.max(0,f.stun-dt);
  if(f.mode==="warning"){
    if(f.timer>0)return;
    f.mode="chase";
  }
  const visible=d<=(f.lit?199:180)&&sight(f,p);
  f.lit=visible;
  if(visible){
    if(!f.seen){f.seen=true;f.cool=.9;}
    f.lost=0;
    if(f.mode==="search"||f.mode==="retreat")f.mode="chase";
  }else{
    f.lost+=dt;
    if(f.mode==="wind"){f.mode="chase";f.cool=.7;}
    if(f.lost>14||route.length>8){p.foe=null;return;}
    if(f.seen&&f.lost>3.3&&f.mode==="chase"){f.mode="search";f.timer=2;}
    if(f.mode==="search"&&f.timer===0){f.mode="retreat";f.timer=2.8;}
    if(f.mode==="retreat"&&f.timer===0){p.foe=null;return;}
  }
  const aim=((f.x-p.x)*Math.sin(yaw)+(f.z-p.z)*Math.cos(yaw))/Math.max(.01,d);
  f.rest=Math.max(0,(f.rest||0)-dt);
  if(!f.kind&&p.swing>0&&p.swing+dt>=.6099&&visible&&aim>.38&&d>1&&d<98&&
     f.mode==="chase"&&!f.stun&&!f.rest&&random()<.27){
    f.dodge=.27;f.rest=1.85;
  }
  if(f.dodge>0&&d>1){
    const step=dt*184,x=f.x+(f.x-p.x)*step/d,z=f.z+(f.z-p.z)*step/d;
    if(clear(x,z,p)){f.x=x;f.z=z;f.phase+=step*.108;f.moving=true;}
    f.dodge-=dt;
    if(!impact)return;
  }
  if(impact&&visible&&range(f,p)<=76&&aim>.38){
    if(f.kind!=="scorpion"&&random()<(f.kind ? .4 : .19)){
      f.hp=0;f.mode="escape";f.timer=2.2;f.dodge=0;f.stun=0;
    }else if(f.kind){
      f.hp=Math.max(0,f.hp-38);
      f.mode=f.hp?"chase":"fallen";f.timer=f.hp?0:.79;
      f.stun=.25;f.cool=.56;
    }else{
      // Keep sword combat health and respect rules, roll fear only once per swing.
      hurt(f,38,true,()=>1);
      if(f.mode==="fallen")fallDirection(f,(x,z)=>clear(x,z,p)?0:100);
    }
    return "hit";
  }
  if(f.stun>0)return;
  if(f.mode==="wind"){
    if(f.timer===0){
      f.mode="recover";f.timer=.57;f.cool=1.16;
      const dot=Math.sin(f.yaw)*(p.x-f.x)+Math.cos(f.yaw)*(p.z-f.z);
      if(visible&&d<(f.kind?47:61)&&dot>.31*d){p.hurt=.24;return "damage";}
      return "miss";
    }
    return;
  }
  if(f.mode==="recover"){
    if(f.timer===0)f.mode="chase";
    return;
  }
  if(f.mode==="search"){f.yaw+=dt*1.6;return;}
  let goal=p;
  if(f.mode==="retreat"){
    goal=center(here);
    for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
      const next=grid.get(key(here.x+dx,here.z+dz));
      if(next&&path(next,target).length>route.length){goal=center(next);break;}
    }
  }else if(!sight(f,p,17)&&route.length>1){
    goal=center(route[1]);
    if(!sight(f,goal,17))goal=center(here);
  }
  f.yaw=Math.atan2(goal.x-f.x,goal.z-f.z);
  if(visible&&d<(f.kind?36:49)){
    if(!f.cool){f.mode="wind";f.timer=.56;return "wind";}
    return;
  }
  const step=Math.min(range(f,goal),dt*(f.kind==="scorpion"?46:f.kind==="snake"?71:visible?63:54));
  const x=f.x+Math.sin(f.yaw)*step,z=f.z+Math.cos(f.yaw)*step;
  if(clear(x,f.z,p))f.x=x;
  if(clear(f.x,z,p))f.z=z;
  f.moving=true;f.phase+=step*.106;
}
export function advance(p,dt,forward,right,yaw,sprint){
  if(p.rope!==null){
    const dy=forward*dt*(sprint?49:31);
    if(!dy)return;
    p.descending=dy<0;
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
  const free=(x,z)=>clear(x,z,p)&&(!active(p)||Math.hypot(x-p.foe.x,z-p.foe.z)>=Math.min(29,range(p,p.foe)));
  if(free(p.x+dx,p.z)){p.x+=dx;p.step+=Math.abs(dx);}
  if(free(p.x,p.z+dz)){p.z+=dz;p.step+=Math.abs(dz);}
}
export function section(p){
  if(p.rope!==null)return "수직 갱도";
  if(p.z<0)return distance(p,exits[1])<180?"성 안쪽 출구":"경사 통로";
  if(p.x< -4*span)return "숨겨진 물 저장실";
  if(distance(p,exits[0])<150)return "기혼 샘 입구";
  return distance(p,[0,1])<200?"수직 갱도":"암석 통로";
}
import {limestone,outcrops,seed,stoneNoise as noise,surface,tint} from "./limestone.js?v=3.4.0";
import {dressShell,motes,looseStone,unpack} from './karst.js?v=3.34.0';
const smooth=T.MathUtils.smoothstep;
export async function prepareShell(mobile){
  const url=new URL('./assets/terrain/shaft-334-'+(mobile?'lo':'hi')+'.bin',import.meta.url);
  const [file,{MeshoptDecoder}]=await Promise.all([fetch(url),import('./meshopt_decoder.module.js')]);
  if(!file.ok||!MeshoptDecoder.supported)throw Error('Using procedural shell');
  await MeshoptDecoder.ready;
  return unpack(await file.arrayBuffer(),MeshoptDecoder,mobile);
}

// The original cells define the accessible volume, including the side chamber.
// Only its boundary is tessellated. Weld BEFORE relaxing so the arch, floor,
// bends, shaft and both landings share position, colour and normal at every seam.
export function carve(scene,mobile){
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
      const end=axis===2&&(exits.some(([u,v])=>x===u&&z===v&&Math.sign(v)===sign));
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
    const lens=noise(x*.027+y*.009,y*.013,z*.03);
    const cut=noise(.086*x+.028*y,y*.12,.083*z-.04*y);
    const seam=smooth(Math.abs(lens+.21*mid),0,.12);
    const side=8.4*low+4.1*mid+1.2*strata-3.4*joint+1.65*cut-4.6*(1-seam);
    const ledge=smooth(lens+.25*mid,-.1,.18);
    const relief=bottom?1.5*mid+1.28*low+.43*cut:ceiling?side-4+9*ledge:side-.5+crown*5+1.85*ledge;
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
      const chim=5.7*noise(.019*x,y*.036,.019*z)+2.2*cut+5.3*joint;
      const k=1+blend*(.64*(50+6*low+chim-d)/Math.max(1,d));
      pos.x=pos.x*k+blend*(2.9*Math.sin(y*.038)+1.4*mid);
      pos.z=pos.z*k+blend*(2.1*Math.cos(y*.026)+1.7*lens);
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
    let moisture=.05;
    if(upper&&bottom){
      const trickle=smooth(noise(x*.054,17,z*.041),.15,.81);
      pos.y-=trickle*1.2;moisture+=.84*trickle;
    }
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
      const bed=1-smooth(bank+5*mid+bend,4,24+5*low);
      const dimple=smooth(noise(.05*x,3,.052*z)+.22*mid,.32,.78);
      const mud=smooth(bank,14,31)*dimple;
      const pool=vault*(1-smooth(Math.hypot(x+681,z-832)+6*mid,38,74));
      if(bottom)pos.y+=2.45-6.7*Math.max(bed,pool,.74*mud);
      moisture=(1-smooth(y,1,31+18*low))*(.51+.72*Math.max(bed,pool)+.33*vault)
        +.78*smooth(noise(x*.039,y*.007,z*.039),.11,.63)+.49*mud*(1-smooth(y,2,12));
    }
    const ao=(1-.72*smooth(edge,1,15))*(.89-.32*joint+.14*mid)
      *(.45+.55*smooth(pos.y-(upper?H:0),-.5,14));
    const crevice=.62+.38*seam;
    const [r,g,b,m]=tint(x,y,z,ao*crevice,bottom?.59:.62,moisture);
    positions.push(pos.x,pos.y,pos.z);colors.push(r,g,b);wet.push(m);
  }
  const shell=surface(positions,faces,colors,wet);
  // Bake short-range concavity at shared vertices, before splitting up the shell.
  for(let i=0;i<points.length;i++){
    const point=points[i],n=point.normal.fromBufferAttribute(shell.attributes.normal,i);
    let horizon=0;
    for(const adj of point.edges)horizon+=Math.max(0,n.dot(tmp.subVectors(adj.pos,point.pos).normalize()));
    const k=1-Math.min(.56,1.48*horizon/point.edges.length);
    for(let c=0;c<3;c++)shell.attributes.color.array[3*i+c]*=k;
  }
  return assemble(scene,mobile,{shell,batches});
}
function assemble(scene,mobile,{shell,batches}){
  const mat=limestone(mobile);
  const chunks=[];
  for(const [name,indices] of batches){
    const g=new T.BufferGeometry(),box=new T.Box3();
    for(const [k,a] of Object.entries(shell.attributes))g.setAttribute(k,a);
    g.setIndex(Array.isArray(indices)?indices:new T.BufferAttribute(indices,1));
    const q=V();
    for(const id of indices)box.expandByPoint(q.fromBufferAttribute(shell.attributes.position,id));
    g.boundingBox=box;
    g.boundingSphere=box.getBoundingSphere(new T.Sphere());
    const mesh=new T.Mesh(g,mat);
    mesh.name="Limestone "+name;scene.add(mesh);chunks.push(mesh);
  }
  return chunks;
}

function furnishings(scene,mobile){
  const parts=[];
  function put(geo,x,y,z,color){
    const g=geo.index?geo.toNonIndexed():geo;
    g.translate(x,y,z);g.deleteAttribute("uv");
    const c=new T.Color(color),p=g.attributes.position,a=[];
    for(let i=0;i<p.count;i++){
      const k=.79+.21*Math.cos(p.getY(i)*2.9+p.getX(i)*1.8);
      a.push(k*c.r,k*c.g,k*c.b);
    }
    g.setAttribute("color",new T.Float32BufferAttribute(a,3));parts.push(g);
  }
  put(new T.CylinderGeometry(5.3,6,114,11).rotateZ(Math.PI/2),0,H+84,0,0x62452a);
  const loops=mobile?156:218;
  for(let strand=0;strand<3;strand++){
    const path=[];
    for(let k=0;k<=loops;k++){
      const a=k*204/loops+strand*2*Math.PI/3;
      path.push(V(1.05*Math.sin(a),k*(H+86)/loops,1.05*Math.cos(a)));
    }
    put(new T.TubeGeometry(new T.CatmullRomCurve3(path),loops,1.16,mobile?4:5,false),0,0,0,0x997147);
  }
  for(let j=0;j<31;j++)put(new T.TorusGeometry(2.22,.85,mobile?3:5,mobile?8:10).rotateX(1.47),0,j*18+9,0,0x6c4325);
  const props=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  props.material.onBeforeCompile=q=>{
    q.vertexShader='varying vec3 braid;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n braid=position;');
    q.fragmentShader='varying vec3 braid;\n'+q.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float fibre=dot(braid,vec3(13.,-7.,9.));
      float nearRope=1.-smoothstep(.2,3.,fwidth(fibre));
      diffuseColor.rgb*=.79+.19*nearRope*sin(fibre+sin(braid.y*4.6));
    `);
  };
  props.name="Braided shaft rope";scene.add(props);
  return props;
}
// Shallow cut channel: the actual sculpted bed clips the water at its banks.
function stream(scene,mobile,chunks){
  // Project the real bed to the surface, sharing its depth at each corner.
  // The opaque dry ground does the final clipping, including isolated puddles.
  const geom=new T.BufferGeometry(),bed=chunks[0].geometry.attributes.position;
  const indices=[],pos=[],depth=[],owners=new Map(),ranges=[];
  function point(i){
    if(!owners.has(i)){
      owners.set(i,depth.length);depth.push(-bed.getY(i));
      pos.push(bed.getX(i),0,bed.getZ(i));
    }
    return owners.get(i);
  }
  for(const mesh of [...chunks].sort((a,b)=>a.geometry.boundingBox.min.z-b.geometry.boundingBox.min.z)){
    const start=indices.length,a=mesh.geometry.index.array;
    for(let i=0;i<a.length;i+=3){
      const u=a[i],v=a[i+1],w=a[i+2];
      if(Math.min(bed.getY(u),bed.getY(v),bed.getY(w))>=0)continue;
      const cross=(bed.getZ(v)-bed.getZ(u))*(bed.getX(w)-bed.getX(u))-(bed.getX(v)-bed.getX(u))*(bed.getZ(w)-bed.getZ(u));
      if(cross>.0001)indices.push(point(u),point(v),point(w));
    }
    if(indices.length>start)ranges.push({start,end:indices.length,box:mesh.geometry.boundingBox});
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('column',new T.Float32BufferAttribute(depth,1));geom.setIndex(indices);
  const water=new T.ShaderMaterial({
    uniforms:{slopeMap:{value:currents(mobile)},clock:{value:0},flame:{value:V()},sun:{value:0},glow:{value:1}},
    transparent:true,depthWrite:false,
    vertexShader:`varying vec3 world;varying float depth;attribute float column;
      void main(){depth=column;world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 world;varying float depth;
      uniform float clock,sun,glow;uniform sampler2D slopeMap;
      uniform vec3 flame;
      void main(){
        if(depth<.002) discard;
        vec2 p=world.xz;
        float dist=length(cameraPosition-world);
        float vault=smoothstep(450.,590.,-p.x);
        float d=length(p-vec2(-680.,829.));
        float front=mod(clock*27.,76.);
        float ring=cos(.96*d-clock*25.92)*exp(-.016*(d-front)*(d-front))*(1.-smoothstep(33.,72.,d));
        vec2 flow=vec2(.014,.092)*(1.-.85*vault);
        vec2 slope=texture2D(slopeMap,p*.014-flow*clock).rg-.5;
        ${mobile?'':'slope+=.55*(texture2D(slopeMap,p.yx*.029+clock*vec2(.031,-.044)).gr-.5);'}
        slope+=.19*ring*(p-vec2(-680.,829.))/max(1.,d);
        vec3 N=normalize(vec3(.201*slope.x,1.,.165*slope.y));
        vec3 V=normalize(cameraPosition-world);
        vec3 R=reflect(-V,N),L=flame-world;
        float F=.023+.977*pow(1.-clamp(dot(N,V),0.,1.),5.);
        float spec=pow(max(dot(R,normalize(L)),0.),105.);
        float light=clamp(5000./dot(L,L),0.,1.)*glow;
        float sky=sun*smoothstep(1360.,1720.,p.y);
        float basin=vault*(1.-smoothstep(25.,143.,d));
        float deep=1.-exp(-.19*max(0.,depth)/max(.32,V.y));
        float face=.47+.23*sin(R.x*7.+R.z*3.+p.x*.072+slope.x);
        ${mobile?'':'face+=.49*(texture2D(slopeMap,(p+R.xz*55.)*.007+R.y*.4).g-.5);'}
        vec3 wall=mix(vec3(.46,.29,.159),vec3(.24,.34,.44),basin)*face;
        vec3 color=mix(vec3(.196,.144,.084),vec3(.026,.105,.113),deep);
        color*=.14+.51*light+.9*sky+.79*basin;
        color+=wall*(.035+.83*F)*(.18+light+sky+basin);
        // Low-angle amber reflection broken by moving cross ripples.
        vec3 streak=normalize(vec3(-V.x*.6,.42,-V.z*.9));
        float shimmer=pow(max(0.,dot(R,streak)),40.);
        color+=vec3(.82,.39,.108)*glow*light*(.013+.46*shimmer)*smoothstep(.0,.29,.16+slope.y);
        float gloss=pow(max(0.,dot(R,normalize(vec3(.16,.58,-.8)))),32.);
        color+=vec3(.36,.48,.6)*gloss*(.13+.27*basin);
        color+=vec3(1.,.55,.23)*(.02+.39*F)*max(0.,slope.y+.37*slope.x)*light;
        color+=vec3(.28,.52,.66)*basin*(.019+.068*max(0.,R.y+.74*slope.y)+.046*ring);
        color+=vec3(1.,.43,.119)*light*(.007+6.4*spec);
        color+=vec3(.67,.85,1.)*sky*pow(max(0.,R.z),11.)*.84;
        float alpha=(.13+.48*deep+.36*F+spec)*smoothstep(0.,.8,depth)*(1.-smoothstep(198.,417.,dist));
        gl_FragColor=vec4(color,min(.96,alpha));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(geom,water);mesh.name="Spring rill";
  mesh.userData.crop=eye=>{
    let first=indices.length,end=0;
    for(const r of ranges)if(r.box.distanceToPoint(eye)<420){first=Math.min(first,r.start);end=r.end}
    geom.setDrawRange(first,Math.max(0,end-first));
  };
  scene.add(mesh);return mesh;
}
function apertures(scene){
  // Backlit relief behind the interaction boundary, without traversable extensions.
  const daylight={value:1};
  const sky=new T.ShaderMaterial({side:T.BackSide,uniforms:{daylight},
    vertexShader:`varying vec3 local;
    void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 local;uniform float daylight;
    void main(){
      float horizon=local.y+7.+4.*sin(local.x*.06)+2.*cos(local.x*.13);
      float slope=horizon+7.+5.*cos(local.x*.085)+.9*sin(local.x*.4);
      vec3 sky=mix(vec3(2.3,2.15,1.75),vec3(.21,.62,1.18),smoothstep(0.,66.,horizon));
      vec3 rock=mix(vec3(.36,.38,.32),vec3(.96,.75,.43),smoothstep(-16.,0.,horizon));
      rock=mix(vec3(.28,.22,.125),rock,smoothstep(-.8,.2,slope));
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
      gravel.rock(px,floor(pz)+(level?-1:0),pz,size,.81*size+.94,.83*size,.65,6,3,.68,level?-70:0);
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
      ridge.rock(x+(k-3)*13,y-5+5*random(),z+dir*(83+random()*14),15,11+random()*9,21,.77,9,6);
    hood.position.set(x,floor(z)+37,z+dir*24);scene.add(hood);
  }
  const lip=new T.Mesh(ridge.geometry(),limestone(true));scene.add(lip);
  return {daylight,stones,lip};
}
export function create(mobile=false,baked=null,grain=null){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(71,1,1,650);
  scene.background=new T.Color(0x0b1117);
  scene.fog=new T.FogExp2(0x0b1117,.0049);
  const chunks=baked?assemble(scene,mobile,baked):carve(scene,mobile);
  const props=furnishings(scene,mobile),water=stream(scene,mobile,chunks),sky=apertures(scene);
  const air=motes(scene,mobile),scree=looseStone(scene,chunks,mobile);
  scene.userData.prewarm=[props,water,sky.lip];
  scene.add(camera,new T.HemisphereLight(0xa3b9d9,0x937961,.327));
  const torch=new T.PointLight(0xffba77,7000,318,1.84);
  camera.add(torch);torch.position.set(9,-2,-15);
  const bounce=new T.PointLight(0x8dc8ed,6000,361,1.8);
  scene.add(bounce);
  const outside=new T.PointLight(0xffedcb,0,395,1.72);
  scene.add(outside);
  const gear=equipment(scene,camera,mobile),jar=pottery(mobile),enemy=adversary(scene);
  scene.add(jar);
  const groundRay=new T.Raycaster(V(),V(0,-1,0),0,25);
  const critters=new Map();
  // Soft contact on the actual carved floor. Skip all samples outside
  // the footprint. No projected quads, extra render target or shadow pass.
  const stone=chunks[0].material;
  const jarShade=dressShell(stone,mobile,grain),compile=stone.onBeforeCompile;
  scene.userData.prewarm.push(jar);
  const anchor=new T.Vector4(),dir=new T.Vector2();
  const shade={value:Array.from({length:9},()=>new T.Vector4())};
  stone.customProgramCacheKey=()=>"gihon-contact-"+mobile;
  stone.onBeforeCompile=s=>{
    compile(s);
    s.uniforms.contact={value:anchor};s.uniforms.heading={value:dir};s.uniforms.shade=shade;
    s.fragmentShader="uniform vec4 contact,shade[9];uniform vec2 heading;\n"+s.fragmentShader.replace("#include <lights_fragment_begin>",`
      if(contact.w>.01&&distance(rockP,contact.xyz)<17.){
        vec2 delta=(rockP.xz-contact.xz)/contact.w;
        vec2 uv=vec2(dot(delta,heading),dot(delta,vec2(-heading.y,heading.x)));
        float obscured=0.;
        for(int j=0;j<9;j++){
          vec2 d=(uv-shade[j].xy)/shade[j].z;
          obscured+=shade[j].w*exp(-1.65*dot(d,d));
        }
        material.diffuseColor*=1.-min(.82,obscured)*max(0.,rockN.y);
      }
      #include <lights_fragment_begin>`);
  };
  let last=null;
  function tiny(f,time){
    anchor.w=0;
    if(last)last.visible=false;
    if(!f?.kind||!f.lit)return;
    if(!critters.has(f.kind)){
      const mesh=crawler(f.kind,mobile);critters.set(f.kind,mesh);scene.add(mesh);
    }
    const mesh=last=critters.get(f.kind),d=mesh.userData;
    mesh.visible=true;
    // Fit only the visible creature to the actual cut floor. Cache samples
    // while standing. The lower channel's water surface is at zero.
    if(d.x==null||Math.hypot(d.x-f.x,d.z-f.z)>3||Math.abs(d.yaw-f.yaw)>.42){
      d.x=f.x;d.z=f.z;d.yaw=f.yaw;
      const stride=f.kind==="snake"?9:3.5;
      for(let i=-1;i<=1;i++){
        const x=f.x+stride*i*Math.sin(f.yaw),z=f.z+stride*i*Math.cos(f.yaw);
        const base=floor(z);groundRay.ray.origin.set(x,base+12,z);
        d.heights[i+1]=Math.max(base-1,z>0?0:-Infinity,groundRay.intersectObjects(chunks,false)[0]?.point.y??base);
      }
    }
    mesh.position.set(f.x,d.heights[1]+.16,f.z);mesh.rotation.y=f.yaw;
    d.motion(f,time);
    anchor.set(f.x,mesh.position.y,f.z,mesh.scale.x);
    dir.set(Math.cos(f.yaw),-Math.sin(f.yaw));shade.value=d.shade;
  }
  const heights=ledges.map(([x,z])=>{
    groundRay.ray.origin.set(x,14,z);
    return (groundRay.intersectObjects(chunks,false)[0]?.point.y??1)-.55;
  });
  const target=V();
  function pose(p,yaw,pitch,aspect,time,day=1,look){
    if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix();}
    const climb=p.rope!==null;
    torch.intensity=(climb?2930:5270)*(1+.046*Math.sin(time*13)+.042*Math.cos(time*21));
    gear(p,time,pitch,torch.position,look);
    const small=p.foe?.kind&&p.foe.lit&&!climb;
    tiny(small?p.foe:null,time);
    if(small){
      // Lower the resting gaze at close range. Looking down manually takes priority.
      const f=p.foe,dist=range(f,p),front=((f.x-p.x)*Math.sin(yaw)+(f.z-p.z)*Math.cos(yaw))/Math.max(dist,1);
      pitch-=.55*(1-T.MathUtils.smoothstep(dist,32,102))*T.MathUtils.smoothstep(front,.42,.94)*T.MathUtils.smoothstep(pitch,-.8,-.13);
    }
    const [jx,jz]=cache(p);
    jar.position.set(jx,heights[p.jar]??1.5,jz);
    jar.visible=!climb&&p.x< -240&&p.z>540;
    jarShade.set(jx,jar.position.y,jz,jar.visible?1:0);
    animate(enemy,!climb&&!p.foe?.kind?p.foe:null,floor(p.foe?.z??0));
    if(climb){
      camera.position.set(0,p.rope+49,27);
      camera.rotation.set(T.MathUtils.clamp(pitch,-1.28,1.28),0,0,"YXZ");
    }else{
      if(p.hurt>0)pitch+=Math.sin(p.hurt*36)*p.hurt*.23;
      const w=Math.cos(pitch);
      camera.position.set(p.x,floor(p.z)+52+Math.sin(p.step*.072)*.92,p.z);
      camera.lookAt(target.set(Math.sin(yaw)*w,Math.sin(pitch),Math.cos(yaw)*w).add(camera.position));
    }
    const eye=camera.position,upper=eye.y>H,entry=exits[upper?1:0];
    for(const mesh of chunks){
      const {center,radius}=mesh.geometry.boundingSphere;
      mesh.visible=eye.distanceToSquared(center)<(radius+442)**2;
    }
    props.visible=eye.z<305&&eye.z> -325;
    water.visible=eye.y<252;
    if(water.visible)water.userData.crop(eye);
    const u=water.material.uniforms;
    u.clock.value=time;u.sun.value=day;
    torch.getWorldPosition(u.flame.value);
    air(eye,u.flame.value,time,day);
    scree(eye);
    scene.environmentIntensity=.009+.012*day+.049*day*smooth(Math.abs(eye.z),upper?814:1380,upper?1055:1685);
    u.glow.value=torch.intensity/5900;
    const z=entry[1]*span;
    outside.position.set(entry[0]*span-8,floor(z)+48,z+Math.sign(z)*39);
    outside.intensity=570+day*6580;
    outside.color.setRGB(.29+day*.71,.47+day*.41,.82-day*.13);
    sky.daylight.value=day;
    for(const mesh of sky.stones){
      const {center,radius}=mesh.geometry.boundingSphere;
      mesh.visible=!climb&&eye.distanceToSquared(center)<(radius+344)**2;
    }
    sky.lip.visible=upper?eye.z< -676:eye.z>1280;
    if(eye.x< -420&&eye.z>520){
      bounce.position.set(-690,45,821);bounce.intensity=4070;
    }else{
      bounce.position.set(7,H+54,-37);bounce.intensity=2110+day*9650;
    }
  }
  const floorHits=[];
  function inWater(p){
    if(p.z<=0)return false;
    groundRay.ray.origin.set(p.x,12,p.z);
    floorHits.length=0;
    for(const c of chunks){
      const b=c.geometry.boundingBox;
      if(p.x<b.min.x||p.x>b.max.x||p.z<b.min.z||p.z>b.max.z)continue;
      groundRay.intersectObject(c,false,floorHits);
    }
    return (floorHits[0]?.point.y??1)<0;
  }
  return {scene,camera,pose,enemy,inWater};
}
// Cartography follows the same centre lines as walking and pursuit.
// Cache static relief. Only the player, sound source and rope marker change.
const charts=new Map();
// Shaft ticks and rope progress share the same 13 m projection.
const shaftY=metres=>178-metres*12;
function drawBase(ctx,level,u,v){
  const bg=ctx.createRadialGradient(98,93,8,mapCenter,mapCenter,142);
  bg.addColorStop(0,"#344548");bg.addColorStop(1,"#142025");
  ctx.fillStyle=bg;ctx.fillRect(0,0,mapSize,mapSize);
  const random=seed(868);
  ctx.lineJoin=ctx.lineCap="round";
  function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  function stroke(w,c){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();}
  for(let i=0;i<24;i++){
    ctx.beginPath();
    for(let x=-5;x<210;x+=3){
      ctx.lineTo(x,i*10-12+13*noise(x*.024,i*.14,2)+8*Math.cos(x*.051+i*.51));
    }
    stroke(.76,"#a3bfa321");
  }
  for(let i=0;i<1050;i++)dot(random()*mapSize,random()*mapSize,random()*.83,"#dbc69418");
  if(level===2){
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(100+side*84,3);
      for(let k=0;k<=30;k++)ctx.lineTo(100+side*(22+random()*14),7+k*6.2);
      ctx.lineTo(100+side*84,197);ctx.closePath();
      ctx.fillStyle="#171f24";ctx.fill();stroke(2,"#8d7653");
    }
    for(let k=0;k<=13;k++){
      const y=shaftY(k);
      ctx.beginPath();ctx.moveTo(85,y);ctx.lineTo(115,y);stroke(1,"#6f5d42");
      if(!(k%3)||k===13){
        ctx.font="bold 11px sans-serif";ctx.fillStyle="#f5dca5";ctx.textAlign="right";ctx.fillText(k+" m",56,y+4);
      }
    }
    ctx.beginPath();ctx.moveTo(100,17);ctx.lineTo(100,183);stroke(5,"#704628");stroke(2,"#eeb666");
    for(let k=0;k<=29;k++){ctx.beginPath();ctx.moveTo(98,20+5.5*k);ctx.lineTo(102,18+5.5*k);stroke(1,"#f8db98");}
  }else{
    const route=level?upper:lower;
    function trace(way){
      ctx.moveTo(u(way[0][0]),v(way[0][1]));
      for(let i=1;i<way.length-1;i++){
        const [a,b]=way[i],[c,d]=way[i+1];
        ctx.quadraticCurveTo(u(a),v(b),u((a+c)*.5),v((b+d)*.5));
      }
      ctx.lineTo(u(way.at(-1)[0]),v(way.at(-1)[1]));
    }
    for(const [w,c] of [[17,"#111a1e"],[13,"#917550"],[10,"#ddbb81"],[7,"#f4d69e"]]){
      ctx.beginPath();
      for(const way of level?[route]:[route,room]){
        trace(way);
      }
      stroke(w,c);
    }
    if(!level){
      ctx.beginPath();
      trace(route);
      stroke(2.45,"#39868d");
      ctx.beginPath();ctx.ellipse(u(-6.5),v(8),8.4,12.5,-.09,0,Math.PI*2);
      ctx.fillStyle="#2d7f81";ctx.fill();stroke(1,"#85ddd1");
      for(let i=-1;i<=1;i++){
        ctx.beginPath();ctx.moveTo(u(-7),v(8)+i*4);ctx.lineTo(u(-6),v(8)+i*4);stroke(1,"#c9f5dc");
      }
    }
    const [a,b]=exits[level],x=u(a),y=v(b);
    dot(x,y,8,"#11383d");dot(x,y,6,"#79e9da");
    ctx.beginPath();ctx.arc(x,y,3,Math.PI,2*Math.PI);ctx.lineTo(x+3,y+4);ctx.lineTo(x-3,y+4);
    ctx.fillStyle="#133034";ctx.fill();
    const h=v(level?-1:1);
    dot(u(0),h,8.3,"#3c2918");dot(u(0),h,6.4,"#ffb348");
    ctx.strokeStyle="#533017";ctx.lineWidth=1.6;ctx.strokeRect(u(0)-2.5,h-4,5,8);
    ctx.beginPath();ctx.moveTo(u(0)-2,h);ctx.lineTo(u(0)+2,h);ctx.stroke();
    ctx.fillStyle="#e9cc93";ctx.font="bold 10px serif";ctx.textAlign="center";ctx.fillText("N",177,22);
    ctx.beginPath();ctx.moveTo(177,24);ctx.lineTo(173,35);ctx.lineTo(177,32);ctx.lineTo(181,35);ctx.fill();
  }
  ctx.lineWidth=.9;ctx.strokeStyle="#e1b77870";ctx.strokeRect(6,6,188,188);
}
export function drawMap(ctx,p,yaw,time=0){
  const level=p.rope!=null?2:p.z<0?1:0;
  const scale=level?16.7:10;
  const u=x=>mapCenter+(x+(level?1.5:.5))*scale,v=z=>mapCenter+(z+(level?5.5:-8.5))*scale;
  ctx.save();ctx.clearRect(0,0,mapSize,mapSize);
  if(typeof document!=="undefined"){
    if(!charts.has(level)){
      const canvas=document.createElement("canvas");canvas.width=canvas.height=mapSize*2;
      const g=canvas.getContext("2d");g.scale(2,2);drawBase(g,level,u,v);charts.set(level,canvas);
    }
    ctx.drawImage(charts.get(level),0,0,mapSize,mapSize);
  }else drawBase(ctx,level,u,v);
  const x=level===2?mapCenter:u(p.x/span),y=level===2?shaftY(p.rope/40):v(p.z/span);
  if(level===2){
    ctx.fillStyle="#ffd785";ctx.fillRect(mapCenter-2,y,4,shaftY(0)-y);
  }
  drawPlayer(ctx,x,y,level===2?(p.descending?Math.PI:0):Math.PI-yaw,.79);
  const f=p.foe;
  if(level!==2&&f?.hp>0&&f.mode!=="waiting"&&(f.z<0)===(p.z<0)){
    const a=u(f.x/span),b=v(f.z/span);
    // The arrow stays readable at melee distance. The ring is always
    // centred on the actual enemy, even when their markers would overlap.
    ctx.beginPath();ctx.arc(a,b,7+2*Math.sin(time*6),0,Math.PI*2);
    ctx.strokeStyle="#ff705c";ctx.lineWidth=1.6;ctx.stroke();
    if(Math.hypot(a-x,b-y)<13){ctx.restore();return;}
    ctx.translate(a,b);ctx.rotate(Math.PI/4);ctx.fillStyle="#530b0b";ctx.fillRect(-5,-5,10,10);
    ctx.fillStyle="#ff4b35";ctx.fillRect(-3.5,-3.5,7,7);
  }
  ctx.restore();
}
