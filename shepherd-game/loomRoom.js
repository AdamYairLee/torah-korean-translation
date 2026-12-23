import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
import {oilJar} from "./artisan.js?v=3.13.0";
import {clone} from "./SkeletonUtils.js";

const V=(...v)=>new T.Vector3(...v),tau=Math.PI*2;

// Seamless microrelief for limestone, cedar, wool and hide. All larger
// patterning, folds, bevels and ambient shading live in the static meshes.
function surface(kind,small,random){
 const n=small?128:256,size=n*n,height=new Float32Array(size);
 const albedo=new Uint8Array(size*4),normal=new Uint8Array(size*4);
 const sat=x=>Math.max(0,Math.min(1,x));
 for(let i=0;i<size;i++){
   const u=tau*(i%n)/n,v=tau*(i/n|0)/n,r=random()-.5;
   const fissure=Math.abs(Math.sin(3*u+1.6*Math.sin(v*2)+.32*Math.sin(7*v+6*u)+.13*Math.cos(17*v)));
   const grain=v*8+1.6*Math.sin(u+v)+.6*Math.sin(2*u-3*v)+.22*Math.sin(6*u+v*7);
   const h=kind===0?r*.45+.13*Math.cos(u*4+Math.sin(v*6))+.14*Math.sin(v*9+Math.sin(u*3))-.43*sat(.19-fissure)*5:
      kind===1?.13*Math.cos(grain)+.1*Math.sin(grain*6)+.12*Math.sin(grain*8+u)+r*.25-.25*sat((.12-Math.abs(Math.sin(grain)))*10):
      kind===2?.19*(Math.sin(u*n/4)+Math.sin(v*n/4))+r*.12:
      .15*Math.cos(9*u+Math.sin(4*v))+.08*Math.sin(v*11+Math.cos(7*u))+r*.43;
   height[i]=h;
   const tone=kind===0?209+h*113:kind===1?195+h*144:kind===2?221+h*69:201+h*105;
   albedo.fill(Math.round(255*sat(tone/255)),i*4,i*4+3);albedo[i*4+3]=255;
 }
 for(let i=0;i<size;i++){
   const k=i*4;
   normal[k]=128+95*(height[i]-height[i%n===n-1?i+1-n:i+1]);normal[k+1]=128+95*(height[i]-height[(i+n)%size]);
   normal[k+2]=255;normal[k+3]=255;
 }
 function texture(data){
   const tex=new T.DataTexture(data,n,n);tex.generateMipmaps=true;
   tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;return tex;
 }
 const scale=kind===0?1.14:kind===2?.42:.83;
 const map=texture(albedo);
 return new T.MeshStandardMaterial({vertexColors:true,map,normalMap:texture(normal),
  normalScale:new T.Vector2(scale,scale),roughness:kind===3?.72:kind===2?.95:1,side:kind<2?T.FrontSide:T.DoubleSide});
}

// Three vertices at each corner give a continuous rounded chamfer. Wall
// blocks have no back face and avoid subdividing the flat central panels.
function dressedBlock(w,h,d,r,stone){
 const p=[],index=[],uv=[],norm=[];
 const half=[w/2,h/2,d/2];
 for(let i=0;i<8;i++){
   const dir=[i&1?1:-1,i&2?1:-1,i&4?1:-1];
   for(let a=0;a<3;a++){
     const q=dir.map((sign,b)=>sign*(half[b]-(a===b?0:r)));
     if(stone)q[1]+=.22*Math.sin(q[0]*.45+q[2]*.27);
     p.push(...q);uv.push(a===0?q[2]/24:q[0]/26,a===1?q[2]/24:q[1]/18);
     const v=V(...dir.map((x,b)=>x*(a===b?1:.18))).normalize();norm.push(...v.toArray());
   }
 }
 const v=i=>V().fromArray(p,i*3);
 function triangle(a,b,c){
   const m=v(a),n=v(b).sub(m).cross(v(c).sub(m));
   if(stone&&m.z>0&&v(b).z>0&&v(c).z>0)return;
   if(n.dot(m)>0)index.push(a,b,c);else index.push(c,b,a);
 }
 function quad(a,b,c,d){triangle(a,b,c);triangle(a,c,d);}
 for(let i=0;i<8;i++){
   triangle(3*i,3*i+1,3*i+2);
   for(let a=0;a<3;a++){
     const b=(a+1)%3,c=(a+2)%3,e=i^(1<<a),f=i^(1<<b),l=i^(1<<c);
     if(i<e)quad(3*i+b,3*i+c,3*e+c,3*e+b);
     if(i<f&&i<l)quad(3*i+a,3*f+a,3*(f^(1<<c))+a,3*l+a);
   }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,stride] of [["position",p,3],["normal",norm,3],["uv",uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,stride));
 g.setIndex(index);return g;
}
export function doorArrow(){
 const path=new T.Shape();
 path.moveTo(-4,11);for(const [x,y] of [[4,11],[4,1],[11,1],[0,-12],[-11,1],[-4,1],[-4,11]])path.lineTo(x,y);
 const mesh=new T.Mesh(new T.ExtrudeGeometry(path,{depth:1,bevelThickness:.55,bevelSize:.55,bevelSegments:1}),
   new T.MeshBasicMaterial({color:0xff2722,transparent:true,opacity:.72,depthWrite:false,toneMapped:false}));
 mesh.visible=false;mesh.renderOrder=4;return mesh;
}
export const counter={x:30,z:-25};
export const exit={x:0,z:108};
const solid=[[-99,-31,-108,-48],[-99,-75,-50,61],[2,99,-108,-12],[69,99,-12,73],[-99,-44,58,109],[40,99,56,109]];
export function clear(x,z){
 return Math.abs(x)<87&&Math.abs(z)<96&&!solid.some(([a,b,c,d])=>x>a-10&&x<b+10&&z>c-10&&z<d+10);
}
export function walk(pos,x,z){
 if(clear(pos.x+x,pos.z))pos.x+=x;
 if(clear(pos.x,pos.z+z))pos.z+=z;
}
// Downsample only a distant stationary shopkeeper. Keep UV seams separate
// and retain the full pose at the counter. No simplification during play.
function distantSeller(g){
 const p=g.attributes.position,u=g.attributes.uv;
 if(!g.index||g.index.count<48000)return g;
 g.computeBoundingBox();
 const step=150/(g.boundingBox.max.y-g.boundingBox.min.y);
 const cells=new Map(),charts=new Map(),remap=new Uint32Array(p.count),out=[];
 const coords=new Float32Array(p.array.length),chart=[];
 for(let j=0;j<p.count;j++){
   const key=(Math.round(p.getX(j)*step)*256+Math.round(p.getY(j)*step))*256+Math.round(p.getZ(j)*step);
   let cell=cells.get(key);
   if(!cell){cell=[0,0,0,0];cells.set(key,cell);}
   cell[0]+=p.getX(j);cell[1]+=p.getY(j);cell[2]+=p.getZ(j);cell[3]++;
   // All charts meeting at a seam share exactly one position.
   const id=(key*64+Math.round(u.getX(j)*20))*64+Math.round(u.getY(j)*20);
   if(!charts.has(id)){charts.set(id,j);chart[j]=cell;}
   remap[j]=charts.get(id);
 }
 for(let j=0;j<p.count;j++){
   const cell=chart[remap[j]];
   for(let i=0;i<3;i++)coords[3*j+i]=cell[i]/cell[3];
 }
 const ix=g.index.array;
 for(let j=0;j<ix.length;j+=3){
   const a=remap[ix[j]],b=remap[ix[j+1]],c=remap[ix[j+2]];
   if(chart[a]!==chart[b]&&chart[b]!==chart[c]&&chart[a]!==chart[c])out.push(a,b,c);
 }
 const result=new T.BufferGeometry();
 result.setIndex(out);result.setAttribute("position",new T.BufferAttribute(coords,3));
 for(const name of ["normal","uv"])result.setAttribute(name,g.attributes[name]);
 return result;
}
export function workshop(small){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.45,510);
 scene.background=new T.Color(0x362215);
 let seed=747;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const batches=[[],[],[],[]],cedar=0x92532d,dark=0x593018,gold=0xedb951;
 const hues=[0x2f6379,0xaa4133,0xe6d1a4,0xb47931,0x625177,0x59817a,0x9e3946];
 function add(kind,g,hex,x,y,z,yaw=0,shade=null){
   const p=g.attributes.position,uv=g.attributes.uv,c=new T.Color(hex),col=new Float32Array(p.count*3);
   const base=.90+.17*rnd(),du=rnd(),dv=rnd();
   for(let i=0;i<p.count;i++){
     const k=base*(shade?.(i,p,uv)??1);
     col.set([c.r*k,c.g*k,c.b*k],3*i);
     uv.setXY(i,uv.getX(i)+du,uv.getY(i)+dv);
   }
   g.setAttribute("color",new T.BufferAttribute(col,3));g.rotateY(yaw);g.translate(x,y,z);
   batches[kind].push(g);
 }
 function block(kind,x,y,z,w,h,d,col,angle=0,r=0){
   const g=r?dressedBlock(w,h,d,r,kind===0&&d===9):new T.BoxGeometry(w,h,d);
   add(kind,g,col,x,y,z,angle,(i,p)=>.84+.23*p.getY(i)/h);
 }
 function bar(a,b,r,col=cedar,kind=1){
   const start=V(...a),end=V(...b),d=end.clone().sub(start);
   const g=new T.CylinderGeometry(r*.94,r,d.length(),r<.4?4:small?7:10);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
   add(kind,g,col,...start.lerp(end,.5).toArray());
 }
 function ball(kind,x,y,z,w,h,d,col){
   add(kind,new T.SphereGeometry(1,small?8:12,small?5:7).scale(w,h,d),col,x,y,z);
 }
 // Every textile is a continuous drape. Woven selvedges follow its folds.
 function textile(x,y,z,w,h,col,angle=0,hide=false,hang=1){
   const nx=small?16:28,ny=hang?(hide?10:small?9:14):2,g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position;
   const phase=rnd()*5,amp=hang*(hide?1.05:2.1);
   const tint=new T.Color(col),colors=[];
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
     const k=j*(nx+1)+i,u=i/nx,v=j/ny,edge=Math.min(u,1-u),fold=Math.sin(u*23+phase+.6*v)+.29*Math.sin(u*42-v);
     let xx=(u-.5)*w*(1-.13*hang*(1-v)),yy=-v*h-hang*(Math.sin(u*Math.PI)*2.5+1.2*Math.cos(8*u+phase)*v);
     if(hide){
       xx*=.81+.17*Math.sin(15*v+phase)+.07*Math.sin(38*v+u);
       yy+=v**4*(4*Math.cos(14*u)+2*Math.sin(28*u));
     }
     p.setXYZ(k,xx,yy,amp*fold);
     const c=tint;
     // Reserve a UV interval for patterned cloth. Keep it attached to
     // the fold and the fringe, independent of its world orientation.
     const t=(.78+.19*fold)*(.69+.31*v)*(1-.18*Math.pow(1-edge*2,5));
     colors.push(c.r*t,c.g*t,c.b*t);
   }
   g.computeVertexNormals();
   if(!hang)g.rotateX(-Math.PI/2);
   add(hide?3:2,g,col,x,y,z,angle);
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   if(!hide)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)
     g.attributes.uv.setXY(j*(nx+1)+i,4+i/nx,1-j/ny+(hang?0:2));
 }
 for(let side=0;side<4;side++){
   const a=side*Math.PI/2,r=side%2?101:111;
   const wall=(u,y,q,w,h,d,col,bevel=0)=>block(0,u*Math.cos(a)+q*Math.sin(a),y,q*Math.cos(a)-u*Math.sin(a),w,h,d,col,a,bevel);
   wall(0,58,r+5,226,126,8,0x796148);
   for(let j=0;j<8;j++)for(let k=-4;k<=4;k++){
     const u=k*31+(j%2?15:0);
     if(Math.abs(u)>123)continue;
     wall(u,j*15+7.5,r+(rnd()-.5)*1.2,30.8,14.85,9,[0xd1af83,0xc69f77,0xe3be90,0xb79976][rnd()*4|0],.86+rnd()*.66);
   }
 }
 block(0,0,-4,0,210,7,228,0x765939);
 for(let j=-4;j<=4;j++)for(let k=-3;k<=3;k++)
   block(0,k*35+(j%2?9:-8),-2,j*26,34.8,4,25.8,0xb68c5d,0,.48);
 block(1,0,122,0,215,9,225,dark);
 for(let i=-4;i<=4;i++)block(1,0,113,i*27,208,9,7,cedar,0,.7);
 for(const sign of [-1,1])block(1,sign*85,107,0,7,8,215,dark);
 // Heavy door, brass latch and a coarse woven floor runner.
 for(let j=-3;j<=3;j++)block(1,6.2*j,39,105,6,78,4,cedar,0,.55);
 for(const x of [-24,24])block(0,x,41,103,7,82,10,0xe3bc85,0,1);
 block(0,0,83,103,60,8,11,0xe4bc83,0,.9);
 for(const y of [15,61])block(1,0,y,102,44,4,3,dark);
 add(3,new T.TorusGeometry(3,.7,6,14),gold,14,36,100);
 const arrow=doorArrow();arrow.position.set(0,93,96);arrow.rotation.y=Math.PI;scene.add(arrow);
 textile(0,.48,-12,80,109,0x9a332c,0,false,0);
 for(let j=0;j<23;j++)bar([-36+3.2*j,.59,97],[-36+3.2*j,.59,100+rnd()*2],.25,0xf2dab4,2);
 // Warp-weighted upright loom, in-progress wool and individual clay weights.
 for(const x of [-87,-30])bar([x,0,-55],[x,95,-65],2.7);
 for(const y of [19,43,86])bar([-91,y,-56-y*.1],[-26,y,-56-y*.1],2.1,dark);
 for(let j=0;j<34;j++){
   let x=-83+j*1.49;
   bar([x,86,-63],[x,42,-61],.29,0xffe8c9,2);
   bar([x,42,-61],[x,13,-54],.19,0xf3c993,2);
   if(j%3===0)ball(3,x,12,-54,1.8,3,1.6,0xb36941);
 }
 textile(-58.5,86,-59,48,44,hues[0],0,false,.27);
 for(let j=0;j<12;j++){
   const x=-79+3.76*j;
   bar([x,85,-61],[x,88,-66],.43,0xe8c28a,2);
   bar([x,88,-66],[x,85,-68],.43,0xe8c28a,2);
 }
 bar([-84,46,-54],[-32,50,-51],1.25);
 // Folded stock, rolled bolts, hides, wall pegs, a low cutting bench.
 for(let j=0;j<4;j++){
   block(1,87,8+23*j,20,18,3.5,111,cedar,0,.55);
   for(let k=0;k<4;k++)for(let f=0;f<3;f++){
     block(2,86,12+23*j+f*4.4,-17+25*k,18,4.5,22-rnd()*2,hues[(j+k+2*f)%7],.055*rnd(),1.5);
   }
 }
 for(const z of [-35,74])block(1,79,48,z,5,96,6,dark);
 bar([-92,102,-98],[91,102,-98],2.1);
 for(let j=0;j<6;j++)textile([-87,-63,-39,26,52,78][j],101,-96,26,40+rnd()*37,hues[(j+2)%7],.05*j-.15);
 bar([-92,90,-44],[-92,90,74],2);
 for(let j=0;j<4;j++)textile(-89,89,-31+30*j,31,51+13*rnd(),[0x8e482b,0xba804a,0x70361e,0xc08955][j],Math.PI/2,true);
 for(const x of [-69,67]){
   bar([x-23,99,101],[x+23,99,101],2);
   textile(x,97,99,43,77,x>0?hues[0]:hues[6],Math.PI);
 }
 for(let j=0;j<11;j++){
   const x=57+(j%5)*7,z=-83+Math.floor(j/5)*9;
   const h=36+rnd()*33;
   bar([x,0,z],[x+4,h,z+4],4,hues[(j+3)%7],2);
   add(2,new T.TorusGeometry(4.04,.39,4,12).rotateX(Math.PI/2),0xd6b577,x+92/h,23,z+92/h);
   for(const [r,c] of [[3.32,0xc4a878],[1.82,0x4c2f19]])
     add(2,new T.TorusGeometry(r,.4,3,small?7:10).rotateX(-Math.PI/2).rotateZ(-4/h).rotateX(4/h),c,x+4,h+.2,z+4);
 }
 function table(x,z,w,h,d){
   for(const sx of [-1,1])for(const sz of [-1,1])block(1,x+sx*(w/2-3),h/2,z+sz*(d/2-3),4,h,4,dark);
   for(let i=-1;i<2;i++)block(1,x,h-2,z+i*d/3,w,4,d/3-.15,cedar,0,.65);
 }
 table(42,-26,79,33,26);table(-86,6,18,28,91);
 for(let j=0;j<3;j++)block(2,59,35+4*j,-26,26,4.2,17,hues[j+3],.06*j,1.4);
 for(let j=0;j<5;j++){
   const x=22+j*4;
   bar([x,33,-29],[x,45,-29],.9,cedar);bar([x,34,-29],[x,43,-29],1.8,hues[j],2);
 }
 for(let j=0;j<7;j++){
   const z=-30+j*10;
   ball(2,-85,32,z,5,5,5,hues[j]);
   for(let u=-2;u<=2;u+=2)add(2,new T.TorusGeometry(4.93-u*u*.11,.29,3,small?8:12).rotateX(.65-j*.33).rotateY(j*.2),u===0?0xc6a06e:hues[j],-85,32-u*.38,z+u*.56);
 }
 for(let j=0;j<4;j++){
   const jar=oilJar();jar.position.set(j<2?-82+20*j:56+(j-2)*20,j%2?10:14,85);
   jar.scale.setScalar(j%2?.94:1.29);scene.add(jar);
 }
 // Wooden spindles, coiled thread, a work apron and a basket of raw fleece.
 for(const [x,z] of [[-61,71],[56,69]]){
   const bowl=new T.LatheGeometry([[6,0],[9,1],[12,11],[12,15],[11,15],[10,11],[7,3],[0,2]].map(p=>new T.Vector2(...p)),16);
   add(2,bowl,0xb77e41,x,0,z);
   for(let j=0;j<6;j++){
     add(2,new T.TorusGeometry(9.1+Math.min(3,j*.78),.67,4,20).rotateX(Math.PI/2),j===4?dark:0xe6ba73,x,1+j*2.7,z);
   }
   for(let j=0;j<7;j++)ball(2,x+Math.cos(j*3.9)*7,14+rnd()*3,z+Math.sin(j*3.9)*6,4.6,4.4,4.6,j%2?0xffedce:0xe0c09a);
   bar([x-4,9,z],[x+4,31,z+2],.66,cedar);
   ball(1,x+2,26,z+2,2.9,1.35,2.8,0x9c5334);
 }
 for(let j=0;j<5;j++)for(let k=0;k<4;k++)
   add(2,new T.TorusGeometry(1.85,.22,4,9).rotateX(Math.PI/2),hues[j],22+4*j,35+k*2.3,-29);
 textile(52,33.4,-12,27,31,0x2d6467,0,false,.46);
 for(let j=0;j<9;j++)bar([41+j*2.72,6,-11],[41+j*2.72,2,-10],.24,0xead4a4,2);

 for(const x of [-87,-30])for(let j=0;j<4;j++)
   add(2,new T.TorusGeometry(2.84,.5,4,10).rotateX(Math.PI/2),0xcfa870,x,79+j*1.09,-64);
 // Clerestory bars, highlights, lamp bowls and tiny animated wicks.
 block(1,-7,81,-95,35,39,3,dark);
 const windowPane=new T.Mesh(new T.PlaneGeometry(31,34),new T.MeshBasicMaterial({color:0xffdfa0}));
 windowPane.position.set(-7,81,-93);scene.add(windowPane);
 for(let j=-2;j<=2;j++)block(1,-7+j*6,81,-92,1.2,35,1,cedar);
 for(const y of [65,75,87,98])block(1,-7,y,-92,33,1.3,1,cedar);
 // A short, feathered fan of light stays behind the counter.
 const sun=new T.PlaneGeometry(1,1,1,1),sp=sun.attributes.position;
 for(let i=0;i<sp.count;i++){
   const v=.5-sp.getY(i);
   sp.setXYZ(i,-7+v*31+sp.getX(i)*(40+v*28),95-v*76,-91+v*70);
 }
 const rays=new T.Mesh(sun,new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:"varying vec2 ray;void main(){ray=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
   fragmentShader:`varying vec2 ray;void main(){
     float veil=smoothstep(0.,.27,min(ray.x,1.-ray.x))*smoothstep(.0,.8,ray.y)*(1.-smoothstep(.84,1.,ray.y));
     gl_FragColor=vec4(1.,.79,.48,veil*(.079+.026*cos(ray.x*34.)));
   }`
 }));
 rays.material.forceSinglePass=true;scene.add(rays);
 const flames=[];
 for(let [x,y,z] of [[11,33,-22],[-84,28,40],[81,79,56]]){
   const shell=new T.LatheGeometry([[.05,0],[3,0],[5,1.5],[5.4,3.1],[5,3.7],[4.5,3.65],[4.3,3],[3,1.7],[.1,1.3]].map(q=>new T.Vector2(...q)),small?12:18);
   const lip=shell.attributes.position;
   for(let j=0;j<lip.count;j++){
     const m=Math.max(0,lip.getZ(j)/5);
     lip.setZ(j,lip.getZ(j)+m**6*2.1);lip.setY(j,lip.getY(j)+m**6*.94);
   }
   shell.computeVertexNormals();add(3,shell,0x9e5432,x,y,z);
   ball(3,x,y+2.8,z,4.35,.44,4.35,0x441f0f);
   add(3,new T.TorusGeometry(1.9,.73,5,12).rotateY(Math.PI/2),0x99512b,x,y+3.9,z-5);
   z+=5.5;
   bar([x,y+4,z],[x,y+6,z],.65,dark);
   const wick=new T.LatheGeometry([[.01,-1],[.82,-.75],[1,-.3],[.58,.38],[.03,1.18]].map(q=>new T.Vector2(...q)),8);
   const fire=new T.Mesh(wick,new T.MeshBasicMaterial({color:0xffdf92,toneMapped:false}));
   fire.position.set(x,y+7.8,z);flames.push(fire);scene.add(fire);
 }
 // Folded hems, skeins, bone shuttle and thread ties.
 for(let j=0;j<4;j++)for(let k=0;k<4;k++)for(let f=0;f<3;f++){
   const z=-17+25*k,y=12+23*j+f*4.4;
   block(2,77,y-.45,z,.52,.43,17,0x502e25);
   block(2,76.96,y+.28,z,.57,.28,16.8,0xf3d09b);
 }
 for(let j=0;j<3;j++){
   block(2,59,34.7+4*j,-17.53,23,.33,.55,0xf3c675,.06*j);
   block(2,59,35.32+4*j,-17.53,23,.42,.6,0x4c271b,.06*j);
 }

 ball(1,31,33.95,-19,8,.83,1.7,0xb58149);
 for(let j=0;j<8;j++)add(2,new T.TorusGeometry(1.37,.34,4,10).rotateY(Math.PI/2).scale(1,.72,1.18),0xffe7b5,28+j*.73,34.14,-19);
 for(let j=0;j<36;j++){
   const x=-81+j*1.3;
   bar([x,43,-58],[x+.24,39-rnd()*2,-58.4],.22,j%2?0xd7ad64:0x2c617b,2);
 }
 for(const [kind,list] of batches.entries()){
   const merged=mergeGeometries(list);
   const mat=surface(kind,small,rnd);
   // Subtle light through the grille and occlusion below the beams.
   mat.customProgramCacheKey=()=>"loom-316-"+kind;
   mat.onBeforeCompile=s=>{
     s.vertexShader="varying vec3 place;varying vec2 threadUV;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n place=position;threadUV=uv;");
     // Reuse the sampled fibre / grain value for roughness. The albedo
     // tile is linear, so no additional sampler or decode is needed.
     s.fragmentShader=s.fragmentShader.replace("#include <roughnessmap_fragment>",
       "#include <roughnessmap_fragment>\n roughnessFactor*=sampledDiffuseColor.g;");
     const ornament=kind===2?`
       if(threadUV.x>3.5){
         vec2 design=vec2(threadUV.x-4.,mod(threadUV.y,2.));
         vec2 edge=min(design,1.-design);
         float rim=min(edge.x,edge.y);
         vec2 knot=abs(fract(design*vec2(6.,10.))-.5);
         float diamond=knot.x+knot.y;
         float aa=min(.1,fwidth(diamond));
         float line=1.-smoothstep(.047,.063+aa,abs(diamond-.34));
         float dash=1.-smoothstep(.08,.18+aa,diamond);
         float gold=max(1.-smoothstep(.004,.012,abs(rim-.032)),1.-smoothstep(.003,.01,abs(rim-.159)));
         float band=(1.-smoothstep(.039,.056,abs(rim-.1)));
         float border=max(max(gold,band*max(dash,line)),step(.18,rim)*(.16*line+.18*dash));

         float centre=abs(design.x-.5)*1.26+abs(design.y-.5);
         if(threadUV.y>1.5)border=max(border,.87*max(1.-smoothstep(.008,.017,abs(centre-.32)),1.-smoothstep(.008,.015,abs(centre-.265))));
         vec3 wool=diffuseColor.rgb;
         diffuseColor.rgb=mix(wool*(1.-.42*band),vec3(.92,.64,.27)*(.42+min(1.,length(wool))),border*.83);
       }`:"";
     s.fragmentShader="varying vec3 place;varying vec2 threadUV;\n"+s.fragmentShader.replace("#include <color_fragment>",`
       #include <color_fragment>
       ${ornament}
       vec2 projected=place.xy-vec2(.34,-.72)*(place.z+93.)+vec2(7.,-81.);
       float light=(1.-smoothstep(12.,26.,abs(projected.x)))*(1.-smoothstep(13.,23.,abs(projected.y)));
       vec2 bars=abs(fract(projected/vec2(6.,11.))-.5);
       float openGrid=(1.-smoothstep(.26,.49,bars.x))*(1.-smoothstep(.27,.5,bars.y));
       float occlusion=1.-.6*smoothstep(87.,114.,place.y)-.35*(1.-smoothstep(0.,12.,place.y));
       occlusion*=1.-.44*smoothstep(71.,99.,abs(place.x))*smoothstep(74.,105.,abs(place.z));
       ${kind===1?`if(place.y>32.4&&place.y<33.3&&place.z<0.){
         vec2 stock=max(abs(place.xz-vec2(59.,-26.))-vec2(12.,7.),0.);
         occlusion*=.44+.56*smoothstep(0.,4.,length(stock));
         occlusion*=.38+.62*smoothstep(0.,7.,distance(place.xz,vec2(11.,-20.)));
         occlusion*=.38+.62*smoothstep(0.,4.,length(max(abs(place.xz-vec2(30.,-29.))-vec2(8.,1.),0.)));
       }`:""}
       if(place.x>74.&&place.z> -34.&&place.z<73.)occlusion*=.47+.53*smoothstep(0.,6.,mod(place.y-10.,23.));
       diffuseColor.rgb*=occlusion*(1.+light*(.7+4.1*openGrid)*vec3(1.,.86,.56));
     `);
   };
   const mesh=new T.Mesh(merged,mat);
   // Surface details before solid walls, rejecting hidden stone fragments.
   mesh.renderOrder=[4,3,2,1][kind];scene.add(mesh);
   for(const g of list)g.dispose();
 }
 const fill=new T.HemisphereLight(0xffeddf,0xbe9272,.72);
 const beam=new T.DirectionalLight(0xffebd5,.74);beam.position.set(-1,2,1);
 const windowLight=new T.PointLight(0xffeac5,8500,176,1.92);windowLight.position.set(-7,78,-74);
 const glow=new T.PointLight(0xff9a46,1300,114,1.8);glow.position.set(10,47,-18);
 scene.add(fill,beam,windowLight,glow);
 // Contact shadows are baked in local floor space. No dynamic shadow pass.
 const shadows=[];
 for(const [x,z,w,h] of [[32,-53,24,17],[25,-51,8,11],[38,-49,8,12],[-56,-56,46,15],[40,-28,64,25],[68,-77,30,22],[84,13,25,95],[-84,16,26,86],[66,86,30,19],[-74,86,30,19],[-61,71,19,16],[56,69,18,16],[6,-15,7,7],[75,-16,7,7],[-30,-55,7,6],[-87,-55,7,6]]){
   const g=new T.CircleGeometry(1,18).rotateX(-Math.PI/2).scale(w,1,h).translate(x,.65,z);
   const col=new Float32Array(g.attributes.position.count*4);col[3]=.78;
   g.setAttribute('color',new T.BufferAttribute(col,4));shadows.push(g);
 }
 scene.add(new T.Mesh(mergeGeometries(shadows),new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})));
 let tailor;
 function place(template){
   if(tailor)return;
   const model=clone(template);model.visible=true;
   const clip=template.animations?.[0];
   if(clip){const mixer=new T.AnimationMixer(model);mixer.clipAction(clip).play();mixer.update(.08);}
   // Quantized mobile exports include scaled mesh nodes. Resolve their
   // bone matrices first and retain a single, static pose in room space.
   model.updateMatrixWorld(true);
   const seller=new T.Group();
   model.traverse(part=>{
     if(!part.isSkinnedMesh)return;
     const g=new T.BufferGeometry(),p=part.geometry.attributes.position,coords=new Float32Array(p.count*3),v=V();
     for(let j=0;j<p.count;j++)part.getVertexPosition(j,v).applyMatrix4(part.matrixWorld).toArray(coords,3*j);
     g.setAttribute("position",new T.BufferAttribute(coords,3));g.setIndex(part.geometry.index);
     g.setAttribute("uv",part.geometry.attributes.uv);g.computeVertexNormals();
     const figure=new T.Mesh(g,part.material),low=distantSeller(g);
     if(low===g)seller.add(figure);
     else{
       const lod=new T.LOD();
       lod.addLevel(figure,0);lod.addLevel(new T.Mesh(low,part.material),108,.08);
       seller.add(lod);
     }
   });
   const person=seller.children.length?seller:model;
   const box=new T.Box3().setFromObject(person),mid=box.getCenter(V());
   const factor=72/(box.max.y-box.min.y);
   person.scale.multiplyScalar(factor);person.position.add(V(-mid.x,-box.min.y,-mid.z).multiplyScalar(factor));
   tailor=new T.Group();tailor.position.set(32,0,-54);tailor.add(person);scene.add(tailor);
 }
 function animate(time,phase=.4){
   const daylight=T.MathUtils.smoothstep(Math.sin(Math.PI*T.MathUtils.clamp((phase-.03)/.76,0,1)),0,.64);
   fill.intensity=.28+.32*daylight;beam.intensity=.055+.62*daylight;
   windowLight.intensity=540+7160*daylight;
   scene.environmentIntensity=.018+.055*daylight;
   beam.position.x=1.1*Math.cos(Math.PI*(phase-.03)/.76);
   windowLight.color.setHex(0x7a98cc).lerp(new T.Color(0xffebcb),daylight);
   const t=time*4.9;
   arrow.position.y=93+2.6*Math.sin(time*2.6);
   glow.intensity=1220+77*Math.sin(t*1.7)+50*Math.sin(4*t);
   for(let j=0;j<flames.length;j++){
     flames[j].scale.set(1.03,2.5+.49*Math.sin(t*2+j),1);
     flames[j].rotation.z=.14*Math.cos(t+j);
   }
   if(tailor){
     tailor.rotation.y=T.MathUtils.clamp(Math.atan2(camera.position.x-32,camera.position.z+54),-1.1,1.1);
     tailor.scale.y=1+.005*Math.sin(time*2.4);
   }
 }
 return {scene,camera,arrow,place,animate,get ready(){return !!tailor;}};
}
