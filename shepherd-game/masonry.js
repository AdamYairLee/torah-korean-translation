// Local units: 40 per metre. The relief and colour use the same periodic
// height field. RG = tangent normal, B = linear stone value, A = roughness.
// No scene RNG, image requests, or per-frame texture updates.
import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
const sat=x=>Math.min(1,Math.max(0,x));
function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function field(n,rng){
  const a=Float32Array.from({length:n*n},()=>rng()*2-1);
  return (x,y)=>{
    x*=n;y*=n;
    const i=Math.floor(x),j=Math.floor(y);
    x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
    const l=i&(n-1),r=(i+1)&(n-1),b=(j&(n-1))*n,t=((j+1)&(n-1))*n;
    return (a[l+b]*(1-x)+a[r+b]*x)*(1-y)+(a[l+t]*(1-x)+a[r+t]*x)*y;
  };
}
const cache=new Map(),reliefMaps=new WeakMap();
export const reliefOf=map=>reliefMaps.get(map);
export function cutStone(size,paved=false){
  const key=size*2+Number(paved);
  if(cache.has(key))return cache.get(key);
  const rng=random(paved?8765:1689),count=size*size;
  const bytes=new Uint8Array(count*4),height=new Float32Array(count);
  const [low,cloud,grain,chip,pock,sand]=[4,16,32,64,128,256].map(n=>field(n,rng));
  // Vertical joints move independently. Paving has broader, uneven beds.
  const rows=paved?9:10, beds=[];
  for(let j=0;j<rows;j++){
    const n=paved?5+Math.floor(rng()*4):6+Math.floor(rng()*4);
    const stops=[0],blocks=[];
    for(let k=0;k<n;k++){
      stops.push((k+1===n?1:(k+1+(rng()-.5)*.56)/n));
      blocks.push({tint:.825+rng()*.33,slope:rng()-.5,split:rng()<.18?rng():-2,
        radius:.05+.17*rng(),hammer:rng(),cut:rng()>.5?-1:1});
    }
    beds.push({stops,blocks,shift:rng()});
  }
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
    const u=x/size,v=y/size;
    const broad=low(u,v),mid=cloud(u,v),g=grain(u,v),c=chip(u,v),p=pock(u,v),s=sand(u,v),dust=rng()-.5;
    const warp=(.036*g+.021*c+.013*p+.006*s);
    const yy=(v*rows+rows+warp+.029*mid+(paved?.18*broad:.018*broad));
    const j=Math.floor(yy),ty=yy-j,{stops,blocks,shift}=beds[j%rows];
    let xx=u+shift+(.002*g+.003*mid+.0025*p+.0017*s)+.003*c;
    xx-=Math.floor(xx);
    let k=0;while(xx>=stops[k+1])k++;
    const b=blocks[k],tx=(xx-stops[k])/(stops[k+1]-stops[k]);
    const dx=Math.min(tx,1-tx)*(stops[k+1]-stops[k])*rows*(paved?1.24:1.54);
    const dy=Math.min(ty,1-ty),r=b.radius;
    const edge=r-Math.hypot(Math.max(0,r-dx),Math.max(0,r-dy))+Math.max(0,Math.min(dx,dy)-r);
    const wear=Math.max(0,-g*.62-c*.64-p*.45-.48);
    const dist=edge-.083*wear-.006*(c+p);
    const bevel=sat((dist-.012)/(paved?.066:.095)),joint=sat((dist+.003)/.043);
    const crack=sat(1-Math.abs(tx-b.split-b.slope*(ty-.5)+warp*1.2+.059*mid)*68)*sat(1.35-ty*1.6);
    const pits=sat((.58*p+.7*s+dust*.72-.66)*3.1);
    const strokes=.5+.5*Math.sin((u*137+v*73*b.cut+g*.19)*6.283185);
    const marks=strokes*strokes*sat(2*(c+.6*g+b.hammer-1));
    const rough=.54*mid+.39*g+.32*c+.24*p+.19*s+.23*dust;
    const h=.085*rough-.093*pits-.10*crack-.03*marks;
    height[i]=bevel*(paved?.211:.334)+h*(paved?.82:1)+joint*.055+.078*b.slope*(tx-.5)+.052*bevel*b.hammer;
    const value=(.715+.093*broad+.078*rough+.055*mid+.043*dust-.24*pits-.26*crack-.066*marks)*b.tint;
    bytes[i*4+2]=255*sat(value*(.24+.34*joint+.42*bevel)*(.91+.09*sat(dist*6)+.04*joint));
    bytes[i*4+3]=255*sat((paved?.70:.80)+.09*rough+.19*(1-bevel)+.14*pits+.15*b.slope-.075*(b.hammer-.5));
  }
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
    const a=(height[x?i-1:i+size-1]-height[x<size-1?i+1:i-size+1])*size/267;
    const b=(height[y?i-size:i+count-size]-height[y<size-1?i+size:i-count+size])*size/267;
    const scale=127/Math.sqrt(1+a*a+b*b);
    bytes[i*4]=Math.round(128+a*scale);bytes[i*4+1]=Math.round(128+b*scale);
  }
  // Same periodic surface for direct relief and the diffuse sky visibility.
  // Concavity at two radii darkens mortar and chips, never painted stains.
  const cavity=new Uint8Array(count*2),mask=size-1;
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
    let occluded=0;
    for(const r of [Math.max(1,size>>8),Math.max(2,size>>6)]){
      const mid=y*size,h=height[i]+.013;
      occluded+=Math.max(0,height[mid+((x-r)&mask)]-h)+Math.max(0,height[mid+((x+r)&mask)]-h)
       +Math.max(0,height[((y-r)&mask)*size+x]-h)+Math.max(0,height[((y+r)&mask)*size+x]-h);
    }
    cavity[i*2]=255*sat(.26+height[i]*1.46);
    cavity[i*2+1]=255*Math.max(.37,1-occluded*.48);
  }
  const depth=new T.DataTexture(cavity,size,size,T.RGFormat);
  depth.name=paved?'Flagstone height + visibility':'Ashlar height + visibility';
  depth.wrapS=depth.wrapT=T.RepeatWrapping;depth.magFilter=T.LinearFilter;
  depth.minFilter=T.LinearMipmapLinearFilter;depth.generateMipmaps=true;depth.needsUpdate=true;
  const map=new T.DataTexture(bytes,size,size);
  reliefMaps.set(map,depth);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.name=paved?"Worn flags":"Dressed limestone";map.needsUpdate=true;
  cache.set(key,map);return map;
}

export function parchment(width,height){
  const page=document.createElement("canvas");page.width=width;page.height=height;
  const ctx=page.getContext("2d"),img=ctx.createImageData(width,height);
  const rng=random(13483),cloud=field(4,rng),vein=field(16,rng),skin=field(64,rng);
  for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i+=4){
    const u=x/width,v=y/height,p=skin(u,v),k=vein(u,v);
    const edge=Math.min(x,width-x,y,height-y)+2*k+p;
    const curl=Math.exp(-edge/12);
    const fold=Math.exp(-Math.abs(17+u*14+2*k-y)/1.6);
    const t=11*cloud(u,v)+6*k+5*p+14*(rng()-.5)-48*curl-11*fold;
    img.data.set([222+t,194+t*1.12,140+t*1.21,255],i);
  }
  ctx.putImageData(img,0,0);
  for(let j=0;j<1260;j++){
    const x=rng()*width,y=rng()*height;
    ctx.strokeStyle=j%2?"#78422a23":"#fff9d343";ctx.lineWidth=.25+rng()*.46;
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+2,y+rng()*2,x+2+rng()*7,y+3*rng()-1.5);ctx.stroke();
  }
  return page;
}

// A clipped stone plan, tapered plinth and inset shoulders. Each course has
// independently chipped corners. Never move a landing plane or expand its rim.
export function carve(w,h,d,hex,seed,kind="house",reduced=false){
  if(w>380&&d<48&&kind!=="wall")return treads(w,h,d,hex,seed);
  const rng=random(seed),x=w/2,y=h/2,z=d/2;
  const large=Math.min(w,d)>38&&h>45;
  const cap=kind==="house"&&Math.min(w,d)===10&&h===6;
  const tooth=kind==="wall"&&w===18&&h===42;
  const wall=kind==="wall",royal=kind==="royal";
  const hue=new T.Color(hex).lerp(new T.Color(royal?0xeadac2:0xd6c6af),.48);
  const factor=wall?1.48:royal?1.2:1;
  const size=252*factor,bed=167*factor;
  const offset=(rng()+rng())%1,start=Math.floor(rng()*10)/10;
  // Taper merlons with two additional rings, keeping wall batches small.
  // One horizontal segment per side is sufficient for a projecting cap.
  if(tooth){
    const g=new T.BoxGeometry(w,h,d,1,3,1),{position:p,uv,normal:n}=g.attributes;
    const tint=new T.BufferAttribute(new Float32Array(p.count*3),3);
    for(let j=0;j<p.count;j++){
      const a=p.getX(j),b=p.getY(j),c=p.getZ(j);
      const k=Math.round((b+y)*3/h);
      const taper=[1,.90,1.04,.91][k],light=[.64,.84,.98,1.08][k];
      const v=[-y,y-8,y-6,y-1.6*Math.abs(Math.sin(a+c+seed))][k];
      p.setXYZ(j,a*taper,v,c*taper);
      uv.setXY(j,(n.getX(j)?c:a)/size+offset,(n.getY(j)?-c:v)/bed+start+.061);
      tint.setXYZ(j,hue.r*light,hue.g*light,hue.b*light);
    }
    g.computeVertexNormals();
    return g.setAttribute('color',tint);
  }
  if(kind==="remote"||reduced && !cap&&(!large||h<48)){
    const g=new T.BoxGeometry(w,h,d),{position:p,normal:n,uv}=g.attributes;
    const tint=new T.BufferAttribute(new Float32Array(p.count*3),3);
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
      const u=n.getX(i)?c:a,v=n.getY(i)?-c:b;
      uv.setXY(i,u/size+offset,v/bed+start+.047);

      const light=n.getY(i)>.9?.87:b<0?.74:1;
      tint.setXYZ(i,hue.r*light,hue.g*light,hue.b*light);
    }
    return g.setAttribute("color",tint);
  }
  const positions=[],uv=[],colors=[],indices=[];
  // Rings run clockwise seen from above (+X then +Z). Top faces reverse.
  const bevel=Math.min(x*.21,z*.21,h*.16,large?4.6:1.8);
  function ring(v,cut){
    const a=x-cut,b=z-cut,f=()=>bevel*(.62+rng()*.8);
    return [[-a+f(),v,-b],[a-f(),v,-b],[a,v,-b+f()],[a,v,b-f()],
      [a-f(),v,b],[-a+f(),v,b],[-a,v,b-f()],[-a,v,-b+f()]];
  }
  function vertex(p,u,v,s){
    positions.push(...p);uv.push(u,v);
    colors.push(hue.r*s,hue.g*s,hue.b*s);
  }
  const rings=[];
  rings.push(ring(-y,0));
  if(large){
    const courses=Math.max(2,Math.round(h*10/bed));
    const skip=reduced?7:4;
    for(let k=1;k<courses;k+=skip){
      const v=h*k/courses-y;
      const cut=(wall?1.74:1.04)*rng();
      rings.push(ring(v,cut));
      if(!reduced&&wall)rings.push(ring(v+2.3,cut*.19));
    }
  }
  if(!reduced&&Math.min(w,d)>11&&h>=5)rings.push(ring(y-Math.min(h*.21,1.6),0));
  if(cap){
    // Slightly flared coping. Chamfers break the corner silhouette without
    // introducing any new collision ledge or raising the walkable top.
    rings.push(ring(y-1.3,0));
  }
  rings.push(ring(y,Math.min(bevel*.59,1.14)));
  for(let k=1;k<rings.length;k++){
    const lower=rings[k-1],upper=rings[k];
    for(let i=0;i<8;i++){
      const j=(i+1)%8,first=positions.length/3;
      const along=[1,.71,0,-.71,-1,-.71,0,.71][i],across=[0,.71,1,.71,0,-.71,-1,-.71][i];
      for(const p of [lower[i],upper[i],upper[j],lower[j]]){
        const ao=cap?(p[1]===y?1.12:p[1]===-y?.65:.92):large?.44+.56*sat((p[1]+y)/(wall?94:49)):1;
        vertex(p,(p[0]*along+p[2]*across)/size+offset,start+(p[1]+y)*(large?Math.round(h*10/bed)/(10*h):1/bed),ao);
      }
      indices.push(first,first+1,first+2,first,first+2,first+3);
    }
  }
  for(const top of [true,false]){
    const ring=top?rings.at(-1):rings[0],base=positions.length/3;
    for(const p of ring)vertex(p,p[0]/size+offset,-p[2]/bed+start,top?.97:.66);
    for(let j=1;j<=6;j++)indices.push(base,base+j+Number(top),base+j+Number(!top));
  }
  const geo=new T.BufferGeometry();
  for(const [name,data,size] of [["position",positions,3],["color",colors,3],["uv",uv,2]])
    geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

// Called while the root contains just the perimeter and civic terraces.
// Existing static batching consumes these before the temple is decorated.
export function dressBlocks(root,mobile){
  const carrier=new T.MeshToonMaterial({vertexColors:true});
  carrier.userData.quarried=true;
  let seed=18483;
  root.traverse(mesh=>{
    if(!mesh.isMesh)return;
    if(mesh.geometry.type!=="BoxGeometry"||!mesh.material.isMeshToonMaterial)return;
    const {width:w,height:h,depth:d}=mesh.geometry.parameters;
    if(Math.min(w,d)<3)return;
    const wall=mesh.parent===root;
    const tint=mesh.material.color.getHex();
    const geo=carve(w,h,d,tint,seed+=62801,wall?"wall":mesh.parent.name.includes("Palace")?"royal":"hall",mobile||h<45);
    mesh.geometry.dispose();mesh.geometry=geo;
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.material=carrier;
  });
}
export function houses(group,items){
  const material=new T.MeshStandardMaterial({vertexColors:true});
  const zones=new Map();
  for(const [j,{x,y,z,w,h,d,yaw,tint}] of items.entries()){
    const key=Math.floor((z-20)/650);
    if(!zones.has(key))zones.set(key,{main:[],far:[]});
    const geo=carve(w,h,d,tint,5691+j*71233,"house",h<40||Math.min(w,d)<12);
    const zone=zones.get(key);
    zone.main.push(geo.rotateY(yaw).translate(x,y,z));
    // Keep all roofs, parapets and stairs in the distant silhouette.
    if(h===24&&Math.min(w,d)===7){
      zone.far.push(carve(w,32,d,tint,5691+j*71233,"remote",true).rotateY(yaw).translate(x,y+4,z));
    }else if(h>=40||Math.min(w,d)>25)zone.far.push(
      carve(w,h,d,tint,5691+j*71233,"remote",true).rotateY(yaw).translate(x,y,z));
    else if(h>=30)zone.far.push(geo);
  }
  for(const {main:parts,far} of zones.values()){
    const batch=new T.Mesh(mergeGeometries(parts),material);
    batch.name="Quarter houses";batch.renderOrder=-3;
    batch.geometry.computeBoundingSphere();
    const coarse=mergeGeometries(far);
    coarse.computeBoundingSphere();
    batch.userData.lod={fine:batch.geometry,coarse,center:batch.geometry.boundingSphere.center};
    group.add(batch);
    for(const part of new Set([...parts,...far]))part.dispose();
  }
  return material;
}

// Single material for all static wall cells and row houses. Three supplies
// the moving directional light, shadow map and the existing pooled torches.
export function stoneFinish(mat,mobile,instanced=false){
  mat.normalMap=cutStone(mobile?512:1024);
  mat.roughness=.84;mat.metalness=0;
  mat.customProgramCacheKey=()=>instanced?"course-steps":"course-relief";
  mat.onBeforeCompile=shader=>{
    shader.uniforms.mineral={value:grainMap()};
    shader.uniforms.cutDepth={value:reliefOf(mat.normalMap)};
    shader.fragmentShader="uniform sampler2D cutDepth, mineral;\n"+shader.fragmentShader;
    if(instanced){
      shader.vertexShader=shader.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec3 coords=position*dims;
        vec2 spread=abs(normal.y)>.5?coords.xz:(abs(normal.x)>.5?coords.zy:coords.xy);
        vNormalMapUv=spread/vec2(228.,164.)+instanceMatrix[3].xz*.007;`);
    }
    shader.fragmentShader=shader.fragmentShader.replace("#include <lights_fragment_begin>",localLights).replace("#include <map_fragment>",`
      vec2 baseUV=vNormalMapUv;
      vec2 cut=texture2D(cutDepth,baseUV).rg;
      vec2 uvX=dFdx(baseUV),uvY=dFdy(baseUV);
      float reach=1.-smoothstep(105.,565.,length(vViewPosition));
      ${mobile?'':`
      // Project a shallow inset along the eye ray, clamped at grazing angles.
      vec3 eyeRay=normalize(vViewPosition);
      float fd=abs(dot(normalize(vNormal),eyeRay));
      vec2 incline=vec2(dot(eyeRay,dFdx(-vViewPosition)),dot(eyeRay,dFdy(-vViewPosition)));
      vec2 du=uvX*incline.x/max(.00001,dot(dFdx(vViewPosition),dFdx(vViewPosition)))+
              uvY*incline.y/max(.00001,dot(dFdy(vViewPosition),dFdy(vViewPosition)));
      baseUV+=clamp(du,vec2(-.008),vec2(.008))*(cut.x-.84)*reach*1.75*smoothstep(.07,.38,fd);
      cut=textureGrad(cutDepth,baseUV,uvX,uvY).rg;`}
      vec4 slab=textureGrad(normalMap,baseUV,uvX,uvY);
      float stoneValue=slab.b;
      #ifdef USE_INSTANCING_COLOR
        if(vColor.r<.32){
          cut=vec2(.76,1.);slab.rg=vec2(.5);stoneValue=.5+.68*texture2D(mineral,vNormalMapUv*vec2(5.,1.)).g;
        }
      #endif
      vec2 detail=texture2D(mineral,vNormalMapUv*vec2(6.6,4.4)).rb;
      float recess=1.-smoothstep(.14,.59,stoneValue);
      float bloom=texture2D(mineral,vNormalMapUv*.417).r;
      stoneValue*=(.83+.29*detail.x+.12*bloom)*(1.-.11*recess);
      stoneValue*=1.+reach*.24*(cut.x-.68);
      diffuseColor.rgb*=mix(vec3(.88,.78,.70),vec3(1.05,1.04,1.),cut.y);
      diffuseColor.rgb*=mix(vec3(1.07,1.,.91),vec3(.93,.97,1.09),smoothstep(.69,.93,slab.a));
      diffuseColor.rgb*=mix(vec3(.93,.9,.87),vec3(1.04,1.07,1.11),detail.y);
      diffuseColor.rgb*=stoneValue*vec3(.935,.908,.88)+vec3(.014,.012,.009);
    `).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(slab.a+.14*(1.-cut.y)-.045*detail.y,.48,1.);")
      .replace("#include <normal_fragment_maps>",`
      vec2 nxy=(slab.rg*2.-1.)*(.72+.34*reach);
      normal=normalize(tbn*vec3(nxy,sqrt(max(.02,1.-dot(nxy,nxy)))));
      `).replace("#include <aomap_fragment>",`
        #include <aomap_fragment>
        reflectedLight.indirectDiffuse*=cut.y;
        reflectedLight.indirectSpecular*=cut.y;
      `).replace("#include <shadowmap_pars_fragment>",softSun);
  };
  mat.needsUpdate=true;
}
export const softSun=T.ShaderChunk.shadowmap_pars_fragment.replace(
  "return mix( 1.0, shadow, shadowIntensity );",
  `vec2 edge=abs(shadowCoord.xy-.5);
   return mix(1.,shadow,shadowIntensity*(1.-smoothstep(.34,.495,max(edge.x,edge.y))));`);

// Do not evaluate the GGX lobe of unlit torches or distant local lights.
// Keep Three's attenuation, colour management, sun and shadow sampling.
export const localLights=T.ShaderChunk.lights_fragment_begin.replace(
  "getPointLightInfo( pointLight, geometryPosition, directLight );",
  `if (any(greaterThan(pointLight.color,vec3(0.))) && (pointLight.distance==0. ||
    dot(pointLight.position-geometryPosition,pointLight.position-geometryPosition)<pointLight.distance*pointLight.distance)){
    getPointLightInfo( pointLight, geometryPosition, directLight );`
).replace("material, reflectedLight );","material, reflectedLight );\n }");

// Fine grain shared by timber, columns and the smooth faces of stair risers.
let pores;
export function grainMap(){
  if(pores)return pores;
  const rng=random(143664),noise=field(16,rng),fine=field(64,rng),size=256;
  const raw=new Uint8Array(size*size*4);
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i+=4){
    const u=x/size,v=y/size,m=noise(u,v),f=fine(u,v),s=rng()-.5;
    const wave=u*18+.64*Math.sin(v*6.283)+.15*noise(u*2,v);
    const rings=.5+.5*Math.sin(wave*Math.PI*2);
    raw[i]=255*sat(.5+.3*m+.26*f+.47*s);
    raw[i+1]=255*sat(.62+.14*f+.11*m+.32*s-.43*rings**5);
    raw[i+2]=255*sat(.47+.46*m+.3*f);
    raw[i+3]=255;
  }
  pores=new T.DataTexture(raw,size,size);
  pores.wrapS=pores.wrapT=T.RepeatWrapping;
  pores.generateMipmaps=true;pores.minFilter=T.LinearMipmapLinearFilter;
  pores.magFilter=T.LinearFilter;pores.needsUpdate=true;
  return pores;
}
export function fittings(mesh,timber){
  if(!mesh)return;
  const mat=mesh.material=new T.MeshStandardMaterial({roughness:timber?.71:.84,vertexColors:!mesh.isInstancedMesh,side:mesh.material.side});
  mesh.receiveShadow=true;
  mat.customProgramCacheKey=()=>timber?"timber":"portico";
  mat.onBeforeCompile=shader=>{
    shader.uniforms.fibre={value:grainMap()};
    shader.vertexShader="varying vec2 fibreUV;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 pt=position;
      #ifdef USE_INSTANCING
        pt=(instanceMatrix*vec4(pt,1.)).xyz;
      #endif
      fibreUV=vec2(pt.x+pt.z,pt.y+.3*pt.z)/vec2(36.,100.);`);
    shader.fragmentShader="varying vec2 fibreUV;uniform sampler2D fibre;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec2 pores=texture2D(fibre,fibreUV).rg;
      float wood=${timber?"1.":"smoothstep(.09,.22,diffuseColor.r-2.1*diffuseColor.g+.22)"};
      diffuseColor.rgb*=mix(.72+.39*pores.x,.49+.75*pores.y,wood);
      float patina=mix(pores.x,pores.y,wood);
      `).replace("#include <roughnessmap_fragment>",`
        float roughnessFactor=clamp(roughness+.25*(.58-patina),.51,.98);
      `).replace("#include <normal_fragment_maps>",`
        vec3 vdx=dFdx(vViewPosition),vdy=dFdy(vViewPosition);
        vec3 dirX=cross(vdy,normal),dirY=cross(normal,vdx);
        float determinant=dot(vdx,dirX);
        vec3 tilt=dFdx(patina)*dirX+dFdy(patina)*dirY;
        normal=normalize(normal+.13*sign(determinant)*tilt/max(.0001,abs(determinant)));`)
      .replace("#include <shadowmap_pars_fragment>",softSun)
      .replace("#include <lights_fragment_begin>",localLights);
  };
}
// Break the public stair noses into dressed blocks. The uninterrupted back
// and the flat tread still span exactly the original walkable rectangle.
function treads(w,h,d,hex,seed){
  const rng=random(seed),parts=[];
  const n=Math.round(w/45);
  let a=-w/2;
  for(let j=0;j<n;j++){
    const b=j===n-1?w/2:w*((j+1+(rng()-.5)*.42)/n-.5);
    const L=b-a,cut=.37+.45*rng(),centre=(a+b)/2;
    const g=new T.BoxGeometry(L,h,d),{position:p,uv,normal}=g.attributes;
    const tint=new T.Color(hex).lerp(new T.Color(0xe0d4c1),.42);
    const cols=new T.BufferAttribute(new Float32Array(3*p.count),3);
    const phase=rng()*.08,level=(.5+Math.floor(10*rng()))/10,shade=.87+.12*rng();
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),y=p.getY(k),z=p.getZ(k);
      // Trim only the exposed nose, leaving neighbouring treads joined.
      p.setX(k,x+centre);
      p.setZ(k,z-(z>0&&y>0?cut*.44:0));
      const v=normal.getY(k)?-z:y-h/2+4;
      uv.setXY(k,.25+phase+(normal.getX(k)?z:x)/306,level+v/200);
      const f=shade*(y>0?.93:.66);
      cols.setXYZ(k,tint.r*f,tint.g*f,tint.b*f);
    }
    g.setAttribute("color",cols);
    parts.push(g);
    a=b;
  }
  const bed=mergeGeometries(parts);
  for(const p of parts)p.dispose();
  return bed;
}
