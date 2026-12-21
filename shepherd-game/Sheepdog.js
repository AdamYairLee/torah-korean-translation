import * as T from './three.module.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
import {animalSculpt,coatMaterial} from './CamelRig.js?v=3.23.0';
const {sin,cos,atan2,hypot,PI}=Math,{clamp,lerp}=T.MathUtils;
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function joint(owner,name,x,y,z=0){
 const a=new T.Bone();a.name=name;a.position.set(x,y,z);owner.add(a);return a;
}
// Local metres, X points along the muzzle. Fawn double coat, cream socks,
// dark saddle, tapered upright ears and a curled brush over the rump.
export class Sheepdog extends T.Group{
 constructor(mobile=false){
  super();this.name='Flock guardian';this.mobile=mobile;
  this.scale.setScalar(34);
  const mat=this.coat=coatMaterial(),{ell,loft,cord,fringe,finish}=animalSculpt(mat,mobile);
  const body=this.body=joint(this,'withers',0,.448);
  const neck=this.neck=joint(body,'ruff',.227,.019);
  const head=this.head=joint(neck,'face',.128,.171);
  const tail=this.tail=joint(body,'brush',-.279,.044);
  const jaw=this.jaw=joint(head,'jaw',.043,-.03);
  const tan=0xc68a50,white=0xf8e6c7,black=0x241918,cinnamon=0x96502b;
  const blend=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),clamp(f,0,1));
  loft(body,[[-.34,.012,.03,.03],[-.293,.006,.088,.082],[-.204,.005,.111,.109,.136],[-.095,.01,.098,.085,.106],[.06,-.002,.127,.112,.158],[.18,0,.132,.123,.188],[.258,.018,.103,.102,.155],[.292,.024,.059,.072,.084],[.301,.018,.008,.016]],tan,
    (x,y,z)=>blend(blend(tan,white,(-y-.068)*19),0x493328,(y+.017+.027*cos(12*x)+.012*sin(35*x+10*z)-.18*Math.max(0,x))*10));
  loft(neck,[[-.092,-.05,.08,.094],[.005,.013,.13,.119,.146],[.067,.098,.111,.099,.127],[.12,.166,.072,.077],[.168,.192,.043,.057]],white,
    (x,y,z)=>blend(white,tan,(-x+.63*y+.52*Math.abs(z)-.014)*22));
  for(const s of [-1,1])fringe(neck,[[.027,-.065,s*.115],[.105,.01,s*.088],[.159,.078,s*.071]],mobile?17:39,.043,white);
  loft(head,[[-.092,.013,.027,.035],[-.042,.01,.098,.093,.081],[.028,.008,.088,.086,.086],[.074,.006,.056,.069,.05],[.11,.001,.039,.054,.03],[.167,-.004,.033,.043,.025],[.183,-.003,.021,.033,.022]],tan,
    (x,y,z)=>blend(blend(tan,white,(-y-.018)*44+Math.max(0,.013-Math.abs(z))*57),0x40251b,(x-.082)*9));
  ell(head,.177,.008,0,.023,.021,.039,black,.06,-1);
  ell(jaw,.06,-.014,0,.067,.019,.039,black,.02);
  ell(jaw,.062,-.025,0,.064,.014,.036,white);
  ell(jaw,.096,-.015,0,.044,.01,.018,0xc66a67,-.24);
  this.ears=[];
  for(const s of [-1,1]){
   const ear=joint(head,'pinna',-.028,.061,.056*s);ear.rotation.x=s*.25;this.ears.push(ear);
   loft(ear,[[0,-.016,.032,.033],[0,.026,.027,.039],[-.006,.075,.018,.027],[-.009,.12,.003,.005]],cinnamon,
     (x,y)=>blend(tan,black,y*7.2),.42,10);
   loft(ear,[[.024,.014,.006,.024],[.023,.034,.008,.029],[.012,.071,.006,.02],[.001,.103,.002,.003]],0x6f4132,null,.35,8);
   ell(head,.06,.025,s*.069,.025,.016,.013,0x47241a,-.13);
   ell(head,.066,.024,s*.071,.014,.011,.012,0x2c1609,0,-1);
   ell(head,.074,.025,s*.075,.009,.008,.008,0x0b0806,0,-1);
   ell(head,.079,.029,s*.08,.0026,.0026,.0026,white);
   ell(head,.056,.05,s*.065,.02,.008,.013,0xe2ac6d,-.29,1);
   cord(head,[[.081,-.026,s*.058],[.12,-.03,s*.05],[.171,-.026,s*.029]],.004,black);
   ell(head,.188,.013,s*.023,.013,.006,.008,0x0d0906);
  }
  // Narrow leather collar and an aged brass buckle.
  const collar=joint(neck,'collar',.076,.108);collar.rotation.z=-.52;
  loft(collar,[[0,-.016,.114,.105],[0,.016,.111,.102]],0x793624,null,0,18,0);
  ell(collar,.113,-.012,0,.011,.021,.02,0xb7873d);
  loft(tail,[[.02,-.02,.037,.032],[-.052,.012,.048,.044],[-.102,.111,.055,.048],[-.057,.195,.055,.052],[.053,.207,.051,.046],[.124,.168,.043,.04],[.159,.122,.027,.028],[.169,.098,.004,.004]],tan,
   (x,y)=>blend(blend(tan,0x613b26,(y-.12)*7),white,(x-.068)*17));
  this.legs=[];
  for(const front of [false,true])for(const s of [-1,1]){
    const hip=joint(body,front?'scapula':'haunch',front?.185:-.221,-.041,s*.076);
    const shin=joint(hip,'shin',0,-.207),paw=joint(shin,'paw',0,-.217);
    loft(hip,[[0,.111,.022,.023],[0,.037,front?.069:.092,.059],[front?-.013:.015,-.072,front?.057:.084,.054],[.001,-.17,.037,.032],[0,-.224,.024,.024]],tan,
      (x,y)=>blend(tan,front?white:cinnamon,(front?-y-.062:y+.015)*8));
    loft(shin,[[0,.026,.029,.027],[0,-.02,.035,.033],[front?0:-.023,-.118,.024,.024],[0,-.205,.018,.019],[0,-.223,.013,.016]],white,
      (x,y)=>blend(white,tan,front?0:(y+.156)*14));
    ell(paw,.01,0,0,.046,.024,.034,white,0,.55);
    for(let k=-1;k<=1;k++)ell(paw,.039-.005*Math.abs(k),-.009,.018*k,.022,.015,.013,0xe6cfab);
    this.legs.push({hip,shin,paw,front,s});
  }
  finish();
  this.parts=joint(this,'near',0,0);this.parts.add(body);
  this.reset();this.gait(0,0,()=>0);
  // Pack the rigid joint batches into one draw, sharing the same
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
  const geometry=mergeGeometries(pieces);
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
  const sample=(u,v)=>clamp((height(x+k*(u*cs+v*sn),z+k*(v*cs-u*sn))-this.position.y)/k,-.17,.17);
  const t=this.clock+=dt,run=clamp(speed/135,0,1),walk=clamp(speed/47,0,1);
  const a=this.phase=(this.phase+dt*Math.min(24,speed*.19))%(2*PI);
  const slope=clamp(atan2(sample(.205,0)-sample(-.205,0),.41),-.51,.51);
  const bob=.003*sin(3*t)-.016*walk*Math.abs(sin(a));
  this.body.position.y=.433+bob;this.body.rotation.z=slope;
  this.head.rotation.set(.055*sin(2.3*t),this.look+.16*sin(1.61*t),-.06+.07*walk*sin(2*a)-.62*slope);
  this.neck.rotation.z=-.18*run+.028*cos(2*t);
  this.tail.rotation.y=.38*sin(t*(this.guarding?4.3:6.5));
  this.tail.rotation.z=.05*sin(7*t)+.32*run;
  this.jaw.rotation.z=-.12-.14*run-.05*sin(10*t);
  for(let i=0;i<2;i++)this.ears[i].rotation.z=.11*sin(t*4+i)-.17*run;
  for(const {hip,shin,paw,front,s} of this.legs){
   const phase=a+((s===1)===front?PI:0)+(front?0:.16);
   const stride=-cos(phase)*walk*(.082+.064*run),lift=Math.max(0,sin(phase))*(.066+.03*run)*walk;
   const top=hip.position.x*cos(slope)+.041*sin(slope);
   const dy=.433+bob+hip.position.x*sin(slope)-.041*cos(slope)-sample(top+stride,s*.076)-.024-lift;
   const h=clamp(hypot(stride,dy),.14,.4239);
   const angle=atan2(stride,dy),bend=(front?-1:1)*Math.acos(clamp((h*h+.207**2-.217**2)/(2*.207*h),-1,1));
   hip.rotation.z=angle+bend-slope;
   shin.rotation.z=-bend-Math.asin(clamp(.207*sin(bend)/.217,-1,1));
   paw.rotation.z=-(slope+hip.rotation.z+shin.rotation.z);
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
