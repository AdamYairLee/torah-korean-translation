// Local +Z is forward. Build once, update just the joint palette while lit.
// All skin, mouth, claws, eyes and highlights share one indexed draw.
import * as T from "./three.module.js";
const V=(...p)=>new T.Vector3(...p), {sin,cos,PI,pow,abs,max,min}=Math;
const smooth=T.MathUtils.smoothstep, X=V(1,0,0), Y=V(0,1,0);
const colour=n=>new T.Color(n);
function sculpt(mobile){
  const p=[],rgb=[],data=[],indices=[],bones=[];
  function joint(){bones.push(new T.Matrix4());return bones.length-1;}
  // Parallel transported, variable cross sections. A row contains centre,
  // two radii and optionally a superellipse exponent or a bone override.
  function loft(bone,rows,n,paint,type=0,axis=Y,relief=0){
    let across;
    const path=rows.map(r=>V(...r)),ink=typeof paint==="function"?paint:()=>colour(paint);
    const count=mobile?max(5,Math.ceil(n*.62)):n;
    for(let j=0;j<rows.length;j++){
      const [x,y,z,w,d=w,e=1,id=bone]=rows[j],o=path[j];
      const dir=path[min(j+1,path.length-1)].clone().sub(path[max(0,j-1)]).normalize();
      if(!across)across=V().crossVectors(abs(dir.dot(axis))>.99?X:axis,dir).normalize();
      const up=V().crossVectors(dir,across).normalize();
      across.crossVectors(up,dir).normalize();
      for(let i=0;i<count;i++){
        const a=i*2*PI/count,b=cos(a),c=sin(a);
        const k=1+relief*(.6*cos(5*a)+.4*sin(3*a+j));
        const pt=o.clone().addScaledVector(across,k*w*Math.sign(b)*pow(abs(b),e))
          .addScaledVector(up,k*d*Math.sign(c)*pow(abs(c),e));
        const col=ink(b,c,j,pt),u=p.length/3,v=u+(i===count-1?1-count:1);
        p.push(pt.x,pt.y,pt.z);rgb.push(col.r,col.g,col.b);data.push(id,type);
        if(j)indices.push(u-count,v-count,u,u,v-count,v);
      }
    }
  }
  function lens(id,x,y,z,w,h,d,col,type=2,n=10){
    let rows=[],m=mobile?4:6;
    for(let j=0;j<=m;j++){
      const a=PI*(j/m-.5),r=max(.001,cos(a));
      rows.push([x,y,z+d*sin(a),w*r,h*r]);
    }
    loft(id,rows,n,col,type);
  }
  function bake(){
    const g=new T.BufferGeometry();
    for(const [name,a,k] of [["position",p,3],["color",rgb,3],["anatomy",data,2]])
      g.setAttribute(name,new T.Float32BufferAttribute(a,k));
    g.setIndex(indices);g.computeVertexNormals();
    g.boundingSphere=new T.Sphere(V(),24);
    return new T.Mesh(g,skin(bones));
  }
  return {loft,lens,joint,bones,bake,mobile};
}
const tmp=new T.Matrix4(),rot=new T.Euler();
function pivot(m,o,rx=0,ry=0,rz=0,dx=0,dy=0,dz=0){
  m.makeRotationFromEuler(rot.set(rx,ry,rz,"YXZ")).setPosition(o.x+dx,o.y+dy,o.z+dz);
  return m.multiply(tmp.makeTranslation(-o.x,-o.y,-o.z));
}
function viper({loft,lens,joint,bones,mobile}){
  const rows=[],N=mobile?24:36,dz=21/N;
  for(let i=0;i<=N;i++){
    const z=-12+i*dz,w=.024+.99*pow(smooth(z,-12,-2),.56)-.43*smooth(z,1,8.8);
    rows.push([0,w*.77,z,w,.81*w,.91,joint()]);
  }
  const skull=N,jaw=joint(),tongue=joint(),fang=joint();
  rows.push([0,.48,9.42,.64,.5,.86],[0,.51,9.94,.98,.56,.77],[0,.53,10.48,1.24,.62,.75],
    [0,.57,11.15,1.32,.64,.68],[0,.64,11.84,1.19,.58,.73],[0,.68,12.42,1,.52,.76],
    [0,.6,12.94,.84,.47,.73],[0,.56,13.39,.65,.38,.78],[0,.52,13.65,.44,.29,.8],[0,.48,13.73,.018,.02]);
  loft(skull,rows,24,(x,y,i,q)=>{
    if(i<=N)return colour(0xc09868).lerp(colour(0xf5d493),1-smooth(y,-.66,-.1));
    const eyeLine=.25*(q.z-11.8);
    return colour(y<-.41?0xf2d6a1:abs(y-eyeLine)<.34&&q.z<12.55?0x563321:y>.55?0xa47a51:0xc69559);
  },1);
  // Independent mandibular hinge, dark palate and recurved folding fangs.
  loft(jaw,[[0,.28,10,.05,.04],[0,.12,10.63,1.13,.23],[0,.05,11.3,1.12,.26],
    [0,.04,12.27,.9,.22],[0,.03,13.19,.63,.19],[0,.04,13.55,.35,.12],[0,.07,13.61,.02,.01]],18,
    (x,y)=>colour(y>.44?0x762933:0xedd29f),1);
  // Stretch the dark rear of the mouth between both moving jaws.
  for(const s of [-1,1]){
    loft(skull,[[s*.72,.16,10.88,.21,.11,1,jaw],[s*.84,.185,11.55,.185,.089,1,jaw],
      [s*.764,.183,11.79,.143,.081,1,skull],[s*.86,.19,11.05,.1,.075,1,skull]],9,0x793122);
  }
  lens(skull,0,.129,12.13,.87,.117,1.32,0x70272c,0);
  lens(jaw,0,.172,12.06,.772,.088,1.34,0x822a2a,0);
  loft(tongue,[[0,.19,13.18,.11,.04],[0,.19,13.75,.078,.039],[0,.1,14.5,.057,.03]],8,0x71172a);
  for(const s of [-1,1]){
    const line=(id,points,n,col,t=0)=>loft(id,points.map(([x,...rest])=>[x*s,...rest]),n,col,t);
    line(tongue,[[.018,.1,14.46,.045],[.16,.06,14.91,.035],[.29,.14,15.38,.004]],6,0x9e243d);
    line(fang,[[.48,.32,13,.123],[.49,-.04,13.07,.092],[.49,-.4,13,.055],[.48,-.69,12.8,.004]],9,0xffedd0);
    line(skull,[[1.12,.2,10.42,.022],[1.24,.14,11.1,.056],[1.08,.16,11.85,.047],[.87,.185,12.54,.04],[.65,.2,13.34,.023],[.24,.23,13.68,.015]],7,0x341d15);
    // Recessed socket, copper iris, vertical pupil, brow, nares and lip shields.
    lens(skull,s*1.062,.755,12.06,.178,.265,.296,0x291912);
    lens(skull,s*1.152,.756,12.074,.124,.209,.228,0xda9a3b,4,14);
    lens(skull,s*1.258,.753,12.116,.049,.196,.056,0x120a09,2);
    lens(skull,s*1.278,.831,12.133,.017,.032,.034,0xf9eccd,3,7);
    line(skull,[[1.13,.93,11.32,.028],[1.16,.998,11.74,.15,.11],[1.085,1.015,12.19,.159,.095],[.82,.96,12.68,.03]],9,0xb38c5c,1);
    lens(skull,s*.724,.718,13.16,.065,.105,.142,0x412415,0);
    lens(skull,s*.757,.736,13.18,.044,.061,.099,0x100908,0);
    for(let i=0;i<6;i++){
      let z=10.95+i*.407,x=[1.23,1.215,1.12,1,.878,.737][i];
      line(skull,[[x,.22,z,.035,.056],[x+.018,.289,z+.165,.058,.097],[x-.04,.27,z+.35,.018,.059]],7,i%3?0xe4bf84:0x966332,1);
    }
  }
  const hinge=V(0,.24,10.54),gum=V(0,.24,13),root=V(0,.2,13.23);
  return (f,t,load,hit,h)=>{
    const phase=f.phase*3.6,open=.139*load+.624*hit;
    const raise=1.48+3.02*load+1.07*hit+.12*sin(3*t);
    let x=.3*sin(2.3*t)+.23*sin(phase),z=8.5-2.33*load+2.37*hit;
    for(let i=N;i>=0;i--){
      const r=rows[i][2],u=smooth(r,1,9),a=phase+r*.486;
      const yaw=(1-u)*(.84+.14*load)*sin(a+.35*sin(t*2))+.086*sin(2*t)*u;
      const pitch=-raise*.185*4*u*(1-u)+u*(.035+.084*hit-.13*load+(h[1]-h[2])/9);
      const elev=raise*u+min(1,abs(z)/9)*(h[z<0?0:2]-h[1]);
      const m=bones[i].makeRotationFromEuler(rot.set(pitch,yaw,0,"YXZ"));
      m.setPosition(x,elev,z).multiply(tmp.makeTranslation(0,0,-r));
      x-=dz*sin(yaw)*cos(pitch);z-=dz*cos(yaw)*cos(pitch);
    }
    pivot(bones[jaw],hinge,open).premultiply(bones[skull]);
    pivot(bones[fang],gum,1.485-1.475*smooth(open,.125,.57)).premultiply(bones[skull]);
    const flick=(1-smooth(open,.01,.19))*smooth(sin(t*3.86),.25,.76)*(.76+.24*sin(t*27));
    pivot(bones[tongue],root,.087*sin(t*28),.117*sin(t*18),0,0,0,-2.26*(1-flick)).premultiply(bones[skull]);
  };
}
function scorpion({loft,lens,joint,bones,mobile}){
  const base=joint(),legs=[],claws=[],links=[],origin=V();
  const plate=0x503026,amber=0xa35625,rim=0xd18c42,black=0x1e1110;
  const shell=(x,y,j)=>colour(y<-.4?0x321713:j===1?amber:j===4?0x211615:plate)
    .multiplyScalar(.84+.36*abs(cos(6*x))+.17*y);
  // Seven overlapping tergites, with paired keels and flared margins.
  for(let i=0;i<7;i++){
    const z=-2.57+i*.426,w=.73+.44*sin((i+.13)*.438),y=.774+.09*sin(i*.49);
    loft(base,[[0,y,z-.328,w*.59,.32],[0,y,z-.26,w,.48,.74],[0,y,z-.15,w*1.02,.55,.72],
      [0,y,z+.18,w*.97,.54,.75],[0,y,z+.295,w*.85,.42],[0,y,z+.308,w*.5,.25]],18,shell,0,Y,.036);
    for(let j=-1;j<=1;j++){
      const x=j*w*.51;
      loft(base,[[x,y+.49,z-.24,.022],[x,y+.536,z-.11,.068,.046],[x,y+.52,z+.153,.009]],6,j?0x874321:amber);
    }
  }
  loft(base,[[0,.81,-.27,.46,.22],[0,.85,-.12,1.014,.55,.74],[0,.83,.36,1.04,.579,.63],
    [0,.785,1.07,.86,.55,.67],[0,.729,1.52,.76,.411,.7],[0,.704,1.72,.476,.27]],20,shell,0,Y,.037);
  for(const s of [-1,1]){
    function line(id,rows,n,col,k=0){loft(id,rows.map(([x,...r])=>[s*x,...r]),n,col,k,Y,.037);}
    line(base,[[.33,1.33,.11,.022],[.26,1.418,.55,.127,.07],[.11,1.34,1.06,.15,.112],[.18,1.156,1.51,.021]],9,0x653522);
    for(let j=0;j<4;j++){
      const r=j?.048:.086,z=j?1.22+.102*j:.841,x=s*(j?.79-.039*j:.143),y=j?1.08-.032*j:1.47;
      lens(base,x,y,z,r*1.04,r,r*1.15,0x0e0b09);
      lens(base,x+s*r*.31,y+r*.79,z+r*.47,r*.19,r*.14,r*.18,0xd8dcdb,3,6);
    }
    line(base,[[.24,.77,1.27,.16],[.264,.75,1.68,.244,.237,.73],[.216,.633,1.961,.158],[.08,.587,2.074,.017]],11,0x7a391b);
    line(base,[[.38,.71,1.76,.087],[.375,.535,1.998,.079],[.191,.502,2.087,.005]],7,black);
    for(let j=0;j<4;j++){
      const b=joint(),knee=joint(),foot=joint();
      const a=V(s*.78,.745,1.02-.528*j),x=[2.13,2.36,2.48,2.08][j],z=[1.93,.96,-.61,-1.89][j];
      const k=V(s*x,1.22+.131*j,z),u=V(s*(x+.784),.317,z+.6-.379*j);
      const tip=u.clone().add(V(s*.416,-.29,.22-.158*j));
      legs.push({a,k,u,b,knee,foot,phase:(j+(s>0?1:0))*PI+j*.28,s});
      const pt=(o,r,e=.76)=>[o.x,o.y,o.z,r,r*e,.84];
      const between=(a,b,f)=>a.clone().lerp(b,f);
      const legInk=(x,y,i)=>colour([black,0x844021,0xb35e27,0x874019,0x3e2115][i]);
      loft(b,[pt(a,.193),pt(between(a,k,.22),.222),pt(between(a,k,.49),.146),
        pt(between(a,k,.93),.125),pt(k,.113)],9,legInk);
      loft(knee,[pt(between(k,u,-.04),.07),pt(k,.153),pt(between(k,u,.24),.121),
        pt(between(k,u,.93),.073),pt(u,.07)],9,legInk);
      loft(foot,[pt(u,.083),pt(between(u,tip,.16),.091),pt(tip,.053),
        pt(tip.clone().add(V(s*.154,-.025,.07)),.008)],7,legInk);
      if(!mobile)for(let l=1;l<6;l++){
        const o=between(k,u,l*.152);
        loft(knee,[pt(o,.021),pt(o.add(V(s*.19,-.05,l%2?.132:-.132)),.002)],4,rim);
      }
    }
    const arm=joint(),finger=joint(),jointPos=V(s*.71,.813,1.073),pin=V(s*2.336,.857,3.51);
    claws.push({arm,finger,jointPos,pin,s});
    line(arm,[[.58,.76,.96,.17],[.93,.81,1.18,.253],[1.59,.74,1.28,.185],[1.89,.67,1.48,.248],[1.95,.692,1.68,.15]],12,shell);
    line(arm,[[1.8,.696,1.39,.178],[1.98,.689,1.61,.264],[2.45,.885,2.29,.216],[2.39,.871,2.66,.218]],11,amber);
    const clawPaint=(x,y,i)=>colour(i>5?black:i===5?0x682d15:i===1?rim:0x91441e).multiplyScalar(.86+.18*cos(x*7)+y*.19);
    line(arm,[[2.444,.881,2.399,.156],[2.485,.878,2.623,.395,.323],[2.442,.864,2.93,.545,.423,.74],
      [2.329,.85,3.34,.572,.397,.75],[2.083,.788,3.679,.336,.27],[1.874,.733,3.97,.184,.162],
      [1.493,.67,4.37,.113],[1.382,.636,4.56,.081],[1.406,.632,4.76,.007]],15,clawPaint);
    line(finger,[[2.46,.868,3.284,.114],[2.559,.862,3.569,.231,.205],[2.479,.822,3.868,.169],
      [2.29,.752,4.16,.145],[1.914,.696,4.54,.096],[1.695,.644,4.639,.064],[1.533,.616,4.62,.006]],11,
      (x,y,i)=>colour(i>=3?black:i===2?0x682d15:amber));
    for(let i=0;i<4;i++){
      const x=1.943-.123*i,z=3.985+i*.137;
      line(arm,[[x,.717,z,.063],[x+.093,.758,z+.136,.006]],6,black);
      line(finger,[[x+.303,.757,z+.115,.058],[x+.176,.696,z+.05,.004]],6,black);
    }
    for(let i=-1;i<=1;i++)line(arm,[[2.483+.205*i,1.157,2.65,.014],
      [2.451+.29*i,1.285-.056*abs(i),3.01,.047],[2.29+.28*i,1.237-.044*abs(i),3.358,.039],[2.094+.22*i,1.031,3.66,.008]],6,amber);
  }
  const path=[V(0,.798,-2.62),V(0,1.51,-3.54),V(0,2.89,-3.86),V(0,4.084,-3.248),V(0,4.72,-1.987),V(0,4.64,-.467)];
  for(let j=0;j<5;j++){
    const id=joint(),a=path[j],b=path[j+1],w=.428-.028*j;
    links.push({a,id});
    const ring=(f,r)=>[...a.clone().lerp(b,f).toArray(),r*w,r*w*.962,.764];
    loft(id,[ring(-.048,.558),ring(.091,1),ring(.55,.873),ring(.86,1.03),ring(.967,.91),ring(1.035,.581)],14,
      (x,y,i)=>colour([black,0x78401b,0x8c4519,0xb76525,0x69290e,black][i]).multiplyScalar(.762+.29*cos(8*x)),0,X,.08);
    for(const s of [-1,1])for(let l=0;l<3;l++){
      const o=a.clone().lerp(b,.245+.275*l);
      loft(id,[[s*w*.831,o.y,o.z,.073],[s*w*1.142,o.y+.054,o.z+.042,.017]],6,amber);
    }
  }
  const bulb=joint();links.push({a:path[5],id:bulb});
  loft(bulb,[[0,4.64,-.62,.187],[0,4.62,-.25,.324],[0,4.505,.134,.404,.384],
    [0,4.27,.44,.298],[0,4.087,.55,.182]],16,0x632812);
  loft(bulb,[[0,4.219,.45,.172],[0,3.996,.627,.177],[0,3.674,.712,.112],
    [0,3.342,.654,.059],[0,3.104,.51,.005]],11,0x211213,2);
  const brace=[-.31,-.18,-.065,.139,.125,.118],sting=[1.37,-.212,-.48,-.37,-.12,-.39];
  return (f,t,load,hit,h)=>{
    const step=f.phase*7,walk=f.moving?1:0,breath=sin(3*t);
    pivot(bones[base],origin,(h[0]-h[2])/7-.07*load-.018*hit,0,.026*walk*sin(step),0,.026*breath+.217*load,.56*hit);
    for(const {a,k,u,b,knee,foot,phase,s} of legs){
      const q=step+phase,lift=max(0,sin(q))*walk,arc=cos(q)*walk;
      pivot(bones[b],a,0,s*.227*arc,s*(.13*lift-.12*load)).premultiply(bones[base]);
      pivot(bones[knee],k,-arc*.07,0,s*(.127*lift-.047*load)).premultiply(bones[b]);
      pivot(bones[foot],u,0,0,-s*.226*lift).premultiply(bones[knee]);
    }
    for(const {arm,finger,jointPos,pin,s} of claws){
      pivot(bones[arm],jointPos,-.205*load+.005*hit+.043*sin(t*3.38+s),s*(.215*load-.175*hit),s*.07).premultiply(bones[base]);
      pivot(bones[finger],pin,0,s*(.116+.109*sin(t*3.2+s)+.34*load-.23*hit)).premultiply(bones[arm]);
    }
    let prev=base;
    for(let i=0;i<links.length;i++){
      const {a,id}=links[i];
      pivot(bones[id],a,brace[i]*load+
        sting[i]*hit+.016*sin(t*3-i*.57),0,.038*sin(t*2-i*.33)*(1-hit)).premultiply(bones[prev]);
      prev=id;
    }
  };
}
// The pigment and the relief are evaluated in rest space. Fade the fine
// pattern by its pixel footprint before taking derivatives to avoid shimmer.
function skin(bones){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.46});
  m.customProgramCacheKey=()=>"gihon-skin-"+bones.length;
  m.onBeforeCompile=s=>{
    s.uniforms.pose={value:bones};
    const bridge="varying vec3 hidePos; varying float surfaceKind;\n";
    s.vertexShader=bridge+"attribute vec2 anatomy; uniform mat4 pose["+bones.length+"];\n"+s.vertexShader
      .replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        mat4 link=pose[int(anatomy.x)];
        objectNormal=mat3(link)*objectNormal;
        hidePos=position;surfaceKind=anatomy.y;`)
      .replace("#include <begin_vertex>","vec3 transformed=(link*vec4(position,1.)).xyz;");
    s.fragmentShader=bridge+`
      float grit(vec3 p){
        vec3 v=fract(p*vec3(.1031,.1030,.0973));
        v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
      }
    `+s.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      vec3 p=hidePos;
      float relief=0.;
      float pixel=max(length(dFdx(p)),length(dFdy(p)));
      float grain=grit(floor(p*34.))-.5;
      grain*=1.-smoothstep(.009,.046,pixel);
      if(surfaceKind>.5&&surfaceKind<1.5){
        float z=p.z+.19*sin(p.z*2.32)+.08*sin(5.4*p.x+3.*p.z);
        float side=abs(p.x);
        float stripe=sin(z*1.93+side*2.56+.19*sin(p.x*7.));
        float mark=smoothstep(-.18,.22,stripe)*smoothstep(.34,.89,p.y);
        float line=1.-smoothstep(.07,.29,abs(stripe+.23));
        float rosette=smoothstep(.45,.84,cos(z*3.96-.83))*smoothstep(.27,.45,p.y)*(1.-smoothstep(.63,.94,p.y));
        float body=1.-smoothstep(8.,10.35,p.z);
        diffuseColor.rgb*=1.+body*(line*.54-.84*mark-.66*rosette*(1.-mark));
        vec2 grid=vec2(atan(p.x,p.y-.65)*4.45634,p.z*3.89+side*.79);
        if(p.z>9.3)grid=vec2((p.x-.47*p.y*sign(p.x))*5.1,p.z*4.68);
        grid.y+=.5*mod(floor(grid.x),2.);
        vec2 cell=fract(grid)-.5;
        float radius=length(cell*vec2(1.56,1.21))+.137*cell.y;
        float edge=smoothstep(.538,.727,radius);
        float keel=exp(-36.*cell.x*cell.x);
        float detail=1.-smoothstep(.038,.176,pixel);
        float scaleTone=grit(vec3(floor(grid),.26))-.5;
        diffuseColor.rgb*=1.+detail*(scaleTone*.37-edge*.365+.13*keel)+.112*grain;
        relief=detail*(.011*keel-.0095*edge-.004*cell.y);
        roughnessFactor=.426+detail*.13*edge+grain*.061;
      }else if(surfaceKind<.5){
        float fine=1.-smoothstep(.009,.083,pixel);
        float ridges=sin(p.z*41.+3.*sin(p.x*19.))+sin(p.y*44.+p.x*32.);
        relief=fine*(.0024*ridges+.00038*grain);
        diffuseColor.rgb*=1.+.16*grain+.053*fine*ridges;
        roughnessFactor=.369+grain*.097;
      }else{
        roughnessFactor=.178;
        if(surfaceKind>2.5&&surfaceKind<3.5)totalEmissiveRadiance+=.68*diffuseColor.rgb;
        if(surfaceKind>3.5)diffuseColor.rgb*=.8+.177*sin(41.*atan(p.y-.756,p.z-12.074))+.096*grain;
      }
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 r1=cross(dy,normal),r2=cross(normal,dx);
      float det=dot(dx,r1);
      vec3 grad=r1*dFdx(relief)+r2*dFdy(relief);
      normal=normalize(normal-clamp(sign(det)*grad/max(abs(det),1.e-8),vec3(-.23),vec3(.23)));
    `);
  };
  return m;
}
export function crawler(kind,mobile=false){
  const rig=sculpt(mobile),pose=kind==="snake"?viper(rig):scorpion(rig);
  const mesh=rig.bake(),h=mesh.userData.heights=[0,0,0];
  const shade=mesh.userData.shade=Array.from({length:9},()=>new T.Vector4());
  const v=V();
  mesh.name="Gihon "+kind;
  mesh.userData.motion=(f,time)=>{
    const wind=f.mode==="wind"?.56-f.timer:0;
    const hit=f.mode==="recover"?1-smooth(.57-f.timer,.041,.279):smooth(wind,.425,.56);
    const load=smooth(wind,0,.37)*(1-hit);
    pose(f,time,load,hit,h);
    if(kind==="snake"){
      const count=rig.mobile?24:36;
      for(let j=0;j<9;j++){
        const i=Math.round(count*j/8);
        v.set(0,0,-12+i*21/count).applyMatrix4(rig.bones[i]);
        shade[j].set(v.x,v.z,1.1+1.04*smooth(j,0,4),.73*smooth(j+.3,0,2)*(1-.72*smooth(j,5,8)));
      }
    }else{
      for(let j=0;j<9;j++){
        const k=j%3-1;
        shade[j].set(k*1.48,(Math.floor(j/3)-1)*1.96+.5*hit,k?1.61:2.39,k?.21:.68);
      }
    }
    mesh.scale.setScalar(f.mode==="fallen"?smooth(f.timer,0,.79):f.mode==="escape"?smooth(f.timer,0,.47):1);
  };
  return mesh;
}
