// On normal devices let the CPU prepare one frame while the GPU draws
// another. If an unfinished image is already older than four 60 Hz frames,
// stop queuing a second stale pose. Never wait synchronously on the driver.
export function battleQueue(gl,now=()=>performance.now()){
 let active=!!(gl?.fenceSync&&gl.clientWaitSync&&gl.deleteSync);
 const pending=[];
 let limit=2,fast=0,last=0;
 function retire(){gl.deleteSync(pending.shift().token)}
 function reset(){
  while(pending.length)retire();
  limit=2;fast=0
 }
 function failOpen(){
  reset();active=false;
 }
 function ready(){
  if(!active)return true;
  const t=now();
  while(pending.length){
   const {token,at}=pending[0];
   const flag=gl.clientWaitSync(token,0,0);
   if(flag===gl.TIMEOUT_EXPIRED){
    // A delayed callback alone isn't evidence of a busy GPU. Require
    // the driver to confirm that the old submission is still pending.
    if(t-at>72){limit=1;fast=0}
    break
   }
   if(flag===gl.WAIT_FAILED){failOpen();return true}
   retire();
   if(limit===1){
    fast=t-at<48?fast+1:0;
    if(fast>=6){limit=2;fast=0}
   }
  }
  if(pending.length<limit)return true;
  if(gl.isContextLost?.()){reset();return false}
  // A driver that never signals must not freeze the display forever.
  // Keep tracking subsequent frames even after a very long delay.
  if(t-last>1500){while(pending.length>=limit)retire();return true}
  return false;
 }
 function submitted(){
  if(!active)return;
  const token=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(!token){failOpen();return}
  last=now();pending.push({token,at:last});
 }
 return {ready,submitted,reset}
}
