import * as north from "./north.js?v=3.25.0";
// Playable west bank only. The full basin remains available to the renderer.
import * as basin from './rift.js?v=3.17.0';
export * from './rift.js?v=3.17.0';
export function midstream(z){
 const b=basin.banks(Math.min(10290,z));
 return (b.left+b.right)*.5;
}
export function outside(x,z,pad=0){
 if(z< -3720+pad)return z<north.end+pad||x< -3720+pad||x>north.eastLimit(z)-pad;
 return basin.outside(x,z,pad)||(x>16000&&x>midstream(z)-pad);
}
export function confine(p){
 if(p.z< -3720&&p.x<=north.eastLimit(p.z)+40){p.z=Math.max(p.z,north.end);p.x=Math.max(-3720,Math.min(p.x,north.eastLimit(p.z)));return}
 basin.confine(p);
 if(p.x>16000)p.x=Math.min(p.x,midstream(p.z));
}
