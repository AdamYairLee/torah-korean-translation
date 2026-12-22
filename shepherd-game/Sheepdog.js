import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
import {animalSculpt,coatMaterial} from './CamelRig.js?v=3.25.0';
const {sin,cos,atan2,hypot,PI}=Math,{clamp,lerp}=T.MathUtils;
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function joint(owner,name,x,y,z=0){
 const a=new T.Bone();a.name=name;a.position.set(x,y,z);owner.add(a);return a;
}
// Continuous lofts in bind space. A fractional station follows a segment
// between pivots. Each cross-section has separate extensor and flexor radii.
function limb(leg,bones,low){
 const {hip,shin,ankle,paw,front}=leg,chain=[hip,shin,ankle,paw];
 const joints=chain.map(o=>new T.Vector3().setFromMatrixPosition(o.matrixWorld));
 const ids=chain.map(o=>{let i=bones.indexOf(o);if(i<0)i=bones.push(o)-1;return i});
 const rings=front?[
  [-.72,.011,.012,.009,-.071],[-.49,.038,.048,.036,-.05],
  [-.23,.047,.064,.049,-.024],[.02,.055,.073,.057,-.011],
  [.32,.049,.068,.055,-.004],[.61,.044,.054,.048,.004],
  [.86,.037,.04,.038,0],[1,.035,.036,.033,0],
  [1.19,.034,.03,.031,0],[1.45,.025,.025,.024,0],
  [1.77,.019,.021,.02,0],[1.93,.021,.023,.021,0],
  [2,.022,.024,.022,0],[2.26,.018,.018,.018,0],
  [2.69,.019,.019,.02,0],[2.94,.022,.019,.023,0],[3.12,.016,.016,.018,0]
 ]:[
  [-.51,.011,.012,.011,.017],[-.35,.055,.053,.031,.012],
  [-.14,.084,.079,.05,.007],[.05,.093,.092,.061,-.003],
  [.3,.092,.108,.066,-.008],[.54,.073,.112,.062,-.007],
  [.78,.054,.103,.052,-.006],[.94,.043,.084,.045,-.005],
  [1,.036,.079,.042,0],[1.21,.036,.066,.039,0],
  [1.44,.034,.053,.032,0],[1.68,.029,.039,.027,0],
  [1.88,.024,.033,.022,0],[2,.023,.026,.022,0],
  [2.15,.02,.021,.019,0],[2.47,.017,.018,.018,0],
  [2.78,.018,.018,.019,0],[2.98,.021,.019,.024,0],[3.12,.016,.015,.018,0]
 ];
 const n=low?9:14,p=[],ix=[],c=[],weights=[],indices=[],fx=[];
 const tan=new T.Color(0xc58b52),cream=new T.Color(0xf7e6ca),auburn=new T.Color(0x93532c);
 const smooth=T.MathUtils.smoothstep;
 for(let j=0;j<rings.length;j++){
  const [u,f,b,w,ox]=rings[j],i=clamp(Math.floor(u),0,2);
  const q=joints[i].clone().lerp(joints[i+1],u-i);
  const k=clamp(Math.floor(u+.5),1,3);
  const a=smooth(u,k-.36,k+.34);
  for(let h=0;h<n;h++){
   const phi=2*PI*h/n,x=cos(phi),z=sin(phi);
   p.push(q.x+ox+(x>0?f:b)*x,q.y,q.z+w*z);
   const color=tan.clone().lerp(auburn,clamp((.34-u)*.68-.12*x,0,.52))
     .lerp(cream,smooth(u+(front?.1:-.11)*x+.044*leg.s,front?.74:1.71,front?1.37:2.35));
   color.lerp(new T.Color(0x513326),smooth(-u-.07*x,front?-.05:.05,.52))
     .lerp(cream,front?smooth(x,.4,.98)*.75:smooth(u,.1,.94)*smooth(x,.63,1)*.53);
   color.multiplyScalar(.97+.03*x);
   c.push(color.r,color.g,color.b);fx.push(1,0);
   indices.push(ids[k-1],ids[k],0,0);weights.push(1-a,a,0,0);
   if(j){
    const m=(j-1)*n+h,l=(j-1)*n+(h+1)%n;
    ix.push(m,l,m+n,l,l+n,m+n);
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,data,count] of [['position',p,3],['color',c,3],['coat',fx,2],['skinWeight',weights,4]])
   g.setAttribute(key,new T.Float32BufferAttribute(data,count));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 g.setIndex(ix);g.computeVertexNormals();return g;
}

// Skull, orbital rim, eyelids and cornea share the same curved coordinates.
// u goes from the bridge of the nose toward the ear, v points up.
function portrait(head,low,surface,ell,blend,tan,white){
 const exp=Math.exp,sq=x=>x*x,angle=.73;
 function point(a,y,side,out=0){
  const h=(y-.001)/.094;
  const socket=exp(-sq((a-angle)/.244)-sq((y-.023)/.014));
  const brow=exp(-sq((a-angle)/.34)-sq((y-.044)/.016));
  const cheek=exp(-sq((a-.87)/.46)-sq((y+.003)/.024));
  const r=Math.sqrt(Math.max(0,1-h*h))+.052*brow-.034*socket+.04*cheek+out/.096;
  return [-.013+.109*r*cos(a),y,side*.098*r*sin(a)];
 }
 function grid(cols,rows,flip,fn,fur){
  const p=[],ix=[],colors=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [xyz,c]=fn(i/cols,j/rows);
   p.push(...xyz);colors.push(c);
   if(i<cols&&j<rows){
    const k=j*(cols+1)+i,b=k+cols+1;
    if(flip)ix.push(k,b,k+1,k+1,b,b+1);
    else ix.push(k,k+1,b,k+1,b+1,b);
   }
  }
  let i=0;surface(head,p,ix,tan,fur,0,()=>colors[i++]);
 }
 for(const s of [-1,1]){
  grid(low?15:23,low?13:20,s>0,(f,g)=>{
    const a=PI*f*(.47+.53*f),y=.001+.094*sin(PI*(g-.5));
    const mask=exp(-sq((a-angle)/.39)-sq((y-.021)/.026));
    const arch=exp(-sq((a-.742)/.218)-sq((y-.047)/.011));
    const cream=(-y-.014)*26+.93*exp(-sq(a/.29)-sq((y-.036)/.056));
    let color=blend(tan,0x39231a,mask*1.35);
    color=blend(color,0xffd599,arch*.91);
    return [point(a,y,s),blend(color,white,cream)];
  },.85);
  const shape=(u,v,offset=0)=>{
   const arc=Math.pow(Math.max(0,1-u*u),.78);
   const y=.022+.0018*u+arc*v*(v>0?.0075:.0057);
   const depth=.0024+.0035*arc*(1-.62*v*v);
   return point(angle+.198*u,y,s,depth+offset);
  };
  grid(low?12:20,low?6:10,s>0,(f,g)=>{
    const u=2*f-1,v=2*g-1;
    const d=hypot((u+.18)*1.74,v*(v>0?.97:.74));
    const honey=blend(0x392316,0x85522e,(-v+.16)*.86);
    const iris=blend(0x100b09,honey,(1.07-d)*6);
    const tint=blend(0x090807,iris,(d-.595)*9);
    return [shape(u,v),tint];
  },-1);
  for(const top of [-1,1]){
   grid(low?10:16,3,s*top>0,(f,g)=>{
    const u=f*2-1,arc=Math.sqrt(Math.max(0,1-u*u));
    const p=shape(u,top,0),y=p[1]+g*top*(.002+arc*(top>0?.0048:.0036));
    const depth=.0024+.00133*arc*arc+.00025+.0014*sin(PI*g)-.008*g*g;
    return [point(angle+.198*u,y,s,depth),blend(0x1c110e,0x875332,(g-.34)*2)];
   },.25);
  }
  const p=shape(-.36,.42,.0003);
  ell(head,...p,.00136,.00126,.00136,0xfff3dd,0,-1,0,0,6);
 }
}

// Local metres, X points along the muzzle. Fawn double coat, cream socks,
// dark saddle, tapered upright ears and a curled brush over the rump.
export class Sheepdog extends T.Group{
 constructor(mobile=false){
  super();this.name='Flock guardian';this.mobile=mobile;
  this.scale.setScalar(34);
  const mat=this.coat=coatMaterial(),{ell,loft,profile,pinna,finish,surface}=animalSculpt(mat,mobile);
  const body=this.body=joint(this,'withers',0,.448);
  const neck=this.neck=joint(body,'ruff',.227,.019);
  const head=this.head=joint(neck,'face',.128,.171);
  const tail=this.tail=joint(body,'brush',-.279,.044);
  const jaw=this.jaw=joint(head,'jaw',.043,-.03);
  const tan=0xc68a50,white=0xf8e6c7,black=0x241918,cinnamon=0x96502b;
  const blend=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),clamp(f,0,1));
  // Dorsal saddle and flank taper from the withers into the haunch.
  profile(body,[[-.35,.003,.012,.017],[-.331,.007,.063,.069,.077],[-.298,.01,.091,.1,.113],
    [-.24,.009,.109,.12,.129],[-.174,.006,.106,.114,.119],[-.116,.004,.102,.101,.11],
    [-.063,.001,.106,.1,.115],[.015,0,.116,.113,.141],[.096,0,.126,.126,.17],
    [.156,.004,.134,.131,.184],[.206,.009,.136,.129,.185],[.256,.011,.121,.116,.156],
    [.298,.018,.083,.084,.122],[.32,.028,.042,.053,.069],[.326,.03,.008,.012]],mobile?14:22,
    (x,y,z)=>blend(blend(tan,white,(-y-.049)*15+(x-.124)*2.6),0x44312a,(y+.036+.023*cos(13*x)+.009*sin(39*x+10*z)-.28*Math.max(0,x))*11));
  loft(neck,[[-.065,-.062,.074,.077],[.002,.006,.129,.122,.146],[.05,.072,.123,.115,.145],[.092,.124,.098,.096,.118],[.128,.169,.079,.078],[.16,.194,.046,.053]],white,
    (x,y,z)=>blend(blend(white,tan,(-x+.57*y+.35*Math.abs(z)-.004)*23),0x56372a,(-x+.43*y-.069)*20),0,mobile?12:18);
  portrait(head,mobile,surface,ell,blend,tan,white);
  profile(head,[[.018,-.018,.063,.082,.051],[.046,-.015,.056,.075,.049],[.067,-.012,.047,.065,.045],
    [.082,-.011,.041,.058,.042],[.098,-.01,.035,.052,.039],[.114,-.009,.031,.049,.038],
    [.135,-.008,.029,.046,.037],[.151,-.008,.026,.042,.036],[.162,-.009,.021,.037,.033],
    [.171,-.011,.016,.026,.027],[.174,-.013,.011,.016,.019]],mobile?14:20,
    (x,y,z)=>blend(blend(tan,white,(-y-.009)*41+.92*Math.max(0,1-Math.abs(z)*49)),0x48332b,
      (x-.119)*12+Math.abs(z)*2.6+Math.max(0,-y-.029)*21),.73);
  // Leather nose pad with two inset nares, drawn in the same skin batch.
  profile(head,[[.149,.004,.012,.024,.014],[.161,.004,.016,.032,.018],[.174,.005,.015,.033,.02],
    [.182,.005,.012,.03,.021],[.187,.004,.008,.022,.016],[.189,.003,.004,.009,.008]],mobile?12:20,
    (x,y,z)=>blend(0x251e1c,0x776865,(y-.002)*43),.08,([x,y,z],d)=>[x,y,z*(1+.28*d)]);
  profile(jaw,[[-.033,-.009,.013,.041],[.005,-.01,.022,.057,.026],[.038,-.015,.022,.05,.022],
    [.072,-.016,.017,.043,.017],[.103,-.015,.015,.035,.015],[.116,-.014,.011,.026,.012],[.122,-.014,.006,.014,.007]],
    mobile?10:14,(x,y)=>blend(0x251917,white,(-y-.012)*158),.41);
  this.ears=[];
  for(const s of [-1,1]){
   const ear=joint(head,'pinna',-.037,.054,.056*s);ear.rotation.x=s*.24;this.ears.push(ear);
   pinna(ear,s,.107,.038,.023,tan,0x673a2d,0x4d2c20);
   ell(head,.184,.005,s*.018,.0052,.0046,.008,0x090807,-.14,-1,0,s*.36,mobile?6:8);
  }
  // Narrow leather collar and an aged brass buckle.
  const collar=joint(neck,'collar',.076,.108);collar.rotation.z=-.52;
  loft(collar,[[0,-.014,.128,.11],[0,.014,.121,.103]],0x793624,null,0,18,0);
  ell(collar,.127,-.012,0,.011,.021,.02,0xb7873d);
  loft(tail,[[.02,-.02,.037,.032],[-.061,.026,.04,.036],[-.106,.105,.046,.042],[-.083,.17,.052,.043],[-.018,.196,.051,.046],[.062,.173,.047,.04],[.128,.123,.033,.031],[.182,.106,.006,.008]],tan,
   (x,y)=>blend(blend(tan,0x4f3428,(y-.05)*6),white,(x-.016)*10));
  this.legs=[];
  for(const front of [false,true])for(const s of [-1,1]){
    const hip=joint(body,front?'shoulder':'hip',front?.226:-.23,front?-.034:.005,s*(front?.073:.078));
    const l1=front?.158:.18,l2=front?.181:.222,l3=front?.069:.106;
    const shin=joint(hip,front?'elbow':'stifle',0,-l1);
    const ankle=joint(shin,front?'carpus':'hock',0,-l2);
    const paw=joint(ankle,'paw',0,-l3);
    ell(paw,.008,0,0,.034,.021,.029,white,-.18,.55);
    for(const k of [-1.5,-.5,.5,1.5]){
     const x=.037-.007*Math.abs(k),z=.014*k;
     ell(paw,x,-.006,z,.021,.015,.011,0xeedabc,-.12,.38,0,0,mobile?5:7);
    }
    this.legs.push({hip,shin,ankle,paw,front,s,l1,l2,l3});
  }
  finish();
  this.parts=joint(this,'near',0,0);this.parts.add(body);
  this.reset();this.gait(0,0,()=>0);
  // Pack the blended limbs and rigid joint batches into one draw, sharing the same
  // positions and material with a non-skinned distant silhouette.
  this.parts.updateMatrixWorld(true);
  const pieces=[],bones=[],meshes=[];
  this.parts.traverse(o=>{
    if(!o.isMesh)return;
    const piece=o.geometry.clone().applyMatrix4(o.matrixWorld);
    const n=piece.attributes.position.count;
    const ids=new Uint16Array(4*n),weights=new Float32Array(4*n);
    for(let i=0;i<n;i++){ids[4*i]=bones.length;weights[4*i]=1}
    piece.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
    piece.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
    bones.push(o.parent);pieces.push(piece);meshes.push(o);
  });
  for(const o of meshes){o.removeFromParent();o.geometry.dispose()}
  for(const leg of this.legs)pieces.push(limb(leg,bones,mobile));
  // Bake the same saddle and broad tangent field across overlapping
  // shoulder, ruff and haunch rings in bind space. No work during gait.
  const geometry=mergeGeometries(pieces);
  const {position:pos,normal:norm,color:col}=geometry.attributes;
  const dir=new T.Vector3(),v=new T.Vector3(),dye=new T.Color();
  const smooth=T.MathUtils.smoothstep;
  for(let k=0;k<pos.count;k++){
    const x=pos.getX(k),y=pos.getY(k)-.448,z=pos.getZ(k);
    if(x<-.345||x>.314||y<-.18||y>.137||Math.abs(z)<.044)continue;
    const w=smooth(Math.abs(z),.044,.098)*smooth(y,-.18,-.052)*(1-smooth(y,.082,.137));
    const fore=smooth(x,.016,.197);
    const center=lerp(-.224,.177,fore);
    dir.set((x-center)*.57,y+.01,z).normalize();
    v.fromBufferAttribute(norm,k).lerp(dir,.79*w).normalize();
    norm.setXYZ(k,v.x,v.y,v.z);
    const cream=smooth(-y+Math.max(0,x-.184)*.72,.03,.131);
    const ridge=smooth(y+.026+.02*cos(12*x)+.009*sin(32*x+10*z)-.42*Math.max(0,x),-.03,.08);
    const tint=blend(blend(tan,white,cream),0x463128,ridge);
    dye.fromBufferAttribute(col,k).lerp(tint,.94*w);
    col.setXYZ(k,dye.r,dye.g,dye.b);
  }
  this.skeleton=new T.Skeleton(bones);
  this.near=new T.SkinnedMesh(geometry,mat);
  this.near.bind(this.skeleton,new T.Matrix4());
  this.near.boundingSphere=new T.Sphere(new T.Vector3(0,.41,0),.82);
  this.near.receiveShadow=true;
  this.parts.add(this.near);
  this.far=new T.Mesh(geometry,mat);this.add(this.far);this.far.visible=false;
  for(const p of pieces)p.dispose();
 }
 reset(){
  this.visible=false;this.ready=false;this.timer=this.clock=this.phase=this.speed=this.stuck=this.patrol=this.look=0;
  this.path=[];this.guarding=false;this.body.rotation.z=0;
 }
 gait(speed,dt,height){
  const {x,z}=this.position,k=this.scale.x,cs=cos(this.rotation.y),sn=sin(this.rotation.y);
  const sample=(u,v)=>clamp((height(x+k*(u*cs+v*sn),z+k*(v*cs-u*sn))-this.position.y)/k,-.27,.27);
  const t=this.clock+=dt,run=clamp(speed/142,0,1),walk=clamp(speed/38,0,1);
  const a=this.phase=(this.phase+dt*Math.min(23,speed*.30))%(2*PI);
  const slope=clamp(atan2(sample(.23,0)-sample(-.23,0),.46),-.6,.6);
  const bob=.002*sin(3*t)-(.014+.017*run)*walk*cos(a)**2;
  const bodyY=this.body.position.y=.443+bob;
  this.body.rotation.z=slope;
  this.head.rotation.set(.038*sin(2.3*t),this.look+.13*sin(1.61*t),-.089+.046*walk*sin(2*a)-.68*slope);
  this.neck.rotation.z=-.16*run+.021*cos(2*t);
  this.tail.rotation.y=.38*sin(t*(this.guarding?4.3:6.5));
  this.tail.rotation.z=.05*sin(7*t)+.28*run;
  this.jaw.rotation.z=-.014-.15*run-.01*sin(10*t);
  for(let i=0;i<2;i++)this.ears[i].rotation.z=.11*sin(t*4+i)-.17*run;
  for(const leg of this.legs){
   const {hip,shin,ankle,paw,front,s,l1,l2,l3}=leg;
   const phase=a+((s===1)===front?PI:0)+(front?0:.18+.74*(1-run));
   const swing=Math.max(0,sin(phase))*walk;
   const stride=-cos(phase)*walk*(.079+.062*run),lift=swing*(front?.061+.038*run:.04+.028*run);
   // Sliding scapula carries the foreleg forward as the paw reaches.
   if(front)hip.position.x=.226+.29*stride;
   const dx=hip.position.x*cos(slope)-hip.position.y*sin(slope);
   const dy=bodyY+hip.position.x*sin(slope)+hip.position.y*cos(slope);
   const reach=(front?-.042:-.07)+s*.011+(front?.71:1)*stride;
   const footX=dx+reach*cos(slope)+.38*sin(slope);
   const level=sample(footX,hip.position.z);
   const pitch=clamp(atan2(sample(footX+.045,hip.position.z)-level,.045),-.63,.63);
   const drop=dy-level-.021-lift;
   // The wrist rolls over the toes. The raised hock stays behind the stifle.
   const distal=(front?.31:.058)+.74*slope+(front?1.34:2.2)*stride-(front?.92:-.28)*swing;
   const rx=footX-dx-l3*sin(distal),ry=drop-l3*cos(distal);
   const h=clamp(hypot(rx,ry),.085,l1+l2-.0005);
   const angle=atan2(rx,ry),bend=(front?-1:1)*Math.acos(clamp((h*h+l1*l1-l2*l2)/(2*l1*h),-1,1));
   hip.rotation.z=angle+bend-slope;
   shin.rotation.z=-bend-Math.asin(clamp(l1*sin(bend)/l2,-1,1));
   ankle.rotation.z=distal-slope-hip.rotation.z-shin.rotation.z;
   paw.rotation.z=pitch-distal-.45*swing;
   leg.contact=lift===0;
  }
 }
 dispose(){this.skeleton.dispose();this.near.geometry.dispose();this.coat.dispose()}
}
// The flock is the anchor, never David. The nearest member to the flock
// centre avoids following one stray or a rider across the map.
export function tend(dog,dt,mt,camp,watch,ground){
 const flock=mt.sheep,hero=mt.player.position,g=mt.guide,p=dog.position;
 if(!flock.length||!g){dog.reset();return}
 const guarding=!!watch.active;
 dog.timer-=dt;
 if(!dog.ready||dog.guarding!==guarding||dog.timer<=0){
  if(dog.guarding!==guarding)dog.path=[];
  dog.guarding=guarding;
  dog.timer=dog.visible?.32:.8;
  let x=0,z=0;
  for(const s of flock){x+=s.position.x;z+=s.position.z}
  x/=flock.length;z/=flock.length;
  let best=Infinity,anchor;
  for(const s of flock){
    const q=s.position,d=(x-q.x)**2+(z-q.z)**2;
    if(d<best){best=d;anchor=q}
  }
  const angle=atan2(x-hero.x,z-hero.z);
  const centre=guarding?camp:anchor;
  if(!dog.ready||(!dog.visible&&gap(p,centre)>520)||dog.stuck>2.8&&gap(p,centre)>145){
    p.copy(anchor);dog.ready=true;dog.stuck=0;dog.path.length=0;
    for(let j=0;j<10;j++){
      const a=angle+.62*j,q={x:anchor.x+sin(a)*42,z:anchor.z+cos(a)*42};
      if(!g.closed(q.x,q.z,15)){p.set(q.x,ground(q.x,q.z),q.z);break}
    }
  }
  if(guarding&&(!dog.path.length||dog.stuck>.85))dog.patrol+=.63;
  if(!guarding||!dog.path.length||dog.stuck>.85){
    dog.path=[];
    for(let j=0;j<10;j++){
      const a=guarding?dog.patrol+j*.41:angle+.85+j*2.4;
      const r=guarding?228:70;
      const q={x:centre.x+r*sin(a),z:centre.z+r*cos(a)};
      if(g.closed(q.x,q.z,15)||flock.some(s=>gap(s.position,q)<30))continue;
      if(gap(p,q)>470){
        const f=255/gap(p,q);
        q.x=p.x+(q.x-p.x)*f;q.z=p.z+(q.z-p.z)*f;
      }
      if(g.clear(p,q,14)){dog.path=[q];break}
      if(j===0&&gap(p,q)<460){
        const path=g.route(p,q);
        if(path?.length){dog.path=path;break}
      }
    }
  }
  dog.flockGap=gap(p,centre);
 }
 const range=gap(hero,p);
 dog.visible=range<(dog.mobile?1170:1580);
 const goal=dog.path[0];
 let speed=0;
 if(goal){
   const dist=gap(p,goal);
   if(dist<(dog.path.length>1?4:14))dog.path.shift();
   else{
    const yaw=atan2(p.z-goal.z,goal.x-p.x);
    const turn=atan2(sin(yaw-dog.rotation.y),cos(yaw-dog.rotation.y));
    dog.rotation.y+=clamp(turn,-dt*7,dt*7);
    speed=Math.min(dist/dt,guarding?48:clamp(dist*1.8,35,326))*clamp(1.4-Math.abs(turn)*.62,.16,1);
    const q={x:p.x+cos(dog.rotation.y)*dt*speed,z:p.z-sin(dog.rotation.y)*dt*speed};
    if(g.clear(p,q,13)){p.x=q.x;p.z=q.z;dog.stuck=0}
    else{speed=0;dog.path=[];dog.timer=Math.min(.15,dog.timer)}
   }
 }
 if(!speed&&dog.flockGap>140)dog.stuck+=dt;
 p.y=ground(p.x,p.z);
 if(!dog.visible)return;
 dog.far.visible=range>(dog.mobile?420:660);dog.parts.visible=!dog.far.visible;
 if(dog.far.visible)return;
 dog.look=guarding?.38*sin(dog.clock*2):0;
 dog.speed=lerp(dog.speed,speed,Math.min(1,12*dt));
 dog.gait(dog.speed,dt,ground);
}
