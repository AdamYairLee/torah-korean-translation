import * as T from './three.module.js';
const {min,max,sin,cos,PI,abs}=Math;
// Closed sections from a hand-cut cross section. The narrow ring at either
// end forms a worn bevel. Longitudinal UVs reflect the real plank length.
export function timber(w,h,d,seed,bend=null){
 const dims=[w,h,d],long=w>=h&&w>=d?0:h>=d?1:2;
 const length=dims[long],u=dims[(long+1)%3]*.5,v=dims[(long+2)%3]*.5;
 const e=min(.62,u*.38,v*.38),joints=bend?16:3;
 const face=[[-u+e,-v],[u-e,-v],[u,-v+e],[u,v-e],[u-e,v],[-u+e,v],[-u,v-e],[-u,-v+e]];
 const p=[],uv=[],idx=[];
 const add=(x,y,z,s,t)=>{
  const point=long===0?[z,x,y]:long===1?[y,z,x]:[x,y,z];
  if(bend)bend(point);
  p.push(...point);uv.push(s,t)
 };
 const levels=joints+3;
 for(let i=0;i<levels;i++){
  const end=i===0||i===levels-1;
  const z=end?(i===0?0:length):e+(length-2*e)*(i-1)/joints;
  const cut=end?.88:1;
  let across=0;
  for(let k=0;k<=8;k++){
   const [a,b]=face[k%8],prev=face[(k+7)%8];
   if(k)across+=Math.hypot(a-prev[0],b-prev[1]);
   const split=e*.17*sin(seed+k%8*5.4+i*3.5);
   add(a*cut+split,b*cut+.13*e*cos(seed+i*2.47)+split,z-length*.5,z/45+seed,across/18+seed*.4);
   if(i&&k){const n=i*9+k;idx.push(n-10,n-9,n,n-10,n,n-1)}
  }
 }
 for(const j of [0,1]){
  const n=p.length/3;
  for(const [a,b] of face)add(a*.88,b*.88,(j-.5)*length,a/15,b/15);
  for(let k=1;k<7;k++)idx.push(n,n+k+1-j,n+k+j)
 }
 return mesh(p,uv,idx)
}
function mesh(pos,uv,indices){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
 g.computeVertexNormals();return g
}
// Tapered sapwood, stave handles and hewn stakes. Local y is the shaft.
export function spindle(r1,r2,len,seed,metal=false){
 const p=[],uv=[],idx=[],rings=metal?[0,.09,.89,1]:[0,.12,.49,.87,1],n=8;
 for(let j=0;j<rings.length;j++)for(let k=0;k<=n;k++){
  const a=k/n*PI*2,l=rings[j];
  const radius=(r1+(r2-r1)*l)*(j===0||j===rings.length-1?.89:1)*
    (1+(metal?.008:.054)*sin(a*3+seed+2*l));
  p.push(radius*sin(a),len*(l-.5),radius*cos(a));
  uv.push(k/n+seed,len*l/34);
  if(k&&j){const b=j*(n+1)+k;idx.push(b-n-2,b-n-1,b,b-n-2,b,b-1)}
 }
 const at=(rings.length-1)*(n+1);
 for(let k=1;k<n-1;k++)idx.push(0,k+1,k,at,at+k,at+k+1);
 return mesh(p,uv,idx)
}
// One bent felloe per joint. The wheel rim follows the axle, each spoke has
// a tenon and an iron fastener. No front-facing decorative wheel decals.
export function felloe(start,end,inner,outer,depth,steps){
 const p=[],uv=[],idx=[];
 for(let i=0;i<=steps;i++){
  const t=i/steps,a=start+(end-start)*t;
  for(const [j,[x,r]] of [[-depth,inner],[depth,inner],[depth,outer],[-depth,outer],[-depth,inner]].entries()){
   p.push(x,r*cos(a),r*sin(a));uv.push(a*1.1,j*.25);
   if(i&&j){const b=5*i+j;idx.push(b-6,b-5,b,b-6,b,b-1)}
  }
 }
 const b=steps*5;idx.push(0,2,1,0,3,2,b,b+1,b+2,b,b+2,b+3);
 return mesh(p,uv,idx)
}
// Sculpted fired-clay water amphora. Two swept grips join lip and shoulder.
export function amphora(add,x,y,z,k=1){
 const points=[[0,0],[2,.5],[4,5],[6.1,12],[6,15],[4.5,18],[2.7,19],[2.4,22],[3.2,22.4],[3.25,23.4],[2.1,23.4],[2,21.4],[0,20.7]];
 const turn=(profile,color)=>add(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a*k,b*k)),16).translate(x,y,z),color,'clay');
 turn(points,0xd07a48);
 for(const h of [12.5,14.3])turn([[6.13,h],[6.13,h+.55]],0x643228);
 for(const side of [-1,1]){
  const curve=new T.CatmullRomCurve3([[2.4,21],[5,22],[7,20],[5.3,16]].map(([a,b])=>new T.Vector3(x+side*k*a,y+b*k,z)));
  add(new T.TubeGeometry(curve,8,.7*k,5),0xb76638,'clay')
 }
}
export function lash(add,x,y,z,r,turns=3){
 const path=Array.from({length:turns*10+1},(_,j)=>{
  const a=j*PI/5;return new T.Vector3(x+r*sin(a),y+.11*j,z+r*cos(a))
 });
 add(new T.TubeGeometry(new T.CatmullRomCurve3(path),turns*10,.64,5),0xd8bb80,'linen')
}
