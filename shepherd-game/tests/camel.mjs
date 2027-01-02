// Run from shepherd-game with node tests/camel.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../three.module.js';
import {CamelRig} from '../CamelRig.js?v=3.23.0';
import {banks,midstream,outside,confine} from '../travel.js?v=3.20.0';
for(let z=-3720;z<=11320;z+=5){
 const x=midstream(z);
 if(z<=10290){const b=banks(z);assert(Math.abs(b.left+b.right-2*x)<1e-6)}
 assert(!outside(x-.01,z));assert(outside(x+.01,z));
 const p={x:22500,z};confine(p);
 assert.equal(x,p.x);
}
const source=readFileSync(new URL('../game.js',import.meta.url),'utf8');
let maxError=0,lastCount=Infinity;
for(const mobile of [false,true]){
 const rig=new CamelRig({mobile}),v=new T.Vector3();
 assert.equal(rig.getObjectByName('saddleSocket'),rig.saddleSocket);
 assert.equal(rig.strides.length,4);
 let tri=0,draws=0;
 rig.traverse(o=>{if(o.isMesh){draws++;tri+=o.geometry.index.count/3}});
 assert(tri<lastCount&&draws<=26);lastCount=tri;
 rig.setHeadLookAt(.3,.2).setBodyLean(.04,.06).setLegAngles('hindRight',.5,-.6);
 assert.equal(rig.legs.hindRight.upper.rotation.z,.5);
 assert(rig.head.rotation.y>0);
 let kicks=0;rig.onFootfall=(_id,x,y,z,run)=>{assert(Math.abs(terrain(x,z)-y)<1e-6);if(run>.75)kicks++};
 const scale=mobile?40:1;
 const terrain=(x,z)=>scale*(.083*Math.sin(x/scale*2.5)+.103*Math.sin(z/scale*2));
 rig.scale.setScalar(scale);
 let touching=0;
 for(let i=0;i<300;i++){
   const speed=i<75?2:i<240?12:0;
   rig.rotation.y+=.004;
   rig.position.x+=Math.cos(rig.rotation.y)*speed*scale/60;
   rig.position.z-=Math.sin(rig.rotation.y)*speed*scale/60;
   rig.position.y=terrain(rig.position.x,rig.position.z);
   rig.updateProceduralGait(speed,.24,1/60,terrain);
   for(const l of rig.strides){
     const error=l.foot.getWorldPosition(v).distanceTo(l.goal)/scale;
     assert(error<1e-5,'ankle '+l.id+' '+error);maxError=Math.max(maxError,error);
     if(l.planted){
       touching++;
       const gap=(v.y-terrain(v.x,v.z))/scale;
       assert(gap>=.10199&&gap<.112);
     }
   }
 }
 assert(kicks>14&&touching>200&&rig.gallop<.01);
 rig.dispose();console.log({mobile,tri,draws,kicks,touching,maxError});
}
// Exercise the actual purchase, duplicate protection, pickup and return handlers.
const methods=source.slice(source.indexOf('function isCamel()'),source.indexOf('function camelFrame('));
assert(methods.includes('function bringCamel()'));
new Function('t','CamelRig','assert',`
 const town={metre:40},IS_MOBILE_DEVICE=true,pt=30,i=new t.Scene();
 const mt={player:new t.Group(),penSite:{x:0,z:0}};
 const p=mt.player;p.position.set(0,pt,100);
 p.userData={grounded:true,lastSafePosition:new t.Vector3(),bodyRoot:new t.Group(),bodyBaseY:0};
 let b=true,S=true,N=false,mount=null,G=false,at={},saved=0,L="sling";
 const track=()=>{},Re=()=>{},selectBelt=()=>{};
 const ut={money:499,respect:0},rift={depth:()=>0},te=()=>0,jt=()=>false;
 const e=()=>({classList:{contains:()=>false}}),nearSheepPen=()=>true,marketText=k=>k;
 const stopIdle=()=>{},eo=()=>{},kt=()=>{},$e=()=>{},oo=()=>saved++,closePen=()=>{b=false};
 const salePrice=n=>ut.respect>90?n*.9:n;
 ${methods}
 bringCamel();assert(!mt.camelOwned&&ut.money===499);
 ut.money=500;bringCamel();assert(mt.camelOwned&&ut.money===0&&saved===1);
 b=true;const a=mt.camel;bringCamel();assert.equal(a,mt.camel);
 boardCamel();assert.equal(mount,a);stableCamel();
 assert(!mount&&!mt.camel&&mt.camelOwned&&!i.children.length);
 bringCamel();assert(mt.camel&&ut.money===0&&saved===1);stableCamel();
`)(T,CamelRig,assert);
console.log('Jordan and Dead Sea centerline, terrain IK, merchant and saddle checks passed.');
// Verify the atlas, including language order, without relying on system fonts.
const {dressPen}=await import('../landscape.js?v=3.21.0');
const oldDocument=globalThis.document,load=T.TextureLoader.prototype.load;
try{
 globalThis.document={};
 T.TextureLoader.prototype.load=function(path,onLoad){
   const bytes=readFileSync(new URL('../'+path,import.meta.url));
   assert.equal(bytes.toString('ascii',8,12),'WEBP');
   const texture=new T.Texture();texture.name=path;onLoad(texture);return texture;
 };
 for(const mobile of [false,true])for(const [row,label] of ['가축 상점','Livestock shop','חנות בעלי חיים'].entries()){
   const stall=new T.Group();dressPen(stall,label,mobile);
   const levels=stall.getObjectByName('Livestock sign').levels;
   const [{object:near},{object:far}]=levels;
   assert.equal(near.material,far.material);
   assert(far.geometry.index.count<near.geometry.index.count);
   const mat=near.material;
   for(const kind of ['map','normalMap','roughnessMap'])assert.equal(mat[kind].name.includes('-m321'),mobile);
   assert.equal(mat.map.colorSpace,T.SRGBColorSpace);
   const {uv,position}=near.geometry.attributes;
   let glyphs=0;
   for(let j=0;j<position.count;j++){
     const v=uv.getY(j);
     if(position.getY(j)>60){
       assert.equal(Math.floor((.5-v)*6),row);glyphs++;
     }else assert(v>.5);
   }
   assert(glyphs>0);
 }
}finally{
 T.TextureLoader.prototype.load=load;
 if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;
}
console.log('Livestock PBR maps, near/far geometry, all 3 inscriptions and both resolutions passed.');
// Screen-right offset is independent of world heading and pitch. Each
// material that can cross the reticle shares one per-animal sight flag.
{
 const mt={player:{position:new T.Vector3(45,17,21)}};
 const sight=new Function('mt',source.slice(source.indexOf('function ridingSight('),source.indexOf('function forkShot('))+';return ridingSight;')(mt);
 for(let n=0;n<72;n++){
   const yaw=n*Math.PI/36;
   const delta=sight(mt.player.position.clone(),yaw).sub(mt.player.position);
   assert.equal(delta.y,81);
   assert(Math.abs(delta.x*Math.sin(yaw)+delta.z*Math.cos(yaw))<1e-6);
   assert(Math.abs(-delta.x*Math.cos(yaw)+delta.z*Math.sin(yaw)-19)<1e-6);
 }
 const c=new CamelRig({mobile:true}),materials=new Set();
 c.traverse(o=>{if(o.isMesh)materials.add(o.material)});
 for(const mat of materials){
   const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <clipping_planes_fragment>'};
   mat.onBeforeCompile(shader);
   assert.equal(shader.uniforms.riderSight,c.sight);
   assert(shader.fragmentShader.includes('discard'));
 }
 c.dispose();
}

// Exercise region boundaries, following, saving and returning to the shop.
const geo=await import('../geography.js');
const sample=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)+a.length));
const core=sample('function isCamel()', 'function leaveMount(');
const city=sample('function northBypassWidth(', 'function Kt(')+sample('function Yt(', '// The navigation grid');
new Function('t','geo','CamelRig','assert',`
 const town={metre:40},pt=30,playerRadius=13,IS_MOBILE_DEVICE=true;
 const i=new t.Scene(),p=new t.Group(),shop={x:204,z:3136};
 const mt={player:p,penSite:shop,camelOwned:true,guide:{route:()=>null}};
 const Ft=[{x:0,z:0,wallRX:980,wallRZ:3000}];
 const rift={depth:x=>x>9000?32:0,outside:()=>false};
 let mount=null,G=false,at={},N=false,L='sling',blocked=false;
 const Re=()=>{},selectBelt=()=>{},canFloat=()=>false,stopIdle=()=>{},eo=()=>{},te=()=>0,he=()=>0;
 const jt=()=>blocked,playerInCity=()=>Yt(p.position.x,p.position.z),nearSheepPen=()=>false;
 p.userData={grounded:true,lastSafePosition:new t.Vector3(),bodyRoot:new t.Group(),bodyBaseY:0};
 ${city}
 ${core}
 assert(camelStableZone(204,3250)&&camelStableZone(1450,0));
 assert(!camelStableZone(1750,0)&&!camelStableZone(0,-3550));
 for(const z of [-1400,0,900]){
   assert(!camelStableZone(geo.central(z),z));
   assert(!camelStableZone(geo.central(z)-400,z));
 }
 for(const x of [-1340,2040,5600]){
   p.position.set(x,pt,0);p.rotation.y=Math.PI/2;
   mount=camelAt(x,0,0);const a=mount;
   blocked=true;assert(!dismount()&&mount===a);blocked=false;
   assert(dismount()&&a.follow&&mt.camel===a&&nearbyCamel());
   boardCamel();assert(mount===a&&!a.follow);
   dismount();
   for(let j=0;j<210;j++){
     if(j<145)p.position.x+=(x<0?-1:1)*6;
     camelFrame(p,0,0,1/30);
   }
   assert(mt.camel===a&&a.follow&&camelGap(a.position,p.position)<145);
   const record={x:a.position.x,z:a.position.z,yaw:a.rotation.y};
   stableCamel(false);restoreFollower(record);
   assert(mt.camel.follow&&camelGap(mt.camel.position,record)<.001);
   stableCamel(false);
 }
 p.position.set(8998,pt,0);mount=camelAt(8998,0,0);dismount();
 const coast=mt.camel.position.clone();p.position.x=9400;
 for(let j=0;j<30;j++)camelFrame(p,0,0,1/30);
 assert(mt.camel.follow&&mt.camel.position.equals(coast));
 p.position.set(204,pt,3250);mount=mt.camel;
 assert(dismount()&&mt.camelOwned&&!mt.camel&&!mount);
`)(T,geo,CamelRig,assert);
console.log('Tyropoeon, Olives, wilderness, shoreline, remount, restore and stable passed');
