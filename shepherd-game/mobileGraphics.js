import * as T from "./three.module.js";

// The mobile GLBs store coordinates up to 16383 and reciprocal scales
// around 0.00006 in the inverse binds. Resolve transforms in mesh space
// before uploading them. Keep the Three mixer, bone attachments and pose.
function palette(mesh) {
  const {bones,boneInverses}=mesh.skeleton;
  const local=new T.Matrix4(), data=new Float32Array(bones.length*16);
  function update(){
    for(let j=0;j<bones.length;j++){
      local.multiplyMatrices(mesh.bindMatrixInverse,bones[j].matrixWorld)
        .multiply(boneInverses[j]).multiply(mesh.bindMatrix);
      local.toArray(data,16*j);
    }
  }
  return {data,update};
}

// David alone uses an ordinary dynamic mesh. No GPU bone fetch, joint
// attributes, half-float matrix arithmetic or alternate character model.
// The original skinned mesh stays in the hierarchy for equipment and IK.
export function mobileDavid(mesh){
  const g=mesh.geometry,{position,normal,skinIndex,skinWeight,uv}=g.attributes;
  const rig=palette(mesh),n=position.count;
  const rest=new Float32Array(n*3),directions=new Float32Array(n*3);
  const links=new Uint16Array(n*4),weights=new Float32Array(n*4);
  const v=new T.Vector3(),bindUV=new Float32Array(n*2);
  for(let i=0;i<n;i++){
    v.fromBufferAttribute(position,i).toArray(rest,3*i);
    v.fromBufferAttribute(normal,i).toArray(directions,3*i);
    bindUV[i*2]=uv.getX(i);bindUV[i*2+1]=uv.getY(i);
    for(let k=0;k<4;k++){
      const w=skinWeight.getComponent(i,k),j=skinIndex.getComponent(i,k);
      if(w && j>=mesh.skeleton.bones.length)throw Error("Invalid David joint");
      links[4*i+k]=j*16;
      weights[4*i+k]=w;
    }
  }
  const geom=new T.BufferGeometry();
  geom.setIndex(g.index);
  if(g.attributes.color)geom.setAttribute("color",g.attributes.color);
  const dynamic=()=>new T.BufferAttribute(new Float32Array(3*n),3).setUsage(T.DynamicDrawUsage);
  const p=dynamic(),dir=dynamic();
  geom.setAttribute("position",p);geom.setAttribute("normal",dir);
  geom.setAttribute("uv",new T.BufferAttribute(bindUV,2));
  geom.setAttribute("restPoint",new T.BufferAttribute(rest,3));
  const surface=new T.Mesh(geom,mesh.material);
  surface.name="DavidMobileSurface";
  surface.frustumCulled=false;
  // Layers affect this draw only. Keep updating all bones and descendants.
  mesh.layers.disableAll();
  mesh.add(surface);
  const materials=new WeakMap();
  const last=new Float32Array(rig.data.length).fill(NaN);
  function update(){
    const source=mesh.material;
    let mat=materials.get(source);
    if(!mat){
      mat=source.clone();
      if(!source.userData.formal){mat.roughnessMap=null;mat.metalnessMap=null;mat.metalness=0;}
      mat.precision="highp";
      if(source.name==="Indigo mantle · woven gold"||source.name==="David · loom"){
        mat.customProgramCacheKey=()=>"mobile-linen-315-"+source.name;
        mat.onBeforeCompile=s=>{
          source.onBeforeCompile(s);
          s.vertexShader="attribute vec3 restPoint;\n"+s.vertexShader.replace("cloth=(position+","cloth=(restPoint+");
        };
      }
      materials.set(source,mat);
    }
    surface.material=mat;
    geom.setDrawRange(g.drawRange.start,g.drawRange.count);
    rig.update();
    const a=rig.data,out=p.array,norm=dir.array;
    // Keep the last complete pose if an interrupted clip has a bad joint.
    let dirty=false;
    for(let i=0;i<a.length;i++){
      if(!Number.isFinite(a[i]))return false;
      if(last[i]!==a[i])dirty=true;
    }
    if(!dirty)return true;
    last.set(a);
    for(let i=0,j=0;i<n;i++,j+=3){
      const x=rest[j],y=rest[j+1],z=rest[j+2];
      const u=directions[j],v=directions[j+1],w=directions[j+2];
      let px=0,py=0,pz=0,nx=0,ny=0,nz=0;
      for(let k=i*4;k<i*4+4;k++){
        const f=weights[k];
        if(!f)continue;
        const b=links[k];
        px+=f*(x*a[b]+y*a[b+4]+z*a[b+8]+a[b+12]);
        py+=f*(x*a[b+1]+y*a[b+5]+z*a[b+9]+a[b+13]);
        pz+=f*(x*a[b+2]+y*a[b+6]+z*a[b+10]+a[b+14]);
        nx+=f*(u*a[b]+v*a[b+4]+w*a[b+8]);
        ny+=f*(u*a[b+1]+v*a[b+5]+w*a[b+9]);
        nz+=f*(u*a[b+2]+v*a[b+6]+w*a[b+10]);
      }
      out[j]=px;out[j+1]=py;out[j+2]=pz;
      norm[j]=nx;norm[j+1]=ny;norm[j+2]=nz;
    }
    p.needsUpdate=dir.needsUpdate=true;
    return true;
  }
  if(!update())throw Error("Invalid first pose");
  return update;
}

// A single palette per animal or pedestrian. Only visible actors update,
// no per-vertex CPU work for the flock and no floating-point bone sampler.
export function mobileActors(model){
  model.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return;
    const count=mesh.skeleton.bones.length;
    if(!count||count>48)return;
    const rig=palette(mesh),seen=new WeakSet();
    const own=m=>m.clone();
    mesh.material=Array.isArray(mesh.material)?mesh.material.map(own):own(mesh.material);
    function prepareMaterial(mat){
      if(seen.has(mat))return;
      seen.add(mat);
      const prepare=mat.onBeforeCompile,key=mat.customProgramCacheKey();
      mat.customProgramCacheKey=()=>key+"-mobile-rig-"+count;
      mat.onBeforeCompile=(shader,r)=>{
        prepare.call(mat,shader,r);
        shader.uniforms.joints={value:rig.data};
        shader.vertexShader=shader.vertexShader.replace("#include <skinning_pars_vertex>",`
          uniform highp mat4 joints[${count}];
          const mat4 bindMatrix=mat4(1.);
          const mat4 bindMatrixInverse=mat4(1.);
          mat4 getBoneMatrix(float i){return joints[int(i)];}`);
      };
      mat.needsUpdate=true;
    }
    for(const mat of [mesh.material].flat())prepareMaterial(mat);
    const previous=mesh.onBeforeRender;
    mesh.onBeforeRender=function(renderer,scene,camera,geometry,mat,group){
      previous.call(this,renderer,scene,camera,geometry,mat,group);
      prepareMaterial(mat);
      rig.update();
    };
  });
  return model;
}

// One deterministic atlas and one branching pattern at all three distances.
// Keeping leaf islands separate prevents simplified geometry bridging empty air.
export function oliveLevels(mobile=true){
  const V=T.Vector3,pi=Math.PI;
  let state=8327;
  const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const size=mobile?128:256,data=new Uint8Array(size*size*4);
  function dab(x,y,a,len,width,light){
    const L=len*size,W=Math.max(1,width*size),sx=x*size,sy=y*size;
    const cs=Math.cos(a),sn=Math.sin(a),r=Math.ceil(L+W);
    for(let i=Math.max(0,Math.floor(sx)-r);i<Math.min(size,sx+r);i++)
    for(let j=Math.max(0,Math.floor(sy)-r);j<Math.min(size,sy+r);j++){
      const u=((i-sx)*cs+(j-sy)*sn)/L,v=((j-sy)*cs-(i-sx)*sn)/W;
      if(Math.abs(u)>=1||Math.abs(v)>1-u*u)continue;
      const k=4*(i+j*size),m=light*(v<0?.87:1.04);
      data[k]=data[k+1]=data[k+2]=Math.min(255,m);data[k+3]=255;
    }
  }
  for(let j=0;j<27;j++){
    const a=j*2.4+.25*rnd(),r=.17+.28*rnd(),dx=Math.cos(a),dy=Math.sin(a);
    dab(.5+.47*dx*r,.5+.47*dy*r,a,r*.54,.005,84);
    for(let k=0;k<18;k++){
      const d=r*(.13+.86*rnd()),s=k%2?1:-1,b=a+s*(.41+.72*rnd());
      dab(.5+dx*d+.042*Math.cos(b),.5+dy*d+.042*Math.sin(b),b,.036+.037*rnd(),.008+.008*rnd(),96+155*rnd());
    }
  }
  // Small opaque patch for bark samples at every usable mip.
  dab(.5,.5,0,.112,.109,242);
  // Extend the leaf tone into transparent texels. Black mip neighbours
  // otherwise leave soot-coloured outlines on narrow sunlit leaves.
  for(let k=0;k<data.length;k+=4)if(!data[k+3])data[k]=data[k+1]=data[k+2]=148;
  const map=new T.DataTexture(data,size,size);
  map.generateMipmaps=true;map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
  const mat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.375,side:T.DoubleSide});
  mat.userData.oliveSprays=true;
  const limb=[],fork=new V(.018,.235,-.015);
  for(let k=0;k<13;k++){
    const a=2.4*k,r=k<8?.246+rnd()*.104:.057+rnd()*.13;
    const end=new V(r*Math.cos(a),k<8?.47+.115*rnd():.67+.126*rnd(),r*Math.sin(a));
    const joint=end.clone().lerp(fork,.46);
    joint.y-=.044;joint.z+=.042*Math.cos(a);
    limb.push({end,joint,r:.136+.042*rnd(),tint:.83+.27*rnd()});
  }
  function canopy(level){
    const pts=[],uv=[],colors=[],indices=[],normals=[];
    function vert(p,n,color,u=.5,v=.5){
      pts.push(p.x,p.y,p.z);uv.push(u,v);
      colors.push(color.r,color.g,color.b);normals.push(n.x,n.y,n.z);
    }
    function wood(path,radii,N,grain){
      const dir=new V(),axis=new V(),side=new V(),offset=new V();
      for(let j=0;j<path.length;j++){
        dir.subVectors(path[Math.min(j+1,path.length-1)],path[Math.max(0,j-1)]).normalize();
        axis.set(0,0,1).cross(dir).normalize();side.crossVectors(dir,axis);
        const first=pts.length/3;
        for(let i=0;i<N;i++){
          const a=2*pi*i/N+j*.175,wrinkle=grain?Math.cos(a*5-j*.6):0;
          offset.copy(axis).multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a));
          const color=new T.Color(0x89725b).multiplyScalar((.72+.23*wrinkle+.12*rnd())*(j?.98:.72));
          vert(path[j].clone().addScaledVector(offset,radii[j]*(1+.18*wrinkle)),offset,color);
          if(j){
            const h=first+i,b=first+(i+1)%N;
            indices.push(h-N,b-N,h,b-N,b,h);
          }
        }
      }
    }
    const near=level===0,far=level===2;
    state=492;
    const base=new V(0,-.055,0);
    if(far)wood([base,fork],[.051,.036],5);
    else wood([base,new V(-.011,.019,.005),new V(-.027,.118,.013),fork,new V(.034,.305,-.012)],
      [.09,.068,.047,.053,.024],near?(mobile?10:17):6,true);
    if(near)for(let k=0;k<5;k++){
      const a=k*2.4;
      wood([new V(-.019,.124,0),new V(.06*Math.cos(a),.007,.06*Math.sin(a)),new V(.133*Math.cos(a),-.051,.133*Math.sin(a))],[.019,.027,.01],mobile?4:6);
    }
    for(const [key,{end,joint,r,tint}] of limb.entries()){
      state=382+key*2467;
      if(near)wood([fork,joint,end],[.024,.015,.004],mobile?5:7,true);
      else wood([fork,end],[.019,.005],far?3:4);
      const count=near?(mobile?7:16):far?1:mobile?3:4;
      state=775+key*442;
      for(let j=0;j<count;j++){
        const a=rnd()*pi,center=end.clone();
        if(j)center.add(new V(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(j<4?.191:.237));
        const span=r*(j>3?.438:j?.68:1.14)*(mobile&&near?.91:1),tone=tint*(.61+.57*center.y);
        const hue=new T.Color(j%3===0?0x889059:0x768148);
        for(let turn=0;turn<(j>3||(mobile&&j>0)?2:3);turn++){
          const b=a+turn*pi/(j>3||(mobile&&j>0)?2:3),right=new V(Math.cos(b),0,Math.sin(b));
          const up=new V(-right.z*.65,turn===2?.32:1,right.x*.65).normalize();
          const start=pts.length/3;
          for(const [x,y] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
            const offset=right.clone().multiplyScalar(x*span).addScaledVector(up,y*span*.88);
            const n=offset.clone().normalize();n.y+=1.15;
            const color=hue.clone().multiplyScalar(tone*(y>0?1.12:.72));
            vert(center.clone().add(offset),n.normalize(),color,(x+1)*.5,(y+1)*.5);
          }
          indices.push(start,start+1,start+2,start,start+2,start+3);
        }
      }
    }
    const geom=new T.BufferGeometry();
    for(const [key,values,n] of [["position",pts,3],["normal",normals,3],["color",colors,3],["uv",uv,2]])
      geom.setAttribute(key,new T.Float32BufferAttribute(values,n));
    geom.setIndex(indices);geom.computeBoundingSphere();
    return [geom,mat];
  }
  return [canopy(0),canopy(1),canopy(2)];
}
