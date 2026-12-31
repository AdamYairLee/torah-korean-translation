// Cache only the stationary landscape pass, never an actor or a HUD frame.
// Copy colour AND depth at the real drawing-buffer size. The default WebGL
// framebuffer retains the renderer's normal tone mapping and colour space.
export function backdrop(renderer){
 const gl=renderer.getContext(),canvas=renderer.domElement;
 const buffer=gl.FRAMEBUFFER,read=gl.READ_FRAMEBUFFER,draw=gl.DRAW_FRAMEBUFFER;
 let fb,color,depth,w=0,h=0,valid=false,stamp='',checked=false,blocked=!gl.blitFramebuffer;
 const matrix=new Float64Array(32);
 const stats={copies:0,hits:0};
 function release(){
  valid=false;
  if(fb){gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(color);gl.deleteRenderbuffer(depth)}
  fb=color=depth=null
 }
 const reset=()=>{valid=checked=false;fb=color=depth=null;blocked=!gl.blitFramebuffer};
 canvas.addEventListener('webglcontextrestored',reset);
 function allocate(){
  release();
  const bits=gl.getParameter(gl.DEPTH_BITS),stencil=gl.getParameter(gl.STENCIL_BITS);
  if(bits!==24||gl.getParameter(gl.SAMPLES)>0||stencil!==0){blocked=true;return}
  w=gl.drawingBufferWidth;h=gl.drawingBufferHeight;
  if(!w||!h||w*h>2600000)return;
  fb=gl.createFramebuffer();
  gl.bindFramebuffer(buffer,fb);
  const attach=(format,slot)=>{
   const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
   gl.renderbufferStorage(gl.RENDERBUFFER,format,w,h);
   gl.framebufferRenderbuffer(buffer,slot,gl.RENDERBUFFER,rb);return rb
  };
  color=attach(gl.RGBA8,gl.COLOR_ATTACHMENT0);
  depth=attach(gl.DEPTH24_STENCIL8,gl.DEPTH_STENCIL_ATTACHMENT);
  blocked=gl.checkFramebufferStatus(buffer)!==gl.FRAMEBUFFER_COMPLETE;
  gl.bindRenderbuffer(gl.RENDERBUFFER,null);gl.bindFramebuffer(buffer,null);
  if(blocked)release()
 }
 function transfer(source,dest){
  gl.bindFramebuffer(read,source);gl.bindFramebuffer(draw,dest);
  gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
  gl.bindFramebuffer(buffer,null)
 }
 return {stats,close(){canvas.removeEventListener('webglcontextrestored',reset);release()},
  pass(camera,revision,render){
   if(camera.userData.travel||blocked||renderer.getRenderTarget()||renderer.getScissorTest()||gl.isContextLost()){
    valid=false;return render()
   }
   if(!fb||gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)allocate();
   if(!fb)return render();
   let same=valid&&stamp===revision;
   const a=camera.matrixWorld.elements,b=camera.projectionMatrix.elements;
   for(let i=0;i<16;i++){
    if(matrix[i]!==a[i]||matrix[i+16]!==b[i])same=false;
    matrix[i]=a[i];matrix[i+16]=b[i]
   }
   // A composited, non-preserved canvas may defer clearing until the first
   // draw. Force that clear before restoring the underlying surface.
   if(same){renderer.clear();transfer(fb,null);stats.hits++;return}
   valid=false;const frame=renderer.info.render.frame;render();
   if(frame===renderer.info.render.frame)return;
   transfer(null,fb);stats.copies++;
   // A few implementations use an unpacked default depth buffer.
   // Disable reuse on an incompatible framebuffer instead of showing
   // stale colours or losing the depth test on the following frame.
   if(!checked){
    checked=true;
    if(gl.getError()!==gl.NO_ERROR){blocked=true;release();return}
   }
   stamp=revision;valid=true
  }}
}

// Only for the lake's static PC pass. The cone up to the far plane is
// contained within the box of the eye and its four far corners. Keep all
// near features, vegetation and the two cells that mask the shoreline.
// Invisible streamed ground beyond this box cannot alter the cached pixels.
export function lakeStamp(camera,cells,roots,half,point){
 const eye=camera.position;
 let left=eye.x,right=left,back=eye.z,front=back;
 for(let x=-1;x<=1;x+=2)for(let y=-1;y<=1;y+=2){
  point.set(x,y,1).unproject(camera);
  left=Math.min(left,point.x);right=Math.max(right,point.x);
  back=Math.min(back,point.z);front=Math.max(front,point.z)
 }
 let signature=String(roots-cells.size);
 const margin=half+96;
 for(const [key,tile] of cells){
  if(!tile.detail&&key!==1404&&key!==1504&&(
    tile.x<left-margin||tile.x>right+margin||tile.z<back-margin||tile.z>front+margin))continue;
  signature+=':'+tile.obj.geometry.id+(tile.obj.visible?'v':'h')+(tile.detail?.visible?'d':'')
 }
 return signature
}
