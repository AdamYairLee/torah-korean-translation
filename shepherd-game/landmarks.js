// North = -Z. A playable interpretation of the extant stonework at el-Burnat.
// The identification with Joshua is traditional, not a settled excavation result.
import * as T from './three.module.js';
import {altarSite,pillowSite} from './north.js?v=3.33.0';
import {seed,outcrops,limestone} from './limestone.js?v=3.4.0';
import {ground} from './geography.js?v=3.33.0';

export function landmarks(scene,collide,mobile){
 const stone=limestone(mobile),sites=[];
 const glow={value:0};

 function site(loc,label,yaw,radius){
   const group=new T.Group(),height=ground(loc.x,loc.z);
   group.position.set(loc.x,height,loc.z);group.rotation.y=yaw;group.name=label;
   const dark=[],detail=outcrops(seed(568)),base=outcrops(seed(331)),c=Math.cos(yaw),s=Math.sin(yaw);
   function block(x,z,w,d,top){
     dark.push([x,z,w,d]);
     collide(loc.x+c*x+s*z,loc.z-s*x+c*z,w,d,yaw,'rough-altar',height-12,height+top);
   }
   function finish(surface=stone){
     const lod=new T.LOD();
     for(const [batch,dist] of [[detail,0],[base,radius*4]]){
       const g=batch.geometry(),col=g.attributes.color;
       for(let i=0;i<col.count;i++){
         const v=col.getX(i)*.35+col.getY(i)*.65;
         col.setXYZ(i,v*1.015,v,v*.947);
       }
       const m=new T.Mesh(g,surface);m.receiveShadow=true;m.castShadow=!dist;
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
     const entry={group,radius,label};sites.push(entry);return entry;
   }
   return {block,finish,base,detail};
 }
 const rand=seed(6833);
 {
   const {block,finish,base,detail}=site(altarSite,'예호슈아의 제단',-Math.atan(37.5/45),172);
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
   // Only the central pillow receives emission. Preserve the original
   // limestone normals, grain, colour and contact shadow at both LODs.
   const lit=limestone(mobile),prepare=lit.onBeforeCompile;
   lit.customProgramCacheKey=()=>"bethel-limestone-"+mobile;
   lit.onBeforeCompile=shader=>{
     prepare(shader);
     shader.uniforms.dreamLight=glow;
     shader.fragmentShader="uniform float dreamLight;\n"+shader.fragmentShader.replace(
       "#include <emissivemap_fragment>",`
       #include <emissivemap_fragment>
       float center=1.-smoothstep(9.,14.,length(rockP.xz-vec2(0.,1.)));
       float top=smoothstep(-1.,6.8,rockP.y);
       totalEmissiveRadiance+=vec3(1.,.64,.25)*dreamLight*center*mineral.x*(.15+.55*top);`);
   };
   const entry=finish(lit);
   entry.ascent=dream(scene,entry.group,mobile,glow);
 }
 return {
   near(p){for(const {group,radius,label} of sites)if(group.position.distanceToSquared(p)<radius*radius)return label},
   frame(p,hand,sec){
     for(const site of sites){
       const d=site.group.position.distanceToSquared(p);
       site.group.visible=d<(site.radius*12)**2;
       site.ascent?.(d,hand,sec);
     }
   }
 };
}
// A single depth-tested ribbon follows the ascent. Rail centres and rungs
// are evaluated continuously, so no individual steps or lights are spawned.
function dream(scene,group,mobile,glow){
  const clock={value:0};
  const mesh=new T.BufferGeometry(),xyz=[],uv=[],idx=[];
  const heights=mobile?[0,5,12,26,50,100,210,450,900,1800,4000,8400]:
    [0,3,6,10,15,22,31,44,62,88,124,175,250,360,510,740,1050,1550,2250,3300,5200,8400];
  for(const h of heights){
    const k=xyz.length/3;
    const width=8.0+8.5*(1-Math.exp(-h/110))+.003*h;
    for(const sign of [-1,1]){
      xyz.push(-.10*h,3.6+h,1-.39*h);
      uv.push(sign*2.15,width);
    }
    if(k)idx.push(k-2,k-1,k,k,k-1,k+1);
  }
  mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.setIndex(idx);mesh.computeBoundingSphere();mesh.boundingSphere.radius+=122;
  const mat=new T.ShaderMaterial({
    uniforms:{lightLevel:glow,phase:clock},
    transparent:true,blending:T.AdditiveBlending,depthTest:true,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true,toneMapped:false,
    vertexShader:`
      varying vec4 coord;
      void main(){
        vec3 axis=mat3(modelViewMatrix)*vec3(-.10,1.,-.39);
        vec3 foot=(modelViewMatrix*vec4(0.,3.6,1.,1.)).xyz;
        vec3 side=cross(axis,foot);
        if(dot(side,side)<.001)side=vec3(1.,0.,0.);
        vec3 eye=(modelViewMatrix*vec4(position,1.)).xyz;
        eye+=normalize(side)*(uv.x*uv.y);
        coord=vec4(uv.x*uv.y,position.y-3.6,-eye.z,uv.y);
        gl_Position=projectionMatrix*vec4(eye,1.);
      }`,
    fragmentShader:`
      varying vec4 coord;
      uniform float lightLevel,phase;
      void main(){
        float across=coord.x/coord.w;
        float x=abs(across),h=max(0.,coord.y);
        float rail=abs(x-1.);
        // Increase pitch with elevation. Retire subpixel steps before they alias.
        float level=log(1.+h*.0011)*76.;
        float pitch=max(fwidth(level),.001);
        float dx=max(fwidth(across),.001);
        float rung=abs(fract(level+.12)-.5);
        float clarity=1.-smoothstep(.24,.69,pitch);
        float railWidth=max(.051,dx*.68);
        float rungWidth=max(.055,pitch*.61);
        float bars=(1.-smoothstep(.0,railWidth*1.55,rail))*(.051/railWidth);
        float steps=(1.-smoothstep(.0,rungWidth*1.46,rung))*(.055/rungWidth)*clarity;
        steps*=1.-smoothstep(.96,1.075,x);
        float halo=exp2(-6.*rail)*.29+exp2(-11.*rung)*clarity*.20*(1.-smoothstep(.96,1.15,x));
        float veil=(1.-smoothstep(.48,2.12,x));
        float flow=.92+.08*cos(phase*.62-level*.62);
        float pool=exp2(-h*.122)*veil;
        float star=exp2(-18.*min(rail,rung)-4.*max(rail,rung))*clarity;
        float pulse=max(0.,cos(floor(level+.12)*2.4-phase*1.4));
        vec3 light=vec3(1.,.76,.39)*(bars*.88+steps*.71+halo);
        light+=vec3(1.,.89,.62)*(.54*pool+.46*star*pulse*pulse);
        light+=vec3(.38,.64,1.)*veil*(.10+.12*smoothstep(90.,680.,h));
        ${mobile?'':`
        float fleck=abs(fract(level*.48-phase*.26)-.5);
        float drift=abs(across-1.25*sin(floor(level*.48-phase*.26)*8.3+phase*.44));
        light+=vec3(1.,.84,.46)*.57*exp2(-34.*drift-55.*fleck)*clarity;`}
        float fade=(1.-smoothstep(650.,8200.,h))*smoothstep(2.,20.,coord.z);
        fade*=1.-smoothstep(1.76,2.14,x);
        fade*=smoothstep(0.,2.2,h);
        float peak=max(light.r,max(light.g,light.b));
        gl_FragColor=vec4(light/max(.0001,peak),min(1.,peak*.68)*lightLevel*fade*flow);
        #include <colorspace_fragment>
      }`
  });
  const ladder=new T.Mesh(mesh,mat);
  ladder.name="Bethel ascent";ladder.renderOrder=3;ladder.visible=false;
  group.add(ladder);
  // Prime both LOD levels' shared stone material and the transparent pass.
  const bed=group.children[0].levels[0].object;
  bed.name="Bethel stone";
  (scene.userData.prewarm??=[]).push(bed,ladder);
  const limit=mobile?1090:1450;
  return (distSq,hand,seconds)=>{
    const on=hand?.visible&&hand.userData.glow.intensity>0;
    if(!on||distSq>=limit*limit){
      ladder.visible=false;glow.value=0;return;
    }
    clock.value=seconds% (100*Math.PI);
    const strength=T.MathUtils.smoothstep(hand.userData.glow.intensity,0,87);
    glow.value=strength*(1-T.MathUtils.smoothstep(distSq,limit*limit*.38,limit*limit));
    ladder.visible=glow.value>.0001;
  };
}
