import {Color} from './three.module.js';
const {PI,sin,cos,hypot,atan2,min,max,abs,random,floor}=Math;
const clamp=t=>min(1,max(0,t)),step=(lo,hi,x)=>{const u=clamp((x-lo)/(hi-lo));return u*u*(3-2*u)};
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
export const chains=[
 ['left','right','lift','spin','slam'],
 ['jab','lift','right','low','spin'],
 ['right','low','jab','lift','slam'],
 ['low','left','spin','jab','bat'],
 ['lift','jab','left','right','slam']
];
// seconds, contact time, reach, arc cosine, power
const book={
 left:[.39,.48,88,.05,32],right:[.41,.48,90,.02,33],jab:[.34,.53,106,.65,39],
 low:[.47,.51,91,-.14,32],lift:[.47,.48,88,.36,44],spin:[.63,.52,101,-1,49],
 bat:[.69,.55,114,-.43,62],slam:[.87,.66,138,-1,74],charge:[.78,.56,126,-.68,86],
 homer:[1.16,.56,211,-1,164],quake:[1.39,.63,264,-1,181]
};
export function posture(h,t){
 const a=h.attack,p=a?a.time/a.len:0,mode=a?.mode;
 const smash=mode==='slam'||mode==='quake',bat=['charge','bat','homer'].includes(mode);
 const dir=mode==='right'||mode==='low'?-1:1;
 const hit=a?.contact||.5,drive=step(hit-.23,hit+.22,p),rest=1-step(hit+.16,1,p);
 const prep=step(0,hit-.22,p),f=prep*rest,sweep=2*drive-1;
 const spring=smash?clamp((p-.08)/(hit-.08)):0,jump=4*spring*(1-spring);
 const held=clamp(h.hold/.55),coil=(a?max(a.charge*(1-drive),prep*(1-drive)):held);
 const v=h.pose;
 v.turn=dir*sweep*f*(bat?1.3:.96)-(!a?held:0);
 v.wind=coil;v.knee=bat||!a?coil:jump*.87;v.plant=drive*rest;
 v.lean=(.36*v.plant-.18*coil)-.28*h.pain;
 v.bend=3+4*coil+5*v.plant;v.nod=.06*sin(t*3);
 v.swing=!!a||held>.05;v.moving=h.moving;
 v.extend=sin(PI*drive);
 v.yaw=-1.06*(1-f)+dir*sweep*f*(bat?2.39:1.87);
 v.lift=.62*(1-f)+.22*coil;
 h.turn=0;h.y=jump*(mode==='quake'?112:68);
 if(mode==='lift')v.lift+=f*(-.86+1.97*drive);
 if(mode==='low'){v.lift-=.38*f;v.bend+=8*f}
 if(mode==='jab'){v.yaw=-1.06*(1-f);v.lift=.62*(1-f);v.extend*=1.6;v.lean+=.32*v.extend}
 if(mode==='spin'||mode==='homer'){h.turn=2*PI*(step(.09,hit,p)-1);v.yaw=-.76+1.17*drive;v.lift=.15+.42*(1-f)}
 if(mode==='homer'){
  h.turn=0;v.yaw=-1.06*(1-f)+sweep*f*2.62;v.lift+=.61*coil+.38*drive*rest;
  v.turn=1.39*sweep*f;v.knee=Math.min(1,coil*1.55);
 }
 if(smash){
  v.turn=-.32*f;v.yaw=-.42*(1-f);v.lift=.62*(1-f)+f*(2.17-2.78*step(hit-.24,hit,p));
  v.bend+=10*v.plant;v.lean=.77*step(hit-.14,hit,p)*rest-.27*jump;
 }
 if(h.air||h.land){
  const u=(h.air||0)/.76,arc=Math.sin(PI*u),take=step(0,.22,u),fall=step(.56,1,u);
  const soft=h.land?Math.sin(PI*h.land/.17):0;
  h.y+=4*u*(1-u)*79;
  if(!a){
   v.swing=true;v.knee=.88*arc;v.lean=.22*arc+.3*soft;v.nod=-.16*arc;
   v.bend+=7*soft+3*arc;v.turn=.33*arc;v.wind=.28*arc;v.plant=.3*fall*arc;
   v.yaw=-1.06-.62*arc;v.lift=.62+(.28-.88*take)*arc;v.extend=.47*arc
  }
 }
 return v;
}
const comboCharge=[0,0,7,10,13,17];
export function combat(count,fx,sound,front=null){
 const random=front?()=>front.random():Math.random;
 const h={x:0,z:125,y:0,hp:420,max:420,yaw:PI,pose:{},meter:0,hold:0,pain:0,protect:0,turn:0,moving:false};
 const colors=[0x7c2d22,0x275061,0x95642b,0x544062,0x38675a,0x853c29,0x385378,0x694633,0x8d5743];
 const foes=Array.from({length:count},(_,id)=>{
   const kind=id===0?3:(id-1)%5;
   const a=2*PI*id/count,r=245+random()*123;
   const [width,height,depth]=[[.81,.99,.83],[1.17,1.04,1.19],[.9,1.16,.87],[1.49,1.3,1.49],[.84,.84,.82],[1.42,.98,1.66]][id?((id-1)%5===3?5:(id-1)%5===4?4:(id-1)%5):3];
   const max=[262,346,284,392,221][kind]+(id===0?133:0);
   return {id,kind,x:sin(a)*r,z:cos(a)*r-26,y:0,yaw:PI+a,width,height,depth,
    face:random(),color:new Color(id?colors[id%colors.length]:0x821921),hp:max,max,clip:'idle',phase:random(),flash:0,
    vx:0,vz:0,cool:.85+random(),timer:0,plan:0,mode:'hunt',angle:a,dx:0,dz:0,down:false,hang:0,
    front:0,flank:id%3===1?1:-1};
 });
 const actors=[h,...foes],grid=new Map(),cells=[],size=119;
 // Recycle grid buckets. Think at 4–12 Hz, interpolate travel every tick.
 function index(){
  grid.clear();let n=0;
  for(const a of foes)if(a.hp>0){
   const key=floor(a.x/size)+4096*floor(a.z/size);
   if(!grid.has(key)){
    const b=cells[n]??=[];b.length=0;grid.set(key,b);n++;
   }
   grid.get(key).push(a);
  }
 }
 function near(x,z,r,fn){
  for(let i=floor((x-r)/size);i<=floor((x+r)/size);i++)
  for(let j=floor((z-r)/size);j<=floor((z+r)/size);j++){
   const b=grid.get(i+j*4096);if(b)for(const q of b)fn(q);
  }
 }
 let clock=0,streak=0,line=0,buffer='',expires=0,comboUntil=0,frozen=0,focus=null,focusTime=0,shake=0,hits=0,kill=0;
 const clip=(a,name,f)=>{a.clip=name;a.phase=clamp(f)};
 const start=(mode,charge=0)=>{
  const [len,contact,range,arc,power]=book[mode];
  let best=165,lock=null;
  for(const a of foes)if(a.hp>0){
   const x=a.x-h.x,z=a.z-h.z,d=hypot(x,z),score=d+26*(1-cos(atan2(x,z)-h.yaw))+(a.down?53:0);
   if(score<best){best=score;lock=a}
  }
  if(lock)h.yaw=atan2(lock.x-h.x,lock.z-h.z);
  const ult=mode==='homer'||mode==='quake';
  if(ult){h.meter=0;h.protect=len+.27}
  h.attack={time:0,mode,len,contact,range,arc,power,charge,ult,done:false};
  sound('swing',ult?1:.47);
 };
 function impact(a){
  const slam=a.mode==='slam'||a.mode==='quake',smash=a.ult||slam||a.mode==='charge'||a.mode==='bat';
  if(a.mode==="homer")fx.sweep?.(h.x,h.z);
  if(slam)fx.slam(h.x,h.z,a.ult);
  let landed=0;
  near(h.x,h.z,a.range,q=>{
   const x=q.x-h.x,z=q.z-h.z,d=hypot(x,z),f=cos(atan2(x,z)-h.yaw);
   if(q.hp<=0||d>a.range||f<a.arc||q.down&&q.timer<.89)return;
   const direct=d<min(a.range*.86,100)&&f>.25;
   const guard=!(q.open>0)&&q.kind===1&&!smash&&q.mode==='hunt'&&cos(atan2(-x,-z)-q.yaw)>.54;
   const amount=Math.round(a.power*(direct?1:.64)*(guard?.48:1)*(q.down?.74:1)*(1+.065*max(0,streak-1)));
   q.hp=max(0,q.hp-amount);if(front){q.bar=1.4;if(smash)q.open=2;}q.flash=1;focus=q;focusTime=1.55;
   q.front=atan2(-x,-z);q.yaw=q.front;
   if(!smash&&q.hp&&q.mode==="strike"&&(q.kind===3||q.kind===1)&&streak<3){landed++;return}
   q.timer=0;
   const topple=smash||!q.hp||streak===5;
   const force=topple?(a.ult?462:206):a.mode==='lift'?118:61;
   q.vx=x/max(d,1)*force;q.vz=z/max(d,1)*force;q.plan=0;
   q.mode=topple?'down':'hurt';q.down=topple;
   q.style=slam&&!a.ult?'seated':['seated','roll','flat'][floor(random()*3)];
   q.hang=topple?(a.ult?.77:.4):a.mode==='lift'?.31:0;
   q.heightArc=a.ult?107:slam?43:27;
   q.rest=.95+random()*.62+(q.style==='flat'?.58:0);
   if(!q.hp){kill++;front?.fallen(q,true)}
   if(landed<4)fx.burst(q.x,29,q.z,direct?.32:.17,true);
   landed++;
  });
  if(landed||slam){
   shake=max(shake,a.ult?1.3:smash?.74:.32);
   frozen=a.ult?.058:.022;sound('impact',smash?1:.56);
  }
  if(landed){
   hits+=landed;
   if(!a.ult&&streak>=2)h.meter=min(100,h.meter+comboCharge[streak]);
   if(streak>0)fx.combo(streak,line);
  }else if(!a.ult)streak=0;
 }
 function enemy(a,dt){
  if(a.gone)return;
  a.timer+=dt;a.cool-=dt;a.flash=max(0,a.flash-dt*6);
  const aim=front?.aim(a,h)||h;
  const x=aim.x-a.x,z=aim.z-a.z,d=hypot(x,z)||.01,target=atan2(x,z);
  const strong=a.kind===3,pike=a.kind===2;
  const commander=front&&a.boss;
  const range=commander?104:pike?99:strong?79:63;
  if(a.down||a.mode==='hurt'){
   a.x+=dt*a.vx;a.z+=dt*a.vz;
   const drag=Math.exp(-(a.down?3:7)*dt);a.vx*=drag;a.vz*=drag;
   const u=clamp(a.timer/(a.hang||1)),f=a.timer-a.hang;
   a.y=a.hang?4*u*(1-u)*a.heightArc:0;
   if(!a.down){
    clip(a,'recoil',a.timer/.36);
    if(a.timer>.36){a.mode='hunt';a.cool=.40}
   }else{
    if(f<.16)clip(a,a.style,a.timer/(a.hang+.16));
    else if(!a.hp){
     if(a.style==='seated')clip(a,'dazed',(f*.77)%1);
     a.y-=max(0,f-1.04)*54;if(f>2.04)a.gone=true;
    }else if(f<a.rest){
     if(a.style==='seated')clip(a,'dazed',(f*1.26)%1);
     else clip(a,a.style,1);
    }else{
     if(a.style!=='seated')clip(a,a.style,1-(f-a.rest)/.59);
     else clip(a,'rise',(f-a.rest)/.6);
     if(f>a.rest+.62){a.mode='hunt';a.down=false;a.cool=.65;a.plan=0}
    }
   }
   return;
  }
  if(front&&a.boss&&a.lunge>0){
   a.lunge-=dt;a.yaw=target;clip(a,'thrust',.34);
   if(a.lunge<=0){a.mode='strike';a.timer=.44;a.fired=false;a.open=2.75}
   return
  }
  if(a.mode==='strike'){
   const u=a.timer/(strong?1.42:pike?1.15:.99);
   clip(a,commander?'sweep':strong?'crush':pike?'thrust':'cut',u);
   // Track a sidestep a little longer, then commit before the forward lunge.
   if(u<.38)a.yaw+=delta(a.yaw,target)*min(1,dt*5);
   if(u>.52&&u<.65){const leap=commander?min(a.hp<=273?260:124,max(0,d-40)*7):59;a.x+=sin(a.yaw)*dt*leap;a.z+=cos(a.yaw)*dt*leap}
   if(u>=.675&&!a.fired){
    a.fired=true;
    if(commander){
     const hit=front.sweep(a);
     if(hit&&h.protect<=0&&h.y<32){
      h.hp=max(0,h.hp-(hit===2?52:28));h.protect=.55;h.pain=1;shake=1;
      h.x+=sin(a.yaw)*14;h.z+=cos(a.yaw)*14;sound('hurt',.83);
     }
    }else if(d<range+11&&cos(a.yaw-target)>.5&&(aim!==h||h.protect<=0&&h.y<32)){
     const direct=d<range*.87&&cos(a.yaw-target)>.86;
     const dmg=Math.round(((front?a.boss:a.id===0)?52:strong?49:pike?31:25)*(direct?1:.53));
     if(aim!==h){front.harm(aim,dmg);return}
     h.hp=max(0,h.hp-dmg);h.protect=.55;h.pain=1;shake=.84;
     h.x+=x/d*10;h.z+=z/d*10;sound('hurt',.83);
    }
   }
   if(u>=1){a.mode='hunt';a.cool=(front&&a.boss&&a.hp<273?.65:1.16)+random()*.89;a.plan=0}
   return;
  }
  a.plan-=dt;
  if(a.plan<=0){
   a.plan=d>210?.26:.087+random()*.045;
   const waiting=front?front.engaged(aim):foes.reduce((n,q)=>n+(q.mode==='strike'),0);
   const ready=a.cool<=0&&(commander||waiting<3||aim.channel&&waiting<5);
   if(!ready&&a.kind===4&&d<81)a.cool=Math.max(.39,a.cool);
   if(ready&&d<range&&!aim.route){
    front?.commit(aim);front?.cry(a);
    a.mode='strike';a.timer=0;a.fired=false;a.yaw=target;return;
   }
   const angle=a.angle+.46*sin(clock*.8+a.id);
   const circle=aim.route?0:aim.channel?(ready?0:48):ready?(d>175&&a.kind===4?100:0):118+a.kind*7;
   const tx=x+sin(angle)*circle,tz=z+cos(angle)*circle,gap=hypot(tx,tz);
   const speed=min(gap*(aim.channel?3.1:2.4),(strong?77:a.kind===4?125:pike?82:97)*(front&&d>194?1.78:1));
   a.dx=tx/max(1,gap)*speed;a.dz=tz/max(1,gap)*speed;
   if(d<42){a.dx-=x/d*86;a.dz-=z/d*86}
   near(a.x,a.z,41,q=>{
    if(q===a||q.down)return;
    const u=a.x-q.x,v=a.z-q.z,r=hypot(u,v);
    if(r<39){const k=(39-r)*4/max(1,r);a.dx+=u*k;a.dz+=v*k}
   });
  }
  a.x+=a.dx*dt;a.z+=a.dz*dt;
  const speed=hypot(a.dx,a.dz);
  a.yaw+=delta(a.yaw,d>139&&speed>30?atan2(a.dx,a.dz):target)*min(1,dt*8);
  if(speed>20){a.walk=((a.walk||0)+dt*min(2.25,speed*.019))%1;clip(a,'run',a.walk)}
  else clip(a,a.kind===1?'guard':'idle',(clock*.7+a.id*.37)%1);
 }
 function bound(a){
  if(front){front.constrain(a);return}
  const r=hypot(a.x,a.z);if(r>535){a.x*=535/r;a.z*=535/r}
 }
 return {h,actors,foes,get kill(){return kill},get shake(){return shake},get focus(){return focusTime>0?focus:null},
 get hits(){return hits},get time(){return clock},
 snapshot(){return {clock,streak,line,expires,comboUntil,frozen,shake,hits,kill,h,foes}},
 restore(s){
  ({clock,streak,line,expires,comboUntil,frozen,shake,hits,kill}=s);
  buffer='';focus=null;focusTime=0;Object.assign(h,s.h);h.max=420;h.hp=min(h.hp,h.max);h.hold=0;h.sprint=0;h.running=false;h.wasJump=false;
  s.foes.forEach((v,i)=>{const a=foes[i],color=a.color;Object.assign(a,v);a.color=color.set(v.color);a.lastClip=null;delete a.cursor});
 },
 cancelInput(){buffer='';expires=0;h.sprint=0;h.running=false;h.wasJump=false},
 press(mode){
  if(!front){buffer=mode;expires=clock+.36;return}
  const special=mode==='quake'||mode==='homer';
  if(special&&h.meter<100)return;
  if(!special&&clock<=expires&&(buffer==='quake'||buffer==='homer'))return;
  // A full gauge press survives the rest of the current swing or landing.
  buffer=mode;expires=clock+(special?Math.max(.36,(h.attack?h.attack.len-h.attack.time:0)+.17,h.air?.96:0):.36)
 },
 tick(dt,keys,cam,holding,secured=false){
  if(frozen>0){
   if(!front){frozen-=dt;return}
   // Ease through impact instead of skipping animation, motion and AI.
   const portion=min(dt,frozen);frozen-=portion;dt-=portion*.35
  }
  clock+=dt;focusTime-=dt;shake*=Math.exp(-dt*10);
  h.pain=max(0,h.pain-2.86*dt);h.protect-=dt;
  index();
  if(!h.attack){
   if(keys.KeyJ&&!holding&&!h.air&&(!buffer||clock>expires)){buffer='tap';expires=clock+.36}
   if(clock>comboUntil)streak=0;
   h.hold=holding?h.hold+dt:0;
   if(buffer&&clock<=expires&&!h.air){
    if(buffer==='tap'){
     if(!streak||streak>=5){line=floor(random()*chains.length);streak=0}
     start(chains[line][streak++]);
    }else if(buffer==='charge'){streak=0;start('charge',1)}
    else if(h.meter>=100){streak=0;start(buffer)}
    buffer='';h.hold=0;
   }
  }
  h.moving=false;
  // A held run key changes locomotion only, never combo timing or reach.
  if(front){
   h.running=!!keys.Space;
   const previous=h.sprint||0;
   h.sprint=previous+(Number(h.running)-previous)*(1-Math.exp(-dt*16))
  }
  const pace=front?1+h.sprint*(240/168-1):1;
  const a=h.attack;
  if(a){
   a.time+=dt;const p=a.time/a.len;
   if((keys.KeyJ||keys.motionYaw!=null&&a.mode!=='charge')&&!a.charge&&a.mode!=='quake'&&a.mode!=='homer'){
    const dx=keys.axisX||(+!!keys.KeyD-!!keys.KeyA),dz=keys.axisZ||(+!!keys.KeyW-!!keys.KeyS);
    if(dx||dz){
     const angle=cam-atan2(dx,dz);
     if(keys.motionYaw!=null)h.moving=true;
     h.x+=sin(angle)*dt*84*pace;h.z+=cos(angle)*dt*84*pace;
     if(p<a.contact)h.yaw+=delta(h.yaw,angle)*min(1,dt*9)
    }
   }
   if(p>.16&&p<a.contact){h.x+=sin(h.yaw)*dt*60;h.z+=cos(h.yaw)*dt*60}
   if(!a.done&&p>=a.contact){if(!secured)impact(a);a.done=true}
   if(a.time>=a.len){h.attack=null;comboUntil=clock+.56}
  }else{
   const x=keys.axisX||(+!!keys.KeyD-!!keys.KeyA),z=keys.axisZ||(+!!keys.KeyW-!!keys.KeyS);
   if(x||z){
    const angle=cam-atan2(x,z),v=holding?63:168*pace;
    h.x+=sin(angle)*dt*v;h.z+=cos(angle)*dt*v;
    h.yaw+=delta(h.yaw,angle)*min(1,dt*15);h.moving=true;
   }
  }
  posture(h,clock);
  if(!secured)for(const q of foes)if(!q.gone){enemy(q,dt);bound(q)}
  bound(h);
 }};
}
