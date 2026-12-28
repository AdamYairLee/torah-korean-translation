// Shared bandit rules. Coordinates are ground contacts, independent of rig bob.
export const health=164, fallTime=2.65, fleeTime=2.2;
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export function hurt(f,damage,club,random=Math.random){
  if(f.hp<=0)return;
  f.hp=Math.max(0,f.hp-(f.field?damage:club?38:Math.min(52,damage)));
  if(club)f.blows=(f.blows||0)+1;
  f.moving=false;f.stun=0;f.dodge=0;
  if(!f.hp){f.mode="fallen";f.timer=fallTime;}
  else if(club&&f.blows>=(f.field?5:2)&&random()<(f.field?.12:.22)){
    f.hp=0;f.mode="escape";f.timer=fleeTime;
  }else{
    f.mode="chase";f.stun=.22;f.timer=0;f.cool=.33;
  }
}
// Rotate into supported space without teleporting the feet from a ledge.
export function fallDirection(f,cost){
  let best=Infinity;
  for(const turn of [0,.55,-.55,1.1,-1.1,1.57,-1.57,2.15,-2.15,2.65,-2.65,Math.PI]){
    const a=f.yaw+turn;
    let score=4*Math.abs(turn);
    for(const r of [19,39,61])score+=cost(f.x-r*Math.sin(a),f.z-r*Math.cos(a));
    if(score<best){best=score;f.turn=turn;}
  }
}
export function reward(f,player,sheep){
  if(f.hp>0||f.paid||!["fallen","escape"].includes(f.mode))return;
  f.paid=true;
  const gain=Math.min(5,100-player.respect);player.respect+=gain;
  if(f.mode==="escape")return "강도가 달아났습니다."+(gain?" 존중 +"+gain:"");
  const cash=sheep>=5;
  if(cash)player.money=Math.min(1e7,player.money+15);
  return "강도를 물리쳤습니다."+(gain?" 존중 +"+gain:"")+" · "+(cash?"+15 셰켈":"남은 양이 5마리 미만이어서 셰켈 보상 없음");
}

// Reuse the wall builder's closed ring and its actual stair connections.
// Never pick a new nearest node mid-flight (could snap to the wall overhead).
export function network(world,ground){
  const ring=world.rampartRoute.map(({x,y,z},index)=>({x,y:y+1,z,index}));
  const stairs=world.gateFlights.map(({course})=>{
    const top=ring[world.rampartRoute.indexOf(course.at(-1))];
    const base=ground(course[1].x,course[1].z);
    const flight=course.slice(0,-1).map(({x,z},step)=>({
      x,z,step,y:step===0?ground(x,z):base+(top.y-base)*Math.min(1,(step-.5)/(course.length-4))
    }));
    for(const p of flight)p.flight=flight;
    flight.push(top);
    return flight;
  });
  const nodes=ring.concat(...stairs);
  const len=ring.length;
  function nearest(p){
    let best,score=Infinity;
    for(const q of nodes){
      const d=(p.x-q.x)**2+(p.z-q.z)**2+(p.y-q.y)**2;
      if(d<score){best=q;score=d;}
    }
    return best;
  }
  function gate(p){
    return p.flight||stairs.reduce((a,b)=>distance(p,a.at(-1))<distance(p,b.at(-1))?a:b);
  }
  function step(p,to){
    if(p===to)return null;
    if(p.flight)return p.flight[p.step+(to.flight===p.flight&&to.step<p.step?-1:1)];
    const goal=to.flight?.at(-1)||to;
    if(goal===p)return to.flight.at(-2);
    const sign=(goal.index-p.index+len)%len>len/2?-1:1;
    return ring[(p.index+sign+len)%len];
  }
  function escape(p,hero){
    const options=p.flight?[p.flight[p.step-1],p.flight[p.step+1]]:
      [ring[(p.index+1)%len],ring[(p.index-1+len)%len]];
    return options.filter(Boolean).reduce((a,b)=>distance(a,hero)>distance(b,hero)?a:b);
  }
  return {gate,nearest,step,escape};
}

export function start(p,y){
  return {x:p.x,y,z:p.z,hp:health,mode:"chase",lit:true,city:true,phase:0,yaw:0,
    timer:0,cool:0,stun:0,dodge:0,rest:0,refresh:0};
}
function walk(f,goal,travel,ground,wall=false){
  const d=distance(f,goal),move=Math.min(d,travel);
  if(d>.001){
    f.yaw=angle(f,goal);
    f.x+=(goal.x-f.x)*move/d;f.z+=(goal.z-f.z)*move/d;
    f.phase+=move*.104;f.moving=true;
  }
  f.y=wall?(d>.001?f.y+(goal.y-f.y)*move/d:goal.y):ground(f.x,f.z);
  return move;
}

export function track(f,hero,travel,nav,onWall){
  const {net,ground}=nav;
  if(onWall!==f.climb||f.refresh<=0){
    f.refresh=.3;f.climb=onWall;
    f.target=onWall?net.nearest(hero):null;
    if(onWall&&!f.node)f.entry??=net.gate(f.target);
    if(!onWall&&!f.node)f.entry=null;
    const goal=f.entry?.[0]||hero;
    if(!f.node&&(!onWall||!f.path?.length||goal!==f.goal)){
      f.path=nav.path(f,goal);f.goal=goal;
    }
  }
  for(let n=0;travel>.001&&n<8;n++){
    if(!f.node){
      const next=f.path?.[0];
      if(!next)break;
      travel-=walk(f,next,travel,ground);
      if(distance(f,next)<.001){
        f.path.shift();
        if(f.entry&&distance(f,f.entry[0])<.001)f.node=f.entry[0];
      }
    }else{
      const target=f.target||f.entry[0];
      f.next??=net.step(f.node,target);
      if(!f.next){
        if(!onWall){f.node=f.entry=null;f.refresh=0;f.path=null;}
        break;
      }
      travel-=walk(f,f.next,travel,ground,true);
      if(distance(f,f.next)<.001){f.node=f.next;f.next=null;}
    }
  }
}

export function pursue(f,hero,dt,nav,onWall,threat,random=Math.random){
  f.moving=false;
  for(const k of ["cool","timer","stun","rest","refresh"])f[k]=Math.max(0,f[k]-dt);
  if(f.air){airborne(f,dt);return;}
  const end=!onWall&&!f.node&&hero.y>nav.ground(hero.x,hero.z)+52?nav.roofs?.under(hero):null;
  const elevated=f.roof||end;
  if(elevated)f.dodge=0;
  else if(f.plan){f.plan=null;f.refresh=0;f.path=null;}
  const d=distance(f,hero);
  const close=d<80&&Math.abs(f.y-hero.y)<36&&nav.sight(f,hero);
  const incoming=threat&&!f.alert;
  f.alert=threat;
  if(f.stun>0)return;
  const feint=incoming&&threat==="club"&&f.mode==="wind"&&f.timer>.26&&!f.rest&&!f.node&&!onWall;
  if(f.mode==="wind"&&!feint){
    if(!f.timer){
      f.mode="recover";f.timer=.57;f.cool=1.13;
      return close&&Math.cos(angle(f,hero)-f.yaw)>.42?"damage":"miss";
    }
    return;
  }
  if(f.mode==="recover"){
    if(!f.timer)f.mode="chase";
    return;
  }
  // One decision per telegraph. Sidestep the shot or jump back from the rod.
  if(!elevated&&incoming&&!f.node&&!onWall&&!f.rest&&d<(threat==="club"?124:480)&&random()<.32){
    const side=random()<.5?-1:1;
    const back=threat==="club";
    for(const offset of back?[2.75*side,-2.75*side,Math.PI]:[1.57*side,-1.57*side]){
      const a=angle(f,hero)+offset;
      const goal={x:f.x+Math.sin(a)*68,z:f.z+Math.cos(a)*68};
      if(!nav.clear(f,goal))continue;
      f.mode="chase";f.evasion=goal;f.dodge=.29;f.rest=1.85;f.refresh=0;break;
    }
  }
  if(f.mode==="wind")return;
  if(f.dodge>0){
    walk(f,f.evasion,dt*260,nav.ground);
    f.yaw=angle(f,hero);f.dodge=Math.max(0,f.dodge-dt);
    return;
  }
  if(close&&d<61){
    f.yaw=angle(f,hero);
    if(!f.cool){f.mode="wind";f.timer=.56;return "wind";}
    return;
  }
  if(elevated){traverse(f,hero,end,dt,nav);return;}
  track(f,hero,dt*(f.node?108:126),nav,onWall);
}
export function depart(f,hero,dt,nav){
  f.timer-=dt;f.moving=false;
  if(f.timer<=0)return true;
  if(f.air){airborne(f,dt);return false;}
  if(f.mode!=="escape"||f.roof)return false;
  if(f.node){
    f.next??=nav.net.escape(f.node,hero);
    walk(f,f.next,dt*132,nav.ground,true);
    if(distance(f,f.next)<.001){f.node=f.next;f.next=null;}
  }else{
    if(!f.exit||distance(f,f.exit)<1){
      f.exit=null;
      for(const offset of [0,.52,-.52,1,-1,1.54,-1.54,2.3,-2.3,Math.PI]){
        const a=angle(hero,f)+offset;
        const goal={x:f.x+Math.sin(a)*46,z:f.z+Math.cos(a)*46};
        if(nav.clear(f,goal)){f.exit=goal;break;}
      }
    }
    if(f.exit)walk(f,f.exit,dt*157,nav.ground);
  }
  return false;
}

// A short voiced grunt, two resonant vowel bands and a breathy release.
export function grunt(ctx,mix){
  if(!ctx||ctx.state!=="running"||!mix)return;
  const rate=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(rate*.72),rate),data=b.getChannelData(0);
  let phase=0;
  for(let i=0;i<data.length;i++){
    const t=i/rate;
    phase+=(142-79*t+4*Math.sin(37*t)+Math.random()*3)/rate;
    const u=phase%1,breath=Math.random()-.5;
    const envelope=Math.min(1,t*44)*Math.max(0,1-t/.72)**.9*(1-.52*Math.exp(-((t-.24)**2)/.002));
    const pulse=Math.exp(-u*4);
    data[i]=envelope*(.19*Math.sin(u*6.283)+pulse*(.32*Math.sin(u*20)+.15*Math.sin(u*76))+.065*breath);
  }
  const source=ctx.createBufferSource();source.buffer=b;source.connect(mix);source.start();
}

// Bounded, on-demand detours for gate passages. Never cut through a jamb,
// the spring enclosure or a high step when straight-line walking fails.
export function localRoute(from,to,floor){
  function clear(a,b){
    const n=Math.ceil(distance(a,b)/7);
    let y=floor(a.x,a.z);
    for(let i=1;i<=n;i++){
      const h=floor(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n);
      if(!Number.isFinite(h)||Math.abs(y-h)>13)return false;
      y=h;
    }
    return true;
  }
  if(clear(from,to))return [to];
  const seen=new Map(),queue=[{x:from.x,z:from.z,g:0,score:0}];
  let best=queue[0];
  for(let count=0;queue.length&&count<1150;count++){
    let k=0;
    for(let j=1;j<queue.length;j++)if(queue[j].score<queue[k].score)k=j;
    const a=queue[k];queue[k]=queue.at(-1);queue.pop();
    if(distance(a,to)<distance(best,to))best=a;
    if(distance(a,to)<32&&clear(a,to)){best={...to,prev:a};break;}
    for(let ix=-1;ix<=1;ix++)for(let iz=-1;iz<=1;iz++){
      if(!ix&&!iz)continue;
      const x=a.x+ix*22,z=a.z+iz*22,id=Math.round(x)*10000+Math.round(z);
      const g=a.g+(ix&&iz?31.11:22);
      if((seen.get(id)??Infinity)<=g)continue;
      const b={x,z,g,prev:a};
      if(!clear(a,b))continue;
      b.score=g+1.17*distance(b,to);queue.push(b);seen.set(id,g);
    }
  }
  const path=[];
  for(let p=best;p.prev;p=p.prev)path.push({x:p.x,z:p.z});
  return path.reverse();
}

// Roof ports are aligned with the central gaps left by town.js. Test the
// whole arc at body clearance, including the landing, before committing.
export function roofs(solids,ground,clear,street){
  const lots=solids.filter(c=>c.z>65&&c.z<2840&&c.type==="building"&&
    c.w>=95&&c.d>=95&&Number.isFinite(c.yMax)&&c.yMax-ground(c.x,c.z)>66);
  const nodes=lots.map(c=>{
    const ports=[],co=Math.cos(c.rotation),si=Math.sin(c.rotation);
    for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const dx=u*co+v*si,dz=-u*si+v*co,len=(u?c.w:c.d)/2;
      const point=r=>({x:c.x+dx*r,z:c.z+dz*r});
      const top={...point(len-25),y:c.yMax};
      if(!clear(top))continue;
      const base=point(len+34);base.y=ground(base.x,base.z);
      ports.push({top,base});
    }
    return {c,ports};
  });
  function under(p){
    for(const n of nodes){
      const c=n.c,dx=p.x-c.x,dz=p.z-c.z;
      if(Math.abs(p.y-c.yMax)>46||Math.abs(dx)>190||Math.abs(dz)>190)continue;
      const s=Math.sin(c.rotation),k=Math.cos(c.rotation);
      if(Math.abs(dx*k-dz*s)<c.w/2+4&&Math.abs(dx*s+dz*k)<c.d/2+4)return n;
    }
  }
  function edges(n){
    if(n.neighbors)return n.neighbors;
    const links=n.neighbors=[];
    for(const m of nodes){
      if(m===n||distance(n.c,m.c)>490||Math.abs(n.c.yMax-m.c.yMax)>84)continue;
      let best;
      for(const a of n.ports)for(const b of m.ports){
        const d=distance(a.top,b.top);
        if(d>242||d>=(best?.d??Infinity))continue;
        const jump={a:a.top,b:b.top,kind:"jump",next:m,d};
        if(safe(jump))best=jump;
      }
      if(best)links.push(best);
    }
    return links;
  }
  function safe(link){
    const count=Math.ceil((distance(link.a,link.b)+Math.abs(link.a.y-link.b.y))/2);
    for(let j=0;j<=count;j++)if(!clear(arc(link,j/count)))return false;
    return true;
  }
  function hop(start,end){
    const seen=new Set([start]),queue=[{n:start}];
    for(const {n,first} of queue)for(const step of edges(n)){
      if(seen.has(step.next))continue;
      if(step.next===end)return first||step;
      seen.add(step.next);queue.push({n:step.next,first:first||step});
    }
  }
  function exits(n){
    if(n.access)return n.access;
    return n.access=n.ports.filter(({top,base})=>street(base.x,base.z)&&
      top.y-base.y<204&&safe({a:base,b:top,kind:"climb"}));
  }
  function choose(f,end,hero){
    if(f.roof){
      if(end===f.roof)return;
      const jump=end&&hop(f.roof,end);
      if(jump)return jump;
      const gate=exits(f.roof).slice().sort((a,b)=>distance(a.base,hero)-distance(b.base,hero))[0];
      if(gate)return {a:gate.top,b:gate.base,kind:"drop"};
    }else if(end){
      let best,score=Infinity;
      for(const n of nodes){
        const penalty=n===end?0:distance(n.c,end.c)+180;
        if(penalty>=score)continue;
        for(const {base,top} of exits(n)){
          const d=distance(base,f)+penalty;
          if(d>=score||n!==end&&!hop(n,end))continue;
          best={a:base,b:top,kind:"climb",next:n};score=d;
        }
      }
      return best;
    }
  }
  return {under,choose};
}
function arc({a,b,kind},t){
  const climb=kind==="climb",jump=kind==="jump";
  const u=climb?t:1-t;
  const ramp=Math.min(1,Math.max(0,(u-.55)/.45));
  const pull=ramp*ramp*(3-2*ramp);
  // Stay outside the facade until the feet pass the lip. Pause briefly
  // with hands on the stone before transferring weight onto the roof.
  const reach=Math.min(1,u/.42);
  const lift=Math.max(0,Math.min(1,(u-.46)/.31));
  const over=Math.max(0,(u-.71)/.29);
  const across=.30*reach+.70*over*over*(3-2*over);
  const w=jump?t:climb?across:1-across;
  const dy=Math.abs(b.y-a.y);
  const y=jump?a.y+(b.y-a.y)*t+4*t*(1-t)*(52+.46*dy):
    Math.min(a.y,b.y)+(dy-46)*reach*(2-reach)+46*lift+14*Math.sin(Math.PI*ramp);
  return {x:a.x+(b.x-a.x)*w,z:a.z+(b.z-a.z)*w,y};
}
function airborne(f,dt){
  const link=f.air;
  link.t=Math.min(1,link.t+dt/link.duration);
  Object.assign(f,arc(link,link.t));
  f.yaw=angle(link.a,link.b);
  f.moving=false;
  if(link.t>=1){
    f.roof=link.next;f.air=f.plan=null;f.refresh=0;f.path=null;f.goal=null;
  }
}
function traverse(f,hero,end,dt,nav){
  if(f.roof===end&&end){
    const c=end.c,co=Math.cos(c.rotation),si=Math.sin(c.rotation),x=hero.x-c.x,z=hero.z-c.z;
    const limit=(u,w)=>Math.max(24-w/2,Math.min(w/2-24,u));
    const u=limit(x*co-z*si,c.w),v=limit(x*si+z*co,c.d);
    walk(f,{x:c.x+u*co+v*si,z:c.z-u*si+v*co},dt*126,()=>c.yMax);
    f.plan=null;return;
  }
  if(!f.plan||f.plan.dest!==end){
    const link=nav.roofs.choose(f,end,hero);
    if(!link)return;
    f.plan={...link,dest:end};f.path=null;f.refresh=0;
  }
  const {a,b,kind}=f.plan;
  if(f.roof)walk(f,a,dt*126,()=>a.y);
  else track(f,a,dt*126,nav,false);
  if(distance(f,a)>1)return;
  f.air={...f.plan,t:0,duration:kind==="jump"?.44+distance(a,b)/345:
    kind==="climb"?.75+(b.y-a.y)/320:.74};
  airborne(f,0);
}
