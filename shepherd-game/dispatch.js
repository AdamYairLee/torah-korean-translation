// A report may be a snapshot. Resolve it back to the live unit so that the
// destination follows a moving cart, chief or ambush party after the toast.
const locations={orders:5,raid:1,plains:4,signal:2,west:2,attack:0,join:3,merged:3,flagHit:0};
const actions={orders:'clearFord',raid:'defend',plains:'stop',signal:'save',west:'stop',attack:'defend',join:'block',merged:'stop',
 flagHit:'defend',cartHit:'defend',ambush:'stop',chiefs:'hunt',melee:'assist',incoming:'stop',open:'take',retaken:'retake'};
const distance=(h,p)=>Math.hypot(h.x-p.x,h.z-p.z);
export function ordersFor(sim){
 const {h,state,sites,carts,bosses}=sim;
 let active=null;
 function resolve(key,item){
  if(!actions[key])return;
  let point=sites[locations[key]]||item,title=point?.key;
  if(key==='chiefs'){
   point=bosses.find(b=>b.hp&&b.s===item);title=point?.giant?'goliath':'chief'
  }else if(key==='ambush')title='ambushParty';
  else if(key==='cartHit'||item?.key==='carts'){
   point=carts.includes(item)?item:carts.reduce((a,b)=>b.hp&&(!a||distance(b,item)<distance(a,item))?b:a,null);
   title='cart'
  }else if(item?.key&&sites[item.id]?.key===item.key)point=sites[item.id];
  if(!point||!title)return;
  const rank=key==='flagHit'||key==='cartHit'?4:key==='chiefs'||key==='ambush'||key==='attack'?3:
   ['open','incoming','melee'].includes(key)?1:2;
  return {key,point,title,action:actions[key],rank,hot:rank>=3,at:state.time,
   best:distance(h,point),progress:-Infinity}
 }
 function done(o){
  if(!o)return true;
  const p=o.point;
  if(o.title==='cart'||o.key==='chiefs')return !p.hp;
  if(o.key==='ambush')return !p.n||!p.local;
  return p.ours&&['orders','open','signal','retaken'].includes(o.key)
 }
 function current(){
  if(done(active))active=null;
  if(active){
   const age=state.time-active.at,d=distance(h,active.point);
   // Let a player ride all the way across the valley without a routine
   // dispatch redirecting them. Small movements by the cart do not count.
   if(d<active.best-9){active.best=d;active.progress=state.time}
   const riding=d>=9&&state.time-active.progress<11;
   if(d<9&&age>7||!riding&&age>(active.rank===4?40:65))active=null
  }
  return active
 }
 function accept(key,level,item){
  const next=resolve(key,item),old=current();
  if(!next||done(next))return null;
  if(level>=2&&next.rank===1)next.rank=2;
  if(old&&next.rank<=old.rank&&next.point!==old.point){
   const age=state.time-old.at;
   // Stay on course while travelling. A new distress call can always
   // replace a routine instruction, including while the Tab map is open.
   const enRoute=distance(h,old.point)>10&&(age<28||state.time-old.progress<11);
   if(next.rank===4?age<3:age<(old.rank>=3?26:16)||enRoute)return next
  }
  if(!old||next.point!==old.point||next.rank>=old.rank)active=next;
  return next
 }
 return {accept,current}
}
