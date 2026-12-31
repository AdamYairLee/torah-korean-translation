import {clipBatch} from './portView.js?v=3.47.3';
import * as Wadi from "./westBank.js?v=3.40.0";
import {surfaceY} from './north.js?v=3.42.4';
import {currents} from './hydrology.js?v=3.33.0';
import {terrainField,finishTerrain} from "./strata.js?v=3.47.2";
import {wetlands} from "./marsh.js?v=3.42.7";
import * as T from "./three.module.js";
import {seed,stoneNoise as noise} from "./limestone.js?v=3.4.0";
import {columns,rowsCount,nx,nz,unit,rim,vertex,floor,wadi,level,depth,banks,shore,waterLevel} from "./travel.js?v=3.42.4";
const {sin,cos,max,min,abs}=Math,{smoothstep:s,lerp:mix}=T.MathUtils;
const V=(...a)=>new T.Vector3(...a);
const N=40,span=N*unit;
// Border vertices are identical for both resolutions. Only decimate the
// interior. Heights on the active tile follow the same diagonal as floor().
export function tile(col,row,fine){
 const p=[],c=[],uv=[],idx=[],wet=[],water=[],ids=new Map(),color=new T.Color();
 function put(i,j){
   const key=j*41+i;
   if(ids.has(key))return ids.get(key);
   const a=N*col+i,b=N*row+j,x=rim+a*unit,z=b*unit-rim,y=vertex(a,b);
   const id=p.length/3;ids.set(key,id);
   earth(color,x,y,z);
   p.push(x,y,z);uv.push(x/7600,-z/7600);c.push(color.r,color.g,color.b);
   wet.push(level-y);
   return id;
 }
 const step=fine?1:4;
 for(let j=0;j<N;j+=step)for(let i=0;i<N;i+=step){
   // Open only the eight cells joined to the Wadi David arch.
   if(fine&&row===11&&col===1&&j===1&&i>=13&&i<21)continue;
   const a=put(i,j),b=put(i,j+step),d=put(i+step,j+step),e=put(i+step,j);
   if(fine||i*j>0&&i<36&&j<36)idx.push(a,b,e,b,d,e);
   else{
     const ring=[a],m=put(i+2,j+2);
     if(!i)for(let k=1;k<4;k++)ring.push(put(i,j+k));
     ring.push(b);if(j===36)for(let k=1;k<4;k++)ring.push(put(i+k,j+4));
     ring.push(d);if(i===36)for(let k=3;k>0;k--)ring.push(put(i+4,j+k));
     ring.push(e);if(!j)for(let k=3;k>0;k--)ring.push(put(i+k,j));
     ring.forEach((v,k)=>idx.push(m,v,ring[(k+1)%ring.length]));
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(p,3));
 g.setAttribute("color",new T.Float32BufferAttribute(c,3));
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 // Use the same neighbours for the border normals of coarse and fine tiles.
 const normals=g.attributes.normal,v=V();
 for(const [key,id] of ids){
   const i=key%41,j=Math.floor(key/41),u=N*col+i,w=N*row+j;
   if(!fine&&i>0&&i<40&&j>0&&j<40)continue;
   v.set(vertex(max(0,u-1),w)-vertex(min(nx,u+1),w),2*unit,vertex(u,max(0,w-1))-vertex(u,min(nz,w+1))).normalize();
   normals.setXYZ(id,v.x,v.y,v.z);
 }
 terrainField(g,floor,(x,y,z)=>.044+.13*(1-s(abs(z-wadi(x)),50,221))+
   .69*(1-s(shore(x,z),50,310))*(1-s(z,320,890)));
 for(let k=0;k<idx.length;k+=3){
   const a=idx[k],b=idx[k+1],d=idx[k+2];
   if(max(wet[a],wet[b],wet[d])>0)water.push(a,b,d);
 }
 let waterGeo;
 if(water.length){
   for(let k=1;k<p.length;k+=3)p[k]=level;
   waterGeo=new T.BufferGeometry();
   waterGeo.setAttribute("position",new T.Float32BufferAttribute(p,3));
   waterGeo.setAttribute("column",new T.Float32BufferAttribute(wet,1));
   waterGeo.setIndex(water);waterGeo.computeBoundingSphere();
 }
 return {g,waterGeo};
}
const sand=new T.Color(0xb88964),marl=new T.Color(0xefd6ab),sage=new T.Color(0x869355),salt=new T.Color(0xfff9e6);
export function earth(color,x,y,z){
   const n=noise(x*.0018,z*.0021,23),bedding=noise(.0048*x+.11*n,.0057*z,26);
   const d=shore(x,z),lake=s(z,360,1030);
   const crust=(1-s(d+22*n,25,179))*lake;
   const run=noise(x*.008,z*.0067,61),tussock=noise(x*.025,z*.031,51);
   const green=(1-s(d+47*run+22*tussock,15,205+60*n))*(1-lake)*(.86+.19*run+.14*tussock);
   color.setHex(0xd8b488).lerp(sand,.44+.35*n).lerp(marl,.19+.15*bedding)
      .lerp(sage,green*.86).lerp(salt,crust).multiplyScalar(.95+.12*n+.038*bedding);
   if(x>4100&&x<5250&&z>1980&&z<3180){
     // Lithic ribs and darker recesses follow the exposed cliff beds.
     const side=s(x,4100,4530)*(1-s(x,4940,5250))*(1-s(abs(z-2600),290,580));
     const seam=sin(.049*y+2.9*bedding+.009*z+.23*run);
     color.lerp(marl,.24*side).multiplyScalar(1+side*(.08*bedding-.19*s(seam,.61,1)));
   }
   if(x>4900&&x<6420&&z>9300&&z<15500){
     const cliff=Math.max(1-s(abs(z-10000),360,700),1-s(abs(z-14690),430,660));
     const layer=sin(y*.093+1.8*run+.005*z+.01*x);
     color.lerp(marl,.33*cliff).multiplyScalar(1+cliff*(.11*run-.16*s(layer,.6,1)));
     if(x>5650&&z<10200){
       const water=1-s(abs(z-Wadi.channel(x)),Wadi.courseRadius(x),Wadi.courseRadius(x)+75);
       color.lerp(sage,.58*water).multiplyScalar(1-.28*water);
     }
   }
   if(y<level)color.multiplyScalar(.73);
   return color;
}
function materials(terrain,mobile,air,rings){
 const {map,normalMap}=terrain.material;
 const rock=new T.MeshStandardMaterial({vertexColors:true,map,normalMap,roughness:.95,normalScale:new T.Vector2(.65,.65)});
 rock.customProgramCacheKey=()=>"marl"+mobile;
 rock.onBeforeCompile=q=>{
  q.uniforms.air={value:air};
  q.vertexShader='varying vec3 site;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsite=position;');
  q.fragmentShader='varying vec3 site; uniform vec4 air;\n'+q.fragmentShader
   .replace('#include <map_fragment>',`
     float northMix=1.-smoothstep(-5700.,-3860.,site.z);
     // Inland mineral coverage is one. The old gravel only contributes
     // on the blended shoreline. Include a screen-derivative margin.
     vec2 shorePad=2.*fwidth(site.xy);
     if(site.x+shorePad.x>4200. && site.y-shorePad.y< -1810.){
     vec2 st=site.xz+site.y*vec2(.16,.38);
     float gravel=texture2D(map,st*.00258).r;
     float coast=texture2D(map,mat2(.005,.008,-.008,.005)*st+gravel*.033).r;
     diffuseColor.rgb*=.073+gravel*.68+.52*coast;
     if(site.x>4200. && site.y< -1810.){
       float crust=(1.-smoothstep(1.,18.,abs(site.y+1860.)+11.*coast-3.))*smoothstep(380.,1290.,site.z);
       float moist=1.-smoothstep(.3,5.,abs(site.y+1860.)+coast*2.-gravel);
       float clump=smoothstep(.26,.61,.61*gravel+.6*coast+.07*sin(site.x*.06+site.z*.08));
       float fringe=(1.-smoothstep(5.,29.,site.y+1860.))*(1.-smoothstep(360.,750.,site.z));
       diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.74,.72,.43),vec3(.43,.7,.34),clump),.52*fringe);
       diffuseColor.rgb*=1.-.41*moist;
       float crystals=texture2D(map,st*.044).r;
       crust=clamp(crust*(.82+.37*smoothstep(.28,.45,crystals))+.16*clump*crust,0.,1.);
       diffuseColor.rgb+=crust*vec3(.09,.11,.12)*smoothstep(.44,.57,crystals);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.55,.516)*(.59+1.05*coast+.18*crystals),crust*.94);
     }
     }
   `).replace('#include <opaque_fragment>',`
     float seam=(1.-smoothstep(3800.,4080.,site.x))*smoothstep(1210.,3600.,length(vViewPosition));
     float dist=length(vViewPosition);
     vec3 glow=mix(vec3(.012,.021,.05),vec3(.37,.412,.49),air.x);
     vec3 light=mix(vec3(.035,.057,.12),vec3(.92,.88,.84),air.x)+vec3(.42,.16,.05)*air.y;
     vec2 lipUV=site.xz*.0035,lx=dFdx(lipUV),ly=dFdy(lipUV);
     vec3 lip=vec3(0.);
     if(seam>0.)lip=vColor.rgb*(.16+.66*textureGrad(map,lipUV,lx,ly).r)*light;
     vec3 clay=mix(vec3(.026,.04,.079),vec3(.37,.31,.31),air.x);
     outgoingLight=mix(outgoingLight,clay*(.55+.48*max(0.,dot(normal,mat3(viewMatrix)*normalize(vec3(.5,.7,.1))))),smoothstep(1980.,5500.,dist)*.66*(1.-northMix));
     outgoingLight=mix(outgoingLight,mix(lip,glow,.7*smoothstep(410.,6060.,dist)),seam);
     #include <opaque_fragment>`).replace('#include <fog_fragment>',`
      vec3 clearRgb=gl_FragColor.rgb;
      #include <fog_fragment>
      gl_FragColor.rgb=mix(gl_FragColor.rgb,clearRgb,max(seam,.58*smoothstep(1630.,4400.,dist))*(1.-northMix));
   `);
 };
 // Separate slow salt-water swells and a south-flowing, greener current.
 const water=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:true,side:T.DoubleSide,forceSinglePass:true,
 uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),air:{value:air},waves:{value:currents(mobile)},skyProbe:{value:null},useProbe:{value:false},sunAxis:{value:new T.Vector3(.2,.9,.4)},rings:{value:rings}},
 vertexShader:`attribute float column;varying vec3 at;varying float dep;
 #include <fog_pars_vertex>
 void main(){
 at=position;dep=column;
 vec4 mvPosition=viewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,
 fragmentShader:`uniform vec4 air;uniform sampler2D waves;
 uniform sampler2D skyProbe;uniform bool useProbe;uniform vec3 sunAxis;
 uniform vec4 rings[4];varying vec3 at;varying float dep;
 #include <fog_pars_fragment>
 void main(){
 vec2 p=at.xz;float lake=smoothstep(350.,1150.,at.z);
 float t=air.w;float day=air.x;
 if(dep<.08)discard;
 float brook=(1.-smoothstep(9130.,9420.,p.x))*(1.-smoothstep(230.,460.,abs(p.y+28560.)));
 float u=p.x-3388.;
 float tangent=-.264*cos(.006*u)-.104*cos(.002*u)-.028;
 vec2 velocity=mix(vec2(.001,.056-.049*lake),vec2(.071,.071*tangent),brook);
 vec2 f=texture2D(waves,p*.0048-velocity*t).rg-.5;
 vec2 g=texture2D(waves,mat2(.011,.005,-.005,.011)*p-velocity.yx*.34*t+vec2(-.014,.017)*t).rg-.5;
 float crest=0.;
 if(distance(cameraPosition,at)<360.)for(int i=0;i<4;i++){
   vec4 r=rings[i];float d=length(p-r.xy)-r.z*34.;
   crest+=exp(-abs(d)*.42)*r.w;
 }
 vec2 w=(f+g*.66)*mix(.32,.155,lake)+vec2(.018*sin(.08*p.y+1.1*t),.022*sin(.13*p.x-.081*p.y+t*1.35))+crest*.15;
 w*=1.-.95*smoothstep(220.,830.,length(cameraPosition-at));
 vec3 n=normalize(vec3(w.x,1.,w.y));
 vec3 v=normalize(cameraPosition-at);
 vec3 r=reflect(-v,n);
 vec3 sun=normalize(sunAxis);
 float sheen=.021+.979*pow(1.-clamp(abs(dot(v,n)),0.,1.),5.);
 // GGX lobe, Schlick water interface and correlated Smith visibility.
 vec3 h=normalize(v+sun);
 float nl=max(.001,dot(n,sun)),nv=max(.001,dot(n,v)),nh=max(0.,dot(n,h));
 float rough=mix(.254,.195,lake)+.048*g.y;
 float a2=rough*rough*rough*rough,den=nh*nh*(a2-1.)+1.;
 float D=.31831*a2/max(1e-6,den*den);
 float Vis=.5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 float F=.021+.979*pow(1.-clamp(dot(v,h),0.,1.),5.);
 float spec=min(2.4,day*nl*D*Vis*F*2.8);
 vec3 sky=mix(vec3(.12,.222,.26),vec3(.25,.48,.69),smoothstep(.01,.27,r.y+.3*f.y));
 ${mobile?'':`
 if(useProbe){
   vec2 coord=vec2(fract((atan(r.z,r.x)-atan(sun.z,sun.x))*.15915494+.5),asin(clamp(r.y,-1.,1.))*.31830989+.5);
   vec3 probe=texture2D(skyProbe,coord).rgb;
   sky=mix(sky,probe*.44,.52+.24*lake);
 }`}
 sky=mix(sky,vec3(.83,.35,.13),air.y*.7);
 float silt=clamp(.4+f.x+.17*sin(dot(p,vec2(.016,.011))),0.,1.);
 vec3 river=mix(vec3(.161,.207,.107),vec3(.024,.108,.094),smoothstep(0.,28.,dep));
 river=mix(river,vec3(.165,.151,.071),.42*silt);
 river=mix(river,mix(vec3(.135,.292,.189),vec3(.026,.147,.117),smoothstep(0.,16.,dep)),brook);
 vec3 dye=mix(river,mix(vec3(.095,.486,.463),vec3(.009,.213,.273),smoothstep(1.,43.,dep)),lake);
 float reservoir=1.-smoothstep(-31500.,-31100.,at.z);
 float shelf=1.-smoothstep(5.,42.,dep);
 float lap=.5+.5*sin(dep*.71-2.1*t+g.r*4.4+.75*sin(p.x*.05+p.y*.038));
 float shoreWave=reservoir*shelf*pow(lap,8.)*(1.-smoothstep(230.,900.,length(cameraPosition-at)));
 dye=mix(dye,mix(vec3(.015,.115,.194),vec3(.105,.337,.321),shelf)+.037*f.r,reservoir);
 if(at.z< -31120.&&cameraPosition.y<at.y){
    float rays=clamp(.52+g.r+f.g+sin(dot(w,vec2(4.,1.)))*.31,0.,1.);
    vec3 below=mix(vec3(.061,.23,.293),vec3(.21,.53,.54),rays);
    gl_FragColor=vec4(mix(below,vec3(.062,.25,.29),smoothstep(72.,490.,length(cameraPosition-at)))*(.36+.64*day),1.);return;
 }
 float fade=1.-smoothstep(120.,470.,length(cameraPosition-at));
 float caustic=fade*sin(p.x*.29+p.y*.12+4.*g.y+t)*sin(p.y*.34+3.*f.x-t*.74);
 float streak=sin(dot(p,vec2(.034,.106))+t*.91+3.2*sin(p.x*.027-p.y*.005-g.y)+g.y*8.);
 float glimmer=pow(max(0.,streak),7.)*smoothstep(.01,.32,g.y+.03)*fade;
 vec3 rgb=mix(dye,sky,.1+.77*sheen)+mix(.52,.9,lake)*spec+.12*w.x+.022*caustic+glimmer*vec3(.16,.225,.226);
 rgb+=vec3(.20,.28,.31)*pow(max(0.,dot(r,normalize(vec3(.12,.89,-.31)))),16.);
 float rim=1.-smoothstep(0.,3.6,dep+g.y*2.+sin(.13*p.x+t));
 rgb+=vec3(.44,.47,.43)*(crest*(1.-.75*reservoir)+rim*lake*.72+shoreWave*.43);
 rgb*=mix(vec3(.04,.084,.18),vec3(.9,.96,1.),day)+vec3(.24,.07,.02)*air.y;
 // Fade out the seabed in deep water before switching terrain LOD.
 // The shallows and the player's submerged limbs stay translucent.
 float opacity=clamp(.21+.22*reservoir+.49*smoothstep(0.,33.,dep)+.33*sheen+crest*.36+rim*.22,.18,.96);
 float offshore=lake*smoothstep(9.,29.,dep)*smoothstep(170.,320.,length(cameraPosition-at));
 gl_FragColor=vec4(rgb,mix(opacity,1.,offshore));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 }`});
 return {rock,water};
}
// A single indexed batch for each local patch of gravel, salt, dry shrubs
// and river reeds. Anchor the bottom ring below the actual triangular floor.
export function debrisGeometry(a,b,mobile){
 const rand=seed(8798+a*127+b*573),pos=[],rgb=[],idx=[],flex=[],c=new T.Color();
 const add=(x,y,z,v,bend=0)=>{flex.push(bend);pos.push(x,y,z);rgb.push(v*c.r,v*c.g,v*c.b);return pos.length/3-1};
 function shard(x,z,r,h,col){
  const y=floor(x,z),n=5+Math.floor(rand()*3),t=rand()*6.28;
  c.setHex(col).multiplyScalar(.68+.42*rand());
  const base=pos.length/3;
  for(let k=0;k<n;k++){
    const phase=t+6.283*k/n,u=r*cos(phase),v=r*.8*sin(phase),d=.35+.41*rand();
    add(x+u,y-r*.66,z+v,.44);
    add(x+u*d,y+h*(.53+.43*rand()),z+v*d,1);
  }
  const top=add(x+r*.12,y+h,z,1.06);
  for(let k=0;k<n;k++){const l=base+2*k,m=base+2*((k+1)%n);idx.push(l,l+1,m,m,l+1,m+1,m+1,top,l+1)}
 }
 function tussock(x,z,h){
   const grade=Math.hypot(floor(x+11,z)-floor(x-11,z),floor(x,z+11)-floor(x,z-11))/22;
   const runoff=1-s(Math.abs(z-wadi(x)),92,311);
   if(grade>.47||rand()>.51+.49*runoff)return;
   const y=floor(x,z)-1.5;
   const spread=rand()*.43+.72;
   for(let k=0;k<(mobile?8:14);k++){
    const angle=rand()*6.283,u=sin(angle),v=cos(angle),l=h*(.6+rand()*.51),r=rand()*h*.39;
    const px=x+r*u,pz=z+r*v;
    c.setHex(rand()<.32*runoff?0x93924c:0xc4a16b).multiplyScalar(.65+.48*rand());
    const j=pos.length/3;
    for(let n=0;n<=3;n++){
     const t=n/3,width=(.79-.76*t)*spread,reach=t*t*l*.79;
     for(const sign of [-1,1])add(px+reach*u-sign*v*width,y+l*t*(1.27-.55*t*t),
       pz+reach*v+sign*u*width,.39+.78*t,l*t*t*.14);
     if(n){const b=j+2*n;idx.push(b-2,b-1,b,b,b-1,b+1)}
    }
   }
 }
 for(let i=0;i<(mobile?48:94);i++){
   const x=rim+(a+rand())*span,z=(b+rand())*span-rim;
   if(x>5400&&x<6340&&z>9760&&z<10960)continue;
   const d=shore(x,z);if(d<0)continue;
   const size=.8+rand()**3*7;
   if(rand()<.2&&d>202)tussock(x,z,5+rand()*10);
   if(d<195)for(let j=0;j<4;j++)shard(x+rand()*44,z+rand()*38,size*(.4+rand()),size*.65,d<195&&z>610?0xeee7d9:rand()>.5?0xa78569:0x94765f);
 }
 if(a>=1)for(let k=0;k<(mobile?101:184);k++){
   const z=(b+rand())*span-rim;if(z>23500)continue;
   const edge=banks(z);
   for(const side of [-1,1]){
     const x=(side===1?edge.right:edge.left)+side*(2+rand()**2*92);
     if(x<rim+a*span||x>=rim+(a+1)*span)continue;
     if(z<635){
       if(rand()<.24){
         const xx=x-side*8;shard(xx,z,1.4+rand()*4,1+rand()*2.1,rand()<.5?0x8b795b:0xb99e76);
       }
       continue;
     }
     shard(x,z,3+rand()*9,.25+rand()*2.35,0xfff9ec);
   }
 }
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(pos,3));shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 shape.setAttribute('flex',new T.Float32BufferAttribute(flex,1));
 shape.setIndex(idx);shape.computeVertexNormals();shape.computeBoundingSphere();shape.boundingSphere.radius+=4;
 return shape;
}
// Keep the old LOD or the continuous horizon until a replacement is ready.
// Only one job may be outstanding, even when a new game replaces the scene.
let terrainWorker,job,offline=false;
export function fromWorker(data){
 if(!data)return;
 const g=new T.BufferGeometry();
 for(const [name,values,size,normalized] of data.attrs)
   g.setAttribute(name,new T.BufferAttribute(values,size,normalized));
 g.setIndex(new T.BufferAttribute(data.index,1));
 g.boundingSphere=new T.Sphere(new T.Vector3().fromArray(data.center),data.radius);
 if(data.runs)g.userData.runBounds=data.runs;
 return g;
}
// A turn can change the front of the queue while the worker finishes.
 // Hold just two displaced results, never whole offscreen scene graphs.
const spare=new Map();
function requestTile(id,col,row,fine,debris,mobile){
 const key=id*2+Number(fine);
 if(spare.has(key)){
   const data=spare.get(key);spare.delete(key);
   return {g:fromWorker(data.land),waterGeo:fromWorker(data.water),chips:data.chips};
 }
 if(offline||typeof Worker==='undefined')return tile(col,row,fine);
 if(job){
   if(!job.result)return null;
   const completed=job;job=null;
   if(completed.id===id&&completed.fine===fine){
     const data=completed.result;
     return {g:fromWorker(data.land),waterGeo:fromWorker(data.water),chips:data.chips};
   }
   spare.set(completed.id*2+Number(completed.fine),completed.result);
   if(spare.size>2)spare.delete(spare.keys().next().value);
 }
 function stop(){
   offline=true;terrainWorker?.terminate();terrainWorker=job=null;
 }
 try{
   if(!terrainWorker){
     terrainWorker=new Worker(new URL('./riftWorker.js?v=3.47.3',import.meta.url),{type:'module'});
     terrainWorker.onmessage=({data})=>{if(job){clearTimeout(job.timer);job.result=data}};
     terrainWorker.onerror=terrainWorker.onmessageerror=stop;
   }
   terrainWorker.postMessage({col,row,fine,debris,mobile});
   job={id,fine,timer:setTimeout(stop,8000)};
   return null;
 }catch{stop();return tile(col,row,fine)}
}
export function landscape(scene,terrain,mobile){
 const root=new T.Group();root.name='Judean Desert and Jordan Rift';scene.add(root);
 const rings=Array.from({length:4},()=>new T.Vector4());
 const {rock,water}=materials(terrain,mobile,terrain.userData.air,rings);
 finishTerrain(rock,mobile,"east");
 terrain.userData.riftWater=water;
 terrain.userData.attachWater?.(water);
 const breeze={value:0};
 const gravel=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85});
 gravel.onBeforeCompile=q=>{
  q.uniforms.airClock=breeze;
  q.vertexShader='attribute float flex; uniform float airClock; varying float tip;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   tip=flex;
   transformed.xz+=flex*vec2(1.,.43)*sin(dot(position.xz,vec2(.012,.005))-1.65*airClock);`);
  q.fragmentShader='varying float tip;\n'+q.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(mix(normal,viewMatrix[1].xyz,.59*smoothstep(0.,.3,tip)));`);
 };
 // Include the flex attribute in the warm-up variant even on a city start.
 const example=new T.BufferGeometry();
 example.setAttribute('flex',new T.Float32BufferAttribute([0],1));
 (scene.userData.prewarm??=[]).push(new T.Mesh(example,gravel));
 const live=new Map(),rushes=wetlands(scene,mobile);
 // Spread distant LOD changes over frames while travelling. The vista
 // retains the unbuilt sectors and the previous mesh stays in place until
 // the replacement is complete. Teleports and the walkable ring are eager.
 // Reuse a single queue. A large relocation previously built the entire
 // eastern view in one tick, including distant low resolution tiles.
 const queue=Array.from({length:rowsCount*columns},(_,id)=>({id,i:id%columns,j:Math.floor(id/columns),d:0}));
 let px=-99999,pz=-99999,pending=false;
 function update(x,z){
   if(x<rim-(mobile?4500:5420)&&!live.size)return;
   const travelSq=(x-px)**2+(z-pz)**2;
   if(!pending&&travelSq<72**2)return;
   let budget=1,coverageDirty=false;
   if(travelSq>=72**2){
     px=x;pz=z;
     for(const q of queue){
       const dx=max(0,abs(x-rim-(q.i+.5)*span)-span/2),dz=max(0,abs(z+rim-(q.j+.5)*span)-span/2);
       q.d=dx*dx+dz*dz;
     }
     queue.sort((a,b)=>a.d-b.d);
   }
   pending=false;
   for(const q of live.values())q.keep=false;
   const range=mobile?4500:5420;
   for(const {id,i,j,d} of queue){
     if(d>range*range)break;
     let q=live.get(id);
     const fine=d<((i===1&&(j===10||j===11||j===14)?1950:mobile?940:1410)+(q?.high?225:0))**2;
     if(!q||fine!==q.high){
       // A warp can touch four surrounding tiles. The playable cell
       // must be exact immediately, all other geometry can stream in.
       const urgent=d<1||(!q&&d<40**2&&budget>0);
       const made=urgent?tile(i,j,fine):budget>0?requestTile(id,i,j,fine,!q?.debris&&d<(mobile?740:1170)**2,mobile):null;
       if(!made){
         if(q)q.keep=true;
         pending=true;continue;
       }
       budget--;
       if(!q){q={};live.set(id,q);coverageDirty=true;}
       if(q.land){root.remove(q.land);q.land.geometry.dispose();}
       if(q.sea){root.remove(q.sea);q.sea.geometry.dispose();q.sea=null;}
       q.high=fine;
       const {g,waterGeo}=made;
       q.land=clipBatch(new T.Mesh(g,rock),!mobile);q.land.receiveShadow=true;
       q.land.matrixAutoUpdate=false;root.add(q.land);
       if(made.chips&&!q.debris)q.chips=made.chips;
       if(waterGeo){q.sea=new T.Mesh(waterGeo,water);q.sea.renderOrder=3;root.add(q.sea);}
     }
     q.keep=true;
     q.land.castShadow=fine||!mobile&&d<2450**2;
     if(d<(mobile?740:1170)**2&&!q.debris){
       if(budget>0){
         const geo=q.chips?fromWorker(q.chips):debrisGeometry(i,j,mobile);
         q.chips=null;q.debris=new T.Mesh(geo,gravel);
         q.debris.receiveShadow=true;q.debris.matrixAutoUpdate=false;
         root.add(q.debris);budget--;
       }
       else pending=true;
     }
     if(q.debris)q.debris.visible=d<(mobile?760:1200)**2;
   }
   for(const [id,q] of live)if(!q.keep){
     for(const m of [q.land,q.sea,q.debris])if(m){root.remove(m);m.geometry.dispose();}
     live.delete(id);coverageDirty=true;
   }
   if(coverageDirty)terrain.userData.rangeEast(live);
 }
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xb6e2e2,transparent:true,opacity:.74}),mobile?32:54);
 drops.frustumCulled=false;drops.visible=false;drops.renderOrder=5;root.add(drops);
 const spray=Array.from({length:drops.count},()=>({life:0})),dummy=new T.Object3D();
 let next=0,ring=0,was=false,travel=0,age=0;
 function splash(x,z,big){
   rings[ring++%4].set(x,z,0,z< -31100?.47:1);
   for(let k=0;k<(big?spray.length:8);k++){
     const a=Math.random()*6.28,v=8+Math.random()*(big?42:19);
     Object.assign(spray[next++%spray.length],{x,z,y:0,dx:cos(a)*v,dz:sin(a)*v,vy:(big?65:28)*(1+Math.random()),life:1});
   }
 }
 function frame(hero,dt,dist,plunge){
   const {x,z,y}=hero.position;
   breeze.value+=dt;update(x,z);rushes(x,z,dt);
   const wet=y>surfaceY(x,z)-12&&depth(x,z)>.1&&y-hero.userData.groundOffset<surfaceY(x,z);
   travel+=dist;age+=dt;
   if(wet&&(plunge||!was||travel>(z< -31100?37:17)||age>1.18)){
     if(plunge||!was||travel>(z< -31100?37:17))splash(x,z,plunge||!was&&dist<16);
     else rings[ring++%4].set(x,z,0,.44);
     travel=age=0;
   }
   was=wet;
   for(const r of rings){r.z+=dt;r.w=max(0,r.w-dt*.85);}
   let n=0;
   for(const d of spray)if(d.life){
     d.x+=dt*d.dx;d.z+=dt*d.dz;d.vy-=365*dt;d.y+=dt*d.vy;
     if(d.y<0){d.life=0;continue}
     dummy.position.set(d.x,surfaceY(d.x,d.z)+d.y,d.z);dummy.scale.set(.47,.55+abs(d.vy)*.009,.47);
     dummy.updateMatrix();drops.setMatrixAt(n++,dummy.matrix);
   }
   drops.visible=n>0;drops.count=n;if(n)drops.instanceMatrix.needsUpdate=true;
 }
 return {root,frame,splash,update,water,rock};
}

// The world-space waterline is evaluated after skinning, including mobile
// CPU-skinned garments. Keep the wet edge briefly as the player stands up.
const prepared=new WeakSet();
export function damp(hero,dt,prepareOnly=false){
 const data=hero.userData,p=hero.position;
 const submerged=depth(p.x,p.z)>.04&&p.y-30<=surfaceY(p.x,p.z);
 if(!prepareOnly&&!submerged&&!data.wet)return;
 if(prepareOnly||submerged&&(!data.wet||data.wetLook!==data.currentAttire?.())){
   data.wetLook=data.currentAttire?.();
   data.bodyRoot.traverseVisible(o=>{
     if(!o.isMesh||!o.layers.isEnabled(0))return;
     for(const m of [o.material].flat()){
       if(!m?.isMeshStandardMaterial||prepared.has(m))continue;
       prepared.add(m);
       const init=m.onBeforeCompile,id=m.customProgramCacheKey();
       m.customProgramCacheKey=()=>id+'-brine';
       m.onBeforeCompile=(q,r)=>{
         init.call(m,q,r);
         q.uniforms.tide={value:data.waterLine??=new T.Vector2(-1e5,0)};
         q.vertexShader='varying float wetY;\n'+q.vertexShader.replace('#include <project_vertex>',
           '#include <project_vertex>\nwetY=(modelMatrix*vec4(transformed,1.)).y;');
         q.fragmentShader='varying float wetY;uniform vec2 tide;\n'+q.fragmentShader
           .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
             float dampness=tide.y*(1.-smoothstep(-1.,2.3,wetY-tide.x));
             roughnessFactor=mix(roughnessFactor,.31,dampness);
             diffuseColor.rgb*=mix(vec3(1.),vec3(.4,.55,.59),dampness);`);
       };
       m.needsUpdate=true;
     }
   });
 }
 if(prepareOnly)return;
 data.wet=submerged?1:max(0,data.wet-dt*.42);
 (data.waterLine??=new T.Vector2()).set(surfaceY(p.x,p.z)+1.6,data.wet);
}
