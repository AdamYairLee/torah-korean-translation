import {fronts,roll} from './fronts.js?v=3.47.4';
import {combat} from './warMoves.js?v=3.47.4';
const {min,max,hypot,sin,cos,PI,atan2}=Math;
import {relocates} from './warLand.js?v=3.47.4';
import {updateGoals,damageGoal,chooseGoal,breadLife,checkGoals,repairGoals} from './mission.js?v=3.47.4';
const LIMIT=6;
function gap(a,b){return hypot(a.x-b.x,a.z-b.z)}
const unit=(index)=>({id:index,hp:0,max:140,x:0,z:0,y:0,yaw:0,timer:0,step:0,bar:0,gone:true});
export function campaignBattle(entry,phone,fx,sound,shout){
 const site=entry.site,config=fronts[site],{waves,team}=config,last=waves.length-1;
 const cap=entry.game?.foes?.length||(phone?8:24),guardCount=entry.state?.guards?.length||(phone?2:5);
 const s={site,seed:entry.seed,stage:0,serial:0,phase:0,credit:0,direct:0,friendly:0,retreat:0,
  reserve:config.allies,guards:Array.from({length:guardCount},(_,i)=>unit(i)),morale:60,
  point:100,lanes:[100,100],carts:[100,100,100],bread:[],drop:0,won:false,failed:false,
  defense:false,heal:0,next:0,think:0,standard:0,choice:0,wait:0,notice:0,mode:'active',slow:false};
 const random=()=>roll(s);
 
 const stageAlly=()=>s.guards.reduce((n,a)=>n+(a.hp>0),0);
 const morale=n=>s.morale=Math.min(100,max(0,s.morale+n));
 function constrain(a){
  const bridge=site===3&&(s.stage===1||s.stage===2);
  const half=site===3?(s.stage===2?59:bridge?82:42):site===4?208:site===0?(s.stage===2?288:252):site===2&&s.stage===1?217:390;
  const far=bridge?(s.stage===2?210:280):site===3?312:550;
  const near=site===3?(bridge?far:130):site===0&&s.stage!==2?253:380;
  // Keep approaching soldiers outside the wheel hubs and out of the
  // shafts, with room to attack from either side. No displacement on death.
  if(a.hp&&!a.down&&a!==h&&(site===1||site===4||site===0&&s.stage===1)){
   for(const g of s.goals||[]){
    if(g.kind!=='cart'||!g.hp)continue;
    const x=a.x-g.x,z=a.z-g.z;
    if(Math.abs(x)>110||Math.abs(z)>110)continue;
    const dx=sin(g.yaw),dz=cos(g.yaw);
    const u=x*dz-z*dx,v=x*dx+z*dz;
    const side=v>39?29:46;
    if(Math.abs(u)>=side||v<=-46||v>=87)continue;
    const w=side-Math.abs(u),back=v+46,front=87-v;
    if(w<=Math.min(back,front)){
     const shove=u>=0?w:-w;a.x+=dz*shove;a.z-=dx*shove;
    }else{
     const shove=back<front?-back:front;a.x+=dx*shove;a.z+=dz*shove;
    }
   }
  }
  // Only the advancing columns use the approach beyond the defended line.
  a.x=min(half,max(-half,a.x));a.z=min(near,max(a.height?-far:-Math.min(far-24,376),a.z))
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
  if(a.channel){damageGoal(s,a,n);morale(-.38);return}
  if(a.hp<=0)return;
  a.hp=max(0,a.hp-n);a.bar=1.4;
  if(!a.hp){a.timer=2.6;a.down=true;morale(-2)}
 }
 function aim(q,hero){
  const g=s.goals[q.goal];
  if(g?.hp&&!g.boarded){
   if(q.mode!=='strike'){
    if(gap(q,hero)<46)return hero;
    for(const a of s.guards)if(a.hp&&gap(q,a)<42)return a
   }
   return g
  }
  const v=s.guards[q.mark];
  if(v?.hp>0&&gap(q,hero)>59)return v;
  return hero;
 }
 const hooks={random,fallen,harm,aim,constrain,cry:q=>shout(false,q)};
 const game=combat(cap,fx,sound,hooks),{h,foes}=game;
 const restoreColors=()=>{for(const q of foes)q.color.set([0xbd513c,0x444daa,0x16777d,0xbd513c,0x444daa][site])};
 restoreColors();
 const guards=s.guards;
 const actorList=[...game.actors,...guards];
 let checkpoint;
 function send(a){
  if(!s.reserve)return;
  const id=config.allies-s.reserve--;
  a.max=id%12===11?253:id%3===0?206:140;
  Object.assign(a,{hp:a.max,code:id,gone:false,down:false,x:(a.id%2?-1:1)*(56+37*a.id),z:185,
   strike:null,timer:.4+random(),bar:0,ready:0,swing:0,run:false,yaw:PI,flag:a.max===253});
  constrain(a)
 }
 function spawn(q){
  const j=s.issued++,boss=s.stage===last&&j===waves[last]-(site===4?4:16);
  const flag=!boss&&j===min(6,waves[s.stage]-1);
  const escort=s.call&&s.guardWave>0&&!boss;if(escort)s.guardWave--;
  const kind=boss?3:escort?1:flag?2:[1,2,0,2,4,1,0][(j+s.stage)%7];
  const hp=boss?780:flag?230:kind===1?160:90+Math.floor(random()*26);
  const lanes=site===3?3:phone?4:7,lane=j%lanes,rank=Math.floor(j/lanes);
  const a=((lane+.5)/lanes-.5)*1.56;
  const gate=site===3?(s.stage===2?207:s.stage===1?277:304):540;
  let x=(lane-(lanes-1)*.5)*(site===3?((s.stage===1||s.stage===2)?48:32):45)+sin(rank*1.9)*9+random()*11-5;
  let z=-gate+random()*14+(rank===0?58:0);
  Object.assign(q,{signal:flag?3.4:0,code:++s.serial,kind,max:hp,hp,boss,flag,x,z,y:0,gone:false,width:boss?1.23:.94+random()*.13,
   height:boss?1.19:.97+.07*random(),depth:boss?1.14:1,face:random(),paid:false,clip:'run',phase:random(),
   down:false,timer:0,yaw:atan2(h.x-x,h.z-z),plan:0,flash:0,angle:a*3.8,mark:-1,goal:-1,walk:0,
   dx:0,dz:0,bar:0,open:0,vx:0,vz:0,mode:'hunt',cool:.45+random()*.8,hang:0,front:0,lastClip:null,called:0});
  constrain(q)
 }
 function begin(stage){
  const same=stage>0&&!relocates(site,s.stage,stage);
  const carry=same&&site===4?s.goals:[];
  Object.assign(s,{stage,issued:0,phase:0,next:0,think:0,wait:0,mode:'active',choice:0,relief:false,flank:0,
    regroup:false,guardWave:0,isolated:false,standard:0,bossDead:false,call:false,rush:false,bread:same?s.bread:[],goals:carry,danger:0,banner:0,volley:0,defense:false});
  if(!same){
   h.x=0;h.z=125;h.yaw=PI;h.y=h.air=h.land=0;h.wasJump=false;h.attack=null;h.pain=0;
  }
  // The new stage introduces new people or a different structure.
  // The same three desert wagons and the canyon wagon keep their HP.
  s.point=100;s.lostSlot=-1;s.struck=-1;
  h.protect=2;updateGoals(s,0);
  for(const q of foes){q.hp=0;q.gone=true;q.lunge=0;q.bar=0;q.mode='hunt';q.boss=q.flag=false}
  for(const a of guards){if(!a.hp)send(a);else if(!same){a.x=65*(a.id-(guards.length-1)/2);a.z=114;constrain(a)}}
  for(let j=0;j<min(s.slow?4:phone?6:site===3?6:14,cap);j++)spawn(foes[j]);
  s.next=.21;checkpoint=copy();
 }
 function plan(){
  for(const q of foes){
   if(!q.hp||q.mode==='strike')continue;
   q.mark=q.goal=-1;
   if(!q.boss&&(q.code%3===1||q.code%7===2)){
    const g=chooseGoal(q,s);
    if(g){q.goal=g.slot;if(gap(q,g)<137)g.panic=.68;continue}
   }
   if(q.boss||q.code%4===0)continue;
   let best=gap(q,h)+64;
   for(const a of guards)if(a.hp>0){const d=gap(a,q);if(d<best){q.mark=a.id;best=d}}
  }
  const assigned=new Set();
  for(const a of guards){
   if(!a.hp)continue;let best=1e6;a.target=-1;a.intercept=false;
   for(const q of foes)if(q.hp>0&&!q.down){
    const g=s.goals[q.goal];
    const danger=g?.hp&&!g.boarded?max(0,345-gap(q,g))+(g.hit?135:0):0;
    const cost=gap(q,a)+.24*Math.abs(q.x-(a.id%2?-110:110))-danger+(assigned.has(q.id)?107:0);
    if(cost<best){a.target=q.id;best=cost;a.intercept=danger>0}
   }
   assigned.add(a.target)
  }
 }
 function allyTick(a,dt){
  a.timer-=dt;a.bar=max(0,a.bar-dt);
  if(!a.hp){if(a.timer<1.6)a.gone=true;if(a.timer<0&&s.reserve)send(a);return}
  const q=foes[a.target],p=q?.hp>0?q:h;
  const x=p.x-a.x,z=p.z-a.z,r=hypot(x,z)||1;
  a.yaw=atan2(x,z);
  a.swing=max(0,a.swing-dt);
  if(a.strike!=null&&a.swing<.36){
   const victim=foes[a.strike];a.strike=null;
   if(victim?.hp>0&&victim.code===a.lock&&gap(a,victim)<89&&!victim.down){
    shout(true,a);victim.hp=max(victim.boss?1:0,victim.hp-(s.morale>=70?24:19));
    victim.flash=.63;victim.bar=1.4;
    if(!victim.hp){fallen(victim,false);Object.assign(victim,{down:true,mode:'down',timer:0,hang:.35,heightArc:15,style:'flat',vx:0,vz:0})}
   }
  }
  a.ready=p!==h?.94:.35;a.run=r>(p===h?145:66);
  if(!a.intercept&&s.morale<30&&a.z<36&&r>74){a.z+=dt*61;a.run=false;a.ready=1;a.step-=dt*6}
  if(a.swing>.12)a.run=false;
  if(a.run){
   const move=dt*(a.intercept?125:s.morale>=70?99:s.morale<30?57:80);
   a.x+=move*x/r;a.z+=move*z/r;a.step+=dt*10
  }else if(p!==h&&a.timer<=0&&!q.down){
   a.timer=1.15+random()*.81;a.swing=.78;a.strike=q.id;a.lock=q.code;a.style=(a.style+1||a.id)%3;
  }
  for(const other of actorList){
   if(other===a||!other.hp||other.gone)continue;
   const x=a.x-other.x,z=a.z-other.z,d=hypot(x,z);
   if(d>0&&d<38){const u=min(1,dt*6)*(38-d)/d;a.x+=x*u;a.z+=z*u}
  }
  constrain(a)
 }
 function tactical(dt){
  const p=s.stage;s.waiting=waves[p]-s.issued;
  if(!s.choice&&p===1&&Math.abs(h.x)>(site===3?45:92)){
   s.choice=h.x<0?-1:1;s.notice=3;
   if(site===2&&s.choice<0){for(const a of guards){if(!a.hp)send(a);else a.ready=1}morale(6)}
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
    if(q.signal<=0){s.next=0;s.banner=1.25;s.flank=2.8}
   }
   if(q.boss){
    if(q.hp<=546&&!s.call){s.call=true;s.guardWave=2;s.next=s.standard?2:0;s.banner=2;q.open=0;q.cool=1.3;
     const d=gap(h,q)||1;q.x+=(q.x-h.x)*48/d;q.z+=(q.z-h.z)*48/d;constrain(q);
     for(const f of foes)if(f!==q&&f.hp&&f.kind===1){f.mark=-1;f.cool=0;f.plan=0}
    }
    if(q.hp<=273&&!s.rush){s.rush=true;s.volley=2.5;q.lunge=.65;for(const f of foes)if(f.hp)f.cool=0}
   }
   const goal=s.goals[q.goal];
   if(q.down||!goal?.hp||goal.boarded||gap(q,goal)>75||aim(q,h)!==goal)continue;
   pressure+=dt;

  }
  if(pressure)morale(-pressure*.17);
  if(s.morale===0&&!s.regroup){
   s.regroup=true;for(const a of guards)if(a.hp)a.z=225;
   s.morale=24;s.notice=2;s.next+=1.7
  }
  if(!s.defense&&s.goals.some(g=>!g.boarded&&g.hp<40)){s.defense=true;morale(-12)}
  const out=s.issued===waves[p],end=p===last;
  const losses=s.issued-active,ratio=losses/waves[p];
  // A cleared corridor moves the actual evacuation column. No time limit.
  if(!pressure||active===0)s.phase=max(s.phase,min(ratio,s.phase+dt*(s.choice>0?.22:.14)));
  if(out&&(end&&(site===0||site===1||site===4)?s.bossDead:active<=Math.floor(cap*.26))&&s.phase>=.77){
   s.phase=min(1,s.phase+dt*.47);
   if(s.phase>=1){s.retreat+=active;s.mode='clear';s.wait=1.8;morale(15);
    for(const q of foes)if(q.hp){q.mode='hunt';q.yaw=PI;q.clip='run'}
    if(end)s.won=true}
  }
 }
 function jumping(dt,keys){
  const jump=keys.ShiftLeft||keys.ShiftRight||keys.Space||keys.jump;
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
  if(s.mode==='clear'){
   if(s.stage<last&&!relocates(site,s.stage,s.stage+1)){
    // Keep movement and attack recovery live without letting retreating
    // enemies deal damage or counting a retreat twice.
    jumping(dt,keys);game.tick(dt,keys,cam,held,true);
    for(const a of guards)if(a.hp){a.swing=max(0,a.swing-dt);a.run=false;a.strike=null}
   }
   for(const q of foes)if(q.hp){q.z-=dt*135;q.phase=(q.phase+dt*1.8)%1}
   s.wait-=dt;if(s.wait<=0)begin(s.stage+1);return
  }
  s.heal=max(0,s.heal-dt);s.notice=max(0,s.notice-dt);s.banner=max(0,s.banner-dt);s.volley=max(0,s.volley-dt);
  s.think-=dt;s.next-=dt;s.flank=max(0,s.flank-dt);
  if(s.think<=0){s.think=.157;plan()}
  const x=h.x,z=h.z;
  jumping(dt,keys);
  if(checkGoals(s))return;
  game.tick(dt,keys,cam,held);
  if(s.failed)return;
  for(const q of foes){q.bar=max(0,q.bar-dt);q.open=max(0,q.open-dt)}
  for(const a of guards)allyTick(a,dt);
  if(h.hp>0&&h.hp<h.max){
   for(let j=s.bread.length-1;j>=0&&h.hp<h.max;j--){
    const b=s.bread[j],u=h.x-x,v=h.z-z,t=min(1,max(0,((b.x-x)*u+(b.z-z)*v)/(u*u+v*v||1)));
    if(hypot(x+t*u-b.x,z+t*v-b.z)<53){
     const gain=min(52,h.max-h.hp);h.hp+=gain;s.heal=1.12;s.gain=gain;s.bread.splice(j,1)
    }
   }
  }
  const protectSlots=s.stage===last&&!s.bossDead&&!s.call&&s.issued>=waves[last]-2&&foes.some(q=>q.boss&&q.hp);
  if(!protectSlots&&s.next<=0&&s.issued<waves[s.stage]){
   const slot=foes.find(a=>a.gone&&a.id<(s.slow?4:s.lowDetail?15:cap));
   if(slot){spawn(slot);s.next=s.issued%(phone?4:7)===0?(s.rush||s.flank>0?.26:s.standard?1.04:.65):.066}
  }
  tactical(dt);updateGoals(s,dt);if(!h.hp&&!s.won)s.failed=true;
 }
 function copy(){return JSON.parse(JSON.stringify({state:s,game:game.snapshot()}))}
 function restore(record){
  const {guards:gs,...fields}=record.state;
  // Retry must not mutate the saved checkpoint's bread, carts or lane arrays.
  Object.assign(s,JSON.parse(JSON.stringify(fields)));
  gs.forEach((a,j)=>Object.assign(guards[j],a));game.restore(JSON.parse(JSON.stringify(record.game)));
  s.lostSlot=record.state.lostSlot??-1;
  s.struck=record.state.struck??-1;
  if(!record.state.goals){
   s.goals=[];s.reserve=max(0,s.reserve-(site===4?20:50));
   if(site===0&&s.stage===2)for(const a of actorList)constrain(a)
  }
  // An older checkpoint could start a stage with one broken cart or
  // one lost lane. Keep retries playable when importing that checkpoint.
  if(record.state.lostSlot==null){
   for(const values of [s.carts,s.lanes])for(let j=0;j<values.length;j++)if(values[j]===0)values[j]=1;
  }
  updateGoals(s,0)
 }
 if(entry.state){restore(entry);checkpoint=entry.checkpoint||copy()}else begin(0);
 return {game,s,actorList,config,tick,stageAlly,record:()=>({...copy(),checkpoint}),retry:()=>{restore(checkpoint);h.protect=2}};
}

