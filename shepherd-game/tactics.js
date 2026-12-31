// Unit coordinates and targets are authoritative even beyond the camera.
// Rebuild occupied cells when orders change, not for every individual query.
const {min,max,abs,floor,sin,cos}=Math;
const range2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
export function announce(s,key,level){
 if(s.report===key&&s.reportTime>0||s.reportTime>.35&&s.severity>level)return;
 s.report=key;s.reportTime=2.65;s.severity=level;s.shock=[0,.34,.66,1.18][level];
}
export function deploy(u,site,ally,count){
 const i=u.id,small=site===4,width=small?7:site===3?13:site===0?15:23;
 if(ally){
  const line=i%5,k=floor(i/5),columns=small?2:site===3?5:11;
  u.role=line===0?'escort':line===1?'screen':line===2?'wing':'line';
  const side=k%2?1:-1;
  u.x=side*(48+floor(k/2)%columns*51);
  u.z=(line===0?190:line===1?65:line===2?0:line===3?-80:-145)+floor(k/(columns*2))*39;
  if(site===3)u.x=-abs(u.x)+75-(k%2)*25;
  if(site===0)u.x+=145;
 }else{
  const file=i%width,row=floor(i/width);
  u.role=u.boss?'command':i%9===1||i%9===2?'raid':i%9===3?'left':i%9===4?'right':i%9===5?'pursue':'line';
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
  const x=lake?-440-(q.id%4)*42:s.site===0&&sign<0?-193:lateral;
  const z=lake?sign*420:direction;
  const way=q.way??={};
  if(!q.turned){
   Object.assign(way,{x,z,route:true});
   if(range2(q,way)<108**2||q.z>z+86||s.elapsed>19)q.turned=true
  }
  way.route=!q.turned;
 };
 function plan(){
  red.build(foes);blue.build(guards);assigned.fill(0);escort.fill(0);
  const live=s.goals.filter(g=>g.hp&&!g.boarded);
  let pressure=0,flanking=0;
  for(const q of foes){
   if(!q.hp||q.down||q.mode==='strike')continue;
   q.mark=q.goal=-1;
   const role=q.role,raid=role==='raid',wing=role==='left'||role==='right';
   const goal=live[(q.code+floor(q.code/9))%live.length];
   const near=range2(q,h);
   let best=near<100**2?near:Infinity;
   blue.visit(q,raid?100:315,a=>{
    const d=range2(q,a);
    if(raid&&d>54**2||d>316**2)return;
    const cost=d+escort[a.id]*1300;
    if(cost<best){best=cost;q.mark=a.id}
   });
   if(q.mark>=0)escort[q.mark]++;
   if(wing&&!q.turned&&best>94**2){
    flank(q,135+q.id%6*33);
    if(q.way.route){q.mark=-1;flanking++;continue}
   }else if(q.way)q.way.route=false;
   if(best<52**2||!goal)continue;
   if(raid||wing&&q.turned&&q.id%2===0){
    q.goal=goal.slot;
    if(range2(q,goal)<136**2){goal.panic=.7;pressure++}
    if(best>56**2)q.mark=-1;
   }else if(role==='pursue'||q.boss||near<best){
    q.mark=-1
   }else if(q.mark<0&&near>400**2){
    // Engage a real formation instead of chasing David off the front.
    const a=guards[(q.id*13)%guards.length];
    if(a?.hp)q.mark=a.id;
    else if(near>750**2)q.goal=goal.slot
   }
  }
  for(const a of guards)if(a.hp){
   const g=live[(a.id+floor(a.id/5))%live.length],keep=a.role==='escort'||a.role==='screen';
   const station=a.post??={};
   const side=a.id%2?1:-1;
   station.x=(g?.x??h.x)+side*(keep?67:195);
   station.z=(g?.z??h.z)-(keep?65:164)+a.id%4*27;
   let best=Infinity;a.target=-1;a.intercept=false;
   const choose=q=>{
    const goal=s.goals[q.goal],d=range2(q,a);
    const danger=goal?.hp&&!goal.boarded&&range2(goal,q)<345**2;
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
 return {plan,separate}
}
