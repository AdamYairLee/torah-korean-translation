import * as north from "./north.js?v=3.33.0";
import * as basin from "./rift.js?v=3.17.0";
import {banks,waterLevel,seam} from "./jordan.js?v=3.26.0";
import {ground} from "./geography.js?v=3.33.0";
export * from "./rift.js?v=3.17.0";
export {banks,waterLevel};
export function midstream(z){
 const b=banks(Math.min(10290,z));
 return (b.left+b.right)*.5;
}
export function shore(x,z){
 if(z>=seam)return basin.shore(x,z);
 const b=banks(z);return Math.max(b.left-x,x-b.right);
}
export function floor(x,z){return z<seam?ground(x,z):basin.floor(x,z)}
export function depth(x,z){
 if(z>=seam)return basin.depth(x,z);
 if(north.inHarod(x,z))return Math.max(0,north.surfaceY(x,z)-ground(x,z));
 if(x<8490||shore(x,z)>40)return 0;
 return Math.max(0,waterLevel(z)-ground(x,z));
}
export function outside(x,z,pad=0){
 if(z<seam)return z<north.end+pad||x< -3720+pad||x>north.eastLimit(z)-pad;
 return x< -3720+pad||x>midstream(z)-pad||z>11320-pad||(z>3720-pad&&x<3880+pad);
}
export function confine(p){
 p.z=Math.max(north.end,Math.min(p.z,p.x<3880?3720:11320));
 p.x=Math.max(-3720,Math.min(p.x,midstream(p.z)));
}
