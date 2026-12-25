// North = -Z. A playable interpretation of the extant stonework at el-Burnat.
// The identification with Joshua is traditional, not a settled excavation result.
import * as T from './three.module.js';
import {altarSite,pillowSite} from './north.js?v=3.33.0';
import {seed,outcrops,limestone} from './limestone.js?v=3.4.0';
import {ground} from './geography.js?v=3.33.0';

export function landmarks(scene,collide,mobile){
 const stone=limestone(mobile),sites=[];
 function site(loc,label,yaw,radius){
   const group=new T.Group(),height=ground(loc.x,loc.z);
   group.position.set(loc.x,height,loc.z);group.rotation.y=yaw;group.name=label;
   const dark=[],detail=outcrops(seed(568)),base=outcrops(seed(331)),c=Math.cos(yaw),s=Math.sin(yaw);
   function block(x,z,w,d,top){
     dark.push([x,z,w,d]);
     collide(loc.x+c*x+s*z,loc.z-s*x+c*z,w,d,yaw,'rough-altar',height-12,height+top);
   }
   function finish(){
     const lod=new T.LOD();
     for(const [batch,dist] of [[detail,0],[base,radius*4]]){
       const g=batch.geometry(),col=g.attributes.color;
       for(let i=0;i<col.count;i++){
         const v=col.getX(i)*.35+col.getY(i)*.65;
         col.setXYZ(i,v*1.015,v,v*.947);
       }
       const m=new T.Mesh(g,stone);m.receiveShadow=true;m.castShadow=!dist;
       lod.addLevel(m,dist,.14);
     }
     // Fade contact at the foot of each course, even under diffuse skies.
     const verts=[],alpha=[],idx=[];
     for(const [x,z,w,d] of dark){
       for(const scale of [.41,.72]){
         for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
           verts.push(x+w*a*scale,.19,z+d*b*scale);
           alpha.push(.094,.074,.057,scale<.5?.48:0);
         }
       }
       const k=alpha.length/4-8;
       idx.push(k,k+1,k+2,k,k+2,k+3);
       for(let j=0;j<4;j++){
         const a=k+j,b=k+(j+1)%4;
         idx.push(a,a+4,b,b,a+4,b+4);
       }
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
     g.setAttribute('color',new T.Float32BufferAttribute(alpha,4));g.setIndex(idx);
     const shadow=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide}));
     shadow.material.forceSinglePass=true;lod.levels[0].object.add(shadow);
     group.add(lod);scene.add(group);group.visible=false;
     sites.push({group,radius,label});
   }
   return {block,finish,base,detail};
 }
 const rand=seed(6833);
 {
   const {block,finish,base,detail}=site(altarSite,'예호슈아의 제단 (전승지)',-Math.atan(37.5/45),172);
   function rubble(x,y,z,w,h,d,shade=.34){
     detail.rock(x,y,z,w,h,d,shade*(.68+.68*rand()),mobile?6:8,mobile?3:4,.55+rand()*.21,-500);
   }
   // Missing courses, shadowed footings and a transverse partition in the open fill.
   function wall(x,z,length,width,height,across,loss=0){
     const at=(u,v)=>[x+(across?u:v),z+(across?v:u)];
     const parts=Math.round(length/10.4);
     for(let i=0;i<parts;i++){
       const u=length*((i+.5)/parts-.5),[a,b]=at(u,0);
       const cap=height*(.90+.1*rand()-loss*Math.exp(-((i/parts-.23)**2)*13));
       const w=length/parts*.74,d=width*.6;
       base.rock(a,cap*.44-1,b,across?w:d,cap*.59+2,across?d:w,.29,6,3,.47,-500);
       for(let y=-2;y<cap-1;){
          const h=Math.min(3+rand()*3,cap-y),rows=width>10?2:1;
          for(let k=0;k<rows;k++){
             const [cx,cz]=at(u+rand()*4.4-2.2,(k-(rows-1)*.5)*width/rows);
             const rx=w*(.86+.22*rand()),rz=d*1.19/rows;
             rubble(cx,y+h*.47,cz,across?rx:rz,.71*h+.35,across?rz:rx,.25+.12*y/height);
          }
          y+=h;
       }
     }
     block(x,z,across?length:width,across?width:length,height*.87);
   }
   for(const k of [-1,1]){
     wall(0,k*30,90,15,27,true,k>0?.31:.17);
     wall(k*37.5,0,49,15,26,false,k<0?.46:.16);
     wall(k*49,0,83,10,12,false,.39);
     wall(k*34,43,40,10,11,true,.54);
     wall(k*54,75,62,8,8,false,.76);
     wall(k*40,105,33,8,6,true,.62);
   }
   wall(0,-41,96,9,11,true,.43);wall(0,0,48,10,21,false,.35);
   for(let i=0;i<174;i++){
     const x=rand()*126-63,z=rand()*164-50,inside=Math.abs(x)<32&&Math.abs(z)<28;
     if(!inside&&Math.abs(x)<16)continue;
     const r=inside?3+rand()*5:1+rand()**2*5;
     rubble(x,inside?2+rand()*4:-.5,z,r,.68*r,r*.91,.26);
   }
   // The broad ramp rises towards the northeast, between the two ruined yards.
   for(let j=0;j<14;j++){
     const z=39+j*5,h=26*(1-j/14);
     block(0,z,23,5,h);
     base.rock(0,h*.45-1,z,13,h*.55+1,4.8,.34,6,3,.48,-500);
     for(let k=-1;k<=1;k++){
       rubble(k*8,h-2,z,5.2,2.35,3.9,.41);
       if(k)rubble(k*9,h*.39-1,z,4.7,h*.48+1.5,4,.27);
     }
   }
   for(let i=0;i<215;i++){
     const x=rand()*144-72,z=rand()*166-52;
     if(Math.abs(x)<16&&z>32)continue;
     const r=.58+rand()**3*2.1;rubble(x,.04,z,r*1.36,.63*r,r,.22+.19*rand());
   }
   finish();
 }
 {
   // Bereshit Rabbah 68:11, twelve-stone reading. The exact layout is illustrative.
   const {block,finish,base,detail}=site(pillowSite,'야아코브의 돌베개',-.18,123);
   function pillow(x,z,w,h,d){
     for(const b of [detail,base])b.rock(x,h*.33,z,w,h*.69,d,.41+rand()*.09,b===base?7:16,b===base?4:9,.52+rand()*.24,-500);
     block(x,z,w*1.7,d*1.7,h);
   }
   pillow(0,1,11,6,7);
   for(let j=0;j<11;j++){
     const a=(j-5)*.405,r=19+rand()*3.7;
     pillow(1.12*r*Math.sin(a),-r*Math.cos(a),4.6+rand()*1.6,4.6+4.6*rand(),4+rand()*1.8);
   }
   finish();
 }
 return {
   near(p){for(const {group,radius,label} of sites)if(group.position.distanceToSquared(p)<radius*radius)return label},
   frame(p){for(const {group,radius} of sites)group.visible=group.position.distanceToSquared(p)<(radius*12)**2}
 };
}
