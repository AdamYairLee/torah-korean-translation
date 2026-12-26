// Gate coordinates are horizontal targets. Heights come from the playable floors.
export const purses=[[10,5,2],[15,8,3],[25,12,5],[35,18,8],[50,25,10]];
export const routes=[
 [[0,2640],[-130,2432],[-146,2131],[-158,1780],[-445,1628],[-470,1369],[-184,1136],[0,980]],
 [[0,2640],[145,2448],[161,2150],[156,1797],[435,1852],[486,1489],[350,1485],[196,1488],[0,1310]],
 [[340,2040],[435,1852],[486,1489],[350,1485],[196,1488],[210,1116],[502,1140],[508,791],[554,491],[515,167],[695,0],[765,-116]],
 [[0,2640],[145,2448],[161,2150],[156,1797],[196,1488],[350,1485],[486,1489],[502,1140],[508,791],[771,581],[783,252],[693,50],[765,-116]],
 [[-395,-130],[-509,171],[-799,275],[-880,80],[-850,-335],[-935,-491],[-925,-915],[-969,-950],[-996,-700],[-1015,-317],[-1016,-120],[-1012,68],[-988,450],[-947,832]],
 [[-395,-130],[-509,171],[-478,460],[-783,628],[-988,450],[-1012,68],[-1016,-120],[-1015,-317],[-996,-700],[-969,-950]],
 [[0,2640],[-130,2432],[-146,2131],[-158,1780],[-162,1442],[-184,1136],[-218,802],[-184,478],[-186,192],[-365,0],[-427,-360],[-420,-675],[0,-720]],
 [[0,2640],[145,2448],[161,2150],[156,1797],[196,1488],[210,1116],[180,787],[215,526],[192,225],[350,0],[415,-360],[428,-680],[0,-720]],
 [[0,2640],[145,2448],[161,2150],[156,1797],[196,1488],[350,1485],[486,1489],[502,1140],[508,791],[771,581],[783,252],[932,333],[983,-42],[725,-125],[551,-510],[415,-684],[0,-720],[-425,-650],[-810,-515],[-1015,-317],[-1016,-120],[-1012,68],[-988,450],[-783,628],[-735,974],[-537,1155],[-470,1369],[-445,1628],[-432,2033],[-403,2340],[-130,2432],[0,2640]],
 [[0,2640],[145,2448],[419,2444],[498,2185],[435,1852],[486,1489],[350,1485],[196,1488],[210,1116],[502,1140],[508,791],[554,491],[932,333],[983,-42],[725,-125],[551,-510],[415,-684],[0,-720],[-425,-650],[-810,-515],[-1015,-317],[-1016,-120],[-1012,68],[-988,450],[-783,628],[-735,974],[-537,1155],[-470,1369],[-162,1442],[-158,1780],[-146,2131],[-130,2432],[0,2640]]
];
export const lanes=[-20,-60,20,60];
export const key=(a,b)=>a.join()+':'+b.join();
// Shared by the offline planner and live rivals. Trials use the same collision
// sweeps, gravity, grab window and step heights as the player, fixed at 60Hz.
export function steer(body,a,b,plan,state,env){
 const [bend,look,speed]=plan,p=body.position;
 const dx=b[0]-p.x,dz=b[1]-p.z,d=Math.hypot(dx,dz);
 const lx=b[0]-a[0],lz=b[1]-a[1],length=Math.hypot(lx,lz);
 const offset=bend*Math.sin(Math.PI*Math.min(1,d/length));
 const move=state.move.set(dx-offset*lz/length,0,dz+offset*lx/length).normalize().multiplyScalar(Math.min(speed/60,d));
 const far=state.far.copy(move).normalize().multiplyScalar(look).add(p);
 const x=p.x,z=p.z,h=p.y;
 const jump=a[0]!==-935&&body.userData.grounded&&d>14&&(state.stop>1||env.solid(far,13)||env.surface(far.x,far.z,h+10)<h-env.pt-25);
 // A mistimed takeoff bumps the obstacle and drops the runner back
 // to the launch surface. Retry the same jump after regaining footing.
 if(jump&&state.miss){
  state.miss=false;state.recover=true;
  env.vertical(body,1/60,true);
  return true;
 }
 env.sweep(body,move);
 env.vertical(body,1/60,jump);
 state.stop=Math.hypot(p.x-x,p.z-z)<.01?state.stop+1:0;
 return jump;
}

export function chooseLine(plans,id,random=Math.random) {
  const safe=plans.filter(p=>p[6]<35);
  const list=id===1&&safe.length?safe:plans;
  // Early launches with a big drop or a long recovery are a missed landing.
  if(random()<[0,.025,.13,.085][id]){
    const slip=plans.find(p=>p[6]>38||p[4]>1&&p[5]>0);
    if(slip)return slip;
  }
  const cut=random()<[0,.18,.61,.86][id];
  if(cut)return list[0];
  const steady=list.filter(p=>p[3]<list[0][3]*1.4+24);
  return steady[Math.floor(random()*steady.length)];
}

export function award(log,course,place,respect){
  const mask=1<<course, repeat=!!(log.done&mask), firstWin=place===1&&!(log.won&mask);
  const pay=purses[course][place-1]||0;
  const coins=repeat?Math.round(pay*.3):pay;
  const gain=firstWin?Math.min(100-respect,course+1):0;
  log.done|=mask;
  if(firstWin)log.won|=mask;
  return {coins,gain,repeat};
}
