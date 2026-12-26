// One mono atlas, three 320ms slots per gait. Animal movement is authoritative,
// including mounts and follower AI. Never advance a sound loop on a timer.
const banks=new WeakMap();
export function loadTracks(ctx){
 if(!ctx||banks.has(ctx))return;
 const bank={voices:0,animals:new WeakMap(),next:[0,0,0,0],last:[-1,-1,-1,-1],due:[]};
 banks.set(ctx,bank);
 return fetch(new URL('./assets/audio/tracks-337.mp3',import.meta.url))
   .then(r=>{if(!r.ok)throw Error(String(r.status));return r.arrayBuffer()})
   .then(raw=>ctx.decodeAudioData(raw)).then(buffer=>{bank.buffer=buffer})
   .catch(()=>banks.delete(ctx));
}
function step(bank,actor,id,p,dt,time){
 if(!actor?.visible||!actor.parent||actor.userData?.hp<=0||actor.userData?.safeHold||actor.userData?.grounded===false)return;
 const q=actor.position,dx=q.x-p.x,dz=q.z-p.z;
 const range=id===2?830:id===1?620:485;
 const d2=dx*dx+dz*dz+(q.y-p.y)**2;
 if(d2>range*range)return;
 let s=bank.animals.get(actor);
 if(!s){s={x:q.x,z:q.z,t:time,travel:0};bank.animals.set(actor,s);return}
 const dist=Math.hypot(q.x-s.x,q.z-s.z),gap=time-s.t;
 s.x=q.x;s.z=q.z;s.t=time;
 if(dist<dt*6||gap>.20||dist>dt*620+3){s.travel=0;return}
 const speed=dist/dt;
 const fast=id===1?speed>210:id===2?(speed>42&&d2<265**2||speed>100):speed>95;
 const stride=id===1?(fast?91:52):id===2?(fast?24:30):id===3?27:(fast?32:24);
 s.travel+=dist;
 if(s.travel<stride)return;
 s.travel%=stride;
 if(time<bank.next[id])return;
 const group=id===3?(fast?5:4):2*id+Number(fast);
 const strength=(1-Math.sqrt(d2)/range)**1.6;
 const level=strength*(id===0?(fast?.081:.058):id===1?(fast?.145:.112):id===3?.045:fast?.174:.073);
 if(level<.005||bank.due[id]?.level>=level)return;
 s.dx=dx;s.dz=dz;s.level=level;s.group=group;s.fast=fast;
 s.rate=(actor.userData?.type==='bear'?.79:actor.userData?.type==='lion'?.88:1);
 bank.due[id]=s;
}
const order=[2,1,0,3];
export function terrainFootfalls(ctx,out,world,dt,yaw){
 const b=banks.get(ctx);
 if(!b?.buffer||!out||ctx.state!=='running'||dt<=0||world.tunnel||world.insideLoom)return;
 const p=world.player.position,t=ctx.currentTime;
 b.due.length=0;
 for(const a of world.enemies)if(a.userData.type!=='bandit')step(b,a,2,p,dt,t);
 step(b,world.camel,1,p,dt,t);step(b,world.dog,3,p,dt,t);
 if(!world.boarded&&!world.northernPen)for(const a of world.sheep)step(b,a,0,p,dt,t);
 for(const id of order){
   const s=b.due[id];if(!s||b.voices>=4)continue;
   const index=b.last[id]=(b.last[id]+1+Number(Math.random()>.5))%3;
   b.next[id]=t+(id===0?(s.fast?.125:.18):id===3?.205:.115);
   const src=ctx.createBufferSource(),vol=ctx.createGain(),pan=ctx.createStereoPanner?.();
   src.buffer=b.buffer;src.playbackRate.value=s.rate*(.934+.132*Math.random());
   vol.gain.value=s.level;
   src.connect(vol);
   if(pan){
     pan.pan.value=Math.max(-.82,Math.min(.82,(s.dx*Math.cos(yaw)-s.dz*Math.sin(yaw))/320));
     vol.connect(pan).connect(out);
   }else vol.connect(out);
   b.voices++;
   src.onended=()=>{b.voices--;src.disconnect();vol.disconnect();pan?.disconnect()};
   src.start(t,(s.group*3+index)*.32,.31);
 }
}
