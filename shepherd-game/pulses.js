// Fixed-size GPU storage for the common case. Longer volleys may borrow
// overflow slots. Return them as soon as their last visible frame ends.
import * as T from './three.module.js';
export function createImpacts(scene,mobile){
 const flashShape=new T.SphereGeometry(8,10,7),rimShape=new T.RingGeometry(4,7,24);
 const chipShape=new T.DodecahedronGeometry(1,0),transform=new T.Matrix4();
 const rubble=new T.IcosahedronGeometry(1,0),v=rubble.attributes.position;
 for(let j=0;j<v.count;j++){
   let x=v.getX(j),y=v.getY(j),z=v.getZ(j),w=1+.21*Math.sin(x*13+z*48+y*33);
   v.setXYZ(j,x*w,y*w*.65,z*w*.78)
 }
 rubble.computeVertexNormals();
 const grit=new T.MeshStandardMaterial({roughness:.93});
 const reserve=mobile?5:8,free=[],active=[],lines=[[],[]],live=new Set();
 const prewarm=scene.userData.prewarm??=[];
 function makeBurst(){
   const group=new T.Group(),base={transparent:true,depthWrite:false};
   const flash=new T.Mesh(flashShape,new T.MeshBasicMaterial(base));
   const rim=new T.Mesh(rimShape,new T.MeshBasicMaterial({...base,side:T.DoubleSide}));
   rim.material.forceSinglePass=true;rim.rotation.x=-Math.PI/2;
   const chips=new T.InstancedMesh(chipShape,new T.MeshBasicMaterial({transparent:true}),10);
   chips.name='Impact fragments';chips.instanceMatrix.setUsage(T.DynamicDrawUsage);
   chips.boundingSphere=new T.Sphere(new T.Vector3(),36);
   const gritMesh=new T.InstancedMesh(rubble,grit,10);
   gritMesh.boundingSphere=new T.Sphere(new T.Vector3(),66);
   for(let j=0;j<10;j++)gritMesh.setColorAt(j,new T.Color([0x7c6248,0xc09d71,0x937655,0x574835,0xbbac91][j%5]));
   group.add(flash,rim,chips,gritMesh);
   return {group,gritMesh,flash,rim,chips,stretch:new T.Matrix4(),age:0,radius:1,fall:0};
 }
 function pose(b){
   const {flash,rim,chips,age,fall}=b,f=age/.46;
   chips.visible=!b.stone;b.gritMesh.visible=b.stone;
   if(b.stone){
    flash.visible=rim.visible=false;
    for(let j=0;j<10;j++){
     const phi=b.angle+j*2.4,dist=(29+10*(j%5))*(1-Math.exp(-age*3))*.76;
     const u=age/(.27+.056*(j%5)),lift=Math.max(0,1-Math.abs(1-u*2)**2)*(5+j%4*3);
     const bounce=u<1?lift:Math.max(0,1-((u-1.18)/.18)**2)*1.5;
     const r=(j===0?3.9:.96+1.03*(j%3))*Math.min(1,Math.max(0,(.87-age)*4));
     transform.makeRotationZ(j+Math.min(age,.39)*(10+j)).multiply(b.stretch.makeScale(r,r*.78,r*.8));
     transform.setPosition(Math.cos(phi)*dist,bounce-.8+r*.42,Math.sin(phi)*dist);
     b.gritMesh.setMatrixAt(j,transform)
    }
    b.gritMesh.instanceMatrix.needsUpdate=true;return
   }
   flash.scale.setScalar(b.radius*(1+2.5*f));rim.scale.setScalar(1+5.5*f);
   flash.material.opacity=Math.max(0,1-1.35*f);rim.material.opacity=Math.max(0,.9-1.2*f);
   flash.visible=!b.strike&&flash.material.opacity>0;rim.visible=!b.strike&&rim.material.opacity>0;
   chips.material.opacity=1-f;
   for(let j=0;j<10;j++){
     const size=1.2+j%3*.5,a=j*Math.PI/5,d=(28+j%4*8)*age;
     if(b.strike){
       const reach=(b.crush?2.45:1.21)*d;
       transform.makeRotationZ(j*2.18+age*7).multiply(b.stretch.makeScale(size*.63,size*(b.crush?1.38:2.3),size*.55));
       transform.setPosition(Math.cos(a)*reach,1+((b.crush?66:32)+j%4*13)*age-4*fall,Math.sin(a)*reach);
     }else transform.makeScale(size,size,size).setPosition(Math.cos(a)*d,2+(18+j%3*9)*age-fall,Math.sin(a)*d);
     chips.setMatrixAt(j,transform);
   }
   chips.instanceMatrix.needsUpdate=true;
 }
 function burst(point,kind){
   const b=free.pop()||makeBurst();b.age=b.fall=0;b.radius=kind==='target'?1.5:1;
   b.stone=kind==="ground";b.angle=Math.random()*6.28;b.crush=kind==="crush";b.strike=b.crush||kind==="club";
   b.chips.boundingSphere.radius=b.crush?72:36;
   const color=b.crush?0xc19a6b:b.strike?0x75d6ff:kind==='target'?16766298:kind==='enemy'?16730930:14205851;
   for(const m of [b.chips,b.flash,b.rim])m.material.color.setHex(color);
   b.group.position.copy(point);pose(b);scene.add(b.group);active.push(b);
 }
 function frame(dt){
   for(let j=active.length-1;j>=0;j--){
     const b=active[j];b.fall+=70*b.age*dt;b.age+=dt;
     if(b.age<(b.stone?.87:.46)){pose(b);continue}
     scene.remove(b.group);active[j]=active[active.length-1];active.pop();
     if(free.length<reserve)free.push(b);
     else {b.gritMesh.dispose();b.chips.dispose();for(const m of [b.chips,b.flash,b.rim])m.material.dispose()}
   }
 }
 function makeLine(k){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(30),3).setUsage(T.DynamicDrawUsage));
   const line=new T.Line(geo,new T.LineBasicMaterial({color:k?0x58c4ff:16110218,transparent:true,
      depthWrite:false,blending:k?T.AdditiveBlending:T.NormalBlending}));
   line.userData.kind=k;
   // Ten moving vertices. A static bounding sphere would clip a reused trail.
   line.frustumCulled=false;return line;
 }
 function trail(origin,special=false){
   const k=+special,line=lines[k].pop()||makeLine(k),attr=line.geometry.attributes.position;
   for(let j=0;j<10;j++)attr.setXYZ(j,origin.x,origin.y,origin.z);
   attr.needsUpdate=true;line.material.opacity=k?.95:.72;live.add(line);return line;
 }
 function release(line){
   if(!live.delete(line))return;
   scene.remove(line);const pool=lines[line.userData.kind];
   if(pool.length<reserve)pool.push(line);
   else {line.geometry.dispose();line.material.dispose()}
 }
 for(let j=0;j<reserve;j++)free.push(makeBurst());
 lines[0].push(makeLine(0),makeLine(0));lines[1].push(makeLine(1));
 prewarm.push(...free[0].group.children,lines[0][0],lines[1][0]);
 return {burst,frame,trail,release,reset(){frame(1);for(const line of live)release(line)}};
}
