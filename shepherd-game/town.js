// The regional map keeps its old coordinates. Use one local metre for people,
// their equipment, buildings and the clear space along streets.
export const metre=40;
export const human=Object.freeze({
  david:1.50*metre, osher:1.40*metre, woman:1.65*metre, man:1.725*metre,
  guard:1.775*metre, bandit:1.75*metre, kohen:1.75*metre,
});
export const sheepHeight=factor=>metre*(.75+(factor-.68)*.25/.18);
export const shoulders={lion:1.1*metre,fox:.4*metre,wolf:.8*metre};

// The GLBs have different proportions and authoring units. Use a bind-pose
// estimate of the withers rather than sizing the animals by tail length.
export function predatorHeight(kind){
  return shoulders[kind] / ({lion:.69,fox:.73,wolf:.81})[kind];
}

// Continuous polylines in the same coordinate frame as the wall and road graph.
// Width in metres, then centreline vertices. Shared vertices connect branches.
const roads=[];
function lane(width,...points){
  for(let j=1;j<points.length;j++)roads.push([points[j-1],points[j],width*metre]);
}
// Market lane, public square, two routes past the administrative terrace.
lane(4,[0,3000],[0,2620],[12,2340],[0,2010],[-24,1660],[0,1340],
  [24,1010],[0,650],[0,350],[0,45]);
lane(3,[0,45],[356,35],[538,-115],[574,-490],[497,-744],[508,-1190],
  [705,-1370],[811,-1630],[818,-1920],[723,-2050]);
lane(2.5,[0,45],[-348,42],[-498,-155],[-532,-486],[-495,-744],[-510,-1210],
  [-708,-1430],[-737,-2140],[-624,-2450],[-596,-2574],[-507,-2608],[-380,-2645],[0,-2735],[0,-3000]);
lane(2.6,[538,-115],[980,-120]);
lane(2.25,[-495,-744],[0,-707],[497,-744]);
// Western family courtyards and potters' lane. A short branch ends at a yard.
lane(1.65,[-348,42],[-367,352],[-341,650],[-398,934],[-385,1288],
  [-324,1550],[-368,1860],[-300,2006],[-296,2305],[-255,2515],[0,2620]);
lane(1.25,[-705,42],[-648,372],[-681,680],[-633,988],[-681,1264],[-603,1550],[-542,1855],[-368,1860]);
lane(2.1,[-705,42],[-348,42]);
lane(1.6,[-648,372],[-367,352],[0,350]);
lane(2.15,[-681,680],[-341,650],[0,650]);
lane(1.55,[-633,988],[-398,934],[24,1010]);
lane(1.9,[-681,1264],[-385,1288],[0,1340]);
lane(1.2,[-603,1550],[-324,1550],[-24,1660]);
lane(1.8,[-300,2006],[0,2010]);
lane(1.3,[-296,2305],[12,2340]);
lane(1.1,[-385,1288],[-512,1150]);
// Eastern stair street, with an upper room spanning a narrow passage.
lane(1.8,[356,35],[390,330],[349,651],[395,977],[355,1310],
  [355,1630],[310,2000],[334,2308],[277,2530],[0,2620]);
lane(1.45,[704,38],[663,342],[665,635],[716,1020],[631,1360],[646,1612],[579,1982],[310,2000]);
lane(2,[356,35],[704,38]);
lane(1.65,[0,350],[390,330],[663,342]);
lane(2.3,[0,650],[349,651],[665,635]);
lane(1.4,[24,1010],[395,977],[716,1020]);
lane(2.1,[0,1340],[355,1310],[631,1360]);
lane(1.75,[-24,1660],[355,1630],[646,1612]);
lane(1.2,[0,2010],[310,2000]);
lane(1.8,[12,2340],[334,2308]);
export {roads};

// Paint wear directly on terrain vertices at startup. No overlaid road
// meshes to hover above hillsides, intersect at corners or shimmer at range.
const rows=new Map();
for(const [[x,z],[x2,z2],width] of roads){
  const dx=x2-x,dz=z2-z,r=width/2;
  const segment={x,z,dx,dz,r,inverse:1/(dx*dx+dz*dz)};
  const last=Math.floor((Math.max(z,z2)+r+20)/128);
  for(let j=Math.floor((Math.min(z,z2)-r-20)/128);j<=last;j++){
    if(!rows.has(j))rows.set(j,[]);
    rows.get(j).push(segment);
  }
}
export function streetWear(x,z){
  const segments=rows.get(Math.floor(z/128));
  if(!segments || Math.abs(x)>1100)return 0;
  let wear=0;
  for(const p of segments){
    const u=x-p.x,v=z-p.z;
    const t=Math.max(0,Math.min(1,(u*p.dx+v*p.dz)*p.inverse));
    const d=Math.hypot(u-t*p.dx,v-t*p.dz);
    wear=Math.max(wear,Math.min(1,(p.r+14-d)/32));
  }
  return wear;
}

// Lots are authored in groups, not random infill. The front (+local Z) faces
// the nearest street or courtyard. Floor-to-roof includes a 10-unit stone cap.
export function dwellings(){
  const result=[];
  function lot(district,x,z,w,d,h,deg,side=0){
    result.push({district,x,z,width:w*metre,depth:d*metre,height:h*metre-10,
      rotation:deg*Math.PI/180,side,material:(result.length*5+side)%3});
  }
  // Facing the council square, then two shared yards and terraced workshops.
  const artisan=(...args)=>lot("craft",...args);
  artisan(-812,211,3.5,5,2.8,-7,1);
  artisan(-520,203,4.5,5,3.2,-4,2);
  artisan(-201,203,5,4.5,3.2,4,2);
  artisan(209,200,5,4,2.8,-3,2);
  artisan(531,190,4.5,4.75,3.2,4,2);
  artisan(786,186,2.5,3,2.3,5,3);
  const court=(...args)=>lot("court",...args);
  court(-781,517,3,4.75,3.2,6,1);
  court(-495,498,4.5,4.5,5.8,3,1);
  court(-203,483,4.5,4,3.2,-4);
  court(200,486,5,5,5.8,3,3);
  court(530,482,4.75,5,3.2,0,0);
  court(764,511,3,3.5,2.8,-3,3);
  court(-770,846,2.75,4.5,2.8,-5,1);
  court(-520,814,4.25,3.75,3.2,-3,2);
  court(-206,807,4.5,4,2.8,6,2);
  court(208,821,4.25,5,3.2,-6,2);
  court(534,819,5,6,5.8,1,2);
  court(-227,1133,5,5,5.8,-6,3);
  court(211,1158,4.75,5,3.2,2,1);
  court(516,1157,4.5,5,3.2,-8,3);
  const west=(...args)=>lot("west",...args);
  west(-502,1411,3.5,4,2.8,-6,2);
  west(-190,1461,3.75,4,3.2,-10,3);
  west(-470,1704,2.5,4,2.3,7,2);
  west(-201,1821,4,5,2.8,2,1);
  west(-445,2134,4,4.5,3.2,-10,1);
  west(-172,2164,3.75,5,2.8,-3,1);
  const east=(...args)=>lot("east",...args);
  east(196,1488,5,5,3.2,0,3);
  east(486,1489,4,4,5.8,0,1);
  east(169,1816,4.5,6,5.8,4,1);
  east(472,1809,3,6,3.2,6,3);
  east(185,2156,3.75,5.25,2.8,-4,3);
  east(461,2153,4,5,3.2,8,3);
  const market=(...args)=>lot("market",...args);
  market(-380,2378,2.5,3,2.3,9,2);
  market(-149,2429,2.5,3,2.3,-5,1);
  market(160,2442,2.5,3,2.3,6,3);
  market(427,2410,2.5,3,2.8,-9,2);
  return result;
}

// The east lane runs downhill. Its shallow risers use the highest corner
// of each stone, leaving the natural slope underneath intact.
export function terraceSteps(terrain){
  const steps=[];
  for(let start=1360;start<1560;start+=40){
    const top=Math.max(terrain(319,start),terrain(391,start),terrain(355,start))+1;
    steps.push({x:355,z:start+20,y:top,w:72,d:40});
  }
  return steps;
}

// Build all timber and stone in shared batches; no per-house draw loops at runtime.
export function buildQuarter(T,group,quarter,footing,terrain,collide,steps){
  const lots=quarter.houses=dwellings();
  quarter.houseCount=lots.length;
  const stone=[],wood=[],lime=[];
  const blocks=(list,x,y,z,w,h,d,yaw,tint)=>{
    list.push({x,y,z,w,h,d,yaw,tint});
  };
  for(const h of lots){
    const {x,z,width:w,depth:d,height:H,rotation:a,side,district}=h;
    const bearing=footing(h,terrain);
    const y=h.ground=bearing.high;
    const base=h.foundation=bearing.high-bearing.low+9;
    const face=h.doorDirection=a+side*Math.PI/2;
    const span=h.frontage=side%2?d:w;
    const radius=(side%2?w:d)/2+1;
    const X=h.doorX=x+Math.sin(face)*radius,Z=h.doorZ=z+Math.cos(face)*radius;
    const sill=h.sill=terrain(X,Z)-1;
    const shop=district==="market" || district==="craft";
    const wide=shop?46:38,doorH=shop?80:76;
    const color=[0xc1a679,0xd3ba91,0xb29470][h.material];
    blocks(stone,x,y+(H-base)/2,z,w,H+base,d,a,color);
    blocks(lime,x,y+H+5,z,w+7,10,d+7,a,0xdcc299);
    collide(x,z,w+7,d+7,a,"building",-Infinity,y+H+10);
    function front(list,u,v,q,W,B,D,tint){
      blocks(list,X+u*Math.cos(face)+q*Math.sin(face),sill+v,
        Z-u*Math.sin(face)+q*Math.cos(face),W,B,D,face,tint);
    }
    const cedar=shop?0x784629:0x593521;
    front(wood,0,doorH/2,0,wide,doorH,3,cedar);
    for(let k=-2;k<=2;k++)front(wood,k*wide/5,doorH/2,1.65,wide/5-.7,doorH,1,0x895536);
    for(const sign of [-1,1]){
      front(lime,sign*(wide/2+3),doorH/2,3,6,doorH+1,10,0xdabf99);
      front(wood,0,doorH/2+sign*24,2.5,wide,4,2,0x53311d);
    }
    // Looking in from the lane, +local X is the right jamb. The upper
    // end leans into the opening and toward the interior (-local Z).
    front(wood,wide/2+1,doorH*2/3+3,8.4,1.9,6.6,1.6,0x482714);
    wood.at(-1).mezuzah=true;
    front(lime,0,doorH+4,4,wide+17,8,13,0xe3cfab);
    if(H>175)blocks(lime,x,y+109,z,w+4,6,d+4,a,0xd4b994);
    // Gaps in the parapets are deliberate access points for roof traversals.
    for(const axis of [0,1])for(const sign of [-1,1]){
      const len=axis?d:w, depth=axis?w:d;
      const gap=48,part=(len-gap)/2;
      for(const end of [-1,1]){
        const u=axis?sign*(depth/2-1):end*(gap+part)/2;
        const v=axis?end*(gap+part)/2:sign*(depth/2-1);
        const px=x+Math.cos(a)*u+Math.sin(a)*v,pz=z-Math.sin(a)*u+Math.cos(a)*v;
        blocks(stone,px,y+H+26,pz,axis?7:part,32,axis?part:7,a,color);
        collide(px,pz,axis?7:part,axis?part:7,a,"parapet",y+H+10,y+H+42);
      }
    }
  }
  for(const step of steps)
    blocks(lime,step.x,step.y-9,step.z,step.w,18,step.d,0,0xcbb292);
  // An over-street store room has a separate soffit so walking under it and
  // landing on it both use the same geometry. The two ends bear on the roofs.
  const pair=lots.filter(h=>h.district==="east" && h.z<1600);
  const bottom=pair[0].ground+pair[0].height+10;
  const top=bottom+95;
  blocks(stone,350,top-47.5,1485,116,95,86,0,0xb99a72);
  blocks(wood,350,bottom+4,1485,116,8,88,0,0x634531);
  blocks(lime,350,top-4,1485,116,8,90,0,0xe4cda0);
  for(const sign of [-1,1])blocks(wood,350,bottom+51,1485+sign*43,19,26,2,0x493526);
  collide(350,1485,116,90,0,"bridge",bottom,top);
  // Courtyard benches, loom supports, worktops and produce boards. Reserve
  // their whole footprint, including the legs, for movement and navigation.
  function table(x,z,w,d,height,tint){
    const y=terrain(x,z);
    blocks(wood,x,y+height-2,z,w,4,d,0,tint);
    for(const u of [-1,1])for(const v of [-1,1])
      blocks(wood,x+u*(w/2-3),y+height/2-5,z+v*(d/2-3),4,height+10,4,0,0x69442a);
    collide(x,z,w,d,0,"building",-Infinity,y+height);
  }
  table(-537,1062,65,18,18,0x8f6746);
  table(-467,1033,22,58,19,0x996d45);
  table(-410,216,20,69,36,0xa4774c);
  table(420,170,24,64,37,0xa4774c);
  for(const sign of [-1,1])table(sign*116,2525,60,19,36,0x835438);
  const dummy=new T.Object3D();
  function batch(list,name){
    const mat=new T.MeshLambertMaterial();
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,list.length);
    mesh.name=name;
    list.forEach(({x,y,z,w,h,d,yaw,tint,mezuzah},j)=>{
      dummy.position.set(x,y,z);
      dummy.scale.set(w,h,d);
      dummy.rotation.set(mezuzah?-.16:0,yaw,mezuzah ? .22 : 0,"YXZ");
      dummy.updateMatrix();
      mesh.setMatrixAt(j,dummy.matrix);
      mesh.setColorAt(j,new T.Color(tint));
    });
    mesh.receiveShadow=true;
    mesh.computeBoundingSphere();
    group.add(mesh);
    return mat;
  }
  quarter.stoneMaterials=[batch(stone,"Quarter houses"),batch(lime,"Limestone trim and stairs")];
  batch(wood,"Doors and courtyard furniture");
}
