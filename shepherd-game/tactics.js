// Unit coordinates and targets are authoritative even beyond the camera.
// Rebuild occupied cells when orders change, not for every individual query.
const {min,max,abs,floor,sin,cos}=Math;
const range2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
export function announce(s,key,level){
 if(s.report===key&&s.reportTime>0||s.reportTime>.35&&s.severity>level)return;
 s.report=key;s.reportTime=2.65;s.severity=level;s.shock=[0,.34,.66,1.18][level];
}
// Contiguous files in three successive ranks share orders. Keep the
// assignment independent of coordinates so old saves can join mid-battle.
export function assignSquad(u,site){
 const width=site===4?7:site===3?13:site===0?15:23;
 const file=u.id%width,row=floor(u.id/width),edge=min(file,width-1-file);
 const side=file<width/2?0:1,wing=Math.ceil(width*.085);
 u.role=u.boss?'command':edge<wing?(side?'right':'left'):
  edge<wing*2&&!(width===7&&side)?'raid':file===(width-1)/2?'pursue':'line';
 u.detachment=floor(row/3)*2+side;
 u.squad=u.role+'-'+u.detachment;
}
export function deploy(u,site,ally,count){
 const i=u.id,small=site===4,width=small?7:site===3?13:site===0?15:23;
 if(ally){
  const line=i%5,k=floor(i/5),columns=small?2:site===3?5:11;
  u.role=line===0?'escort':line===1?'screen':line===2?'wing':'line';
  u.detachment=floor(k/2);
  u.squad=u.role+'-'+u.detachment;
  const side=k%2?1:-1;
  u.x=side*(48+floor(k/2)%columns*51);
  u.z=(line===0?190:line===1?65:line===2?0:line===3?-80:-145)+floor(k/(columns*2))*39;
  // Leave the convoy route and the drivers' arms clear on approach.
  if(site===1)u.z=[-4,-62,-116,-175,-228][line];
  if(site===3)u.x=-abs(u.x)+75-(k%2)*25;
  if(site===0)u.x+=145;
 }else{
  const file=i%width,row=floor(i/width);
  assignSquad(u,site);
  u.x=(file-(width-1)*.5)*51+sin(i*6.51)*7+(site===0?178:0);
  u.z=-(small?326:436)-row*53+cos(i*9.21)*12;
  if(site===3){u.x-=365+row*42;u.z+=122}
  if(u.boss){u.z-=80;u.x=site===3?-abs(u.z):0}
  u.yaw=Math.atan2(-u.x,110-u.z);
 }
}
function cells(){
 const grid=new Map(),pool=[],unit=165;
 function build(actors){
  grid.clear();let n=0;
  for(const u of actors)if(u.hp>0&&!u.gone){
   const key=floor(u.x/unit)+4096*floor(u.z/unit);
   let list=grid.get(key);
   if(!list){list=pool[n++]??=[];list.length=0;grid.set(key,list)}
   list.push(u)
  }
 }
 function visit(p,r,fn){
  const x=floor((p.x+r)/unit),z=floor((p.z+r)/unit);
  for(let i=floor((p.x-r)/unit);i<=x;i++)for(let j=floor((p.z-r)/unit);j<=z;j++){
   const list=grid.get(i+j*4096);if(list)for(const u of list)if(u.hp&&!u.down)fn(u)
  }
 }
 return {build,visit}
}
export function orders(s,{foes,h},guards){
 const red=cells(),blue=cells(),assigned=new Uint8Array(foes.length);
 const escort=new Uint16Array(guards.length),lake=s.site===3,small=s.site===4;
 let lastAlert=-1;
 const flank=(q,direction)=>{
  const sign=q.role==='left'?-1:1;
  const edge=small?273:560;
  const lateral=sign*(edge+q.id%5*36);
  const x=lake?(sign<0?-598-q.id%4*38:-156-q.id%4*20):s.site===0&&sign<0?-193:lateral+ (s.site===0?95:0);
  const z=lake?(sign<0?330:-148):direction;
  const way=q.way??={};
  if(!q.turned){
   Object.assign(way,{x,z,route:true});
   if(range2(q,way)<108**2||q.z>z+86||s.elapsed>22)q.turned=true
  }
  way.route=!q.turned;
 };
 // Two members of the existing escort detail stay at the wheels. They
 // share the wagon's defence bar. The other guards can still give chase.
 const parked={kind:'cart',slot:0,x:184,z:164,yaw:Math.PI+.26,hp:100};
 const carts=[],crew=[];
 function post(a,g){
  const p=a.post??={},side=a.side,dx=sin(g.yaw),dz=cos(g.yaw);
  p.x=g.x+side*dz*64+dx*18;
  p.z=g.z-side*dx*64+dz*18;
  return p
 }
 function detail(initial=false){
  carts.length=crew.length=0;
  if(s.site===0&&!s.stage)carts.push(parked);
  else for(const g of s.goals)if(g.kind==='cart')carts.push(g);
  for(const a of guards)a.wagon=-1;
  for(const side of [-1,1])for(const g of carts){
   // Stable IDs across saves and stage transitions. If loading an older
   // campaign, send surviving guards on foot, never respawn a casualty.
   const i=(g.slot*2+(side===1?1:0))*5;
   let a=guards[i];
   if(!a?.hp||a.wagon>=0){
    let best=Infinity;a=null;
    for(const u of guards)if(u.hp&&u.wagon<0){
     const score=range2(u,g)+(u.role==='escort'?0:180**2);
     if(score<best){best=score;a=u}
    }
   }
   if(!a)continue;
   a.wagon=g.slot;a.side=side;crew.push(a);
   const p=post(a,g);
   if(initial){a.x=p.x;a.z=p.z;a.yaw=g.yaw}
  }
 }
 function wagon(a){
  const g=carts[a.wagon];
  return g&&g.hp&&range2(a,g)<145**2?g:null
 }
 function cover(g){
  let count=0;
  for(const a of crew)if(a.hp&&wagon(a)===g)count++;
  return count
 }
 function plan(){
  red.build(foes);blue.build(guards);assigned.fill(0);escort.fill(0);
  const live=s.goals.filter(g=>g.hp&&!g.boarded);
  const front=guards.filter(a=>a.hp&&a.role==='line');
  const standing=front.length?front:guards.filter(a=>a.hp);
  let pressure=0,flanking=0;
  const counts=s.troops??={};
  counts.line=counts.raid=counts.flank=counts.pursue=counts.escort=0;
  for(const g of live)g.incoming=0;
  for(const q of foes){
   if(!q.hp||q.down)continue;
   const role=q.role,raid=role==='raid',wing=role==='left'||role==='right';
   if(wing)counts.flank++;else if(raid)counts.raid++;else if(role==='line')counts.line++;else counts.pursue++;
   if(q.mode==='strike')continue;
   q.mark=q.goal=-1;
   if(q.way)q.way.route=false;
   if(q.boss){
    // Take the closest living opponent, regardless of rank or team role.
    let closest=range2(q,h);
    for(const a of guards)if(a.hp){
     const d=range2(q,a);
     if(d<closest){closest=d;q.mark=a.id}
    }
    if(q.mark>=0)escort[q.mark]++;
    continue
   }
   const group=q.detachment;
   let goal=live[(group+(wing?1:0))%live.length];
   // Exploit an opening right beside a different wagon instead of
   // walking through it to reach a squad target across the column.
   if((raid||wing&&q.turned)&&goal&&range2(q,goal)>115**2){
    for(const v of live)if(range2(q,v)<(v.kind==='cart'?108:74)**2){goal=v;break}
   }
   const near=range2(q,h);
   let best=near<100**2?near:Infinity;
   // A screen can intercept a column, but a distant hero cannot draw
   // every column off its route. Main ranks engage the enemy shield line.
   const assault=goal&&(raid||wing&&q.turned&&floor(group/2)%2===0);
   const radius=assault?54:wing&&!q.turned?94:315;
   blue.visit(q,radius,a=>{
    const d=range2(q,a);
    if(d>radius*radius)return;
    const cost=d+escort[a.id]*1300;
    if(cost<best){best=cost;q.mark=a.id}
   });
   if(wing&&!q.turned&&best>94**2){
    flank(q,135+q.id%6*33);
    if(q.way.route){q.mark=-1;flanking++;continue}
   }
   if(assault&&best>52**2){
    q.goal=goal.slot;q.mark=-1;
   }else if(role==='pursue'){
    if(best>52**2)q.mark=-1
   }else if(q.mark<0&&near>100**2){
    if(standing.length)q.mark=standing[(group*7+(wing?3:0))%standing.length].id;
    else if(goal&&near>400**2)q.goal=goal.slot
   }
   if(q.mark>=0)escort[q.mark]++;
  }
  for(const q of foes){
   const g=s.goals[q.goal];
   if(!q.hp||q.down||!g?.hp||g.boarded||q.mark>=0)continue;
   g.incoming++;
   if(range2(q,g)<136**2){g.panic=.7;pressure++}
  }
  for(const a of guards)if(a.hp){
   const cart=carts[a.wagon];
   if(cart){
    const p=post(a,cart);
    counts.escort++;a.intercept=true;a.target=-1;
    // Only step out for an attacker on this side of this wagon. The
    // tether takes priority over pursuit and morale-based retreats.
    if(range2(a,p)<48**2){
     let best=Infinity;
     red.visit(p,112,q=>{
      const d=range2(q,p);
      if(d>101**2||range2(q,cart)>137**2)return;
      const cost=range2(q,a)+assigned[q.id]*2000-(cart!==parked&&q.goal===cart.slot?7500:0);
      if(cost<best){best=cost;a.target=q.id}
     });
     if(a.target>=0)assigned[a.target]++
    }
    continue
   }
   const g=live[((a.detachment??floor(a.id/10))+(a.role==='screen'?1:0))%live.length],keep=a.role==='escort'||a.role==='screen';
   if(keep)counts.escort++;
   const station=a.post??={};
   const side=a.id%2?1:-1;
   station.x=(g?.x??h.x)+side*(keep?67:195);
   station.z=(g?.z??h.z)-(keep?65:164)+a.id%4*27;
   let best=Infinity;a.target=-1;a.intercept=false;
   const choose=q=>{
    const goal=s.goals[q.goal],d=range2(q,a);
    const danger=goal?.hp&&!goal.boarded&&range2(goal,q)<345**2;
    if(keep&&g&&!danger&&range2(q,g)>225**2)return;
    const urgency=danger?(goal.hit?160000:100000):0;
    const cost=d+assigned[q.id]*12200-urgency-(a.role==='wing'&&q.turned?35000:0);
    if(cost<best){best=cost;a.target=q.id;a.intercept=!!danger}
   };
   red.visit(a,keep?220:380,choose);
   if(g&&keep)red.visit(g,270,choose);
   if(a.target<0&&!keep){
    for(let j=a.id%5;j<foes.length;j+=5){
     const q=foes[j];if(q.hp&&!q.down)choose(q)
    }
   }
   if(a.target>=0)assigned[a.target]++
  }
  // A new warning may interrupt a lower priority report. Never re-trigger
  // shake every frame while a sword remains in contact with the target.
  const current=s.elapsed;
  const alarm=(key,n)=>{announce(s,key,n);lastAlert=current};
  if(current<.3&&lastAlert<0)alarm('advance',1);
  else if(s.danger>0&&(s.report!=='breach'||current-lastAlert>5)&&s.condition<=35)alarm('breach',3);
  else if(current-lastAlert>3.15){
   if(pressure)alarm('guard',s.danger>0?3:2);
   else if(flanking)alarm('flank',2);
   else if(live.length&&foes.some(q=>q.hp&&q.goal>=0))alarm('raid',2);
   else if(foes.some(q=>q.hp&&q.role==='pursue'))alarm('pursuit',1);
  }
 }
 function separate(a,dt){
  const repel=u=>{
   if(u===a)return;
   const x=a.x-u.x,z=a.z-u.z,r=x*x+z*z;
   if(r>0&&r<38*38){const d=Math.sqrt(r),force=min(1,dt*6)*(38-d)/d;a.x+=x*force;a.z+=z*force}
  };
  red.visit(a,84,repel);blue.visit(a,84,repel);repel(h)
 }
 return {plan,separate,detail,wagon,cover}
}
