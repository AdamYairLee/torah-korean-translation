// Node regression checks for the stand, target, compact gear and mobile shader.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import * as T from "../three.module.js";
import {lamp,oilJar,strawButt,festiveLinen} from "../artisan.js";
import {polishEdges} from "../edges.js";
const asset=p=>readFileSync(new URL("../"+p,import.meta.url));
function finite(m){
  m.traverse(c=>{
    if(!c.geometry)return;
    const g=c.geometry;
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
    assert(g.index.array.every(i=>i<g.attributes.position.count));
    g.computeBoundingSphere();
    assert(Number.isFinite(g.boundingSphere.radius));
  });
}
const near=lamp(new T.Group(),true),other=lamp(new T.Group());
finite(near);
assert(near.userData.campTorch);
assert.equal(near.children[0].geometry,other.children[0].geometry);
near.userData.setDetail(false);finite(near);
assert(near.children[0].geometry.index.count<other.children[0].geometry.index.count/5);
near.userData.setDetail(true);
assert.equal(near.children[0].geometry,other.children[0].geometry);
const jar=oilJar();finite(jar);
const jarSize=new T.Box3().setFromObject(jar).getSize(new T.Vector3());
assert(jarSize.y===22 && jarSize.x<17);
T.TextureLoader.prototype.load=path=>{
  const bytes=asset(path);assert.equal(bytes.toString("ascii",8,12),"WEBP");
  return new T.Texture();
};
const board=strawButt(),second=strawButt();
finite(board);
assert.equal(board.children.length,2);
assert.equal(board.children[1].geometry,second.children[1].geometry);
assert.equal(board.children[1].material,second.children[1].material);
const point=new T.Vector3(0,108,210);
board.updateMatrixWorld();
const hit=new T.Raycaster(point,new T.Vector3(0,0,-1)).intersectObject(board,true)[0];
assert(hit && hit.object===board.children[1] && Math.abs(hit.distance-210)<.01);
const total={};
for(const kind of ["staff","waist_club"]){
  const buf=asset("assets/models/mobile/david_"+kind+"_313.glb");
  assert.equal(buf.readUInt32LE(8),buf.length);
  const j=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)));
  const prim=j.meshes[0].primitives[0],a=j.accessors[prim.indices];
  const index=28+buf.readUInt32LE(12)+j.bufferViews[a.bufferView].byteOffset;
  assert.equal(a.componentType,5123);
  for(let i=0;i<a.count;i++)assert(buf.readUInt16LE(index+2*i)<j.accessors[prim.attributes.POSITION].count);
  total[kind]=a.count/3;
}
assert(total.staff+total.waist_club<19000);
const src=asset("game.js").toString(),start=src.indexOf("function $e()"),end=src.indexOf("let to;",start);
const state={},costume=[],hud=new Function("mt","ut","t","hudValue","Re","e","showWeaponCharge","window",src.slice(start,end)+";return $e;")(
  {player:{userData:{setFinery:b=>costume.push(b)}}},state,T,()=>{},()=>{},()=>({style:{}}),()=>{},{});
for(const n of [499999.5,500000,500001,499999]){state.money=n;hud();}
assert.deepEqual(costume,[false,true,true,false]);
const body=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
const m=festiveLinen(body),shader={vertexShader:"#include <begin_vertex>",fragmentShader:"#include <map_fragment>",uniforms:{}};
m.onBeforeCompile(shader);
assert(shader.vertexShader.includes("cloth=")&&shader.fragmentShader.includes("braid"));
assert.notEqual(m,body.material);
let copies=0;
const r={autoClear:true,info:{autoReset:true},getDrawingBufferSize:v=>v.set(720,380),
 copyFramebufferToTexture(tex,p){copies++;assert(p.x>=0&&p.y>=0&&tex.image.width*tex.image.height<=65536);},
 render(){assert(!this.autoClear&&!this.info.autoReset);}};
const cam=new T.PerspectiveCamera(60,1,.1,500);
body.position.z=-60;
assert(polishEdges(r,cam,body,{}));assert(r.autoClear&&r.info.autoReset);
for(const budget of [{mobileThermalTier:1},{mobileThermalPressure:2},{mobileRenderCostMs:24},{slowFrameFor:1}])
  assert(!polishEdges(r,cam,body,budget));
body.position.x=200;
assert(!polishEdges(r,cam,body,{}));
assert.equal(copies,1);
console.log("Finite lamp LOD and jar, aligned target, mobile equipment, wardrobe threshold and edge filter passed",total);
