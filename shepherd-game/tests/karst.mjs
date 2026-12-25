import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {readFileSync} from 'node:fs';
import {MeshoptDecoder} from '../meshopt_decoder.module.js';
import {unpack} from '../karst.js';
import {carve,create,begin,trails} from '../tsinor.js';
await MeshoptDecoder.ready;
for(const lo of [false,true]){
  const buf=readFileSync(new URL('../assets/terrain/shaft-334-'+(lo?'lo':'hi')+'.bin',import.meta.url));
  const bytes=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length);
  assert.throws(()=>unpack(bytes,MeshoptDecoder,!lo));
  const baked=unpack(bytes,MeshoptDecoder,lo),ref=carve(new T.Scene(),lo);
  const w=create(lo,baked),s=w.scene,p=begin(0,null,()=>.61);
  const walls=s.children.filter(c=>c.name.startsWith("Limestone "));
  assert.equal(walls.length,ref.length);
  const point=ref[0].geometry.attributes.position.array;
  const actual=walls[0].geometry.attributes.position.array;
  assert.equal(point.length,actual.length);
  for(let j=0;j<point.length;j++)assert(Math.abs(point[j]-actual[j])<=.03126);
  for(let k=0;k<walls.length;k++){
    assert.equal(walls[k].name,ref[k].name);
    const a=walls[k].geometry.index.array,b=ref[k].geometry.index.array;
    assert.equal(a.length,b.length);
    for(let i=0;i<a.length;i+=3){
      const j=a[i]===b[i]?0:a[i]===b[i+1]?1:2;
      for(let n=0;n<3;n++)assert.equal(a[i+n],b[i+(n+j)%3]);
    }
  }
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0),0,200);
  for(const m of walls)m.material.side=T.DoubleSide;
  let hits=0;
  for(const [u,v] of Object.values(trails).flat()){
    for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
      const x=u*104+i*8,z=v*104+j*8;
      const step=begin(0,{x,z});
      if(step.x!==x||step.z!==z)continue;
      const y=z<0?520+Math.max(0,-z-52)*.136:0;
      ray.ray.origin.set(x,y-24,z);
      const ys=ray.intersectObjects(walls,false).map(h=>h.distance-24);
      assert(ys.length>=2&&ys[0]<13&&ys.at(-1)>72&&!ys.some(h=>h>13&&h<72));
      hits++;
    }
  }
  const rain=s.getObjectByName('Shaft dust'),pool=s.getObjectByName('Spring rill');
  assert.equal(rain.geometry.attributes.position.count,lo?104:260);
  const count=s.children.length;
  for(let k=0;k<10;k++){
    Object.assign(p,{x:-684,z:825,jar:k});
    w.pose(p,Math.PI,-.35,1.77,k*.17,.9);
    assert(s.getObjectByName('Cistern jar').visible);
    assert(pool.geometry.drawRange.count>0&&w.inWater(p));
    assert(!w.inWater({x:0,z:-220}));
  }
  for(let k=0;k<=520;k+=4){
    p.rope=k;w.pose(p,0,1,1.76,k*.11);
    assert(!s.getObjectByName('Cistern jar').visible);
    ray.ray.origin.copy(w.camera.position);ray.far=8;
    for(let j=0;j<12;j++){
      ray.ray.direction.set(Math.sin(Math.PI*j/6),0,Math.cos(Math.PI*j/6));
      assert(!ray.intersectObjects(walls,false).length);
    }
  }
  assert.equal(s.children.length,count);
  console.log(lo?'mobile':'PC',hits,'clearances, 1572 rope rays, 10 jars, bed contact and compressed geometry passed');
}
