// Scene-linear colour until the presentation pass. HUD and map stay at
// native CSS resolution. No temporal colour history or whole-frame smear.
import * as T from './three.module.js';
const vertex=`varying vec2 coord;
void main(){coord=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const bright=`varying vec2 coord;
uniform sampler2D picture,depthImage;
uniform vec2 stepSize,planes;
uniform vec3 solar;
// Store directional haze in the spare alpha of the existing bloom pass.
// A continuous depth gate avoids a hard mountain silhouette.
float air(vec2 p){
 float z=texture2D(depthImage,p).x;
 float d=planes.x*planes.y/(planes.y-z*(planes.y-planes.x));
 return smoothstep(440.,2850.,d);
}
float shafts(){
 if(solar.z<=0.)return 0.;
 vec2 ray=solar.xy-coord,axis=ray*vec2(stepSize.y/stepSize.x,1.);
 float cone=exp(-dot(axis,axis)*4.6);
 if(cone<.018)return 0.;
 #ifdef SMALL
 const int samples=3;
 #else
 const int samples=8;
 #endif
 float sum=0.;
 for(int j=0;j<samples;j++)sum+=air(coord+ray*((float(j)+.5)*.86/float(samples)));
 return cone*sum/float(samples);
}
vec3 hot(vec2 p){
 vec3 c=texture2D(picture,p).rgb;
 float y=dot(c,vec3(.26,.6,.14));
 return min(c,vec3(5.))*smoothstep(1.18,2.62,y);
}
void main(){
 vec2 v=stepSize*1.2;
 gl_FragColor=vec4(.25*(hot(coord+v)+hot(coord-v)+hot(coord+vec2(v.x,-v.y))+hot(coord+vec2(-v.x,v.y))),shafts());
}`;
const finish=`varying vec2 coord;
uniform sampler2D picture,depthImage,lights;
uniform vec2 stepSize,planes;
uniform vec3 solar;
uniform float focus,adapt,grade,glow;
uniform mat4 previousClip;
uniform bool pan;
float value(vec3 c){float y=dot(c,vec3(.23,.67,.1));return y/(.34+y);}
vec3 readAt(vec2 p){return texture2D(picture,p).rgb;}
// Contrast-gated FXAA. Reject bright/dark outliers on thin wires.
vec3 edges(vec2 p,vec3 c){
 vec2 d=stepSize;
 float a=value(readAt(p-d)),b=value(readAt(p+vec2(d.x,-d.y)));
 float e=value(readAt(p+vec2(-d.x,d.y))),f=value(readAt(p+d)),m=value(c);
 float lo=min(m,min(min(a,b),min(e,f))),hi=max(m,max(max(a,b),max(e,f)));
 if(hi-lo<max(.053,hi*.154))return c;
 vec2 dir=vec2(e+f-a-b,a+e-b-f);
 dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.034+.034*(a+b+e+f)),vec2(-4.),vec2(4.))*d;
 vec3 pair=.5*(readAt(p+dir*.16667)+readAt(p-dir*.16667));
 #ifndef SMALL
 vec3 wide=pair*.5+.25*(readAt(p-dir*.5)+readAt(p+dir*.5));
 float y=value(wide);if(y>=lo&&y<=hi)pair=wide;
 #endif
 return mix(c,pair,.76);
}
float rangeAt(float z){return planes.x*planes.y/(planes.y-z*(planes.y-planes.x));}
void main(){
 vec2 uv=coord;
 vec3 colour=edges(uv,readAt(uv));
 #ifndef NATIVE
 if(focus>0. || pan){
   float z=texture2D(depthImage,uv).x;
   float dist=rangeAt(z);
   if(focus>0.){
    float blur=smoothstep(.33,1.4,abs(1.-dist/focus));
    if(blur>.025){
     vec2 px=stepSize*blur*2.15;
     vec3 sum=colour*2.;float w=2.;
     for(int j=0;j<6;j++){
      float a=float(j)*2.39996;
      vec2 q=uv+px*vec2(sin(a),cos(a))*(.62+.089*float(j));
      float other=rangeAt(texture2D(depthImage,q).x);
      float weight=smoothstep(.28,.83,other/dist);
      w+=weight;sum+=readAt(q)*weight;
     }
     colour=mix(colour,sum/w,blur*.81);
    }
   }
   #ifndef SMALL
   if(pan){
    vec4 last=previousClip*vec4(uv*2.-1.,z*2.-1.,1.);
    vec2 dp=.5*(last.xy/max(.01,last.w)+1.)-uv;
    float speed=length(dp/stepSize);
    if(last.w>0.&&speed>1.3&&speed<48.){
     dp*=min(1.,3.4/speed);
     colour=mix(colour,.5*(readAt(uv+dp*.46)+readAt(uv-dp*.46)),.32);
    }
   }
   #endif
 }
 float scatter=0.;
 if(glow>0.){
   vec2 o=stepSize*5.;
   vec4 shaftLight=texture2D(lights,uv);
   vec3 halo=shaftLight.rgb*2.;
   halo+=texture2D(lights,uv+o).rgb+texture2D(lights,uv-o).rgb;
   o.y=-o.y;halo+=texture2D(lights,uv+o).rgb+texture2D(lights,uv-o).rgb;
   colour+=halo*(glow/6.);
   if(solar.z>0.){
     float horizon=smoothstep(315.,1540.,rangeAt(texture2D(depthImage,uv).x));
     scatter=shaftLight.a*horizon;
   }
 }
 // Occlusion is evaluated against the real sky depth, never through walls.
 if(solar.z>0.){
   vec2 ray=uv-solar.xy;ray.x*=stepSize.y/stepSize.x;
   float sky=step(.999995,texture2D(depthImage,solar.xy).x);
   float light=sky*solar.z*(.042*exp(-dot(ray,ray)*46.)+.052*exp(-abs(ray.y)*138.-abs(ray.x)*7.));
   colour+=vec3(1.,.67,.3)*light+vec3(.043,.031,.017)*scatter*sky*solar.z;
 }
 colour*=adapt;
 float lum=dot(colour,vec3(.2126,.7152,.0722));
 colour*=mix(vec3(.975,1.,1.041),vec3(1.035,1.003,.966),smoothstep(.05,.63,lum))*grade+vec3(1.-grade);
 gl_FragColor=vec4(colour,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #else
 gl_FragColor=vec4(colour,1.);
 #endif
}`;
export function followPivot(data,p,dt,enabled){
 const prev=data.trackingPivot??=p.clone();
 if(!enabled||prev.distanceToSquared(p)>80**2)prev.copy(p);
 else prev.lerp(p,1-Math.exp(-19*dt));
 return prev;
}
export function cinema(renderer,mobile){
 const hdr=!!renderer.extensions.has('EXT_color_buffer_float');
 const frame=hdr?new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)}):null;
 const light=hdr?new T.WebGLRenderTarget(1,1,{depthBuffer:false}):null;
 const size=new T.Vector2(),sun=new T.Vector3(),projection=new T.Matrix4(),previous=new T.Matrix4(),inverse=new T.Matrix4();
 const params={picture:null,lights:light?.texture,depthImage:frame?.depthTexture,solar:new T.Vector3(),stepSize:new T.Vector2(),
   planes:new T.Vector2(),focus:0,adapt:1,grade:.65,glow:0,pan:false,previousClip:new T.Matrix4()};
 const uniforms=Object.fromEntries(Object.entries(params).map(([k,value])=>[k,{value}]));
 const shape=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const screen=new T.OrthographicCamera(-1,1,1,-1,0,1);
 function pass(fragment,tone){
  const m=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,depthTest:false,depthWrite:false,
    toneMapped:tone,defines:{...(mobile?{SMALL:1}:{}),...(!hdr?{NATIVE:1}:{})}});
  const obj=new T.Mesh(shape,m);obj.frustumCulled=false;
  const scene=new T.Scene();scene.add(obj);return scene;
 }
 const extract=pass(bright,false),display=pass(finish,hdr);
 let copy=null,prior=null,dark=0,failed=false;
 function resize(){
   renderer.getDrawingBufferSize(size);
   const {x:w,y:h}=size;
   params.stepSize.set(1/w,1/h);
   if(frame){
     frame.setSize(w,h);const div=mobile?6:4;light.setSize(Math.ceil(w/div),Math.ceil(h/div));
     uniforms.picture.value=frame.texture;
   }else if(!copy||copy.image.width!==w||copy.image.height!==h){
     copy?.dispose();copy=new T.FramebufferTexture(w,h);copy.minFilter=copy.magFilter=T.LinearFilter;
     uniforms.picture.value=copy;
   }
 }
 function warm(compile){
   if(failed)return compile();
   resize();
   try{
    renderer.compile(display,screen);
    if(frame){renderer.setRenderTarget(light);renderer.compile(extract,screen);renderer.setRenderTarget(frame)}
    return compile();
   }finally{renderer.setRenderTarget(null)}
 }
 function draw(scene,camera,state,dt){
   if(failed||state.shop){prior=null;return renderer.render(scene,camera)}
   const reset=renderer.info.autoReset;
   try{
    resize();
    const cut=prior!==camera;
    const enabled=!state.hot,cinematic=enabled&&state.cinematic&&!state.aim;
    const focus=cinematic?Math.max(80,state.focus||220):0;
    dark+=((state.cave?1:0)-dark)*(1-Math.exp(-dt*(state.cave?2.5:4.6)));
    uniforms.adapt.value=state.cave?.79+.36*dark:1.+.145*dark;
    uniforms.focus.value=focus;
    uniforms.grade.value=cinematic?.94:.62;
    params.planes.set(camera.near,camera.far);
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    uniforms.pan.value=!!(!mobile&&!cut&&enabled&&!state.aim&&!state.cave&&state.blur&&dt<.049);
    if(uniforms.pan.value)params.previousClip.multiplyMatrices(previous,inverse.copy(projection).invert());
    prior=camera;previous.copy(projection);
    params.solar.set(0,0,0);
    if(enabled&&!state.cave&&!state.aim&&state.sun?.y>.07){
      sun.copy(state.sun).normalize().transformDirection(camera.matrixWorldInverse);
      if(sun.z<-.94){
        const strength=T.MathUtils.smoothstep(-sun.z,.94,.996);
        sun.applyMatrix4(camera.projectionMatrix);
        if(Math.abs(sun.x)<.94&&Math.abs(sun.y)<.94)params.solar.set(.5+.5*sun.x,.5+.5*sun.y,strength);
      }
    }
    uniforms.glow.value=enabled?(state.cave?.089:cinematic?.082:mobile?.042:.057):0;
    renderer.setRenderTarget(frame);renderer.render(scene,camera);
    renderer.info.autoReset=false;
    if(!frame)renderer.copyFramebufferToTexture(copy);
    else if(enabled){renderer.setRenderTarget(light);renderer.render(extract,screen)}
    renderer.setRenderTarget(null);renderer.render(display,screen);
   }catch(err){
    failed=true;renderer.setRenderTarget(null);console.warn('Camera effects unavailable',err);renderer.render(scene,camera);
   }finally{renderer.info.autoReset=reset}
 }
 return {draw,warm,hdr,uniforms};
}
