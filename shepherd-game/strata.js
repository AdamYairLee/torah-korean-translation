// Terrain finishing for WebGL2. All four slices share one texture unit.
// RG = surface slopes, B = linear reflectance detail, A = micro-roughness.
import * as T from './three.module.js';
import {seed,stoneNoise} from './limestone.js?v=3.4.0';
// Optional driver fallback. No settings, device identifiers or save data
// are stored. The normal path is restored on URLs without this parameter.
const compat=new URLSearchParams(globalThis.location?.search).get('terrain')==='compat';
const {sin,cos,abs,min,max,floor,hypot}=Math;
const {smoothstep:s,clamp}=T.MathUtils;
const atlases=new Map();
export function strataAtlas(mobile){
 const n=mobile?128:256;
 if(atlases.has(n))return atlases.get(n);
 const mask=n-1,len=n*n,texels=new Uint8Array(16*len);
 const at=(x,y)=>(x&mask)+n*(y&mask);
 const byte=x=>clamp(Math.round(255*x),0,255);
 const h=new Float32Array(len),tone=h.slice(),rough=h.slice();
 for(let l=0;l<4;l++){
   const rand=seed(7330+l*571);
   for(let k=0;k<len;k++){
     const grain=rand()-.5;
     h[k]=grain*(l===0?.114:.078);
     tone[k]=.52+grain*.19;
     rough[k]=[.93,.76,.84,.96][l]+grain*.075;
   }
   // Toroidal multiscale sediment and pores, including the wrap edges.
   for(let pitch=n/4;pitch>=2;pitch/=2){
     const side=n/pitch,grid=Float32Array.from({length:side*side},()=>rand()-.5);
     const get=(x,y)=>grid[(x%side)+side*(y%side)];
     for(let j=0;j<n;j++)for(let i=0;i<n;i++){
       const x=floor(i/pitch),y=floor(j/pitch),a=s(i/pitch-x,0,1),b=s(j/pitch-y,0,1);
       const q=(1-b)*((1-a)*get(x,y)+a*get(x+1,y))+b*((1-a)*get(x,y+1)+a*get(x+1,y+1));
       const k=at(i,j);
       h[k]+=q*(l===1?.43:.15);tone[k]+=.134*q;rough[k]+=.045*q;
     }
   }
   if(l===1){
     // Fractured plates with pitted edges. Slightly warp the fracture network.
     const pts=Array.from({length:35},()=>[rand(),rand(),rand()]);
     for(let j=0;j<n;j++)for(let i=0;i<n;i++){
       const k=at(i,j),x=i/n+h[k]*.032,y=j/n+h[k]*.023;
       let a=5,b=5,shade=0;
       for(let z=0;z<pts.length;z++){
         const p=pts[z],dx=abs(x-p[0]),dy=abs(y-p[1]);
         const d=min(dx,1-dx)**2+1.54*min(dy,1-dy)**2;
         if(d<a){b=a;a=d;shade=p[2]}else if(d<b)b=d;
       }
       const joint=(1-s(Math.sqrt(b)-Math.sqrt(a),.0008,.014))*(.51+.49*shade);
       h[k]+=.31*shade-.46*joint;tone[k]+=.17*shade-.30*joint;rough[k]+=.16*joint;
     }
   }else{
     // Flat, angular flakes, small quartz grains and sparse broken straw.
     const count=[1050,0,580,1000][l];
     for(let q=0;q<count;q++){
       const angle=rand()*6.283,dx=cos(angle),dy=sin(angle);
       const a=rand()*n,b=rand()*n,r=(l===0?.002+rand()**3*.012:l===2?.005+rand()**3*.041:.006+rand()*.029)*n;
       const w=l===3?.66:max(.72,r*(.4+.53*rand())),c=rand()-.35;
       for(let j=-Math.ceil(r+1);j<=r+1;j++)for(let i=-Math.ceil(r+1);i<=r+1;i++){
         const x=abs(i*dx+j*dy)/r,y=abs(i*dy-j*dx)/w;
         const d=max(x,y,(x+y)*.71);if(d>1.14)continue;
         const k=at(floor(a+i),floor(b+j)),cap=1-s(d,.56,1.12);
         h[k]+=(l===3?.13:l===2?.39:.19)*cap;
         tone[k]+=(.11+c*.35)*cap-.15*(1-cap);rough[k]-=.119*cap;
       }
     }
   }
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const k=at(x,y),idx=4*(k+l*len),strength=mobile?.53:.81;
     texels[idx]=byte(.5+strength*(h[at(x-1,y)]-h[at(x+1,y)]));
     texels[idx+1]=byte(.5+strength*(h[at(x,y-1)]-h[at(x,y+1)]));
     texels[idx+2]=byte(tone[k]);texels[idx+3]=byte(rough[k]);
   }
 }
 const tex=new T.DataArrayTexture(texels,n,n,4);
 tex.name='Loess / limestone / talus / dry pasture';tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;atlases.set(n,tex);
 return tex;
}

// Use the actual height field beyond each tile's border. A convex crest sees
// the whole sky. Each enclosing slope reduces only the indirect light.
export function exposure(y,n,e,w,b,r){
 const occlusion=(max(0,n-y)+max(0,e-y)+max(0,w-y)+max(0,b-y))/r;
 return 1-.53*s(occlusion,.18,3.85);
}
export function terrainField(g,getY,humid){
 // Fit a second shading plane, independent of index order, LOD and
 // diagonals. The height and collision grid remain untouched.
 const p=g.attributes.position,data=new Uint8Array(4*p.count);
 const plane=new Int8Array(3*p.count);
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j),r=109;
   const w=getY(x-r,z),e=getY(x+r,z),n=getY(x,z-r),b=getY(x,z+r);
   const d=78, nw=getY(x-d,z-d),ne=getY(x+d,z-d),sw=getY(x-d,z+d),se=getY(x+d,z+d);
   const dx=(w-e)*.5/r+(nw-ne+sw-se)*.25/d;
   const dz=(n-b)*.5/r+(nw-sw+ne-se)*.25/d;
   const inv=127/Math.sqrt(dx*dx+dz*dz+4);
   plane[3*j]=Math.round(inv*dx);plane[3*j+1]=Math.round(inv*2);plane[3*j+2]=Math.round(inv*dz);
   const ao=.5*(exposure(y,w,e,n,b,r)+exposure(y,nw,ne,sw,se,d*1.41421));
   const broad=stoneNoise(x*.0028,z*.0036,177);
   const variation=stoneNoise(x*.0081+.4*broad,z*.007,123);
   data[4*j]=255*ao;
   data[4*j+1]=255*clamp(humid(x,y,z)+.1*broad+.26*(1-ao),0,1);
   data[4*j+2]=128+119*broad;
   data[4*j+3]=128+119*variation;
 }
 g.setAttribute('slopePlane',new T.Int8BufferAttribute(plane,3,true));
 g.setAttribute('soil',new T.Uint8BufferAttribute(data,4,true));
}
const vary='varying highp vec3 strataPos, strataN; varying vec4 soilInfo;\n';
// Keep the sample coordinates identical between the driver paths.
const detail=(st,dx,dy)=>compat?`textureLod(alluvium,${st},groundMip)`:
                                 `textureGrad(alluvium,${st},${dx},${dy})`;
const fragment=`
uniform highp sampler2DArray alluvium;
void mineralMix(inout vec3 color, out vec3 perturbation, out float rough, out float shade, float weight){
 vec3 p=strataPos;
 vec3 n=normalize(strataN);
 float slope=1.-max(0.,n.y);
 float dist=length(vViewPosition);
 float closeRange=1.-smoothstep(350.,DETAIL_LIMIT,dist);
 vec3 axes=n*n; axes*=axes;axes/=max(.001,dot(axes,vec3(1.)));
 vec2 plan=p.xz;
 vec2 climate=soilInfo.zw;
 vec2 fines=texture2D(map,mat2(.0029,.0012,-.0012,.0029)*plan+.071*climate).rg;
 float patchiness=climate.x*.61+fines.r*.90+climate.y*.21-.15;
 float altitude=smoothstep(-1740.,440.,p.y);
 float wet=clamp(soilInfo.y+(.5-climate.x)*.17,0.,1.);
 // Only exposed, nearby rock carries readable bedding. Band-limit the
 // broad ledge, thin fissure and fine grain separately in screen space.
 float bluff=smoothstep(.039,.32,slope+.083*(patchiness-.5));
 float plane=p.y+.034*p.x-.017*p.z+24.*(climate.x-.5)+11.*(fines.r-.35)+12.*climate.y;
 float pixelSpan=${compat?'dist*.003':'fwidth(plane)'};
 float exposureMask=smoothstep(.108,.34,slope)*smoothstep(.12,.74,.49*climate.y+.51*patchiness);
 float bedding=exposureMask*(1.-smoothstep(110.,BED_LIMIT,dist));
 float broad=bedding*(1.-smoothstep(3.,11.,pixelSpan));
 float fine=bedding*(1.-smoothstep(.7,3.4,pixelSpan));
 float seamPhase=bedding>0.?sin(plane*.074)+.32*sin(plane*.174+climate.y):0.;
 float lamina=seamPhase*broad;
 float inset=(1.-smoothstep(.015,.36,abs(seamPhase+.39)))*fine;
 float wall=clamp(bluff+.12*lamina*bluff*(1.-bluff),0.,1.);
 float talus=smoothstep(.34,.86,climate.y+.72*slope+.51*(1.-soilInfo.x)+.31*(fines.g-.33));
 float grass=smoothstep(.34,.91,wet+.14*altitude+.32*(patchiness-.45))*(1.-bluff);
 vec4 w=vec4((1.-wall)*(1.-talus)*(1.-grass),wall,(1.-wall)*talus*(1.-grass),grass*(1.-wall));
 w/=max(.001,dot(w,vec4(1.)));
 // Only the planar ground layers use XZ; on cliffs their weights vanish.
 vec2 uv=plan*.0091+.104*climate;
 vec3 v=p/vec3(174.,134.,174.)+vec3(.1*climate.x,.05*climate.y,.11*climate.y);
 mat2 rot=mat2(.83,.43,-.43,.83);
 // Derivatives in view-relative space keep the same footprint at the
 // river (~18,000 units east) and the central origin, including grazing rays.
 #ifdef SHEPHERD_COMPAT
 float footprint=dist*.000014/max(.27,abs(dot(mat3(viewMatrix)*n,normalize(vViewPosition))));
 float groundMip=max(0.,log2(max(1.,footprint*float(textureSize(alluvium,0).x))));
 #else
 vec3 dx=(dFdx(-vViewPosition)*mat3(viewMatrix));
 vec3 dy=(dFdy(-vViewPosition)*mat3(viewMatrix));
 vec2 ux=dx.xz*.0091+.104*dFdx(climate),uy=dy.xz*.0091+.104*dFdy(climate);
 vec3 vx=dx/vec3(174.,134.,174.),vy=dy/vec3(174.,134.,174.);
 float footprint=max(length(ux),length(uy));
 #endif
 float resolve=1.-smoothstep(.008,.055,footprint);
 // Fade to the mean of each layer before skipping the detailed samples.
 // Compute derivatives before the branches, including on tile-based GPUs.
 vec4 sand=vec4(.5,.5,.52,.93),stones=vec4(.5,.5,.54,.81),straw=vec4(.5,.5,.54,.92);
 vec4 top=vec4(.5,.5,.57,.78),yz=top,xy=top;
 if(weight>.001 && closeRange>0.){
   if(w.x>.005)sand=mix(sand,${detail('vec3(uv,0.)','ux','uy')},closeRange);
   if(w.z>.005)stones=mix(stones,${detail('vec3(rot*uv,2.)','rot*ux','rot*uy')},closeRange);
   if(w.w>.005)straw=mix(straw,${detail('vec3(uv*.92+vec2(.39,.17),3.)','ux*.92','uy*.92')},closeRange);
   if(w.y>.005){
     if(axes.y>.005)top=mix(top,${detail('vec3(v.xz,1.)','vx.xz','vy.xz')},closeRange);
     if(axes.x>.005)yz=mix(yz,${detail('vec3(v.zy,1.)','vx.zy','vy.zy')},closeRange);
     if(axes.z>.005)xy=mix(xy,${detail('vec3(v.xy,1.)','vx.xy','vy.xy')},closeRange);
   }
 }
 vec4 bed=yz*axes.x+top*axes.y+xy*axes.z;
 vec4 levels=vec4(sand.b,bed.b,stones.b,straw.b);
 vec3 loam=vec3(.95,.84,.74),chalk=vec3(1.14,1.13,1.11);
 vec3 scree=vec3(.91,.865,.79),hay=vec3(.79,.92,.62);
 float thread=fine>0.?fine*sin(plane*.38+1.2*climate.x+.45*sin(plane*.136)):0.;
 float layer=.951+.071*lamina-(.105+.135*climate.y)*inset+.092*climate.y+.043*thread;
 vec3 albedo=loam*w.x*sand.b+chalk*w.y*bed.b*layer+scree*w.z*stones.b+hay*w.w*straw.b;
 float drift=clamp(.73+fines.r*.68+.18*(climate.x-.5),.6,1.22);
 // XZ colour modulation should not streak down the sides of a far bluff.
 drift=mix(drift,.974,wall*(1.-smoothstep(.08,.98,closeRange))*.84);
 vec3 tint=mix(vColor.rgb,vec3(.62,.475,.32),.22);
 tint=mix(tint,vec3(.644,.504,.354),wall*.53);
 vec3 dry=albedo*tint*drift*(1.-wet*.18);
 color=mix(color,dry,weight);
 vec2 horizontal=(sand.rg-.5)*w.x+(stones.rg-.5)*w.z+(straw.rg-.5)*w.w;
 vec3 crossBed=vec3(0.,yz.g-.5,yz.r-.5)*axes.x+vec3(xy.rg-.5,0.)*axes.z+vec3(top.r-.5,0.,top.g-.5)*axes.y;
 vec3 bump=vec3(horizontal.x,0.,horizontal.y)+w.y*(crossBed+vec3(0.,.074*broad*cos(plane*.074),0.));
 perturbation=(bump-n*dot(n,bump))*weight*resolve*(.45+1.04*closeRange);
 rough=clamp(dot(vec4(sand.a,bed.a,stones.a,straw.a),w)-wet*.18,.48,.99);
 shade=mix(1.,mix(1.,soilInfo.x,.56+.44*closeRange)*(1.-.13*inset*wall)*(.89+.17*dot(w,levels)),weight);
}
`;
// Same player-local contact set for the three regions and their seam.
export const rootShade=Array.from({length:8},()=>new T.Vector4(0,0,1,0));
export function finishTerrain(mat,mobile,region){
 const prev=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 const atlas=strataAtlas(mobile);
 mat.customProgramCacheKey=()=>key+'-strata-'+region+mobile+compat;
 mat.onBeforeCompile=function(q,renderer){
   prev.call(this,q,renderer);
   q.uniforms.alluvium={value:atlas};
   q.uniforms.rootShade={value:rootShade};
   if(region!=='central'){
     // XZ terrain uses explicit world-space slopes. A tangent frame
     // derived from tiny UV differences is unstable at long view ranges.
     // Both BC5 and ASTC store the two horizontal slopes in R and G.
     const sign=region==='north'?'1.':'-1.';
     q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_maps>',`
       vec2 uxN=dFdx(vNormalMapUv),uyN=dFdy(vNormalMapUv);
       if(dot(vViewPosition,vViewPosition)<396900.){
       vec2 microGrad=textureGrad(normalMap,vNormalMapUv,uxN,uyN).rg*2.-1.;
       vec3 grainNormal=vec3(microGrad.x,0.,${sign}*microGrad.y);
       vec3 geoN=normalize(strataN);
       float clarity=1.-smoothstep(115.,630.,length(vViewPosition));
       grainNormal-=geoN*dot(geoN,grainNormal);
       normal=normalize(normal+mat3(viewMatrix)*grainNormal*normalScale.x*.68*clarity);
       }`);
   }
   q.vertexShader=vary+'attribute vec4 soil; attribute vec3 slopePlane;\n'+q.vertexShader
    .replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      float span=length(cameraPosition-position);
      float soften=mix(.18,.96,smoothstep(110.,690.,span));
      objectNormal=normalize(mix(objectNormal,slopePlane,soften));
      strataN=objectNormal;`)
    .replace('#include <begin_vertex>','#include <begin_vertex>\nstrataPos=position;soilInfo=soil;');
   // The north's original base map has no alpha. Above the salt
   // basin the mineral layers replace its RGB with unit weight.
   if(region==='north')q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`
     vec2 baseDx=dFdx(vMapUv),baseDy=dFdy(vMapUv);
     if(strataPos.y< -1814.)diffuseColor*=textureGrad(map,vMapUv,baseDx,baseDy);`);
   const weight=region==='central'?'(1.-paved)*(1.-mud)*(1.-stream)':region==='east'?
     '1.-smoothstep(4200.,5400.,strataPos.x)*(1.-smoothstep(-1858.,-1810.,strataPos.y))':
     'smoothstep(-1870.,-1814.,strataPos.y)';
   q.fragmentShader=(compat?'#define SHEPHERD_COMPAT\n':'')+'uniform vec4 rootShade[8];\n#define SHEPHERD_GROUND\n'+vary+q.fragmentShader.replace('void main() {',fragment.replace('BED_LIMIT',mobile?'382.':'524.').replace('DETAIL_LIMIT',mobile?'740.':'1330.')+'\nvoid main() {')
    .replace('#include <color_fragment>',`#include <color_fragment>
     vec3 mineralSlope; float mineralRough, mineralAO;
     float mineralWeight=${weight};
     ${region==='central'?`if(street.z-2.*fwidth(street.z)>.94){
       mineralSlope=vec3(0.);mineralRough=1.;mineralAO=1.;
     }else`:''}
     mineralMix(diffuseColor.rgb,mineralSlope,mineralRough,mineralAO,mineralWeight);
     if(rootShade[0].z>0. && rootShade[0].z<1. && dot(vViewPosition,vViewPosition)<250000.){
       float dark=0.;
       for(int j=0;j<${mobile?4:8};j++){
         vec2 offset=strataPos.xz-rootShade[j].xy;
         float taper=max(0.,1.-dot(offset,offset)*rootShade[j].z);
         dark=max(dark,rootShade[j].w*taper*taper);
       }
       mineralAO*=1.-dark;
       diffuseColor.rgb*=1.-.6*dark;
     }`)
    .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,mineralRough,mineralWeight);`)
    .replace('#include <clearcoat_normal_fragment_begin>',`// The planar base normal stretches vertically up cliff faces.
      // Cross-fade to their triplanar surface and prefiltered distant plane.
      float planarGain=1.-mineralWeight*(1.-(.18+.82*smoothstep(.59,.98,normalize(strataN).y))*(1.-smoothstep(260.,1230.,length(vViewPosition))));
      normal=normalize(mix(nonPerturbedNormal,normal,planarGain)+mat3(viewMatrix)*mineralSlope);
      #include <clearcoat_normal_fragment_begin>`)
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      reflectedLight.indirectDiffuse*=mineralAO;
      reflectedLight.indirectSpecular*=mineralAO;`);
 };
}

// Fixed-capacity batches of embedded fragments. Deterministic world cells
// keep the scatter in place across direction changes and streaming borders.
export function screeField(scene,mobile,ground,eligible,outcrops,grain){
 const batch=[],pose=new T.Object3D(),up=new T.Vector3(0,1,0),slope=new T.Vector3();
 const shade=new T.Color(),material=new T.MeshStandardMaterial({vertexColors:true,roughness:.87});
 // Reuse the resident two-channel terrain normal, including BC5/ASTC.
 // A diagonal projection in object space rotates with each stone.
 if(grain&&!compat)material.onBeforeCompile=q=>{
   q.uniforms.screeGrain={value:grain};q.uniforms.chips={value:strataAtlas(mobile)};
   const v="varying vec3 pebble;\n";
   q.vertexShader=v+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    pebble=position;`);
   q.fragmentShader=v+'uniform sampler2D screeGrain; uniform highp sampler2DArray chips;\n'+q.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec2 st=(pebble.xz+pebble.y*vec2(.52,-.71))*.049;
     vec2 dd=texture2D(screeGrain,st).rg*2.-1.;
     vec4 face=texture(chips,vec3(st*.84,1.));
     vec4 sand=texture(chips,vec3(st*2.61,0.));
     dd+=face.rg+sand.rg-1.;
     float local=1.-smoothstep(70.,315.,length(vViewPosition));
     float band=sin(pebble.y*2.1+pebble.x*.39+2.6*dd.x+face.b*5.);
     float cavity=smoothstep(.67,1.,band)*.14;
     diffuseColor.rgb*=mix(1.,clamp(1.6*face.b+sand.b-.42,.29,1.29),local);
     diffuseColor.rgb*=(.69+.31*smoothstep(-1.,2.,pebble.y))*(1.+local*(.42*dd.y-cavity));
     roughnessFactor=clamp(.84+local*(dd.x*.18+cavity),.59,1.);
     vec3 relief=mat3(viewMatrix)*vec3(dd.x,0.,dd.y);
     normal=normalize(normal+local*(relief-normal*dot(normal,relief))*.91);`);
 };
 for(let j=0;j<3;j++){
   const random=seed(7091+j*83),blocks=outcrops(random);
   blocks.rock(0,-1,0,9,5.7,6.4,.47,mobile?6:8,mobile?3:4,.52+.09*j,-100);
   blocks.rock(7,-.7,3,4.2,3,3,.54,6,3,.66,-100);
   for(let k=0;k<(mobile?1:2);k++){
     const a=random()*6.283,d=7+random()*7;
     blocks.rock(d*cos(a),-.5,d*sin(a),2.6,1.92,2.3,.4+.21*random(),5,3,.73,-100);
   }
   const mesh=new T.InstancedMesh(blocks.geometry(),material,mobile?68:164);
   mesh.castShadow=!mobile;mesh.receiveShadow=true;mesh.count=0;mesh.visible=false;
   mesh.name='Limestone fall '+j;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   mesh.setColorAt(0,shade);batch.push(mesh);scene.add(mesh);
 }
 (scene.userData.prewarm??=[]).push(batch[0]);
 const size=177,range=mobile?406:641;
 // Cell-local sampling is deterministic. Keep only the overlapping cells
 // from the last update. Sub-cell fading, capacity and order remain live.
 const cells=new Map(),span=65536;
 let oldX=Infinity,oldZ=Infinity,epoch=0;
 function patch(i,j){
   const random=seed((Math.imul(i,94536833)^Math.imul(j,19349663))>>>0);
   const cx=(i+random())*size,cz=(j+random())*size;
   const stones=[];
   if(eligible(cx,cz)){
     const grade=hypot(ground(cx+30,cz)-ground(cx-30,cz),ground(cx,cz+30)-ground(cx,cz-30))/60;
     const slopeWeight=s(grade,.08,.68);
     const count=1+floor((1.62+4.7*slopeWeight)*random());
     for(let k=0;k<count;k++){
       const a=random()*6.28,d=13+random()*69,u=cx+d*cos(a),v=cz+.67*d*sin(a);
       const mesh=batch[floor(random()*3)],magnitude=.16+random()**2*(.74+.62*slopeWeight);
       const rot=random()*6.28,hue=.63+random()*.61;
       stones.push({u,v,mesh,magnitude,rot,hue,rotation:undefined,y:0});
     }
   }
   return {stones,epoch}
 }
 function update(x,z){
   if((x-oldX)**2+(z-oldZ)**2<68**2)return;
   oldX=x;oldZ=z;epoch++;
   for(const m of batch)m.count=0;
   for(let j=floor((z-range)/size);j<=floor((z+range)/size);j++){
     for(let i=floor((x-range)/size);i<=floor((x+range)/size);i++){
       const key=i+j*span;
       let cell=cells.get(key);
       if(!cell){cell=patch(i,j);cells.set(key,cell)}
       cell.epoch=epoch;
       for(const q of cell.stones){
         const {u,v,mesh,magnitude,hue}=q;
         const distance=hypot(u-x,v-z);
         if(distance>=range||mesh.count>=mesh.instanceMatrix.count||q.rotation===null)continue;
         if(!q.rotation){
           q.rotation=null;
           if(!eligible(u,v))continue;
           slope.set(ground(u-6,v)-ground(u+6,v),12,ground(u,v-6)-ground(u,v+6)).normalize();
           if(slope.y<.42)continue;
           pose.quaternion.setFromUnitVectors(up,slope);pose.rotateY(q.rot);
           q.rotation=pose.quaternion.clone();q.y=ground(u,v);
         }
         const scale=magnitude*(1-s(distance,.73*range,range));
         pose.position.set(u,q.y-.76*scale,v);
         pose.quaternion.copy(q.rotation);
         pose.scale.set(scale,.93*scale,scale*.85);pose.updateMatrix();
         mesh.setMatrixAt(mesh.count,pose.matrix);
         mesh.setColorAt(mesh.count++,shade.setRGB(hue,.89*hue,.74*hue));
       }
     }
   }
   for(const [key,cell] of cells)if(cell.epoch!==epoch)cells.delete(key);
   for(const m of batch){
     m.visible=m.count>0;
     if(m.visible){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;m.computeBoundingSphere()}
   }
 }
 return {batch,update};
}
