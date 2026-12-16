import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
import {caves,ground,cropRuns,kidron} from "./geography.js?v=2.7.0";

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
  for(const [j,c] of caves.entries()){
    const {put,block,finish}=builder();
    const limestone=[0xc49a70,0xd7af82,0xa58163,0xe3c293];
    // West-facing openings. The arch springs from solid piers. The low
    // inner chamber is open at grade and has a continuous overhead slab.
    block(107,59,0,47,160,223,0x392c23);
    block(0,127,0,235,30,249,0x564334);
    for (const sign of [-1,1]){
      block(0,51,sign*104,237,146,59,0x66513d);
      for(let col=0;col<5;col++) for(let k=0;k<4;k++){
        const skin=0.5+Math.sin(k*8+j*3+col*2)*.35;
        put(new T.DodecahedronGeometry(1,0).scale(53,41,47+skin*10),
          limestone[(k+j+col)%4],col*55-110,10+36*k,sign*(124-k*6),.13*Math.cos(col+k));
      }
      collide(c.x,c.z+sign*108,260,74,0,"cave",-Infinity,c.y+148);
    }
    for(let u=-2;u<=2;u++) for(let k=0;k<4;k++)
      put(new T.DodecahedronGeometry(1,0).scale(66,37+5*Math.sin(k+j),53),
        limestone[(u+k+2+j)%4],-106+k*72,152-u*u*4,u*59,.11*Math.sin(k+u));
    for(let u=-2;u<=2;u++) for(let k=0;k<3;k++)
      put(new T.DodecahedronGeometry(1,0).scale(55,52,53),limestone[(u+k+3)%4],
        130,6+k*54,u*56);
    collide(c.x+119,c.z,76,222,0,"cave",-Infinity,c.y+160);
    collide(c.x,c.z,266,263,0,"cave",c.y+106,c.y+190);
    const cave=finish("Silwan shelter "+(j+1));
    cave.position.set(c.x,c.y,c.z);scene.add(cave);
  }
}
export function buildGrain(scene,mobile,random){
  return cropRuns.map(([start,end],j)=>{
    const barley=j===1, verts=[],colors=[];
    const tri=(a,b,c,color)=>{
      verts.push(...a,...b,...c);
      for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b);
    };
    for(let row=0;row<10;row++)for(let z=start;z<end;z+=mobile?16:10){
      const w=z+random()*7, x=kidron(w)-52-row*13+random()*6;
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
    for(let j=-6;j<=6;j++){
      const color=j%3===0?0x823930:j%3===1?0xf3d299:0x306b6c;
      block(side*47,114,j*12,99,3,12.2,color,-side*.24);
      block(side*94,96,j*12,3,12+3*(j%2),12,color);
    }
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
  shop.add(finish("Woven canopy and sheepfold"));
}
