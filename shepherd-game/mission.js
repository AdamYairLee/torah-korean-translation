// Shared simulation-space anchors. The view uses these exact points, including
// dodge offsets and contact recoil. No timer damage behind the player's back.
const {sin,cos,min,max,hypot}=Math;
export const breadLife=20;
export function updateGoals(s,dt){
 const {site,stage:p,phase:u}=s;
 const goals=s.goals??=[];
 let n=0;
 function add(kind,id,x,z,yaw=0,channel='point'){
  const g=goals[n]??={slot:n,travel:0,panic:0,hit:0,side:0};
  n++;
  const hp=channel==='point'?(g.hp??s.point):s[channel][id];
  const mobile=kind==='family'||kind==='runner';
  g.hit=max(0,g.hit-dt);g.panic=max(0,g.panic-dt);
  if(mobile){
   const edge=site===3?7:25;
   g.side+=((g.panic?edge*(id%2?1:-1):0)-g.side)*min(1,dt*5);
   x+=g.side;
  }
  const d=g.x==null?0:hypot(x-g.x,z-g.z);
  g.travel+=d;
  g.speed=dt?min(160,d/dt):0;
  Object.assign(g,{kind,id,x,z,yaw,channel,hp});
 }
 if(site===0){
  if(p===0||p===2){
   for(let j=0;j<5;j++){
    const dir=p===0?-1:1;
    add('family',j,(j%2?1:-1)*(82+j*19)*(1-.45*u),dir*(-181+465*u-35*(j>>1)),p===0?Math.PI:0)
   }
  }else if(p===1)add('cart',0,184-106*u,164-395*u,Math.PI+.26);
  else add('gate',0,0,205)
 }else if(site===1||site===4){
  const small=site===4;
  for(let j=0;j<(small?1:3);j++){
   const z=small?254-481*(p+u)/3:198-235*(p+u)+(j===1?-65:0);
   add('cart',j,small?104:(j-1)*157,z,Math.PI,'carts')
  }
 }else if(site===2){
  if(p===1)for(let j=0;j<2;j++)add('runner',j,(j?1:-1)*166,-145+420*u);
  else for(let j=0;j<2;j++)add(p===3?'gate':'beacon',j,(j?1:-1)*(p===3?241:211),p===3?265:144,0,p===3?'lanes':'point')
 }else if(p===0||p===3){
  for(let j=0;j<5;j++){
   // The actual quay is centred at local (47,-195) with a
   // 54-unit deck. Do not march passengers across the water.
   const f=min(1,max(0,(u-.044*(4-j))/.73));
   const along=min(1,f/.64),across=max(0,(f-.64)/.36);
   const lane=j%2?9:-9;
   add('family',j,20+lane+along*(20-lane)+158*across,
    (104-j*56)*(1-along)+(-195+lane)*along,across?Math.PI/2:Math.PI);
   const g=goals[j];
   g.deck=across;g.boarded=f>=1;
  }
  add('pier',0,14,-195)
 }else add('gate',0,p===1?-50:-148,p===1?189:-300);
 goals.length=n
}
// Each protected unit owns its own health. Convoys and paired lanes
// retain the legacy indexed arrays across stages and save files.
function syncPoint(s){
 let low=100;
 for(const goal of s.goals)if(goal.channel==='point'&&!goal.boarded)low=min(low,goal.hp);
 s.point=low
}
export function repairGoals(s,n){
 if(s.failed)return;
 for(const g of s.goals)if(g.channel==='point'&&!g.boarded&&g.hp>0)g.hp=min(100,g.hp+n);
 syncPoint(s)
}
export function checkGoals(s){
 if(s.failed)return true;
 for(const g of s.goals){
  if(g.boarded)continue;
  if(g.channel!=='point')g.hp=min(g.hp,s[g.channel][g.id]);
  if(g.hp<=0){
   s.failed=true;s.won=false;s.lostSlot=g.slot;
   return true
  }
 }
 return false
}
export function damageGoal(s,g,amount){
 if(!g.hp||g.boarded||s.failed||s.won||amount<=0)return;
 const damage=max(1,Math.round(amount*(s.site===2?.058:s.site===1?.074:.11)));
 g.hp=max(0,g.hp-damage);
 if(g.channel==='point')syncPoint(s);
 else s[g.channel][g.id]=g.hp;
 g.hit=.42;g.panic=1.45;
 s.danger=1.65;s.alert=g.kind;s.struck=g.slot;s.condition=Math.ceil(g.hp);
 if(!g.hp)checkGoals(s)
}
export function chooseGoal(q,s){
 let best=Infinity,chosen;
 for(const g of s.goals){
  if(!g.hp||g.boarded)continue;
  const d=hypot(q.x-g.x,q.z-g.z)+(q.code%s.goals.length===g.slot?-98:0);
  if(d<best){best=d;chosen=g}
 }
 return chosen
}

// Keep the entire battlefield in place. An order changes which objects
// take hits, not which scenery is loaded or where the camera is standing.
export function procession(site){
 const actors=[],past=new Map();
 function anchors(stage,phase=0){
  const frame={site,stage,phase,point:100,carts:[100,100,100],lanes:[100,100]};
  updateGoals(frame,0);return frame.goals
 }
 if(site===1||site===4)return s=>s.goals;
 const start=[0,1,2,3].map(p=>anchors(p)),end=[0,1,2,3].map(p=>anchors(p,1));
 const ease=u=>u*u*(3-2*u);
 function put(g,x=g.x,z=g.z,yaw=g.yaw,slot=g.id){
  const key=g.kind+slot;
  let a=past.get(key);
  if(!a){a={distance:g.travel};past.set(key,a)}
  const dist=a.x==null?0:hypot(a.x-x,a.z-z);
  a.distance+=dist;
  Object.assign(a,g,{x,z,yaw,travel:a.distance,speed:dist>.001?1:g.speed,model:slot});
  actors.push(a)
 }
 return s=>{
  actors.length=0;
  const {stage:p,phase:u}=s;
  for(const g of s.goals)put(g,g.x,g.z,g.yaw,site===3&&p===2?1:g.id);
  if(site===0){
   if(p!==3)put(start[3][0]);
   if(!p)put(start[1][0]);
   if(p>1)put(end[1][0]);
   if(p===1){
    const v=ease(u);
    for(const a of end[0]){
     const b=start[2][a.id];
     put(a,a.x+(b.x-a.x)*v,a.z+(b.z-a.z)*v,Math.PI*(1-min(1,u*5)))
    }
   }
   if(p===3)for(const a of end[2])put(a,a.x,a.z+485*u);
  }else if(site===2){
   if(p!==3)for(const a of start[3])put(a);
   if(p!==0&&p!==2)for(const a of start[0])put(a);
   if(!p)for(const a of start[1])put(a);
   if(p>1)for(const a of end[1])put(a,a.x,a.z+464*(p-2+u));
  }else{
   if(p!==1)put(start[1][0]);
   if(p!==2){const a=start[2][0];put(a,a.x,a.z,a.yaw,1)}
   if(p===1||p===2){
    put(start[0][5]);
    // The second group walks down to the quay before boarding begins.
    for(const a of start[3])if(a.kind==='family')put(a,a.x,a.z+1130*(1-ease((p-1+u)*.5)))
   }
  }
  return actors
 }
}
