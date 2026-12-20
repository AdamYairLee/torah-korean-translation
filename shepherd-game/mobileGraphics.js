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

// The source tree has separate islands for thousands of leaves. Collapsing
// their vertices together produces stretched triangles. Use the same fork
// points and differently sampled sprays at each detail level.
export function oliveLevels(source){
  let seed=4816;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const size=128,data=new Uint8Array(size*size*4);
  // Cut-out silvery leaves with an opaque core that survives mip filtering.
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*(x+y*size),r=Math.hypot(x-64,y-64);
    data[i]=data[i+1]=data[i+2]=150;
    data[i+3]=r<30?255:0;
  }
  for(let j=0;j<680;j++){
    const a=rand()*Math.PI*2,d=Math.sqrt(rand())*(47+7*Math.sin(5*a));
    const cx=64+d*Math.cos(a),cy=64+d*Math.sin(a),t=a+rand()*2-1;
    const u=Math.cos(t),v=Math.sin(t),l=4+rand()*5,h=1.4+rand()*1.6;
    const value=110+rand()*144;
    for(let y=Math.floor(cy)-9;y<=cy+9;y++)for(let x=Math.floor(cx)-9;x<=cx+9;x++){
      const dx=x-cx,dy=y-cy;
      if(((u*dx+v*dy)/l)**2+((u*dy-v*dx)/h)**2>1)continue;
      const i=4*(x+y*size);
      data[i]=data[i+1]=data[i+2]=value;data[i+3]=255;
    }
  }
  const map=new T.DataTexture(data,size,size);
  map.generateMipmaps=true;map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
  const mat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.39,side:T.DoubleSide});
  mat.userData.oliveSprays=true;
  const V=T.Vector3,foot=new V(0,-.023,-.024),fork=new V(.008,.24,-.031);
  const groups=[];
  for(let i=0;i<13;i++){
    const a=i*2.4,b=i<8?.29:.143;
    const top=new V(.83*b*Math.cos(a),i<8?.44+.15*rand():.68+.105*rand(),b*Math.sin(a));
    groups.push([top,.138+.043*rand(),.77+.34*rand()]);
  }
  function canopy(level){
    seed=945;
    const pts=[],uv=[],colors=[],indices=[],normals=[];
    function vert(p,n,color,u=.5,v=.5){
      pts.push(p.x,p.y,p.z);uv.push(u,v);
      colors.push(color.r,color.g,color.b);normals.push(n.x,n.y,n.z);
    }
    function branch(base,top,r1,r2,N){
      let k=pts.length/3;
      for(let j=0;j<N;j++){
        const a=2*Math.PI*j/N,n=new V(Math.cos(a),0,Math.sin(a));
        const bark=new T.Color(0x684736).multiplyScalar(.7+rand()*.4);
        vert(base.clone().addScaledVector(n,r1),n,bark);
        vert(top.clone().addScaledVector(n,r2),n,bark);
        const i=k+2*j,m=k+2*((j+1)%N);
        indices.push(i,i+1,m,m,i+1,m+1);
      }
    }
    if(level===0){
      // Retain the sculpted base of the original tree, without any of
      // the decimated triangles spanning the crown.
      const {position,normal}=source.attributes,index=source.index;
      const ids=new Map(),pos=new V(),dir=new V(),bark=new T.Color(0x805538);
      for(let k=0;k<index.count;k+=3){
        const a=index.getX(k),b=index.getX(k+1),c=index.getX(k+2);
        if(Math.min(position.getY(a),position.getY(b),position.getY(c))>.29)continue;
        for(const j of [a,b,c]){
          if(!ids.has(j)){
            ids.set(j,pts.length/3);
            vert(pos.fromBufferAttribute(position,j),dir.fromBufferAttribute(normal,j),bark);
          }
          indices.push(ids.get(j));
        }
      }
    }
    branch(foot,fork,.044,.032,level===2?5:8);
    for(const [end,r,tint] of groups){
      branch(fork,end,.017,.005,level===2?3:5);
      const count=[14,4,1][level];
      for(let i=0;i<count;i++){
        const c=end.clone(),a=rand()*Math.PI;
        if(i)c.add(new V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(.21));
        const size=r*(i>3?.4:i?.61:1.1);
        if(i>3)c.add(new V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(.113));
        const color=new T.Color(0x687346).multiplyScalar((.5+.55*c.y)*tint);
        for(let turn=0;turn<3;turn++){
          const angle=a+turn*Math.PI/3;
          const right=new V(Math.cos(angle),0,Math.sin(angle));
          const up=new V(-right.z*.63,turn===2?.31:1,right.x*.63).normalize();
          const start=pts.length/3;
          for(const [x,y] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
            const offset=right.clone().multiplyScalar(x*size).addScaledVector(up,y*size);
            const n=offset.clone().normalize();n.y+=1.36;
            vert(c.clone().add(offset),n.normalize(),color,(x+1)*.5,(y+1)*.5);
          }
          indices.push(start,start+1,start+2,start,start+2,start+3);
        }
      }
    }
    const geom=new T.BufferGeometry();
    for(const [key,values,n] of [["position",pts,3],["normal",normals,3],["color",colors,3],["uv",uv,2]])
      geom.setAttribute(key,new T.Float32BufferAttribute(values,n));
    geom.setIndex(indices);
    return [geom,mat];
  }
  return [canopy(0),canopy(1),canopy(2)];
}
