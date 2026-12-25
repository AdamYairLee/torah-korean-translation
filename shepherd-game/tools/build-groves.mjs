// Run in shepherd-game with meshoptimizer 0.24, Playwright and Chromium.
// Bake paired full / simplified trees and their cutout impostors with the
// same seed. Only crown sprigs are cards. Wood is a swept, fluted mesh.
import {MeshoptEncoder as enc} from 'meshoptimizer';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import * as T from '../three.module.js';
import {seed} from '../limestone.js';
import fs from 'node:fs';
const V=(...p)=>new T.Vector3(...p),tau=Math.PI*2;
function tree(id,low){
 const salt=id>=2,r=seed(1829+id*29),leaf=seed(719+id),p=[],idx=[],outline=[];
 const turn=a=>V(Math.cos(a),0,Math.sin(a));
 function add(v,c,u=0,w=0){p.push([v.x,v.y,v.z,c.r,c.g,c.b,u,w]);return p.length-1}
 function strip(i,j,k,l){idx.push(i,k,j,j,k,l)}
 function wood(path,r0,r1){
  const curve=new T.CatmullRomCurve3(path),n=low?path.length-1:path.length*2-2,sides=low?4:r0>3?9:5;
  const spine=curve.getPoints(n),frame=curve.computeFrenetFrames(n,false);
  const off=p.length;
  for(let i=0;i<=n;i++){
   const t=i/n,rad=r1+(r0-r1)*(1-t)**1.32;
   if(i)outline.push([spine[i-1].x,spine[i-1].y,spine[i].x,spine[i].y,rad*2]);
   for(let k=0;k<sides;k++){
    const a=k*tau/sides+.23*t,f=rad*(1+.12*Math.sin(3*a+i*.37));
    const v=spine[i].clone().addScaledVector(frame.normals[i],f*Math.cos(a)).addScaledVector(frame.binormals[i],f*Math.sin(a));
    const c=new T.Color(salt?0x876951:0x826049).multiplyScalar((.66+.22*Math.cos(a*3)+.23*t)*(.57+.43*T.MathUtils.smoothstep(v.y,0,15)));
    const j=add(v,c,.016,.016),b=off+i*sides+(k+1)%sides;
    if(i)strip(j-sides,b-sides,j,b);
   }
  }
 }
 function spray(o,a,w,h,slope){
  const across=turn(a),up=turn(a+1.57).multiplyScalar(Math.sin(slope)).setY(Math.cos(slope));
  const tint=new T.Color(salt?0x546e4b:0x636931).lerp(new T.Color(salt?0x889758:0xa69a49),leaf()*.54);
  tint.multiplyScalar(.61+leaf()*.43+(o.y/(salt?92:132))*.26);
  outline.push([o.x,o.y,w,h,slope,tint.getStyle()]);
  const n=low?1:2;
  for(let j=0;j<=n;j++)for(let k=0;k<2;k++){
   const v=j/n,q=o.clone().addScaledVector(across,w*(k-.5)).addScaledVector(up,h*(v-.5));
   q.y+=Math.sin(Math.PI*v)*h*.13;
   const i=add(q,tint.clone().multiplyScalar(.65+.47*v),.055+.89*k,.055+.89*v);
   if(k&&j)strip(i-3,i-2,i-1,i);
  }
 }
 const top=V((r()-.5)*17,salt?7:id?32:39,(r()-.5)*14);
 if(!salt)for(let j=0;j<5;j++){
  const d=turn(1.26*j);
  wood([V(0,12,0),d.clone().multiplyScalar(5).setY(3),d.clone().multiplyScalar(14).setY(-5)],3.5,.7);
 }
 if(!salt)wood([V(0,-10,0),V(0,4,0),V(top.x-2,top.y*.59,1),top.clone().add(V(0,3,0))],8.1,4.8);
 for(let i=0;i<(salt?9:7);i++){
  const a=i*2.4+r()*.48,axis=turn(a),dist=salt?10+r()*31:25+r()*61;
  const root=salt?axis.clone().multiplyScalar(r()*9).setY(-6):top.clone().add(V(0,-5*r(),0));
  const end=root.clone().addScaledVector(axis,dist).setY(salt?94-1.28*dist+21*r():105-.19*dist+9*r()-(id?10:0));
  const joint=root.clone().lerp(end,.53).addScaledVector(turn(a+1.5),r()*28-14);
  joint.y+=salt?8:r()*23-16;
  wood([root,root.clone().lerp(joint,.55).addScaledVector(axis,-4),joint,joint.clone().lerp(end,.48).addScaledVector(axis,4),end],salt?2.3:4.35,.39);
  for(let j=0;j<5;j++){
   const b=a+(j-2)*1.05+r()*.49;
   const base=joint.clone().lerp(end,j/5);
   const tip=base.clone().addScaledVector(turn(b),salt?9+13*r():13+19*r());
   tip.y=salt?base.y+6+r()*21:end.y+6+r()*11;
   const fork=base.clone().lerp(tip,.54).addScaledVector(turn(b+1.4),13*r()-6);
   fork.y+=salt?5:-4;
   if(!low||j%2===0)wood([base,fork,tip],salt?.98:1.55,.28);
   for(let k=0;k<(low?3:7);k++){
    const theta=k*2.399+b,point=tip.clone().addScaledVector(turn(theta),leaf()*(salt?12:15));
    point.y+=9*leaf()-5;
    const scale=(low?1.37:1)*(.78+leaf()*.49);
    spray(point,theta,scale*(salt?21:29),scale*(salt?33:18),salt?.09+leaf()*.84:.24+leaf()*1.22);
   }
  }
 }
 return {p,idx,outline};
}
await enc.ready;
const chunks=[],art=[];
for(let i=0;i<4;i++)for(const low of [false,true]){
 const {p,idx,outline}=tree(i,low);
 if(!low)art.push(outline);
 const bytes=Buffer.alloc(p.length*12);
 p.forEach((v,j)=>{
  for(let k=0;k<3;k++)bytes.writeInt16LE(Math.round(v[k]*64),j*12+2*k);
  for(let k=3;k<8;k++)bytes[j*12+k+3]=Math.min(255,Math.round(v[k]*255));
 });
 const v=enc.encodeVertexBuffer(bytes,p.length,12),f=enc.encodeIndexBuffer(new Uint32Array(idx),idx.length,4);
 chunks.push(new Uint32Array([p.length,idx.length,v.length,f.length]),v,f);
}
fs.writeFileSync('assets/models/groves335.bin',Buffer.concat(chunks.map(c=>Buffer.from(c.buffer,c.byteOffset,c.byteLength))));
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
try{
const images=await (await browser.newPage()).evaluate(shapes=>{
 let state=123;const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const output=[],canvas=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c.getContext('2d')};
 for(let s=0;s<2;s++){
  const g=canvas(256);
  g.fillStyle='white';g.fillRect(0,245,11,11);
  // Fine dangling sprays vs. sparse compound leaves. Leave gaps between
  // branchlets so mip-filtered crowns read as foliage in backlight.
  for(let j=0;j<(s?16:28);j++){
   const offset=(random()-.5)*170;
   const y0=s?45+random()*29:210;
   const x0=s?128+offset*.56:128+offset*.18;
   const x1=128+offset*(s?1.06:1.15),y1=s?115+random()*116:29+random()*126;
   const bow=(random()-.5)*68;
   g.strokeStyle='#aba083';g.lineWidth=s?1.72:1.48;
   g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(x0+bow,.5*(y0+y1),x1,y1);g.stroke();
   for(let k=0;k<24;k++){
    const t=.08+.91*random(),x=x0+2*t*(1-t)*bow+t*t*(x1-x0),y=y0+t*(y1-y0);
    const side=k%2?1:-1;
    const len=s?6+random()*15:7+random()*14;
    const value=155+random()*99;
    g.fillStyle='rgb('+[value,value,value*.9].join(',')+')';
    if(s){
     g.beginPath();g.ellipse(x+side*2,y,1.2+random()*.72,len*.63,side*.28+random()*.41,0,Math.PI*2);g.fill();
    }else for(let q=1;q<6;q++){
     g.beginPath();g.ellipse(x+side*q*len*.18,y-q*1.58+random()*4,1.6+random(),1.36,side+random(),0,Math.PI*2);g.fill();
    }
   }
  }
  output.push(g.canvas.toDataURL('image/webp',.97));
 }
 const atlas=canvas(512);
 shapes.forEach((sh,i)=>{
  atlas.save();atlas.translate(i%2*256+128,Math.floor(i/2)*256+210);atlas.scale(1,-1);
  for(const [x,y,b,c,w,tone] of sh){
   if(!tone){atlas.strokeStyle='#533e2e';atlas.lineWidth=w;atlas.beginPath();atlas.moveTo(x,y);atlas.lineTo(b,c);atlas.stroke();continue}
   atlas.fillStyle=tone;
   for(let j=0;j<28;j++){
    const a=random()*6.28,h=Math.sqrt(random());
    atlas.beginPath();atlas.ellipse(x+b*.43*h*Math.cos(a),y+c*.4*h*Math.sin(a),2.6,i<2?1.7:3.2,w*.35,0,6.29);atlas.fill();
   }
  }
  atlas.restore();
 });
 output.push(atlas.canvas.toDataURL('image/webp',.94));return output;
},art);
images.forEach((s,i)=>fs.writeFileSync('assets/terrain/'+['acacia','tamarisk','groves'][i]+'335.webp',Buffer.from(s.split(',')[1],'base64')));
}finally{await browser.close()}
