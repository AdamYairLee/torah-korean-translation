// Run with node tests/limestone.mjs. Test the generated surfaces, not just the map.
import assert from "node:assert/strict";
import * as T from "../three.module.js";
import * as passage from "../tsinor.js";
import {springEnclosure} from "../landscape.js";

for(const mobile of [true,false]){
  const world=passage.create(mobile);
  const walls=world.scene.children.filter(m=>m.name.startsWith("Limestone "));
  const ray=new T.Raycaster();
  ray.ray.direction.set(0,1,0);ray.far=200;
  walls[0].material.side=T.DoubleSide;
  let samples=0;
  for(const [u,v] of Object.values(passage.trails).flat()){
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      const x=u*104+i*10,z=v*104+j*10;
      const p=passage.begin(0,{x,z});
      if(p.x!==x||p.z!==z)continue;
      const floor=z<0?520+Math.max(0,-z-52)*.136:0;
      ray.ray.origin.set(x,floor-24,z);
      const hits=ray.intersectObjects(walls,false).map(h=>h.distance-24);
      assert(hits.length>=2&&hits[0]<13&&hits.at(-1)>72,"Open shell "+[x,z]);
      assert(!hits.some(y=>y>13&&y<72),"Intrusion "+[x,z]);
      samples++;
    }
  }
  assert(samples>5000);
  for(let y=0;y<=520;y+=4){
    world.pose({x:0,z:0,rope:y},0,1,1.7,1);
    ray.ray.origin.copy(world.camera.position);
    ray.far=8;
    for(let k=0;k<12;k++){
      ray.ray.direction.set(Math.sin(k*Math.PI/6),0,Math.cos(k*Math.PI/6));
      assert.equal(ray.intersectObjects(walls,false).length,0,"Rope clearance "+y);
    }
  }
  const group=new T.Group(),colliders=[];
  springEnclosure(group,(x,z,w,d,yaw,kind,min,max)=>colliders.push({x,z,w,d,min,max}),mobile);
  const spring=group.getObjectByName("Gihon spring fortification");
  spring.material.side=T.DoubleSide;
  ray.far=45;ray.ray.direction.set(0,1,0);
  for(let x=-114;x<=30;x+=3)for(let z=-18;z<=18;z+=3){
    const hit=colliders.some(c=>c.min<60&&c.max>0&&Math.abs(x-c.x)<c.w/2+13&&Math.abs(z-c.z)<c.d/2+13);
    if(!z)assert(!hit,"Spring approach "+x);
    if(hit)continue;
    ray.ray.origin.set(x,15,z);
    assert.equal(ray.intersectObject(spring).length,0,"Spring clearance "+[x,z]);
  }
  console.log(mobile?"mobile":"desktop",samples,"samples, shaft and spring clear");
}
