import * as Lake from "./kinneret.js?v=3.42.4";
import * as north from "./north.js?v=3.42.4";
import * as basin from "./rift.js?v=3.40.0";
import {banks,waterLevel,seam} from "./jordan.js?v=3.42.0";
import {ground} from "./geography.js?v=3.42.0";
export * from "./rift.js?v=3.40.0";
export {banks,waterLevel};
export function midstream(z){
 const b=banks(Math.min(23500,z));
 return (b.left+b.right)*.5;
}
export function shore(x,z){
 if(z< -31100)return Lake.distance(x,z);
 if(z>=seam)return basin.shore(x,z);
 const b=banks(z);return Math.max(b.left-x,x-b.right);
}
export const bridgeY=waterLevel(Lake.bridge.z);
export function floor(x,z){
 if(z>=seam)return basin.floor(x,z);
 const y=ground(x,z);
 if(!Lake.onBridge(x,z))return y;
 const b=Lake.nearestBridge(z),scale=b.halfLength/Lake.bridge.halfLength;
 return Math.max(y,(b===Lake.bridge?bridgeY:Lake.surface)+scale*Lake.deckRise((x-b.x)/scale));
}
export function depth(x,z){
 if(z>=seam)return basin.depth(x,z);
 if(north.inHarod(x,z))return Math.max(0,north.surfaceY(x,z)-ground(x,z));
 if(Lake.onBridge(x,z))return 0;
 if(z< -31100)return Lake.distance(x,z)>45?0:Math.max(0,Lake.surface-ground(x,z));
 if(x<8490||shore(x,z)>40)return 0;
 return Math.max(0,waterLevel(z)-ground(x,z));
}
export function outside(x,z,pad=0){
 if(z< -29600){const [l,r]=Lake.range(z,midstream(z));return z<north.end+pad||x<l+pad||x>r-pad}
 if(z<seam)return z<north.end+pad||x< -3720+pad||x>north.eastLimit(z)-pad;
 return x< -3720+pad||x>midstream(z)-pad||z>basin.southLimit-pad||(z>3720-pad&&x<3880+pad);
}
export function confine(p,previousX,previousZ){
 p.z=Math.max(north.end,Math.min(p.z,p.x<3880?3720:basin.southLimit));
 if(p.z< -29600){
  const [l,r]=Lake.range(p.z,midstream(p.z));
  if(p.x>=l&&p.x<=r)return;
  // A knockback or a ledge snap must never sweep a player sideways to
  // the shore. Prefer undoing just the north/south part of that step.
  if(Number.isFinite(previousZ)&&Number.isFinite(previousX)&&!outside(previousX,previousZ)){
   p.z=previousZ;
   if(outside(p.x,p.z))p.x=previousX;
  }else if(p.x<l&&p.z<Lake.cliff.z&&p.x>=-3720){
   p.z=Lake.cliff.z;
  }else p.x=Math.max(l,Math.min(r,p.x));
  return;
 }
 p.x=Math.max(-3720,Math.min(p.x,midstream(p.z)));
}
// Convert only the in-memory copy of a pre-valley save. Do not rescale
// the city, camps in the north, or the player's inventory and progress.
export function restoreValley(record){
 if(!record||record.valleyRevision)return record;
 const r=JSON.parse(JSON.stringify(record));
 const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 function convert(p){
  if(!p||!Number.isFinite(+p.x)||!Number.isFinite(+p.z))return;
  const x=+p.x,z=+p.z;
  if(x<=3800||z< -25900)return;
  const bend=219*Math.sin(.00117*z)+108*Math.sin(.00305*z)+39*Math.sin(.0073*z);
  const down=-3800-z,u=ease((down-1300)/26300),wet=ease((z-350)/2190);
  const oldNorth=18420-(18420-9380)*u+bend*(1-ease((down-24800)/2800));
  const oldSouth=18420+328*Math.sin(z*.00135)+147*Math.sin(z*.0035)+65*Math.sin(z*.0063)+wet*(446+238*Math.cos(z*.00127));
  const oldMid=oldSouth+(oldNorth-oldSouth)*ease(down/1360);
  const oldRadius=z< -3800?166:135+2075*wet;
  // Stretch the old shoreline, leaving the western road in place.
  if(z>580)p.z=z+(z-580)*(23500-10290)/(10290-580)*ease((x-oldMid+oldRadius+3800)/3800);
  const row=banks(p.z),mid=midstream(p.z);
  const oldBank=oldMid-oldRadius;
  p.x=x>oldBank?row.left+(mid-row.left)*Math.min(1,(x-oldBank)/oldRadius):
    3800+(x-3800)/(oldBank-3800)*(row.left-3800);
  if(z< -23100)p.x+=(x-p.x)*ease((-z-23100)/2800);
  // Preserve local offsets inside the unchanged Jericho ruins.
  const ruins=1-ease((Math.hypot((x-16600)/493,(z-50)/422)-1.14)/.79);
  p.x+=ruins*(x-8950-p.x);
  p.x=Math.min(mid-3,Math.max(p.z>3720?3880:3800,p.x));
  delete p.floor;
 }
 for(const p of [r.player,r.camelFollower,r.flock?.pin,...(Array.isArray(r.sheep)?r.sheep:[])])convert(p);
 for(const p of [r.goal,r.flock?.nightWatch?.camp])if(p?.z>=-3800)convert(p);
 r.valleyRevision=1;r.reprojected=true;
 return r;
}
