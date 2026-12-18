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
export const markers=[{z:-3590,side:-1,lines:["쇼므론","키네레트"]},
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
  const grain=sin(x*.035+z*.04)*sin(z*.015)+.6*cos(z*.008-x*.009);
  const moisture=1-s(wash,45,220);
  const steep=Math.hypot(ground(x+18,z)-ground(x-18,z),ground(x,z+18)-ground(x,z-18))/36;
  color.lerp(chalk,.63*s(x,1500,3300)*s(z,200,2900));
  color.lerp(lichen,.46*(1-s(abs(x+2140),480,1100))*(1-s(z,1220,2810)));
  color.lerp(lichen,.34*bell((x-2430)/520)*(1-s(z,1100,2260)));
  color.lerp(shale,.47*s(steep,.22,.78));
  color.lerp(lichen,moisture*(.47+grain*.13)).lerp(dry,.72*(1-s(wash,5,56)));
  color.multiplyScalar(1+.06*grain+.065*sin(.18*ground(x,z)+.003*z)*s(steep,.24,.72));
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

// The river widens into the northern basin of the Dead Sea. Both banks share
// vertices with the water edge. Distances and vertical sightlines are compressed.
export function banks(z) {
  const lake=s(z,2700,4460);
  const mid=5450+175*sin(z*.0021)+60*sin(z*.006)+lake*185;
  const width=76+lake*(910+130*sin(z*.003));
  return {left:mid-width,right:mid+width,level:-132-76*s(z,-3600,2900)};
}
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
  const rim=Array.from({length:CELLS+1},(_,j)=>j*spacing-HALF);
  const extension=[48,115,204,313,440,580,730,890,1060,1240,1430,1640,1870,
    2130,2420,2730,3060,3420,3810,4240,4700,5220,5800,6550,7500].map(v=>HALF+v);
  const depth=[...extension.map(x=>-x).reverse(),...rim,...extension];
  function highlands(x,z) {
    const d=Math.max(-x,abs(z))-HALF;
    const north=s(-z,3100,5300),south=s(z,3100,5300);
    const east=s(x,1450,3800);
    const fold=noise(x*.00066,7,z*.00076);
    const spur=noise(x*.0021,fold*.47,z*.0026);
    const rain=abs(noise(x*.0016+spur*.24,51,z*.00125));
    const far=295+411*s(d,0,5700)+110*north-248*east+
      254*fold+91*spur+204*rain-139*bell(rain*6)+
      124*sin(.003*d+2.1*fold+1.8*spur)+37*noise(x*.009,2,z*.007);
    const y=mix(ground(x,z),far,s(d,0,1190));
    const tint=north>.5?0x989678:south>.5?0xc7a075:0xb5a17e;
    return point(x,z,y,tint,.95+.13*fold+.17*spur-.16*bell(rain*7));
  }
  for(const side of [-1,1,0]){
    let last;
    for(const [i,d] of [HALF,...extension].entries()) {
      const n=i===0?240:i<3?120:i<10?80:60;
      const row=Array.from({length:n+1},(_,j)=>{
        const p=j===n?HALF:2*HALF*j/n-HALF;
        return side?highlands(p,side*d):highlands(-d,p);
      });
      stitch(last,row); last=row;
    }
  }
  for(const side of [-1,1]){
    let last;
    for(const d of [HALF,...extension]){
      const row=[HALF,...extension].map(v=>highlands(-v,side*d));
      stitch(last,row);last=row;
    }
  }
  let last;
  for(const z of depth) {
    const {left,right,level}=banks(z);
    const row=[highlands(HALF,z)],start=positions[positions.length-2];
    const bend=noise(z*.003,33,2);
    for(let j=1;j<=13;j++) {
      const f=j/13, x=mix(HALF,left-26,f);
      const lobe=noise(x*.002,z*.002,6),cut=abs(noise(x*.0022,z*.0034+.41*lobe,4));
      const abrasion=54*lobe+37*noise(x*.006,z*.009,0)+36*cut-41*bell(6*cut);
      const y=mix(start,level+5,f)+abrasion*sin(Math.PI*f);
      row.push(point(x,z,y,0xd9b790,.94+.17*lobe-.27*bell(7*cut)));
    }
    const salt=s(z,2650,4110);
    row.push(point(left,z,level,salt>.4?0xe6dac2:0x959760,1,.01),
      point(left+14,z,level,0x74bcbb,1,1),
      point(mix(left,right,.48),z,level,0x307b90,1,.99),
      point(right-14,z,level,0x5aa9a8,1,1),
      point(right,z,level,salt>.4?0xdac9ad:0x929656,1,.01));
    for(let j=0;j<=19;j++){
      const f=j/19,x=mix(right+27,11300,f);
      const g=noise(x*.00091,z*.00141,5),w=noise(x*.0024,z*.0053,41);
      const gully=abs(noise(f*5.1,z*.0018+.34*bend+.17*w,8));
      const ridge=s(f+.054*bend+.048*g,.052,.41);
      const y=mix(level+6,623+217*s(f,.4,1)+120*g,ridge)+
        (106*w+76*g+115*gully-168*bell(5*gully)+65*sin(x*.006+g*4))*s(f,0,.19);
      row.push(point(x,z,y,f>.46?0x9a7d78:0xbc8a6a,1+.16*g+.17*w-.24*bell(5*gully)));
    }
    stitch(last,row);last=row;
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  g.setAttribute("water",new T.Float32BufferAttribute(water,1));
  g.setIndex(indices);g.computeVertexNormals();
  const mat=new T.MeshBasicMaterial({vertexColors:true,fog:false});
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
      vec3 sun=normalize(vec3(1.5*cos(air.z),.15+air.x*1.25,.85*sin(air.z)));
      vec3 n=normalize(hillN);
      vec3 grain=texture2D(dust,(hill.xz+hill.y*vec2(.32,.78))*.00183).rgb;
      float fold=sin(hill.y*.079+hill.x*.009+grain.r*23.+3.*sin(.013*hill.z));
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
          vec3 sun=normalize(vec3(1.5*cos(air.z),.15+air.x*1.25,.85*sin(air.z)));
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
  mesh.renderOrder=4;
  mesh.name="Judean hills, Samaria, Bethlehem, Jordan valley and Dead Sea";
  if(!terrain)return mesh;
  // Cull entire horizon sectors behind the camera. Retain one material,
  // one shared set of attributes and one index per triangle.
  const belts=new T.Group(),zones=new Map();
  belts.name=mesh.name;belts.userData.air=air;
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,x=positions[a],z=positions[a+2];
    const key=Math.floor((Math.atan2(z,x)+Math.PI)*6/Math.PI)%12;
    if(!zones.has(key))zones.set(key,[]);
    zones.get(key).push(indices[i],indices[i+1],indices[i+2]);
  }
  for(const section of zones.values()){
    const shape=new T.BufferGeometry(),box=new T.Box3(),point=new T.Vector3();
    for(const [name,attr] of Object.entries(g.attributes))shape.setAttribute(name,attr);
    for(const id of section)box.expandByPoint(point.fromBufferAttribute(g.attributes.position,id));
    shape.setIndex(section);shape.boundingBox=box;shape.boundingSphere=box.getBoundingSphere(new T.Sphere());
    const sector=new T.Mesh(shape,mat);
    sector.renderOrder=4;belts.add(sector);
  }
  return belts;
}
export function updateVista(mesh,day,dusk,phase=.5,seconds=0) {
  if(mesh)mesh.userData.air.set(day,dusk,(phase-.25)*Math.PI*2,seconds);
}

export function addMarkers(scene,collide,i18n) {
  const stone=new T.MeshLambertMaterial({color:0xbe9465});
  for(const m of markers) {
    const monument=new T.Group();
    const y=ground(m.x,m.z);
    monument.position.set(m.x,y,m.z);
    monument.name=m.lines.map(key=>i18n?.tr(key)??key).join(" · ");
    // Uneven, chipped standing limestone with a shallow dressed front.
    const rock=new T.DodecahedronGeometry(1,1);
    const p=rock.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      const wear=1+.081*sin(x*7+y*8+z*6)+.04*sin(y*19);
      p.setXYZ(j,Math.sign(x)*Math.pow(abs(x),.58)*84*wear+y*10,
        Math.sign(y)*Math.pow(abs(y),.72)*103+61+x*10,
        clamp(z*53*wear,-35,35));
    }
    rock.computeVertexNormals();
    monument.add(new T.Mesh(rock,stone));
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=512;
    const g=canvas.getContext("2d");
    g.direction=i18n?.getLanguage?.()==="he"?"rtl":"ltr";
    g.clearRect(0,0,512,512);
    for(let j=0;j<2200;j++) {
      const u=(j*193)%512,v=(j*j*11+j*53)%511;
      if((u-256)**2+(v-256)**2>230**2) continue;
      g.fillStyle=j%2?"#9f795327":"#fff0c333";
      g.fillRect(u,v,3+j%6,3);
    }
    g.strokeStyle="#734d33";g.lineWidth=6;
    g.shadowColor="#ffecb3";g.shadowOffsetY=4;g.shadowBlur=2;
    g.fillStyle="#51351f";g.textAlign="center";
    g.beginPath();g.moveTo(256,53);g.lineTo(341,142);g.lineTo(256,109);
    g.lineTo(171,142);g.closePath();g.fill();
    g.font='bold 94px "Noto Sans KR", Arial, sans-serif';
    m.lines.forEach((key,j)=>g.fillText(i18n?.tr(key)??key,256,m.lines.length===1?322:265+129*j,423));
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    const face=new T.Mesh(new T.PlaneGeometry(128,112),
      new T.MeshBasicMaterial({map:texture,toneMapped:false,transparent:true,depthWrite:false}));
    face.position.set(0,65,-m.side*35.6);
    if(m.side>0) face.rotation.y=Math.PI;
    monument.add(face);
    scene.add(monument);
    collide(m.x,m.z,166,74,0,"waystone",-Infinity,y+157);
  }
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
export function drawMap(ctx,project) {
  ctx.save();
  for(const {color,width,path} of lines) {
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
    for(const [j,p] of path.entries()) {
      const v=project(p);
      if(!j) ctx.moveTo(v.x,v.z);else ctx.lineTo(v.x,v.z);
    }
    ctx.stroke();
  }
  for(const m of [spring,pool,...markers]) {
    const v=project(m);
    ctx.fillStyle=m.lines?"#743f25":"#167c8b";
    ctx.beginPath();ctx.arc(v.x,v.z,m.lines?2.8:4,0,Math.PI*2);ctx.fill();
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
    cell.receiveShadow=mesh.receiveShadow;
    cell.renderOrder=2;
    // At distance, collapse only the interiors of 2x2 patches. Border
    // fans preserve every shared vertex. Never decimate entrances or walls.
    const coarse=[];
    for(let j=0;j<size;j+=2)for(let k=0;k<size;k+=2){
      const i=col+k,l=row+j,a=l*stride+i;
      const x=p.getX(a+stride+1),z=p.getZ(a+stride+1);
      if(abs(x)<1510&&abs(z)<3210 || nearCave(x,z,115)){
        for(const offset of [0,1,CELLS,CELLS+1]){
          const f=(l*CELLS+i+offset)*6;
          if(cutCell(i+offset%CELLS,l+Math.floor(offset/CELLS)))continue;
          for(let h=0;h<6;h++)coarse.push(source.index.array[f+h]);
        }
      }else if(k&&j&&k<size-2&&j<size-2){
        coarse.push(a,a+stride*2,a+2,a+stride*2,a+stride*2+2,a+2);
      }else{
        const rim=[a];
        if(!k)rim.push(a+stride);
        rim.push(a+2*stride);
        if(j===size-2)rim.push(a+2*stride+1);
        rim.push(a+2*stride+2);
        if(k===size-2)rim.push(a+stride+2);
        rim.push(a+2);
        if(!j)rim.push(a+1);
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
      vec3 outgoingLight=incident*diffuseColor.rgb*clamp(1.+1.3*reliefLight,.43,1.78);
    `);
}
