import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import '../daylight.js?v=3.31.0';
import {cutStone,reliefOf,stoneFinish} from '../masonry.js?v=3.31.0';
import {roofGoods} from '../architecture.js?v=3.31.0';
import {buildVista} from '../geography.js?v=3.31.0';
for(const paved of [false,true]){
 const base=cutStone(256,paved), relief=reliefOf(base);
 assert.equal(cutStone(256,paved),base);
 assert.equal(relief.format,T.RGFormat);
 assert.equal(relief.image.data.length,256*256*2);
 for(const texture of [base,relief]){
   assert(texture.generateMipmaps);
   const n=texture===base?4:2;
   for(let i=0;i<n;i++){
     const values=new Set(texture.image.data.filter((x,j)=>j%n===i));
     assert(values.size>10);
   }
 }
}
const houses=Array.from({length:36},(_,j)=>({x:j*90,z:0,width:180,depth:138,
 rotation:.17,ground:16,height:109,doorDirection:.17,doorX:j*90,doorZ:71,sill:16}));
const cost=[];
for(const mobile of [false,true]){
 const material=new T.MeshStandardMaterial(),shader={...T.ShaderLib.standard,uniforms:{}};
 stoneFinish(material,mobile,true);material.onBeforeCompile(shader);
 assert.equal(shader.uniforms.cutDepth.value.image.width,mobile?512:1024);
 assert.equal(shader.fragmentShader.includes('eyeRay'),!mobile);
 assert(shader.fragmentShader.includes('indirectDiffuse*=cut.y'));
 const root=new T.Group(), update=roofGoods({houses,proceduralGroup:root},mobile);
 assert.equal(root.children.length,4);
 const buffers=root.children.map(m=>m.instanceMatrix);
 update({x:90,z:50},0);
 let triangles=0;
 for(const m of root.children){
   assert(m.isInstancedMesh&&m.frustumCulled&&m.visible&&m.count>0);
   const g=m.geometry;
   triangles+=m.count*(g.index?.count||g.attributes.position.count)/3;
   assert(Number.isFinite(m.boundingSphere.radius)&&m.boundingSphere.radius<1200);
   for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
 }
 cost.push(triangles);
 update({x:11000,z:530},1);
 assert(root.children.every(m=>!m.visible&&m.count===0));
 update({x:90,z:50},0);
 root.children.forEach((m,j)=>assert(m.visible&&m.instanceMatrix===buffers[j]));
}
assert(cost[1]<cost[0]);
const horizon=buildVista({userData:{},material:{},geometry:{}});
const q={...T.ShaderLib.basic,uniforms:{}};
const mat=horizon.children[0].material;
assert(mat.fog);mat.onBeforeCompile(q);
assert(q.fragmentShader.includes('riverAir')&&q.fragmentShader.includes('#include <fog_fragment>'));
assert(T.ShaderChunk.shadowmap_pars_fragment.includes('texelFetch(page'));
console.log('Height, AO, prop pooling, river fog, terrain shadows OK. Test prop triangles PC/mobile',cost);
// The optional URL changes only the terrain program, never the save.
globalThis.location={search:'?terrain=compat'};
const {finishTerrain}=await import('../strata.js?compat-test');
for(const mobile of [false,true])for(const region of ['east','north','central']){
  const mat=new T.MeshStandardMaterial(),s={...T.ShaderLib.standard,uniforms:{}};
  finishTerrain(mat,mobile,region);mat.onBeforeCompile(s);
  assert(s.fragmentShader.includes('#define SHEPHERD_COMPAT'));
  assert.equal(s.fragmentShader.match(/textureLod\(alluvium/g)?.length,6);
  assert(!s.fragmentShader.includes('textureGrad(alluvium'));
  assert(s.fragmentShader.includes('vec3(uv*.92+vec2(.39,.17),3.),groundMip)'));
}
