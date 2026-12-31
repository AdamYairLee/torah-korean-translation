// Count outstanding WebGL submissions, not time spent in the simulation.
// Never block the render thread waiting for completion. The current pose and
// combat still advance on every tick if both GPU slots are occupied.
export function battleQueue(gl){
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
  // A lost context or broken sync implementation must not lock the display.
  if(gl.isContextLost?.()||performance.now()-last>1500){failOpen();return true}
  return false;
 }
 function submitted(){
  if(!active)return;
  const token=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(!token){failOpen();return}
  pending.push(token);last=performance.now();
  // The browser already flushes WebGL at the end of each animation callback.
 }
 return {ready,submitted,reset}
}
