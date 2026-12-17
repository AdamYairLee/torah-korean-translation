import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
import {caves,ground,cropRuns,kidron} from "./geography.js?v=2.8.0";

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
    const barley=j===1, verts=[],colors=[];
    const tri=(a,b,c,color)=>{
      verts.push(...a,...b,...c);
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
    crop.name=barley?"Kidron barley":"Kidron wheat";scene.add(crop);return crop;
  });
}

export function dressPen(shop) {
  const {block,put,finish}=builder();
  const cedar=0x70432a, earth=0xb08a5e, rope=0xe0bb78;
  block(0,-4,0,176,17,138,earth);
  for(let j=-5;j<=5;j++) block(j*15,4,0,14,2,122,j%2?0x995d32:0xbb8759);
  for(const side of [-1,1]){
    for(const z of [-62,0,62]){
      block(side*78,56,z,7,117,7,cedar);
      for(let j=0;j<3;j++) block(side*78,90+j*3,z,9,2,9,rope);
    }
    for(const y of [21,44]){
      block(side*78,y,0,5,7,128,cedar);
      block(0,y,62,160,7,5,cedar);
    }
    block(0,103,side*62,186,7,7,cedar);
    for(let j=-6;j<=6;j++)
      block(side*94,96,j*12,3,12+3*Math.cos(j),12,j%2?0x714c35:0x765138);
    for(let j=-2;j<=2;j++)
      put(new T.IcosahedronGeometry(1,0).scale(12,9,14),rope,side*63,9,10+j*20);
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
export function dressPalace(parent,cx,cz,level,bottom,blocks){
  const {block,put,finish}=builder();
  const ivory=0xecd6aa,cedar=0x65412b,sand=0xcda573;
  for(let j=-3;j<=3;j++){
    const x=j*42;
    block(x,20,166,26,10,26,sand);
    put(new T.CylinderGeometry(8.5,10,77,12),ivory,x,62,166);
    block(x,99,166,22,6,22,sand);
    block(x,108,166,34,15,21,ivory);
    block(x,118,166,39,6,25,sand);
    for(const sign of [-1,1]){
      const line=[];
      for(let k=0;k<=24;k++){
        const a=k*.315,r=7.4-.253*k;
        line.push(new T.Vector3(sign*(9-r*Math.cos(a)),r*Math.sin(a),0));
      }
      put(new T.TubeGeometry(new T.CatmullRomCurve3(line),24,1.22,5,false),0xb18457,x,107,177);
      block(x+sign*3,108,177,1.6,12,2,cedar,-sign*.57);
    }
  }
  block(0,125,165,303,9,30,cedar);
  block(0,132,165,313,6,34,ivory);
  for(let j=-9;j<=9;j++)block(j*16,125,182,6,7,6,0x96613e);
  for(const [x,z,w,d,h] of blocks){
    const front=z+d/2;
    for(let j=-1;j<=1;j++){
      block(x+j*w*.27,16+h*.68,front+.4,17,34,2,cedar);
      block(x+j*w*.27,16+h*.68,front+1.5,12,28,1,0x382920);
      block(x+j*w*.27,h*.68,front+2,22,4,5,sand);
    }
    for(let k=0;k<3;k++){
      const extra=2+k*2;
      block(x,h+9+k*5,z,w+extra,5,d+extra,k===1?cedar:ivory);
    }
    block(x,51,front+1,37,71,3,cedar);
    for(let j=-2;j<=2;j++)block(x+j*7,51,front+3,5.8,67,2,0x805032);
    block(x,89,front+3,49,7,9,ivory);
  }
  for(let row=0;row<Math.ceil((level-bottom+35)/19);row++){
    for(const sign of [-1,1])for(const side of [0,1]){
      const span=side?365:575;
      for(let a=0;a<span;){
        const w=Math.min(a===0 && row%2?22:48+6*Math.sin(a+row),span-a);
        const offset=a+w/2-span/2;
        const tone=[0xa68863,0xb69971,0x9a7e5d,0xc09e73][Math.floor(a/47+row)%4];
        if(w>1)block(side?sign*288:offset,2-row*19,side?offset:sign*183,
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
    const pos=g.attributes.position,colors=[];
    const tint=new T.Color([0x8c6749,0x946f52,0x775337,0x825b41,0x77583e][(k*7+j*3+j*k)%5]);
    for(let a=0;a<pos.count;a++){
      const u=pos.getX(a)+w*((k+.5)/cols-.5),v=pos.getZ(a)+d*((j+.5)/rows-.5);
      const sag=4*(1-(2*v/d)**2);
      pos.setXYZ(a,u,(pen?13-.265*Math.abs(u):v*.055)-sag+1.2*Math.sin(u*.23+v*.02),v);
      colors.push(tint.r,tint.g,tint.b);
    }
    g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();patches.push(g);
  }
  const mesh=new T.Mesh(mergeGeometries(patches),new T.MeshLambertMaterial({
    side:T.DoubleSide,map:hideMap,vertexColors:true
  }));
  mesh.position.set(x,y,z);mesh.rotation.y=yaw;
  mesh.name="Stitched hide awning";parent.add(mesh);
}
