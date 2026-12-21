// Dromedary. Local units are metres, +X is forward, +Y up, -Z left.
// All surfaces, including clothing and tack, are generated at construction.
import * as T from './three.module.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),tau=Math.PI*2;
const {sin,cos,atan2,hypot,abs,min,max,pow}=Math,{clamp,smoothstep,lerp}=T.MathUtils;
const node=(parent,name,x=0,y=0,z=0)=>{
 const a=new T.Group();a.name=name;a.position.set(x,y,z);parent.add(a);return a;
};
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
     vec2 st=grainAt.xy+grainAt.z*vec2(.68,-.42);
     float coatMask=fleece.x;
     float fleck=mottle(st*32.);
     float wisps=mottle(vec2(st.x*328.+fleck*2.+st.y*84.,st.y*69.));
     float detail=1.-smoothstep(.004,.026,length(fwidth(st)));
     float tuft=detail*(wisps-.5)+.7*(fleck-.5);
     diffuseColor.rgb*=1.+(.18+.28*coatMask)*tuft+.24*coatMask*(mottle(st*8.)-.5);
   `).replace('#include <roughnessmap_fragment>',`
     float roughnessFactor=clamp(.64+.25*coatMask+.12*tuft,.4,1.);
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
 const ell=(o,x,y,z,a,b,c,color,tilt=0,fur=0,trans=0,rx=0)=>{
   const n=low?8:12;
   add(o,new T.SphereGeometry(1,n,n/2+1).scale(a,b,c).rotateX(rx).rotateZ(tilt).translate(x,y,z),color,fur,trans);
 };
 const cord=(o,pts,r,col,fur=0)=>{
   const path=new T.CatmullRomCurve3(pts.map(v=>V(...v)));
   add(o,new T.TubeGeometry(path,max(4,(pts.length-1)*(low?2:4)),r,low?5:7),col,fur);
 };
 // Centreline and dorsal, lateral and ventral radii have independent splines.
 function loft(o,sections,color,shade,trans=0,n=low?12:20,fur=1){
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
     idx.push(k,k+1,k+2,k,k+2,k+1);
   }
   surface(o,p,idx,col,1,.32);
 }
 return {ell,cord,loft,surface,fringe,finish};
}
const tan=0xb58452,sable=0x80502d,dark=0x452619,hide=0x673522,flax=0xe3bb78,brass=0xc99145,red=0x96382a,indigo=0x214347;
function shape(r,low){
 const {ell,cord,loft,fringe,surface,finish}=sculpt(r.material,low);
 const {chest:c,pelvis,neckBase:b,neckTop:u,head:h,jaw,tail}=r;
 const warm=(x,y,z)=>.88+.22*sin(y*2+x*2)+.13*cos(z*9+x*8);
 // Dromedary rib cage, pendent brisket and slightly folded single hump.
 loft(c,[[-.94,0,.02,.02],[-.86,0,.185,.192,.23],[-.66,0,.285,.287,.352],[-.43,0,.31,.312,.405],[-.26,0,.327,.325,.438],[.03,0,.32,.353,.473],[.37,0,.308,.34,.482],[.62,0,.297,.302,.445],[.78,0,.244,.238,.33],[.88,0,.12,.115,.188],[.9,0,.01,.01]],tan,(x,y,z)=>.72+.33*smoothstep(y,-.41,.24)+.08*sin(9*x+y));
 loft(c,[[-.62,.17,.015,.012],[-.44,.21,.12,.204],[-.29,.245,.235,.237],[-.15,.25,.387,.225],[-.04,.265,.457,.182],[.055,.257,.442,.152],[.19,.223,.30,.194],[.38,.205,.129,.195],[.58,.16,.02,.023]],0xb7834c,(x,y)=>1.08-.38*smoothstep(y,.49,.7),.55);
 ell(pelvis,-.013,.04,0,.264,.259,.263,0xae7a48,0,1);
 ell(c,.51,-.438,0,.143,.049,.111,0x714834,.04,1);
 loft(b,[[-.21,0,.105,.104],[-.08,-.034,.234,.218],[.14,-.058,.233,.19],[.305,-.02,.188,.15],[.421,.107,.15,.133],[.461,.209,.138,.112]],tan,warm);
 loft(u,[[-.052,-.125,.121,.104],[.003,-.015,.15,.128],[.055,.18,.129,.107],[.097,.372,.12,.1],[.108,.52,.124,.108],[.13,.61,.101,.091],[.151,.656,.053,.062]],0xbd8b54,warm);
 for(const s of [-1,1]){
   cord(u,[[-.155,-.09,s*.036],[-.093,.145,s*.023],[-.034,.37,s*.029],[.003,.545,s*.015]],.025,sable,1);
   fringe(u,[[-.14,-.06,s*.047],[-.092,.18,s*.045],[-.015,.48,s*.045]],low?48:108,.09,0x865329);
   fringe(c,[[-.25,.454,s*.072],[-.11,.657,s*.065],[.004,.714,s*.047],[.16,.576,s*.074]],low?52:130,.062,0x8f5c32);
   fringe(b,[[.01,-.249,s*.067],[.191,-.258,s*.048],[.378,-.174,s*.047]],low?48:112,.128,sable);
 }
 // Poll, cheekbone, roman nose and split prehensile upper lip.
 loft(h,[[-.144,0,.024,.022],[-.094,.024,.101,.106,.115],[.002,.022,.133,.127,.139],[.118,.007,.109,.104,.094],[.225,-.025,.087,.074,.063],[.305,-.053,.081,.083,.044],[.373,-.079,.057,.068,.036],[.393,-.091,.019,.037,.024]],0xbe8c57,(x,y)=>.94+.2*y-.22*smoothstep(x,.27,.38),.58);
 loft(jaw,[[-.086,.003,.03,.035],[-.018,-.032,.082,.099,.075],[.082,-.066,.048,.075,.047],[.235,-.071,.039,.058,.044],[.325,-.087,.025,.066,.045],[.364,-.088,.016,.045,.018]],0xa77952,warm);
 for(const s of [-1,1]){
   const ear=r.ears[s<0?0:1];
   ell(ear,-.025,.06,s*.026,.041,.093,.033,0xad7744,.43,1,1,s*.33);
   ell(ear,-.006,.076,s*.041,.026,.062,.021,0x6b3c29,.47,1,1,s*.38);
   ell(h,.066,.05,s*.114,.053,.037,.014,0x744527,.11,1);
   ell(h,.074,.051,s*.123,.027,.019,.012,0x24160e,.11);
   ell(h,.08,.051,s*.132,.014,.013,.006,0x100e09);
   ell(h,.085,.058,s*.138,.004,.004,.002,0xfff1c8);
   cord(h,[[.029,.08,.117*s],[.067,.089,s*.127],[.106,.077,s*.11]],.011,0x8b5f37,1);
   for(let k=0;k<6;k++)cord(h,[[.048+k*.009,.063,.13*s],[.038+k*.009,.078,s*.15]],.0016,0x321911);
   ell(h,.346,-.048,s*.068,.029,.009,.006,0x42271b,-.33);
   ell(h,.359,-.096,s*.038,.046,.034,.044,0x916244,-.13,1,.65);
   cord(jaw,[[.1,-.029,.072*s],[.21,-.044,.06*s],[.298,-.049,.065*s],[.354,-.067,.054*s]],.006,0x412615);
   // Bridle with noseband, cheek piece and small bronze rings.
   cord(h,[[-.082,.119,s*.04],[-.047,.06,s*.122],[.001,-.041,s*.132],[.26,-.055,s*.086],[.283,.018,s*.041],[.283,.029,0]],.013,hide);
   cord(h,[[.259,-.055,s*.084],[.25,-.113,s*.073],[.244,-.156,0]],.011,hide);
   ell(h,.243,-.053,s*.098,.016,.017,.007,brass);
 }
 cord(h,[[.401,-.086,0],[.398,-.109,0],[.391,-.122,0]],.0035,dark);
 fringe(jaw,[[.01,-.079,0],[.075,-.094,.02],[.123,-.1,.012]],62,.078,sable);
 cord(tail,[[0,0,0],[-.103,-.143,.014],[-.138,-.411,0],[-.124,-.63,.016]],.024,tan,1);
 ell(tail,-.124,-.622,.011,.055,.153,.053,dark,-.135,1);
 fringe(tail,[[-.13,-.58,-.036],[-.13,-.69,.02]],82,.12,dark);
 for(const leg of Object.values(r.legs)){
   const {upper:a,lower:l,foot:f,front:F}=leg;
   const dusty=(x,y)=>new T.Color(sable).lerp(new T.Color(0xdcb888),.18+.68*smoothstep(-y,.12,.64));
   // The high stifle of the hind leg leads back to the hock.
   loft(a,F?[[0,.246,.037,.042],[0,.145,.16,.137],[-.008,-.096,.149,.128],[-.008,-.247,.098,.086],[.012,-.51,.053,.046],[0,-.65,.067,.061],[0,-.70,.036,.034]]:
     [[.02,.28,.029,.022],[.022,.16,.19,.157],[.069,-.074,.173,.137],[.131,-.248,.122,.097],[.076,-.403,.083,.068],[-.002,-.60,.053,.05],[0,-.68,.082,.056],[0,-.722,.036,.042]],0xb2814c,(x,y)=>.87+.13*cos(9*y));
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
 const cloth=[[-.78,0,.21],[-.734,-.185,.245],[-.66,-.232,.273],[-.51,-.267,.31],[-.27,-.239,.341],[.012,-.21,.349],[.238,-.16,.333],[.36,-.09,.308]];
 for(const side of [-1,1]){
   function band(from,to,col,offset=0){
     const p=[],idx=[];
     for(let j=0;j<cloth.length;j++){
       const [x,y,w]=cloth[j];
       for(const v of [from,to]){
         const z=w*(1-.51*pow(v,3))+.035+offset;
         p.push(x,y+v*(.49+.14*cos((x+.09)*4)-y),side*z);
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
   cord(c,[[-.72,.264,side*.19],[-.78,.104,side*.29],[-.864,-.034,side*.19],[-.916,-.038,0]],.018,hide);
   // Leather waterskin including neck, cork, seam, strap and stopper.
   const z=side*.355;
   cord(c,[[-.62,.438,side*.18],[-.645,.281,z],[-.598,.142,z]],.015,dark);
   ell(c,-.611,.001,z,.118,.179,.092,0x68341e,-.19);
   ell(c,-.595,.107,z,.072,.092,.063,0x824221,.19);
   ell(c,-.582,.183,z,.042,.062,.038,0x5c311d,.2);
   ell(c,-.586,.231,z,.031,.023,.029,flax,.2);
   cord(c,[[-.681,.129,z+side*.039],[-.713,-.05,z+side*.044],[-.627,-.159,z+side*.046],[-.506,-.046,z+side*.039],[-.538,.115,z+side*.032]],.006,0xd69e58);
   cord(c,[[-.716,.011,z],[-.692,.002,z+side*.078],[-.588,-.022,z+side*.099],[-.492,-.013,z]],.013,0xa36937);
   for(const x of [-.63,-.166])cord(c,[[x,.297,.288*side],[x,.51,.181*side],[x,.564,0]],.027,hide);
 }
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
   this.body=node(this,'body',0,1.51);
   this.chest=node(this.body,'chest');this.pelvis=node(this.body,'pelvis',-.639,-.045);
   this.tail=node(this.pelvis,'tail',-.235,.108);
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
   this.jaw.rotation.z=-.021-.078*pow(max(0,sin(4.1*t)),2);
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
