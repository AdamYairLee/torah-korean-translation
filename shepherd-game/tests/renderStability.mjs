// Run the shipped r166 upload cache in the order used by WebGLRenderer.
// Exercise a moving skinned actor, a CPU-skinned surface and pooled instances.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const r=readFileSync(new URL('../three.module.js',import.meta.url),'utf8');
const render=r.slice(r.indexOf('this.render = function ( scene, camera ) {',r.indexOf("class WebGLRenderer")),r.indexOf('shadowMap.render( shadowsArray, scene, camera );')+48);
const steps=[...render.matchAll(/this.info.render.frame \+\+|projectObject\( scene, camera|shadowMap.render\( shadowsArray/g)].map(m=>m[0]);
assert.equal(steps.length,3);
const factory=new Function(r.slice(r.indexOf('function WebGLObjects('),r.indexOf('class DepthTexture extends Texture'))+';return WebGLObjects')();
for(const interval of [1,3,7,12]){
 const info={render:{frame:0}};
 let frame=0,pose=-1,vertex=-1,buffer=-1,stale=0,calls=0;
 const surface={geometry:{}},instances={geometry:{},isInstancedMesh:true,hasEventListener:()=>true};
 const hero={geometry:{},isSkinnedMesh:true,skeleton:{update(){pose=frame;calls++}}};
 const cache=factory({}, {get:(o,g)=>g,update(g){if(g===surface.geometry)vertex=frame}}, {update(){buffer=frame}},info);
 for(frame=1;frame<=120;frame++){
  for(const step of steps){
   if(step.startsWith('this.'))info.render.frame++;
   else if(step.startsWith('project')||(frame-1)%interval===0){
     cache.update(hero);cache.update(surface);cache.update(instances);
   }
  }
  if(pose!==frame||vertex!==frame||buffer!==frame)stale++;
 }
 console.log({interval,calls,stale});
 assert.equal(stale,0);assert.equal(calls,120);
}

import * as T from '../three.module.js';
import {finishTerrain} from '../strata.js';
for(const mobile of [false,true])for(const region of ['central','east','north']){
 const mat=new T.MeshStandardMaterial();
 finishTerrain(mat,mobile,region);
 const shader={...T.ShaderLib.standard,uniforms:{}};
 mat.onBeforeCompile(shader);
 const f=shader.fragmentShader;
 assert.doesNotMatch(f,/BED_LIMIT|DETAIL_LIMIT/);
 assert(f.includes('fwidth(plane)'));
 assert(f.includes('smoothstep(110.,'+(mobile?'382.':'524.')+',dist)'));
 assert(f.includes('lamina=seamPhase*broad'));
 assert(f.includes('thread=fine>0.?fine*sin('));
 assert(f.includes('fine=bedding*(1.-smoothstep(.7,3.4,pixelSpan))'));
}
