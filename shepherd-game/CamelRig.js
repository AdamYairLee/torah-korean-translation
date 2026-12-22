// Dromedary. Local units are metres, +X is forward, +Y up, -Z left.
// All surfaces, including clothing and tack, are generated at construction.
import * as T from './three.module.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),tau=Math.PI*2;
const {sin,cos,atan2,hypot,abs,min,max,pow}=Math,{clamp,smoothstep,lerp}=T.MathUtils;
const node=(parent,name,x=0,y=0,z=0)=>{
 const a=new T.Group();a.name=name;a.position.set(x,y,z);parent.add(a);return a;
};
// At oblique downward angles the sight line can cross the neck. Feather
// only the small occluded area, keeping the rest opaque and depth-tested.
// Interleaved screen-space noise is fixed across frames, even at low FPS.
function sightGuard(material,sight){
 const init=material.onBeforeCompile,base=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>base+"-rider-sight";
 material.onBeforeCompile=(shader,renderer)=>{
   init.call(material,shader,renderer);
   shader.uniforms.riderSight=sight;
   shader.fragmentShader='uniform float riderSight;\n'+shader.fragmentShader.replace(
    '#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     if(riderSight>0.5){
       float delta=dot(vViewPosition.xy,vViewPosition.xy);
       float depth2=vViewPosition.z*vViewPosition.z;
       if(delta<.020*depth2){
         float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
         if(smoothstep(.0016*depth2,.020*depth2,delta)<=grain)discard;
       }
     }`);
 };
}
function skin(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});
 m.onBeforeCompile=q=>{
   q.vertexShader='attribute vec2 coat; varying vec2 fleece; varying vec3 grainAt;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfleece=coat;grainAt=position;');
   q.fragmentShader=`
    varying vec2 fleece;varying vec3 grainAt;
    float fibre(vec2 p){
      vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));
      v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
    }
    float mottle(vec2 p){
      vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
      return mix(mix(fibre(i),fibre(i+vec2(1,0)),f.x),mix(fibre(i+vec2(0,1)),fibre(i+1.),f.x),f.y);
    }
   `+q.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 st=grainAt.xy+grainAt.z*vec2(.39,-.86);
     float coatMask=max(fleece.x,0.);
     float fleck=mottle(st*46.);
     float wisps=mottle(vec2(st.x*554.+fleck*1.6+st.y*152.,st.y*142.));
     float detail=(1.-smoothstep(.001,.006,length(fwidth(st))))*step(0.,fleece.x);
     float tuft=detail*(wisps-.5)+.43*(fleck-.5)*coatMask;
     diffuseColor.rgb*=1.+(.12+.27*coatMask)*tuft+.17*coatMask*(mottle(st*8.)-.5);
   `).replace('#include <roughnessmap_fragment>',`
     float roughnessFactor=fleece.x<0. ? .41 : clamp(.64+.25*coatMask+.12*tuft,.4,1.);
   `).replace('#include <normal_fragment_maps>',`
     normal=normalize(normal+vec3(-dFdx(tuft),-dFdy(tuft),0.)*(.09+.29*coatMask)*detail);
   `).replace('#include <opaque_fragment>',`
     vec3 Nw=inverseTransformDirection(normal,viewMatrix);
     float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
     float back=.25;
     #if NUM_DIR_LIGHTS > 0
       back+=max(0.,-dot(normal,directionalLights[0].direction));
     #endif
     float energy=clamp(length(reflectedLight.indirectDiffuse)+length(reflectedLight.directDiffuse),0.,1.);
     outgoingLight+=energy*(vec3(1.,.48,.18)*fleece.y*(rim*.52+.09)*back+
        vec3(.28,.14,.055)*max(-Nw.y,0.)*coatMask*.47+vec3(.23,.16,.08)*rim*coatMask);
     #include <opaque_fragment>`);
 };
 return m;
}
// Bake every static detail into the nearest animated pivot. No skinning textures.
function sculpt(material,low){
 const batches=new Map();let seed=326;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function add(owner,g,color,fur=0,trans=0,shade=null){
   g.computeVertexNormals();
   if(!batches.has(owner))batches.set(owner,{pos:[],n:[],c:[],fx:[],idx:[]});
   const b=batches.get(owner),base=b.pos.length/3,p=g.attributes.position,n=g.attributes.normal,col=new T.Color(color);
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=shade?shade(x,y,z):1;
     const k=typeof s==='number'?s:1,t=typeof s==='number'?col:s;
     b.pos.push(x,y,z);b.n.push(n.getX(i),n.getY(i),n.getZ(i));
     b.c.push(t.r*k,t.g*k,t.b*k);b.fx.push(fur,trans);
   }
   for(let j=0;j<(g.index?.count??p.count);j++)b.idx.push(base+(g.index?g.index.getX(j):j));
   g.dispose();
 }
 function surface(o,p,i,...args){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);add(o,g,...args);
 }
 function finish(){
   for(const [owner,b] of batches){
     const g=new T.BufferGeometry();
     for(const [name,data,n] of [['position',b.pos,3],['normal',b.n,3],['color',b.c,3],['coat',b.fx,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n));
     g.setIndex(b.idx);const mesh=new T.Mesh(g,material);mesh.castShadow=!low;mesh.receiveShadow=true;
     mesh.name=owner.name+' surface';owner.add(mesh);
   }
   batches.clear();
 }
 const ell=(o,x,y,z,a,b,c,color,tilt=0,fur=0,trans=0,rx=0,n=low?7:10)=>{
   add(o,new T.SphereGeometry(1,n,n/2+1).scale(a,b,c).rotateX(rx).rotateZ(tilt).translate(x,y,z),color,fur,trans);
 };
 const cord=(o,pts,r,col,fur=0)=>{
   const path=new T.CatmullRomCurve3(pts.map(v=>V(...v)));
   add(o,new T.TubeGeometry(path,max(3,(pts.length-1)*(low?2:3)),r,low?4:6),col,fur);
 };
 // Centreline and dorsal, lateral and ventral radii have independent splines.
 function loft(o,sections,color,shade,trans=0,n=low?11:17,fur=1){
   const curve=new T.CatmullRomCurve3(sections.map(([x,y])=>V(x,y)));
   const radii=new T.CatmullRomCurve3(sections.map(a=>V(a[2],a[3],a[4]??a[2])),false,'catmullrom',.36);
   const m=(sections.length-1)*(low?2:3),p=[],idx=[];
   for(let j=0;j<=m;j++){
     const t=j/m,c=curve.getPoint(t),d=curve.getTangent(t),r=radii.getPoint(t);
     for(let i=0;i<n;i++){
       const a=tau*i/n,v=cos(a)*max(.0005,cos(a)>0?r.x:r.z),z=sin(a)*max(.0005,r.y);
       p.push(c.x-d.y*v,c.y+d.x*v,z);
       if(j<m){const k=j*n+i,l=j*n+(i+1)%n;idx.push(k,l,k+n,l,l+n,k+n)}
     }
   }
   for(let i=1;i<n-1;i++)idx.push(0,i+1,i,n*m,n*m+i,n*m+i+1);
   surface(o,p,idx,color,fur,trans,shade);
 }
 function fringe(o,seq,count,len,col){
   const p=[],idx=[],line=new T.CatmullRomCurve3(seq.map(a=>V(...a)));
   for(let j=0;j<count;j++){
     const u=line.getPoint(rnd()),w=.005+.012*rnd(),k=p.length/3,d=len*(.35+.76*rnd()),z=u.z+(rnd()-.5)*.048;
     p.push(u.x-w,u.y,z,u.x+w,u.y,z,u.x-d*.41,u.y-d,z+.016*(rnd()-.5));
     p.push(...p.slice(-9));idx.push(k,k+1,k+2,k+3,k+5,k+4);
   }
   surface(o,p,idx,col,1,.32);
 }
 // Horizontal section planes keep the lips and nose from folding through
 // one another at the stop. Each section has its own roof, floor and width.
 function profile(o,rings,n,shade,fur=1,deform=null){
   const p=[],ix=[],m=rings.length-1;
   for(const [j,[x,y,up,w,down=up]] of rings.entries()){
     for(let i=0;i<n;i++){
       const a=tau*i/n,dy=cos(a),z=w*sin(a);
       const xyz=[x,y+dy*(dy>0?up:down),z];
       p.push(...(deform?deform(xyz,dy,j):xyz));
       if(j<m){const k=j*n+i,l=j*n+(i+1)%n;ix.push(k,l,k+n,l,l+n,k+n)}
     }
   }
   for(let i=1;i<n-1;i++)ix.push(0,i+1,i,n*m,n*m+i,n*m+i+1);
   surface(o,p,ix,0xffffff,fur,0,shade);
 }
 // Fold the outer and inner pinna into a hollow shell around the ear pivot.
 function pinna(o,s,len,w,sweep,outer,inner,tip){
   const p=[],ix=[],c=[],n=low?10:16;
   const rings=[[0,.58],[.18,.92],[.37,1],[.64,.79],[.84,.51],[.966,.23],[1,.045]];
   for(const [j,[v,r]] of rings.entries()){
     for(let i=0;i<n;i++){
       const a=tau*i/n,d=cos(a),lip=sin(a),inside=max(0,d)*sin(v*Math.PI);
       p.push(-sweep*v+w*r*(.59*d-.67*inside*inside),len*v,s*(w*.39*v+w*r*lip));
       c.push(new T.Color(outer).lerp(new T.Color(tip),v*v*.87).lerp(new T.Color(inner),smoothstep(inside,.28,.68)));
       if(j){const k=j*n+i,l=j*n+(i+1)%n;ix.push(...(s>0?[k-n,k,l-n,l-n,k,l]:[k-n,l-n,k,l-n,l,k]))}
     }
   }
   let i=0;surface(o,p,ix,outer,1,.48,()=>c[i++]);
 }
 return {ell,cord,loft,profile,pinna,surface,fringe,finish};
}
const tan=0xb58452,sable=0x80502d,dark=0x452619,hide=0x673522,flax=0xe3bb78,brass=0xc99145,red=0x96382a,indigo=0x214347;
// Build the cornea as an almond between two uneven eyelid curves. The outer
// margins taper under the cheek and brow. Both lash rows share the head batch.
function eye(h,side,low,surface,ell){
 const cols=low?10:18;
 function socket(u,v){
   const arc=pow(max(0,1-u*u),.77);
   const x=.061+.036*u,y=.039-.005*u+v*arc*(v>0?.016:.0125);
   const z=.129-.008*u-.006*u*u+.007*arc*(1-v*v);
   return [x,y,side*z];
 }
 function sheet(rows,point,color,fur){
   const p=[],ix=[];
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const k=p.length/3,l=k+cols+1;
     p.push(...point(2*i/cols-1,j/rows));
     if(i<cols&&j<rows) ix.push(...(side>0?[k,k+1,l,l,k+1,l+1]:[k,l,k+1,l,l+1,k+1]));
   }
   surface(h,p,ix,0xffffff,fur,0,color);
 }
 sheet(low?4:8,(u,v)=>socket(u,2*v-1),(x,y)=>{
   const iris=(x-.063)/.024,v=(y-.04)/.014;
   const pupil=smoothstep(iris*iris+v*v*2.2,.25,.59);
   return new T.Color(0x100e0a).lerp(new T.Color(0x62351c),pupil*max(.04,1-abs(iris)*.55)*clamp(.56-v,.12,1));
 },-1);
 for(const d of [-1,1]){
   const shades=d>0?[0x26180f,0x382016,0x875533,0x996337,0xcd9c62,0xb98750]:[0x38241b,0x533423,0x84583d,0xae7e56,0xd29c64,0xb98653];
   let count=0;
   sheet(5,(u,f)=>{
     const t=d>0?f:1-f,[x,y,z]=socket(u,d),arc=1-u*u;
     return [x+u*t*.016,y+d*t*(.014+(d>0?.028:.015)*arc),z+side*(.0007+sin(t*Math.PI)*.006*arc-t*t*(.021+.006*u)-.028*t*pow(u,4))];
   },()=>new T.Color(shades[d>0?Math.floor(count++/(cols+1)):5-Math.floor(count++/(cols+1))]),.77);
 }
 const p=[],ix=[];
 for(let row=0;row<2;row++)for(let j=0;j<(low?9:19);j++){
   const u=-.94+1.85*(j+row*.39)/(low?9:19),[x,y,z]=socket(u,1);
   const l=(1-row*.28)*(.011+.007*(1-u*u)+.002*sin(14*j)),k=p.length/3;
   const top=y+.001+row*.002;
   p.push(x-.0013,top,z,x+.0013,top,z,x-.004+u*.006,top+l*(.49+.16*cos(j)),z+side*l);
   p.push(...p.slice(-9));ix.push(k,k+1,k+2,k+5,k+4,k+3);
 }
 surface(h,p,ix,0x2e1c13,0);
 ell(h,...socket(.31,.39),.0038,.0027,.0016,0xffefce,-.19,-1,0,0,6);
}
function shape(r,low){
 const {ell,cord,loft,fringe,surface,profile,pinna,finish}=sculpt(r.material,low);
 const {chest:c,pelvis,neckBase:b,neckTop:u,head:h,jaw,tail}=r;
 const warm=(x,y,z)=>.88+.22*sin(y*2+x*2)+.13*cos(z*9+x*8);
 // Dromedary rib cage, pendent brisket and slightly folded single hump.
 // Broad croup behind the saddle, tucked-up flank and deeper front brisket.
 loft(c,[[-1.205,0,.02,.018],[-1.15,0,.146,.143,.198],[-1.04,0,.234,.239,.26],[-.866,0,.287,.29,.292],[-.724,0,.301,.287,.282],[-.56,0,.284,.273,.305],[-.414,0,.286,.284,.37],[-.2,0,.298,.332,.432],[.05,0,.306,.362,.47],[.34,0,.319,.35,.467],[.59,0,.3,.318,.452],[.78,0,.244,.24,.33],[.89,0,.124,.127,.19],[.91,0,.007,.014]],tan,(x,y,z)=>.72+.33*smoothstep(y,-.41,.24)+.08*sin(9*x+y),0,low?14:22);
 loft(c,[[-.68,.184,.03,.052],[-.49,.20,.13,.212],[-.33,.245,.215,.233],[-.175,.25,.396,.221],[-.088,.26,.477,.192],[.044,.256,.444,.168],[.19,.223,.29,.194],[.38,.205,.123,.195],[.58,.16,.02,.023]],0xb7834c,(x,y)=>1.08-.38*smoothstep(y,.49,.7),.55);
 // The hip rotates inside the torso, keeping the contour continuous at a run.
 ell(pelvis,-.04,.01,0,.32,.257,.283,0xb3804e,-.12,1);
 ell(c,.51,-.438,0,.143,.049,.111,0x714834,.04,1);
 loft(b,[[-.21,0,.105,.104],[-.08,-.034,.234,.218],[.14,-.058,.221,.184],[.305,-.02,.183,.15],[.421,.107,.15,.133],[.461,.209,.138,.112]],tan,warm);
 loft(u,[[-.052,-.125,.108,.098],[.003,-.015,.15,.128],[.055,.18,.129,.107],[.097,.372,.12,.1],[.112,.52,.119,.105],[.13,.61,.101,.091],[.151,.656,.053,.062]],0xbd8b54,warm);
 for(const s of [-1,1]){
   cord(u,[[-.118,-.09,s*.036],[-.065,.145,s*.023],[-.008,.37,s*.029],[.018,.545,s*.015]],.025,sable,1);
   fringe(u,[[-.115,-.06,s*.041],[-.067,.18,s*.039],[.008,.48,s*.032]],low?48:108,.09,0x865329);
   fringe(c,[[-.25,.454,s*.072],[-.11,.657,s*.065],[.004,.714,s*.047],[.16,.576,s*.074]],low?52:130,.062,0x8f5c32);
   fringe(b,[[.01,-.249,s*.067],[.191,-.258,s*.048],[.378,-.174,s*.047]],low?48:112,.128,sable);
 }
 // Poll, cheekbone, roman nose and split prehensile upper lip.
 const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),clamp(t,0,1));
 profile(h,[[-.168,0,.01,.014],[-.145,0,.068,.066,.079],[-.111,0,.105,.097,.128],
   [-.051,0,.14,.123,.159],[.007,0,.15,.131,.167],[.066,0,.139,.124,.159],
   [.113,0,.115,.108,.137],[.151,-.007,.092,.095,.122],[.188,-.02,.084,.084,.11],
   [.229,-.038,.081,.078,.098],[.27,-.053,.079,.085,.091],[.309,-.062,.078,.093,.09],
   [.341,-.069,.076,.099,.089],[.364,-.073,.069,.097,.09],[.386,-.078,.056,.085,.087],
   [.404,-.082,.039,.066,.081],[.415,-.091,.021,.043,.066],[.419,-.109,.01,.024,.03]],
   low?18:28,(x,y,z)=>{
     const orbit=Math.exp(-((x-.06)**2+(y-.041)**2)/.003);
     const col=mix(0xbb8650,0xe1b681,.64*smoothstep(x,.18,.36)+.48*smoothstep(-y,.09,.15));
     return mix(mix(col,0x55341f,orbit*.83),0x664233,smoothstep(x,.34,.434)*smoothstep(-y,.065,.135));
   },.95,([x,y,z],d)=>{
     const lip=smoothstep(x,.345,.417)*smoothstep(-y,.075,.145);
     const cleft=lip*Math.exp(-z*z/.000128);
     return [x+lip*.012-cleft*.016,y+.012*cleft,z*(1+lip*.15)];
   });
 profile(jaw,[[-.078,-.007,.029,.048],[-.013,-.028,.065,.106,.07],[.05,-.041,.063,.107,.078],
   [.102,-.049,.055,.092,.077],[.154,-.063,.047,.079,.066],[.213,-.079,.042,.066,.05],
   [.281,-.096,.044,.068,.046],[.341,-.105,.04,.077,.049],[.38,-.107,.037,.067,.043],
   [.395,-.104,.029,.049,.033],[.402,-.105,.019,.027,.019],[.403,-.104,.006,.01]],
   low?12:18,(x,y)=>mix(mix(0xc6925d,0xe5be90,smoothstep(x,.22,.37)),0x46302a,smoothstep(y+.13*x,-.055,-.032)));
 for(const s of [-1,1]){
   pinna(r.ears[s<0?0:1],s,.15,.043,.046,0xbf8a50,0x583120,0x5d381f);
   eye(h,s,low,surface,ell);
   // Recessed comma surrounded by a raised fold, wrapping around the muzzle.
   const p=[],ix=[],colors=[],n=low?9:15;
   for(const [j,[width,depth,col]] of [[.1,.008,0x150e09],[.54,.011,0x271914],[.75,.014,0x5f3c28],[1,.012,0xb58156],[1.37,-.005,0xd5a977]].entries()){
     for(let i=0;i<n;i++){
       const a=tau*i/n,f=cos(a)*width,g=sin(a)*width;
       const x=.365+.031*f,y=-.054+.016*f+.013*g*(1+.42*f);
       const z=.091-.016*f-.016*f*f+.16*(-.054-y)+depth*.59-.007*max(0,-g);
       p.push(x,y,z*s);colors.push(new T.Color(col));
       const k=j*n+i,l=j*n+(i+1)%n;
       if(j)ix.push(...(s>0?[k-n,k,l,l,l-n,k-n]:[k-n,l,k,k-n,l-n,l]));
       else if(i>1)ix.push(...(s>0?[0,i-1,i]:[0,i,i-1]));
     }
   }
   let ci=0;surface(h,p,ix,tan,.35,0,()=>colors[ci++]);
   cord(h,[[.144,-.113,.056*s],[.21,-.121,.049*s],[.279,-.137,.049*s],[.341,-.151,.049*s],[.378,-.158,.04*s],[.401,-.158,.019*s]],.0045,0x40251b);
   cord(h,[[-.082,.119,s*.04],[-.047,.06,s*.121],[.001,-.041,s*.132],[.129,-.064,s*.096],[.255,-.059,s*.091],[.271,-.004,s*.07],[.278,.018,s*.045],[.28,.029,-.005*s]],.012,hide);
   cord(h,[[.255,-.059,s*.091],[.25,-.132,s*.082],[.247,-.188,s*.062],[.244,-.212,-.005*s]],.01,hide);
   ell(h,.248,-.058,s*.102,.014,.014,.008,brass,0,0,0,0,low?6:8);
 }
 cord(h,[[.417,-.089,0],[.417,-.116,0],[.407,-.143,0],[.395,-.153,0]],.0028,0x593724);
 fringe(jaw,[[.01,-.079,0],[.075,-.094,.02],[.123,-.1,.012]],62,.078,sable);
 cord(tail,[[0,0,0],[-.105,-.143,.014],[-.142,-.451,0],[-.135,-.718,.016]],.024,tan,1);
 ell(tail,-.135,-.734,.011,.055,.153,.053,dark,-.135,1);
 fringe(tail,[[-.13,-.68,-.036],[-.13,-.81,.02]],82,.12,dark);
 for(const leg of Object.values(r.legs)){
   const {upper:a,lower:l,foot:f,front:F}=leg;
   const dusty=(x,y)=>new T.Color(sable).lerp(new T.Color(0xdcb888),.18+.68*smoothstep(-y,.12,.64));
   // The high stifle of the hind leg leads back to the hock.
   loft(a,F?[[0,.246,.037,.042],[0,.145,.16,.137],[-.008,-.096,.149,.128],[-.008,-.247,.098,.086],[.012,-.51,.053,.046],[0,-.65,.067,.061],[0,-.70,.036,.034]]:
     [[-.028,.344,.018,.027],[-.052,.22,.172,.117],[-.052,.095,.231,.149],[-.036,-.044,.215,.159],[.002,-.163,.189,.145],[.046,-.278,.138,.108],[.051,-.375,.104,.084],[.009,-.53,.072,.058],[-.027,-.626,.067,.054],[-.015,-.688,.038,.039]],0xb48150,(x,y)=>.89+.12*sin(6*y+1.6));
   ell(l,0,0,0,.074,.078,.063,0x886341,0,1);
   loft(l,[[0,.047,.042,.039],[0,-.006,.068,.06],[.006,-.124,.047,.044],[.006,-.389,.035,.032],[0,-.537,.043,.044],[.005,-.581,.051,.047],[.012,-.657,.038,.039],[0,-.68,.032,.034]],tan,dusty);
   ell(f,.016,.006,0,.06,.072,.053,0xc09967,.4,1);
   ell(f,.035,-.055,0,.119,.047,.082,0x6e513b);
   for(const s of [-1,1]){
     ell(f,.09,-.038,s*.037,.082,.047,.042,0xbc9466,-.09,1);
     ell(f,.152,-.047,s*.036,.026,.027,.032,0x574030,-.3);
   }
 }
 // Woven saddle cloth follows the hump rather than floating over its flanks.
 const cloth=[[-.72,.159,.245],[-.629,-.127,.267],[-.57,-.185,.276],[-.462,-.222,.318],[-.27,-.239,.341],[.012,-.21,.349],[.238,-.16,.333],[.36,-.09,.308]];
 for(const side of [-1,1]){
   function band(from,to,col,offset=0){
     const p=[],idx=[];
     for(let j=0;j<cloth.length;j++){
       const [x,y,w]=cloth[j];
       for(const v of [from,to]){
         const z=(w*(1-.51*pow(v,3))+.035+offset)*(1-.55*smoothstep(x,.14,.36)*pow(v,3));
         p.push(x,y+v*(.455+.125*cos((x+.09)*4)-y-.28*smoothstep(x,.08,.36)),side*z);
       }
       const k=j*2;
       if(j)idx.push(...(side>0?[k-2,k,k-1,k-1,k,k+1]:[k-2,k-1,k,k-1,k+1,k]));
     }
     surface(c,p,idx,col,.19);
   }
   const rows=[0,.043,.079,.126,.158,.22,.34,.385,.47,.51,.62,.72,.83,.91,1];
   const colors=[indigo,flax,red,0xd9a85a,indigo,red,flax,indigo,0xd7994d,red,0x732820,red,indigo,red];
   colors.forEach((col,j)=>band(rows[j],rows[j+1],col));
   for(let j=1;j<7;j++){
     const [x,y,w]=cloth[j],z=side*(w+.036);
     cord(c,[[x,y+.008,z],[x-.009,y-.081,z]],.006,flax);
     ell(c,x-.014,y-.094,z,.022,.055,.022,j%2?red:indigo,-.15,.35);
   }
   cord(c,[[.14,.31,side*.257],[.2,.1,side*.38],[.229,-.161,side*.36],[.243,-.389,side*.235],[.24,-.484,0]],.032,hide);
   cord(c,[[-.67,.254,side*.212],[-.846,.166,side*.267],[-1.049,.114,side*.219],[-1.156,.064,side*.135],[-1.196,.059,0]],.018,hide);
   // Leather waterskin including neck, cork, seam, strap and stopper.
   const z=side*.375;
   cord(c,[[-.62,.438,side*.18],[-.645,.281,z],[-.598,.142,z]],.015,dark);
   ell(c,-.611,.001,z,.118,.179,.092,0x68341e,-.19);
   ell(c,-.595,.107,z,.072,.092,.063,0x824221,.19);
   ell(c,-.582,.183,z,.042,.062,.038,0x5c311d,.2);
   ell(c,-.586,.231,z,.031,.023,.029,flax,.2);
   cord(c,[[-.681,.129,z+side*.039],[-.713,-.05,z+side*.044],[-.627,-.159,z+side*.046],[-.506,-.046,z+side*.039],[-.538,.115,z+side*.032]],.006,0xd69e58);
   cord(c,[[-.716,.011,z],[-.692,.002,z+side*.078],[-.588,-.022,z+side*.099],[-.492,-.013,z]],.013,0xa36937);
   for(const x of [-.63,-.166])cord(c,[[x,.297,.288*side],[x,.51,.181*side],[x,.564,0]],.027,hide);
 }
 loft(c,[[-.752,.317,.018,.075],[-.707,.321,.091,.157],[-.655,.345,.108,.205],[-.54,.364,.105,.218],[-.36,.37,.099,.212],[-.235,.389,.086,.196],[-.185,.406,.036,.117]],0x743e28,(x,y,z)=>.82+.18*cos(16*x),0,low?10:14,.14);
 ell(c,-.412,.397,0,.324,.12,.237,0x632e1b,-.02);
 ell(c,-.41,.48,0,.267,.079,.221,0x9e5131,.04);
 for(const [x,a] of [[-.667,.18],[-.165,-.16]]){
   ell(c,x,.527,0,.075,.13,.197,0x5e301f,a);
   cord(c,[[x,.49,-.186],[x,.635,-.12],[x,.664,0],[x,.635,.12],[x,.49,.186]],.018,0xbf8449);
 }
 finish();
}
// A pair of reins deformed between the moving cheek pieces and the saddle.
function reins(r){
 const g=new T.BufferGeometry(),ar=new Float32Array(2*17*5*3),ix=[];
 for(let s=0;s<2;s++)for(let j=0;j<16;j++)for(let k=0;k<5;k++){
   const a=s*85+j*5+k,b=s*85+j*5+(k+1)%5;ix.push(a,b,a+5,b,b+5,a+5);
 }
 const pos=new T.BufferAttribute(ar,3).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',pos);g.setIndex(ix);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x4b2616,roughness:.85,side:T.DoubleSide}));
 sightGuard(m.material,r.sight);
 m.frustumCulled=false;r.add(m);
 const a=V(),b=V();
 return ()=>{
   for(let s=0;s<2;s++){
     const sign=s?1:-1;
     r.worldToLocal(r.head.localToWorld(a.set(.24,-.054,.1*sign)));
     r.worldToLocal(r.saddleSocket.localToWorld(b.set(.26,.132,sign*.11)));
     for(let j=0;j<=16;j++){
       const u=j/16,h=sin(Math.PI*u);
       for(let k=0;k<5;k++)pos.setXYZ(s*85+j*5+k,lerp(a.x,b.x,u),lerp(a.y,b.y,u)-h*.344+.009*cos(k*tau/5),lerp(a.z,b.z,u)+sign*h*.287+.009*sin(k*tau/5));
     }
   }
   pos.needsUpdate=true;g.computeVertexNormals();
 };
}

export class CamelRig extends T.Group {
 constructor({mobile=false}={}){
   super();this.name='Dromedary';this.material=skin();
   this.sight={value:0};sightGuard(this.material,this.sight);
   this.body=node(this,'body',0,1.51);
   this.chest=node(this.body,'chest');this.pelvis=node(this.body,'pelvis',-.833,-.038);
   this.tail=node(this.pelvis,'tail',-.316,.114);
   this.neckBase=node(this.chest,'lower neck',.664,-.023);
   this.neckTop=node(this.neckBase,'upper neck',.424,.136);
   this.head=node(this.neckTop,'head',.146,.596);
   this.jaw=node(this.head,'jaw',-.007,-.062);
   this.ears=[-1,1].map(s=>node(this.head,s<0?'left ear':'right ear',-.076,.108,s*.061));
   this.saddleSocket=node(this.chest,'saddleSocket',-.405,.556);
   this.legs={};
   for(const front of [true,false])for(const side of [-1,1]){
     const id=(front?'front':'hind')+(side<0?'Left':'Right');
     const upper=node(front?this.chest:this.pelvis,id+' upper',front?.596:0,front?-.145:-.111,side*(front?.2:.186));
     const lower=node(upper,id+' lower',0,-.67),foot=node(lower,id+' foot',0,-.67);
     this.legs[id]={id,front,side,upper,lower,foot,phase:0,planted:false,ankle:V(),goal:V(),temp:V(),lock:V()};
   }
   this.strides=Object.values(this.legs);this.localQ=new T.Quaternion();this.worldQ=new T.Quaternion();this.rot=new T.Euler();this.look=V();this.lean=V();this.clock=this.phase=this.gallop=0;
   this.scaleNow=1;this.ik=true;this.onFootfall=null;
   shape(this,mobile);this.adjustReins=reins(this);
   this.updateProceduralGait(0,0,0);
 }
 // Angles in radians. Positive yaw turns the face toward local -Z.
 setHeadLookAt(yaw=0,pitch=0){
   this.look.set(clamp(yaw,-1.15,1.15),clamp(pitch,-.82,.63),0);this.poseHead();return this;
 }
 setBodyLean(pitch=0,roll=0){
   this.lean.set(clamp(pitch,-.48,.48),clamp(roll,-.45,.45),0);
   this.body.rotation.set(this.lean.y,0,this.lean.x);return this;
 }
 setLegAngles(id,upper,lower,foot=-upper-lower){
   const l=this.legs[id];if(!l)throw new RangeError('Unknown leg '+id);
   l.upper.rotation.z=upper;l.lower.rotation.z=lower;l.foot.rotation.z=foot;return this;
 }
 poseHead(){
   const {x:y,y:p}=this.look,t=this.clock;
   this.neckBase.rotation.set(0,y*.16,p*.25+.02*sin(t*1.9));
   this.neckTop.rotation.set(0,y*.32,p*.37+.026*sin(t*1.9+.6));
   this.head.rotation.set(.03*sin(t*1.63),y*.52,p*.38-.045+.015*cos(t*2.3));
   this.jaw.rotation.z=-.009-.041*pow(max(0,sin(4.1*t)),2);
   this.ears.forEach((a,j)=>{a.rotation.x=(j?1:-1)*(.14+.34*pow(max(0,sin(2.6*t+j)),12))});
 }
 resetContacts(){for(const l of this.strides)l.planted=false}
 // Solve in each hip's sagittal plane and rotate the pad onto the sampled slope.
 solve(l,terrain,speed,turn,run,dt){
   const scale=this.scaleNow,h=l.ankle;
   l.upper.getWorldPosition(h);
   const b=l.front?1:-1;
   const walking=abs(speed)>.01;
   const offset=l.side<0?(l.front?.12:0):(l.front?.62:.5);
   const high=l.side<0?(l.front?.43:0):(l.front?.57:.14);
   const k=(this.phase+lerp(offset,high,run)+1)%1;
   const stance=lerp(.64,.278,run),plant=!walking||k<stance;
   const q=plant?k/stance:(k-stance)/(1-stance);
   const step=walking?clamp((speed+turn*l.side*.18)/this.freq*stance,-1.18,1.18):0;
   const swing=plant?0:sin(Math.PI*q);
   let dx=step*(plant?.5-q:-.5+q*q*(3-2*q))+.035*b;
   let wx=h.x+this.cx*dx*scale,wz=h.z+this.cz*dx*scale;
   if(plant&&l.planted&&this.ik){
     const err=((l.lock.x-wx)*this.cx+(l.lock.z-wz)*this.cz)/scale;
     const fix=clamp(err,-.14,.14)*(walking?1:0);
     wx+=this.cx*fix*scale;wz+=this.cz*fix*scale;dx+=fix;
   }
   const land=this.ik&&terrain?terrain(wx,wz):this.baseY;
   const lift=(.159+run*.242)*swing;
   const d=.071*scale;
   const slope=this.ik&&terrain?clamp((terrain(wx+d*this.cx,wz+d*this.cz)-terrain(wx-d*this.cx,wz-d*this.cz))/(2*d),-.72,.72):0;
   const cross=this.ik&&terrain?clamp((terrain(wx-d*this.cz,wz+d*this.cx)-terrain(wx+d*this.cz,wz-d*this.cx))/(2*d),-.65,.65):0;
   const bottom=.102*Math.sqrt(1+slope*slope+cross*cross);
   l.goal.set(wx,land+scale*(bottom+lift),wz);
   // Transform the desired ankle into the actual parent frame. This includes
   // pelvic yaw, torso roll, rider lean and any uniform world scaling.
   const inverseQ=this.localQ;
   l.upper.parent.getWorldQuaternion(inverseQ).invert();
   const v=l.temp.copy(l.goal).sub(h).applyQuaternion(inverseQ).multiplyScalar(1/scale);
   const y=max(.29,hypot(v.y,v.z)),distance=hypot(v.x,y);
   const len=max(l.front?.633:.65,distance*.5001);
   const bend=Math.acos(clamp(distance/(2*len),0,1))*(l.front?-1:1);
   const upper=atan2(v.x,y)+bend,lower=-2*bend;
   l.upper.scale.setScalar(len/.67);
   l.foot.scale.setScalar(.67/len);
   l.upper.rotation.set(atan2(-v.z,-v.y),0,upper);l.lower.rotation.z=lower;
   l.lower.getWorldQuaternion(inverseQ).invert();
   l.foot.quaternion.copy(inverseQ).multiply(this.worldQ).multiply(inverseQ.setFromEuler(this.rot.set(-Math.atan(cross),0,Math.atan(slope)-.53*swing)));
   if(plant&&!l.planted){
     l.lock.set(wx,land,wz);
     if(walking&&dt>0)this.onFootfall?.(l.id,wx,land,wz,run);
   }
   l.planted=plant;l.phase=k;
 }
 updateProceduralGait(speed=0,turnRate=0,delta=0,groundHeightFn){
   const dt=clamp(delta,0,.1);this.clock+=dt;
   const v=abs(speed),t=this.clock;
   this.gallop+=(smoothstep(v,4.6,8)-this.gallop)*(1-Math.exp(-11*dt));
   const run=this.gallop,walk=smoothstep(v,0,.66);
   this.freq=lerp(.72+.32*v,1.68+.069*v,run);
   this.phase=(this.phase+this.freq*dt*walk)%1;
   const a=tau*this.phase;
   const p=this.matrixWorld.elements;this.getWorldQuaternion(this.worldQ);
   const scale=this.scaleNow=hypot(p[0],p[1],p[2]);this.baseY=p[13];
   this.cx=p[0]/scale;this.cz=p[2]/scale;
   const sample=(x,z)=>this.ik&&groundHeightFn?groundHeightFn(p[12]+scale*(this.cx*x-this.cz*z),p[14]+scale*(this.cz*x+this.cx*z)):this.baseY;
   const inclination=clamp(atan2(sample(.61,0)-sample(-.61,0),1.22*scale),-.55,.55);
   const tilt=clamp(atan2(sample(0,-.19)-sample(0,.19),.38*scale),-.28,.28);
   this.body.position.y=1.51+.007*sin(2.34*t)+walk*(.022*cos(2*a)+run*(.072*cos(a+1.09)-.025));
   this.body.rotation.z=this.lean.x+inclination+walk*(.018*sin(2*a)+.081*run*sin(a+.61));
   this.body.rotation.x=this.lean.y+tilt+walk*.042*sin(a)-clamp(turnRate*.034,-.145,.145)*walk;
   this.pelvis.rotation.y=.046*walk*sin(a+.6);
   this.chest.rotation.y=-.023*walk*sin(a);
   this.tail.rotation.set(.25*sin(t*2.01)+walk*.16*cos(a),0,-.09-.27*run-.055*sin(t*2));
   this.poseHead();
   this.neckBase.rotation.z+=walk*.04*cos(a)-.16*run;
   this.head.rotation.z+=.06*run+.045*walk*sin(a)-.43*this.body.rotation.z;
   this.head.rotation.y+=clamp(.06*turnRate,-.26,.26);
   for(const leg of this.strides)this.solve(leg,groundHeightFn,speed,turnRate,run,dt);
   this.adjustReins();return this;
 }
 dispose(){
   const mats=new Set();
   this.traverse(x=>{if(x.isMesh){x.geometry.dispose();mats.add(x.material)}});
   for(const m of mats)m.dispose();
 }
}

// Shared procedural coat and per-joint batching for the flock guardian.
export {skin as coatMaterial,sculpt as animalSculpt};
