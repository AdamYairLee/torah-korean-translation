import * as north from "./north.js?v=3.42.0";
import * as rift from "./rift.js?v=3.40.0";
import {waystone} from "./waystone.js?v=3.41.0";
// Jerusalem, schematic early eastern-ridge city. North = -Z, east = +X.
// Deliberately compressed game units, not survey metres. Valley topology:
// IAA Hadashot Arkheologiyot 125 (id 4343) and 134 (id 26253), Silwan.
// Gihon: City of David eastern slope, IAA Jerusalem Area U. The western
// hill's later name, Mount Zion, is deliberately not projected backwards.
import * as T from "./three.module.js";
import {stoneNoise as noise} from "./limestone.js?v=3.4.0";
export const HALF=3800, CELLS=240, court=460;
export const spring={x:1220,z:760,r:186}, pool={x:-690,z:2910,r:270};
const {smoothstep:s,lerp:mix,clamp}=T.MathUtils;
const {sin,cos,abs}=Math;
const bell=a=>Math.exp(-a*a);
export const kidron=z=>1450-160*s(z,-1800,600)-485*s(z,1200,3370)+42*sin(z*.0021)+
  740*s(z,3350,4150);
export const central=z=>-1275-48*cos(z*.002)+610*s(z,0,3000)-110*s(z,450,1500)*(1-s(z,2120,2840));
export const road=z=>z<0 ? -72*s(-z,3010,3420)+174*s(-z,3370,3920)
  : -48*s(z,3010,3430)+138*s(z,3430,3870);
export const markers=[{z:-3590,side:-1,lines:["쇼므론","키네레트(갈릴리) 호수"]},
                      {z:3590,side:1,lines:["베이트 렉헴"]}];
for(const m of markers) m.x=road(m.z)+m.side*188;
function hinnom(x,z) {
  // The bend around the SW hill opens towards En Rogel.
  const u=(x+820)/2450,v=(z-680)/2770;
  if(u>0) return abs(z-(3450+75*sin(x*.002)))/1.1;
  if(v<0) return abs(x+3270-50*sin((z-680)*.002));
  return abs(Math.hypot(u,v)-1)*2550;
}
function channels(x,z){
  const tail=abs(z-(2910+430*s(x,-690,820)));
  const tyro=Math.min(Math.hypot(Math.max(0,x-800,-690-x),tail),
    Math.hypot(x-central(z),Math.max(0,z-2910)));
  return [abs(x-kidron(z)),tyro,hinnom(x,z)];
}
export function district(x,z) {
  if(z< -3800)return north.district(x,z);
  if(x>=HALF)return rift.district(x,z);
  if(nearCave(x,z,64)) return "실완 동굴";
  if(Math.hypot(x-spring.x,z-spring.z)<240) return "기혼 샘";
  if(Math.hypot(x-pool.x,z-pool.z)<275) return "쉴로악흐";
  const [k,t,h]=channels(x,z);
  if(h<240 && x<800) return "히놈 골짜기";
  if(k<265) return "키드론 골짜기";
  if(t<235) return "티로포이온 골짜기";
  if(x>1710 && z<2320) return "올리브산";
  if(x<central(z) && x>-3140 && z<2660) return "서쪽 언덕";
  return "예루샬라임 주변 광야";
}
// The Silwan slope is on the eastern bank, looking west over the valley.
// Snap each opening to the terrain grid so the tunnel shares its lip
// vertices with the hill. West is the open side.
const unit=2*HALF/CELLS;
export const caves=[[56,41,70],[50,61,2],[45,80,-32]].map(([i,j,y])=>({
  x:i*unit,z:j*unit,y,mouth:(i-3)*unit,lip:(i-2)*unit,r:3*unit,
  col:i-3+CELLS/2,row:j+CELLS/2,depth:7*unit,
}));
export function passage(x,z) {
  if(x<1250 || x>1950 || z<1170 || z>2650) return;
  return caves.find(c=>x>=c.mouth && x<=c.mouth+c.depth && abs(z-c.z)<=c.r);
}
export function cutCell(i,j){
  return caves.some(c=>i===c.col && j>=c.row-3 && j<c.row+3);
}
export function nearCave(x,z,pad=0) {
  return caves.some(c=>abs(x-c.x)<181+pad && abs(z-c.z)<163+pad);
}
export const inCourt=(x,z,pad=0)=>abs(x-70)<=656+pad && abs(z+2050)<=526+pad;
export const cropRuns=[[-1000,-360],[1270,1730],[1800,2250]];
export function cropAt(x,z) {
  const band=cropRuns.findIndex(([a,b])=>a<=z && z<=b);
  if(band<0) return 0;
  const d=kidron(z)-x;
  return d>44 && d<183 ? 1+band%2 : 0;
}
export function reserved(x,z,r=0) {
  return inCourt(x,z,r) || nearCave(x,z,r) || cropAt(x,z)>0 || (abs(z)>2860 && abs(x-road(z))<270+r) ||
    Math.hypot(x-spring.x,z-spring.z)<216+r ||
    Math.hypot(x-pool.x,z-pool.z)<285+r;
}
function elevation(x,z) {
  const [k,t,h]=channels(x,z);
  const eastern= x>0;
  const slope=clamp((z+1530)/4530,0,1);
  // A continuously falling axial grade with short, shallower landings.
  const crest=court-434*slope+4*sin(10*Math.PI*slope);
  const wav=16*sin(.006*x+.002*z)+12*cos(.005*z-.003*x)+6*sin(.014*x)*cos(.011*z);
  const low=-78+228*s(-z,-3050,2650);
  const west=290+126*bell((z-80)/1960)+wav+42*cos(x*.006+sin(z*.004));
  const olives=90+325*bell((z+850)/2050)+wav+24*cos(z*.004);
  let y=crest;
  if(eastern) {
    const v=kidron(z);
    const foot=low-22;
    if(x<v) y=mix(crest,foot,s(x,v-780,v));
    else y=mix(foot,olives,s(x,v,v+1110));
    y-=228*s(x,2560,4050)+86*s(z,1050,3580)*s(x,1750,2620)*(1-s(x,3150,3800));
    y+=16*sin(.014*x+.006*z)*s(x,1540,2400);
  } else {
    const v=central(z),base=low+26;
    y=x>v ? mix(crest,base,s(-x,-v-660,-v)) : mix(base,west,s(v-x,0,880));
    const depth=-52+265*s(-z,-3000,2200);
    y=mix(depth,y,s(h,20,780)+(1-s(h,20,780))*s(x,-500,0));
  }
  y+=s(abs(x),200,760)*(1-s(abs(x),960,1440))*wav*.39;
  // Bring tributaries together below Siloam and keep a gentle ford
  // on the approach to Bethlehem. Both banks taper into the same bed.
  if(z>2300) {
    const floor=-65+6*sin(x*.006)+10*s(-x,0,1250);
    const bed=Math.min(t,h+Math.max(0,x-740));
    y=mix(y,Math.min(floor,y),s(z,2300,2850)*(1-s(bed,15,440)));
    const south=-52+22*sin(.005*x)+wav+120*s(-x,1820,3540);
    y=mix(y,south,s(z,3280,3840)*(1-s(x,990,1840)));
    const ford=26-77*s(z,3000,3410)+73*s(z,3420,3910);
    y=mix(y,ford,(1-s(abs(x-road(z)),120,540))*s(z,2740,3000));
  }
  if(z<-2780) y=mix(y,crest-115*s(-z,3050,3800)+wav*.4,s(-z,2780,3540)*(1-s(abs(x),450,1480)));
  // Level forecourt and blend outwards on all sides, including the bypass.
  const apron=Math.hypot(Math.max(0,abs(x-70)-650),Math.max(0,abs(z+2050)-520));
  y=mix(court,y,s(apron,22,560));
  // Terraces for both waterworks. The pool is recessed within its stone rim.
  const dx=abs(x-pool.x), dz=abs(z-pool.z);
  y=mix(-22-16*(1-s(Math.max(dx-145,dz-105),-25,15)),y,
    s(Math.hypot(Math.max(0,dx-176),Math.max(0,dz-136)),30,320));
  y=mix(37,y,s(Math.hypot(x-spring.x,z-spring.z),174,395));
  // Level the trading area, gate landing and pen without flattening the ravine.
  y=mix(29,y,s(Math.hypot(Math.max(0,abs(x-40)-290),Math.max(0,abs(z-2990)-242)),20,260));
  // Incised drainage and eroded beds on the outer slopes. Fade out before
  // the city foundations, the approach roads and the cultivated valley.
  const relief=s(abs(x),1680,2490)*s(k,260,550)*s(h,110,415);
  if(relief){
    const fold=noise(x*.0026,z*.003,17);
    const branch=noise(x*.005,z*.005,31);
    const channel=abs(noise(x*.0017+branch*.22,z*.0027+fold*.27,2));
    const bed=y*.108+fold*2.3+branch;
    const groove=abs(noise(x*.0015+.29*fold,z*.0018+.21*branch,112));
    // Ease gullies into the sandy approach and the northern pass.
    y+=relief*(1-s(abs(z),2130,2860))*s(abs(x),2280,3090)*(21*fold-43*(1-s(groove,.02,.26))+6*Math.tanh(2*sin(bed*.67)));
    y+=relief*(43*fold+15*branch+7*noise(x*.012,z*.014,21)
      +18*channel-26*bell(5*channel)+3.6*Math.tanh(2.7*sin(bed)));
  }
  // A single winding scarp behind the recesses, with a continuous
  // shoulder towards the upper olive slope instead of three isolated caps.
  if(x>1060&&z>750&&z<3180){
    const axis=1678-.282*(z-1298)+42*sin(.0105*z)+23*noise(x*.004,z*.009,2);
    const dx=x-axis;
    const band=s(z,750,1260)*(1-s(z,2610,3180));
    const rise=s(dx,-95,187);
    const ledge=196-.079*(z-1300)+55*s(dx,105,467)+21*sin(z*.0086)+
      26*noise(x*.004,z*.004,7)+9*noise(x*.015,z*.014,65);
    y=mix(y,Math.max(y,ledge),rise*band*(1-s(dx,458,1035)));
  }
  for(const cave of caves) {
    const dx=x-cave.mouth, dz=abs(z-cave.z);
    if(dx< -280 || dx>590 || dz>410)continue;
    const ledge=s(dx,0,unit);
    const crown=1-s(dz,33,144);
    const crest=cave.y+130+15*crown+19*s(dx,unit,224)+
      8*noise(x*.014,z*.015,2)+5*sin(z*.031+dx*.016);
    const rock=mix(cave.y,crest,ledge);
    const flank=s(dz,cave.r,257);
    const weight=(1-s(dz,cave.r,289+45*sin(dx*.012)))*s(dx,-270,-75)*(1-s(dx,240,572));
    y=mix(y,mix(rock,cave.y+134*s(dx,-81,144),flank),weight);
  }
  return y;
}
// Use exactly the same diagonals as PlaneGeometry. No expensive procedural
// noise, river-distance or spline calculations per actor during gameplay.
const stride=CELLS+1, field=new Float32Array(stride*stride);
const spacing=2*HALF/CELLS;
for(let j=0;j<=CELLS;j++) for(let i=0;i<=CELLS;i++)
  field[j*stride+i]=elevation(i*spacing-HALF,j*spacing-HALF);
export function ground(x,z){
  if(z< -3800)return north.height(x,z,ground);
  if(x>HALF)return rift.floor(x,z);
  const a=clamp((x+HALF)/spacing,0,CELLS),b=clamp((z+HALF)/spacing,0,CELLS);
  const i=Math.min(CELLS-1,Math.floor(a)),j=Math.min(CELLS-1,Math.floor(b));
  const u=a-i,v=b-j,m=j*stride+i;
  return u+v<=1 ? field[m]*(1-u-v)+field[m+1]*u+field[m+stride]*v
    : field[m+1]*(1-v)+field[m+stride]*(1-u)+field[m+stride+1]*(u+v-1);
}
const chalk=new T.Color(0xe9cfaa),lichen=new T.Color(0x859957),shale=new T.Color(0x9a7457),
  dry=new T.Color(0xe5c394),dust=new T.Color(0xf4d6a2),rut=new T.Color(0x996942);
export function surfaceTint(color,x,z) {
  const [k,t,h]=channels(x,z);
  const wash=Math.min(k,t,h+Math.max(0,x-800));
  const grain=noise(x*.0091,z*.0071,125)+.6*noise(x*.0026,z*.0029,83);
  const moisture=1-s(wash,45,220);
  const steep=Math.hypot(ground(x+18,z)-ground(x-18,z),ground(x,z+18)-ground(x,z-18))/36;
  color.lerp(chalk,.63*s(x,1500,3300)*s(z,200,2900));
  color.lerp(lichen,.46*(1-s(abs(x+2140),480,1100))*(1-s(z,1220,2810)));
  color.lerp(lichen,.34*bell((x-2430)/520)*(1-s(z,1100,2260)));
  color.lerp(shale,.47*s(steep,.22,.78));
  color.lerp(lichen,moisture*(.47+grain*.13)).lerp(dry,.72*(1-s(wash,5,56)));
  color.multiplyScalar(1+.06*grain+.063*noise(x*.0061,z*.0054,98)*s(steep,.24,.72));
  const patch=noise(x*.005,z*.005,5)+.48*noise(x*.014,z*.014,5);
  const groves=bell((x-2010)/595)*(1-s(z,1040,2560));
  color.lerp(lichen,.95*groves*s(patch,-1.1,.34));
  color.lerp(chalk,s(abs(x),1610,2570)*(.43+.24*patch)*(1-.86*groves));
  const concave=ground(x+48,z)+ground(x-48,z)+ground(x,z+48)+ground(x,z-48)-4*ground(x,z);
  color.multiplyScalar(1+.083*patch-.18*s(concave,2,29));
  for(const c of caves){
    const bed=(1-s(abs(x-c.mouth),68,177))*(1-s(abs(z-c.z),104,238));
    color.lerp(chalk,.78*bed);
  }
  const crop=cropAt(x,z);
  if(crop) color.lerp(crop===1?dust:lichen,.46).multiplyScalar(.84+.12*sin(x*.1));
  for(const c of caves) if(abs(z-c.z)<140 && x>c.x-150 && x<c.x+142)
    color.multiplyScalar(1-.36*s(x-c.x,-150,45)*(1-s(abs(z-c.z),75,140)));
  if(abs(z)>2630){
    const d=abs(x-road(z)),blend=s(abs(z),2630,2900);
    color.lerp(dust,blend*(1-s(d,71,124+grain*11))*.93);
    color.lerp(rut,.45*blend*(1-s(abs(d-48),4,30)));
  }
}

export const westShoulder=z=>320*s(-z,1420,2420)*(1-s(-z,2540,2900));
export function footing(house, terrain) {
  const c=cos(house.rotation),a=sin(house.rotation);
  let low=Infinity,high=-Infinity;
  for(let u=-2;u<=2;u++) for(let v=-2;v<=2;v++) {
    const dx=u*house.width/4,dz=v*house.depth/4;
    const y=terrain(house.x+c*dx+a*dz,house.z-a*dx+c*dz);
    low=Math.min(y,low);
    high=Math.max(y,high);
  }
  return {low,high};
}
export function seatCluster(group,terrain) {
  group.updateMatrix();
  const world=new T.Vector3();
  const base=terrain(group.position.x,group.position.z);
  for(const piece of group.children) {
    world.copy(piece.position).applyMatrix4(group.matrix);
    piece.position.y+=(terrain(world.x,world.z)-base)/group.scale.y;
  }
}

// South of the old SE corner, continue the western buttress.
function slopeEnd(z){
 if(z<=HALF)return ground(HALF,z);
 const d=z-HALF;
 return mix(ground(HALF,HALF),-845+145*sin(d*.002)+96*noise(z*.002,11,0),s(d,0,4590));
}
rift.setRim(slopeEnd);
export const banks=rift.banks;
// Share exact rim coordinates. Keep the fine grid near the player, zip
// successively coarser rows together further out, without T junctions.
export const rimShade=`
  uniform vec4 air;
  vec3 edgeRock(vec3 tint,float grain,float d){
    vec3 sky=mix(vec3(.012,.021,.05),vec3(.37,.412,.49),air.x);
    vec3 light=mix(vec3(.035,.057,.12),vec3(.92,.88,.84),air.x)+vec3(.42,.16,.05)*air.y;
    return mix(tint*(.16+.66*grain)*light,sky,.7*smoothstep(410.,6060.,d));
  }
`;
// Replacement for the pieces beyond the streaming radius. Use the same
// north.vertex() grid, with every boundary sample and a sparse interior.
// A sector rebuild only moves indices when a resident tile changes state.
function ridgeFallback(group,material){
 const cache=new Map(),zones=[];
 function sample(i,j){
   const key=i+4096*j;
   if(cache.has(key))return cache.get(key);
   const v=north.vertex(i,j,ground);cache.set(key,v);return v;
 }
 // Group at most 20 cells per mask. The old five rows ended at z=-13300.
 for(let row0=0;row0<18;row0+=5)for(let x0=-5;x0<8;x0+=4){

   const p=[],c=[],ids=new Map(),list=[];
   function vertex(i,j){
     const key=i+4096*j;if(ids.has(key))return ids.get(key);
     const idx=p.length/3,y=sample(i,j);
     p.push(i*north.unit,y,-3800-j*north.unit);
     const l=.84+.16*noise(i*.073,j*.079,67);
     c.push(.57*l,.38*l,.21*l);ids.set(key,idx);return idx;
   }
   for(let row=row0;row<Math.min(18,row0+5);row++)for(let col=x0;col<Math.min(x0+4,8);col++){
     const indices=[],put=(u,v)=>vertex(60*col+u,60*row+v);
     for(let j=0;j<60;j+=12)for(let i=0;i<60;i+=12){
       const a=put(i,j),b=put(i+12,j),d=put(i+12,j+12),e=put(i,j+12);
       if(i*j&&i<48&&j<48){indices.push(a,b,d,a,d,e);continue}
       const ring=[a],mid=put(i+6,j+6);
       if(!j)for(let k=1;k<12;k++)ring.push(put(i+k,j));
       ring.push(b);if(i===48)for(let k=1;k<12;k++)ring.push(put(i+12,j+k));
       ring.push(d);if(j===48)for(let k=11;k>0;k--)ring.push(put(i+k,j+12));
       ring.push(e);if(!i)for(let k=11;k>0;k--)ring.push(put(i,j+k));
       ring.forEach((v,k)=>indices.push(mid,v,ring[(k+1)%ring.length]));
     }
     const bounds=new T.Box3(),point=new T.Vector3();
     for(const idx of indices)bounds.expandByPoint(point.fromArray(p,idx*3));
     list.push({id:row*100+col,indices,bounds:bounds.expandByScalar(5)});
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));
   g.setAttribute('water',new T.Float32BufferAttribute(new Float32Array(p.length/3),1));
   g.setIndex(list.flatMap(v=>v.indices));g.computeVertexNormals();g.computeBoundingSphere();
   g.index.setUsage(T.DynamicDrawUsage);
   const mesh=new T.Mesh(g,material);mesh.name='Northern ridge continuation';group.add(mesh);
   zones.push({g,list,mesh,mask:0,resident:0});
 }
 group.userData.northCoverage=(cells,frustum)=>{
   for(const sector of zones){
     let mask=0;
     const {g,list}=sector;
     if(cells){
       for(let j=0;j<list.length;j++)if(cells.get(list[j].id)?.obj.visible)mask|=1<<j;
       sector.resident=mask;
     }else mask=sector.resident;
     if(frustum)for(let j=0;j<list.length;j++){
       if(!(mask&(1<<j))&&!frustum.intersectsBox(list[j].bounds))mask|=1<<j;
     }
     if(sector.mask===mask)continue;
     sector.mesh.visible=mask!==((1<<list.length)-1);
     sector.mask=mask;
     let out=0;
     for(let j=0;j<list.length;j++)if(!(mask&(1<<j))){
       g.index.array.set(list[j].indices,out);out+=list[j].indices.length;
     }
     g.setDrawRange(0,out);g.index.needsUpdate=true;
   }
 };
}

export function buildVista(terrain,mobile=false) {
  const positions=[],colors=[],indices=[],water=[];
  const tint=new T.Color();
  function point(x,z,y,color,light=1,wet=0) {
    const index=positions.length/3;
    positions.push(x,y,z);
    tint.set(color).multiplyScalar(light);
    colors.push(tint.r,tint.g,tint.b);
    water.push(wet);
    return index;
  }
  function stitch(a,b) {
    if(!a)return;
    let i=0,j=0;
    while(i+1<a.length || j+1<b.length) {
      const advance=(i+1)*(b.length-1)<=(j+1)*(a.length-1);
      const u=a[i],v=b[j],w=advance?a[++i]:b[++j];
      const dx=positions[v*3]-positions[u*3],dz=positions[v*3+2]-positions[u*3+2];
      if(dz*(positions[w*3]-positions[u*3])>dx*(positions[w*3+2]-positions[u*3+2]))
        indices.push(u,v,w);
      else indices.push(u,w,v);
    }
  }
  const extension=[48,115,204,313,440,580,730,890,1060,1240,1430,1640,1870,
    2130,2420,2730,3060,3420,3810,4240,4700,5220,5800,6550,7600,8700,10000,11400,13000,14800,16600,18400,20000,21533].map(v=>HALF+Math.round(v/rift.unit)*rift.unit);

  function highlands(x,z) {
    const d=Math.max(-x,abs(z))-HALF;
    const north=s(-z,3100,5300),south=s(z,3100,5300);
    const east=s(x,1450,3800);
    const fold=noise(x*.00066,7,z*.00076);
    const spur=noise(x*.0021,fold*.47,z*.0026);
    const rain=abs(noise(x*.0016+spur*.24,51,z*.00125));
    const far=295+411*s(d,0,5700)+110*north-248*east+
      254*fold+91*spur+204*rain-139*bell(rain*6)+
      105*noise(.0012*x+fold*.42,.0015*z+spur*.3,59)+37*noise(x*.009,2,z*.007);
    const y=x===HALF&&z>HALF?slopeEnd(z):mix(ground(x,z),far,s(d,0,1190));
    const tint=north>.5?0x989678:south>.5?0xc7a075:0xb5a17e;
    return point(x,z,y,tint,.95+.13*fold+.17*spur-.16*bell(rain*7));
  }
  // Match the fine river tiles on the south-east edge. The ridges on the
  // other side are spaced much farther apart, especially near the horizon.
  
  for(const side of [-1,1,0]){
    let last;
    for(const [i,d] of [HALF,...extension].entries()) {
      const n=i===0?240:i<3?120:i<10?80:60;
      const row=Array.from({length:n+1},(_,j)=>{
        const p=j===n?HALF:2*HALF*j/n-HALF;
        return side?highlands(p,side*d):highlands(-d,p);
      });

      if(side===1 && last){
        const first=last.pop(),end=row.pop();
        // Stitch the interior first. The two remaining triangles span the
        // last quad. Fan the east triangle through every actual border point.
        stitch(last,row);
        const a=last[last.length-1],b=row[row.length-1];
        indices.push(a,b,first);
        const lo=Math.round((positions[first*3+2]+HALF)/rift.unit);
        const hi=Math.round((d+HALF)/rift.unit);
        let prev=first;
        for(let j=lo+1;j<=hi;j++){
          const next=j===hi?end:point(HALF,j*rift.unit-HALF,rift.vertex(0,j),0xc7a075);
          indices.push(b,next,prev);prev=next;
        }
        row.push(end);
      }else stitch(last,row);
      last=row;
    }
  }
  for(const side of [-1,1]){
    let last;
    for(const d of [HALF,...extension]){
      const row=[HALF,...extension].map(v=>highlands(-v,side*d));
      stitch(last,row);last=row;
    }
  }
  // Low-resolution continuation beyond the streamed area, including
  // every vertex shared with the Mount of Olives. Never draw it nearby.
  // Carry the exact tile edge at every level. Four-way decimation on
  // edges would expose a blue crack against steep, backlit ridges.
  const ids=new Map();
  function distant(i,j){
    const k=i+601*j;
    if(ids.has(k))return ids.get(k);
    const x=HALF+i*rift.unit,z=j*rift.unit-HALF,y=rift.vertex(i,j);
    const id=point(x,z,y,y<rift.level?0x50868c:0xc59873,1,-1);
    ids.set(k,id);return id;
  }
  for(let i=0;i<rift.nx;i+=8)for(let j=0;j<rift.nz;j+=8){
    const a=distant(i,j),b=distant(i,j+8),c=distant(i+8,j+8),d=distant(i+8,j);
    if(i%40&&j%40&&i%40!==32&&j%40!==32){indices.push(a,b,d,b,c,d);continue;}
    const loop=[a],center=distant(i+4,j+4);
    if(i%40===0)for(let k=1;k<8;k++)loop.push(distant(i,j+k));
    loop.push(b);
    if(j%40===32)for(let k=1;k<8;k++)loop.push(distant(i+k,j+8));
    loop.push(c);
    if(i%40===32)for(let k=7;k>0;k--)loop.push(distant(i+8,j+k));
    loop.push(d);
    if(j%40===0)for(let k=7;k>0;k--)loop.push(distant(i+k,j));
    loop.forEach((v,k)=>indices.push(center,v,loop[(k+1)%loop.length]));
  }
  // Southern and eastern rims. Turn the NE corner only at the north
  // valley's true outside edge; never leave a triangular flap in the sky.
  const distances=[0,...extension.map(v=>v-HALF)];
  for(const side of [1,0]){
    let last;
    for(const [i,d] of distances.entries()){
      const count=side?rift.nx:rift.nz;
      const n=i===0?count:d<600?count/4:d<2200?count/10:count/20;
      function plateau(x,z,base){
        const fold=noise(x*.00083,z*.0013,3),rib=noise(x*.004,z*.003,9);
        const cut=abs(noise(x*.001+fold*.35,z*.0014,13));
        const y=mix(base,360+546*fold+121*rib-390*bell(cut*5)+344*noise(x*.00041,z*.00038,75),s(d,0,4600));
        return point(x,z,y,x>20000?0xad8479:0xb79570,1+.19*fold+.12*rib);
      }
      const row=Array.from({length:n+1},(_,j)=>{
        const a=j/n,x=side?HALF+a*11400+(2*a-1)*d:15200+d;
        const z=side?(rift.nz*rift.unit-HALF)+d:-HALF+a*(rift.nz*rift.unit+d);
        return plateau(x,z,rift.floor(x,z));
      });
      if(!side){
        const extra=[];
        for(let j=1080;j>0;j-=i===0?1:10){
          const z=-3800-j*rift.unit;
          extra.push(plateau(15200+d,z,north.vertex(480,j,ground)+d*.23));
        }
        // Stitch independently so both sides meet at exactly z=-3800.
        extra.push(row[0]);if(last)stitch(last.extra,extra);row.extra=extra;
      }
      stitch(last,row);last=row;
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  g.setAttribute("water",new T.Float32BufferAttribute(water,1));
  g.setIndex(indices);g.computeVertexNormals();
  const mat=new T.MeshBasicMaterial({vertexColors:true,fog:true});
  const mesh=new T.Mesh(g,mat),air=mesh.userData.air=new T.Vector4(1,0,0,0);
  // Match the playable surface at the perimeter, including its normal and
  // colour. The outer belts have their own distance haze, independent of fog.
  if(terrain)terrain.userData.air=air;
  const src=terrain?.geometry.attributes;
  if(src)for(let i=0;i<water.length;i++){
    const x=positions[i*3],z=positions[i*3+2];
    if(Math.max(abs(x),abs(z))!==HALF)continue;
    const k=Math.round((x+HALF)/spacing)+stride*Math.round((z+HALF)/spacing);
    for(const attr of ['normal','color'])g.attributes[attr].copyAt(i,src[attr],k);
  }
  mat.customProgramCacheKey=()=>"rift-light";
  mat.onBeforeCompile=shader=>{
    shader.uniforms.air={value:air};
    shader.uniforms.dust={value:terrain?.material.map};
    const vary='uniform vec4 air; varying vec3 hill,hillN; varying float shore;\n';
    shader.vertexShader=vary+'attribute float water;\n'+shader.vertexShader.replace("#include <project_vertex>",`
      hill=position; hillN=normal; shore=water;
      #include <project_vertex>`);
    shader.fragmentShader=rimShade+vary.replace('uniform vec4 air;','')+'uniform sampler2D dust;\n'+shader.fragmentShader.replace("#include <opaque_fragment>",`
      float dist=length(cameraPosition-hill);
      float east=smoothstep(5300.,8300.,hill.x);
      vec3 sun=normalize(vec3(cos(air.z),.075+.93*air.x,.48*air.x+.13));
      vec3 n=normalize(hillN);
      vec3 grain=texture2D(dust,(hill.xz+hill.y*vec2(.32,.78))*.00183).rgb;
      float fold=clamp((grain.r-.34)*2.4,-1.,1.);
      float irradiance=.32+.76*max(0.,dot(sun,n));
      float rim=smoothstep(3800.,4250.,max(abs(hill.x),abs(hill.z)));
      vec3 rock=vColor.rgb*(grain.r*.66+.20)*irradiance*(.92+.15*fold*(1.-n.y));
      rock*=mix(vec3(.026,.04,.094),vec3(1.12,1.04,.95),air.x)+vec3(.54,.14,.031)*air.y;
      vec3 mist=mix(vec3(.38,.42,.48),vec3(.34,.28,.33),east);
      mist=mix(mist,vec3(.78,.36,.17),.57*air.y);
      mist=mix(vec3(.011,.023,.052),mist,air.x);
      float depth=smoothstep(450.,8800.,dist);
      float haze=.61*depth+.11*(1.-smoothstep(0.,640.,hill.y))*rim;
      if(shore>.01){
        vec3 view=normalize(cameraPosition-hill);
        float glint=pow(max(dot(reflect(-view,vec3(0.,1.,0.)),sun),0.),18.);
        float ripple=sin(hill.x*.019+hill.z*.073+air.w*2.+grain.r*17.);
        vec3 sea=mix(vec3(.009,.025,.05),vec3(.019,.117,.162),air.x);
        sea+=vec3(.31,.23,.12)*glint*(.72+.26*ripple)+air.x*(.025+.012*ripple);
        rock=mix(rock,sea,smoothstep(.01,.91,shore));
      }
      outgoingLight=mix(rock,mist,clamp(haze,0.,.8));
      if(rim<1.)outgoingLight=mix(edgeRock(vColor.rgb,texture2D(dust,hill.xz*.0035).r,dist),outgoingLight,rim);
      #include <opaque_fragment>`);
  };
  if(mobile){
    // Distant relief has no nearby point lights. Move the solar and
    // atmospheric terms to the vertices on phones. Keep the exact rim.
    mat.customProgramCacheKey=()=>"rift-light-mobile";
    mat.onBeforeCompile=shader=>{
      shader.uniforms.air={value:air};
      shader.uniforms.dust={value:terrain?.material.map};
      const vary="varying vec3 hill,litRock,mist; varying vec2 depthShore;\n";
      shader.vertexShader=vary+"uniform vec4 air; attribute float water;\n"+shader.vertexShader
        .replace("#include <project_vertex>",`
          #include <project_vertex>
          hill=position;
          float dist=length(mvPosition.xyz);
          vec3 sun=normalize(vec3(cos(air.z),.075+.93*air.x,.48*air.x+.13));
          float diffuseTerm=.32+.76*max(0.,dot(sun,normal));
          vec3 sky=mix(vec3(.38,.42,.48),vec3(.34,.28,.33),smoothstep(5300.,8300.,position.x));
          sky=mix(sky,vec3(.78,.36,.17),.57*air.y);
          float haze=.61*smoothstep(450.,8800.,dist)+.11*(1.-smoothstep(0.,640.,position.y));
          mist=mix(vec3(.011,.023,.052),sky,air.x)*haze;
          litRock=vColor.rgb*diffuseTerm*(1.-haze)*(mix(vec3(.026,.04,.094),vec3(1.12,1.04,.95),air.x)+vec3(.54,.14,.031)*air.y);
          depthShore=vec2(dist,water);
        `);
      shader.fragmentShader=rimShade+vary+"uniform sampler2D dust;\n"+shader.fragmentShader
        .replace("#include <opaque_fragment>",`
          float rim=smoothstep(3800.,4250.,max(abs(hill.x),abs(hill.z)));
          float grain=texture2D(dust,(hill.xz+hill.y*vec2(.32,.78))*.00183).r;
          vec3 rock=litRock*(.19+.61*grain);
          if(depthShore.y>.01){
            float wave=sin(hill.z*.066+air.w*1.8+grain*9.);
            vec3 water=mix(vec3(.007,.013,.034),vec3(.035,.137,.162)+.012*wave,air.x);
            rock=mix(rock,water,smoothstep(.01,.91,depthShore.y));
          }
          outgoingLight=rock+mist;
          if(rim<1.)outgoingLight=mix(edgeRock(vColor.rgb,texture2D(dust,hill.xz*.0035).r,depthShore.x),outgoingLight,rim);
          #include <opaque_fragment>`);
    };
  }
  const shade=mat.onBeforeCompile;

  mat.onBeforeCompile=q=>{
    shade(q);
    q.fragmentShader=q.fragmentShader.replace("#include <fog_fragment>",`
      // The last streamed northern tile and its replacement share one
      // extinction curve. Keep the lighter haze to the south and west.
      vec3 airOnly=gl_FragColor.rgb;
      #include <fog_fragment>
      float riverAir=smoothstep(2650.,3850.,-hill.z);
      float eastAir=smoothstep(3800.,5250.,hill.x);
      float atm=mix(.54,.42,eastAir);
      gl_FragColor.rgb=mix(airOnly,gl_FragColor.rgb,mix(atm,1.,riverAir));
    `).replace("#include <opaque_fragment>",`
      float distEast=length(cameraPosition-hill);
      float hazeEast=smoothstep(3800.,4800.,hill.x);
      vec3 horizon=mix(vec3(.018,.03,.062),vec3(.43,.49,.58),air.x);
      horizon=mix(horizon,vec3(.59,.32,.21),air.y*.54);
      outgoingLight=mix(outgoingLight,horizon,hazeEast*(.29+.33*smoothstep(6400.,16500.,distEast)));
      #include <opaque_fragment>`);
  };
  mesh.renderOrder=4;
  mesh.name="Judean hills, Samaria, Bethlehem, Jordan valley and Dead Sea";
  if(!terrain)return mesh;
  // Cull entire horizon sectors behind the camera. Retain one material,
  // one shared set of attributes and one index per triangle.
  const belts=new T.Group(),zones=new Map();
  belts.name=mesh.name;belts.userData.air=air;
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,x=positions[a],z=positions[a+2];
    if((z+positions[indices[i+1]*3+2]+positions[indices[i+2]*3+2])< -11400.01&&x<15200)continue;
    const cell=water[indices[i]]<0;
    const tileX=cell?Math.floor(((positions[a]+positions[indices[i+1]*3]+positions[indices[i+2]*3])/3-3800)/1266.6666667):0;
    const tileZ=cell?Math.floor(((positions[a+2]+positions[indices[i+1]*3+2]+positions[indices[i+2]*3+2])/3+3800)/1266.6666667):0;
    const key=cell?1000+tileX+tileZ*rift.columns:x>=3800?100+Math.floor((x-3800)/5600)*9+Math.floor((z+12000)/5400):Math.floor((Math.atan2(z,x)+Math.PI)*6/Math.PI)%12;
    if(!zones.has(key))zones.set(key,[]);
    zones.get(key).push(indices[i],indices[i+1],indices[i+2]);
  }
  // Batch the far tiles by sector. Repack indices only for a
  // sector whose membership changed when crossing a streaming threshold.
  const groups=Array.from({length:Math.ceil(rift.rowsCount/4)*2},()=>[]);
  for(const [key,section] of zones)if(key>=1000){
    const id=key-1000;
    groups[Math.floor(id/(4*rift.columns))*2+Math.floor(id%rift.columns/5)].push({id,section});
    zones.delete(key);
  }
  // Keep the reflective surface present even on the first frame after
  // loading a save. Reuse the horizon triangulation and its coverage
  // masks so that no two transparent layers overlap when tiles stream in.
  const seaPos=[],depths=[],compact=new Map(),seaBatches=[];
  function waterIndex(i){
    if(compact.has(i))return compact.get(i);
    const id=depths.length;
    seaPos.push(positions[3*i],rift.level,positions[3*i+2]);
    depths.push(rift.level-positions[3*i+1]);compact.set(i,id);return id;
  }
  for(const list of groups)for(const m of list){
    const a=m.section,out=m.sea=[];
    for(let j=0;j<a.length;j+=3){
      if(Math.min(positions[3*a[j]+1],positions[3*a[j+1]+1],positions[3*a[j+2]+1])>=rift.level)continue;
      out.push(waterIndex(a[j]),waterIndex(a[j+1]),waterIndex(a[j+2]));
    }
  }
  const surface=new T.Float32BufferAttribute(seaPos,3),column=new T.Float32BufferAttribute(depths,1);
  const batches=[];
  groups.forEach((members,j)=>zones.set(1000+j,members.flatMap(m=>m.section)));
  terrain.userData.rangeEast=live=>{
    for(const b of batches){
      let mask=0;
      for(let i=0;i<b.list.length;i++)if(live.has(b.list[i].id))mask|=1<<i;
      if(mask===b.mask)continue;
      b.mask=mask;
      let n=0;
      for(let i=0;i<b.list.length;i++)if(!(mask&(1<<i))){
        const part=b.list[i].section;
        b.geometry.index.array.set(part,n);n+=part.length;
      }
      b.geometry.setDrawRange(0,n);
      b.geometry.index.needsUpdate=true;
      if(b.sea){
        let k=0;
        for(let i=0;i<b.list.length;i++)if(!(mask&(1<<i))){
          const part=b.list[i].sea;
          b.sea.index.array.set(part,k);k+=part.length;
        }
        b.sea.setDrawRange(0,k);b.sea.index.needsUpdate=true;
      }
    }
  };
  for(const [key,section] of zones){
    const shape=new T.BufferGeometry(),box=new T.Box3(),point=new T.Vector3();
    for(const [name,attr] of Object.entries(g.attributes))shape.setAttribute(name,attr);
    for(const id of section)box.expandByPoint(point.fromBufferAttribute(g.attributes.position,id));
    shape.setIndex(section);shape.boundingBox=box;shape.boundingSphere=box.getBoundingSphere(new T.Sphere());
    const sector=new T.Mesh(shape,mat);
    sector.renderOrder=4;belts.add(sector);
    if(key>=1000){
      shape.index.setUsage(T.DynamicDrawUsage);
      const batch={list:groups[key-1000],geometry:shape,mask:0};
      batches.push(batch);
      const waterIds=batch.list.flatMap(m=>m.sea);
      if(waterIds.length){
        const geom=batch.sea=new T.BufferGeometry();
        geom.setAttribute('position',surface);geom.setAttribute('column',column);
        geom.setIndex(waterIds);geom.index.setUsage(T.DynamicDrawUsage);
        geom.boundingSphere=shape.boundingSphere.clone();
        seaBatches.push(geom);
      }
    }
  }
  terrain.userData.attachWater=material=>{
    for(const g of seaBatches){
      const mesh=new T.Mesh(g,material);mesh.renderOrder=3;belts.add(mesh);
    }
    delete terrain.userData.attachWater;
  };
  if(terrain.userData.riftWater)terrain.userData.attachWater(terrain.userData.riftWater);
  ridgeFallback(belts,mat);
  return belts;
}
export function updateVista(mesh,day,dusk,phase=.5,seconds=0) {
  if(mesh)mesh.userData.air.set(day,dusk,Math.min(1,Math.max(0,(phase-.03)/.76))*Math.PI,seconds);
}

// Retain the carving atlas and normals. Sample the existing six displaced
// faces on a coarser grid so both sides keep the same readable inscription.
function distantTablet(stone){
 const {widthSegments:w,heightSegments:h,depthSegments:d}=stone.parameters;
 const g=new T.BufferGeometry(),indices=[];
 for(const [key,value] of Object.entries(stone.attributes))g.setAttribute(key,value);
 let base=0;
 for(const [cols,rows] of [[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]){
  for(let j=0;j<rows;j+=4)for(let i=0;i<cols;i+=4){
   const a=base+j*(cols+1)+i,b=a+4*(cols+1);
   indices.push(a,b,a+4,b,b+4,a+4);
  }
  base+=(cols+1)*(rows+1);
 }
 g.setIndex(indices);return g;
}
export function addMarkers(scene,collide,i18n,terrain){
  const models=[];
  for(const m of markers){
    const mesh=waystone(m,m.lines.map(key=>i18n?.tr(key)??key),terrain,i18n?.tr("예루샬라임")??"예루샬라임");
    const y=ground(m.x,m.z);
    mesh.position.set(m.x,y,m.z);
    scene.add(mesh);
    collide(m.x,m.z,166,74,0,"waystone",-Infinity,y+157);
    models.push({mesh,full:mesh.geometry,low:distantTablet(mesh.geometry)});
  }
  return (position,mobile)=>{
    for(const {mesh,low,full} of models){
      const r=(mobile?920:1420)+(mesh.geometry===full?95:0);
      mesh.geometry=position.distanceToSquared(mesh.position)<r*r?full:low;
    }
  };
}

// Same two terrain rows and interpolation used by the fragment shader.
// Narrowing and widening follow the three farm reaches, never the dry wadi.
export const drainX=z=>kidron(z)-13-7*sin(z*.033)-6*sin(z*.071);
export function drainFlow(z){
  let wet=0;
  for(const [a,b] of cropRuns)wet=Math.max(wet,s(z,a-94,a+16)*(1-s(z,b-16,b+94)));
  return wet;
}
export function creek(z){
  const a=Math.floor((z+HALF)/spacing)*spacing-HALF,u=(z-a)/spacing;
  const flow=mix(drainFlow(a),drainFlow(a+spacing),u);
  return {x:mix(drainX(a),drainX(a+spacing),u)-3*sin(z*.094),
    width:flow*(12.8+2*sin(z*.121))};
}
export function waterAt(x,z){
  if(abs(x-kidron(z))>47)return false;
  const c=creek(z);
  return c.width>1.5&&abs(x-c.x)<c.width+2;
}

const lines=[];
function trace(count,fn,color,width) {
  lines.push({color,width,path:Array.from({length:count+1},(_,i)=>fn(i/count))});
}
const wadi="#997645";
trace(48,u=>{const z=mix(-HALF,HALF,u);return {x:kidron(z),z};},wadi,1.6);
trace(40,u=>{const z=mix(-HALF,pool.z,u);return {x:central(z),z};},wadi,1.6);
trace(18,u=>({x:mix(pool.x,800,u),z:2910+430*s(u,0,1)}),wadi,1.6);
trace(24,u=>({x:-820-2450*cos(u*1.571),z:680+2770*sin(u*1.571)}),wadi,1.6);
trace(16,u=>({x:-3270+50*sin((u-1)*8.96),z:mix(-HALF,680,u)}),wadi,1.6);
trace(12,u=>({x:mix(-820,800,u),z:3450+75*sin(mix(-820,800,u)*.002)}),wadi,1.6);
for(const side of [-1,1]) trace(14,u=>{
  const z=side*mix(3000,HALF,u);return {x:road(z),z};
},"#fff0c9",4);
export function drawMap(ctx,project,unit=1) {
  ctx.save();
  for(const {color,width,path} of lines) {
    ctx.strokeStyle=color;ctx.lineWidth=width*unit;ctx.beginPath();
    for(const [j,p] of path.entries()) {
      const v=project(p);
      if(!j) ctx.moveTo(v.x,v.z);else ctx.lineTo(v.x,v.z);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Share the existing vertex and normal buffers. Each tile only owns its index
// range and bounds. Off-camera slopes disappear without LOD cracks or changes
// to the triangle diagonals used for movement.
export function tileGround(mesh) {
  if(!mesh.parent || mesh.geometry.attributes.position.count!==field.length) return;
  const root=mesh.parent,source=mesh.geometry,tiles=[];
  const size=CELLS/4, p=source.attributes.position, v=new T.Vector3();
  for(let row=0;row<CELLS;row+=size) for(let col=0;col<CELLS;col+=size) {
    const box=new T.Box3(),indices=[];
    for(let j=0;j<=size;j++) {
      for(let k=0;k<=size;k++) box.expandByPoint(v.fromBufferAttribute(p,(row+j)*stride+col+k));
      const start=((row+j)*CELLS+col)*6;
      if(j<size) for(let k=0;k<size;k++){
        if(cutCell(col+k,row+j)) continue;
        const first=start+6*k;
        for(let h=0;h<6;h++) indices.push(source.index.array[first+h]);
      }
    }
    const geometry=new T.BufferGeometry();
    for(const [key,value] of Object.entries(source.attributes)) geometry.setAttribute(key,value);
    geometry.setIndex(indices);
    geometry.boundingBox=box;
    geometry.boundingSphere=box.getBoundingSphere(new T.Sphere());
    // The central two columns include the complete city and its paving.
    const outer=(col===0||col===CELLS-size);
    const cell=new T.Mesh(geometry,(outer&&mesh.userData.hillside)||mesh.material);
    cell.name="Jerusalem terrain";
    cell.receiveShadow=mesh.receiveShadow;cell.castShadow=false;
    cell.renderOrder=2;
    // At distance, collapse only the interiors of 2x2 patches. Border
    // fans preserve every shared vertex. Never decimate entrances or walls.
    // A coarse edge adjacent to a protected city or cave patch needs
    // its middle sample too, otherwise a T-junction opens in the hillside.
    const detailed=(j,k)=>{
      const id=(row+j+1)*stride+col+k+1;
      const x=p.getX(id),z=p.getZ(id);
      return abs(x)<1510&&abs(z)<3210 || nearCave(x,z,115);
    };
    const coarse=[];
    for(let j=0;j<size;j+=2)for(let k=0;k<size;k+=2){
      const i=col+k,l=row+j,a=l*stride+i;
      const west=!k||detailed(j,k-2),east=k===size-2||detailed(j,k+2);
      const north=!j||detailed(j-2,k),south=j===size-2||detailed(j+2,k);
      if(detailed(j,k)){
        for(const offset of [0,1,CELLS,CELLS+1]){
          const f=(l*CELLS+i+offset)*6;
          if(cutCell(i+offset%CELLS,l+Math.floor(offset/CELLS)))continue;
          for(let h=0;h<6;h++)coarse.push(source.index.array[f+h]);
        }
      }else if(!west&&!east&&!south&&!north){
        coarse.push(a,a+stride*2,a+2,a+stride*2,a+stride*2+2,a+2);
      }else{
        const rim=[a];
        if(west)rim.push(a+stride);
        rim.push(a+2*stride);
        if(south)rim.push(a+2*stride+1);
        rim.push(a+2*stride+2);
        if(east)rim.push(a+stride+2);
        rim.push(a+2);
        if(north)rim.push(a+1);
        rim.forEach((b,k)=>coarse.push(a+stride+1,b,rim[(k+1)%rim.length]));
      }
    }
    const low=new T.BufferGeometry();
    for(const [key,value] of Object.entries(source.attributes))low.setAttribute(key,value);
    low.setIndex(coarse);low.boundingSphere=geometry.boundingSphere;low.boundingBox=box;
    cell.userData.range=(x,z,r)=>{
      const dx=Math.max(0,box.min.x-x,x-box.max.x),dz=Math.max(0,box.min.z-z,z-box.max.z);
      const limit=r+(cell.geometry===geometry?136:0);
      cell.geometry=dx*dx+dz*dz<limit*limit?geometry:low;
      cell.castShadow=dx*dx+dz*dz<(r>800?2410:1040)**2;
    };
    tiles.push(cell);
    root.add(cell);
  }
  root.remove(mesh);
  return tiles;
}
// For exterior phone materials, interpolate irradiance and the dominant
// light vector over the existing terrain grid. The normal detail still
// perturbs sunlight and torch light at the pixel, including after sundown.
export function slopeLight(shader){
  const vary="varying vec3 incident,lightAxis;\n";
  shader.vertexShader=vary+shader.vertexShader
    .replace("#include <common>","#include <common>\n#include <lights_pars_begin>")
    .replace("#include <project_vertex>",`
      #include <project_vertex>
      vec3 face=normalize(transformedNormal);
      incident=ambientLightColor;
      lightAxis=vec3(0.);
      #if NUM_HEMI_LIGHTS > 0
        incident+=getHemisphereLightIrradiance(hemisphereLights[0],face);
      #endif
      #if NUM_DIR_LIGHTS > 0
        vec3 sun=directionalLights[0].direction;
        incident+=directionalLights[0].color*max(0.,dot(face,sun));
        lightAxis+=sun*directionalLights[0].color.r;
      #endif
      #if NUM_POINT_LIGHTS > 0
        for(int k=0;k<NUM_POINT_LIGHTS;k++){
          vec3 delta=pointLights[k].position-mvPosition.xyz;
          float d2=dot(delta,delta);
          if(d2<pointLights[k].distance*pointLights[k].distance){
            float d=sqrt(max(d2,100.));
            vec3 axis=delta/d;
            vec3 radiance=pointLights[k].color*
              getDistanceAttenuation(d,pointLights[k].distance,pointLights[k].decay);
            incident+=radiance*max(0.,dot(face,axis));
            lightAxis+=axis*radiance.r;
          }
        }
      #endif
      lightAxis/=max(.1,length(lightAxis));
      incident*=RECIPROCAL_PI;
    `);
  shader.fragmentShader=vary+shader.fragmentShader.replace(
    /#include <lights_lambert_fragment>[\s\S]*?#include <envmap_fragment>/,`
      float reliefLight=dot(normal-nonPerturbedNormal,lightAxis);
      vec3 shadedIncident=incident;
      #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
       if(receiveShadow && directionalLightShadows[0].shadowIntensity>0.){
         DirectionalLightShadow sunShadow=directionalLightShadows[0];
         float sunVisibility=getShadow(directionalShadowMap[0],sunShadow.shadowMapSize,sunShadow.shadowIntensity,
           sunShadow.shadowBias,sunShadow.shadowRadius,vDirectionalShadowCoord[0]);
         vec3 directSun=directionalLights[0].color*max(0.,dot(nonPerturbedNormal,directionalLights[0].direction))*RECIPROCAL_PI;
         shadedIncident=max(incident*.18,incident-directSun*(1.-sunVisibility));
       }
      #endif
      vec3 outgoingLight=shadedIncident*diffuseColor.rgb*clamp(1.+1.3*reliefLight,.43,1.78);
    `);
}
