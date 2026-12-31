import * as T from './three.module.js';
// Local combat coordinates are a rigid translation of the walking map. The
// two Jordan crossings turn east, so that advancing means crossing the deck.
export function theatrePoint(site,stage,inlet){
 if(site===3){
  if(stage===1||stage===2){
   const b=stage===1?{x:9396,z:-30840,halfLength:288,halfWidth:96}:inlet;
   return [b.x,b.z,-Math.PI/2,b.halfWidth-12,b.halfLength-12]
  }
  return [8503,-33075,0,42,160]
 }
 if(site===2)return [[1525,-10935],[1430,-16160],[7476,-25900],[4710,-26320]][stage];
 if(site===1)return [[5100,1860],[5300,3440],[5420,5210],[5370,5660]][stage];
 if(site===4)return [5250,4270];
 return stage===2?[1480,2340]:[-400,3390,Math.PI/2]
}
export function warLand(env,sim){
 const camera=new T.PerspectiveCamera(),origin=new T.Vector3(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0);
 const {s}=sim;
 let current=-1,across=false;
 // Samples come from the same collision surface as te(). Interpolate within
 // a cell, memoize only the cells touched by movement and the shockwave.
 const rows=161,heights=new Float32Array(rows*rows),unit=16;
 const raw=(x,z)=>env.ground(origin.x+(across?across*z:x),origin.z+(across?-across*x:z))-origin.y;
 function corner(i,j){
  const slot=i+j*rows;
  if(!Number.isFinite(heights[slot]))heights[slot]=raw((i-80)*unit,(j-80)*unit);
  return heights[slot]
 }
 function floor(x,z){
  const a=x/unit+80,b=z/unit+80,u=Math.floor(a),v=Math.floor(b);
  if(u<0||v<0||u>=160||v>=160)return raw(x,z);
  return ((1-a+u)*corner(u,v)+(a-u)*corner(u+1,v))*(1-b+v)+((1-a+u)*corner(u,v+1)+(a-u)*corner(u+1,v+1))*(b-v)
 }
 const hidden=[];
 function locate(){
  if(current===s.stage)return;
  current=s.stage;
  const [x,z,angle=0]=theatrePoint(s.site,current,env.inlet);
  across=Math.sign(angle);turn.setFromAxisAngle(up,angle);
  origin.set(x,env.ground(x,z),z);heights.fill(NaN);
  env.stream(origin,across);
  for(const item of env.hide)if(item?.visible&&item.parent){hidden.push(item);item.visible=false}
 }
 function draw(render,cam){
  camera.projectionMatrix.copy(cam.projectionMatrix);camera.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  camera.near=cam.near;camera.far=cam.far;camera.fov=cam.fov;camera.aspect=cam.aspect;
  camera.position.copy(cam.position).applyQuaternion(turn).add(origin);
  camera.quaternion.multiplyQuaternions(turn,cam.quaternion);
  camera.updateMatrixWorld();
  env.renderTerrain(camera);
 }
 return {locate,floor,draw,origin,close(){for(const item of hidden)item.visible=true;env.restoreTerrain()}}
}
