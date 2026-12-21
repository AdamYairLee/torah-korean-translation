// Run with node tests/wilderness.mjs. Geometry and lighting contract for both detail levels.
import assert from "node:assert/strict";
import * as T from "../three.module.js";
import * as geo from "../geography.js";
import {buildCaves,buildGrain} from "../landscape.js";
import {seed} from "../limestone.js";
const ray=new T.Raycaster(),world=new T.Group();
const n=geo.CELLS,extent=geo.HALF;
const plane=new T.PlaneGeometry(2*extent,2*extent,n,n).rotateX(-Math.PI/2);
const p=plane.attributes.position;
for(let i=0;i<p.count;i++)p.setY(i,geo.ground(p.getX(i),p.getZ(i)));
plane.computeVertexNormals();
plane.setAttribute("color",new T.Float32BufferAttribute(new Float32Array(p.count*3).fill(.5),3));
const ground=new T.Mesh(plane,new T.MeshStandardMaterial());
world.add(ground);
const vista=geo.buildVista(ground);
const tiles=geo.tileGround(ground);
const v=vista.children[0].geometry.attributes.position;
const rim=new Set();
for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=v.getZ(i);
  assert(Math.max(Math.abs(x),Math.abs(z))>=extent);
  if(Math.max(Math.abs(x),Math.abs(z))!==extent)continue;
  assert(Math.abs(geo.ground(x,z)-v.getY(i))<.001);
  rim.add(x+","+z);
}
assert.equal(rim.size,n*4);
geo.updateVista(vista,0,.2,.9,45);
assert.equal(ground.userData.air,vista.userData.air);
assert.equal(ground.userData.air.w,45);
const high=tiles.map(m=>m.geometry.index.count);
for(const mesh of tiles)mesh.userData.range(10000,10000,900);
const low=tiles.map(m=>m.geometry.index.count);
assert(low.reduce((a,b)=>a+b)<high.reduce((a,b)=>a+b)*.64);
for(const mesh of tiles){
  const vertices=new Set(mesh.geometry.index.array);
  const box=mesh.geometry.boundingBox;
  for(let id=0;id<p.count;id++){
    const x=p.getX(id),z=p.getZ(id);
    if(x<box.min.x||x>box.max.x||z<box.min.z||z>box.max.z)continue;
    if(x===box.min.x||x===box.max.x||z===box.min.z||z===box.max.z)
      assert(vertices.has(id),"LOD seam "+id);
  }
  mesh.userData.range(box.min.x,box.min.z,900);
}
assert.deepEqual(high,tiles.map(m=>m.geometry.index.count));
console.log("Continuous horizon and tile boundaries",rim.size,high.reduce((a,b)=>a+b)/3,low.reduce((a,b)=>a+b)/3);
for(const mobile of [false,true]){
  const root=new T.Group(),volumes=[];
  const caves=buildCaves(root,(...args)=>volumes.push(args),mobile);
  assert.equal(volumes.length,12);
  let probes=0;
  for(const [i,c] of geo.caves.entries()){
    const cave=caves[i];
    cave.userData.selectDetail(c.x,c.z,700);assert(mobile?cave.material.isMeshLambertMaterial:cave.material.isMeshStandardMaterial);
    const closeMaterial=cave.material;
    for(let z=-44;z<=44;z+=8){
      for(let u=3;u<=205;u+=10){
        const {origin,direction}=ray.ray;
        origin.set(c.mouth+u,c.y+50,c.z+z);
        direction.set(0,-1,0);
        const floor=ray.intersectObject(cave)[0];
        assert(floor&&Math.abs(floor.point.y-c.y)<1.6,"floor "+[i,z,u]);
        direction.set(0,1,0);
        if(u>=43){
          const roof=ray.intersectObject(cave)[0];
          assert(roof&&roof.point.y>=c.y+78&&roof.point.y<geo.ground(origin.x,origin.z),"vault "+[i,z,u]);
        }
        probes++;
      }
      ray.ray.origin.set(c.mouth-18,c.y+54,c.z+z);
      ray.ray.direction.set(1,0,0);
      ray.far=c.depth+12;
      assert.equal(ray.intersectObjects(tiles).length,0);
      ray.far=c.depth+45;
      const rear=ray.intersectObject(cave)[0];
      assert(rear&&rear.distance>=c.depth,"blocked cave "+i);
    }
    cave.userData.selectDetail(0,0,700);assert(cave.material.isMeshLambertMaterial&&closeMaterial!==cave.material);
  }
  const crops=buildGrain(root,mobile,seed(4821));
  assert.equal(crops.length,3);
  assert.notEqual(crops[0].material.map,crops[1].material.map);
  assert.equal(crops[0].material.map,crops[2].material.map);
  for(const field of crops){
    const {position,flex}=field.geometry.attributes;
    for(let j=0;j<position.count;j++)if(!flex.getX(j))
      assert(Math.abs(position.getY(j)+1.2-geo.ground(position.getX(j),position.getZ(j)))<.001);
  }
  console.log(mobile?"mobile":"desktop",probes,"cave probes, open mouths and grounded crops passed");
}

// Check the actual shared edges. Matching only the corner heights leaves
// light leaks between the coarse skyline and the fully sampled valley.
const R=await import("../rift.js?v=3.17.0");
for(const mobile of [false,true]){
  const g=geo.buildVista(null,mobile).geometry;
  const pos=g.attributes.position,idx=g.index.array,edges=new Map();
  for(let j=0;j<idx.length;j+=3)for(let k=0;k<3;k++){
    const a=idx[j+k],b=idx[j+(k+1)%3];
    if(pos.getX(a)!==extent||pos.getX(b)!==extent||pos.getZ(a)<extent||pos.getZ(b)<extent)continue;
    const [start,end]=[a,b].map(id=>{
      const row=Math.round((pos.getZ(id)+extent)/R.unit);
      assert(Math.abs(R.vertex(0,row)-pos.getY(id))<.001);
      return row;
    }).sort((a,b)=>a-b);
    assert.equal(end-start,1);
    edges.set(start,(edges.get(start)||0)+1);
  }
  assert.equal(edges.size,R.nz-n);
  assert([...edges.values()].every(count=>count===2));
}
