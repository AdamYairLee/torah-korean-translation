import * as T from './three.module.js';

// Do not trade a district change for a synchronous drawing-buffer allocation.
export function chooseResolution(state,now,target,mobile,locked){
 const prev=state.currentPixelRatio;
 if(Math.abs(prev-target)<.015){state.pendingDPR=null;return prev}
 if(state.pendingDPR!==target){
   state.pendingDPR=target;state.sinceDPR=now;
 }
 const recovering=target>prev;
 const delay=recovering?8100:mobile?900:1800;
 if(locked||now-state.sinceDPR<delay||now-(state.lastDPR??-Infinity)<(recovering?14000:5000))return prev;
 state.pendingDPR=null;state.lastDPR=now;
 return target;
}

// Index-only Meshopt LODs use the exact same skinned vertices, weights,
// normals, UVs and texture pages as the shipped ram. No new rig on swaps.
export function unpackLevels(buffer,decoder){
 const view=new DataView(buffer),levels=[];
 for(let pos=0;pos<buffer.byteLength;){
   const count=view.getUint32(pos,true),size=view.getUint32(pos+4,true);pos+=8;
   if(!count||count%3||count>90000||!size||pos+size>buffer.byteLength||levels.length>=2)throw Error('Sheep LOD header');
   const ids=new Uint32Array(count);
   decoder.decodeIndexBuffer(new Uint8Array(ids.buffer),count,4,new Uint8Array(buffer,pos,size));
   let max=0;for(const k of ids)max=Math.max(k,max);
   if(max>=65535)throw Error('Sheep LOD range');
   levels.push({index:new T.Uint16BufferAttribute(ids,1),max});pos+=size;
 }
 return levels;
}
export async function loadLevels(decoder,path){
 const controller=new AbortController(),limit=setTimeout(()=>controller.abort(),4500);
 try{
   const r=await fetch(path,{signal:controller.signal});
   if(r.ok){await decoder.ready;return unpackLevels(await r.arrayBuffer(),decoder)}
 }catch{ /* Full mesh is available with old offline caches. */ }
 finally{clearTimeout(limit)}
 return [];
}

const textures=new Map();
export function fibers(mobile){
 const n=mobile?128:256;
 if(textures.has(n))return textures.get(n);
 const bytes=new Uint8Array(n*n*4),field=new Float32Array(n*n),tau=2*Math.PI;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const a=tau*x/n,b=tau*y/n;
   const u=a+.036*Math.sin(4*b+a)+.02*Math.sin(9*b-2*a);
   const v=b+.038*Math.cos(5*a+2*b)+.019*Math.sin(7*a-6*b);
   const i=y*n+x;
   field[i]=.45*Math.sin(13*u+2*Math.cos(7*v))+.27*Math.cos(19*v-10*u)+.19*Math.cos(27*u+14*v)+.09*Math.sin(33*v+25*u);
   bytes[4*i+3]=128+56*Math.sin(30*a+.9*Math.cos(28*b))+47*Math.cos(28*b+.8*Math.sin(30*a));
 }
 const at=(x,y)=>field[(y+n)%n*n+(x+n)%n];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=4*(y*n+x),gain=n*.34;
   bytes[k]=128+gain*(at(x-1,y)-at(x+1,y));
   bytes[k+1]=128+gain*(at(x,y-1)-at(x,y+1));
   bytes[k+2]=128+112*at(x,y);
 }
 const tex=new T.DataTexture(bytes,n,n);
 tex.name='Fleece normals and linen weave';tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.needsUpdate=true;textures.set(n,tex);return tex;
}
const sets=new WeakMap();
function levelsFor(g,extra,yaw){
 if(sets.has(g))return sets.get(g);
 const p=g.attributes.position,h=new Float32Array(3*p.count),v=new T.Vector3();
 g.computeBoundingBox();
 const b=g.boundingBox,center=b.getCenter(new T.Vector3()),k=1/(b.max.y-b.min.y);
 center.y=b.min.y;
 const rot=new T.Matrix4().makeRotationY(yaw);
 for(let j=0;j<p.count;j++)v.fromBufferAttribute(p,j).sub(center).multiplyScalar(k).applyMatrix4(rot).toArray(h,j*3);
 g.setAttribute('animalRest',new T.BufferAttribute(h,3));
 const list=[g];
 for(const level of extra||[]){
   if(level.max>=p.count)break;
   const lod=new T.BufferGeometry();lod.setIndex(level.index);
   for(const [key,a] of Object.entries(g.attributes))lod.setAttribute(key,a);
   lod.boundingBox=b;lod.boundingSphere=g.boundingSphere;list.push(lod);
 }
 sets.set(g,list);return list;
}
export function fitFleece(owner,model,extra,mobile){
 let mesh;model.traverse(m=>{if(m.isSkinnedMesh)mesh=m});
 if(!mesh||!mesh.material?.isMeshStandardMaterial)return;
 const g=mesh.geometry,levels=levelsFor(g,extra,model.rotation.y);
 const span=g.boundingBox.max.y-g.boundingBox.min.y;
 const age=T.MathUtils.smoothstep(owner.userData.modelScale??.77,.69,.81);
 const seed=(owner.id*.618034)%1,body=new T.Vector4(age,seed,1,span);
 const twitch=new T.Vector3(),m=mesh.material,previous=m.onBeforeCompile,cache=m.customProgramCacheKey();
 if(!mobile&&levels.length===3)owner.userData.flockRig={mesh,body,twitch,far:levels[2]};
 const transform=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(-model.rotation.y));
 m.customProgramCacheKey=()=>cache+'-fleece332';
 m.onBeforeCompile=function(s,r){
   previous.call(this,s,r);
   Object.assign(s.uniforms,{coat:{value:body},flick:{value:twitch},basis:{value:transform},tufts:{value:fibers(mobile)}});
   s.vertexShader='attribute vec3 animalRest;uniform vec4 coat;uniform vec3 flick;uniform mat3 basis;varying vec3 ram;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     ram=animalRest;
     float young=1.-coat.x;
     float head=smoothstep(.28,.48,ram.x)*smoothstep(.46,.65,ram.y);
     float leg=smoothstep(.0,.26,ram.y)*(1.-smoothstep(.26,.68,ram.y));
     float ear=smoothstep(.37,.45,ram.x)*smoothstep(.16,.26,abs(ram.z))*(1.-smoothstep(.80,.88,ram.y));
     float tail=(1.-smoothstep(-.62,-.52,ram.x))*smoothstep(.51,.61,ram.y);
     float horn=smoothstep(.78,.94,ram.y)*smoothstep(.085,.16,abs(ram.z))*smoothstep(.17,.29,ram.x);
     float side=ram.z<0.?flick.x:flick.y;
     vec3 shape=vec3(-.068*(ram.x-.19)*young*(1.-head)-.15*young*max(0.,ram.x-.49)*head,
        .033*young*leg-.087*young*horn,ram.z*(.085*young*head-.09*young*(1.-head)+.045*(coat.y-.5)));
     shape+=vec3(-.014*ear*side,.042*ear*side+.022*tail*abs(flick.z),.055*tail*flick.z);
     float curl=sin(ram.x*38.+coat.y*25.)*cos(ram.y*33.+ram.z*24.);
     transformed+=coat.w*(basis*shape+normal*(.004*curl*coat.z*(1.-head)*smoothstep(.31,.4,ram.y)));
   `);
   s.fragmentShader='uniform vec4 coat;uniform sampler2D tufts;varying vec3 ram;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     float muzzle=smoothstep(.29,.445,ram.x)*smoothstep(.42,.6,ram.y);
     float wool=(1.-muzzle)*smoothstep(.25,.39,ram.y)*smoothstep(.09,.46,diffuseColor.g);
     vec3 furTone=mix(vec3(.79,.67,.53),vec3(1.05,1.035,1.01),coat.y);
     furTone=mix(vec3(1.04,1.02,.94),furTone,.5+.5*coat.x);
     float loft=mix(1.18,.93,coat.x)+.12*coat.y;
     vec3 curlDetail=vec3(.5);
     if(coat.z>.001)curlDetail=texture2D(tufts,vec2(ram.x+.49*ram.z,ram.y-.64*ram.z)*loft*2.5+coat.y).rgb;
     diffuseColor.rgb*=mix(vec3(1.),furTone*(1.+.34*(curlDetail.b-.5)*coat.z)*(.7+.30*smoothstep(.28,.63,ram.y)),wool);
     diffuseColor.rgb*=1.-muzzle*(.08+.19*(1.-smoothstep(.57,.78,ram.y)));
   `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     #ifdef USE_NORMALMAP_TANGENTSPACE
     vec3 nap=tbn*vec3(curlDetail.rg-.5,0.);
     normal=normalize(normal+(nap-normal*dot(nap,normal))*(wool*coat.z*.55));
     #endif
   `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor=mix(roughnessFactor,.89+.09*curlDetail.b,wool);
   `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*wool*.068*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
   `);

 };
 let lod=0;
 return (d2,tier,rig,mounted)=>{
   // Projected detail budget respects lamb size. Keep the full rig in
   // close-ups and while riding, and retain hysteresis at both transitions.
   const scale=.81+.19*age;
   const close=(mobile?(tier?87:113):(tier?84:104))*scale,mid=mobile?close:(tier?251:319)*scale;
   if(mounted)lod=0;
   else if(lod===0&&d2>(close+16)**2)lod=1;
   else if(lod>0&&d2<close**2)lod=0;
   if(!mobile&&lod>0){
     if(d2>(mid+38)**2)lod=2;
     else if(d2<mid**2)lod=1;
   }
   mesh.geometry=levels[Math.min(lod,levels.length-1)];
   body.z=1-T.MathUtils.smoothstep(Math.sqrt(d2),close*.68,close*1.52);
   if(!rig)return;
   const f=rig.idlePhase+seed*27;
   twitch.set(Math.sin(f*12)*Math.max(0,Math.cos(f*1.9))**6,Math.cos(f*10)*Math.max(0,Math.cos(f*2.3+2))**6,
     Math.sin(f*3+rig.phase*.6)*(.6+.35*(rig.weight||0)));
 };
}

// Bake broad fur occlusion once on the shared rig. Keep the authored
// normal and roughness maps and reuse standard vertex-colour shaders.
export function animalCoat(model,species){
 const strength=species==='lion'?.24:species==='wolf'?.19:.16;
 model.traverse(o=>{
   const g=o.geometry,m=o.material;
   if(!o.isSkinnedMesh||!m?.isMeshStandardMaterial||g.attributes.color)return;
   const {position:p,normal:n}=g.attributes;
   if(!n)return;
   g.computeBoundingBox();
   const {min,max}=g.boundingBox,scale=1/Math.max(.001,max.y-min.y);
   const bytes=new Uint8Array(3*p.count);
   for(let j=0;j<p.count;j++){
     const y=(p.getY(j)-min.y)*scale;
     const underside=Math.max(0,-n.getY(j));
     const shade=1-strength*(.44*(1-T.MathUtils.smoothstep(y,.07,.64))+.56*underside);
     bytes[3*j]=255*shade;bytes[3*j+1]=255*shade**1.12;bytes[3*j+2]=255*shade**1.26;
   }
   g.setAttribute('color',new T.Uint8BufferAttribute(bytes,3,true));
   m.vertexColors=true;m.normalScale.multiplyScalar(species==='lion'?1.07:1.13);
   m.needsUpdate=true;
 });
 return model;
}

// The scene and merged terrain batches never change local transforms.
// Avoid re-multiplying stationary branches just because the scene root
// recomposed its identity matrix. Keep animated descendants independent.
export function settleScenery(scene,world,batches){
 for(const root of [scene,world.jerusalem,world.terrain,world.oliveGrove,
     world.datePalmGrove,...(world.landTiles||[]),...batches,...(world.tufts||[]),
     ...(world.grainFields||[])]){
   if(!root?.isObject3D||!root.matrixAutoUpdate)continue;
   root.updateMatrix();root.matrixAutoUpdate=false;
 }
 // Only freeze rigid assets. Wind, LOD, visibility and instance buffer
 // updates remain live. Never freeze the hero, armatures, FX or camp props.
 for(const root of [world.oliveGrove,world.datePalmGrove,world.distantMountains,world.wellGroup,
   world.gateMasonry,world.courtDecor,world.councilDecor,...(world.north?.cities||[])]){
   root?.traverse(o=>{
     if(o.matrixAutoUpdate&&!o.isBone&&!o.isSkinnedMesh){
       o.updateMatrix();o.matrixAutoUpdate=false;
     }
   });
 }
 // Distant northern towns and hidden scenery still have thousands of children.
 // Always update when made visible, or when explicitly forced for bounds.
 for(const group of scene.children){
   if(!group.isGroup||group.children.length===0||group.visible||group===world.player||
      group.userData.animalRig||group.updateMatrixWorld!==T.Object3D.prototype.updateMatrixWorld)continue;
   group.updateMatrixWorld=function(force){
     if(this.visible||force)T.Object3D.prototype.updateMatrixWorld.call(this,true);
   };
 }
}
