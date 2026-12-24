import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
import {houses} from "./masonry.js?v=3.31.0";
export {dressBlocks,parchment} from "./masonry.js?v=3.31.0";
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
  [705,-1370],[811,-1630],[818,-1920],[811,-2097],[720,-2097]);
lane(2.5,[0,45],[-348,42],[-498,-155],[-532,-486],[-495,-744],[-510,-1210],
  [-708,-1430],[-737,-2140],[-624,-2450],[-613,-2596],[-507,-2608],[-380,-2645],[0,-2735],[0,-3000]);
lane(2.6,[538,-115],[980,-120]);
lane(2.25,[-495,-744],[0,-707],[497,-744]);
// Western family courtyards and potters' lane. A short branch ends at a yard.
lane(1.65,[-348,42],[-348,337],[-306,425],[-324,672],[-382,753],[-404,942],
  [-339,1047],[-352,1278],[-273,1486],[-306,1621],[-323,1834],[-271,1948],[-299,2129],[-256,2288],[-216,2554],[0,2620]);
lane(1.35,[-705,42],[-659,334],[-620,457],[-637,653],[-622,824],[-589,901],
  [-612,1156],[-635,1373],[-584,1498],[-596,1710],[-529,1868],[-323,1834]);
lane(2.1,[-705,42],[-348,42]);
lane(1.55,[-659,334],[-508,300],[-348,337],[0,350]);
lane(1.7,[-637,653],[-588,605],[-395,567],[-324,672],[-126,616],[0,650]);
lane(1.35,[-589,901],[-404,942]);
lane(1.25,[-339,1047],[-180,948],[24,1010]);
lane(1.8,[-612,1156],[-548,1238],[-352,1278],[-131,1292],[0,1340]);
lane(1.22,[-584,1498],[-526,1519],[-388,1480],[-318,1553],[-306,1621]);
lane(1.4,[-271,1948],[-155,1955],[0,2010]);
lane(1.3,[-256,2288],[-127,2307],[12,2340]);
lane(1.12,[-339,1047],[-388,1148],[-478,1191]);
lane(1.25,[-323,1834],[-409,1789],[-564,1807]);
// Staggered turns between neighbouring courtyards. Cross streets on
// opposite sides of the market lane meet at different junctions.
lane(1.7,[356,35],[343,283],[416,410],[332,627],[405,744],[366,916],
  [411,1080],[355,1310],[355,1630],[278,1762],[284,1988],[354,2140],[308,2320],[277,2568],[0,2620]);
lane(1.32,[704,38],[654,244],[726,371],[658,620],[686,780],[664,994],
  [691,1191],[631,1360],[646,1612],[601,1710],[598,1921],[476,2003],[368,2018],[284,1988]);
lane(1.75,[356,35],[704,38]);
lane(1.25,[0,350],[159,391],[273,368],[343,283]);
lane(1.35,[416,410],[540,315],[726,371]);
lane(1.5,[0,650],[178,647],[332,627],[658,620]);
lane(1.3,[24,1010],[245,925],[366,916],[664,994]);
lane(1.5,[0,1340],[201,1265],[355,1310],[477,1291],[631,1360]);
lane(1.55,[355,1630],[505,1612],[646,1612]);
lane(1.3,[0,2010],[136,1955],[284,1988]);
lane(1.55,[12,2340],[184,2303],[308,2320],[403,2308],[487,2326],[546,2294]);
lane(2.4,[-498,-155],[-1016,-120]);
lane(1.55,[811,-2097],[980,-2097]);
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
  // Each block follows a different bend of the lane. Short work sheds
  // near the market lead up to higher living quarters and store rooms.
  const plan=[
    ["craft",[
      [-799,275,3.2,6.35,2.65,-5,1],[-509,171,5.15,3.5,2.75,-8,2],[-186,192,5,4.9,2.65,9,2],
      [192,225,4.5,4.7,2.6,-18,2],[515,167,4.4,4.1,2.9,11,2],[783,252,2.75,5.6,2.4,8,3]]],
    ["court",[
      [-783,628,2.9,5.2,2.95,18,1],[-478,460,4.2,3.2,4.15,-18,1],[-184,478,3.7,4.2,2.8,11,0],
      [215,526,4.8,3.5,3.45,12,3],[554,491,4.35,4.3,3.3,-7,0],[771,581,2.9,5.12,2.55,-11,3],
      [-735,974,3.05,5.8,3.2,10,1],[-499,730,3.1,4.65,2.75,-11,2],[-218,802,5.4,4.3,2.85,-12,2],
      [180,787,4.15,4.25,3.3,-15,2],[537,791,4.1,5.1,3.45,11,2],
      [-184,1136,4.7,5.05,3.25,11,3],[210,1116,5.3,4.55,2.75,-11,1],[536,1140,4.4,5.25,3.15,-10,3]]],
    ["west",[
      [-470,1369,3.35,3.7,2.8,-15,2],[-162,1442,3.65,5.3,2.75,9,3],
      [-445,1628,4.55,3.9,2.45,12,2],[-158,1780,4.75,6.5,2.6,4,1],
      [-432,2033,3.85,6.45,3.5,7,1],[-146,2131,4.3,5.7,2.55,-5,1]]],
    ["east",[
      [196,1488,5,5,3.2,0,3],[486,1489,4,4,4.65,0,1],
      [156,1797,4.2,6.1,3.2,6,1],[435,1852,5.1,4.35,3.55,19,3],
      [161,2150,4.65,6,2.7,8,3],[498,2185,4.25,3.75,2.95,-13,3]]],
    ["market",[
      [-403,2340,4.25,4.7,2.45,17,2],[-130,2432,2.5,3.85,2.3,-4,1],
      [145,2448,3.65,4.3,2.35,8,3],[419,2444,3.3,3.5,2.55,-17,2]]]
  ];
  for(const [kind,rows] of plan)for(const row of rows)lot(kind,...row);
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

// Paired inlays mark the tested running jumps from the south market.
export const roofWays=[[33,25,23,21,17,14,8,2],[34,30,28,26,18,19,16,10,4]];
export const cityMouth={x:750,z:792};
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
      const gap=Math.min(len-24,86),part=(len-gap)/2;
      for(const end of [-1,1]){
        const u=axis?sign*(depth/2-1):end*(gap+part)/2;
        const v=axis?end*(gap+part)/2:sign*(depth/2-1);
        const px=x+Math.cos(a)*u+Math.sin(a)*v,pz=z-Math.sin(a)*u+Math.cos(a)*v;
        // Keep the landing height. Wrap each return with a recessed bed,
        // two limestone capstones and a weathered toe below the coping.
        const rail=(u,v,b,h,tint,thick,len)=>{
          blocks(stone,x+Math.cos(a)*u+Math.sin(a)*v,y+H+b,z-Math.sin(a)*u+Math.cos(a)*v,
            axis?thick:len,h,axis?len:thick,a,tint);
        };
        rail(u,v,22,24,color,7,part);
        rail(u,v,35,2,0x896641,8,part);
        const pieces=part>29?2:1;
        const split=.44+.11*Math.sin(x*.042+v);
        for(let j=0;j<pieces;j++){
          const l=pieces===1?0:j?split:0,r=pieces===1?1:j?1:split;
          const off=(.5*(l+r)-.5)*part;
          rail(u+(axis?0:off),v+(axis?off:0),39,6,j?0xc1a27d:0xe4c89e,10,part*(r-l)-.29);
        }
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
  const top=bottom+50;
  blocks(stone,350,top-25,1485,116,50,86,0,0xb99a72);
  blocks(wood,350,bottom+4,1485,116,8,88,0,0x634531);
  blocks(lime,350,top-4,1485,116,8,90,0,0xe4cda0);
  for(const sign of [-1,1])blocks(wood,350,bottom+25,1485+sign*43,19,26,2,0x493526);
  collide(350,1485,116,90,0,"bridge",bottom,top);
  // Courtyard benches, loom supports, worktops and produce boards. Reserve
  // their whole footprint, including the legs, for movement and navigation.
  quarter.benches=[];
  function table(x,z,w,d,height,tint,seat=false){
    const y=terrain(x,z);
    if(seat)quarter.benches.push({x,z,w,d,top:y+height});
    blocks(wood,x,y+height-2,z,w,4,d,0,tint);
    for(const u of [-1,1])for(const v of [-1,1])
      blocks(wood,x+u*(w/2-3),y+height/2-5,z+v*(d/2-3),4,height+10,4,0,0x69442a);
    collide(x,z,w,d,0,"building",-Infinity,y+height);
  }
  table(-537,1062,65,18,18,0x8f6746,true);
  table(-467,1033,22,58,19,0x996d45,true);
  table(-410,216,20,69,36,0xa4774c);
  table(420,170,24,64,37,0xa4774c);
  for(const sign of [-1,1])table(sign*116,2525,60,19,36,0x835438);
  table(-422,1037,20,72,20,0x845235,true);
  table(758,948,72,22,21,0x855839,true);
  // Stone hood and dark lintelled opening in the eastern water court.
  const h=terrain(783,792);
  const back=terrain(858,792);
  blocks(stone,848,(h+95+back-46)/2,792,83,h+95-back+46,111,0,0xbda17c);
  collide(848,792,83,111,0,"building",-Infinity,h+95);
  for(const sign of [-1,1]){
    blocks(stone,789,h+27,792+sign*44,68,126,20,0,0xbda17c);
    collide(789,792+sign*44,68,20,0,"spring-rock",-Infinity,h+90);
  }
  blocks(wood,808,h+37,792,6,84,70,0,0x1d1711);
  blocks(lime,788,h+86,792,74,18,114,0,0xe6c999);
  blocks(wood,750,h+78,792,6,10,112,0,0x73502e);
  for(let j=-1;j<=1;j++)blocks(wood,746,h+78,792+j*10,3,8,5,0,0x50c7b7);
  collide(808,792,6,70,0,"building",-Infinity,h+78);
  collide(788,792,74,114,0,"spring-rock",h+77,h+95);
  // Offset low rooms break up long facades and double as steps from a yard.
  quarter.annexes=[];
  for(const [id,side,u,width,depth,rise] of [
    [12,2,6,80,58,51],[22,0,-31,88,60,46],
    [24,3,43,96,63,59],[31,1,16,69,46,62],
    [15,1,-19,76,49,58],[11,2,9,74,66,52]
  ]){
    const house=lots[id],a=house.rotation+side*Math.PI/2;
    const r=(side%2?house.width:house.depth)/2+depth/2-3;
    const x=house.x+u*Math.cos(a)+r*Math.sin(a),z=house.z-u*Math.sin(a)+r*Math.cos(a);
    const base=terrain(x,z)-44,top=terrain(x,z)+rise;
    blocks(stone,x,(base+top)/2,z,width-4,top-base,depth-2,a,0xae885e);
    blocks(lime,x,top-3,z,width,6,depth,a,0xe6d1a4);
    blocks(wood,x+Math.sin(a)*depth/2,top-20,z+Math.cos(a)*depth/2,width*.47,9,3,a,0x4c3022);
    collide(x,z,width,depth,a,"building",-Infinity,top);
    quarter.annexes.push({x,z,width,depth,rotation:a});
  }
  const inlays=[];
  for(const [j,way] of roofWays.entries()){
    const start=lots[way[0]],a=start.rotation,sign=j?-1:1;
    for(const band of [-1,1]){
      const r=sign*(start.width/2+2.8),v=band*22;
      const x=start.x+r*Math.cos(a)+v*Math.sin(a),z=start.z-r*Math.sin(a)+v*Math.cos(a);
      blocks(inlays,x,start.ground+start.height-21,z,3,41,12,a,j?0x167476:0xad4b25);
      blocks(inlays,x,start.ground+start.height-35,z,4,4,12,a,0xffe4af);
    }
  }
  for(const [k,path] of roofWays.entries())for(let j=1;j<path.length;j++){
    const a=lots[path[j-1]],b=lots[path[j]];
    for(const [from,to] of [[a,b],[b,a]]){
      const yaw=Math.atan2(to.x-from.x,to.z-from.z),angle=yaw-from.rotation;
      const offset=Math.min(from.width/Math.abs(Math.sin(angle)),from.depth/Math.abs(Math.cos(angle)))*.5;
      const Y=from.ground+from.height+10;
      for(const [gap,length,tint] of [[12,16,k?0x167476:0xad4b25],[23,4,0xffe4af]]){
        blocks(inlays,from.x+Math.sin(yaw)*(offset-gap),Y+.6,from.z+Math.cos(yaw)*(offset-gap),
          34,1.2,length,yaw,tint);
      }
    }
  }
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
  quarter.stoneMaterials=[houses(group,[...stone,...lime])];
  batch(inlays,"Roof crossing marks");
  batch(wood,"Doors and courtyard furniture");
}

// Convert only the outer colonnade in court space. Quantized mobile vertices
// may have no headroom, so write floating positions before rebaking bounds.
export function fitCourt(model,base){
  model.updateMatrixWorld(true);
  const p=new T.Vector3();
  model.traverse(mesh=>{
    if(!mesh.isMesh||mesh.geometry.userData.courtFit)return;
    const g=mesh.geometry,src=g.attributes.position,inv=mesh.matrixWorld.clone().invert();
    const dst=new T.BufferAttribute(new Float32Array(src.count*3),3);
    for(let i=0;i<src.count;i++){
      p.fromBufferAttribute(src,i).applyMatrix4(mesh.matrixWorld);
      const {x,z}=p;
      if(Math.abs(x)>484.8&&Math.abs(z)>464.8){
        p.x=Math.sign(x)*649;p.z=Math.sign(z)*519;
      }else if(x< -360||z< -335||z>325){
        p.x=(x+461)*1294/946-647;
        p.z=(z+450)*1034/895-517;
      }
      // Bury the separate stair run below the slab. Leave the altar rim,
      // its four projecting horns, and the sanctuary entrance intact.
      if(x>245&&x<292&&z>=-237&&z< -162&&
        (Math.abs(x-246)<1.7||Math.abs(x-291)<1.7))p.y=base+1;
      p.applyMatrix4(inv);dst.setXYZ(i,p.x,p.y,p.z);
    }
    g.setAttribute("position",dst);g.computeBoundingBox();g.computeBoundingSphere();
    g.userData.courtFit=true;
  });
}
export function courtEdge(root,base,collide,material){
  const group=new T.Group();group.name="Temple boundary and altar ramp";root.add(group);
  const pieces=[];
  function block(x,z,w,d,h,bottom=4){
    pieces.push(new T.BoxGeometry(w,h,d).translate(x,base+bottom+h*.5,z));
    collide(x,z,w,d,bottom,bottom+h);
  }
  // Eastern wall leaves a single opening on the sanctuary axis.
  for(const [a,b] of [[-520,-114],[20,520]]){
    block(641,(a+b)/2,18,b-a,142);
    block(641,(a+b)/2,23,b-a,8,146);
    for(let z=a+27;z<b-12;z+=57)block(627,z,13,15,145);
  }
  for(const z of [-116,22])block(635,z,42,24,176);
  block(635,-47,40,122,48,120);
  for(const [x,z,w,d] of [[-645,0,12,1040],[0,-515,1290,12],[0,515,1290,12]]){
    // A continuous foot course closes the low seam on both asset tiers.
    block(x,z,w,d,11);
  }
  const wall=new T.Mesh(mergeGeometries(pieces),material);
  wall.castShadow=wall.receiveShadow=true;group.add(wall);
  const slope=new T.BoxGeometry(45,1,67),p=slope.attributes.position;
  for(let j=0;j<p.count;j++){
    const z=p.getZ(j)-192.5;
    p.setXYZ(j,268+p.getX(j),base+(p.getY(j)<0?1:4+37.65*(-159-z)/67),z);
  }
  slope.computeVertexNormals();
  const ramp=new T.Mesh(slope,material);ramp.name="Temple altar incline";
  ramp.castShadow=ramp.receiveShadow=true;group.add(ramp);
}
