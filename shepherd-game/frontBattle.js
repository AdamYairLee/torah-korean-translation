import {fronts,roll} from './fronts.js?v=3.48.3';
import {combat} from './warMoves.js?v=3.50.4';
const {min,max,hypot,sin,cos,PI,atan2}=Math;
import {orders,deploy,announce,assignSquad} from './tactics.js?v=3.50.4';
import {updateGoals,damageGoal,breadLife,checkGoals,repairGoals} from './mission.js?v=3.48.3';
const LIMIT=6;
function gap(a,b){return hypot(a.x-b.x,a.z-b.z)}
const unit=(index)=>({id:index,hp:0,max:140,x:0,z:0,y:0,yaw:0,timer:0,step:0,bar:0,gone:true});
export function campaignBattle(entry,phone,fx,sound,shout,allowRetry=true){
 const site=entry.site,config=fronts[site],{waves,team}=config,last=waves.length-1;
 const cap=waves.reduce((n,q)=>n+q,0),guardCount=config.allies;
 const reached=waves.map((_,i)=>waves.slice(0,i+1).reduce((n,q)=>n+q,0));
 const s={site,openField:true,elapsed:0,since:0,seed:entry.seed,stage:0,serial:0,phase:0,credit:0,direct:0,friendly:0,retreat:0,
  reserve:config.allies,guards:Array.from({length:guardCount},(_,i)=>unit(i)),morale:60,
  point:100,lanes:[100,100],carts:[100,100,100],bread:[],drop:0,won:false,failed:false,
  defense:false,heal:0,next:0,think:0,standard:0,choice:0,wait:0,notice:0,mode:'active',slow:false};
 const random=()=>roll(s);
 
 const stageAlly=()=>s.guards.reduce((n,a)=>n+(a.hp>0),0);
 const morale=n=>s.morale=Math.min(100,max(0,s.morale+n));
 function constrain(a){
  if(a===h){
   const can=api.walkable;
   if(can&&(a.x!==oldX||a.z!==oldZ)&&!can(a.x,a.z,a.y)){
    if(can(a.x,oldZ,a.y))a.z=oldZ;
    else if(can(oldX,a.z,a.y))a.x=oldX;
    else{a.x=oldX;a.z=oldZ}
   }
   if(!(site===1||site===4||site===0&&s.stage===1))return
  }
  // Keep approaching soldiers outside the wheel hubs and out of the
  // shafts, with room to attack from either side. No displacement on death.
  if(a.hp&&!a.down&&(site===1||site===4||site===0&&s.stage===1)){
   for(const g of s.goals||[]){
    if(g.kind!=='cart'||!g.hp)continue;
    const x=a.x-g.x,z=a.z-g.z;
    if(Math.abs(x)>110||Math.abs(z)>110)continue;
    const dx=sin(g.yaw),dz=cos(g.yaw);
    const u=x*dz-z*dx,v=x*dx+z*dz;
    const side=v>39?37:46;
    if(Math.abs(u)>=side||v<=-46||v>=98)continue;
    const w=side-Math.abs(u),back=v+46,front=98-v;
    if(w<=Math.min(back,front)){
     const shove=u>=0?w:-w;a.x+=dz*shove;a.z-=dx*shove;
    }else{
     const shove=back<front?-back:front;a.x+=dx*shove;a.z+=dz*shove;
     // Opponents approaching from ahead must go around the puller
     // and shafts to reach the wagon. Never push David sideways.
     if(a!==h&&a.mode==='hunt'&&front<back){
      const slide=(u>0||u===0&&a.id%2?1:-1)*travelDt*119;
      a.x+=dz*slide;a.z-=dx*slide
     }
    }
   }
  }
  if(a===h)return;
  // The lakeshore curves west above the evacuation quay.
  if(site===3){
   if(a.z< -350)a.x=min(a.x,82+(a.z+350)*.83);
   else if(Math.abs(a.z+195)>23)a.x=min(a.x,64);
   // Respect the three fish stalls beside the quay. Resolve the short
   // penetration axis and slide along the awning to an open end.
   if(a.hp&&!a.down&&Math.abs(a.x+68)<39&&a.z>-370&&a.z<91){
    const centre=a.z< -192?-306:a.z< -25?-79:28;
    const dx=a.x+68,dz=a.z-centre;
    const half=centre===-306?59:52;
    if(Math.abs(dz)<half){
     if(39-Math.abs(dx)<half-Math.abs(dz)){
      a.x=-68+(dx<0?-39:39);
      if(a.run||a.mode==='hunt')a.z+=(dz<0?-1:1)*travelDt*63
     }else a.z=centre+(dz<0?-half:half)
    }
   }
  }
  if(site===0&&a.z<680&&a.z> -810)a.x=max(-235,a.x)
 }
 function fallen(q,hero){
  if(q.paid)return;q.paid=true;s[hero?'direct':'friendly']++;
  if(q.flag){morale(8);s.standard=1;s.next=max(s.next,1.7)}
  if(q.boss)s.bossDead=true;
  if(random()<(h.hp<=130?.24:h.hp<=260?.12:.06)){
   const b={id:++s.drop,x:q.x,z:q.z,life:breadLife};constrain(b);
   if(s.bread.length>=LIMIT)s.bread.shift();s.bread.push(b);
  }
 }
 function harm(a,n){
  // Resolve a volley against the wagon and its two shield bearers
  // once. A second cart keeps its own clock even on the same frame.
  const cart=a.kind==='cart'?a:tactics.wagon(a);
  if(cart){
   // The same physical wagon waits beside the Jerusalem evacuation
   // route before departure. Its health only activates with its order.
   if(!cart.channel){a.ready=1;return}
   if(s.elapsed<(cart.blockUntil||0))return;
   const count=tactics.cover(cart);
   cart.blockUntil=s.elapsed+.45+.42*count;
   damageGoal(s,cart,n/(1+count));morale(-.38);
   if(a!==cart){a.ready=1;a.style=1}
   return
  }
  if(a.channel){damageGoal(s,a,n);morale(-.38);return}
  if(a.hp<=0)return;
  a.hp=max(0,a.hp-n);a.bar=1.4;
  if(!a.hp){
   a.timer=2.6;a.down=true;morale(-2);
   if(a.wagon>=0){tactics.detail();s.think=0}
  }
 }
 let oldX=0,oldZ=0,travelDt=0;
 const api={},engagements=new Map();
 function aim(q,hero){
  const a=s.guards[q.mark];
  if(q.way?.route&&q.mode!=='strike')return q.way;
  if(a?.hp)return a;
  const g=s.goals[q.goal];
  return g?.hp&&!g.boarded?g:hero
 }
 const engaged=target=>engagements.get(target)||0;
 const commit=target=>engagements.set(target,engaged(target)+1);
 function sweep(q){
  // Fixed forward arc at impact. Jumping and stepping behind the weapon
  // both work, and the same guard can take damage only once per swing.
  const dx=sin(q.yaw),dz=cos(q.yaw);
  function contact(a){
   const x=a.x-q.x,z=a.z-q.z,d=hypot(x,z);
   if(d>111)return 0;
   const dot=(x*dx+z*dz)/(d||1);
   return dot<.21?0:dot>.72&&d<91?2:1
  }
  for(const a of guards)if(a.hp){
   const hit=contact(a);
   if(hit){
    harm(a,hit===2?104:72);
    const push=tactics.wagon(a)?5:16;
    a.x+=dx*push;a.z+=dz*push;constrain(a)
   }
  }
  return contact(h)
 }
 const hooks={sweep,random,fallen,harm,aim,constrain,engaged,commit,cry:q=>{
  if(gap(q,h)<460){
   shout(false,q);
   if(q.boss&&gap(q,h)<210)announce(s,'sweep',2)
  }
 }};
 const game=combat(cap,fx,sound,hooks),{h,foes}=game;
 const restoreColors=()=>{for(const q of foes)q.color.set([0xbd513c,0x444daa,0x16777d,0xbd513c,0x444daa][site])};
 restoreColors();
 const guards=s.guards;
 const actorList=[...game.actors,...guards];
 const tactics=orders(s,game,guards);
 let checkpoint;

 function send(a){
  if(!s.reserve)return;
  const id=config.allies-s.reserve--;
  a.max=id%12===11?253:id%3===0?206:140;
  Object.assign(a,{hp:a.max,code:id,gone:false,down:false,x:(a.id%2?-1:1)*(56+37*a.id),z:185,
   strike:null,timer:.4+random(),bar:0,ready:0,swing:0,run:false,yaw:PI,flag:a.max===253});
  deploy(a,site,true,guardCount);constrain(a)
 }
 function spawn(q){
  const j=s.issued++,boss=j===cap-1,flag=!boss&&j%61===6;
  const kind=boss?3:flag?2:[1,2,0,2,4,1,0][j%7];
  const hp=boss?780:flag?230:kind===1?160:90+Math.floor(random()*26);
  const x=0,z=0,a=(j%11-5)*.15;
  Object.assign(q,{signal:flag?3.4:0,code:++s.serial,kind,max:hp,hp,boss,flag,x,z,y:0,gone:false,width:boss?1.23:.94+random()*.13,
   height:boss?1.19:.97+.07*random(),depth:boss?1.14:1,face:random(),paid:false,clip:'run',phase:random(),
   down:false,timer:0,yaw:atan2(h.x-x,h.z-z),plan:0,flash:0,angle:a*3.8,mark:-1,goal:-1,walk:0,
   dx:0,dz:0,bar:0,open:0,vx:0,vz:0,mode:'hunt',cool:.45+random()*.8,hang:0,front:0,lastClip:null,called:0});
  deploy(q,site,false,cap);constrain(q)
 }
 function begin(stage){
  const first=!stage,convoy=site===1||site===4;
  Object.assign(s,{stage,phase:0,think:0,wait:0,mode:'active',choice:0,relief:false,regroup:false,
    isolated:false,standard:0,goals:convoy&&!first?s.goals:[],danger:0,banner:0,volley:0,
    defense:false,point:100,lostSlot:-1,struck:-1});
  if(first){
   if(site===1){h.x=-292;h.z=182;h.yaw=PI-.86}
   if(site===4){h.x=0;h.z=285}
   h.protect=2;s.issued=0;s.waiting=0;
   for(const a of guards)send(a);
   for(const q of foes)spawn(q)
  }
  updateGoals(s,0);tactics.detail(first);
  if(!first){
   if(!convoy)for(const q of foes){if(q.goal>=0){q.goal=-1;q.plan=0;if(q.mode==='strike')q.mode='hunt'}}
   announce(s,'shift',2)
  }
  // The live campaign exits automatically. Only retry-enabled modes need a stage copy.
  if(allowRetry)checkpoint=copy()
 }
 function allyTick(a,dt){
  a.timer-=dt;a.bar=max(0,a.bar-dt);
  if(!a.hp){if(a.timer<1.6)a.gone=true;if(a.timer<0&&s.reserve)send(a);return}
  const crew=a.wagon>=0;
  const q=crew&&gap(a,a.post)>48?null:foes[a.target],p=q?.hp>0?q:a.post||h;
  const x=p.x-a.x,z=p.z-a.z,r=hypot(x,z)||1;
  a.yaw=crew&&!q?.hp&&r<14?(s.goals[a.wagon]?.kind==='cart'?s.goals[a.wagon].yaw:PI):atan2(x,z);
  a.swing=max(0,a.swing-dt);
  if(a.strike!=null&&a.swing<.36){
   const victim=foes[a.strike];a.strike=null;
   if(victim?.hp>0&&victim.code===a.lock&&gap(a,victim)<89&&!victim.down){
    if(gap(a,h)<460)shout(true,a);victim.hp=max(victim.boss?1:0,victim.hp-(s.morale>=70?31:24));
    victim.flash=.63;victim.bar=1.4;
    if(!victim.hp){fallen(victim,false);Object.assign(victim,{down:true,mode:'down',timer:0,hang:.35,heightArc:15,style:'flat',vx:0,vz:0})}
   }
  }
  a.ready=q?.hp?.94:.35;a.run=r>(q?.hp?66:14);
  if(!a.intercept&&s.morale<30&&a.z<36&&r>74&&s.elapsed%8<1.5){a.z+=dt*61;a.run=false;a.ready=1;a.step-=dt*6}
  if(a.swing>.12)a.run=false;
  if(a.run){
   const move=dt*(a.intercept?125:s.morale>=70?99:s.morale<30?57:80);
   a.x+=move*x/r;a.z+=move*z/r;a.step+=dt*10
  }else if(q?.hp&&a.timer<=0&&!q.down){
   a.timer=1.15+random()*.81;a.swing=.78;a.strike=q.id;a.lock=q.code;a.style=(a.style+1||a.id)%3;
  }
  tactics.separate(a,dt);
  if(crew){
   // A packed mass can push both escorts off the road. Anchor their
   // feet to their flank, with movement bounded even on old saves.
   const r=gap(a,a.post);
   if(r>38){
    const f=min(1-38/r,dt*135/r);
    a.x+=(a.post.x-a.x)*f;a.z+=(a.post.z-a.z)*f
   }
  }
  constrain(a)
 }
 function tactical(dt){
  const p=s.stage;
  if(!s.choice&&p===1&&Math.abs(h.x)>(site===3?45:92)){
   s.choice=h.x<0?-1:1;s.notice=3;
   if(site===2&&s.choice<0){for(const a of guards){if(a.hp)a.ready=1}morale(6)}
   if(site===1&&s.choice>0)s.next+=1.8;
   if(site===3&&s.choice<0&&s.standard)repairGoals(s,14);
   if(s.choice<0)s.next+=2;else {morale(6);repairGoals(s,10)}
  }
  if(p===2&&!s.relief&&guards.some(a=>a.hp>0&&gap(a,h)<71&&a.hp<a.max*.65)){
   s.relief=true;s.notice=2.2;morale(10);
   for(const a of guards)if(a.hp&&gap(a,h)<71)a.hp=min(a.max,a.hp+32)
  }
  let pressure=0,active=0;
  for(const q of foes)if(q.hp>0){
   active++;
   if(q.flag&&q.signal>0&&!q.down){
    q.signal-=dt;
    if(q.signal<=0){s.flank=2.8}
   }
   if(q.boss){
    if(q.hp<=546&&!s.call){s.call=true;announce(s,'counter',2);q.open=0;q.cool=1.3;
     const rival=aim(q,h),d=gap(rival,q)||1;q.x+=(q.x-rival.x)*48/d;q.z+=(q.z-rival.z)*48/d;constrain(q);
     for(const f of foes)if(f!==q&&f.hp&&f.kind===1){f.mark=-1;f.cool=0;f.plan=0}
    }
    if(q.hp<=273&&!s.rush){s.rush=true;s.volley=2.5;announce(s,'charge',3);q.lunge=.65;for(const f of foes)if(f.hp)f.cool=0}
   }
   const goal=s.goals[q.goal];
   if(q.down||!goal?.hp||goal.boarded||gap(q,goal)>75||aim(q,h)!==goal)continue;
   pressure+=dt;

  }
  if(pressure)morale(-pressure*.17);
  if(s.morale===0&&!s.regroup){
   s.regroup=true;announce(s,'rally',2);
   s.morale=24;s.notice=2;s.next+=1.7
  }
  if(!s.defense&&s.goals.some(g=>!g.boarded&&g.hp<40)){s.defense=true;morale(-12)}
  if(!h.hp||s.failed||checkGoals(s)){s.failed=true;return}
  const losses=cap-active,previous=p?reached[p-1]:0,end=p===last;
  // Continuous route milestones. Only real casualties advance the battle.
  // Travelling convoys can move from the very first frame.
  const target=min(1,max(0,(losses-previous)/waves[p])*.82+min(.18,(s.elapsed-s.since)*.025));
  if(!pressure||target>=1||!active)s.phase=max(s.phase,min(target,s.phase+dt*.14));
  if(losses>=reached[p]&&s.phase>=.99999){
   s.phase=1;
   if(end){s.won=true;return}
   s.mode='clear';s.wait=0;morale(8)
  }
 }
 function jumping(dt,keys){
  const jump=keys.ShiftLeft||keys.ShiftRight||keys.jump;
  if(jump&&!h.wasJump&&!h.air&&!h.attack&&!h.land)h.air=.001;
  h.wasJump=!!jump;
  if(h.air){
   h.air+=dt;
   if(h.air>=.76){h.air=0;h.land=.17}
  }else h.land=max(0,(h.land||0)-dt);
 }
 function tick(dt,keys,cam,held){
  if(s.failed||s.won)return;
  for(let i=s.bread.length-1;i>=0;i--){
   const b=s.bread[i];b.life=(b.life??breadLife)-dt;
   if(b.life<=0)s.bread.splice(i,1)
  }
  s.danger=max(0,(s.danger||0)-dt);
  s.elapsed+=dt;
  s.reportTime=max(0,(s.reportTime||0)-dt);s.shock=max(0,(s.shock||0)-dt*2.25);
  if(s.mode==='clear'){
   s.wait-=dt;
   if(s.wait<=0&&s.stage<last){s.since=s.elapsed;begin(s.stage+1)}
  }
  s.heal=max(0,s.heal-dt);s.notice=max(0,s.notice-dt);s.banner=max(0,s.banner-dt);s.volley=max(0,s.volley-dt);
  s.think-=dt;s.next-=dt;s.flank=max(0,s.flank-dt);
  if(s.think<=0){s.think=.18;tactics.plan()}
  engagements.clear();
  for(const q of foes)if(q.hp&&q.mode==='strike')commit(aim(q,h));
  travelDt=dt;oldX=h.x;oldZ=h.z;
  const x=h.x,z=h.z;
  jumping(dt,keys);
  if(checkGoals(s))return;
  game.tick(dt,keys,cam,held);
  if(s.failed)return;
  for(const q of foes)if(!q.gone){q.bar=max(0,q.bar-dt);q.open=max(0,q.open-dt)}
  for(const a of guards)allyTick(a,dt);
  if(h.hp>0&&h.hp<h.max){
   for(let j=s.bread.length-1;j>=0&&h.hp<h.max;j--){
    const b=s.bread[j],u=h.x-x,v=h.z-z,t=min(1,max(0,((b.x-x)*u+(b.z-z)*v)/(u*u+v*v||1)));
    if(hypot(x+t*u-b.x,z+t*v-b.z)<53){
     const gain=min(52,h.max-h.hp);h.hp+=gain;s.heal=1.12;s.gain=gain;s.bread.splice(j,1)
    }
   }
  }
  tactical(dt);updateGoals(s,dt);if(!h.hp&&!s.won)s.failed=true;
 }
 function copy(){return JSON.parse(JSON.stringify({state:s,game:game.snapshot()}))}
 function restore(record){
  const {guards:gs,...fields}=record.state;
  // Retry must not mutate the saved checkpoint's bread, carts or lane arrays.
  Object.assign(s,JSON.parse(JSON.stringify(fields)));
  gs.forEach((a,j)=>Object.assign(guards[j],a));game.restore(JSON.parse(JSON.stringify(record.game)));
  if(!record.state.openField||!record.state.goals){
   const alive=max(0,min(guardCount,gs.filter(a=>a.hp).length+record.state.reserve-(record.state.goals?0:site===4?20:50)));
   s.reserve=alive;s.serial=s.issued=0;
   for(const a of guards){a.hp=0;a.gone=true;if(s.reserve)send(a)}
   const losses=s.direct+s.friendly+s.retreat;
   for(const q of foes){
    spawn(q);if(q.id<losses){q.hp=0;q.gone=q.paid=true}
   }
   s.since=s.elapsed=0;s.mode='active';s.think=0;s.waiting=0;
  }
  for(const q of foes)if(q.detachment==null)assignSquad(q,site);
  s.openField=true;

  s.lostSlot=record.state.lostSlot??-1;
  s.struck=record.state.struck??-1;
  if(!record.state.goals){
   s.goals=[];
   if(site===0&&s.stage===2)for(const a of actorList)constrain(a)
  }
  // An older checkpoint could start a stage with one broken cart or
  // one lost lane. Keep retries playable when importing that checkpoint.
  if(record.state.lostSlot==null){
   for(const values of [s.carts,s.lanes])for(let j=0;j<values.length;j++)if(values[j]===0)values[j]=1;
  }
  updateGoals(s,0);tactics.detail();s.think=0
 }
 if(entry.state){restore(entry);if(allowRetry)checkpoint=entry.checkpoint||copy()}else begin(0);
 return Object.assign(api,{game,s,actorList,config,tick,stageAlly,record:()=>({...copy(),checkpoint}),retry:()=>{if(!checkpoint)return;restore(checkpoint);h.protect=2}});
}

