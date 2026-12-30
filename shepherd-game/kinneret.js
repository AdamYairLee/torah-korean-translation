import {slopes} from './galileeDem.js?v=3.41.0';
const {min,max,abs,sin,cos,hypot,floor}=Math;
const blend=(a,b,f)=>a+(b-a)*f;
export function ease(x,a,b){const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)}
export const surface=(-208-715)*1.28;
// The crossing shares one footprint with collision, water, AI and both maps.
export const bridge={x:9396,z:-30840,halfWidth:96,halfLength:288};
export const deckRise=u=>54-47*(u/bridge.halfLength)**2;
// Keep the previous ford to the north open. The inlet shares the outlet's
// stonework and collision profile at three quarters of the original scale.
export const inlet={x:Math.round(upper(-36810)),z:-36810,halfWidth:72,halfLength:216};
export const crossings=[bridge,inlet];
export const nearestBridge=z=>z<(inlet.z+bridge.z)*.5?inlet:bridge;
export function onBridge(x,z,pad=0){
 const b=nearestBridge(z);
 return abs(z-b.z)<=b.halfWidth+pad&&abs(x-b.x)<=b.halfLength+pad;
}
export const lakeName='키네레트(갈릴리) 호수';
// W/E samples from the water-level contour, smoothed over the river mouths.
// Game projection centred on 35.58 E. The inlet and outlet remain continuous.
const rows=[
 [31110,9340,9510],[31200,9180,9760],[31360,9160,9970],[31530,9080,10137],
 [31750,9060,10390],[31960,9085,10488],[32190,9045,10612],[32450,8940,10680],
 [32700,8830,10714],[32920,8750,10734],[33180,8660,10776],[33380,8590,10726],
 [33670,8435,10751],[33942,8240,10860],[34138,7970,10896],[34380,7790,10948],
 [34670,7740,10922],[34940,7900,11015],[35100,8030,10985],[35350,8220,10858],
 [35580,8375,10916],[35730,8620,10800],[35855,8960,10750],[36085,9255,10665],
 [36220,9430,10300],[36380,9735,10160],[36500,9885,9985]
];
export function edges(z){
 const v=-z;
 let lo=0,hi=rows.length-1;
 while(hi-lo>1){const k=(hi+lo)>>1;if(rows[k][0]>v)hi=k;else lo=k}
 const a=rows[lo],b=rows[hi],f=min(1,max(0,(v-a[0])/(b[0]-a[0])));
 const wr=blend(a[1],b[1],f),er=blend(a[2],b[2],f);
 return {left:wr+16*sin(.019*z)+9*sin(.046*z),right:er+24*sin(z*.015)+9*sin(z*.034)};
}
export function upper(z){
 const u=-z-36200;
 return 9795+118*sin(u*.0031)+50*sin(u*.0067)+.15*u;
}
export function distance(x,z){
 const {left,right}=edges(z);
 const side=max(left-x,x-right);
 const lake=max(side,z+31110,-36500-z);
 const inlet=max(abs(x-upper(z))-115-110*(1-ease(-z,36230,36730)),z+35920);
 const tail=max(abs(x-9380)-173,-z-31540);
 return min(lake,inlet,tail);
}
export const beach=(x,z)=>z< -31100&&z> -33100&&x>9700;
export const zone=(x,z)=>z< -31135&&z>=-37160&&distance(x,z)<360;
export const ports=[
 {name:'티베리야',x:7850,z:-33270,rx:493,rz:422,id:4,pen:[205,-145,.9],gates:[0,4,8,12]},
 {name:'그슈르',x:10670,z:-36660,rx:320,rz:257,id:5,pen:[104,-137,.69],gates:[4,12]}
];
export const cliff={name:'아르벨 산',x:7210,z:-34650},job={name:'이요브의 샘물',x:8600,z:-35710};
export const places=[...ports,cliff,job,{name:'야르덴 강 상류',x:9850,z:-36330},{name:'골란고원',x:13210,z:-35150},{name:'카쯔린',x:13740,z:-36790}];
export function region(x,z){
 if(z> -29710)return;
 for(const q of ports)if(hypot((x-q.x)/q.rx,(z-q.z)/q.rz)<1.14)return q.name;
 if(hypot(x-cliff.x,z-cliff.z)<420)return cliff.name;
 if(hypot(x-job.x,z-job.z)<193)return job.name;
 if(z< -36110&&abs(x-upper(z))<230)return places[4].name;
 // A narrow dry foreshore keeps the lake name. The walkable rise above
 // it belongs to the Golan foothills, below the closed plateau.
 if(z< -31480&&z> -36110&&x>edges(z).right+108)return places[5].name;
 if(z< -31100&&distance(x,z)<430)return lakeName;
 return distance(x,z)<80?'야르덴 강':'갈릴리 산지';
}
// Open small shore meadows on either side of the two crossings.
// Keep the original coast, the race lane and the upper plateau intact.
export const pastures=[
 [8390,-31520],[7300,-34050],[8990,-36590],
 [10670,-31360],[11385,-33130],[11580,-34670]
];
export function height(x,z,prior){
 const i=min(149.999,max(0,(x-2500)/95)),j=min(124.999,max(0,(-z-29000)/95));
 const k=floor(i)+151*floor(j),f=i%1;
 const alt=5*(blend(blend(slopes.charCodeAt(k),slopes.charCodeAt(k+1),f),
  blend(slopes.charCodeAt(k+151),slopes.charCodeAt(k+152),f),j%1)-256);
 const n=sin(.009*x+.004*z)*cos(.012*z)+.47*sin(.019*z-.012*x)+.24*cos(.029*x+.037*z);
 let h=max(19,(alt+208)*1.16)+13*n;
 // The steep, north-facing Arbel scarp and its gentler southern approach.
 const dx=x-cliff.x,dz=z-cliff.z;
 const lip=dz+.35*dx+22*n;
 const ridge=486-abs(dx)*.24-abs(dz)*.41-355*(1-ease(lip,-117,-30));
 h=blend(h,max(34,ridge+8*n),1-ease(hypot(dx,dz),215,630));
 const plateau=ease(x+130*n,11450,13130);
 h=blend(h,672+210*ease(-z,31300,39300)+31*n+.12*(h-580),plateau);
 const d=distance(x,z);
 const shelf=7+.059*max(d,0)+3*n;
 h=blend(shelf,h,ease(d,190,625));
 for(const a of ports){
  const r=hypot((x-a.x)/a.rx,(z-a.z)/a.rz);
  if(r<1.68)h=blend(16,h,ease(r,1.16,1.68));
  if(a.id===4&&z>a.z){
   // Preserve clearance for the approach camera behind the southern entrance.
   h=blend(h,16,(1-ease(abs(x-a.x),81,254))*(1-ease(z-a.z,548,1010)));
  }
  // Preserve a continuous, gently graded approach between the old quay and smaller gate.
  if(a.id===5&&z>a.z){
   const trail=(1-ease(abs(x-a.x),76,188))*ease(z-a.z,170,250)*(1-ease(z-a.z,380,525));
   h=blend(h,16,trail);
  }
 }
 if(d>190&&z< -30800){
   for(const [px,pz] of pastures){
    if(abs(z-pz)>620||abs(x-px)>620)continue;
    const r=hypot(x-px,z-pz);
    if(r>=620)continue;
    const meadow=24+.014*(x-px)*(px>9900?1:-1)+.7*n;
    h=blend(h,meadow,(1-ease(r,379,620))*ease(d,190,245));
   }
 }
 // Smooth wading shelf, then a deeper, off-centre northern basin.
 const abyss=1-ease(hypot((x-9540)/1290,(z+34650)/2360),0,1);
 let bed=-.36*min(98,-d)-(61+170*abyss)*ease(-d,98,790);
 // Ford upstream of the port so the flock can walk around either shore.
 if(z< -36730)bed=max(bed,-5-34*ease(abs(z+36950),90,210));
 const bank=blend(d*.145,h,ease(d,25,130));
 const y=surface+(d<=0?bed:bank);
 return blend(prior,y,ease(-z,29520,31050)*ease(x,2600,5100));
}
export function range(z,river){
 if(z> -29600)return [-3720,river];
 const e=edges(z),north=ease(-z,29600,31260);
 const arbel=1-ease(abs(z+34650),180,700);
 // Keep the full Harod plain and the western approach open through
 // Arbel. Beyond its latitude only the ridge and the lakeshore are playable.
 const west=z>=cliff.z ? -3720 : min(e.left-283-910*arbel,blend(8110,8520,ease(-z,35400,36140)));
 let east=max(e.right+315,11210*ease(-z,35550,36100));
 // Retain the plateau boundary between clearings.
 for(let i=3;i<pastures.length;i++){
  const [px,pz]=pastures[i],dz=abs(z-pz);
  if(dz<590)east=blend(east,max(east,px+426),1-ease(dz,392,590));
 }
 // Enough level ground for the entire flock to clear the eastern
 // abutment and turn north. The lower Jordan crossing limit stays intact.
 const bank=blend(river,east,north);
 const landing=1-ease(abs(z-bridge.z),220,560);
 return [west,blend(bank,max(bank,bridge.x+645),landing)];
}
// Both piers use the same local axes, u extending towards deep water.
export const piers=[{x:8550,z:-33270,angle:0},{x:10670,z:-36111,angle:-Math.PI/2}];
export function onPier(x,z){
 return x>=8550&&x<=8780&&abs(z+33270)<=27||z>=-36111&&z<=-35881&&abs(x-10670)<=27;
}
