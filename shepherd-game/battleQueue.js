// Count outstanding WebGL submissions, not time spent in the simulation.
// Never block the render thread waiting for completion. The current pose and
// combat still advance on every tick if both GPU slots are occupied.
export function battleQueue(gl,now=()=>performance.now()){
 let active=!!(gl?.fenceSync&&gl.clientWaitSync&&gl.deleteSync);
 const pending=[];
 let last=0;
 function reset(){
  while(pending.length)gl.deleteSync(pending.shift());
 }
 function failOpen(){
  reset();active=false;
 }
 function ready(){
  if(!active)return true;
  while(pending.length){
   const flag=gl.clientWaitSync(pending[0],0,0);
   if(flag===gl.TIMEOUT_EXPIRED)break;
   if(flag===gl.WAIT_FAILED){failOpen();return true}
   gl.deleteSync(pending.shift())
  }
  if(pending.length<2)return true;
  // A delayed fence is not a driver failure. Older builds stopped
  // pacing for the entire battle after just one long frame. On timeout
  // retire one token and let one fresh frame through, then resume pacing.
  if(gl.isContextLost?.()){reset();return false}
  if(now()-last>1500){gl.deleteSync(pending.shift());return true}
  return false;
 }
 function submitted(){
  if(!active)return;
  const token=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(!token){failOpen();return}
  pending.push(token);last=now();
  // The browser already flushes WebGL at the end of each animation callback.
 }
 return {ready,submitted,reset}
}
