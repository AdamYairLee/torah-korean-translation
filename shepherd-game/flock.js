import {towns} from './north.js?v=3.26.0';
import * as rift from "./rift.js?v=3.17.0";
import {ground,passage,road,kidron,central,cropAt} from "./geography.js?v=3.26.0";

const step=64, size=115, mid=57, count=size*size;
const key=(x,z)=>Math.round(x/step)+mid+(Math.round(z/step)+mid)*size;
const points=Array.from({length:count},(_,i)=>({x:(i%size-mid)*step,z:(Math.floor(i/size)-mid)*step}));
const terrainY=(x,z)=>passage(x,z)?.y??ground(x,z);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// Shared reverse breadth-first search. Even a distant recall around the entire
// city needs just one flood for all animals. Only passable edges enter it.
export function createGuide(blocked){
  const probe={x:0,y:0,z:0};
  function closed(x,z,pad=22){
    probe.x=x;probe.z=z;probe.y=terrainY(x,z)+5;
    return blocked(probe,pad);
  }
  function clear(a,b,pad=22){
    const n=Math.ceil(distance(a,b)/12);
    for(let j=1;j<=n;j++){
      if(closed(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n,pad))return false;
    }
    return true;
  }
  const edges=new Uint8Array(count),dist=new Int16Array(count),queue=new Int32Array(count);
  const directions=[1,size,-1,-size];
  let last=-1,nextUpdate=0;
  // Only moving camp furniture invalidates the central navigation lattice.
  // Rebuild both incident directions in a back buffer. An interrupted job
  // restarts from the last committed camp, never from a partial patch.
  const scratch=new Uint8Array(count);
  let camp=null,work=null;
  const copy=p=>p?{x:p.x,z:p.z}:null;
  function refresh(position){
    const target=copy(position),rows=[];
    for(const p of [camp,target]){
      if(!p)continue;
      // Tent centre 208 + half diagonal 130 + clearance 27 + edge 64.
      const x0=Math.max(0,Math.floor((p.x-448)/step)+mid);
      const x1=Math.min(size-1,Math.ceil((p.x+448)/step)+mid);
      if(x1<x0)continue;
      const lo=Math.max(0,Math.floor((p.z-448)/step)+mid);
      const hi=Math.min(size-1,Math.ceil((p.z+448)/step)+mid);
      for(let z=lo;z<=hi;z++)rows.push([z*size+x0,z*size+x1]);
      if(camp&&target&&camp.x===target.x&&camp.z===target.z)break;
    }
    scratch.set(edges);
    work={rows,target,row:0,col:0};
  }
  function advance(ms=.72){
    if(!work)return false;
    const until=performance.now()+ms;
    while(work.row<work.rows.length){
      const [left,right]=work.rows[work.row],j=left+work.col++;
      const a=points[j],free=!closed(a.x,a.z,27);
      for(let d=0;d<2;d++){
        const k=j+directions[d];
        if((d===0&&k%size===0)||k>=count)continue;
        const b=points[k];
        if(free&&!closed(b.x,b.z,27)&&clear(a,b,25)){
          scratch[j]|=1<<d;scratch[k]|=4<<d;
        }else{
          scratch[j]&=~(1<<d);scratch[k]&=~(4<<d);
        }
      }
      if(j===right){work.row++;work.col=0}
      if(performance.now()>=until)return true;
    }
    edges.set(scratch);camp=work.target;work=null;last=-1;
    return false;
  }
  function build(position){
    camp=copy(position);work=null;
    const free=points.map(p=>!closed(p.x,p.z,27));
    edges.fill(0);
    for(let j=0;j<count;j++){
      if(!free[j])continue;
      for(let d=0;d<2;d++){
        const k=j+directions[d];
        if((d===0 && k%size===0)||!free[k]||!clear(points[j],points[k],25)) continue;
        edges[j]|=1<<d;edges[k]|=1<<(d+2);
      }
    }
    last=-1;
  }
  function flood(goal,now){
    const center=key(goal.x,goal.z);
    if(last===center || (last>=0 && now<nextUpdate)) return;
    last=center;nextUpdate=now+240;
    let best=Infinity,start=-1;
    for(let j=0;j<count;j++) if(edges[j]){
      const p=points[j],d=(p.x-goal.x)**2+(p.z-goal.z)**2;
      if(d<best){best=d;start=j;}
    }
    dist.fill(-1);
    if(start<0)return;
    queue[0]=start;dist[start]=0;
    let tail=1;
    for(let h=0;h<tail;h++){
      const j=queue[h];
      for(let d=0;d<4;d++) if(edges[j]&(1<<d)){
        const k=j+directions[d];
        if(dist[k]<0){dist[k]=dist[j]+1;queue[tail++]=k;}
      }
    }
  }
  // Shared short-range flood around the nearest tell. Build edges once
  // for this guide only, when an animal first needs to detour to a gate.
  let local;
  function approach(p,hero){
    const site=towns.find(t=>distance(p,t)<900);
    if(!site||distance(hero,site)>2400)return null;
    const side=77,n=side*side,m=38,gap=24,dirs=[1,side,-1,-side];
    if(local?.site!==site){
      const nodes=Array.from({length:n},(_,i)=>({x:site.x+(i%side-m)*gap,z:site.z+(Math.floor(i/side)-m)*gap}));
      local={site,nodes,pass:new Uint8Array(n),next:new Int16Array(n),q:new Int16Array(n)};
      for(let i=0;i<n;i++){
        const a=nodes[i];
        if(closed(a.x,a.z,19))continue;
        for(let k=0;k<2;k++){
          const j=i-dirs[k];
          if(j<0||(!k&&i%side===0))continue;
          const b=nodes[j];
          if(closed(b.x,b.z,19)||closed((b.x+a.x)/2,(b.z+a.z)/2,19))continue;
          local.pass[i]|=4<<k;local.pass[j]|=1<<k;
        }
      }
    }
    const {nodes,pass,next,q}=local;
    const ratio=Math.min(1,840/Math.max(1,distance(hero,site)));
    const x=site.x+(hero.x-site.x)*ratio,z=site.z+(hero.z-site.z)*ratio;
    const root=Math.round((x-site.x)/gap)+m+(Math.round((z-site.z)/gap)+m)*side;
    if(local.root!==root){
      let target=-1,best=Infinity;
      for(let i=0;i<n;i++)if(pass[i]){
        const d=(nodes[i].x-x)**2+(nodes[i].z-z)**2;
        if(d<best){target=i;best=d}
      }
      if(target<0)return null;
      next.fill(-1);q[0]=target;next[target]=target;local.root=root;
      for(let j=0,end=1;j<end;j++){
        const i=q[j];
        for(let k=0;k<4;k++)if(pass[i]&(1<<k)){
          const h=i+dirs[k];if(next[h]<0){next[h]=i;q[end++]=h}
        }
      }
    }
    let best=88,idx=-1;
    const center=Math.round((p.x-site.x)/gap)+m+(Math.round((p.z-site.z)/gap)+m)*side;
    for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
      const i=center+dx+dz*side;
      if(!(next[i]>=0))continue;
      const d=distance(p,nodes[i]);
      if(d<best&&clear(p,nodes[i],18)){best=d;idx=i}
    }
    if(idx<0)return null;
    for(let j=0;j<6&&next[idx]!==idx&&clear(p,nodes[next[idx]],18);j++)idx=next[idx];
    return nodes[idx];
  }
  function steer(sheep,goal,player,now,recall) {
    const p=sheep.position,data=sheep.userData;
    // A circle of fixed radius cannot fit thirty bodies. Use two rings,
    // with room for short detours at the shoreline and map boundaries.
    if(data.hop && distance(data.hop,p)>16 && now<data.replan) return data.hop;
    if(!data.hop && now<data.replan && !data.stuckTime) return goal;
    data.hop=null;
    data.replan=now+290+data.phase%1*90;
    const far=distance(player,p)>220;
    if(p.z< -3800&&towns.some(t=>distance(p,t)<900)){
      if(!clear(p,distance(p,goal)<310?goal:{x:p.x+(goal.x-p.x)*.04,z:p.z+(goal.z-p.z)*.04},18)||data.stuckTime>.1){
        data.hop=approach(p,player);
        if(data.hop)return data.hop;
      }
    }
    if(!far && !recall && !data.stuckTime) return goal;
    // Outside the city graph use the local collision sweep instead of
    // treating eastern coordinates as row indices in Jerusalem.
    if(p.z< -3640||goal.z< -3640||p.x>3680||goal.x>3680)return goal;
    if(clear(p,goal,20))return goal;
    flood(player,now);
    const center=key(p.x,p.z);
    let best=Infinity;
    for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++){
      const j=center+z*size+x, candidate=points[j];
      if(!candidate || dist[j]<0)continue;
      const gap=distance(p,candidate);
      if(gap>167 || (gap<19 && dist[j]))continue;
      const score=dist[j]*step+gap*.73+distance(candidate,player)*.08;
      if(score>=best || !clear(p,candidate,18)) continue;
      best=score;data.hop=candidate;
    }
    return data.hop||goal;
  }
  // Predators need a verified route before spawning. Search from a local
  // connector at each end, never snapping across a wall to the nearest cell.
  const parent=new Int16Array(count);
  function connector(p){
    const col=Math.round(p.x/step)+mid,row=Math.round(p.z/step)+mid;
    let best=-1,range=step*2.6;
    for(let y=Math.max(0,row-2);y<=Math.min(size-1,row+2);y++)
      for(let x=Math.max(0,col-2);x<=Math.min(size-1,col+2);x++){
        const j=y*size+x;
        if(!edges[j])continue;
        const gap=distance(p,points[j]);
        if(gap<range && clear(p,points[j],18)){range=gap;best=j;}
      }
    return best;
  }
  function route(a,b){
    if(closed(a.x,a.z,17) || closed(b.x,b.z,17))return null;
    const goal={x:b.x,z:b.z};
    if(clear(a,b,18))return [goal];
    if(a.z< -3640||b.z< -3640||a.x>3680||b.x>3680)return null;
    const start=connector(a),end=connector(b);
    if(start<0 || end<0)return null;
    parent.fill(-1);
    parent[start]=start;
    queue[0]=start;
    let tail=1;
    for(let head=0;head<tail && parent[end]<0;head++){
      const j=queue[head];
      for(let d=0;d<4;d++)if(edges[j]&(1<<d)){
        const k=j+directions[d];
        if(parent[k]!==-1)continue;
        parent[k]=j;queue[tail++]=k;
      }
    }
    if(parent[end]<0)return null;
    const path=[goal];
    for(let k=end;k!==start;k=parent[k])path.push(points[k]);
    path.push(points[start]);
    return path.reverse();
  }
  return {build,refresh,advance,steer,closed,route,clear};
}
export function gather(index,count){
  const outer=count>11 && index>=10;
  const ring=outer?count-10:Math.min(10,count);
  const angle=(index-(outer?10:0))*Math.PI*2/ring;
  const radius=outer?Math.max(173,ring*10.6):Math.max(83,ring*10.6);
  return {x:radius*Math.sin(angle),z:radius*Math.cos(angle)};
}
export function pasture(x,z,trees,day){
  if(z< -3800)return {pace:1,cohesion:.92,grass:z< -6950,thirst:day&&z> -6800?1.16:1};
  if(x>=3800)return {pace:1,cohesion:.86,grass:false,thirst:rift.saline(x,z)?4.5:day?1.3:1};
  const lane=Math.abs(z)>2930 && Math.abs(x-road(z))<105;
  const valley=Math.min(Math.abs(x-kidron(z)),Math.abs(x-central(z)))<165;
  const grass=(x< -1570 && x> -2850 && z<1850 && z> -1800) ||
    (valley && !cropAt(x,z));
  const shade=trees?.some(p=>(p.x-x)**2+(p.z-z)**2<85**2);
  const desert=x>1670 && z>1300;
  return {pace:lane?1.13:1,cohesion:lane ? .28:valley?1.16:1,grass,
    thirst:!day?1:shade ? .76:desert?1.23:grass ? .92:1};
}
export function slopePace(p,dx,dz,length) {
  const rise=terrainY(p.x+dx*32/length,p.z+dz*32/length)-terrainY(p.x,p.z);
  return 1-Math.min(.36,Math.max(0,rise)*.021);
}
