// Decisions are made from living soldiers, even in sectors off camera.
// Positions are metres. Never move a unit here: soldier() walks every order.
const {cos,sin,floor,min,max}=Math;
const sq=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
const posts=48;
export function support(state,squads,units,saved,say){
 const {sites,carts}=state;
 const crew=Array(posts).fill(null);
 const points=[...sites,...carts].map((p,id)=>({p,id,cart:id>=sites.length,assigned:0,score:0,announce:0}));
 const help=[],live=[],calls=[];
 let next=0,replace=0,lastNotice=-10;
 function truck(index,from){
  const primary=carts[index%3];
  if(primary.hp)return primary;
  let nearest=null;
  for(const c of carts)if(c.hp&&(!nearest||sq(c,from)<sq(nearest,from)))nearest=c;
  return nearest
 }
 function station(u){
  const c=u.wagon,j=u.post,side=floor(j/3);
  let flank=u.flank,along=u.along;
  if(side>=4){
   // Changing perimeter along the flanks, away from the haulers.
   const a=state.time*.22+j*1.91;
   flank=(side%2?1:-1)*(3.6+(side%3)*1.36+.6*sin(a));
   along=(floor(side/2)%3-1)*2.3+1.4*cos(a)
  }
  const x=cos(c.yaw),z=sin(c.yaw);
  u.postX=c.x+flank*x+along*z;u.postZ=c.z-flank*z+along*x
 }
 function assign(u,j,cart){
  crew[j]=u;u.post=j;u.wagon=cart||truck(j,u);
  u.flank=(floor(j/3)%2?1:-1)*1.68;u.along=j<6?1.62:-1.1;
  if(u.wagon)station(u)
 }
 // Keep the original twelve guard IDs when upgrading a saved game.
 const detail=squads[127].men.filter(u=>u.hp&&u.range<=3);
 for(let j=0;j<posts;j++){
  const old=saved?.escorts;
  const u=j<(old?.length||0)?units[old[j]??-1]:j<12?detail[j]:squads[144].men[j-12];
  if(!u?.hp||!u.ally||!u.s.local||u.wagon)continue;
  const prior=carts[saved?.watch?.[j]];
  assign(u,j,prior?.hp?prior:null);
  if(j<12&&(!saved||!saved.state.field)){u.x=u.postX;u.z=u.postZ;u.yaw=u.wagon.yaw}
 }
 function refill(t){
  if(t<replace)return;
  replace=t+2;
  // At most three local replacements per pass. Do not detach a fighter
  // already engaged, assigned to another front or still in reserve.
  let replacements=0;
  for(let j=0;j<crew.length;j++){
   if(crew[j]?.hp)continue;
   const c=truck(j,carts[j%3]);if(!c)return;
   let best=54**2,guard;
   for(let i=120;i<squads.length;i++){
    const g=squads[i];if(!g.local||!g.n||g.aid>=0)continue;
    for(const a of g.men)if(a.hp&&!a.wagon&&(j>=12||a.range<=3)&&!a.wind&&!a.target?.hp){
     const d=sq(a,c);
     if(d<best){best=d;guard=a}
    }
   }
   if(guard){
    assign(guard,j);
    if(++replacements===3)break
   }
  }
 }
 function assess(q,t){
  const p=q.p;
  q.score=q.bad=q.good=q.assigned=0;q.foe=null;
  if(q.cart&&!p.hp)return;
  let best=Infinity;
  const radius=q.cart?27:36;
  for(const a of live){
   const dx=a.x-p.x;if(dx>radius||dx< -radius)continue;
   const d=dx*dx+(a.z-p.z)**2;
   if(d>radius*radius)continue;
   if(a.ally){q.good++;continue}
   q.bad++;
   const threat=d*(a.target===p?.18:a.boss?.35:a.s.goal===p?.62:1);
   if(threat<best){best=threat;q.foe=a}
  }
  if(!q.bad)return;
  // Do not send the field reserve to raid an unclaimed enemy camp.
  if(!q.cart&&!p.ours&&p.id>=6&&!q.good)return;
  const urgent=p.hit||p.warn>t+15;
  q.score=(q.cart?90:p.id===0?110:p.ours?50:0)+(urgent?120:0)+
    min(105,q.bad)+min(95,max(0,q.bad-q.good))+(q.good&&q.good<q.bad?20:0);
  if(q.good>q.bad*2+20&&!urgent)q.score*=.28;
  if(q.score>=22)calls.push(q)
 }
 function plan(t,force){
  if(!force&&t<next)return;
  next=t+1;
  live.length=help.length=calls.length=0;
  for(const s of squads)if(s.local&&!s.hidden&&s.n){
   for(const u of s.men)if(u.hp)live.push(u);
   if(s.mobileReserve||s.ally&&s.aid>=0)help.push(s)
  }
  for(const q of points)assess(q,t);
  calls.sort((a,b)=>b.score-a.score);
  // The convoy is one distress area. Re-evaluate the actual cart under fire.
  const threat=calls.find(q=>q.cart);
  for(let j=0;j<posts;j++){
   const u=crew[j];if(!u?.hp)continue;
   const rotation=floor(t/8+j*.37);
   // Four close guards, six interceptors and six patrollers per cart.
   // Rotate the patrollers even between raids. Leave close cover in place.
   const c=j>=30?truck(j+rotation,u):truck(j,u);
   const to=threat&&j>=12&&(j%2||j>=30)?threat.p:c;
   if(to!==u.wagon){u.wagon=to;if(!u.wind)u.target=null}
  }
  refill(t);
  // When the original relief companies are depleted, temporarily enlist
  // idle line troops. Leave the standard, convoy and rescue detail intact.
  if(calls.length){
   let ready=0;
   for(const s of help)if(s.n>=8)ready++;
   for(let i=120;i<squads.length&&ready<3;i++){
    const s=squads[i];
    if(!s.local||s.n<16||s.mobileReserve||s.aid>=0||s.sector>=6||
       s.j>=10&&s.j<=13||s.j===18||s.sector<0&&s.j%4===1)continue;
    if(s.men.some(u=>u.hp&&(u.wagon||u.wind||u.target?.hp)))continue;
    help.push(s);ready++
   }
  }
  // Commit to an approach, but release units when an incident is resolved.
  for(const s of help){
   const q=points[s.aid];
   if(q?.bad&&(!q.cart||q.p.hp)&&t<s.until){q.assigned++;continue}
   s.previous=s.aid;s.aid=-1
  }
  for(let pass=0;pass<2;pass++)for(const q of calls){
   if(q.cart&&q!==threat||q.assigned>pass||pass&&q.score<125)continue;
   let chosen=null,best=Infinity;
   for(const s of help){
    if(s.aid>=0)continue;
    const busy=s.men.some(a=>a.hp&&a.wind);
    const cost=Math.sqrt(sq(s,q.p))+(busy?45:0)+(s.previous===q.id?-35:0)+(40-s.n)*.65;
    if(cost<best){best=cost;chosen=s}
   }
   if(!chosen)break;
   chosen.aid=q.id;chosen.until=t+13;q.assigned++;
   if(t>=q.announce&&t-lastNotice>=9&&chosen.previous!==q.id){
    say('support',1,q.p);q.announce=t+32;lastNotice=t
   }
  }
 }
 function task(s){
  const q=points[s.aid];
  return q&&(!q.cart||q.p.hp)?q.foe?.hp?q.foe:q.p:null
 }
 function intercept(u){
  const c=u.wagon;
  if(!c?.hp)return null;
  const q=points[sites.length+c.id];
  return q.foe?.hp&&sq(c,q.foe)<28**2?q.foe:null
 }
 return {crew,truck,station,plan,task,intercept}
}
