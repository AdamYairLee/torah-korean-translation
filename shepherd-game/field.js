import * as Wadi from "./westBank.js?v=3.40.0";
import {peak,drawTrail} from "./wells.js?v=3.42.0";
import {mapSize,mapCenter,drawPlayer} from "./mapMarker.js?v=3.38.5";
import * as hills from "./northMap.js?v=3.42.0";
import {pin,well,flockBadge} from "./atlas.js?v=3.44.0";

import * as T from "./three.module.js";
import * as geo from "./geography.js?v=3.42.0";
import {roads,cityMouth} from "./town.js?v=3.9.0";
import {seed} from "./limestone.js?v=3.4.0";

// Keep the page still and rotate one baked relief map. The two axes and all
// actor overlays use one world scale, including the map's rectangular edges.
function atlas(quarter,stairs,route){
  const size=1024,ratio=size/(geo.HALF*2),mid=size/2;
  const map=document.createElement("canvas");map.width=map.height=size;
  const c=map.getContext("2d"),s=256;
  c.translate(mid,mid);c.scale(ratio,ratio);c.lineCap=c.lineJoin="round";
  function stroke(points,color,width,fill){
    c.beginPath();points.forEach(({x,z},n)=>n?c.lineTo(x,z):c.moveTo(x,z));
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  geo.drawMap(c,p=>p,1/ratio);
  for(const [a,b] of geo.cropRuns){
    for(const side of [68,114,160]){
      c.fillStyle="#7e812985";
      for(let z=a;z<b-46;z+=66)c.fillRect(geo.kidron(z)-side-18,z,36,54);
    }
    const bank=[];
    for(let z=a-60;z<=b+60;z+=25)bank.push({x:geo.creek(z).x,z});
    stroke(bank,"#216770",30);stroke(bank,"#82c4b4",12);
  }
  stroke(quarter.perimeter,"#563620",36,"#e9ce91c9");
  stroke(quarter.perimeter,"#956838",12);
  for(const [[x,z],[u,v],width] of roads)
    stroke([{x,z},{x:u,z:v}],"#fff1bd",Math.max(21,width*.55));
  c.fillStyle="#946c43";
  for(const house of [...quarter.houses,...(quarter.annexes||[])]){
    c.save();c.translate(house.x,house.z);c.rotate(-house.rotation||0);
    c.fillRect(-house.width*.5,-house.depth*.5,house.width,house.depth);c.restore();
  }
  c.fillStyle="#cfaa74";c.strokeStyle="#674221";c.lineWidth=26;
  c.fillRect(-580,-2570,1300,1040);c.strokeRect(-580,-2570,1300,1040);
  if(route?.length)stroke(route,"#fff1c9",49);
  for(const {course} of stairs){
    stroke(course,"#604731",54);stroke(course,"#ffeab3",27);
  }
  for(const [x,z] of [[0,3000],[0,-3000],[980,-120],[-1016,-120],[980,-2097]]){
    c.fillStyle="#fff2c8";c.fillRect(x-65,z-64,130,128);
    c.strokeStyle="#65391c";c.lineWidth=19;c.strokeRect(x-59,z-57,118,114);
  }
  return map;
}

let scale=.061;
function project(p,hero,yaw){
  const x=(p.x-hero.x)*scale,z=(p.z-hero.z)*scale;
  return [z*Math.sin(yaw)-x*Math.cos(yaw),-x*Math.sin(yaw)-z*Math.cos(yaw)];
}
export function fieldMap(quarter,stairs,route,state){
  const map=atlas(quarter,stairs,route);
  const view=state?.miniView??{dx:0,dz:0,scale:.061};
  if(state)state.cityChart=map;
  // Prepare both immutable chart layers behind the loading overlay. Neither
  // a northward pan nor crossing the first wadi should paint 680k pixels.

  hills.relief();
  return (c,mt,yaw,goal)=>{
    const player=mt.player.position;
    view.yaw=yaw;scale=view.scale;
    const side=scale*2*geo.HALF;
    const hero={x:player.x+view.dx,z:player.z+view.dz};
    c.save();c.clearRect(0,0,mapSize,mapSize);c.translate(mapCenter,mapCenter);
    c.save();c.rotate(yaw+Math.PI);
    c.save();c.scale(scale,scale);c.translate(-hero.x,-hero.z);
    hills.paint(c,hero.x,hero.z,148/scale,148/scale);c.restore();
    if(mt.jericho){
      const {x,z,rx,rz}=mt.jericho;
      c.save();c.strokeStyle="#865337";c.lineWidth=2;c.setLineDash([6,3]);c.beginPath();
      c.ellipse((x-hero.x)*scale,(z-hero.z)*scale,rx*scale,rz*scale,0,0,Math.PI*2);c.stroke();c.restore();
    }
    c.drawImage(map,-side/2-hero.x*scale,-side/2-hero.z*scale,side,side);
    if(!mt.journey && hero.z+148/scale> -120 && hero.z-148/scale<peak.z &&
      hero.x+148/scale>1020 && hero.x-148/scale<peak.x){
      c.save();c.strokeStyle='#754221';c.lineWidth=1.25;c.setLineDash([3,3]);
      drawTrail(c,mt.wells,x=>(x-hero.x)*scale,z=>(z-hero.z)*scale);c.restore();
    }
    c.restore();
    // Keep water names upright when the parchment rotates. Pick a
    // station away from the player arrow even when looking along the river.
    function waterName(label,x,y){
      const name=window.ShepherdI18n?.tr?.(label)??label;
      c.save();c.font='bold 10px Georgia,"Noto Serif CJK KR",serif';c.textAlign="center";
      c.fillStyle="#fff9dc";c.strokeStyle="#18525b";c.lineWidth=2.7;
      c.strokeText(name,x,y,112);c.fillText(name,x,y,112);c.restore();
    }
    if(mt.jericho){
      const [x,y]=project(mt.jericho,hero,yaw);
      if(Math.abs(x)<70&&Math.abs(y-22)<85)waterName("예릭호",x,y-22);
    }
    if(hero.z< -26000){
      const [kx,ky]=project({x:9530,z:-33900},hero,yaw);
      if(Math.abs(kx)<62&&Math.abs(ky)<88)waterName("키네레트(갈릴리) 호수",kx,ky);
    }
    if(hero.x+130/scale>8100&&hero.z-130/scale<430&&hero.z+130/scale> -31600){
      for(const offset of [-62,62,-42,42,0]){
        const z=hero.z+offset/scale;if(z< -31400||z>420)continue;
        const b=hills.banks(z),[x,y]=project({x:(b.left+b.right)*.5,z},hero,yaw);
        if(Math.abs(x)>54||Math.abs(y)>84||Math.hypot(x,y)<39)continue;
        waterName("야르덴 강",x,y);break;
      }
    }
    if(hero.z>650&&hero.z<24600&&hero.x>3900){
      for(const [a,b] of [[49,0],[38,-34],[38,34],[12,-53],[12,53],[-46,0]]){
        const z=hero.z+b/scale,wx=hero.x+a/scale;
        if(z<720||z>23400)continue;
        const row=hills.banks(z);
        if(wx<row.left+14/scale||wx>row.right-14/scale)continue;
        const [x,y]=project({x:wx,z},hero,yaw);
        waterName("사해",x,y);break;
      }
    }
    // A north-independent garment, contained inside the house footprint.
    if(mt.loomHouse){
      const [x,y]=project(mt.loomHouse,hero,yaw);
      if(Math.abs(x)<94&&Math.abs(y)<94){
        c.save();c.translate(x,y);
        const k=Math.min(1,scale*Math.min(mt.loomHouse.width,mt.loomHouse.depth)/9.4);
        c.scale(k,k);c.lineWidth=.95;c.lineJoin="round";c.strokeStyle="#192b42";
        c.beginPath();c.moveTo(-3.55,-3.9);c.lineTo(-1.35,-4);c.quadraticCurveTo(0,-.2,1.35,-4);
        c.lineTo(3.55,-3.9);c.lineTo(3.55,2.6);c.lineTo(-3.55,2.6);c.closePath();
        c.fillStyle="#fffbed";c.fill();c.stroke();
        c.fillStyle="#23538e";c.fillRect(-3.3,.1,6.6,1.05);
        for(const u of [-3,-2,2,3])c.fillRect(u-.38,2.6,.76,1.65);
        c.restore();
      }
    }
    function mark(p,r,color,edge="#452713"){
      const [x,y]=project(p,hero,yaw);
      if(Math.abs(x)>95||Math.abs(y)>95)return;
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
      c.lineWidth=1;c.strokeStyle=edge;c.stroke();
    }
    for(const p of [geo.pool,geo.spring,cityMouth])mark(p,3.8,"#2e959f","#0d4850");
    for(const cave of geo.caves){
      const [x,y]=project({x:cave.mouth,z:cave.z},hero,yaw);
      c.fillStyle="#53351f";c.beginPath();c.arc(x,y,4,Math.PI,2*Math.PI);c.fill();
    }
    for(const p of geo.markers)mark(p,3.6,"#c17537");
    if(!mt.journey){
      if(hero.z>7100&&hero.z<17300){
        const site=hero.z>12400?Wadi.masada:Wadi.gedi;
        const [sx,sy]=project(site,hero,yaw);
        if(Math.abs(sx)<59&&Math.abs(sy)<78)waterName(site===Wadi.masada?'마짜다':'엔 게디',sx,Math.hypot(sx,sy)<34?-35:sy);
        if(site===Wadi.gedi){
          mark(Wadi.cascade,3.1,'#309da3');
          const [cx,cy]=project(Wadi.lip,hero,yaw);
          c.fillStyle="#53351f";c.beginPath();c.arc(cx,cy,4,Math.PI,2*Math.PI);c.fill();
        }
      }
      const [a,b]=project(peak,hero,yaw);
      if(Math.abs(a)<88&&Math.abs(b)<88){
        c.save();c.fillStyle='#69371c';c.strokeStyle='#ffefbc';c.lineWidth=1.2;
        c.beginPath();c.moveTo(a,b-7);c.lineTo(a+6,b+4);c.lineTo(a-6,b+4);c.closePath();
        c.fill();c.stroke();c.restore();
        if(Math.abs(a)<60&&Math.abs(b-12)<82&&Math.hypot(a,b-12)>36)waterName('아자젤 산',a,b-12);
      }
    }
    for(const w of mt.wells||[]){const [a,b]=project(w,hero,yaw);if(Math.abs(a)<92&&Math.abs(b)<92){
        const pulse=mt.journey?.blink&&w===mt.wells[0];
        c.save();
        if(pulse){c.shadowBlur=6;c.shadowColor="#fff8c5";c.globalAlpha=.25+.75*(mt.journey.blinkSize-4.6)/5.4;}
        well(c,a,b,pulse?mt.journey.blinkSize:5.1);
        c.restore();
      }}
    for(const p of hills.sites){
      const [x,y]=project(p,hero,yaw);
      if(Math.abs(x)>94||Math.abs(y-8)>93)continue;
      mark(p,p.id?4.3:3,p.id?"#8f3e20":"#61805a");
      if(scale<.015&&!p.id&&p.name!=="베이트 엘"&&p.name!=="길보아산")continue;
      c.font="bold 11px Georgia,serif";c.textAlign="center";c.lineWidth=3;
      c.strokeStyle="#f4dcad";c.fillStyle="#462b16";
      const title=window.ShepherdI18n?.tr?.(p.name)??p.name;
      c.strokeText(title,x,y-8,84);c.fillText(title,x,y-8,84);
    }
    if(scale>.026)for(const p of hills.pens)mark(p,3.1,mt.northernPen?.id===p.id?"#245bc4":"#fff8db");
    if(!mt.northernPen)for(const sheep of mt.sheep)mark(sheep.position,2.2,"#fffae2","#694b30");
    for(const enemy of mt.enemies)if(enemy.userData.hp>0)mark(enemy.position,3.5,"#d5321f","#61160d");
    const [dx,dy]=project(goal,hero,yaw),k=Math.max(1,Math.abs(dx)/84,Math.abs(dy)/84);
    const x=dx/k,y=dy/k;
    if(!mt.journey||mt.journey.showCamp){
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    c.beginPath();c.arc(0,0,6,0,2*Math.PI);
    if(k>1){c.moveTo(5,-4);c.lineTo(11,0);c.lineTo(5,4);}
    c.lineWidth=5;c.strokeStyle="#774917";c.stroke();c.lineWidth=2.7;c.strokeStyle="#ffe761";c.stroke();c.restore();
    }
    const [px,py]=project(player,hero,yaw);
    let compassX=x>49&&y< -52?-76:76;
    if(mt.airHold){
      const [a,b]=project(mt.airHold,hero,yaw),edge=Math.max(1,Math.abs(a)/76,Math.abs(b)/76);
      flockBadge(c,a/edge,b/edge);
    }
    if(mt.pin){
      const [a,b]=project(mt.pin,hero,yaw),edge=Math.max(1,Math.abs(a)/89,Math.abs(b)/(b<0?78:91));
      if(Math.abs(a/edge-compassX)<24&&b/edge< -48)compassX=-compassX;
      pin(c,a/edge,b/edge,.92);
    }
    c.save();
    c.translate(compassX,-76);
    c.fillStyle="#f7e5b8e0";c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.fill();
    c.strokeStyle="#78542c";c.lineWidth=.9;c.stroke();
    c.rotate(yaw+Math.PI);c.fillStyle="#9d311b";c.beginPath();c.moveTo(0,-10);c.lineTo(3,2);c.lineTo(-3,2);c.fill();
    c.fillStyle="#493626";c.beginPath();c.moveTo(0,9);c.lineTo(3,2);c.lineTo(-3,2);c.fill();
    c.rotate(-yaw-Math.PI);
    c.fillStyle="#3d2316";c.textAlign="center";c.font="bold 10px serif";
    c.fillText("N",-15*Math.sin(yaw),15*Math.cos(yaw)+3);
    c.restore();
    drawPlayer(c,px,py);
    c.restore();
  };
}

// A distance-based footfall emitter, with one reusable instance buffer.
// The stream is painted into sloping terrain, so droplets land on that slope.
export function splash(scene,mobile){
  const limit=mobile?32:60,random=seed(78715);
  const spray=new T.InstancedMesh(new T.SphereGeometry(1,6,4),
    new T.MeshStandardMaterial({color:0xa3dfe7,roughness:.17,transparent:true,opacity:.82,depthWrite:false}),limit);
  spray.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",`
      float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
      float shine=smoothstep(.63,.98,dot(normal,normalize(vec3(-.35,.72,.65))));
      diffuseColor.a=.18+.52*rim+.28*shine;
      outgoingLight+=vec3(.43,.65,.8)*rim+vec3(.84,.94,1.)*shine;
      #include <opaque_fragment>
    `);
  };
  spray.material.customProgramCacheKey=()=>"kidron-droplets";
  spray.name="Kidron spray";spray.visible=false;spray.frustumCulled=false;
  spray.instanceMatrix.setUsage(T.DynamicDrawUsage);spray.count=0;scene.add(spray);
  const temp=new T.Object3D(),drops=Array.from({length:limit},()=>({time:-1}));
  let cursor=0,travel=0,foot=1,wet=false;
  return (hero,dx,dz,landed,dt)=>{
    const {x,z}=hero.position,step=Math.hypot(dx,dz);
    const touching=hero.userData.grounded&&geo.waterAt(x,z);
    if(touching&&step<26){
      travel+=step;
      if(landed||(!wet&&step>.01)||travel>=19){
        const angle=Math.atan2(dx,dz),speed=Math.min(1,step/(dt*195||1));
        const cx=x+foot*4*Math.cos(angle),cz=z-foot*4*Math.sin(angle);
        foot*=-1;travel=0;
        const count=(mobile?8:13)*(landed?2:1);
        for(let i=0;i<count;i++){
          const d=drops[cursor++%limit],a=random()*Math.PI*2;
          const v=(18+random()*51)*(landed?1.45:.8+.36*speed);
          Object.assign(d,{x:cx,z:cz,y:geo.ground(cx,cz)+1.4,time:0,
            vx:Math.sin(a)*v, vz:Math.cos(a)*v,vy:(45+random()*88)*(landed?1.32:.8+.25*speed),
            radius:.25+random()*.56});
        }
      }
    }else travel=0;
    wet=touching;
    if(!spray.visible&&!touching)return;
    let n=0;
    for(const d of drops){
      if(d.time<0)continue;
      const t=d.time+=dt,px=d.x+t*d.vx,pz=d.z+t*d.vz,py=d.y+t*(d.vy-268*t);
      if(py<geo.ground(px,pz)||t>.64){d.time=-1;continue;}
      const r=d.radius*(1-.94*t);
      temp.position.set(px,py,pz);temp.scale.set(r,r*(1+Math.abs(d.vy-536*t)/61),r);
      temp.rotation.set(d.vz*.008,0,-d.vx*.008);temp.updateMatrix();
      spray.setMatrixAt(n++,temp.matrix);
    }
    spray.count=n;spray.visible=n>0;
    if(n)spray.instanceMatrix.needsUpdate=true;
  };
}

// A small tracing of the 3.18 wall and house footprints lets the title map
// use the actual road graph before any of the city models are loaded.
export function previewCity(){
 const {house,wall}={"house":[[-799,275,128,254,-9],[-509,171,206,140,-14],[-186,192,200,196,16],[192,225,180,188,-31],[515,167,176,164,19],[783,252,110,224,14],[-783,628,116,208,31],[-478,460,168,128,-31],[-184,478,148,168,19],[215,526,192,140,21],[554,491,174,172,-12],[771,581,116,205,-19],[-735,974,122,232,17],[-499,730,124,186,-19],[-218,802,216,172,-21],[180,787,166,170,-26],[537,791,164,204,19],[-184,1136,188,202,19],[210,1116,212,182,-19],[536,1140,176,210,-17],[-470,1369,134,148,-26],[-162,1442,146,212,16],[-445,1628,182,156,21],[-158,1780,190,260,7],[-432,2033,154,258,12],[-146,2131,172,228,-9],[196,1488,200,200,0],[486,1489,160,160,0],[156,1797,168,244,10],[435,1852,204,174,33],[161,2150,186,240,14],[498,2185,170,150,-23],[-403,2340,170,188,30],[-130,2432,100,154,-7],[145,2448,146,172,14],[419,2444,132,140,-30],[-766,835,80,58,332],[-453,1737,88,60,21],[-531,2089,96,63,483],[604,2193,69,46,134],[276,832,76,49,131],[787,449,74,66,295]],"wall":[[0,2946],[46,2959],[93,2968],[140,2972],[187,2971],[235,2963],[283,2947],[331,2923],[378,2890],[425,2847],[470,2794],[515,2730],[557,2655],[598,2570],[636,2475],[671,2371],[704,2259],[733,2141],[760,2016],[784,1888],[805,1756],[824,1622],[841,1487],[856,1351],[869,1215],[881,1080],[892,945],[902,811],[911,677],[920,543],[928,408],[935,273],[941,137],[946,0],[949,-138],[951,-278],[951,-418],[948,-559],[943,-700],[942,-841],[950,-980],[964,-1118],[981,-1253],[997,-1385],[1011,-1513],[1019,-1638],[1021,-1759],[1014,-1875],[999,-1987],[980,-2095],[961,-2198],[952,-2297],[955,-2392],[961,-2482],[951,-2568],[909,-2649],[834,-2724],[736,-2794],[630,-2857],[527,-2914],[433,-2962],[346,-3002],[261,-3032],[183,-3053],[113,-3064],[52,-3064],[0,-3054],[-47,-3034],[-94,-3005],[-139,-2967],[-184,-2921],[-239,-2868],[-343,-2810],[-484,-2747],[-631,-2680],[-749,-2611],[-819,-2539],[-839,-2467],[-846,-2393],[-852,-2318],[-869,-2241],[-880,-2163],[-884,-2083],[-883,-2000],[-878,-1913],[-870,-1821],[-862,-1725],[-858,-1622],[-864,-1514],[-886,-1399],[-914,-1277],[-939,-1150],[-960,-1017],[-979,-880],[-993,-738],[-1005,-593],[-1012,-446],[-1016,-297],[-1017,-148],[-1014,0],[-1009,147],[-1000,292],[-989,436],[-977,576],[-962,714],[-945,850],[-927,982],[-908,1112],[-887,1240],[-865,1364],[-841,1487],[-816,1606],[-790,1722],[-762,1834],[-732,1942],[-701,2046],[-668,2144],[-633,2238],[-597,2325],[-560,2406],[-521,2480],[-480,2548],[-439,2609],[-397,2664],[-355,2713],[-312,2756],[-268,2795],[-224,2829],[-180,2859],[-136,2886],[-91,2909],[-46,2929]]};
 return atlas({
   houses:house.map(([x,z,width,depth,a])=>({x,z,width,depth,rotation:a/100})),
   perimeter:wall.map(([x,z])=>({x,z}))
 },[],null);
}
