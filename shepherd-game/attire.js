import {portrait} from "./portrait.js?v=3.32.0";
import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";

export const names=[
 ["모자","Headwear","כיסויי ראש"],["탈리트 카탄","Tallit katan","טלית קטן"],["속튜닉","Undertunic","כתונת תחתונה"]
];
const row=(price,tint,ko,en,he)=>({price,tint,label:[ko,en,he]});
export const wares=[
 [row(0,0xd5b690,"목동의 머릿수건","Shepherd’s wrap","מטפחת הרועה"),
 row(120,0x375283,"남색 스루가 키파","Blue knitted kippah","כיפה סרוגה כחולה"),
 row(50,0xf3e9db,"나 나흐 키파","Na Nach kippah","כיפת נ נח"),
 row(50,0x26202a,"검은 벨벳 야물케","Velvet yarmulke","כיפת קטיפה שחורה"),
 row(50,0x292531,"하바드 모자","Chabad fedora","כובע חב״ד"),
 row(80,0x603621,"슈트라이믈","Shtreimel","שטריימל"),
 row(50,0x29252c,"삼트 모자","Hasidic velvet hat","כובע סאמט"),
 row(80,0x964339,"적갈색 스루가 키파","Russet knitted kippah","כיפה סרוגה אדמדמה")],
 [row(0,0xeee4cc,"기본 아마포","Natural linen","פשתן טבעי"),
 row(120,0x415eac,"청색 · 은실 격자","Blue lattice","כחול ורשת כסף"),
 row(80,0xa5363c,"홍색 · 은실 물결","Crimson waves","אדום וגלי כסף"),
 row(80,0xbd9063,"연갈색 · 은실 마름모","Sand diamonds","חום בהיר ומעויני כסף"),
 row(80,0xdfb953,"황색 · 은실 이삭","Wheat in silver","צהוב ושיבולי כסף"),
 row(0,0x75225f,"자주색 · 금실 예복","Royal purple and gold","ארגמן וזהב")],
 [row(0,0xcba980,"기본 모래색","Natural sand","חול טבעי"),
 row(120,0x94b4da,"안개빛 파랑","Mist blue","תכלת מעושנת"),
 row(50,0xfff7e7,"우윳빛 흰색","Milk white","לבן חלבי"),
 row(50,0xb1b6bf,"진주 회색","Pearl grey","אפור פנינה"),
 row(80,0xb78569,"부드러운 밤색","Soft chestnut","חום ערמון"),
 row(80,0xf2d882,"밀짚 노랑","Straw yellow","צהוב קש"),
 row(50,0x494451,"먹빛 검정","Soft charcoal","שחור פחם"),
 row(120,0x252735,"검은 정장 세트","Black suit set","חליפה שחורה"),
 row(120,0xacaebb,"은빛 베키셰 세트","Silver bekishe set","בעקיטשע כסופה")]
];
export const special=5;
export function closet(saved){
 const worn=[0,0,0],owned=[1,1,1];
 for(let i=0;i<3;i++){
   owned[i]|=(saved?.owned?.[i]|0)&((1<<(i===1?special:wares[i].length))-1);
   const k=saved?.worn?.[i];
   if(Number.isInteger(k)&&k>0&&k<wares[i].length&&(owned[i]&(1<<k)))worn[i]=k;
 }
 return {worn,owned};
}
export function change(stock,wallet,i,j,price){
 const item=wares[i]?.[j];
 if(!item||i===1&&j===special)return "reward";
 const fresh=!(stock.owned[i]&(1<<j));
 if(fresh){
   const cost=price(item.price);
   if(wallet.money<cost)return "poor";
   wallet.money-=cost;
   stock.owned[i]|=1<<j;
 }
 stock.worn[i]=j;
 return fresh?"bought":"worn";
}

// One material for all colour combinations. Coordinates are the original
// bind positions on both the CPU-skinned mobile mesh and the GPU mesh.
function tailor(piece){
 const g=piece.mesh.geometry,m=piece.plain.clone();
 if(!g.boundingBox)g.computeBoundingBox();
 const b=g.boundingBox;
 const state={motion:piece.motion??{value:new T.Vector3()},loom:{value:new T.Vector4(1/(b.max.y-b.min.y),-(b.max.x+b.min.x)*.5,-b.min.y,-(b.max.z+b.min.z)*.5)},
   dyes:{value:new T.Vector3()},mantle:{value:new T.Color()},innerTone:{value:new T.Color()}};
 m.name="David · loom";
 m.customProgramCacheKey=()=>piece.joseph?"yosef-loom-337":"david-loom-332";
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,state);
   s.vertexShader="uniform vec4 loom; varying vec3 cloth;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n cloth=(position+loom.yzw)*loom.x;");
   s.fragmentShader="varying vec3 cloth; uniform vec3 dyes, mantle, innerTone;\n"+s.fragmentShader.replace("#include <map_fragment>",`
     #include <map_fragment>
     vec3 fabric=diffuseColor.rgb;
     float y=cloth.y,x=abs(cloth.x);
     float foil=0.;
     float pale=fabric.b/max(.03,fabric.r);
     float dye=smoothstep(.46,.64,pale)*smoothstep(.075,.24,fabric.g)*(1.-smoothstep(.124,.142,x));
     if(dyes.y>.5 && y>.287 && y<.716 && x<.148){
       float hem=y-.346-.92*x*x;
       float seam=min(abs(hem-.025),abs(y-.558));
       float trim=abs(x-.083+.025*(y-.56));
       float line=min(seam,trim);
       float aa=clamp(fwidth(line),.0006,.01);
       float edge=1.-smoothstep(.001,.001+aa,abs(line-.011));
       float u=seam<trim?cloth.x:y;
       float lattice=abs(fract(u*31.)-.5)*.018;
       if(dyes.y==2.)lattice=.005+.004*sin(u*165.);
       if(dyes.y==3.)lattice=.009-abs(fract(u*23.)-.5)*.018;
       if(dyes.y==4.)lattice=.009*fract(u*54.);
       float thread=1.-smoothstep(.001,.001+aa,abs(line-lattice));
       float braid=max(edge,thread);
       foil=braid*dye;
       vec3 base=mantle*mix(.56,1.,smoothstep(.012,.015,line));
       vec3 ink=mix(base,dyes.y==5.?vec3(1.38,.81,.22):vec3(1.21,1.34,1.5),braid);
       diffuseColor.rgb=mix(fabric,fabric.r*ink,dye);
     }
     if(dyes.z>.5 && y>.115 && y<.72){
       float linen=smoothstep(.033,.11,fabric.g)*smoothstep(.065,.16,pale)*(1.-smoothstep(.47,.73,pale));
       float skirt=smoothstep(.12,.13,y)*(1.-smoothstep(.284,.295,y));
       float sleeve=smoothstep(.103,.128,x)*smoothstep(.431,.448,y)*smoothstep(.50,.59,fabric.g/max(.035,fabric.r));
       float base=max(skirt,sleeve);
       float lightness=clamp(fabric.g*2.45+.14,.17,1.16);
       diffuseColor.rgb=mix(diffuseColor.rgb,innerTone*lightness,base*linen);
     }`).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.34,foil);")
      .replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\n metalnessFactor=mix(metalnessFactor,.35,foil);");
   portrait(s,state,piece.small);
   // The striped weave lives in bind space. No duplicate clothing shells or extra draw calls.
   if(piece.joseph)s.fragmentShader=s.fragmentShader.replace("#include <lights_physical_fragment>", `
     float darkLock=smoothstep(.655,.696,y)*(1.-smoothstep(.86,.91,y))
       *(1.-smoothstep(.054,.152,fabric.g))*smoothstep(1.62,2.4,fabric.r/max(.004,fabric.g));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.089,.048)*(.12+fabric.r)*(.86+.16*curl),darkLock);
     if(y>.117 && y<.71 && dyes.z<.5){
       float shirt=smoothstep(.048,.158,fabric.g)*smoothstep(.385,.55,fabric.g/max(.035,fabric.r));
       shirt*=1.-smoothstep(.180,.200,x)*(1.-smoothstep(.465,.49,y));
       shirt*=1.-smoothstep(.655,.71,y)*(1.-dye);
       if(dyes.y>.5&&y>.287&&x<.148)shirt*=1.-dye;
       float stripe=(y-.125+.0023*pleat+.004*sin(24.*cloth.z+cloth.x*12.))*19.;
       float k=mod(floor(stripe),6.);
       vec3 pigment=k<.5?vec3(.115,.25,.32):k<1.5?vec3(.84,.32,.052):
         k<2.5?vec3(.64,.085,.042):k<3.5?vec3(.95,.72,.42):k<4.5?vec3(.068,.32,.30):vec3(.53,.063,.041);
       float aa=clamp(fwidth(stripe),.01,.48),border=abs(fract(stripe)-.5);
       float line=1.-smoothstep(.022,.026+aa*.48,abs(border-.358));
       pigment=mix(pigment,vec3(.97,.745,.385),line*.83);
       pigment*=1.-.57*smoothstep(.425,.49,border);
       pigment=mix(pigment,vec3(.43,.235,.123),smoothstep(.25,.48,aa));
       diffuseColor.rgb=mix(diffuseColor.rgb,pigment*clamp(fabric.r*1.36+.065,.19,1.06)
          *(1.+.29*(weave.a-.5)+.075*pleat),shirt);
     }
     #include <lights_physical_fragment>
   `);
 };
 piece.state=state;return m;
}
export function fabric(piece,[hat,coat,tunic]){

 const material=piece.tailored??=tailor(piece),u=piece.state;
 u.dyes.value.set(hat,coat,tunic);
 u.mantle.value.setHex(wares[1][coat].tint);
 u.innerTone.value.setHex(wares[2][tunic].tint);
 return material;
}
const tau=2*Math.PI;
function makeHat(id,small){
 const list=[],colour=wares[0][id].tint,fur=id===5,steps=small?32:52;
 function add(g,c){
   const a=g.attributes.position,buf=new Float32Array(a.count*3),rgb=new T.Color(c);
   for(let i=0;i<a.count;i++)rgb.toArray(buf,3*i);
   g.setAttribute("color",new T.BufferAttribute(buf,3));list.push(g);
 }
 function band(points,c,shape=0){
   const g=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),steps),a=g.attributes.position;
   for(let i=0;i<a.count;i++){
     let x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=Math.hypot(z,x);
     if(shape===1)y+=.005*x*x-.058*z;
     if(shape===2&&y>103){x*=1-.20*Math.max(0,z/18);y+=.8*Math.cos(x*.28)}
     if(fur&&r>21){const s=1+.022*Math.sin(i*1.547);x*=s;z*=s;y+=.69*Math.cos(i*2.41)}
     a.setXYZ(i,x,y,z*1.03);
   }
   g.computeVertexNormals();add(g,c);
 }
 // Leave the original hairline exposed and carry the curl pattern around the cap.
 add(new T.SphereGeometry(1,small?16:24,12).scale(21.2,17.8,17.1).translate(.2,78,-5.5),0x63200e);
 for(let i=0;i<17;i++){
   const a=1.28+i*(tau-2.56)/16;
   const wave=Math.cos(a),y=74.5+5.3*wave+1.3*Math.sin(i*7.8);
   add(new T.SphereGeometry(1,small?6:8,small?4:6).scale(5,7.3,4.8).rotateZ(.37*Math.cos(i*5))
     .translate(19.3*Math.sin(a),y,19.6*wave-1),[0x752710,0x78290f,0x66200e][i%3]);
 }
 for(let i=0;i<24;i++){
   const a=i*tau/24;
   const geom=new T.SphereGeometry(1,small?6:9,small?4:6).scale(4.2,5.6+1.1*Math.sin(i*17),4.4);
   const lock=geom.attributes.position;
   for(let k=0;k<lock.count;k++){
     const y=lock.getY(k);
     lock.setX(k,lock.getX(k)+.63*Math.sin(.74*y+i));
     lock.setZ(k,lock.getZ(k)+.54*Math.cos(.78*y+2*i));
   }
   geom.computeVertexNormals();
   geom.rotateZ(.34*Math.sin(3*i));geom.translate(19.9*Math.sin(a),83.3+.2*Math.cos(a)+.77*Math.sin(i*78),20.1*Math.cos(a));
   add(geom,[0x76270f,0x892d12,0x68200d,0x9d3817][i%4]);
 }
 if(id===4||id===6){
   band([[21,91],[34,91],[35,91.6],[35,92.3],[32,92.7],[20,93.3]],colour,id===4?1:0);
   band([[23,92],[22,97],[21,106],[20,111],[18,113],[14,114],[9,110],[.01,109]],colour,id===4?2:0);
   band([[23.5,93],[23.15,96],[22.6,99]],0x100e16);
   band([[22.7,98.3],[22.7,99]],0x514353);
   add(new T.BoxGeometry(1.6,4.3,9).translate(-22.8,96,1),0x211d26);
 }else if(fur){
   band([[20,88],[29,88],[31,92],[32,104],[30,110],[22,111],[18,108],[.01,107]],colour);
   for(let i=0;i<steps*2;i++){
     const a=i*tau/(2*steps);
     const g=new T.SphereGeometry(1,5,4).scale(2.1,10+1.5*Math.sin(i*4.4),2.5).rotateZ(.07).translate(0,99,31).rotateY(a);
     add(g,[0x613723,0x43241a,0x3e271e,0x673c29,0x402318][i%5]);
   }
 }else{
   band([[24,88.4],[23.7,91],[22,95],[19,100],[15,104],[9,106.5],[.01,108]],colour);
   if(id!==3){
     const trim=id===2?0x1e2021:0xf1d8a4;
     for(const y of [89.3,93.3])band([[24.55-(y-89)*.345,y],[24.32-(y-89)*.345,y+.65]],trim);
     for(let j=0;j<36;j++){
       const g=new T.BoxGeometry(1.7,1.7,.85).rotateZ(.78).translate(0,91.6,23.8).rotateY(j*tau/36);add(g,trim);
     }
   }else for(let j=0;j<6;j++){
     const curve=new T.CatmullRomCurve3([[24,89],[22.4,95],[19.5,100],[15,104],[9,106.6],[.1,108.2]].map(([r,y])=>new T.Vector3(r,y,0)));
     add(new T.TubeGeometry(curve,10,.28,4).rotateY(j*tau/6),0x4a4448);
   }
 }
 const merged=mergeGeometries(list);
 for(const g of list)g.dispose();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide});
 mat.customProgramCacheKey=()=>"hat-stitch-315";
 mat.onBeforeCompile=s=>{
   s.vertexShader="varying vec3 felt;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n felt=position;");
   s.fragmentShader="varying vec3 felt;\n"+s.fragmentShader.replace("#include <color_fragment>",`
     #include <color_fragment>
     float h=atan(felt.x,felt.z)*112.;
     float curl=sin(h*.61+3.*sin(felt.y*1.81+sin(h*.16)));
     float fine=1.-smoothstep(1.3,4.,fwidth(h));
     diffuseColor.rgb*=1.+fine*.21*curl*(1.-smoothstep(84.,90.,felt.y));
     float v=felt.y*4.1;
     float strand=sin(h+2.*cos(v))*cos(v);
     diffuseColor.rgb*=1.+.13*strand*(1.-smoothstep(1.6,5.,fwidth(h)));
   `);
 };
 const hat=new T.Mesh(merged,mat);
 if(id===2){
   const canvas=document.createElement("canvas");canvas.width=512;canvas.height=64;
   const ctx=canvas.getContext("2d");ctx.direction="rtl";ctx.fillStyle="#241915";
   ctx.font="bold 47px 'DejaVu Sans', Arial, 'Noto Sans Hebrew', sans-serif";ctx.textAlign="center";ctx.fillText("נ נח נחמ נחמן מאומן",256,49,494);
   const bytes=ctx.getImageData(0,0,512,64).data;
   const texture=new T.DataTexture(new Uint8Array(bytes.buffer),512,64);
   texture.flipY=true;texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
   const script=new T.Mesh(new T.CylinderGeometry(20,23.9,6.5,32,1,true,-1.22,2.44),
     new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
   script.scale.z=1.05;script.position.y=96.9;hat.add(script);
 }
 hat.name="Headwear";return hat;
}
export function millinery(root,head,small){
 const anchor=new T.Group(),cache=new Map();
 root.updateWorldMatrix(true,false);head.updateWorldMatrix(true,false);
 // Store a neutral model-space frame as a child of the animated head.
 anchor.matrix.copy(head.matrixWorld).invert().multiply(root.matrixWorld);
 anchor.matrixAutoUpdate=false;head.add(anchor);
 let last=0;
 return id=>{
   if(last===id)return;
   anchor.clear();last=id;
   if(!id)return;
   if(!cache.has(id))cache.set(id,makeHat(id,small));
   anchor.add(cache.get(id));
 };
}
