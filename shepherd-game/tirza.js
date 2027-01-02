// Tirza. World coordinates in metres, east +x, south +z. The roster is the
// authoritative state at every distance. Drawing a unit never creates one.
import {chains} from './warMoves.js?v=3.48.3';
const {sin,cos,atan2,min,max,abs,hypot,floor,PI}=Math;
export const clamp=(x,l,r)=>min(r,max(l,x));
export const dist=(u,v)=>Math.hypot(u.x-v.x,u.z-v.z);
const sq=(u,v)=>(u.x-v.x)**2+(u.z-v.z)**2;
export const river=z=>936+38*sin(z*.009)+24*sin(z*.014);
const ford=z=>min(abs(z+365),abs(z-32),abs(z-462));
const bell=t=>1/(1+t*t);
export function elevation(x,z){
 const bank=abs(x-river(z)),rise=clamp((bank-12)/55,0,1);
 return (1-rise)*(ford(z)<25?.25:-1.55)+rise*(2.5+max(0,790-x)*.006+
  93*bell((x+1150)/367)+32*bell((z+608+x*.09)/111)+24*bell((z-645)/139)
  +2.5*sin(.014*x)*cos(.012*z)+.27*sin(x*.06+z*.045)+.13*cos(z*.105)
  -6*bell((z-446+43*sin(.01*x))/40)*clamp((734-x)/335,0,1));
}
export const positions=[
 [-1040,15,'hq'],[-510,424,'road'],[-280,-543,'tower'],[0,0,'cross'],[605,30,'plain'],
 [926,30,'ford'],[1125,-388,'bab'],[-923,628,'pel']
];
// Exact role manifests. Captains and both chiefs occupy command slots.
const rolls=[
 {foot:1180,shield:600,pike:440,bow:360,rider:200,sapper:200,staff:20},
 {foot:680,blade:400,heavy:280,dart:180,bow:120,ambush:120,staff:20},
 {foot:320,guard:200,pike:140,bow:100,sling:80,rider:60,supply:40,elite:20}
];
const rosters=rolls.map(o=>Object.entries(o).flatMap(([name,n])=>Array(n).fill(name)));
const armoured=new Set(['heavy','shield','guard','elite']);
const range=new Set(['bow','dart','sling']);
const teamCounts=[75,45,24];
const marches=[
 [0,20,0],[20,10,216],[30,10,615],[40,10,1010],[50,8,1400],[58,8,1815],[66,8,2160],[74,1,2410],
 [0,10,0],[10,5,246],[15,6,641],[21,6,994],[27,6,1480],[33,6,1780],[39,5,2100],[44,1,2400]
];
const events=[
 [5,'orders',1],[202,'raid',2],[570,'plains',1],[965,'ambush',2],[1190,'signal',2],
 [1460,'west',2],[1760,'attack',2],[2070,'join',2],[2399,'chiefs',3]
];
export function theatre(saved,notify=()=>{}){
 const state={time:0,kills:0,officers:0,rescued:0,joined:false,repelled:false,events:0,roar:0,
  h:{x:835,z:35,yaw:PI/2,hp:420,max:420,energy:65,hold:0,pain:0,protect:0,air:0,land:0,
    mounted:false,chain:0,style:0,combo:0,last:-1,miracles:0,pose:{}},
  camel:{x:831,z:38,yaw:PI/2,follow:false},
  sites:positions.map(([x,z,key],id)=>({x,z,id,key,ours:!id,progress:0,loss:0,hp:id?0:12000,max:12000})),
  carts:[0,1,2].map(id=>({id,x:-817-id*9,z:357+id*3,yaw:1.36,travel:0,hp:4200,max:4200,hit:0})),
  bread:[],...saved?.state};
 const {h,camel,sites,carts}=state;
 const units=[],squads=[],bosses=[],local=[],near=[],shots=[];
 let acc=0,elapsed=0,queued='',cellTimer=0;
 // Do not restore a held key or an unfinished charge after a save.
 h.charging=false;h.guard=0;h.hold=0;
 const say=(msg,level=1,u=null)=>notify(msg,level,u);
 for(let team=0;team<3;team++)for(let j=0;j<teamCounts[team];j++){
  const ally=team===2,id=squads.length;
  // Send the vanguard to the fords and the rear screen to the southern road.
  const start=ally?[4,4,4,4,1,1,0,3,3,3,2,2,2,0,0,3,4,1,0,3,0,0,4,3][j]:team?7:6;
  const front=ally?j<8:team?j<10:j<20;
  let x=sites[start].x+((j%6)-2.5)*28,z=sites[start].z+((floor(j/6)%7)-3)*22;
  if(!team&&front){x=j<5?853+j*15:997+(j%5)*30;z=j<5?32+(j%3-1)*17:[-365,32,462][floor(j/5)-1]+(j%5-2)*12}
  if(team===1&&front){x=-710+floor(j/5)*43;z=452+(j%5-2)*26}
  if(ally&&j<4){x=832-j*12;z=29+(j%3-1)*18}
  const depart=ally?(j<8?0:j<10?265:j<13?1130:380+(j-13)*142):
    marches.slice(team?8:0,team?16:8).find(([i,n])=>j>=i&&j<i+n)[2];
  const s={x,z,id,team,j,depart,ally,men:[],n:40,drive:1,route:0,panic:0,yaw:team?PI/2:-PI/2,...saved?.groups[id]};
  squads.push(s);
  for(let k=0;k<40;k++){
   const index=units.length;
   // Permutations interleave weapons without duplicating fighters.
   const rn=(j*40+k)*(team===0?397:team===1?257:163)%rosters[team].length;
   const role=rosters[team][rn],boss=!ally&&rn===rosters[team].length-1;
   const captain=!ally&&!boss&&rn>=rosters[team].length-9;
   const giant=boss&&team===1;
   const hp=giant?5400:boss?3600:captain?540:ally?140:armoured.has(role)?115:72;
   const u={id:index,k,role,team,ally,s,giant,boss,captain,range:range.has(role)?role==='dart'?11:23:giant?6.8:role==='pike'?2.9:2,
    hp,max:hp,yaw:s.yaw,step:k*2.37,cool:k%9*.22,stun:0,wind:0,flash:0,dx:(k%8-3.5)*1.68+sin(index)*.34,dz:(floor(k/8)-2)*1.9+cos(index)*.37};
   u.x=s.x+u.dx;u.z=s.z+u.dz;
   if(saved){
    u.hp=saved.hp[index];
    if(saved.xy[index]){[u.x,u.z,u.yaw]=saved.xy[index]}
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
   if(!saved){for(const u of [other,b]){u.x=u.s.x+u.dx;u.z=u.s.z+u.dz}}
  }
 }
 const alive=s=>s.men.reduce((n,u)=>n+(u.hp>0),0);
 for(const s of squads)s.n=alive(s);
 function save(){
  const xy={};
  for(const s of squads)if(s.local||s.men.some(u=>u.boss))for(const u of s.men)if(u.hp)xy[u.id]=[u.x,u.z,u.yaw];
  return {state:JSON.parse(JSON.stringify(state)),groups:squads.map(({x,z,yaw,panic,route,drive,rescue,retreat})=>({x,z,yaw,panic,route,drive,rescue,retreat})),
   hp:units.map(u=>u.hp),xy}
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
  if(hero&&u.boss&&!sites[u.giant?7:6].ours){
   // An isolated commander loses the protection of the escort.
   const escort=near.filter(v=>v!==u&&v.hp&&v.team===u.team&&sq(v,u)<22**2).length;
   dmg*=1/(1+min(4,escort*.085))
  }
  u.hp=max(0,u.hp-Math.ceil(dmg));u.flash=.21;
  if(hero&&(!u.boss||push>4)){
   u.stun=u.boss?.26:push>3?.96:.36;u.wind=0;
   const d=max(.1,dist(u,h)),k=min(push,u.boss?1:7)/d;
   u.x+=(u.x-h.x)*k;u.z+=(u.z-h.z)*k
  }
  if(u.hp)return;
  u.fall=1.7;u.s.n--;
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
  if(!o.hp)return;
  // Holding the supply road brings armourers to the convoy.
  if(!o.key&&sites[1].ours)n*=.48;
  if(o.key&&sites[2].ours)n*=.72;
  o.hp=max(0,o.hp-n);o.hit=.42;
  if(!o.warn||state.time>o.warn){say(o.key?'flagHit':'cartHit',3,o);o.warn=state.time+22}
  if(!o.hp)end(false,o.key?'flagLost':'cartLost')
 }
 function advance(o,x,z,amount){
  const dx=x-o.x,dz=z-o.z,d=hypot(dx,dz);
  if(d<.01)return 0;
  const f=min(d,amount)/d;
  o.x=clamp(o.x+dx*f,-1280,1280);o.z=clamp(o.z+dz*f,-780,780);o.yaw=atan2(dx,dz);
  return d*f
 }
 function goal(s){
  const j=s.j,t=state.time,delayed=t<s.depart,fort=sites[0],truck=carts[j%3];
  if(s.ally){
   if(j>=10&&j<=12&&!s.rescue)return sites[2];
   if(delayed)return s;
   if(j===4||j===5||j===17||sites[1].ours&&[7,8,9].includes(j))return truck;
   if(j>=10&&j<=12&&s.rescue)return sites[0];
   if(j===6||j===13||j===18||j===20)return fort;
   if(fort.hit>0&&dist(s,fort)<400)return fort;
   if(j<4||j===16||j===22)return t<540?sites[5]:sites[4];
   return t>2320&&sites[3].ours?bosses[j%2].hp?bosses[j%2]:sites[3]:sites[3]
  }
  if(s.retreat)return {x:s.team?-1278:1278,z:s.team?734:-754};
  if(delayed)return s;
  if(j===teamCounts[s.team]-1&&s.team)return t>2650?fort:sites[3];
  if(s.team===0&&s.x>river(s.z)-36){
   const z=j>=5&&j<10?-365:j>=15&&j<20?462:j%5===1?-365:j%5===3?462:32;
   return {x:river(z)-46,z}
  }
  if(j===74)return t>2650?fort:sites[3];
  if(j%7===0||s.team===1&&j>=10&&j<15){
   if(t<218)return sites[1];
   return truck
  }
  if(j%7===1&&t>880&&!sites[2].ours)return sites[2];
  if(j%7===2&&t>1270||t>2350&&j%4===2)return fort;
  if(!s.team&&t<1270&&s.x>20)return sites[4];
  if(s.team&&t<700)return sites[1];
  if(j%4===3&&s.route===0&&dist(s,sites[2])>30&&s.z<120)return sites[2];
  if(j%4===3)s.route=1;
  return sites[3]
 }
 function resetSlots(s){
  for(const u of s.men){
   u.x=s.x+u.dx;u.z=s.z+u.dz;u.yaw=s.yaw;u.run=s.run;u.wind=0;u.target=null;u.checked=false;u.stun=0;u.fall=0
  }
 }
 function strategic(dt){
  const t=state.time;
  for(;state.events<events.length&&t>=events[state.events][0];state.events++){
   const [,key,level]=events[state.events];say(key,level)
  }
  let east=0,west=0;
  for(const s of squads){
   if(!s.n){if(s.local&&!s.men.some(u=>u.fall>0))s.local=false;continue}
   const D=sq(s,h);s.lastX=s.x;s.lastZ=s.z;s.marched=t;
   if(!s.local&&D<88**2){s.local=true;if(!saved||t>saved.state.time+1)resetSlots(s)}
   if(s.local&&D>13924){s.local=false;resetSlots(s)}
   if(s.local){
    let x=0,z=0;for(const u of s.men)if(u.hp){x+=u.x;z+=u.z}
    s.x=x/s.n;s.z=z/s.n;
   }
   if(!s.ally&&sq(s,sites[3])<116**2){if(s.team)west+=s.n;else east+=s.n}
   s.panic=max(0,s.panic-dt);
   s.goal=goal(s);
   let best=s.ally?76**2:45**2,opp=null;
   for(const r of squads)if(r.ally!==s.ally&&r.n){
    const d=sq(s,r);
    if(d<best){best=d;opp=r}
   }
   s.opp=opp;
   const leader=s.men.find(u=>u.boss&&u.hp);
   if(s.retreat)opp=s.opp=null;
   const chase=!s.ally&&!s.retreat&&D<(leader?68:34)**2;
   const target=chase?h:opp||s.goal;
   s.target=target;
   s.run=false;
   if(s.local)continue;
   if(opp&&best<19**2){
    // A distant engagement spends the same roster as the near fight.
    // No off-screen execution of chiefs, no double damage at the LOD seam.
    if(!opp.local){
     const n=s.men[(floor(t*2)+s.id)%40],victim=opp.men[(floor(t*2)*7+s.id)%40];
     if(n.hp&&victim.hp&&!victim.boss)hit(victim,s.ally?5:1)
    }
   }else if(target!==s){
    const rush=s.opp||s.ally&&s.goal===sites[0];
    let speed=rush?2.85:s.ally?1.72:s.team?1.14:1.47;
    if(s.panic)speed*=.34;
    if(!s.ally&&sites[3].ours&&sq(s,sites[3])<180**2)speed*=.52;
    if(!s.ally&&sites[5].ours&&abs(s.x-river(s.z))<80)speed*=.46;
    if(!s.ally&&sites[4].ours&&sq(s,sites[4])<125**2)speed*=.7;
    const band=target===sites[3]||target===sites[4]?21+(s.id%5)*18:
     target===s.goal&&target!==sites[0]&&!carts.includes(target)?16:3;
    const dx=sin(s.id*2.4)*band,dz=cos(s.id*2.4)*band;
    s.run=advance(s,target.x+dx,target.z+dz,dt*speed)>.01
   }
   if(!s.ally&&!s.retreat&&t>=s.depart&&!opp&&(s.goal===sites[0]||carts.includes(s.goal))&&dist(s,s.goal)<12)
    damage(s.goal,dt*min(5,s.n*.22));
   resetSlots(s)
  }
  if(t>=2120&&!state.joined&&!state.repelled){
   if(east>=80&&west>=80&&!sites[3].ours){state.joined=true;say('merged',3)}
   else if(t>=2420){state.repelled=true;say('split',2)}
  }
  if(t>=1130&&!state.rescued&&sites[2].ours){
   for(const s of squads.slice(130,133)){s.rescue=true;state.rescued+=s.n}
   say('rescued',1,state.rescued)
  }
  near.length=local.length=0;
  for(const s of squads)if(s.local)for(const u of s.men)if(u.hp||u.fall>0){local.push(u);if(sq(h,u)<39**2)near.push(u)}
 }

 let bucket=0;
 const grid=new Map(),stride=4096;
 const cell=(x,z)=>floor(x/5)+stride*floor(z/5);
 function regroup(){
  if(grid.size>1600)grid.clear();
  else for(const a of grid.values())a.length=0;
  for(const u of local)if(u.hp){
   const k=cell(u.x,u.z);
   if(!grid.has(k))grid.set(k,[]);
   grid.get(k).push(u)
  }
  for(const u of local){
   if(!u.hp||u.id%3!==bucket&&u.checked)continue;
   u.checked=true;
   if(u.s.retreat){u.target=null;continue}
   const D=sq(u,h);
   let best=u.ally?144:u.boss?900:100,mark=null;
   if(!u.ally&&D<best){best=D;mark=h}
   const g=u.s.goal;
   if(!u.ally&&(g===sites[0]||carts.includes(g))&&sq(u,g)<min(256,best*2.3)){mark=g;best=sq(u,g)*.36}
   const k=cell(u.x,u.z),r=u.range>9?5:2;
   if(u.range>9)best=mark?best:u.range*u.range;
   let px=0,pz=0;
   for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    const arr=grid.get(k+i+j*stride);if(!arr)continue;
    for(const v of arr){
     if(v===u)continue;
     const d=sq(u,v);
     if(v.ally!==u.ally&&d<best){best=d;mark=v}
     const gap=u.giant||v.giant?2.15:1.04;
     if(d<gap*gap&&d>.0001){const f=(gap/Math.sqrt(d)-1);px+=(u.x-v.x)*f;pz+=(u.z-v.z)*f}
    }
   }
   if(!u.wind)u.target=mark;
   u.px=clamp(px,-1.4,1.4);u.pz=clamp(pz,-1.4,1.4)
  }
 }
 function blow(u,mark){
  let power=u.giant?312:u.boss?104:u.captain?60:u.ally?14:u.role==='sapper'&&!mark.s?35:8;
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
  }else if(dist(u,mark)<u.range+1.05){
   if(mark!==h&&sq(u,h)<53**2)say('clash',0,u);
   deliver(mark)
  }
 }
 function soldier(u,dt){
  if(!u.hp){u.fall=max(0,(u.fall||0)-dt);return}
  u.flash=max(0,u.flash-dt);u.stun=max(0,u.stun-dt);u.cool-=dt;u.run=false;
  if(u.stun)return;
  const v=u.target,s=u.s;
  if(u.wind>0){
   u.wind=max(0,u.wind-dt);
   if(!u.wind&&v?.hp)blow(u,v);
   return
  }
  const attack=v&&v.hp;
  const aim=attack?v:s.target;
  if(!aim)return;
  const spread=!attack&&(aim===sites[3]||aim===sites[4])?21+(s.id%5)*18:0;
  const x=aim.x+(attack?0:u.dx)+sin(s.id*2.4)*spread,z=aim.z+(attack?0:u.dz)+cos(s.id*2.4)*spread,d=hypot(x-u.x,z-u.z);
  if(d>.15)u.yaw=atan2(x-u.x,z-u.z);
  if(attack&&d<=u.range){
   if(u.cool<=0){
    u.wind=u.giant?1.42:u.boss?.98:.48;u.cool=u.boss?3.1:u.range>9?3.8:2.6+u.k%3*.29;
    if(u.boss&&sq(h,u)<225)say('danger',0,u)
   }
  }else if(d>.35){
   let speed=(u.role==='rider'?5.8:attack||aim===h?3.9:aim===s?1.45:2.5)*(s.panic?.32:1);
   if(abs(u.x-river(u.z))<19&&ford(u.z)>25)speed*=.41;
   if(u.s.retreat)speed=4.4;
   u.run=advance(u,x,z,speed*dt)>.001
  }
  u.x+=(u.px||0)*dt*3;u.z+=(u.pz||0)*dt*3;
  if(u.run)u.step+=dt*9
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
  for(const u of hits){
   if(a.name==='stones')shots.push({x:h.x,z:h.z,to:u,life:.31,team:2});
   if(a.name==='roar')u.s.panic=8;
   hit(u,a.dmg*(1+a.charge*.5)*(state.roar>0?1.15:1),true,a.ult?5:a.dmg>100?2.4:.71);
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
    const under=!close&&squads.some(s=>s.n>=8&&!s.ally&&sq(s,p)<21**2)&&!squads.some(s=>s.n&&s.ally&&sq(s,p)<33**2);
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
   if(!c.hit&&sites[1].ours&&dist(h,c)<15)c.hp=min(c.max,c.hp+dt*19);
   if(state.time>252&&c.travel<790&&!c.hit){
    const x=c.x+4,z=389+38*sin(x*.008)+c.id*4;
    c.travel+=advance(c,x,z,dt*.69)
   }
  }
  acc-=dt;elapsed+=dt;cellTimer-=dt;
  if(acc<=0){strategic(elapsed);elapsed=0;acc+=.5}
  if(state.result)return;
  if(cellTimer<=0){regroup();bucket=(bucket+1)%3;cellTimer=.055}
  state.roar=max(0,state.roar-dt);
  for(const g of [...carts,sites[0]])g.hit=max(0,(g.hit||0)-dt);
  h.protect=max(0,h.protect-dt);h.pain=max(0,h.pain-dt*3);
  h.land=max(0,h.land-dt);if(h.air){h.air=max(0,h.air-dt);if(!h.air)h.land=.17}
  if(state.time-(h.lastHit||0)>2.2)h.combo=0;
  if(h.charging)h.hold=min(1,h.hold+dt);
  h.guard=keys.KeyL&&!h.attack?h.guard+dt||dt:0;
  let a=h.attack;
  if(!a&&!h.charging&&!h.guard&&(queued||keys.KeyJ)){swing(queued||'tap',keys);queued='';a=h.attack}
  let f=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  let dx=sin(yaw)*f-cos(yaw)*side,dz=cos(yaw)*f+sin(yaw)*side;
  const mag=hypot(dx,dz),mud=abs(h.x-river(h.z))<18&&ford(h.z)>25;
  h.moving=!!mag;
  if(!a||a.time<.11)h.yaw=mag?atan2(dx,dz):yaw;
  const slope=elevation(h.x+dx,h.z+dz)-elevation(h.x,h.z);
  h.speed=(h.mounted?15:7.6)*(h.guard?.41:a&&!h.mounted?.68:1)*(mud?.51:1)*clamp(1-.71*slope,.58,1.17)*min(mag,1);
  if(mag){h.x+=dx/mag*h.speed*dt;h.z+=dz/mag*h.speed*dt}
  if(a){
   a.time+=dt;
   if(a.name==='charge'&&a.time<.46){h.x+=sin(h.yaw)*dt*12;h.z+=cos(h.yaw)*dt*12}
   if(!a.done&&a.time>=a.contact*a.len){a.done=true;contact(a)}
   if(a.time>=a.len)h.attack=null
  }
  h.x=clamp(h.x,-1278,1278);h.z=clamp(h.z,-778,778);
  if(h.mounted){camel.x=h.x;camel.z=h.z;camel.yaw=h.yaw;camel.speed=h.speed}
  else camel.speed=camel.follow&&dist(camel,h)>2.65?advance(camel,h.x,h.z,dt*18)/dt:0;
  if(!h.mounted&&!camel.speed)camel.follow=false;
  for(const u of local)if(!state.result)soldier(u,dt);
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

