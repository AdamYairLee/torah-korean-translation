import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
import {caves,ground,cropRuns,kidron} from "./geography.js?v=3.3.0";

// Bake the vertex tints once. A shelter, a field or a stall is one mesh.
function builder() {
  const parts=[];
  function put(g,tint,x,y,z,rot=0) {
    const geo=g.index?g.toNonIndexed():g;
    geo.rotateZ(rot).translate(x,y,z);
    const p=geo.attributes.position, colors=[], c=new T.Color(tint);
    for(let j=0;j<p.count;j++) {
      const stratum=.91+.09*Math.cos(p.getY(j)*.45+p.getX(j)*.05);
      colors.push(c.r*stratum,c.g*stratum,c.b*stratum);
    }
    geo.deleteAttribute("uv");
    geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    parts.push(geo);
  }
  const block=(x,y,z,w,h,d,color,rot)=>put(new T.BoxGeometry(w,h,d),color,x,y,z,rot);
  function finish(name){
    const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.name=name;mesh.receiveShadow=true;
    return mesh;
  }
  return {put,block,finish};
}
export function buildCaves(scene,collide){
  for(const [index,c] of caves.entries()){
    const vertices=[],colors=[];
    const ringCount=10, stone=new T.Color();
    function face(a,b,d){
      const avg=(a[0]+b[0]+d[0])/3-c.mouth;
      const shade=(1-.81*T.MathUtils.smoothstep(avg,0,c.depth))*
        (.83+.14*Math.sin(a[1]*.29+a[0]*.07+a[2]*.08));
      stone.setHex(0xb99571).multiplyScalar(shade);
      for(const p of [a,b,d]){vertices.push(...p);colors.push(stone.r,stone.g,stone.b);}
    }
    // The exterior grid has a six-cell opening. The first loop follows
    // its perimeter exactly. Successive rings taper into the hillside.
    let previous;
    for(let j=0;j<=ringCount;j++){
      const x=c.mouth+c.depth*j/ringCount;
      const ring=[];
      for(let k=-3;k<=3;k++){
        const dz=c.r*k/3, z=c.z+dz;
        const noise=4*Math.sin(k*2.7+j*.88+index);
        const width=1-.17*Math.sin(j*.24)-.04*Math.sin(j*2+index);
        const ceiling=c.y+124-30*(k/3)**4+noise-7*j/ringCount;
        ring.push(j===0?[c.lip,ground(c.lip,z),z]:
          [Math.max(x,c.lip+7),ceiling,c.z+width*dz+noise]);
      }
      for(let k=3;k>=-3;k--){
        const dz=c.r*k/3;
        ring.push([x,c.y,c.z+dz*(j?1-.13*Math.sin(j*.27):1)]);
      }
      if(previous) for(let k=0;k<ring.length;k++){
        const n=(k+1)%ring.length;
        face(previous[k],previous[n],ring[k]);
        face(previous[n],ring[n],ring[k]);
      }
      previous=ring;
    }
    for(let k=0;k<previous.length;k++)
      face(previous[k],previous[(k+1)%previous.length],[c.mouth+c.depth+9,c.y+57,c.z]);
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    const cave=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    cave.name="Silwan cave "+(index+1);
    scene.add(cave);
    const mid=c.mouth+c.depth/2;
    for(const dir of [-1,1])collide(mid,c.z+dir*88,c.depth,31,0,"cave",-Infinity,c.y+109);
    collide(c.mouth+c.depth,c.z,15,182,0,"cave",-Infinity,c.y+109);
    collide(mid+20,c.z,c.depth-40,166,0,"cave",c.y+100,c.y+127);
  }
}
export function buildGrain(scene,mobile,random){
  return cropRuns.map(([start,end],j)=>{
    const barley=j===1, verts=[],colors=[],weights=[];
    let soil;
    const tri=(a,b,c,color)=>{
      verts.push(...a,...b,...c);
      for(const v of [a,b,c])weights.push(Math.min(1,(v[1]-soil)/45)**2);
      for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b);
    };
    // Irregular swaths with thinner edges, little gaps and full heads.
    const count=Math.ceil((end-start)*(mobile ? .89:1.48));
    for(let stalk=0;stalk<count;stalk++){
      const w=start+random()*(end-start);
      const drift=8*Math.sin(w*.053)+4*Math.sin(w*.14);
      const spread=58+8*Math.cos(w*.086)+7*Math.sin(w*.023);
      const offset=(random()*2-1)*spread+drift;
      const x=kidron(w)-113+offset;
      if(Math.abs(offset)>50 && random()<.23) continue;
      const y=ground(x,w)-2, h=(barley?27:37)+random()*13;
      soil=y;
      const green=new T.Color(barley?0x9d9c46:0xb89944).multiplyScalar(.8+.4*random());
      const gold=new T.Color(barley?0xe7cb75:0xf2b84a).multiplyScalar(.81+.36*random());
      const tip=x+random()*6, ear=[tip,y+h,w];
      tri([x-3,y,w],[x+3,y,w],ear,green);
      tri([x,y,w-4],[x,y,w+4],ear,green);
      tri([x,y+9,w],[x+10,y+h-6,w+3],[x+3,y+12,w],green);
      for(let i=0;i<2;i++) {
        const spread=barley?8:4;
        tri([tip-3*i,y+h-6,w-3*(1-i)],[tip+3*i,y+h-6,w+3*(1-i)],[tip+spread,y+h+10,w+1],gold);
        if(barley) tri([tip,y+h-4,w-1],[tip+2,y+h,w+1],[tip+4*i,y+h+17,w+i*3],gold);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(verts,3));
    g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();g.computeBoundingSphere();
    const crop=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
    g.setAttribute("flex",new T.Float32BufferAttribute(weights,1));
    g.boundingSphere.radius+=6;
    breeze(crop.material,"grain");
    crop.name=barley?"Kidron barley":"Kidron wheat";scene.add(crop);return crop;
  });
}

export function dressPen(shop) {
  const {block,put,finish}=builder();
  const cedar=0x70432a, earth=0xb08a5e, rope=0xe0bb78;
  block(0,-4,0,176,17,138,earth);
  for(let j=-5;j<=5;j++) block(j*15,4,0,14,2,122,j%2?0x995d32:0xbb8759);
  for(const side of [-1,1]){
    for(const z of [2,62]){
      block(side*78,56,z,7,117,7,cedar);
      for(let j=0;j<3;j++) block(side*78,90+j*3,z,9,2,9,rope);
    }
    for(const y of [21,44]){
      block(side*78,y,32,5,7,64,cedar);
    }
    block(0,103,side*62,186,7,7,cedar);
    block(side*78,104,0,6,6,145,cedar);
    // Cantilevered eave supported by a diagonal brace from the recessed post.
    put(new T.BoxGeometry(5,53,5).rotateX(-.88),cedar,side*78,87,-18);
    for(let j=-6;j<=6;j++)
      block(side*94,96,j*12,3,12+3*Math.cos(j),12,j%2?0x714c35:0x765138);
    for(let j=0;j<3;j++)
      put(new T.IcosahedronGeometry(1,0).scale(12,9,14),rope,side*63,9,9+j*20);
  }
  block(0,126,0,6,6,162,cedar);
  // Carved sheep silhouette over the open side.
  block(0,94,-72,77,33,5,0x503124);
  for(let j=-2;j<=2;j++)
    put(new T.IcosahedronGeometry(8,1),0xffefcd,j*6,94+3*Math.cos(j),-76);
  put(new T.IcosahedronGeometry(7,1),0xc29154,18,96,-78);
  for(const x of [-10,10]) block(x,85,-76,3,9,3,rope);
  shop.add(finish("Timber sheepfold"));
  coverStall(shop,0,115,0,0,true);
}

// Iron Age Levantine volutes, stone courses and timber lintels. The
// arrangement of the palace is interpretive, not a surveyed reconstruction.
export function dressPalace(parent,cx,cz,level,bottom,blocks,column){
  const {block,put,finish}=builder();
  const ivory=0xecd6aa,cedar=0x65412b,sand=0xcda573;
  for(const sign of [-1,1])for(const depth of [40,114,188]){
    const x=sign*146;
    column(x,depth,28,28,105);
    block(x,20,depth,26,10,26,sand);
    put(new T.CylinderGeometry(8.5,10,77,12),ivory,x,62,depth);
    block(x,99,depth,22,6,22,sand);
    block(x,108,depth,34,15,21,ivory);
    block(x,118,depth,39,6,25,sand);
    for(const sign of [-1,1]){
      const line=[];
      for(let k=0;k<=24;k++){
        const a=k*.315,r=7.4-.253*k;
        line.push(new T.Vector3(sign*(9-r*Math.cos(a)),r*Math.sin(a),0));
      }
      put(new T.TubeGeometry(new T.CatmullRomCurve3(line),24,1.22,5,false),0xb18457,x,107,depth+11);
      block(x+sign*3,108,depth+11,1.6,12,2,cedar,-sign*.57);
    }
  }
  for(const side of [-1,1]){
    const x=side*146;
    block(x,125,114,32,9,198,cedar);
    block(x,132,114,36,6,202,ivory);
    column(x,114,36,202,119,105);
    for(let k=0;k<12;k++)block(x-side*17,125,26+k*16,6,6,7,0xb48338);
    // Deep indigo standards with woven borders flank the royal portal.
    block(side*64,107,12,32,150,3,0x244565);
    for(const sign of [-1,1])block(side*64+sign*14,107,14,2,150,2,0xe0b85d);
    block(side*64,94,15,16,16,2,0xf1c974,Math.PI/4);
    block(side*64,179,14,40,5,6,0xd99f42);
    block(side*32,71,7,56,110,5,cedar);
    for(let k=0;k<5;k++)block(side*(5+12*k),71,11,10,106,3,0x97603c);
    for(const y of [36,102])block(side*32,y,14,54,4,3,0xc89b52);
    block(side*83,71,6,12,110,14,ivory);
    block(side*91,16.6,121,4,1,203,0xb38c44);
  }
  block(0,140,7,184,15,21,ivory);
  block(0,152,7,192,9,26,cedar);
  block(0,161,7,196,9,28,0xd5ab56);
  for(const [x,z,w,d,h] of blocks){
    const front=z+d/2;
    for(let j=-1;j<=1;j++){
      const u=x+j*w*.27,v=16+h*.68;
      // Deep, nearly black back panel is recessed behind projecting jambs.
      block(u,v,front+.3,17,32,1,0x160f0c);
      block(u,v-9,front+.9,14,9,.4,0x302019);
      for(const side of [-1,1]){
        block(u+side*8,v,front+4,3,31,8,cedar);
        block(u+side*10.5,v,front+2,2,32,5,sand);
      }
      block(u,v+16,front+4,24,4,10,ivory);
      block(u,v-16,front+4,23,4,11,sand);
      block(u,v,front+5,1.3,30,2,0x51321e);
    }
    for(let k=0;k<3;k++){
      const extra=2+k*2;
      block(x,h+9+k*5,z,w+extra,5,d+extra,k===1?cedar:ivory);
    }
    if(x===0)continue;
    block(x,51,front+1,37,71,3,cedar);
    for(let j=-2;j<=2;j++)block(x+j*7,51,front+3,5.8,67,2,0x805032);
    for(const sign of [-1,1])block(x+sign*21,51,front+3,5,71,5,ivory);
    put(new T.BoxGeometry(2,6.6,1.7).rotateZ(.22).rotateX(-.16),0x482714,x+19.7,66,front+5.7);
    block(x,89,front+3,49,7,9,ivory);
  }
  for(let row=0;row<Math.ceil((level-bottom+35)/19);row++){
    for(const sign of [-1,1])for(const side of [0,1]){
      const span=side?470:772;
      for(let a=0;a<span;){
        const w=Math.min(a===0 && row%2?22:48+6*Math.sin(a+row),span-a);
        const offset=a+w/2-span/2;
        const tone=[0xa68863,0xb69971,0x9a7e5d,0xc09e73][Math.floor(a/47+row)%4];
        if(w>1)block(side?sign*384:offset,2-row*19,side?offset:sign*233,
          side?6:w-1,18,side?w-1:6,tone);
        a+=w;
      }
    }
  }
  const trim=finish("Royal portico");
  trim.position.set(cx,level,cz);
  parent.add(trim);
}

// Seamed hide panels with a sag between poles. Procedural mottling is
// shared by both stalls, with no extra downloaded textures.
let hideMap;
export function coverStall(parent,x,y,z,yaw,pen){
  if(!hideMap){
    const size=128,bytes=new Uint8Array(size*size*4);
    let seed=216;
    for(let j=0;j<size*size;j++){
      const u=(j%size)/size,v=Math.floor(j/size)/size;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const grain=seed/4294967296*24+10*Math.sin(u*19+Math.sin(v*15))*Math.sin(7*v);
      const edge=Math.min(u,v,1-u,1-v);
      const value=edge<.018?86:edge<.036 && ((u+v)*18)%1<.64?249:209+grain;
      bytes.set([value,value,value,255],j*4);
    }
    hideMap=new T.DataTexture(bytes,size,size);
    hideMap.magFilter=T.LinearFilter;
    hideMap.minFilter=T.LinearMipmapLinearFilter;
    hideMap.generateMipmaps=true;
    hideMap.needsUpdate=true;
  }
  const patches=[];
  const cols=pen?6:5,rows=pen?4:3,w=pen?194:150,d=pen?158:98;
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
    const g=new T.PlaneGeometry(w/cols,d/rows,5,5).rotateX(-Math.PI/2).toNonIndexed();
    const pos=g.attributes.position,colors=[],weights=[];
    const tint=new T.Color([0x8c6749,0x946f52,0x775337,0x825b41,0x77583e][(k*7+j*3+j*k)%5]);
    for(let a=0;a<pos.count;a++){
      const u=pos.getX(a)+w*((k+.5)/cols-.5),v=pos.getZ(a)+d*((j+.5)/rows-.5);
      const side=1-(2*u/w)**2;
      weights.push(Math.max(0,side)*(pen?Math.min(1,Math.abs(u)/24):1)*(.65+.65*(2*v/d)**2));
      const sag=4*(1-(2*v/d)**2);
      pos.setXYZ(a,u,(pen?13-.265*Math.abs(u):v*.055)-sag+1.2*Math.sin(u*.23+v*.02),v);
      colors.push(tint.r,tint.g,tint.b);
    }
    g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.setAttribute("flex",new T.Float32BufferAttribute(weights,1));
    g.computeVertexNormals();patches.push(g);
  }
  const mesh=new T.Mesh(mergeGeometries(patches),new T.MeshLambertMaterial({
    side:T.DoubleSide,map:hideMap,vertexColors:true
  }));
  mesh.position.set(x,y,z);mesh.rotation.y=yaw;
  breeze(mesh.material,"hide");
  mesh.name="Stitched hide awning";parent.add(mesh);
}

// A single travelling wind field across the hillside and both market stalls.
// Weights live in the static geometry. No per-frame vertex uploads.
export const windTime={value:0};
export function breeze(material,kind){
  material.customProgramCacheKey=()=>"breeze-"+kind;
  material.onBeforeCompile=shader=>{
    shader.uniforms.windTime=windTime;
    const tree=kind==="olive";
    shader.vertexShader="uniform float windTime;\n"+(tree?"":"attribute float flex;\n")+
      shader.vertexShader.replace("#include <project_vertex>",`
        vec3 site = (modelMatrix * ${tree?"instanceMatrix *":""} vec4(transformed,1.)).xyz;
        float gust = sin(dot(site.xz,vec2(.012,.005))-windTime*1.65)
                   + .37*sin(dot(site.xz,vec2(.032,-.021))-windTime*2.77);
        ${tree?`transformed.xz += vec2(.014,.006)*smoothstep(.24,.99,position.y)*
                      (gust+.16*sin(4.2*windTime+position.y*23.));`
          :kind==="hide"?"transformed.y+=flex*(gust+.24*sin(site.x*.16-windTime*4.));"
          :"transformed.xz+=vec2(3.65,1.48)*gust*flex;"}
        #include <project_vertex>`);
  };
}

// Collapse nearby vertices in model space. Faces retain their own UV seams
// and normal directions, including where separate islands share one cell.
export function oliveLod(g,resolution){
  const {position:p,normal:n,uv}=g.attributes;
  const stride=Math.max(16,resolution)+2, ids=new Uint32Array(p.count);
  const sums=new Float32Array(stride**3*4);
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
    // Coarse cells can collapse the narrow trunk to a line. Keep a finer
    // horizontal grid at the base and pin the root to the planting point.
    const xz=y<.28?Math.max(16,resolution):resolution;
    const cell=4*(Math.round((x+.5)*xz)+stride*(
      Math.round(y*resolution)+stride*Math.round((z+.5)*xz)));
    ids[j]=cell;
    sums[cell]+=x;sums[cell+1]+=y<.017?0:y;sums[cell+2]+=z;sums[cell+3]++;
  }
  const points=[],normals=[],coords=[],faces=[],used=new Int32Array(p.count);
  function add(j){
    if(!used[j]){
      const k=ids[j],w=sums[k+3];
      points.push(sums[k]/w,sums[k+1]/w,sums[k+2]/w);
      normals.push(n.getX(j),n.getY(j),n.getZ(j));
      coords.push(uv.getX(j),uv.getY(j));
      used[j]=points.length/3;
    }
    faces.push(used[j]-1);
  }
  const idx=g.index.array;
  for(let j=0;j<idx.length;j+=3){
    const a=idx[j],b=idx[j+1],c=idx[j+2];
    if(ids[a]===ids[b]||ids[a]===ids[c]||ids[b]===ids[c])continue;
    add(a);add(b);add(c);
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(faces);
  geo.setAttribute("position",new T.Float32BufferAttribute(points,3));
  geo.setAttribute("normal",new T.Float32BufferAttribute(normals,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(coords,2));
  return geo;
}

// All distances use the exact same tree origins, yaw, scale and wind.
export function oliveBatch(trees,levels,groundAt){
  const batch=new T.Group(),dummy=new T.Object3D();
  batch.name="OliveGroveSpatialBatch";
  const meshes=levels.map(([geometry,material])=>{
    const mesh=new T.InstancedMesh(geometry,material,trees.length);
    mesh.receiveShadow=true;
    batch.add(mesh);
    return mesh;
  });
  const matrices=trees.map(tree=>{
    dummy.position.set(tree.x,groundAt(tree.x,tree.z)-1.5,tree.z);
    dummy.rotation.y=tree.rotation;dummy.scale.setScalar(tree.scale);
    dummy.updateMatrix();
    return dummy.matrix.clone();
  });
  const previous=new Int8Array(trees.length).fill(-1);
  batch.userData.updateTrees=(p,near,mid,far)=>{
    let changed=false;
    for(let j=0;j<trees.length;j++){
      const tree=trees[j],d=(p.x-tree.x)**2+(p.z-tree.z)**2,last=previous[j];
      const level=d<(near+(last===0?70:0))**2?0:
        d<(mid+(last===1?110:0))**2?1:d<far*far?2:3;
      if(last!==level){previous[j]=level;changed=true;}
    }
    if(!changed)return;
    for(const mesh of meshes)mesh.count=0;
    matrices.forEach((mat,j)=>{
      const mesh=meshes[previous[j]];
      if(mesh)mesh.setMatrixAt(mesh.count++,mat);
    });
    for(const mesh of meshes){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      mesh.instanceMatrix.needsUpdate=true;
      mesh.computeBoundingSphere();
      mesh.boundingSphere.radius+=5;
    }
    batch.visible=meshes.some(m=>m.visible);
  };
  batch.userData.updateTrees({x:0,z:0},0,0,4600);
  return batch;
}

export function dressHall(parent,x,y,z,blocks,column){
  const {block,put,finish}=builder();
  const cedar=0x71482e,cream=0xe1c292;
  for(const [dx,dz,w,d,h] of blocks){
    const face=dz+d/2;
    block(dx,h+10,dz,w+7,6,d+7,cedar);
    block(dx,55,face+1,38,74,3,cedar);
    for(const side of [-1,1]){
      block(dx+side*24,56,face+2,8,76,5,cream);
      for(let j=0;j<2;j++){
        const slot=dx+side*(w*.25+18*j);
        block(slot,h*.68,face+1,9,27,3,0x38261d);
        block(slot,h*.68+15,face+2,14,4,5,cream);
      }
    }
    put(new T.BoxGeometry(2,6.6,1.7).rotateZ(.22).rotateX(-.16),0x482714,dx+21.5,71,face+4.9);
    block(dx,96,face+2,61,8,5,cream);
  }
  // Open council yard, short shaded galleries and red clay capitals.
  for(const sign of [-1,1]){
    for(const dx of [119,218]){
      block(sign*dx,60,145,19,84,19,cream);
      block(sign*dx,23,145,26,10,26,cedar);
      block(sign*dx,98,145,29,10,26,0x98563d);
      column(sign*dx,145,26,26,85);
    }
    for(let row=0;row<6;row++)
      block(sign*169,108,92+row*13,143,10,13,row%2?0xa25233:0xdebc87);
    column(sign*169,124,143,79,95,85);
    for(let j=0;j<7;j++)block(sign*(104+j*21),106,168,8,8,12,cedar);
    for(let j=0;j<3;j++)block(sign*60,19,80+j*23,8,1.5,15,0xaa7650);
  }
  const hall=finish("Council hall trim");
  hall.position.set(x,y,z);parent.add(hall);
}

// The avenue reuses the same baked GLB as the wilderness. Each instance
// keeps its previous 177.42-unit crown height, even on quantized mobile GLBs.
export function palaceAvenue(scene,sites,source,mobile){
  const group=new T.Group(),dummy=new T.Object3D();
  group.name="Palace date palms";
  const near=source.geometry;
  near.computeBoundingBox();
  const box=near.boundingBox;
  // Reuse the tree simplifier on a height-normalized copy for distant crowns.
  const height=box.max.y-box.min.y;
  const normalized=near.clone().translate(0,-box.min.y,0).scale(1,1/height,1);
  const far=oliveLod(normalized,mobile?24:43);
  normalized.dispose();
  const batches=[near,far].map(g=>{
    g.computeBoundingBox();
    const mesh=new T.InstancedMesh(g,source.material,sites.length);
    mesh.receiveShadow=true;
    mesh.userData.sy=179.42/(g.boundingBox.max.y-g.boundingBox.min.y);
    group.add(mesh);
    return mesh;
  });
  const previous=sites.map(()=>-1);
  group.userData.updateRange=(p,slow)=>{
    let changed=false;
    sites.forEach(({x,z},j)=>{
      const dist=(x-p.x)**2+(z-p.z)**2;
      const range=(slow?300:mobile?460:395)+(previous[j]===0?80:0);
      const level=dist<range**2?0:dist<(mobile?1900:3400)**2?1:2;
      if(previous[j]!==level){previous[j]=level;changed=true;}
    });
    if(!changed)return;
    for(const mesh of batches)mesh.count=0;
    sites.forEach(({x,y,z,size=1},j)=>{
      const mesh=batches[previous[j]];
      if(!mesh)return;
      const sy=mesh.userData.sy*size;
      dummy.position.set(x,y-2-mesh.geometry.boundingBox.min.y*sy,z);
      dummy.rotation.y=j*2.4;
      const scale=179.42*size/height;
      dummy.scale.set(scale,sy,scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(mesh.count++,dummy.matrix);
    });
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();}
    }
  };
  group.userData.updateRange({x:0,z:0},false);
  scene.add(group);
  return group;
}

// Interpretive cutaway of the Gihon Spring Tower. The opening on the
// north is deliberately broad for the playable flock route. See Regev
// et al., Radiocarbon (2017), and Uziel & Szanton, Tel Aviv (2015).
export function springEnclosure(group,collide){
  const {block,put,finish}=builder();
  const stone=[0x997957,0xaf906b,0xb99b76,0xd2b68e,0xb59a77,0xa88c69];
  let state=769;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const {x,y,z}=group.position;
  function wall(cx,cz,length,width,rows,alongZ){
    for(let row=0;row<rows;row++){
      for(let start=0;start<length;){
        const n=Math.min(length-start,start===0 && row%2?26:41+rand()*21);
        const u=start+n/2-length/2;
        const w=alongZ?width:n,d=alongZ?n:width;
        const rock=new T.BoxGeometry(w,29,d,2,2,2);
        const pos=rock.attributes.position;
        for(let k=0;k<pos.count;k++){
          const a=pos.getX(k),b=pos.getY(k),c=pos.getZ(k);
          const edge=(a!==0 && b!==0 && c!==0)?.86:1;
          pos.setXYZ(k,a*edge+1.1*Math.sin(c+b),b*(.94+edge*.06)+Math.sin(a+c),
            c*edge+1.6*Math.cos(a+b));
        }
        rock.computeVertexNormals();
        put(rock,stone[Math.floor(rand()*stone.length)],cx+(alongZ?0:u),9+row*28,cz+(alongZ?u:0));
        start+=n;
      }
    }
    const w=alongZ?width:length,d=alongZ?length:width;
    block(cx,rows*14-5,cz,w-5,rows*28-3,d-5,0x665442);
    collide(x+cx,z+cz,w,d,0,"spring-rock",-Infinity,y+rows*28-3);
  }
  for(const side of [-1,1])wall(-107,side*68,54,58,5,true);
  wall(-3,99,246,49,4,false);
  wall(100,-1,155,46,3,true);
  // Open passage through the western rock face. The rear wall is recessed.
  for(const sign of [-1,1]){
    for(let k=0;k<5;k++){
      put(new T.DodecahedronGeometry(1,0).scale(26,24,14),
        stone[k],-82+rand()*5,7+k*16,sign*52,sign*.23);
    }
    collide(x-85,z+sign*53,48,30,0,"spring-rock",-Infinity,y+90);
  }
  block(-105,102,0,62,42,92,0x80654b);
  block(-71,85,0,10,15,113,0xc8ae86);
  for(let j=-1;j<=1;j++)block(-65,85,j*10,4,10,6,0x50c7b7);
  block(-135,42,0,5,86,88,0x191611);
  collide(x-105,z,62,42+50,0,"spring-rock",y+81,y+123);
  collide(x-135,z,5,88,0,"spring-rock",-Infinity,y+86);
  for(let k=0;k<46;k++){
    const a=rand()*Math.PI*2,r=55+rand()*13;
    if(Math.sin(a)<-.78 || Math.cos(a)<-.72)continue;
    put(new T.IcosahedronGeometry(1,0).scale(6+rand()*6,3+rand()*4,7+rand()*5),
      stone[k%6],Math.cos(a)*r,1,Math.sin(a)*r,a);
  }
  const masonry=finish("Gihon spring fortification");
  const {position,color}=masonry.geometry.attributes;
  for(let j=0;j<position.count;j++){
    const wet=1-T.MathUtils.smoothstep(position.getY(j)+2*Math.sin(position.getX(j)*.13),3,22);
    color.setXYZ(j,color.getX(j)*(1-.56*wet),color.getY(j)*(1-.44*wet),color.getZ(j)*(1-.27*wet));
  }
  masonry.castShadow=true;group.add(masonry);
  const shape=new T.CircleGeometry(60,54);
  const pos=shape.attributes.position;
  for(let j=1;j<pos.count;j++){
    const a=(j-1)*Math.PI*2/54;
    const r=58+4*Math.sin(3*a)+2*Math.cos(7*a);
    pos.setXY(j,Math.cos(a)*r,Math.sin(a)*r);
  }
  const pool=new T.Mesh(shape,new T.MeshBasicMaterial({color:0x326868}));
  pool.rotation.x=-Math.PI/2;pool.position.y=3;group.add(pool);
}
