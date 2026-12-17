// Run with node shepherd-game/tests/walk.mjs. Use the shipped GLB skeletons
// and skinned geometry, omitting only texture decoding in headless Node.
import {GLTFLoader} from "../GLTFLoader.js";
import * as t from "../three.module.js";
import {readFileSync} from "node:fs";
import {human} from "../town.js";
import assert from "node:assert/strict";

globalThis.self = globalThis;
globalThis.Image = class {
  height = 1;
  set src(value) { queueMicrotask(() => this.onload()); }
};
globalThis.createImageBitmap = async () => ({width:1,height:1});
const source = readFileSync(new URL("../game.js", import.meta.url), "utf8");
const inPlace = new Function("t",source.slice(source.indexOf("function inPlaceCitizenWalk"),
  source.indexOf("function addCityCitizen"))+"return inPlaceCitizenWalk;")(t);
const clearance = Number(source.match(/const CITIZEN_CLEARANCE = (\d+)/)[1]);
for (const platform of ["", "mobile/"]) {
  for (const file of ["city_boy1_walk_game.glb","city_girl2_walk_game.glb"]) {
    const bytes = readFileSync(new URL("../assets/models/"+platform+file,import.meta.url));
    const {scene:model,animations} = await new GLTFLoader().parseAsync(
      bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),"");
    model.updateMatrixWorld(true);
    model.scale.setScalar((file.includes("boy")?human.man:human.woman) / new t.Box3().setFromObject(model).getSize(new t.Vector3()).y);
    model.updateMatrixWorld(true);
    const box = new t.Box3().setFromObject(model), center = box.getCenter(new t.Vector3());
    model.position.set(-center.x,-box.min.y,-center.z);
    const original = animations[0];
    const walk = inPlace(original,model);
    const track = clip => clip.tracks.find(tr=>tr.name==="Hip.position");
    assert(Math.abs(track(original).values.at(-2)-track(original).values[1])>1);
    const mixer = new t.AnimationMixer(model);
    mixer.clipAction(walk).play();
    let radius = 0;
    for(let j=0;j<60;j++){
      mixer.setTime(walk.duration*j/60);
      model.updateMatrixWorld(true);
      const head=model.getObjectByName("Head").getWorldPosition(new t.Vector3());
      const neck=model.getObjectByName("NeckTwist01").getWorldPosition(new t.Vector3());
      assert(Math.abs(Math.atan2(head.z-neck.z,head.y-neck.y))<.11);
      model.traverse(mesh=>{
        if (!mesh.isSkinnedMesh) return;
        const p = new t.Vector3();
        for(let k=0;k<mesh.geometry.attributes.position.count;k++){
          mesh.getVertexPosition(k,p).applyMatrix4(mesh.matrixWorld);
          radius = Math.max(radius, Math.sqrt(p.x*p.x+p.z*p.z));
        }
      });
    }
    console.log(platform+file, "max radius",radius.toFixed(2));
    assert(radius>15 && radius<=clearance);
  }
}

// Both versions of the avatar should loop immediately, at the same depth
// through a walk/run transition. Check the actual asset, not just a sample.
const david=readFileSync(new URL("../davidModel.js",import.meta.url),"utf8");
const prepare=new Function("T","rig",david.slice(david.indexOf("const prepareLoopingClip ="),
  david.indexOf("const clips = gltf.animations"))+"return prepareLoopingClip;");
for(const platform of ["","mobile/"]){
  const file=platform+"david_animated_optimized.glb";
  const data=readFileSync(new URL("../assets/models/"+file,import.meta.url));
  const model=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),"");
  const Hip=model.scene.getObjectByName("Hip");
  for(const animation of model.animations){
    const clip=prepare(t,{Hip})(animation,true);
    for(const track of clip.tracks){
      assert.equal(track.times[0],0);
      assert(track.values.every(Number.isFinite));
      if(track.name==="Hip.position"){
        for(let j=1;j<track.values.length;j+=3)assert(Math.abs(track.values[j]-Hip.position.y)<.0001);
      }
      if(track.name.endsWith(".quaternion")){
        const q=new t.Quaternion().fromArray(track.values).normalize();
        const end=new t.Quaternion().fromArray(track.values,track.values.length-4).normalize();
        assert(q.angleTo(end)<.001);
      }
    }
    console.log("In-place cycle",file,animation.name,clip.duration);
  }
}
