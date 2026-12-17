// Jerusalem, schematic early eastern-ridge city. North = -Z, east = +X.
// Deliberately compressed game units, not survey metres. Valley topology:
// IAA Hadashot Arkheologiyot 125 (id 4343) and 134 (id 26253), Silwan.
// Gihon: City of David eastern slope, IAA Jerusalem Area U. The western
// hill's later name, Mount Zion, is deliberately not projected backwards.
import * as T from "./three.module.js";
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
  for(const cave of caves) {
    const dx=x-cave.mouth, dz=abs(z-cave.z);
    if(dx< -280 || dx>590 || dz>410)continue;
    const ledge=s(dx,0,unit);
    const crest=cave.y+146+17*s(dx,unit,260)+6*sin(z*.035+dx*.021);
    const rock=mix(cave.y,crest,ledge);
    const weight=(1-s(dz,cave.r+16,405))*s(dx,-270,-75)*(1-s(dx,260,585));
    y=mix(y,rock,weight);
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
const chalk=new T.Color(0xf5d298),lichen=new T.Color(0x9a9b58),shale=new T.Color(0x9a7457),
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
  const crop=cropAt(x,z);
  if(crop) color.lerp(crop===1?dust:lichen,.46).multiplyScalar(.84+.12*sin(x*.1));
  for(const c of caves) if(abs(z-c.z)<140 && x>c.x-150 && x<c.x+142)
    color.multiplyScalar(1-.85*s(x-c.x,-150,45)*(1-s(abs(z-c.z),75,140)));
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
export function buildVista() {
  const positions=[],colors=[],indices=[];
  const haze=new T.Color(0xb1c1cb),tint=new T.Color();
  function point(x,z,y,color,light=1) {
    const index=positions.length/3;
    positions.push(x,y,z);
    tint.set(color).multiplyScalar(light).lerp(haze,.12+.55*s(Math.hypot(x,z),5200,11000));
    colors.push(tint.r,tint.g,tint.b);
    return index;
  }
  function stitch(a,b) {
    if(!a) return;
    for(let j=1;j<a.length;j++) indices.push(a[j-1],a[j],b[j-1],b[j-1],a[j],b[j]);
  }
  // Three nested mountain belts. Continue the exact boundary vertices at
  // full resolution, then decimate away from the player.
  const rim=Array.from({length:CELLS+1},(_,j)=>j*spacing-HALF);
  const extension=Array.from({length:15},(_,j)=>HALF+(j+1)*384);
  const west=[...extension.map(x=>-x).reverse(),...rim];
  const depth=[...west,...extension];
  function highlands(x,z) {
    const d=Math.max(-x,abs(z))-HALF;
    const b=s(z,2950,4300),n=s(-z,3200,4800);
    const saddle=sin(x*.003+cos(.0025*z))*sin(z*.0032+x*.0009);
    const fold=cos(.005*x-.003*z)+sin(.007*z+.004*x);
    const layer=sin(.00285*d+.63*sin(.003*x)+.4*cos(.004*z));
    const y=308+258*s(d,0,5450)+96*n+87*b+(105+61*n)*saddle+43*fold+138*layer;
    const height=mix(ground(x,z),y,s(d,0,1350));
    return point(x,z,height,n>.55?0x899581:b>.45?0xb9a177:0xa59c7c,
      1+.14*saddle+.085*fold+.12*layer);
  }
  for(const dir of [-1,1]) {
    let last;
    for(const d of [HALF,...extension]) {
      const row=west.map(x=>highlands(x,dir*d));
      stitch(last,row); last=row;
    }
  }
  let prev;
  for(const d of [HALF,...extension]) {
    const row=rim.map(z=>highlands(-d,z));
    stitch(prev,row); prev=row;
  }
  prev=null;
  for(const z of depth) {
    const {left,right,level}=banks(z);
    const row=[highlands(HALF,z)];
    const start=positions[positions.length-2];
    const ridges=sin(z*.004)+.5*sin(z*.009);
    for(let j=1;j<=6;j++) {
      const f=j/6;
      const x=mix(HALF,left-22,f);
      const y=mix(start,level+5,f)+(36*ridges+24*sin(j*2+z*.006))*sin(Math.PI*f);
      row.push(point(x,z,y,z>900?0xf4d598:0xc9a878,.98+.08*ridges+.09*cos(j*2+z*.006)));
    }
    const water=z>3100?0x378eac:0x4a9eac;
    row.push(point(left,z,level,0x86c8ce),point(mix(left,right,.17),z,level,water,1+.11*ridges),
      point(mix(left,right,.85),z,level,water,.82+.08*sin(z*.033)),point(right,z,level,0x80beca));
    row.push(point(right+24,z,level+8,0xdfc193));
    for(let j=1;j<=9;j++){
      const f=j/9,x=mix(right+24,9560,f);
      const shelf=s(f,.08,.68);
      const y=mix(level+28,707+61*cos(z*.0016),shelf)+
        (77*sin(z*.002+f*7)+35*ridges+26*sin(x*.006+z*.005))*s(f,0,.32);
      row.push(point(x,z,y,j>5?0x817888:0xba8c78,.92+.11*ridges+.09*sin(z*.003+j)));
    }
    stitch(prev,row);prev=row;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false
  }));
  const sky={value:new T.Vector2(1,0)};
  mesh.userData.air=sky.value;
  mesh.material.customProgramCacheKey=()=>"judean-vista";
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.atmosphere=sky;
    shader.vertexShader="uniform vec2 atmosphere;\n"+shader.vertexShader.replace("#include <project_vertex>",`
      #include <project_vertex>
      float depth=smoothstep(1350.,11200.,length(mvPosition.xyz));
      float east=smoothstep(4550.,9200.,position.x);
      float mist=depth*(.75+.2*(1.-smoothstep(-550.,650.,position.y)));
      vec3 haze=mix(vec3(.53,.67,.79),vec3(.56,.54,.72),east);
      haze=mix(haze,vec3(.97,.54,.32),.68*atmosphere.y);
      haze=mix(vec3(.31,.40,.74),haze,atmosphere.x);
      vColor.rgb=mix(vColor.rgb,haze,.55*mist);
    `);
  };
  mesh.name="Judean hills, Samaria, Bethlehem, Jordan valley and Dead Sea";
  return mesh;
}
export function updateVista(mesh,day,dusk) {
  if(mesh)mesh.userData.air.set(day,dusk);
  if(mesh) mesh.material.color.setRGB(.085+.915*day+.15*dusk,.115+.885*day+.042*dusk,.19+.81*day);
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

export function addOutcrops(scene,inside) {
  // Low, partly buried shelves, aligned with local contour lines.
  const transforms=[];
  const dummy=new T.Object3D();
  for(let j=0;j<1760;j++) {
    const x=3520*sin(j*214.57),z=3470*cos(j*43.118);
    if(inCourt(x,z,140)||inside(x,z,200)||reserved(x,z,95)) continue;
    const dx=ground(x+25,z)-ground(x-25,z),dz=ground(x,z+25)-ground(x,z-25);
    if(Math.hypot(dx,dz)<22) continue;
    dummy.rotation.y=Math.atan2(dx,dz);
    dummy.position.set(x,ground(x,z)-8,z);
    dummy.scale.set(51+21*sin(j),13+3*cos(j),20+5*sin(j));
    dummy.updateMatrix();
    transforms.push(dummy.matrix.clone());
  }
  const shelves=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),
    new T.MeshLambertMaterial({flatShading:true}),transforms.length);
  transforms.forEach((matrix,j)=>{
    shelves.setMatrixAt(j,matrix);
    shelves.setColorAt(j,new T.Color([0xc69d70,0xe2c193,0xb79169,0xd0b08b][j%4]));
  });
  shelves.name="Limestone shelves";
  scene.add(shelves);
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
  const root=mesh.parent,source=mesh.geometry;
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
    const cell=new T.Mesh(geometry,mesh.material);
    cell.name="Jerusalem terrain";
    cell.receiveShadow=mesh.receiveShadow;
    root.add(cell);
  }
  root.remove(mesh);
}
