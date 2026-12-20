// Bound the lead by the *actual* view after the boom has hit a wall,
// lifted over terrain or travelled part way through a camera transition.
import {Vector3, MathUtils} from "./three.module.js";
const alternate=new Vector3(), delta=new Vector3(), focus=new Vector3();

export function frameDavid(camera,hero,pivot,yaw,clipBoom,heightOffset=0){
  const eye=camera.position;
  focus.copy(hero.position);
  focus.y+=heightOffset;
  // The 60-unit character needs room for his head and feet. When a wall
  // blocks the chase camera, test a steeper view on David's side of it.
  if(eye.distanceToSquared(focus)<82*82){
    for(const reach of [42,9]){
      alternate.set(focus.x-Math.sin(yaw)*reach,focus.y+98,focus.z-Math.cos(yaw)*reach);
      clipBoom(pivot,alternate);
      if(alternate.distanceToSquared(focus)>eye.distanceToSquared(focus))eye.copy(alternate);
      if(eye.distanceToSquared(focus)>=82*82)break;
    }
  }
  delta.subVectors(focus,eye);
  const distance=delta.length(),horizontal=Math.hypot(delta.x,delta.z);
  const half=MathUtils.degToRad(camera.fov*.5);
  const room=half-Math.asin(Math.min(1,35/Math.max(1,distance)))-.054;
  const lead=MathUtils.clamp(room,0,.238);
  // Rotate towards the horizon just enough to keep the path visible.
  // With the old fixed look-ahead, the torso crossed the lower edge.
  if(horizontal>.001 && lead>0){
    const pitch=Math.atan2(delta.y,horizontal);
    const lift=Math.min(lead,Math.max(0,-pitch*.65));
    focus.y=eye.y+horizontal*Math.tan(pitch+lift);
  }
  return focus;
}
