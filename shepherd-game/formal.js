import * as T from "./three.module.js";
import {mobileDavid} from "./mobileGraphics.js?v=3.16.0";

// One tile, generated on first fitting. Twining leaves and a rosette pick
// up highlights independently of the ground threads. UV (0,0) is plain silk.
const bolts=[];
export function brocade(small=false){
 if(bolts[+small])return bolts[+small];
 const n=small?128:256,size=n*n,albedo=new Uint8Array(4*size),bump=new Uint8Array(4*size);
 const height=new Float32Array(size);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const k=j*n+i,x=Math.abs(i/n-.5)*2,y=(j/n-.5)*2,r=Math.hypot(x,y);
   const vine=.61+.21*Math.cos(y*4.8),leaf=Math.sin(10*y);
   const rose=Math.abs(r-.25-.09*Math.cos(6*Math.atan2(y,x)))<.058||r<.095;
   const stem=Math.abs(x-vine)<.024||((x-vine-leaf*.105)/.085)**2+(Math.cos(y*10)/.88)**2<1;
   const border=Math.abs(x+.82*Math.abs(y)-.94)<.019;
   const thread=(i+j)%3===0?.09:0;
   const relief=rose||stem||border;
   const b=relief?246:r<.43?129:179;
   height[k]=(relief?.66:0)+thread;
   albedo.set([b-6,b-3,b+4,255],4*k);
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const k=j*n+i,h=height[k],u=height[j*n+(i+1)%n],v=height[((j+1)%n)*n+i];
   bump.set([128+102*(h-u),128+102*(h-v),255,255],4*k);
 }
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)albedo.set([255,255,255,255],4*((j+n)%n*n+(i+n)%n));
 function tile(bytes){
   const m=new T.DataTexture(bytes,n,n);m.wrapS=m.wrapT=T.RepeatWrapping;
   m.generateMipmaps=true;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.needsUpdate=true;return m;
 }
 const map=tile(albedo);map.colorSpace=T.SRGBColorSpace;
 return bolts[+small]={map,normalMap:tile(bump),normalScale:new T.Vector2(.52,.52),metalnessMap:map,metalness:.43};
}

// Cut in the neutral space of the player rig, then convert to the GLB's
// native scale (different on mobile). All panels share one draw and pose.
function cut(base,transform,silver,small){
 const pos=[],color=[],uv=[],bones=[],weights=[],indices=[];
 const rig=new Map(base.skeleton.bones.map((b,i)=>[b.name,i]));
 const ink=0x242633,lapel=0x393949,ivory=0xfff9ed,steel=0xc7ccdb,cloth=silver?steel:ink;
 const rgb=new T.Color(),segments=small?12:20;
 const torso=y=>y>=36?["Spine02"]:y>19?["Spine01","Spine02",(y-19)/17]:
    y>10?["Hip","Spine01",(y-10)/9]:["Hip"];
 function point(x,y,z,tint,[a,b=a,f=0],u=0,v=0,k=1){
   const j=pos.length/3;
   if(!rig.has(a)||!rig.has(b))throw Error("Unknown outfit joint "+a+" "+b);
   pos.push(x,y,z);rgb.setHex(tint).multiplyScalar(k);color.push(rgb.r,rgb.g,rgb.b);
   bones.push(rig.get(a),rig.get(b),0,0);weights.push(1-f,f,0,0);uv.push(u,v);
   return j;
 }
 function tube(rows,tint,count=segments,print=false,flute=0){
   for(let j=0;j<rows.length;j++){
     const [x,y,z,w,d,joint,shade=1]=rows[j];
     for(let i=0;i<=count;i++){
       const a=i*Math.PI*2/count,s=Math.sin(a),c=Math.cos(a);
       const fold=1+flute*(Math.cos(8*a+y*.035)+.3*Math.sin(5*a));
       const link=typeof joint==="function"?joint(s):joint||torso(y);
       const q=point(x+w*s*fold,y,z+d*c*fold,tint,link,print?i/count*(w>12?9:3):0,print?y/15:0,shade*(1+(fold-1)*2));
       if(i&&j){const m=q-count-1;indices.push(m-1,m,q,m-1,q,q-1);}
     }
   }
 }
 function patch(rows,tint){
   for(let j=0;j<rows.length;j++){
     const [a,b,y,z,v=z]=rows[j],q=point(a,y,z,tint,torso(y));
     point(b,y,v,tint,torso(y));
     if(j)indices.push(q-2,q-1,q,q-1,q+1,q);
   }
 }
 function stud(x,y,z,r,c,link=torso(y)){
   tube([[x,y-r,z,.12,.1,link],[x,y,z,r,r*.7,link],[x,y+r,z,.12,.1,link]],c,small?6:9);
 }
 // Double skirt follows the thigh on each side, tapering to a common belt.
 const skirt=y=>s=>["Hip",(s>0?"L":"R")+"_Thigh",Math.min(.94,(10-y)/30)*Math.min(1,Math.abs(s)*2+.2)];
 const coat=(silver?[-24,-23,-17,-7,2]:[.3,1,4]).map(y=>[0,y,3.4,21.2-y*.22,15.1-y*.1,skirt(y),y===-24||y===.3?.58:1]);
 coat.push([0,10,3,19,14],[0,18,3,17.5,13],[0,27,3,18.5,13.8],[0,37,3.2,20,14],
    [0,45,3,21,13.5],[0,49,3,20,12],[0,52,3,11,10],[0,53,3,6,7]);
 tube(coat,cloth,small?20:32,silver,.024);
 tube([[0,48,3,9,10],[0,51,3,11.3,11],[0,54,3,9.6,9.6],[0,55,3,8.6,9],[0,55,3,5,5]],ivory);
 tube([[0,52,3,7.6,8],[0,59,3,7.5,7.9,["NeckTwist02"]],[0,64,3,8.8,9.1,["Head"]]],0xba7140);
 patch([[-.3,.3,26,17.7],[-6,6,41,18],[-9,9,50,15.7],[-7,7,53,13.3]],ivory);
 if(!silver){
   patch([[0,.15,26,18.1],[-2.8,2.8,30,18.5],[-1.4,1.4,47,18.6]],0x12131e);
   patch([[-1.25,1.25,45,18.7],[-3.1,3.1,49,18.4],[-2.3,2.3,51,17]],0x171722);
 }
 for(const s of [-1,1]){
   patch([[s*.25,s*.5,23,17.7],[s*4.3,s*12,37,18.3,15.8],[s*6.4,s*15.6,44,17.8,13],
     [s*7,s*11.5,45.3,17.4,15],[s*7,s*14,46,17.3,13.6],[s*8.6,s*10,51.5,14.5,13.6]],silver?0x60606c:lapel);
   patch([[s*4.3,s*4.45,43.9,18.6],[s*1,s*8.6,50,17.7,16.3],[s*7,s*9.3,53,14.8,14.1]],ivory);
   if(!silver)patch([[s*7,s*15,9,17.2,13.1],[s*7,s*15,11,17.4,13.2]],lapel);
   const p=s===1?"L_":"R_",arm=p+"Upperarm",elbow=p+"Forearm",hand=p+"Hand",side=s===1?1:0;
   const sleeve=[[35,18,1,5.8,6,[elbow,hand,.32]],[34,21,1,6.6,6.6,[elbow]],[31,26,1,7,7,[elbow]],
     [28,31,.5,7,7.1,[arm,elbow,.57]],[26,35,1.9,7.9,7.3,[arm,elbow,.12]],[21.5,44,3,8,9,[arm]],
     [18,49,3.4,7.9,8.8,[arm,"Spine02",.26]],[17,51.6,3.6,6.1,6,[arm,"Spine02",.48]],[16,52.5,3.7,.2,.2,["Spine02"]]]
     .map(([x,y,z,...rest])=>[s*(x+side*1.8),y,z+side,...rest]);
   tube(sleeve,cloth,segments,silver,.019);
   const [x,,z]=sleeve[0];
   tube([[x+s,14.55,z,5.5,5.9,[elbow,hand,.55]],[x,19.5,z,5.8,5.9,[elbow,hand,.23]]],ivory);
   const thigh=p+"Thigh",leg=p+"Calf",foot=p+"Foot";
   const X=s*(15.6+side*1.3),Z=side?1.4:-1.4;
   const trousers=[[X,-48,Z,6.45,6.75,[leg,foot,.24]],[X,-44,Z,6.7,6.8,[leg]],[X-s,-36,2,7.2,7.3,[leg]],
     [X-2*s,-25,4,7,7,[leg]],[X-2*s,-21,4,7.6,7.6,[thigh,leg,.62]]];
   if(silver){
     tube(trousers,ivory,segments,false,.012);
     tube([[X-2*s,-23.6,4,7.6,7.8,[thigh,leg,.7]],[X-2*s,-16,4,8.4,8.7,[thigh]]],ink);
   }
   trousers.push([X-2*s,-16,4,8.5,9,[thigh,leg,.12]],[X-3*s,-4,4.5,9.1,9.9,[thigh]],[s*9,6,4,9.2,9.3,[thigh,"Hip",.52]],[s*8.5,12,4,8.6,9.2,["Hip"]]);
   if(!silver)tube(trousers,ink,segments,false,.021);
 }
 if(silver){
   tube([[0,12,3,19.6,14.6],[0,13,3,19.6,14.6],[0,17,3,18.6,14],[0,18,3,18.5,14]],0x242432,24);
   for(const y of [13,16.7])tube([[0,y,3,19.6,14.9],[0,y+.5,3,19.6,14.9]],0x93826a,24);
   for(const y of [3,9,21,26])for(const x of [-3,3])stud(x,y,17.4,1.14,0x373038);
 }else{
   for(const y of [13,21])stud(.1,y,17.3,1.2,0x6a6060);
   patch([[8,14,35,17.1,14.3],[8,14,36.4,17.2,14.4]],0x6a6268);
   patch([[8.6,13,36.3,17.1,14.5],[11.6,12,38.8,16.4,15.5]],ivory);
 }
 const barefoot=indices.length;
 for(const s of [-1,1]){
   const x=s>0?17:-15.7,z=s>0?1.4:-1.4,link=[s>0?"L_Foot":"R_Foot"];
   tube([[-58,4.4,.3,.3],[-58,4.4,7.8,13],[-56,4.4,8.1,13.5],[-55,4.5,7.95,13.3]].map(([y,u,w,d])=>[x,y,z+u,w,d,link]),0x19161b);
   tube([[-55.3,4.6,7.9,13.2],[-53,4.8,7.7,13],[-51,4.1,7.5,12.1],[-49,2.2,7.4,10],[-46,.25,7.2,8.3],[-44.8,0,7,7.4],[-45,0,5.2,5.4]].map(([y,u,w,d])=>[x,y,z+u,w,d,link]),0x2d2730);
   for(let j=0;j<3;j++){
     const y=-50+j*1.6,u=z+14.6-j*1.7;
     tube([[x,y,u,2.8,.59,link],[x,y+.62,u-.26,2.9,.48,link]],0x514854,6);
   }
 }
 const g=new T.BufferGeometry();
 for(const [attr,values,size] of [["position",pos,3],["color",color,3],["uv",uv,2],["skinWeight",weights,4]])
   g.setAttribute(attr,new T.Float32BufferAttribute(values,size));
 g.setAttribute("skinIndex",new T.Uint16BufferAttribute(bones,4));g.setIndex(indices);g.computeVertexNormals();
 g.applyMatrix4(transform.clone().invert());
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:silver?.48:.59,...(silver?brocade(small):{})});
 mat.userData.formal=true;
 const layer=new T.SkinnedMesh(g,mat);layer.name=silver?"SilverBekishe":"BlackSuit";
 layer.bind(base.skeleton,base.bindMatrix);layer.frustumCulled=false;layer.castShadow=layer.receiveShadow=true;
 base.add(layer);layer.updateWorldMatrix(true,false);
 return {layer,barefoot,update:small?mobileDavid(layer):null};
}
export function formalWardrobe(base,transform,small){
 const cache=new Map();let active;
 return {
   wear(id,bare){
     if(active)active.layer.visible=false;
     if(id<7){active=null;return;}
     if(!cache.has(id))cache.set(id,cut(base,transform,id===8,small));
     active=cache.get(id);active.layer.visible=true;
     const g=active.layer.geometry;
     g.setDrawRange(0,bare?active.barefoot:g.index.count);
   },
   update(){active?.update?.();}
 };
}
