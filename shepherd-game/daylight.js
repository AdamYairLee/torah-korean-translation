import * as T from './three.module.js';

// r166. Two orthographic sun maps share one BRDF evaluation. Substitute
// before the custom limestone and ground shaders derive their local chunks.
const chunks=T.ShaderChunk;
const start=chunks.lights_fragment_begin;
const block=start.slice(start.indexOf('#if ( NUM_DIR_LIGHTS'),start.indexOf('#if ( NUM_RECT_AREA_LIGHTS'));
function sunSample(k){
 return `shepherdSun(directionalShadowMap[${k}],directionalLightShadows[${k}].shadowMapSize,
 directionalLightShadows[${k}].shadowIntensity,directionalLightShadows[${k}].shadowBias,
 directionalLightShadows[${k}].shadowRadius,vDirectionalShadowCoord[${k}])`;
}
// Last directional slot is depth-only on renderers with subtree support.
// Take the darker visibility, never shadow already occluded ground twice.
function movingSample(j){
 return `vec3 localSun=vDirectionalShadowCoord[${j}].xyz;
 if(directionalLightShadows[${j}].shadowIntensity>0. && all(lessThan(abs(localSun-.5),vec3(.5)))){
   shadowCSM=min(shadowCSM,${sunSample(j)});
 }`;
}
// The scenery uses packed RGBA depth. Fetch whole texels and reconstruct
// soft visibility in high precision. Interpolating the packed bytes or
// deriving a mip inside a divergent cascade branch creates contour bands.
chunks.shadowmap_pars_fragment+=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 #ifdef SHEPHERD_GROUND
 float shepherdSun(highp sampler2D page, vec2 size, float strength, float bias, float radius, vec4 projected){
   highp vec3 p=projected.xyz/projected.w;
   highp vec2 centre=p.xy*size;
   if(any(lessThan(centre,vec2(2.)))||any(greaterThan(centre,size-2.))||p.z<=0.||p.z>=1.)return 1.;
   ivec2 cell=ivec2(floor(centre));
   vec2 f=fract(centre)-.5;
   // Quadratic B-spline PCF. At half cells the outer weight reaches zero.
   vec2 lo=.5*(.5-f)*(.5-f), hi=.5*(.5+f)*(.5+f);
   vec2 mid=1.-lo-hi;
   float cover=0.;
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
     float wx=x<0?lo.x:(x>0?hi.x:mid.x);
     float wy=y<0?lo.y:(y>0?hi.y:mid.y);
     float stored=unpackRGBAToDepth(texelFetch(page,cell+ivec2(x,y),0));
     cover+=wx*wy*step(stored,p.z+bias);
   }
   float border=max(abs(p.x-.5),abs(p.y-.5));
   return 1.-strength*cover*(1.-smoothstep(.428,.497,border));
 }
 #else
 #define shepherdSun getShadow
 #endif
#endif
`;
if(block.includes('directionalLightShadow')){
 chunks.lights_fragment_begin=start.replace(block,`
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHTS >= 2 && NUM_DIR_LIGHTS <= 3 && NUM_DIR_LIGHT_SHADOWS == NUM_DIR_LIGHTS && defined(RE_Direct)
  getDirectionalLightInfo(directionalLights[0],directLight);
  if(receiveShadow && directionalLightShadows[0].shadowIntensity>0.){
    float shadowCSM=1.;
    #if NUM_DIR_LIGHTS == 2
    if(directionalLights[1].color.r==0.){
      shadowCSM=${sunSample(0)};
      #ifdef SHEPHERD_COMPAT
       shadowCSM=mix(shadowCSM,1.,mineralWeight);
      #endif
      ${movingSample(1)}
    }else{
    #endif
    vec2 edgeNear=abs(vDirectionalShadowCoord[0].xy-.5);
    float blendCSM=max(smoothstep(.275,.338,max(edgeNear.x,edgeNear.y)),
                        smoothstep(395.,570.,vViewPosition.z));
    if(blendCSM<1.)shadowCSM=${sunSample(0)};
    if(blendCSM>0.)shadowCSM=mix(shadowCSM,${sunSample(1)},blendCSM);
    #if NUM_DIR_LIGHTS == 2
    }
    #else
    #ifdef SHEPHERD_COMPAT
     shadowCSM=mix(shadowCSM,1.,mineralWeight);
    #endif
    ${movingSample(2)}
    #endif
    #ifdef SHEPHERD_GROUND
    // The distant map resolves individual back-facing cliff triangles
    // more sharply than the filtered slope. Match those two bandwidths.
    float farRock=smoothstep(420.,1100.,length(vViewPosition))
                 *smoothstep(.028,.16,1.-normalize(strataN).y);
    shadowCSM=mix(shadowCSM,1.,.88*farRock*mineralWeight);
    #endif
    directLight.color*=shadowCSM;
  }
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 #else
 ${block}
 #endif
 `);
}
// BC5 stores positive-Z normals as RG. Only the terrain's BC5 samplers
// require reconstruction in materials that use Three's default normal chunk.
export function normalZ(material){
 if(material.normalMap?.format!==T.RED_GREEN_RGTC2_Format)return;
 const prev=material.onBeforeCompile,id=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>id+'-bc5';
 material.onBeforeCompile=function(q,r){
   prev.call(this,q,r);
   q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_maps>',
     chunks.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.z=sqrt(max(.001,1.-dot(mapN.xy,mapN.xy)));mapN.xy *= normalScale;'));
 };
}
export function unpackNormal(buffer,n,astc){
 const h=new DataView(buffer),u=j=>h.getUint32(j,true),mips=[];
 if(u(0)!==0x58544bab||u(4)!==0xbb303220||u(8)!==0x0a1a0a0d||u(12)!==(astc?157:141)||
  u(20)!==n||u(24)!==n||u(40)!==Math.log2(n)+1||u(44)!==0||u(36)!==1)throw Error("Invalid KTX2 normal");
 for(let j=0;j<u(40);j++){
  const width=n>>j,base=80+24*j,size=Math.max(4,width)**2;
  if(u(base+4)||u(base+8)!==size||u(base+12))throw Error("Invalid KTX2 mip");
  mips.push({width,height:width,data:new Uint8Array(buffer,u(base),size)});
 }
 const tex=new T.CompressedTexture(mips,n,n,astc?T.RGBA_ASTC_4x4_Format:T.RED_GREEN_RGTC2_Format);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(18,18);
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.colorSpace=T.NoColorSpace;tex.needsUpdate=true;
 return tex;
}
export async function terrainNormal(renderer,mobile){
 if(new URLSearchParams(globalThis.location?.search).get('terrain')==='compat')return null;
 const astc=renderer.extensions.has('WEBGL_compressed_texture_astc');
 if(!astc&&!renderer.extensions.has('EXT_texture_compression_rgtc'))return null;
 const n=mobile?512:1024,abort=new AbortController(),timer=setTimeout(()=>abort.abort(),6500);
 try{
  const response=await fetch('./assets/terrain/wadi-'+(astc?'astc':'bc5')+'-'+n+'.ktx2',{signal:abort.signal});
  if(response.ok)return unpackNormal(await response.arrayBuffer(),n,astc);
 }catch(error){console.warn('Using JPG normal:',error.message)}
 finally{clearTimeout(timer)}
 return null;
}

export function compileWorld(renderer,scene,camera){
 // Flame anchors carry a logical opacity, not a material or geometry.
 // Pass references to a compile-only group without reparenting anything.
 const batch=new T.Group();
 scene.traverseVisible(o=>{
   if(o.geometry&&o.material&&o.layers.test(camera.layers)&&
      (o.isMesh||o.isPoints||o.isLine||o.isSprite)&&
      (Array.isArray(o.material)?o.material.every(m=>m?.isMaterial):o.material.isMaterial))batch.children.push(o);
 });
 for(const o of scene.userData.prewarm||[])if(!batch.children.some(c=>c.material===o.material))batch.children.push(o);
 // The renderer traverses children recursively. A flat list prevents
 // duplicate draws of children of a mesh and excludes non-drawable anchors.
 batch.traverse=fn=>batch.children.forEach(fn);
 batch.traverseVisible=()=>{};
 return renderer.compileAsync&&renderer.extensions.has('KHR_parallel_shader_compile')?renderer.compileAsync(batch,camera,scene):renderer.compile(batch,camera,scene);
}
const V=T.Vector3,C=T.Color,smooth=T.MathUtils.smoothstep,pi=Math.PI;
export function cycle(phase){
 const t=T.MathUtils.clamp((phase-.03)/.76,0,1),arc=pi*t;
 const height=Math.sin(arc),day=smooth(height,0,.46),warm=Math.exp(-(((height-.235)/.235)**2))*day;
 const sun=new V(Math.cos(arc),.075+.93*height,.48*height+.13).normalize();
 // Switch horizons only below the twilight threshold, out of shadow range.
 sun.lerp(new V(-.37,.82,.46),1-day).normalize();
 return {sun,day,height,warm};
}

// Linear half-float sky radiance, with a broad solar aureole and a warmer
// lower hemisphere. Prefilter once, then rotate and dim without rebuilding.
function environment(renderer,mobile,water){
 if(!renderer.extensions.has('EXT_color_buffer_float')&&!renderer.extensions.has('EXT_color_buffer_half_float'))return null;
 const w=mobile?256:512,h=w/2,buf=new Uint16Array(w*h*4),half=T.DataUtils.toHalfFloat;
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++){
   const a=((x+.5)/w-.5)*pi*2,b=((y+.5)/h-.5)*pi,up=Math.sin(b);
   const sky=smooth(up,-.08,.15),zenith=Math.max(0,up);
   const dot=Math.cos(a)*Math.cos(b)*.82+up*.57236;
   const halo=9*Math.pow(Math.max(0,dot),98)+1.5*Math.pow(Math.max(0,dot),9);
   buf[k++]=half(.36+sky*(.78-.89*zenith)+halo);
   buf[k++]=half(.257+sky*(.84-.60*zenith)+.83*halo);
   buf[k++]=half(.17+sky*(.93-.14*zenith)+.60*halo);
   buf[k++]=half(1);
 }
 const env=new T.DataTexture(buf,w,h,T.RGBAFormat,T.HalfFloatType);
 env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.LinearSRGBColorSpace;
 env.minFilter=env.magFilter=T.LinearFilter;env.needsUpdate=true;
 const filter=new T.PMREMGenerator(renderer);
 let retained=false;
 try{
   const result=filter.fromEquirectangular(env);
   if(!mobile&&water?.uniforms?.skyProbe){
     env.mapping=T.UVMapping;env.wrapS=T.RepeatWrapping;env.needsUpdate=true;
     water.uniforms.skyProbe.value=env;water.uniforms.useProbe.value=retained=true;
     water.addEventListener('dispose',()=>env.dispose());
   }
   return result;
 } finally{if(!retained)env.dispose();filter.dispose()}
}

export function quality(mobile){
 return mobile?[{size:768,radius:900,period:.21}]:
   [{size:1536,radius:600,period:.095},{size:1024,radius:2260,period:.56}];
}
function cascade(scene,light,cfg){
 const {size,radius}=cfg;
 if(!light){light=new T.DirectionalLight();scene.add(light,light.target)}
 light.castShadow=true;
 const shadow=light.shadow;
 shadow.autoUpdate=false;shadow.needsUpdate=true;
 shadow.mapSize.set(size,size);shadow.normalBias=radius/size*1.52;
 shadow.bias=-.00006-radius/size*.000024;
 Object.assign(shadow.camera,{near:1,far:7000,left:-radius,right:radius,top:radius,bottom:-radius});
 shadow.camera.updateProjectionMatrix();
 return {...cfg,light,next:-1,last:new V(Infinity,0,0),lastSun:new V(),active:false};
}
const left=new V(),up=new V(),center=new V();
function snap(light,anchor,dir,unit){
 // Snap in light space rather than in world XZ to avoid shimmering walls.
 left.set(dir.z,0,-dir.x).normalize();up.crossVectors(dir,left);
 center.copy(anchor);
 for(const axis of [left,up]){
   const d=anchor.dot(axis);
   center.addScaledVector(axis,Math.round(d/unit)*unit-d);
 }
 light.target.position.copy(center);light.position.copy(center).addScaledVector(dir,3400);
}
// The scenery maps are reused across many animation frames. Render only
// David and his equipment into a tightly fitted map during the same render
// as the color pass. Both draws share one skeleton and buffer upload.
export function followShadow(renderer,scene,world,layers,mobile){
 if(!renderer.shadowMap.supportsCasterRoot||!world.player)return;
 const hero=world.player, key=layers[0].light;
 const light=new T.DirectionalLight(0xffffff,0),depth=light.shadow;
 light.name='David live silhouette';
 light.castShadow=true;
 scene.add(light,light.target);
 depth.casterRoot=hero;
 for(const layer of layers)layer.light.shadow.excludeRoot=hero;
 const size=mobile?128:192,span=156;
 depth.mapSize.set(size,size);depth.autoUpdate=false;
 Object.assign(depth.camera,{left:-span/2,right:span/2,top:span/2,bottom:-span/2,near:1,far:920});
 depth.camera.updateProjectionMatrix();
 depth.normalBias=.85*span/size;depth.bias=-.00068;
 const previous=scene.onBeforeRender;
 scene.onBeforeRender=function(renderer,scene,camera,target){
   previous.call(this,renderer,scene,camera,target);
   // The campaign temporarily reparents David into its local scene.
   // A parent alone does not make him a caster in this world. Keep the
   // light slot stable and resume on the first frame back, also for mounts.
   let owner=hero.parent;
   while(owner&&owner!==scene)owner=owner.parent;
   const enabled=key.shadow.intensity>0&&hero.visible&&owner===scene&&hero.layers.test(camera.layers);
   depth.intensity=enabled?key.shadow.intensity:0;
   if(!enabled&&depth.map)return;
   // Matrix updates for the scene have finished. Follow the final position,
   // including a mounted or jumping pose, even on mobile lighting skip frames.
   light.target.position.setFromMatrixPosition(hero.matrixWorld);
   light.target.position.y+=6;
   light.position.subVectors(key.position,key.target.position).setLength(240).add(light.target.position);
   light.target.updateMatrixWorld();light.updateMatrixWorld();
   depth.needsUpdate=renderer.shadowMap.needsUpdate=true;
 };
 return light;
}
export function daylight(renderer,scene,main,fill,sky,world,mobile){
 const layers=quality(mobile).map((q,j)=>cascade(scene,j?null:main,q));
 const moving=followShadow(renderer,scene,world,layers,mobile);
 let target=null;
 try{target=environment(renderer,mobile,world.east?.water)}catch(error){console.warn('HDR environment unavailable',error)}
 if(target)scene.environment=target.texture;
 const stats={maps:layers.map(a=>a.size),hdr:!!target,normal:world.dirtNormal?.isCompressedTexture?'KTX2':'JPEG',updates:[0,0]};
 const mats=new Set();
 for(const mat of [world.east?.rock,world.north?.rock,world.north?.material]){
   if(mat){normalZ(mat);mats.add(mat)}
 }
 scene.traverse(o=>{
   if(!o.isMesh)return;
   if(world.dirtNormal&&o.material?.normalMap===world.dirtNormal&&!mats.has(o.material)){
     normalZ(o.material);mats.add(o.material);
   }
   if(o.parent?.name==='OliveGroveSpatialBatch')o.castShadow=o===o.parent.children[0]||(!mobile&&o===o.parent.children[1]);
   if(o.name==='Quarter houses'||o.name==='CampStoneDetailedNearLOD')o.castShadow=o.receiveShadow=true;
   if(o.name==='DavidMobileSurface')o.receiveShadow=true;
   if(!mobile&&o.material?.isMeshStandardMaterial &&
      (o.name==='Jerusalem terrain'||o.name==='Quarter houses'||o.name.startsWith('JerusalemStaticBatch_')))
     fireOccluder(o.material,world);
 });
 let cover=0,prev=-1;
 const skyNight=new C(0x192951),skyNoon=new C(0x255697),skyGold=new C(0x9e7573);
 const horizon=new C(),top=new C(),mid=new C();
 function frame(s,now,anchor,cave,hot,busy){
   const {day,height,warm,sun}=cycle(s);
   const dt=prev<0?1:Math.min(.25,Math.max(0,now-prev));prev=now;
   cover+=(Math.max(cave,world.player?.userData.inTent ? .76 : 0)-cover)*(1-Math.exp(-dt*4.2));
   const ambient=1-cover*.83;
   scene.environmentIntensity=(.022+.112*day+.016*height)*ambient;
   scene.environmentRotation.y=Math.atan2(-sun.z,sun.x);
   renderer.toneMappingExposure=.985+.115*(1-day)+cover*.10;
   fill.intensity=(.47+day*.62+.08*height+(target?0:day*.52))*ambient;
   fill.color.setHex(0x849fd1).lerp(new C(0xc3dcff),day).lerp(new C(0xffcfad),.37*warm);
   fill.groundColor.setHex(0x675777).lerp(new C(0xb28b69),day);
   top.copy(skyNight).lerp(skyNoon,day).lerp(skyGold,warm*.40);
   mid.setHex(0x1a294a).lerp(new C(0x5488c5),day).lerp(new C(0xeaa079),warm*.78);
   horizon.setHex(0x242e45).lerp(new C(0xb4c7d9),day).lerp(new C(0xffad68),warm);
   sky.uniforms.top.value.copy(top);sky.uniforms.middle.value.copy(mid);sky.uniforms.bottom.value.copy(horizon);
   sky.uniforms.solar.value.copy(sun);sky.uniforms.day.value=day;
   scene.background.copy(mid);scene.fog.color.copy(horizon).lerp(mid,.3);
   const enabled=height>.095;
   let refreshed=false;
   for(let j=0;j<layers.length;j++){
     const a=layers[j],light=a.light,shadow=light.shadow;
     light.color.setHex(0x95b5ff).lerp(new C(0xfff1d8),day).lerp(new C(0xffad6a),warm);
     light.intensity=(.33+day*(2.08+1.07*height))*(1-.92*cover);
     shadow.intensity=.94*smooth(height,.095,.30);
     const travelled=a.last.distanceToSquared(anchor);
     const urgent=travelled>(a.radius*.135)**2||sun.distanceToSquared(a.lastSun)>.002||!a.active;
     // Budget one scenery shadow refresh per frame. Preserve immediate
     // refresh after teleporting, first light or leaving the map bounds.
     const defer=refreshed && a.active && shadow.map && travelled<(a.radius*.24)**2 && now<a.next+.08;
     if(!defer&&(!shadow.map||enabled&&(urgent||!busy&&(now>=a.next||(!j&&!hot&&travelled>(moving?(mobile?74:45):(mobile?23:10))**2))))){
       refreshed=true;
       snap(light,anchor,sun,2*a.radius/a.size);
       shadow.needsUpdate=renderer.shadowMap.needsUpdate=true;
       a.last.copy(anchor);a.lastSun.copy(sun);stats.updates[j]++;
       a.next=now+a.period*(hot?2.4:1);
     }else if(!enabled){
       light.target.position.copy(anchor);light.position.copy(anchor).addScaledVector(sun,3400);
     }
     a.active=enabled;
   }
   world.sunVector.copy(sun);world.sunAmount=shadowWeight(height);
 }
 world.sunVector=new V();
 if(world.east?.water?.uniforms?.sunAxis)world.east.water.uniforms.sunAxis.value=world.sunVector;
 return {stats,frame,flock:flockGrid(mobile)};
}
const shadowWeight=h=>smooth(h,.085,.32);

// World-space ambient occlusion between moving bodies. Evaluate the solid
// angle of the nearest wool volumes in the vertex stage after skinning.
// Each coat keeps its own uniforms while sharing the compiled shader.
export function coatShade(sheep,model,mobile){
 const count=mobile?2:4;
 const neighbours=Array.from({length:count},()=>new T.Vector4(0,0,0,0));
 const shade=sheep.userData.wool={neighbours,base:{value:0},dist:new Float32Array(count)};
 model.traverse(obj=>{
   if(!obj.isMesh)return;
   obj.receiveShadow=true;
   function wrap(src){
     if(!src.isMeshStandardMaterial)return src;
     const m=mobile?src:src.clone(),init=m.onBeforeCompile,id=m.customProgramCacheKey();
     m.customProgramCacheKey=()=>id+'-wool-'+count;
     m.onBeforeCompile=function(q,r){
       init.call(this,q,r);
       q.uniforms.neighbours={value:neighbours};q.uniforms.pasture=shade.base;
       q.vertexShader=`uniform vec4 neighbours[${count}];uniform float pasture;varying float woolAO;\n`+
        q.vertexShader.replace('#include <project_vertex>',`
         #include <project_vertex>
         vec3 woolPos=(modelMatrix*vec4(transformed,1.)).xyz;
         vec3 woolN=normalize(transformedNormal*mat3(viewMatrix));
         float cover=.32*(1.-smoothstep(0.,19.,woolPos.y-pasture));
         for(int j=0;j<${count};j++){
           vec3 delta=neighbours[j].xyz-woolPos;
           float radius=neighbours[j].w;
           float inv=inversesqrt(dot(delta,delta)+1.);
           cover+=clamp(dot(woolN,delta)*inv+.32,0.,1.)*min(.62,radius*radius*inv*inv);
         }
         woolAO=max(.26,1.-cover);`);
       q.fragmentShader='varying float woolAO;\n'+q.fragmentShader.replace('#include <aomap_fragment>',`
         #include <aomap_fragment>
         reflectedLight.indirectDiffuse*=woolAO;
         reflectedLight.indirectSpecular*=woolAO;
         reflectedLight.directDiffuse*=mix(.76,1.,woolAO);`);
     };
     m.needsUpdate=true;return m;
   }
   obj.material=Array.isArray(obj.material)?obj.material.map(wrap):wrap(obj.material);
 });
}
function flockGrid(mobile){
 const buckets=new Map(),recycle=[];let next=0;
 function cell(x,z){return x*65536+z}
 return function update(flock,hero,time,tier){
   if(time<next)return;
   next=time+(tier?.145:mobile?.09:.055);
   for(const bin of buckets.values()){bin.length=0;recycle.push(bin)}
   buckets.clear();
   for(const sheep of flock){
     if(!sheep.visible)continue;
     const {x,z}=sheep.position,k=cell(Math.floor(x/96),Math.floor(z/96));
     if(!buckets.has(k))buckets.set(k,recycle.pop()||[]);
     buckets.get(k).push(sheep);
   }
   for(const sheep of flock){
     const shade=sheep.userData.wool;if(!shade||!sheep.visible)continue;
     const p=sheep.position,{neighbours,dist}=shade,n=dist.length;
     shade.base.value=p.y;
     for(const v of neighbours)v.w=0;
     const gap=hero.distanceToSquared(p);
     if(gap>(tier?340:mobile?570:890)**2)continue;
     dist.fill(96*96);
     const bx=Math.floor(p.x/96),bz=Math.floor(p.z/96);
     for(let x=bx-1;x<=bx+1;x++)for(let z=bz-1;z<=bz+1;z++){
       const bin=buckets.get(cell(x,z));if(!bin)continue;
       for(const a of bin){
         if(a===sheep)continue;
         const q=a.position,d=p.distanceToSquared(q);
         if(d>=dist[n-1])continue;
         let j=n-1;
         while(j>0&&dist[j-1]>d){neighbours[j].copy(neighbours[j-1]);dist[j]=dist[j-1];j--}
         dist[j]=d;neighbours[j].set(q.x,q.y+19,q.z,18*(1-smooth(d,3600,9216)));
       }
     }
   }
 };
}

// A banked wood fire beside the existing brazier. Keep one grounded
// transform when camps move and one geometry for the logs and fire ring.
export function hearth(camp,merge){
 const pieces=[];
 function tint(g,hex){
   const a=g.toNonIndexed(),c=new T.Color(hex),n=a.attributes.position.count;
   const rgb=new Float32Array(n*3);
   for(let j=0;j<n;j++)c.toArray(rgb,j*3);
   a.setAttribute('color',new T.BufferAttribute(rgb,3));pieces.push(a);g.dispose();
 }
 for(let j=0;j<13;j++){
   const a=j*2*pi/13;
   tint(new T.SphereGeometry(1,7,4).scale(4.4+Math.sin(j),3.5+Math.cos(j),5.1)
     .rotateY(-a).translate(20*Math.cos(a),1,20*Math.sin(a)),j%2?0x958578:0x655447);
 }
 for(let j=0;j<7;j++)tint(new T.CylinderGeometry(2.1,3.1,29,8).rotateZ(1.04)
   .translate(4,6,0).rotateY(2*pi*j/7),j%2?0x472519:0x331b0e);
 const mesh=new T.Mesh(merge(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.96}));
 for(const g of pieces)g.dispose();
 mesh.receiveShadow=true;mesh.name='Shepherd hearth';camp.add(mesh);
 const flame=new T.Object3D();flame.position.y=19;mesh.add(flame);
 mesh.position.set(67,0,-95);
 return {mesh,flame};
}

// The pool lights change locations as David walks. Intersect each short
// fragment-to-light ray with two soft volumes on the shepherd. Only the
// point-light term is attenuated, leaving sky bounce and other lights intact.
const treated=new WeakSet();
function fireOccluder(mat,world){
 if(treated.has(mat))return;
 treated.add(mat);
 const old=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'-fire';
 mat.onBeforeCompile=function(shader,renderer){
   old.call(this,shader,renderer);
   shader.uniforms.shepherd={value:world.player.position};
   const sample='getPointLightInfo( pointLight, geometryPosition, directLight );';
   shader.fragmentShader=`
    uniform vec3 shepherd;
    float bodyShade(vec3 ray,float invLength,vec3 p,float radius){
      float t=clamp(dot(p,ray)*invLength,0.,1.);
      vec3 d=p-t*ray;
      return (1.-smoothstep(radius*.45,radius*(1.25+t),length(d)))*smoothstep(.015,.09,t);
    }
   `+shader.fragmentShader.replace(sample,sample+`
     if(directLight.visible){
       vec3 body=(viewMatrix*vec4(shepherd,1.)).xyz-geometryPosition;
       if(dot(body,body)<160000.){
         vec3 ray=pointLight.position-geometryPosition;
         float invLength=1./max(1.,dot(ray,ray));
         float dim=max(bodyShade(ray,invLength,body,11.5),bodyShade(ray,invLength,body+viewMatrix[1].xyz*19.,10.));
         directLight.color*=1.-.79*dim;
       }
     }`);
 };
}
