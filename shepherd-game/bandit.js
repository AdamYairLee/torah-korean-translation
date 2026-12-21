// Shared bandit rules. Coordinates are ground contacts, independent of rig bob.
export const health=164, fallTime=2.65, fleeTime=2.2;
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export function hurt(f,damage,club,random=Math.random){
  if(f.hp<=0)return;
  f.hp=Math.max(0,f.hp-(club?38:Math.min(52,damage)));
  if(club)f.blows=(f.blows||0)+1;
  f.moving=false;f.stun=0;f.dodge=0;
  if(!f.hp){f.mode="fallen";f.timer=fallTime;}
  else if(club&&f.blows>=2&&random()<.22){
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
  if(incoming&&!f.node&&!onWall&&!f.rest&&d<(threat==="club"?124:480)&&random()<.32){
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
  track(f,hero,dt*(f.node?108:126),nav,onWall);
}
export function depart(f,hero,dt,nav){
  f.timer-=dt;f.moving=false;
  if(f.timer<=0)return true;
  if(f.mode!=="escape")return false;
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
