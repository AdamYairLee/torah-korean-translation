import {stand} from "./landscape.js?v=3.25.0";
import * as T from "./three.module.js";
import {seed,stoneNoise as noise} from "./limestone.js?v=3.4.0";
import {unit,rim,vertex,floor,level,depth,banks,shore} from "./rift.js?v=3.17.0";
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
   const n=noise(x*.0018,z*.0021,23),bedding=sin(.086*y+.0013*x+n*1.7);
   const d=shore(x,z),lake=s(z,360,1030);
   const crust=(1-s(d+22*n,25,179))*lake;
   const run=noise(x*.008,z*.0067,61),tussock=noise(x*.025,z*.031,51);
   const green=(1-s(d+47*run+22*tussock,15,205+60*n))*(1-lake)*(.86+.19*run+.14*tussock);
   color.setHex(0xd8b488).lerp(sand,.44+.35*n).lerp(marl,.19+.15*bedding)
      .lerp(sage,green*.86).lerp(salt,crust).multiplyScalar(.95+.12*n+.038*bedding);
   if(y<level)color.multiplyScalar(.73);
   p.push(x,y,z);uv.push(x/7600,-z/7600);c.push(color.r,color.g,color.b);
   wet.push(level-y);
   return id;
 }
 const step=fine?1:4;
 for(let j=0;j<N;j+=step)for(let i=0;i<N;i+=step){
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
function materials(terrain,mobile,air,rings){
 const {map,normalMap}=terrain.material;
 const rock=new T.MeshStandardMaterial({vertexColors:true,map,normalMap,roughness:.95,normalScale:new T.Vector2(.65,.65)});
 rock.customProgramCacheKey=()=>"marl"+mobile;
 rock.onBeforeCompile=q=>{
  q.uniforms.air={value:air};
  q.vertexShader='varying vec3 site;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsite=position;');
  q.fragmentShader='varying vec3 site; uniform vec4 air;\n'+q.fragmentShader
   .replace('#include <map_fragment>',`
     vec2 st=site.xz+site.y*vec2(.16,.38);
     float gravel=texture2D(map,st*.00258).r;
     float fines=texture2D(map,mat2(.005,.008,-.008,.005)*st+gravel*.033).r;
     float band=site.y*.138+.015*site.x+2.*sin(site.z*.007)+gravel*5.;
     float bed=.7*sin(band)+.3*sin(2.33*band+fines*5.);
     float face=smoothstep(.02,.38,1.-normalize(cross(dFdx(site),dFdy(site))).y);
     float crust=(1.-smoothstep(1.,18.,abs(site.y+1860.)+4.*bed+11.*fines-3.))*smoothstep(380.,1290.,site.z);
     diffuseColor.rgb*=clamp(.073+gravel*.68+.52*fines+bed*face*.065,.11,.82);
     if(site.x>16600. && site.z<750. && abs(site.y+1860.)<36.){
       float moist=1.-smoothstep(.3,5.,abs(site.y+1860.)+fines*2.-gravel);
       float clump=smoothstep(.26,.61,.61*gravel+.6*fines+.07*sin(site.x*.06+site.z*.08));
       float fringe=(1.-smoothstep(5.,29.,site.y+1860.+5.*bed))*(1.-smoothstep(360.,750.,site.z));
       diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.74,.72,.43),vec3(.43,.7,.34),clump),.52*fringe);
       diffuseColor.rgb*=1.-.41*moist;
     }
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.51,.46)*(.57+1.05*fines),crust*.94);
   `).replace('#include <opaque_fragment>',`
     float seam=1.-smoothstep(3800.,4080.,site.x);
     float dist=length(vViewPosition);
     vec3 glow=mix(vec3(.012,.021,.05),vec3(.37,.412,.49),air.x);
     vec3 light=mix(vec3(.035,.057,.12),vec3(.92,.88,.84),air.x)+vec3(.42,.16,.05)*air.y;
     vec3 lip=vColor.rgb*(.16+.66*texture2D(map,site.xz*.0035).r)*light;
     vec3 clay=mix(vec3(.026,.04,.079),vec3(.37,.31,.31),air.x);
     outgoingLight=mix(outgoingLight,clay*(.55+.48*max(0.,dot(normal,normalize(vec3(.5,.7,.1))))),smoothstep(1980.,5500.,dist)*.66);
     outgoingLight=mix(outgoingLight,mix(lip,glow,.7*smoothstep(410.,6060.,dist)),seam);
     #include <opaque_fragment>`).replace('#include <fog_fragment>',`
      vec3 clearRgb=gl_FragColor.rgb;
      #include <fog_fragment>
      gl_FragColor.rgb=mix(gl_FragColor.rgb,clearRgb,max(seam,.58*smoothstep(1630.,4400.,dist)));
   `);
 };
 // Separate slow salt-water swells and a south-flowing, greener current.
 const water=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
 uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),air:{value:air},waves:{value:normalMap},rings:{value:rings}},
 vertexShader:`attribute float column;varying vec3 at;varying float dep;
 #include <fog_pars_vertex>
 void main(){
 at=position;dep=column;
 vec4 mvPosition=viewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,
 fragmentShader:`uniform vec4 air;uniform sampler2D waves;
 uniform vec4 rings[4];varying vec3 at;varying float dep;
 #include <fog_pars_fragment>
 void main(){
 vec2 p=at.xz;float lake=smoothstep(350.,1150.,at.z);
 float t=air.w;float day=air.x;
 vec2 f=texture2D(waves,p*.0037+vec2(.011,-.026+.022*lake)*t).rg-.5;
 vec2 g=texture2D(waves,mat2(.008,.003,-.003,.008)*p+vec2(-.009,.013)*t).rg-.5;
 if(dep<.08)discard;
 float crest=0.;
 for(int i=0;i<4;i++){
   vec4 r=rings[i];float d=length(p-r.xy)-r.z*34.;
   crest+=exp(-abs(d)*.42)*r.w;
 }
 vec2 w=(f+g*.66)*.47+vec2(.018*sin(.08*p.y+1.1*t),.022*sin(.13*p.x-.081*p.y+t*1.35))+crest*.15;
 w*=1.-.95*smoothstep(220.,830.,length(cameraPosition-at));
 vec3 n=normalize(vec3(w.x,1.,w.y));
 vec3 v=normalize(cameraPosition-at);
 vec3 r=reflect(-v,n);
 vec3 sun=normalize(vec3(1.5*cos(air.z),.12+day*1.25,.85*sin(air.z)));
 float sheen=pow(1.-abs(dot(v,n)),3.);
 float spec=pow(max(0.,dot(r,sun)),128.);
 vec3 sky=mix(vec3(.12,.222,.26),vec3(.25,.48,.69),smoothstep(.01,.27,r.y+.3*f.y));
 sky=mix(sky,vec3(.83,.35,.13),air.y*.7);
 vec3 dye=mix(vec3(.104,.159,.096),mix(vec3(.068,.40,.37),vec3(.006,.119,.169),smoothstep(1.,43.,dep)),lake);
 float fade=1.-smoothstep(120.,470.,length(cameraPosition-at));
 float caustic=fade*sin(p.x*.29+p.y*.12+4.*g.y+t)*sin(p.y*.34+3.*f.x-t*.74);
 float streak=sin(dot(p,vec2(.034,.106))+t*.91+3.2*sin(p.x*.027-p.y*.005-g.y)+g.y*8.);
 float glimmer=pow(max(0.,streak),7.)*smoothstep(.01,.32,g.y+.03)*fade;
 vec3 rgb=mix(dye,sky,.1+.77*sheen)+.52*spec+.12*w.x+.022*caustic+glimmer*vec3(.16,.225,.226);
 rgb+=vec3(.20,.28,.31)*pow(max(0.,dot(r,normalize(vec3(.12,.89,-.31)))),16.);
 float rim=1.-smoothstep(0.,3.6,dep+g.y*2.+sin(.13*p.x+t));
 rgb+=vec3(.44,.47,.43)*(crest+rim*lake*.72);
 rgb*=mix(vec3(.04,.084,.18),vec3(.9,.96,1.),day)+vec3(.24,.07,.02)*air.y;
 gl_FragColor=vec4(rgb,clamp(.21+.49*smoothstep(0.,33.,dep)+.33*sheen+crest*.36+rim*.22,.18,.96));
 #include <colorspace_fragment>
 #include <fog_fragment>
 }`});
 return {rock,water};
}
// A single indexed batch for each local patch of gravel, salt, dry shrubs
// and river reeds. Anchor the bottom ring below the actual triangular floor.
function bankGarden(a,b,mobile){
 if(a<10||a>12||b>3)return;
 const rng=seed(a*7247+b*382+118),tufts=stand(2,rng,floor),heads=stand(1,rng,floor);
 const lo=rim+a*span,hi=lo+span;
 let count=0,n=0;
 for(let k=0;k<(mobile?255:446);k++){
   const z=(b+rng())*span-rim;
   if(z>585)continue;
   const bank=banks(z);
   for(const sign of [-1,1]){
     const lip=sign>0?bank.right:bank.left;
     const bend=noise(lip*.01,z*.008,21),thick=.72+.44*bend+.21*sin(z*.058+sign);
     const d=-5+(194+bend*76)*rng()**1.8;
     const x=lip+sign*d;
     if(x<lo||x>=hi||rng()>thick*(1-s(d,87,204))*(1-s(z,350,590)))continue;
     const high=(1-s(d,7,67))*(.68+.42*noise(x*.011,z*.017,33));
     const h=(10+26*high+6*bend)*(.62+.76*rng()),w=13+h*.47;
     const col=new T.Color().setHex(rng()<.31?0xc3ae63:0x8ca254).multiplyScalar(.7+rng()*.51);
     const angle=rng()*Math.PI;
     tufts.plant(x,z,w,h,angle,col);
     if(rng()<(mobile?.45:.78))tufts.plant(x,z,w*.92,h*.87,angle+1.46,col);
     if(high>.35&&rng()<.26){
       heads.plant(x,z,10+h*.29,h*1.3,angle+.5,new T.Color(0xad9155));n++;
     }
     count++;
   }
 }
 if(!count)return;
 const plants=[tufts.finish('Jordan • bank sedges')];
 if(n)plants.push(heads.finish('Jordan • ripening seed heads'));
 return plants;
}
function details(a,b,mobile,material){
 const rand=seed(8798+a*127+b*573),pos=[],rgb=[],idx=[],c=new T.Color();
 const add=(x,y,z,v)=>{pos.push(x,y,z);rgb.push(v*c.r,v*c.g,v*c.b);return pos.length/3-1};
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
 function reeds(x,z,h,green){
   const y=floor(x,z)-1;
   for(let k=0;k<(mobile?8:14);k++){
    const angle=rand()*6.283,u=sin(angle),v=cos(angle),l=h*(.6+rand()*.51),r=rand()*h*.4;
    const px=x+r*u,pz=z+r*v;
    c.setHex(green?(rand()<.54?0x76813b:0xb6a355):0xc4a16b);
    const j=add(px-v*1.2,y,pz+u*1.2,.44);
    add(px+v*1.2,y,pz-u*1.2,.49);add(px+u*l*.29,y+l*.73,pz+v*l*.29,1);
    add(px+v*.94+u*l*.27,y+l*.59,pz-u*.94+v*l*.27,.91);add(px+u*l*.55,y+l,pz+v*l*.55,1.1);
    idx.push(j,j+1,j+2,j+1,j+3,j+2,j+2,j+3,j+4);
   }
 }
 for(let i=0;i<(mobile?48:94);i++){
   const x=rim+(a+rand())*span,z=(b+rand())*span-rim;
   const d=shore(x,z);if(d<0)continue;
   const size=.8+rand()**3*7;
   if(rand()<.2&&d>202)reeds(x,z,4+rand()*8,false);
   for(let j=0;j<4;j++)shard(x+rand()*44,z+rand()*38,size*(.4+rand()),size*.65,d<195&&z>610?0xeee7d9:rand()>.5?0xa78569:0x94765f);
 }
 if(a>=8)for(let k=0;k<(mobile?101:184);k++){
   const z=(b+rand())*span-rim;if(z>10280)continue;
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
 shape.setIndex(idx);shape.computeVertexNormals();shape.computeBoundingSphere();
 return new T.Mesh(shape,material);
}
export function landscape(scene,terrain,mobile){
 const root=new T.Group();root.name='Judean Desert and Jordan Rift';scene.add(root);
 const rings=Array.from({length:4},()=>new T.Vector4());
 const {rock,water}=materials(terrain,mobile,terrain.userData.air,rings);
 const gravel=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const live=new Map();
 let px=-99999,pz=-99999;
 function update(x,z){
   if(x<rim-(mobile?4500:5420)&&!live.size)return;
   if((x-px)**2+(z-pz)**2<72**2)return;
   px=x;pz=z;
   for(const [id,q] of live)q.keep=false;
   const range=mobile?4500:5420;

   for(let j=0;j<12;j++)for(let i=0;i<15;i++){
     const dx=max(0,abs(x-rim-(i+.5)*span)-span/2),dz=max(0,abs(z+rim-(j+.5)*span)-span/2);
     const d=dx*dx+dz*dz;if(d>range*range)continue;
     const id=j*15+i;

     let q=live.get(id);
     if(!q){q={};live.set(id,q);}
     q.keep=true;
     const fine=d<((mobile?940:1410)+(q.high?225:0))**2;
     if(fine!==q.high){
       if(q.land){root.remove(q.land);q.land.geometry.dispose();}
       if(q.sea){root.remove(q.sea);q.sea.geometry.dispose();q.sea=null;}
       q.high=fine;
       const {g,waterGeo}=tile(i,j,fine);
       q.land=new T.Mesh(g,rock);q.land.receiveShadow=!mobile;root.add(q.land);
       if(waterGeo){q.sea=new T.Mesh(waterGeo,water);q.sea.renderOrder=3;root.add(q.sea);}
     }
     if(d<(mobile?740:1170)**2&&!q.debris){q.debris=details(i,j,mobile,gravel);root.add(q.debris);}
     if(q.debris)q.debris.visible=d<(mobile?760:1200)**2;
     if(q.plants===undefined&&d<(mobile?650:1000)**2){
       q.plants=bankGarden(i,j,mobile)||[];
       for(const mesh of q.plants)root.add(mesh);
     }
     if(q.plants)for(const mesh of q.plants)mesh.visible=d<(mobile?680:1050)**2;
   }
   for(const [id,q] of live)if(!q.keep){
     for(const m of [q.land,q.sea,q.debris,...(q.plants||[])])if(m){root.remove(m);m.geometry.dispose();}
     live.delete(id);
   }
   terrain.userData.rangeEast(live);
 }
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xb6e2e2,transparent:true,opacity:.74}),mobile?32:54);
 drops.frustumCulled=false;drops.visible=false;drops.renderOrder=5;root.add(drops);
 const spray=Array.from({length:drops.count},()=>({life:0})),dummy=new T.Object3D();
 let next=0,ring=0,was=false,travel=0,age=0;
 function splash(x,z,big){
   rings[ring++%4].set(x,z,0,1);
   for(let k=0;k<(big?spray.length:8);k++){
     const a=Math.random()*6.28,v=8+Math.random()*(big?42:19);
     Object.assign(spray[next++%spray.length],{x,z,y:0,dx:cos(a)*v,dz:sin(a)*v,vy:(big?65:28)*(1+Math.random()),life:1});
   }
 }
 function frame(hero,dt,dist,plunge){
   const {x,z,y}=hero.position;
   update(x,z);
   const wet=depth(x,z)>.1&&y-hero.userData.groundOffset<level;
   travel+=dist;age+=dt;
   if(wet&&(plunge||!was||travel>17||age>1.18)){
     if(plunge||!was||travel>17)splash(x,z,plunge||!was&&dist<16);
     else rings[ring++%4].set(x,z,0,.44);
     travel=age=0;
   }
   was=wet;
   for(const r of rings){r.z+=dt;r.w=max(0,r.w-dt*.85);}
   let n=0;
   for(const d of spray)if(d.life){
     d.x+=dt*d.dx;d.z+=dt*d.dz;d.vy-=365*dt;d.y+=dt*d.vy;
     if(d.y<0){d.life=0;continue}
     dummy.position.set(d.x,level+d.y,d.z);dummy.scale.set(.47,.55+abs(d.vy)*.009,.47);
     dummy.updateMatrix();drops.setMatrixAt(n++,dummy.matrix);
   }
   drops.visible=n>0;drops.count=n;if(n)drops.instanceMatrix.needsUpdate=true;
 }
 return {root,frame,splash,update};
}

// The world-space waterline is evaluated after skinning, including mobile
// CPU-skinned garments. Keep the wet edge briefly as the player stands up.
const prepared=new WeakSet();
export function damp(hero,dt){
 const data=hero.userData,p=hero.position;
 const submerged=depth(p.x,p.z)>.04&&p.y-30<=level;
 if(!submerged&&!data.wet)return;
 if(submerged&&(!data.wet||data.wetLook!==data.currentAttire?.())){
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
 data.wet=submerged?1:max(0,data.wet-dt*.42);
 (data.waterLine??=new T.Vector2()).set(level+1.6,data.wet);
}
