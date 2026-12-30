import * as Lake from "./kinneret.js?v=3.44.4";
import {profile} from "./valleyData.js?v=3.39.0-r1";
import {stoneNoise as noise} from "./limestone.js?v=3.4.0";
import {channel,banks,lakeY,waterLevel} from "./jordan.js?v=3.42.0";
import {samples,cols,rows} from './ridgeData.js?v=3.24.0';
const {min,max,floor,hypot,sin,cos,abs}=Math;
const blend=(a,b,k)=>a+(b-a)*k;
export function ease(v,a,b){const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export const start=-3800,end=-37160,unit=95/3;
export const towns=[
 {id:1,name:'쉴로',x:1525,z:-11990,rx:472,rz:382,base:713,gates:[4,12]},
 {id:2,name:'슉헴',x:1316,z:-17236,rx:552,rz:355,base:531,gates:[0,10]},
 {id:3,name:'베이트 쉐안',x:7476,z:-26945,rx:493,rz:422,base:-117,gates:[4,12]}
];
// Every new playable city gets a livestock shelter. IDs persist in saves:
// never renumber them. Reserve its lot and a clear south entrance, then
// verify both maps, boarding, save/reload and free collection in that city.
export const pens=[...towns,...Lake.ports].map(site=>{
 const [dx,dz,scale]=site.pen??[118,-114,1];
 return {x:site.x+dx,z:site.z+dz,id:site.id,scale,site};
});
export const penById=new Map(pens.map(p=>[p.id,p]));
if(penById.size!==pens.length)throw Error('Duplicate livestock shelter ID');
export const spring={name:'하로드 샘',x:3388,z:-28441};
export const sites=[{name:'베이트 엘',x:27,z:-7629},towns[0],{name:'그리짐산',x:958,z:-16760},
 towns[1],{name:'에발산',x:1064,z:-17952},{name:'길보아산',x:4732,z:-26310},towns[2],spring];
export const path=[[0,-3800],[27,-7629],[700,-9400],[1525,-11990],[1780,-14100],[2310,-16040],[2110,-17236],[2810,-18620],[3510,-20740],[4640,-23110],[5670,-25130],[6550,-26390],[7476,-26945],[7360,-28050],[5210,-28580],[3388,-28441]];
const ridgeCamps=[[980,-5470],[-932,-6940],[1850,-8640],[-345,-10560],[2680,-12890],[995,-14890],[3120,-16480],[3830,-18570],[2680,-20470],[5390,-21920],[3980,-23830],[6290,-24830],[8690,-26510],[6760,-29120],[2340,-27760],[320,-25870],[-1830,-22400],[-1250,-13500],[-1780,-17300],[1180,-23500],[7820,-22700]];
export const camps=[...ridgeCamps,...Lake.pastures];
export function road(z){
 let i=1;while(i<path.length-1&&z<path[i][1])i++;
 const [x0,z0]=path[i-1],[x1,z1]=path[i];
 return blend(x0,x1,ease(z,z0,z1))+sin(z*.006)*28+sin(z*.0028)*45;
}
export const eastLimit=z=>{const b=banks(z);return (b.left+b.right)*.5};
export function district(x,z){
 if(z< -29710)return Lake.region(x,z);
 if(x>8400&&x>banks(z).left-260)return "야르덴 강";
 for(const t of sites)if(hypot(x-t.x,z-t.z)<(t.id?575:t===spring?348:t===sites[5]?1390:505))return t.name;
 return z< -27700?'하로드 골짜기':'쇼므론 산지';
}
export const altarSite={x:1210,z:-17995}, pillowSite={x:-180,z:-6950};
const footprints=[altarSite,pillowSite];
export function harodZ(x){
 const u=Math.max(x-spring.x,0);
 return spring.z-44*sin(u*.006)-52*sin(u*.002)-.028*u+ease(u,3850,4990)*(53*sin(.004*u)+18*cos(.009*u));
}
export function basin(x,z){
 const u=x-spring.x;
 return min(hypot(u/1.46,z-spring.z),u>0&&x<9500?abs(z-harodZ(x))*(1.81+.24*sin(u*.009)+.16*cos(u*.005)):1e4);
}
export function harodY(x,z=harodZ(x)){
 const down=.055*ease(x,3650,8900)+.945*ease(x,6740,9300);
 return blend(waterY,blend(waterLevel(harodZ(9300)),waterLevel(z),ease(x,9100,9300)),down);
}
export const inHarod=(x,z)=>z< -27900&&z> -29200&&x>2950&&x<9500&&basin(x,z)<175;
export function surfaceY(x,z){
 return z< -27700&&z> -29400&&x>2700&&x<9300 ? harodY(x,z):waterLevel(z);
}
function dem(x,z){
 const a=max(0,min(cols-1.001,(x+7600)/95)),b=max(0,min(rows-1.001,(-z-3800)/95)),i=floor(a),j=floor(b),k=i+j*cols;
 return blend(blend(samples.charCodeAt(k),samples.charCodeAt(k+1),a-i),
  blend(samples.charCodeAt(k+cols),samples.charCodeAt(k+cols+1),a-i),b-j)*5-275;
}
export const seaY=lakeY;
export const waterY=(-26-715)*1.28;
// Reproject the measured western watershed to the game's long, winding
// river. Fade out before the authored Harod basin and the Gilboa pass.
function influence(x,z){
 return ease(x,2375,4420)*ease(-z,3800,5860)*(1-ease(-z,23400,26010));
}
function descent(x,z,y,amount){
 if(!amount)return y;
 const row=banks(z),d=row.left-x;
 if(d< -450)return y;
 // Do not imprint every meander on the mountain ridges.
 const end=8970+240*ease(-z,5100,31400);
 const t=(x-2375)/(end-2375);
 const elevation=profile(t,(-z-3800)/95);
 const river=profile(1,(-z-3800)/95);
 const rise=max(0,elevation-river);
 const grade=1-ease(t,.04,.92);
 const ridge=blend(row.level+rise*1.28,(elevation-715)*1.28,grade);
 const measured=blend(ridge,row.level+max(0,d-960)*.228,.32*ease(t,.04,.44));
 // Broad alluvial floor, interrupted by wadi fans and a low bank lip.
 const flood=max(0,d),alluvium=row.level+9+.028*flood+
   (6*sin(x*.0033+z*.004)+3*cos(z*.013+x*.005))*ease(flood,90,680);
 const fan=1110+145*sin(z*.0017)+90*cos(z*.004);
 const foothills=blend(alluvium,max(alluvium,measured),ease(flood,fan*.72,fan*2.34));
 return blend(y,foothills,amount*ease(d,-450,0));
}
function shape(x,z){
 const amount=influence(x,z);
 let y=descent(x,z,(dem(x,z)-715)*1.28,amount);
 const roughness=amount?blend(1,.09+.91*ease(banks(z).left-x,550,3400),amount):1;
 const warp=noise(x*.0016,z*.0012,92);
 const fold=noise(x*.0035+.41*warp,z*.0021,79);
 const channel=abs(noise(x*.0016+fold*.21,z*.0019+warp*.28,73));
 const crag=4*noise(x*.014,z*.012,89)+6*fold;
 // Keep the measured ridge silhouette and protect roads, camps and springs.
 const wild=ease(abs(x-road(z)),135,510)*ease(-z,4000,5800)*(1-ease(x,8200,12300));
 y+=roughness*wild*(33*warp+15*fold-48*(1-ease(channel,.012,.25))+
       4.2*Math.tanh(2.4*sin(y*.09+.021*x+fold)));
 y+=roughness*crag*(.32+.68*ease(abs(x-road(z)),40,130));
 for(const site of towns){
   const v=abs(z-site.z);if(v>880)continue;
   const d=hypot((x-site.x)/site.rx,v/site.rz);
   y=blend((site.base-715)*1.28,y,ease(d,1.065,1.92));
 }
 for(const [cx,cz] of ridgeCamps){
  const v=abs(z-cz);if(v>600||abs(x-cx)>600)continue;
  y=blend(descent(cx,cz,(dem(cx,cz)-715)*1.28,influence(cx,cz))+.06*crag,y,ease(hypot(x-cx,v),335,595));
 }
 if(z< -26200){
  // A sightline over the valley toward the distant Kinneret backdrop.
  const d=-z-26310,cut=ease(d,0,440)*(1-ease(d,5450,6060))*(1-ease(abs(x-4732-.63*d),420,1170));
  y=blend(y,min(y,-420-.127*d+crag),cut);
 }
 return y;
}
// Cache just the sampled grid in 38x38 pages. Same triangles for movement,
// shadows, map shading and the near terrain. Do not allocate a full world mesh.
function stoneFold(x,z){
 return 109*noise(x*.0017,z*.0013,27)+68*noise(x*.004,z*.003,67)+16*sin(x*.007+z*.009);
}
const pages=new Map();
export function vertex(i,j,base){
 const col=Math.floor(i/38),row=Math.floor(j/38),key=col+1000*row;
 let page=pages.get(key);if(!page){page=new Float32Array(1444).fill(NaN);pages.set(key,page)}
 const k=i-col*38+38*(j-row*38);
 if(!Number.isNaN(page[k]))return page[k];
 const x=i*unit,z=start-j*unit;
 // Where the northern DEM has full weight, skip the discarded Shomron
 // erosion, valley and former channel calculations. Keep the same grid.
 if(z<=-31050&&x>=5100){
   page[k]=Lake.height(x,z,0);return page[k];
 }
 let h=shape(x,z);
 // Behind the river: gradually rise into the eastern plateau. No
 // extrusion of the DEM's final column or the desert's northern edge.
 if(x>7800){
   const b=banks(z),d=x-b.right;
   if(d>0){
     const folds=stoneFold(x,z);
     const rise=610*ease(d+folds*1.35,680,5260)+365*ease(d,3400,7900);
     const far=b.level+32+rise+folds*ease(d,270,3100);
     h=blend(h,far,ease(d,0,490)*max(ease(z,-31300,-28400),ease(d,2650,4150)));
   }
 }
 const width=45+31*ease(x,4300,9200)+12*sin(x*.0021)*ease(x,3800,6400);
 if(j<width){
   const weight=ease(j,0,width);
   let rim=base(x,start);
   if(j>0&&x>3980){
     const radius=min(380,j*10);
     const relaxed=(base(x-radius,start)+base(x+radius,start)+
       base(x-.46*radius,start)+base(x+.46*radius,start)+rim)/5;
     rim=blend(rim,relaxed,ease(j,0,18))+
       stoneFold(x,z)*ease(j,0,26)*.32;
   }
   h=blend(rim,h,weight)+ease(x,3550,5400)*(1-ease(x,13800,16300))*sin(weight*Math.PI)*.72*stoneFold(x,z);
 }
 if(j>0&&x>6500){
  const original=h;h=channel(x,z,h);
  const strength=ease(-z,4050,5700)*(1-ease(-z,24450,26200));
  if(strength){
   const bank=banks(z),d=bank.left-x;
   // Keep the wet channel itself and its collision depth unchanged.
   const plain=bank.level+9+.028*d+3*sin(x*.004+z*.005);
   const terrain=blend(plain,original,ease(d,1040,2220));
   h=blend(h,terrain,strength*ease(d,88,230));
  }
  if(h!==original)for(const [cx,cz] of ridgeCamps){
   if(abs(x-cx)<880&&abs(z-cz)<880)h=blend(original,h,max(ease(hypot(x-cx,z-cz),354,740),1-ease(banks(z).left-x,195,336)));
  }
 }
 // Keep the Beit Shean foundation level and the nearby camp above
 // the active channel. Preserve inundation only in the actual water mesh.
 if(z< -24800 && z> -30000 && x>6650){
   const town=towns[2],b=banks(z),d=b.left-x;
   const protect=1-ease(hypot((x-town.x)/town.rx,(z-town.z)/town.rz),1.065,1.65);
   h=blend(h,(town.base-715)*1.28,protect);
   if(d>0)h=max(h,b.level+min(14,.071*d)*ease(d,0,85));
 }
 // Carve last, so neither the long-distance vista nor the Jordan bank can dam the tributary.
 if(z< -27600&&z> -29500&&x>2700&&x<9500){
   const d=basin(x,z)+7*sin(.045*x+.027*z)+5*cos(.067*z-.013*x);
   if(d<415){
     const campWeight=ease(hypot(x-6760,z+29120),345,454),prior=h;
     const level=surfaceY(x,z),edge=x<8980?1:ease(banks(z).left-x,0,145);
     const raised=blend(level+8,Math.max(level+8,h),ease(d,152,415));
     const profile=level-6+14*ease(d,38,152);
     h=blend(min(h,blend(profile,h,ease(d,84,143))),d<152?profile:raised,edge);
     // A shallow gravel bar under the west side of the Jordan confluence.
     if(x>8910&&d<390)h=max(h,level-5-34*ease(d,235,385));
     if(campWeight<1)h=blend(prior,h,campWeight);
   }
 }
 // A modest cut and fill for the two ruin footprints. Keep collision and render vertices shared.
 for(const site of footprints){
   const d=abs(z-site.z);if(d>230)continue;
   const r=site===altarSite?144:51;if(abs(x-site.x)>r+85)continue;
   h=blend(shape(site.x,site.z),h,ease(hypot(x-site.x,d),r,r+85));
 }
 if(z< -29520)h=Lake.height(x,z,h);
 page[k]=h;return page[k];
}
export function height(x,z,base){
 const a=x/unit,b=(start-z)/unit,i=floor(a),j=floor(b),u=a-i,v=b-j;
 const l=vertex(i,j,base),r=vertex(i+1,j+1,base);
 return u>v?l*(1-u)+r*v+vertex(i+1,j,base)*(u-v):l*(1-v)+r*u+vertex(i,j+1,base)*(v-u);
}
