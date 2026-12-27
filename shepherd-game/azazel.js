// A compressed wilderness route for play. Yoma 67b describes a rugged
// cliff, without establishing modern coordinates or three historic wells.
export const peak={x:4630,z:2600};
export const stops=[[3980,620,-142],[3980,1360,-176],[4170,2050,-221]];
export const trail=[[1020,-120],[1680,420],[2780,660],[3640,530],
 ...stops.map(([x,z])=>[x,z]),[4250,2230],[4330,2430],[4500,2520],[peak.x,peak.z]];
const {sin,cos,abs,min,max,hypot}=Math;
const smooth=(lo,hi,v)=>{v=max(0,min(1,(v-lo)/(hi-lo)));return v*v*(3-2*v)};
const mix=(a,b,k)=>a+(b-a)*k;
export function summit(p){
 const x=p.x-peak.x,z=p.z-peak.z;
 return x<105&&x*x/52900+z*z/32400<1;
}
// Modify the actual height samples before building either terrain LOD.
// The west saddle is the walkable approach. The other side breaks into
// a steep east-facing scarp, with ledges separated by erosion channels.
export function ridge(x,z,y,grain,fold){
 if(x<3800||x>5340||z<320||z>3200)return y;
 const u=x-peak.x,v=z-peak.z;
 if(v>-960&&v<600&&u<710){
   const span=v-.18*u;
   const gully=abs(sin(span*.016+.6*fold+.23*sin(.041*span)));
   const edge=120-.00081*span*span+33*sin(span*.012)+17*cos(span*.038)+18*grain-51*gully**5;
   const d=u-edge;
   const back=smooth(-790,-330,u);
   const flank=1-smooth(146,535,abs(span+35)+25*fold);
   const crest=-20-.00045*min(u,0)**2-.00058*span*span+
      (10*grain+19*fold-23*gully**4)*smooth(44,262,hypot(u,v))-
      24*smooth(15,108,abs(u)+.28*abs(v));
   const split=1-.32*smooth(-18,46,d)-.51*smooth(32,101,d)-.17*smooth(88,225,d);
   const ridge=back*flank*split*smooth(3800,4000,x);
   y=mix(y,max(y,crest),ridge);
 }
 // Grade a narrow shoulder along the last ascent. Use the nearest
 // segment to avoid steps where the path bends, feathering into the rock.
 if(x<4590&&z>1750&&z<2720){
   let closest=Infinity,hill=y;
   const levels=[-221,-178,-102,-52];
   for(let i=0;i<3;i++){
     const [a,b]=trail[i+6],[c,d]=trail[i+7],ex=c-a,ez=d-b;
     const t=max(0,min(1,((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez)));
     const dist=hypot(x-a-ex*t,z-b-ez*t);
     if(dist<closest){closest=dist;hill=mix(levels[i],levels[i+1],t)}
   }
   y=mix(y,hill+4.5*grain,(1-smooth(67,192,closest))*(1-smooth(4370,4560,x)));
 }
 // Smooth only the drinking aprons. Leave enough room for sheep around
 // the trough, including the small per-save variation in well position.
 for(const [a,b,h] of stops){
   if(abs(x-a)>285||abs(z-b)>285)continue;
   const distance=hypot(x-a,z-b);
   y=mix(y,h+1.15*grain,(1-smooth(123,274,distance))*smooth(3800,3850,x));
 }
 return y;
}
