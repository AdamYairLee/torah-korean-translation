// Playable west bank only. The full basin remains available to the renderer.
import * as basin from './rift.js?v=3.17.0';
export * from './rift.js?v=3.17.0';
export function midstream(z){
 const b=basin.banks(Math.min(10290,z));
 return (b.left+b.right)*.5;
}
export function outside(x,z,pad=0){
 return basin.outside(x,z,pad)||(x>16000&&x>midstream(z)-pad);
}
export function confine(p){
 basin.confine(p);
 if(p.x>16000)p.x=Math.min(p.x,midstream(p.z));
}
