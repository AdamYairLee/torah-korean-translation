// Resolve only a small patch of the displayed image. The DOM and aiming
// overlays never pass through this filter. No extra world or depth pass.
import * as T from "./three.module.js";
const point=new T.Vector3(),size=new T.Vector2(),corner=new T.Vector2();
let patch;
function makePatch(w){
  const tex=new T.FramebufferTexture(w,w);
  tex.minFilter=tex.magFilter=T.LinearFilter;
  const uniforms={imagePatch:{value:tex},quad:{value:new T.Vector4()},pixel:{value:1/w}};
  const scene=new T.Scene(),camera=new T.Camera();
  const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms,
    vertexShader:`
      uniform vec4 quad;
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=vec4((quad.xy+uv*quad.zw)*2.-1.,0.,1.);
      }`,
    fragmentShader:`
      uniform sampler2D imagePatch;
      uniform float pixel;
      varying vec2 v;
      float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
      void main(){
        vec3 c=texture2D(imagePatch,v).rgb;
        vec2 d=vec2(pixel,0.);
        float e=luma(texture2D(imagePatch,v+d).rgb), w=luma(texture2D(imagePatch,v-d).rgb);
        float n=luma(texture2D(imagePatch,v+d.yx).rgb), s=luma(texture2D(imagePatch,v-d.yx).rgb);
        float lo=min(min(e,w),min(n,s)),hi=max(max(e,w),max(n,s));
        vec2 edge=vec2(s-n,e-w);
        float strength=max(abs(edge.x),abs(edge.y));
        if(strength>max(.052,.14*hi)){
          vec2 stepUV=edge*(pixel*.76/strength);
          vec3 along=.5*(texture2D(imagePatch,v+stepUV).rgb+texture2D(imagePatch,v-stepUV).rgb);
          float limit=smoothstep(.052,.22,hi-lo);
          float border=0.5-max(abs(v.x-.5),abs(v.y-.5));
          c=mix(c,along,.74*limit*smoothstep(.01,.09,border));
        }
        gl_FragColor=vec4(c,1.);
      }`});
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1),material);
  mesh.frustumCulled=false;
  scene.add(mesh);
  return {tex,w,uniforms,scene,camera,mesh};
}
export function polishEdges(renderer,camera,player,budget){
  if(budget.mobileThermalTier>0 || budget.mobileThermalPressure>1 ||
    budget.slowFrameFor>.5 || budget.mobileRenderCostMs>22 || !renderer.copyFramebufferToTexture)return false;
  renderer.getDrawingBufferSize(size);
  point.copy(player.position).project(camera);
  if(Math.abs(point.x)>1 || Math.abs(point.y)>1 || Math.abs(point.z)>1)return false;
  // Keep allocations stable during camera motion and cap copy cost at 256 KiB.
  const w=Math.min(256,Math.floor(Math.min(size.x,size.y)/32)*16);
  if(w<80)return false;
  if(!patch || patch.w!==w){
    patch?.tex.dispose();patch?.mesh.geometry.dispose();patch?.mesh.material.dispose();
    patch=makePatch(w);
  }
  const x=Math.round(T.MathUtils.clamp((point.x+1)*size.x*.5-w*.5,0,size.x-w));
  const y=Math.round(T.MathUtils.clamp((point.y+1)*size.y*.5-w*.5,0,size.y-w));
  patch.uniforms.quad.value.set(x/size.x,y/size.y,w/size.x,w/size.y);
  renderer.copyFramebufferToTexture(patch.tex,corner.set(x,y));
  const clear=renderer.autoClear,reset=renderer.info.autoReset;
  renderer.autoClear=false;renderer.info.autoReset=false;
  try{renderer.render(patch.scene,patch.camera);}
  finally{renderer.autoClear=clear;renderer.info.autoReset=reset;}
  return true;
}
