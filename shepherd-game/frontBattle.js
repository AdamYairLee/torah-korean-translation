import {fronts,roll} from './fronts.js?v=3.45.0';
import {combat} from './warMoves.js?v=3.45.0';
const {min,max,hypot,sin,cos,PI,atan2}=Math;
const LIMIT=6;
function gap(a,b){return hypot(a.x-b.x,a.z-b.z)}
const unit=(index)=>({id:index,hp:0,max:140,x:0,z:0,y:0,yaw:0,timer:0,step:0,bar:0,gone:true});
export function campaignBattle(entry,phone,fx,sound,shout){
 const site=entry.site,config=fronts[site],{waves,team}=config,last=waves.length-1;
 const cap=entry.game?.foes?.length||(phone?6:15),guardCount=entry.state?.guards?.length||(phone?2:5);
 const s={site,seed:entry.seed,stage:0,serial:0,phase:0,credit:0,direct:0,friendly:0,retreat:0,
  reserve:config.allies,guards:Array.from({length:guardCount},(_,i)=>unit(i)),morale:60,
  point:100,lanes:[100,100],carts:[100,100,100],bread:[],drop:0,won:false,failed:false,
  defense:false,heal:0,next:0,think:0,standard:0,choice:0,wait:0,notice:0,mode:'active',slow:false};
 const random=()=>roll(s);
 
 const stageAlly=()=>s.guards.reduce((n,a)=>n+(a.hp>0),0);
 const morale=n=>s.morale=Math.min(100,max(0,s.morale+n));
 function constrain(a){
  if(site===3&&a.hp&&a.down&&a.id!=null&&a.height&&Math.abs(a.x)>163&&!a.boss){
   a.hp=0;a.gone=true;a.paid=true;s.retreat++;
  }
  const half=site===3?145:site===4?208:464;
  a.x=min(half,max(-half,a.x));a.z=min(410,max(-425,a.z))
 }
 function fallen(q,hero){
  if(q.paid)return;q.paid=true;s[hero?'direct':'friendly']++;
  if(q.flag){morale(8);s.standard=1;s.next=max(s.next,1.7)}
  if(q.boss)s.bossDead=true;
  if(random()<(h.hp<=130?.24:h.hp<=260?.12:.06)){
   const b={id:++s.drop,x:q.x,z:q.z};constrain(b);
   if(s.bread.length>=LIMIT)s.bread.shift();s.bread.push(b);
  }
 }
 function harm(a,n){
  if(a.hp<=0)return;
  a.hp=max(0,a.hp-n);a.bar=1.4;
  if(!a.hp){a.timer=2.6;a.down=true;morale(-2)}
 }
 function aim(q,hero){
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
   timer:.4+random(),bar:0,ready:0,swing:0,run:false,yaw:PI,flag:a.max===253});
  constrain(a)
 }
 function spawn(q){
  const j=s.issued++,boss=s.stage===last&&j===waves[last]-(site===4?4:16);
  const flag=!boss&&j===min(6,waves[s.stage]-1);
  const escort=s.call&&s.guardWave>0&&!boss;if(escort)s.guardWave--;
  const kind=boss?3:escort?1:flag?2:[1,2,0,2,4,1,0][(j+s.stage)%7];
  const hp=boss?780:flag?230:kind===1?160:90+Math.floor(random()*26);
  const a=(j%6-2.5)*.32;
  let x=site===3?((j%3)-1)*87:sin(a)*345,z=-322+random()*79;
  if(site===3)z-=Math.floor(j%6/3)*90;
  if(site===1&&s.stage===2&&j%3===0){z=370;x=j%2?207:-207}
  if(site===2&&j%4===1){x=j%8>3?-398:398;z=-170}
  if(s.stage===1&&flag){x=-198;z=-127}
  if(site===1&&s.stage===1&&s.choice>0){x=280;z=j%2?-258:320}
  if(site===2&&s.stage===2&&!s.standard){x=j%2?-398:398;z=-175}
  if(site===3&&s.stage===2&&j%5===0){z=351;x=103}
  if(hypot(x-h.x,z-h.z)<140)z=h.z>0?-350:350;
  if(escort){
   const chief=foes.find(a=>a.hp&&a.boss);
   if(chief){x=chief.x+(s.guardWave?-72:72);z=chief.z-62}
  }
  Object.assign(q,{signal:flag?3.4:0,code:++s.serial,kind,max:hp,hp,boss,flag,x,z,y:0,gone:false,width:boss?1.23:.94+random()*.13,
   height:boss?1.19:.97+.07*random(),depth:boss?1.14:1,face:random(),paid:false,clip:'run',phase:random(),
   down:false,timer:0,yaw:atan2(h.x-x,h.z-z),plan:0,flash:0,angle:a*3.8,mark:-1,walk:0,
   dx:0,dz:0,bar:0,open:0,vx:0,vz:0,mode:'hunt',cool:.45+random()*.8,hang:0,front:0,lastClip:null,called:0});
  constrain(q)
 }
 function begin(stage){
  Object.assign(s,{stage,issued:0,phase:0,next:0,think:0,wait:0,mode:'active',choice:0,relief:false,flank:0,
    regroup:false,guardWave:0,isolated:false,standard:0,bossDead:false,call:false,rush:false,bread:[],banner:0,volley:0,defense:false});
  h.x=0;h.z=125;h.yaw=PI;h.y=0;h.protect=2;h.attack=null;h.pain=0;
  for(const q of foes){q.hp=0;q.gone=true;q.lunge=0;q.bar=0;q.mode='hunt';q.boss=q.flag=false}
  for(const a of guards){if(!a.hp)send(a);else{a.x=65*(a.id-(guards.length-1)/2);a.z=114;constrain(a)}}
  for(let j=0;j<min(s.slow?4:6,cap);j++)spawn(foes[j]);
  s.next=1.3;checkpoint=copy();
 }
 function plan(){
  for(const q of foes){
   if(!q.hp||q.mode==='strike')continue;
   q.mark=-1;
   if(q.boss||q.code%4===0)continue;
   let best=gap(q,h)+64;
   for(const a of guards)if(a.hp>0){const d=gap(a,q);if(d<best){q.mark=a.id;best=d}}
  }
  for(const a of guards){
   if(!a.hp)continue;let best=1e6;a.target=-1;
   for(const q of foes)if(q.hp>0&&!q.down){
    const cost=gap(q,a)+.24*Math.abs(q.x-(a.id%2?-110:110));
    if(cost<best){a.target=q.id;best=cost}
   }
  }
 }
 function allyTick(a,dt){
  a.timer-=dt;a.bar=max(0,a.bar-dt);
  if(!a.hp){if(a.timer<1.6)a.gone=true;if(a.timer<0&&s.reserve)send(a);return}
  const q=foes[a.target],p=q?.hp>0?q:h;
  const x=p.x-a.x,z=p.z-a.z,r=hypot(x,z)||1;
  a.yaw=atan2(x,z);
  a.swing=max(0,a.swing-dt);
  a.ready=p!==h?.94:.35;a.run=r>(p===h?145:66);
  if(s.morale<30&&a.z<36&&r>74){a.z+=dt*61;a.run=false;a.ready=1;a.step-=dt*6}
  if(a.run){
   const move=dt*(s.morale>=70?99:s.morale<30?57:80);
   a.x+=move*x/r;a.z+=move*z/r;a.step+=dt*10
  }else if(p!==h&&a.timer<=0&&!q.down){
   a.timer=1.15+random()*.81;a.swing=.38;
   shout(true,a);
   q.hp=max(q.boss?1:0,q.hp-(s.morale>=70?24:19));q.flash=.63;q.bar=1.4;
   if(!q.hp){fallen(q,false);Object.assign(q,{down:true,mode:'down',timer:0,hang:.35,heightArc:15,style:'flat',vx:0,vz:0})}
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
  if(!s.choice&&p===1&&Math.abs(h.x)>92){
   s.choice=h.x<0?-1:1;s.notice=3;
   if(site===2&&s.choice<0){for(const a of guards){if(!a.hp)send(a);else a.ready=1}morale(6)}
   if(site===1&&s.choice>0)s.next+=1.8;
   if(site===3&&s.choice<0&&s.standard)s.point=min(100,s.point+14);
   if(s.choice<0)s.next+=2;else {morale(6);s.point=min(100,s.point+10)}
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
   if(q.down||q.z<108||gap(q,h)<110||q.mark>=0)continue;
   pressure+=dt;
   if(site===2&&p===last)s.lanes[+(q.x>0)]=max(0,s.lanes[+(q.x>0)]-dt*1.6);
   else if(site===1){
    const id=q.code%3;s.carts[id]=max(0,s.carts[id]-dt*1.7)
   }else s.point=max(0,s.point-dt*(site===3?.66:.88))
  }
  if(pressure)morale(-pressure*.17);
  if(s.morale===0&&!s.regroup){
   s.regroup=true;for(const a of guards)if(a.hp)a.z=225;
   s.morale=24;s.notice=2;s.next+=1.7
  }
  if(!s.defense&&(s.point<40||s.carts.some(n=>n===0))){s.defense=true;morale(-12)}
  if(s.point<=0||s.carts.filter(n=>n>0).length<2||!s.lanes.some(Boolean)){s.failed=true;return}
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
 function tick(dt,keys,cam,held){
  if(s.failed||s.won)return;
  if(s.mode==='clear'){
   for(const q of foes)if(q.hp){q.z-=dt*135;q.phase=(q.phase+dt*1.8)%1}
   s.wait-=dt;if(s.wait<=0)begin(s.stage+1);return
  }
  s.heal=max(0,s.heal-dt);s.notice=max(0,s.notice-dt);s.banner=max(0,s.banner-dt);s.volley=max(0,s.volley-dt);
  s.think-=dt;s.next-=dt;s.flank=max(0,s.flank-dt);
  if(s.think<=0){s.think=.157;plan()}
  const x=h.x,z=h.z;
  game.tick(dt,keys,cam,held);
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
   const slot=foes.find(a=>a.gone&&a.id<(s.slow?4:s.lowDetail?10:cap));
   if(slot){spawn(slot);s.next=s.rush||s.flank>0?.27:s.standard?.82:.53}
  }
  tactical(dt);if(!h.hp&&!s.won)s.failed=true;
 }
 function copy(){return JSON.parse(JSON.stringify({state:s,game:game.snapshot()}))}
 function restore(record){
  const {guards:gs,...fields}=record.state;
  // Retry must not mutate the saved checkpoint's bread, carts or lane arrays.
  Object.assign(s,JSON.parse(JSON.stringify(fields)));
  gs.forEach((a,j)=>Object.assign(guards[j],a));game.restore(JSON.parse(JSON.stringify(record.game)))
 }
 if(entry.state){restore(entry);checkpoint=entry.checkpoint||copy()}else begin(0);
 return {game,s,actorList,config,tick,stageAlly,record:()=>({...copy(),checkpoint}),retry:()=>{restore(checkpoint);h.protect=2}};
}

