import {support} from './tirzaSupport.js?v=3.50.8';
// Tirza. World coordinates in metres, east +x, south +z. The roster is the
// authoritative state at every distance. Drawing a unit never creates one.
import {chains} from './warMoves.js?v=3.50.4';
const {sin,cos,atan2,min,max,abs,hypot,floor,PI}=Math;
export const clamp=(x,l,r)=>min(r,max(l,x));
export const dist=(u,v)=>Math.hypot(u.x-v.x,u.z-v.z);
const sq=(u,v)=>(u.x-v.x)**2+(u.z-v.z)**2;
import {elevation,river,bank,positions,constrain,steer,formation,arrange,cartPoint,cartRoute} from './tirzaField.js?v=3.50.8';
export {river,elevation,positions};
const wet=o=>o.x>215&&o.x>river(o.z)&&o.x<bank(o.z);
// Exact role manifests. Captains and both chiefs occupy command slots.
const rolls=[
 {foot:1180,shield:600,pike:440,bow:360,rider:200,sapper:200,staff:20},
 {foot:680,blade:400,heavy:280,dart:180,bow:120,ambush:120,staff:20},
 {foot:320,guard:200,pike:140,bow:100,sling:80,rider:60,supply:40,elite:20}
];
const rosters=rolls.map(o=>Object.entries(o).flatMap(([name,n])=>Array(n).fill(name)));
const armoured=new Set(['heavy','shield','guard','elite']);
const range=new Set(['bow','dart','sling']);
// Keep the weapon slots of the ten opening companies and all fifteen
// reinforcement waves. Each of the latter fields only its first 20 soldiers.
const reserveStart=154, reserveSize=20, rankSize=40;
const additional=Object.entries({guard:300,foot:210,pike:180,bow:110,sling:80,rider:80,elite:40})
 .flatMap(([role,n])=>Array(n).fill(role));
const teamCounts=[75,45,49];
const events=[[2,'orders',1],[210,'raid',2],[570,'plains',1],[1125,'signal',2],[1460,'west',2],[1760,'attack',2],[2070,'join',2]];
const wave=(team,j)=>team===2?j>=34?38+(j-34)*48:240+(j-8)*136:team?127+(j-10)*66:88+(j-20)*42;
export function theatre(saved,notify=()=>{}){
 const legacy=saved&&!saved.state.field;
 // 3.50.8 had 40 soldiers in every wave. Keep the previous soldier's HP,
 // coordinates and escort assignment together when compacting those saves.
 const oldWaves=saved?.hp?.length===teamCounts.reduce((n,v)=>n+v,0)*rankSize;
 if(oldWaves&&saved.escorts){
  const base=reserveStart*rankSize;
  saved={...saved,escorts:saved.escorts.map(id=>{
   if(id==null||id<base)return id;
   const k=id%rankSize;
   return k<reserveSize?base+floor((id-base)/rankSize)*reserveSize+k:null
  })}
 }
 const state={field:1,time:0,kills:0,officers:0,rescued:0,joined:false,repelled:false,events:0,roar:0,
  h:{x:203,z:-365,yaw:PI/2,hp:420,max:420,energy:65,hold:0,pain:0,protect:0,air:0,land:0,
    mounted:false,chain:0,style:0,combo:0,last:-1,miracles:0,pose:{}},
  camel:{x:200,z:-362,yaw:PI/2,follow:false},
  sites:positions.map(([x,z,key],id)=>({x,z,id,key,ours:!id,progress:0,loss:0,hp:id?0:12000,max:12000})),
  carts:[0,1,2].map(id=>({id,x:34+id*2,z:-280+id*4.7,leg:1,yaw:2.12,travel:0,hp:4200,max:4200,hit:0})),
  bread:[],...saved?.state};
 const {h,camel,sites,carts}=state;
 if(legacy){
  let nearest=0;
  for(const p of sites)if(dist(p,h)<dist(sites[nearest],h))nearest=p.id;
  for(const p of sites)[p.x,p.z]=positions[p.id];
  h.x=sites[nearest].x-3;h.z=sites[nearest].z;h.attack=null;constrain(h);
  camel.x=h.x;camel.z=h.z+2;state.bread=[];state.events=events.filter(e=>e[0]<state.time).length;
  for(const c of carts){
   c.leg=Math.min(7,Math.floor((c.travel||0)/113));Object.assign(c,cartPoint(c));c.leg++;c.travel=0
  }
 }
 const units=[],squads=[],bosses=[],local=[],near=[],shots=[];
 let acc=0,elapsed=0,queued='',cellTimer=0,planNow=false;
 // Do not restore a held key or an unfinished charge after a save.
 h.charging=false;h.guard=0;h.hold=0;h.sprint=0;h.running=false;
 const say=(msg,level=1,u=null)=>notify(msg,level,u);
 for(let team=0;team<3;team++)for(let j=0;j<teamCounts[team];j++){
  const ally=team===2,id=squads.length;
  const start=formation.get(id),depart=start?0:wave(team,j);
  const x=ally?12+j%3*14:team?103+(j%4)*22:235;
  const z=ally?-200-j%2*16:team?-645+(j%3)*23:-573+(j%9)*33;
  const count=id>=reserveStart?reserveSize:rankSize;
  const cols=count===reserveSize?5:8;
  const s={x,z,id,team,j,depart,ally,men:[],n:count,drive:1,route:0,panic:0,yaw:team?PI/2:-PI/2,
   rot:0,sector:-1,aid:-1,until:0,mobileReserve:id>=145&&id<=148||id>=reserveStart&&j%3===1,...start,local:!!start,hidden:start?.sector===11,...(!legacy&&saved?.groups[id])};
  if(legacy&&depart<=state.time)s.local=false;
  if((!saved||legacy)&&(id===74||id===119)){
   const camp=sites[team?7:6];s.x=camp.x;s.z=camp.z+6
  }
  squads.push(s);
  for(let k=0;k<count;k++){
   const index=units.length;
   // Permutations interleave weapons without duplicating fighters.
   const rn=(j*40+k)*(team===0?397:team===1?257:163)%rosters[team].length;
   const role=ally&&j>=24?additional[((j-24)*40+k)*163%additional.length]:rosters[team][rn],boss=!ally&&rn===rosters[team].length-1;
   const captain=!ally&&!boss&&rn>=rosters[team].length-9;
   const giant=boss&&team===1;
   const hp=giant?5400:boss?3600:captain?540:ally?140:armoured.has(role)?115:72;
   const u={id:index,k,role,team,ally,s,giant,boss,captain,range:range.has(role)?role==='dart'?11:23:giant?6.8:role==='pike'?2.9:2,
    hp,max:hp,yaw:s.yaw,step:k*2.37,cool:k%9*.22,stun:0,wind:0,flash:0,dx:(k%cols-(cols-1)/2)*1.68+sin(index)*.34,dz:(floor(k/cols)-(count/cols-1)/2)*1.9+cos(index)*.37};
   u.x=u.z=u.px=u.pz=u.lag=u.kx=u.kz=u.fall=u.span=0;
   u.target=null;u.checked=u.run=u.struck=false;u.move='thrust';
   u.lag=sq(s,h)>92**2?(index%5)*.015:0;
   u.tempo=.86+.27*(.5+.5*sin(index*7.531));u.cycle=0;
   u.x=s.x+u.dx;u.z=s.z+u.dz;
   if(saved){
    const prev=oldWaves?id*rankSize+k:index;
    u.hp=saved.hp[prev]??hp;
    if(!legacy&&saved.xy?.[prev]){[u.x,u.z,u.yaw]=saved.xy[prev]}
   }
   if(boss)bosses.push(u);
   s.men.push(u);units.push(u);
  }
 }
 // Place each enemy chief with the last formation, retaining his original ID.
 for(const b of bosses){
  const last=squads[b.team?119:74],old=b.s,other=last.men[0];
  if(old!==last){
   old.men[old.men.indexOf(b)]=other;last.men[0]=b;other.s=old;b.s=last;
   if(!saved||legacy){for(const u of [other,b]){u.x=u.s.x+u.dx;u.z=u.s.z+u.dz}}
  }
 }
 if(!saved||legacy||saved.groups.length<teamCounts.reduce((n,v)=>n+v,0)){
  const taken=new Map();
  for(const [id] of formation){
   if(saved&&!legacy&&saved.groups[id])continue;
   const s=squads[id];s.men.forEach((u,k)=>arrange(u,s,k,taken))
  }
 }
 const {crew,station,truck:liveCart,plan,task,intercept}=support(state,squads,units,saved,say);
 const alive=s=>s.men.reduce((n,u)=>n+(u.hp>0),0);
 for(const s of squads)s.n=alive(s);
 function save(){
  const xy={};
  for(const s of squads)if(s.local||s.men.some(u=>u.boss))for(const u of s.men)if(u.hp)xy[u.id]=[u.x,u.z,u.yaw];
  return {state:JSON.parse(JSON.stringify(state)),groups:squads.map(({x,z,yaw,panic,route,drive,rescue,retreat,local,hidden,aid,until})=>({x,z,yaw,panic,route,drive,rescue,retreat,local,hidden,aid,until})),
   hp:units.map(u=>u.hp),escorts:crew.map(a=>a?.id??null),watch:crew.map(a=>a?.wagon?.id??null),xy}
 }
 const allies=()=>squads.slice(120).reduce((n,s)=>n+s.n,0);
 function end(won,cause){
  if(state.result)return;
  const left=allies();
  const grade=!won?'defeat':state.repelled&&state.rescued===120&&left>=480?'legend':left>=480?'great':left>=240?'won':'costly';
  state.result={won,cause,grade,left,kills:state.kills,time:state.time};
  say('end',0,state.result)
 }
 function hit(u,dmg,hero=false,push=0){
  if(!u?.hp)return;
  // A guard takes his own wound. Only a blow on the wagon damages cargo.
  if(hero&&u.boss&&!sites[u.giant?7:6].ours){
   // An isolated commander loses the protection of the escort.
   const escort=near.filter(v=>v!==u&&v.hp&&v.team===u.team&&sq(v,u)<22**2).length;
   dmg*=1/(1+min(4,escort*.085))
  }
  u.hp=max(0,u.hp-Math.ceil(dmg));u.flash=.21;
  if(hero&&(!u.boss||push>4)){
   u.stun=u.boss?.26:push>3?.96:.36;u.wind=0;
   const d=max(.1,dist(u,h)),k=min(push,u.boss?1:7)/d;
   u.kx=(u.x-h.x)*k;u.kz=(u.z-h.z)*k
  }
  if(u.hp)return;
  u.wind=0;u.run=false;u.fall=u.duration=1.72+.54*sin(u.id*11+state.time);
  u.lean=(u.id%3===1?1:-1)*(.23+.36*Math.abs(sin(u.step)));u.s.n--;
  if(u.boss){
   say(u.giant?'goliathDown':'kingDown',3,u);
   for(const col of squads)if(col.team===u.team){col.panic=18;col.retreat=col.n<14||col.j%4===1}
  }
  if(u.captain||u.boss){state.officers++;u.s.panic=9}
  if(hero){
   state.kills++;
   if(state.kills%1000===0)say('thousand',0,state.kills);
   else if([100,300,500].includes(state.kills))say('tally',1,state.kills);
   if((state.kills%25===0||u.captain)&&state.bread.length<6)state.bread.push({x:u.x,z:u.z,id:u.id,life:20})
  }
 }
 function hurt(n,u){
  if(h.protect>0||h.air>.04||h.attack?.ult)return;
  if(h.guard&&sin(h.yaw)*(u.x-h.x)+cos(h.yaw)*(u.z-h.z)>0){
   if(h.guard<.32){u.stun=1.6;h.energy=min(100,h.energy+12);h.protect=.4;say('parry',0);return}
   n*=.23
  }
  h.hp=max(0,h.hp-Math.ceil(n));h.protect=.73;h.pain=1;h.lastHurt=state.time;say('pain',0,u);
  if(!h.hp)end(false,'fallen')
 }
 function damage(o,n){
  // One wound window per wagon or standard. A whole rank arriving
  // on the same frame must not destroy the objective before the alert.
  if(!o.hp||o.hit>.065)return;
  n=min(n,16);
  // Holding the supply road brings armourers to the convoy.
  if(!o.key){
   let cover=0;
   for(const a of crew)if(a?.wagon===o&&a.hp&&sq(a,o)<5**2)cover++;
   cover=min(cover,4);
   if(cover){
    if(state.time<(o.blockUntil||0))return;
    o.blockUntil=state.time+.36+cover*.11;
    n*=1-.11*cover
   }
   if(sites[1].ours)n*=.48
  }
  if(o.key&&sites[2].ours)n*=.72;
  o.hp=max(0,o.hp-n);o.hit=.42;
  if(!o.hp){
   if(o.key)end(false,'flagLost');
   else if(!carts.some(c=>c.hp))end(false,'cartLost');
   else{
    o.running=false;planNow=true;
    say('cartDown',2,o)
   }
  }else if(!o.warn||state.time>o.warn){say(o.key?'flagHit':'cartHit',3,o);o.warn=state.time+22}
 }
 function advance(o,x,z,amount){
  const dx=x-o.x,dz=z-o.z,d=Math.sqrt(dx*dx+dz*dz);
  if(d<.01)return 0;
  const f=min(d,amount)/d;
  const turn=steer(o,dx,dz);
  if(turn==null){o.x+=dx*f;o.z+=dz*f;o.yaw=atan2(dx,dz)}
  else{o.x+=sin(turn)*d*f;o.z+=cos(turn)*d*f;o.yaw=turn}
  if(!o.s)constrain(o);
  return d*f
 }
 function goal(s){
  const {j,sector:k}=s,t=state.time,fort=sites[0],truck=liveCart(j,s)||fort;
  if(s.retreat)return {x:s.team?117:242,z:s.team?-682:s.z};
  if(s.ally){
   const aid=task(s);
   if(aid)return aid;
   if(s.mobileReserve&&s.id<149)return formation.get(s.id);
   if(j>=10&&j<=12)return s.rescue?fort:sites[2];
   if(k===7||j===13||j===18)return j===7?truck:fort;
   if(k===6||j%4===1&&k<0)return truck;
   if(k===4||j%4===2&&k<0)return sites[2];
   if(k===0)return sites[5];
   if(k===1)return sites[4];
   return sites[3]
  }
  if(j===74||j===44&&s.team)return t>2650?fort:sites[3];
  if(k===11||k===4)return sites[2];
  if(k===5&&t>210)return fort;
  if(k===6||k===5||k<0&&j%7===0)return truck;
  if(k===0&&t<105)return sites[5];
  if(k===1&&t<170)return sites[4];
  if(k>=8&&t<128)return sites[2];
  if(k<0&&j%7===1&&!sites[2].ours)return sites[2];
  if(k<0&&j%7===2&&t>850)return fort;
  if(!s.team&&s.x>175&&t<1270)return sites[4];
  if(s.team&&j%4===3&&s.z< -458)return sites[2];
  return sites[3]
 }
 let reportAt=state.time+7,lastReport=-1,releaseAt=state.time;
 function dispatch(t){
  if(t<reportAt)return;
  // Reports are generated from live head counts, with rotating priorities.
  const choices=[];
  for(const p of [...sites,...carts]){
   if(!p.key&&!p.hp)continue;
   let bad=0,good=0;
   for(const s of squads)if(s.local&&!s.hidden&&s.n&&sq(s,p)<36**2){
    if(s.ally)good+=s.n;else bad+=s.n
   }
   const key=p.key||'carts',id=p.key?p.id:8;
   const order=bad?good?'melee':'incoming':p.key&&p.id&&!p.ours?'open':null;
   if(!order||id===lastReport)continue;
   const priority=(bad?50:0)+min(60,bad*.18)+(p.hit?110:0)+(p.ours&&bad?26:0)+38*sin(t*.47+id*2.4);
   choices.push({key,id,x:p.x,z:p.z,order,priority,bad})
  }
  const p=choices.sort((a,b)=>b.priority-a.priority)[0];
  if(p){lastReport=p.id;say(p.order,p.priority>150?2:1,p)}
  reportAt=t+7+2*sin(t)
 }
 function strategic(dt){
  const t=state.time;
  for(;state.events<events.length&&t>=events[state.events][0];state.events++){
   const [,key,level]=events[state.events];say(key,level)
  }
  let east=0,west=0,active=0,regular=0,hostile=0;
  for(const s of squads)if(s.n){
   if(s.local)active+=s.n;
   if(!s.ally&&s.id!==74&&s.id!==119)regular+=s.n
  }
  let next=null;
  for(const s of squads){
   if(!s.n){s.aid=-1;if(s.local&&!s.men.some(u=>u.fall>0))s.local=false;continue}
   const chief=s.id===74||s.id===119;
   if(!s.local){
    const ready=chief?(t>=s.depart||regular<100||sq(h,s)<42**2):(s.depart<=t||!s.depart);
    if(!ready||(!chief&&active+s.n>2080)||s.depart&&t<releaseAt&&!chief){
     if(!ready&&!chief&&!s.ally&&(!next||next.depart>s.depart))next=s;
     continue
    }
    s.local=true;active+=s.n;
    if(s.depart)releaseAt=t+4;
    if(chief)say('chiefs',3,s);
    else if(s.depart)say(s.ally?'relief':'reinforce',1,s)
   }
   if(s.hidden){
    if(sq(h,s)>32**2&&t<150)continue;
    s.hidden=false;
    if(s.id===83||!squads[83].local)say('ambush',2,s)
   }
   if(!s.ally&&!s.retreat)hostile+=s.n;
   let x=0,z=0;for(const u of s.men)if(u.hp){x+=u.x;z+=u.z}
   s.x=x/s.n;s.z=z/s.n;
  }
  plan(t,planNow);planNow=false;
  for(const s of squads){
   if(!s.local||s.hidden||!s.n)continue;
   if(!s.ally&&sq(s,sites[3])<42**2){if(s.team)west+=s.n;else east+=s.n}
   s.panic=max(0,s.panic-dt);
   s.goal=goal(s);
   const responding=s.aid>=0;
   const escort=s.ally&&carts.includes(s.goal);
   let best=s.ally?(responding?12:escort?26:s===squads[126]?34:56)**2:19**2,opp=null;
   for(const r of squads)if(r.ally!==s.ally&&r.local&&!r.hidden&&r.n){
    const d=sq(s,r);
    if(d<best&&(!escort||sq(r,s.goal)<35**2)){best=d;opp=r}
   }
   const chief=s.id===74||s.id===119;
   const chase=!s.ally&&!s.retreat&&sq(s,h)<(chief?48:15)**2;
   s.target=s.retreat?s.goal:chase?h:opp||s.goal;
   const width=s.target===s.goal&&s.goal!==sites[0]&&!carts.includes(s.goal)?7+(s.id%5)*3:2;
   s.offsetX=sin(s.id*2.4)*width;s.offsetZ=cos(s.id*2.4)*width;
   s.pace=(s.panic?.4:1)*(s.ally?responding?1.36:1:sites[5].ours&&s.x>193?.52:sites[4].ours&&sq(s,sites[4])<38**2?.7:sites[3].ours&&sq(s,sites[3])<45**2?.58:1)
  }
  // A large garrison alone must not silence the next scheduled column.
  // Keep the normal deployment cap and stagger early arrivals.
  if(next&&t>=releaseAt&&(active<630||hostile<120&&t>=(state.nextColumn||0))){
   next.depart=t;state.nextColumn=t+16
  }
  dispatch(t);
  if(t>=2120&&!state.joined&&!state.repelled){
   if(east>=80&&west>=80&&!sites[3].ours){state.joined=true;say('merged',3)}
   else if(t>=2420){state.repelled=true;say('split',2)}
  }
  if(t>=1130&&!state.rescued&&sites[2].ours){
   for(const s of squads.slice(130,133)){s.rescue=true;state.rescued+=s.n}
   say('rescued',1,state.rescued)
  }
  near.length=local.length=0;
  for(const s of squads)if(s.local&&!s.hidden)for(const u of s.men)if(u.hp||u.fall>0){local.push(u);if(sq(h,u)<39**2)near.push(u)}
 }

 // Five-metre buckets with a margin for the longest archery scan.
 // Two intrusive lists per cell let a fighter skip friendly ranks outside
 // the personal-space radius, without constructing any per-frame lists.
 const stride=72,size=stride*124;
 const heads=new Int32Array(size*2),links=new Int32Array(units.length);
 const bins=Array.from({length:9},()=>[]);
 let bucket=0,pass=0,scanClock=0;
 function rebuild(){
  heads.fill(-1);
  for(let i=local.length-1;i>=0;i--){
   const u=local[i];if(!u.hp)continue;
   const k=floor(u.x*.2)+12+stride*(floor(u.z*.2)+147)+(u.ally?size:0);
   links[u.id]=heads[k];heads[k]=u.id;
  }
 }
 function choose(u){
  if(!u.hp)return;
  if(u.s.retreat){u.target=null;return}
  const x=u.x,z=u.z,D=(x-h.x)**2+(z-h.z)**2;
  if(D>92**2&&!u.wagon&&u.s.aid<0&&(floor(u.id/9)+pass)%2&&u.checked&&u.target?.hp)return;
  u.checked=true;
  let best=u.ally?u.wagon?18**2:u.s.aid>=0?14**2:16**2:u.boss?900:100,mark=null;
  if(!u.ally&&D<best){best=D;mark=h}
  const goal=u.s.goal;
  if(!u.ally&&goal?.hp&&(goal===sites[0]||carts.includes(goal))&&sq(u,goal)<min(256,best*2.3)){
   mark=goal;best=sq(u,goal)*.36
  }
  if(!mark&&u.range>9)best=u.range*u.range;
  const cx=floor(x*.2),cz=floor(z*.2),cell=cx+12+stride*(cz+147);
  const r=u.wind?1:u.range>9?Math.ceil(u.range*.2):u.ally?u.wagon?4:3:2;
  let px=0,pz=0;
  for(let j=-r;j<=r;j++){
   const dz=max(0,abs((cz+j)*5+2.5-z)-2.5),z2=dz*dz;
   if(z2>best+25)continue;
   for(let i=-r;i<=r;i++){
    const dx=max(0,abs((cx+i)*5+2.5-x)-2.5),dmin=dx*dx+z2;
    // The grid can be up to 50 ms old. Include a margin for riders.
    const personal=dmin<9;
    if(!personal&&(u.wind||dmin>best+max(5,best*.22)))continue;
    const k=cell+i+j*stride;
    for(let team=0;team<2;team++){
     const opposite=(team===1)!==u.ally;
     if(!personal&&!opposite)continue;
     for(let id=heads[k+team*size];id>=0;id=links[id]){
      if(id===u.id)continue;
      const v=units[id];if(!v.hp)continue;
      const dx=x-v.x,dz=z-v.z,d=dx*dx+dz*dz;
      if(opposite){
       let cost=d;
       if(u.wagon){
        if(sq(v,u.wagon)>(u.post<12?8:28)**2)continue;
        if(v.target===u.wagon||v.target===u)cost*=.48
       }else if(u.ally&&v.target&&!v.target.s&&v.target!==h)cost*=.68;
       if(cost<best){best=cost;mark=v}
      }
      if(personal){
       const gap=u.giant||v.giant?2.15:1.23;
       if(d<gap*gap&&d>.0001){const f=gap/Math.sqrt(d)-1;px+=dx*f;pz+=dz*f}
      }
     }
    }
   }
  }
  if(!mark&&u.wagon&&u.post>=12&&!u.wind)mark=intercept(u);
  if(!u.wind)u.target=mark;
  u.px=clamp(px,-1.4,1.4);u.pz=clamp(pz,-1.4,1.4)
 }
 function scan(dt,fresh){
  if(fresh){
   for(const a of bins)a.length=0;
   for(const u of local)if(u.hp)bins[u.id%9].push(u);
  }
  if(fresh||cellTimer<=0){rebuild();cellTimer=.05}
  // At 60 Hz one ninth of the soldiers retarget each frame. Frames
  // skipped by the browser never trigger an unbounded catch-up loop.
  scanClock+=dt*60;
  let n=min(3,floor(scanClock));
  scanClock-=floor(scanClock);
  while(n-->0){
   for(const u of bins[bucket])choose(u);
   if(++bucket===9){bucket=0;pass++}
  }
 }
 function blow(u,mark){
  let power=u.giant?312:u.boss?104:u.captain?60:u.ally?u.wagon?19:14:u.role==='sapper'&&!mark.s?35:8;
  if(u.range>9&&elevation(u.x,u.z)-elevation(mark.x,mark.z)>1.25)power=Math.ceil(power*1.4);
  if(u.range>9&&shots.length<48)shots.push({x:u.x,z:u.z,to:mark,life:.31,team:u.team});
  const deliver=v=>{
   if(v===h)hurt(u.giant?156:u.boss?52:u.captain?26:state.joined?15:11,u);
   else if(v.s)hit(v,power*(state.joined&&!u.ally&&!u.boss?1.3:1));
   else damage(v,power)
  };
  if(u.boss){
   const check=v=>sq(u,v)<(u.range+1.2)**2&&sin(u.yaw)*(v.x-u.x)+cos(u.yaw)*(v.z-u.z)>-1;
   for(const v of local)if(v.ally&&v.hp&&check(v))deliver(v);
   if(check(h))deliver(h);
   if(!mark.s&&mark!==h&&check(mark))deliver(mark);
   say('crush',0,u)
  }else if(dist(u,mark)<u.range+.75){
   if(mark!==h&&sq(u,h)<53**2)say('clash',0,u);
   deliver(mark)
  }
 }
 function soldier(u,dt){
  if(u.kx||u.kz){
   const k=1-Math.exp(-dt*11);
   u.x+=u.kx*k;u.z+=u.kz*k;u.kx*=1-k;u.kz*=1-k;
   if(abs(u.kx)+abs(u.kz)<.01)u.kx=u.kz=0;
   constrain(u)
  }
  if(!u.hp){u.fall=max(0,(u.fall||0)-dt);return}
  u.flash=max(0,u.flash-dt);u.stun=max(0,u.stun-dt);u.cool-=dt;u.run=false;
  if(u.stun)return;
  const v=u.target,s=u.s;
  if(u.wind>0){
   u.wind=max(0,u.wind-dt);
   if(!u.struck&&u.wind<=u.span*.36){
    u.struck=true;
    if(v?.hp)blow(u,v)
   }
   return
  }
  const guard=u.wagon;
  if(guard)station(u);
  const attack=v&&v.hp&&(!guard||sq(v,guard)<(u.post<12?8:29)**2);
  const aim=attack?v:guard||s.target;
  if(!aim)return;
  const x=attack?aim.x:guard?u.postX:aim.x+u.dx+s.offsetX;
  const z=attack?aim.z:guard?u.postZ:aim.z+u.dz+s.offsetZ;
  const d=Math.sqrt((x-u.x)**2+(z-u.z)**2);
  if(d>.15&&(attack&&d<=u.range||d<=.45))u.yaw=atan2(x-u.x,z-u.z);
  if(attack&&d<=u.range){
   if(u.cool<=0){
    const type=(u.id+u.cycle++)%4;
    u.move=u.boss?'sweep':u.range>9||u.role==='pike'?'thrust':['cut','thrust','crush','sweep'][type];
    u.span=u.giant?1.42:u.boss?.98:(.71+type*.09)/u.tempo;
    u.wind=u.span;u.struck=false;
    u.cool=u.boss?3.1:((u.range>9?3.8:2.05)+.32*sin(u.id+u.cycle))/u.tempo;
    if(u.boss&&sq(h,u)<225)say('danger',0,u)
   }else if(!u.boss&&u.range<9){
    const sidestep=.77*dt*sin(2*state.time+u.id),back=d<1.15?.65*dt:0;
    u.x+=cos(u.yaw)*sidestep-sin(u.yaw)*back;u.z-=sin(u.yaw)*sidestep+cos(u.yaw)*back
   }
  }else if(d>.45){
   let speed=(u.role==='rider'?5.8:guard?4.75:attack||aim===h?3.85:s.ally?3.25:2.02)*s.pace*u.tempo;
   if(wet(u))speed*=.55;
   if(s.retreat)speed=4.4;
   u.run=advance(u,x,z,speed*dt)>.001
  }
  const repel=guard?1.8:3;
  u.x+=(u.px||0)*dt*repel;u.z+=(u.pz||0)*dt*repel;
  constrain(u);
  if(u.run)u.step+=dt*9*u.tempo
 }
 const moves={
  left:[.36,3.5,.0,46],right:[.38,3.7,-.23,54],lift:[.47,4,.15,86],low:[.42,4.1,-.5,80],jab:[.34,5,.48,73],
  spin:[.56,4.6,-1,102],slam:[.72,5.4,-1,132],bat:[.62,5,-.45,126],charge:[.75,5.8,-.25,169],
  homer:[1.05,9,-1,295,40],quake:[1.3,12,-1,384,60],stones:[.94,34,-1,285,35],
  roar:[.86,18,-1,95,36],miracle:[1.46,24,-1,870,100]
 };
 function press(action){
  if(state.result)return;
  if(action==='call'){camel.follow=true;say('call',1);return}
  if(action==='ride'){
   if(!h.mounted&&dist(h,camel)>4){camel.follow=true;say('call',1);return}
   h.mounted=!h.mounted;camel.follow=false;
   if(!h.mounted){camel.x+=2*cos(h.yaw);camel.z-=2*sin(h.yaw)}
   say(h.mounted?'ride':'walk',1);return
  }
  if(action==='jump'){if(!h.air&&!h.mounted)h.air=.76;return}
  if(action==='miracle'&&(h.hp>105||h.miracles>=2)){say('limit',1);return}
  if(action==='heavyStart'){h.charging=true;return}
  if(action==='heavy'){h.charging=false;h.charged=h.hold;h.hold=0}
  if(moves[action]?.[4]>h.energy){say('empty',0);return}
  queued=action
 }
 function swing(mode,keys){
  let charge=0;
  if(mode==='tap'){
   if(state.time-h.last>1.1||h.chain>=5){h.chain=0;h.style=(h.style+1)%5}
   mode=chains[h.style][h.chain++];h.last=state.time
  }else if(mode==='heavy'){
   charge=min(1,h.charged/.67);
   mode=charge>.85?'charge':keys.KeyW&&h.chain===0?'jab':['bat','lift','low','spin','bat','slam'][h.chain];
   h.chain=0;h.style=(h.style+1)%5
  }
  const [len,r,arc,dmg,cost]=moves[mode];
  if(cost&&h.energy<cost)return;
  if(mode==='miracle'){if(h.hp>105||h.miracles>=2)return;h.miracles++}
  h.energy-=cost||0;
  h.attack={mode:mode==='stones'?'jab':mode==='roar'?'spin':mode==='miracle'?'quake':mode,name:mode,
    time:0,len,r,arc,dmg,charge,ult:!!cost,contact:mode==='quake'?.63:.52,done:false};
  say('swing',0,h.attack)
 }
 function contact(a){
  const hits=[];
  for(const u of near){
   if(!u.hp||u.ally)continue;
   const d=dist(u,h);
   if(d>a.r+(u.giant?1.7:0))continue;
   const dot=sin(h.yaw)*(u.x-h.x)+cos(h.yaw)*(u.z-h.z);
   if(a.arc>-1&&dot<d*a.arc)continue;
   hits.push(u)
  }
  if(a.name==='stones'){
   hits.sort((a,b)=>b.boss-a.boss||b.captain-a.captain||sq(a,h)-sq(b,h));
   if(hits.length){const n=min(hits.length,5);hits.length=n;while(hits.length<5)hits.push(hits[hits.length%n])}
  }
  if(a.name==='roar'){
   state.roar=14;
   for(const u of near)if(u.ally&&u.hp)u.hp=min(u.max,u.hp+60);
   say('rally',1)
  }
  // A staff can only reach exposed opponents. The outer part of the
  // swing staggers instead of deleting an entire formation.
  const cap=({jab:1,left:2,right:2,lift:2,spin:4,slam:4,charge:4,stones:5,homer:7,quake:9,roar:6,miracle:14})[a.name]||3;
  if(a.name!=='stones'){
   const score=u=>dist(u,h)-.32*(sin(h.yaw)*(u.x-h.x)+cos(h.yaw)*(u.z-h.z))-(u.giant?2:0);
   hits.sort((u,v)=>score(u)-score(v));
   hits.length=min(cap,hits.length)
  }
  for(const [i,u] of hits.entries()){
   if(a.name==='stones')shots.push({x:h.x,z:h.z,to:u,life:.31,team:2});
   if(a.name==='roar')u.s.panic=8;
   const edge=i>=Math.ceil(cap*.6)&&a.name!=='stones';
   hit(u,a.dmg*(1+a.charge*.5)*(state.roar>0?1.15:1)*(edge?.28:1),true,a.ult?2.8:a.dmg>100?1.45:.56);
  }
  if(hits.length){
   if(!a.ult)h.energy=min(100,h.energy+min(16,3+hits.length*2));
   h.combo+=hits.length;h.lastHit=state.time
  }
  say('strike',hits.length,a);
  if(bosses.every(b=>!b.hp))end(true,'victory')
 }
 function capture(dt){
  for(const p of sites){
   if(!p.id)continue;
   const close=sq(h,p)<9**2;
   if(!close&&!p.ours){p.progress=max(0,p.progress-dt*.14);continue}
   let defenders=0;
   if(close)for(const u of near)if(u.hp&&!u.ally&&sq(u,p)<11**2)defenders++;
   p.defenders=defenders;
   if(close&&!p.ours&&defenders<=4){
    p.progress+=dt/3.6;
    if(p.progress>=1){p.ours=true;p.loss=0;p.progress=1;say('capture',2,p);
     if(p.id===1)say('armour',1);if(p.id===2)say('watch',1)}
   }else if(p.ours){
    const under=!close&&squads.some(s=>s.local&&!s.hidden&&s.n>=8&&!s.ally&&sq(s,p)<21**2)&&!squads.some(s=>s.local&&s.n&&s.ally&&sq(s,p)<33**2);
    p.loss=clamp(p.loss+dt*(under?1:-1),0,90);
    if(p.loss>=90){p.ours=false;p.progress=0;say('retaken',2,p)}
   }
  }
 }
 function tick(dt,keys={},yaw=h.yaw){
  if(state.result||dt<=0)return;
  state.time+=dt;
  // The visible convoy has continuous wheel travel even though formations
  // choose long-range orders less frequently.
  for(const c of carts){
   if(!c.hp){c.running=false;continue}
   if(!c.hit&&sites[1].ours&&dist(h,c)<15)c.hp=min(c.max,c.hp+dt*19);
   c.running=state.time>48&&c.leg<cartRoute.length&&!c.hit;
   if(c.running){
    const p=cartPoint(c);
    c.travel+=advance(c,p.x,p.z,dt*.57);
    if(dist(c,p)<.15)c.leg++
   }
  }
  acc-=dt;elapsed+=dt;cellTimer-=dt;
  const fresh=acc<=0||planNow;
  if(fresh){strategic(elapsed);elapsed=0;acc=acc<=0?acc+.5:.5}
  if(state.result)return;
  scan(dt,fresh);
  state.roar=max(0,state.roar-dt);
  for(const g of carts)g.hit=max(0,g.hit-dt);
  sites[0].hit=max(0,(sites[0].hit||0)-dt);
  h.protect=max(0,h.protect-dt);h.pain=max(0,h.pain-dt*3);
  h.land=max(0,h.land-dt);if(h.air){h.air=max(0,h.air-dt);if(!h.air)h.land=.17}
  if(state.time-(h.lastHit||0)>2.2)h.combo=0;
  if(h.charging)h.hold=min(1,h.hold+dt);
  h.guard=keys.KeyL&&!h.attack?h.guard+dt||dt:0;
  let a=h.attack;
  if(!a&&!h.charging&&!h.guard&&(queued||keys.KeyJ)){swing(queued||'tap',keys);queued='';a=h.attack}
  let f=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  let dx=sin(yaw)*f-cos(yaw)*side,dz=cos(yaw)*f+sin(yaw)*side;
  const mag=hypot(dx,dz),mud=wet(h);
  h.moving=!!mag;
  if(!a||mag&&!a.ult||a.time<.11){
   const diff=(mag?atan2(dx,dz):yaw)-h.yaw;
   h.yaw+=atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*22))
  }
  const slope=elevation(h.x+dx,h.z+dz)-elevation(h.x,h.z);
  h.running=!!keys.Space&&!h.guard;
  h.sprint+=(Number(h.running)-h.sprint)*(1-Math.exp(-dt*16));
  h.speed=(h.mounted?15+3*h.sprint:7.6+3.2*h.sprint)*(h.guard?.41:a&&!h.mounted?.68:1)*(mud?.51:1)*clamp(1-.71*slope,.58,1.17)*min(mag,1);
  if(mag){h.x+=dx/mag*h.speed*dt;h.z+=dz/mag*h.speed*dt}
  if(a){
   a.time+=dt;
   if(a.name==='charge'&&a.time<.46){h.x+=sin(h.yaw)*dt*12;h.z+=cos(h.yaw)*dt*12}
   if(!a.done&&a.time>=a.contact*a.len){a.done=true;contact(a)}
   if(a.time>=a.len)h.attack=null
  }
  constrain(h);
  if(h.mounted){camel.x=h.x;camel.z=h.z;camel.yaw=h.yaw;camel.speed=h.speed}
  else camel.speed=camel.follow&&dist(camel,h)>2.65?advance(camel,h.x,h.z,dt*18)/dt:0;
  if(!h.mounted&&!camel.speed)camel.follow=false;
  constrain(camel);
  for(const u of local){
   if(state.result)break;
   // Off-camera columns keep individual timing and positions at 12 Hz.
   const distant=sq(u,h)>92**2&&u.hp;
   if(distant){
    u.lag+=dt;
    if(u.lag<.076)continue
   }
   soldier(u,distant?u.lag:dt+u.lag);u.lag=0
  }
  if(state.result)return;
  if(!bosses[0].hp&&!bosses[1].hp){end(true,'victory');return}
  for(let j=shots.length-1;j>=0;j--)if((shots[j].life-=dt)<=0)shots.splice(j,1);
  for(let j=state.bread.length-1;j>=0;j--){
   const b=state.bread[j];b.life-=dt;
   if(b.life>0&&sq(b,h)<6){h.hp=min(h.max,h.hp+78);b.life=0;say('heal',0)}
   if(b.life<=0)state.bread.splice(j,1)
  }
  if(state.time-max(h.lastHit||0,h.lastHurt||0)>6&&sites.some(p=>p.ours&&sq(p,h)<18**2))h.hp=min(h.max,h.hp+dt*4);
  capture(dt)
 }
 return {state,sites,carts,h,units,squads,bosses,local,near,shots,tick,press,save,allies}
}

