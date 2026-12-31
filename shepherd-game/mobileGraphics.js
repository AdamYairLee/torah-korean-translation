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
  // A single contiguous stream per pose. Never quantize normals or change
  // the CPU skinning path used on phones with sensitive joint precision.
  const stream=new T.InterleavedBuffer(new Float32Array(6*n),6).setUsage(T.StreamDrawUsage);
  const p=new T.InterleavedBufferAttribute(stream,3,0);
  const dir=new T.InterleavedBufferAttribute(stream,3,3);
  geom.setAttribute("position",p);geom.setAttribute("normal",dir);
  geom.setAttribute("uv",new T.BufferAttribute(bindUV,2));
  geom.setAttribute("restPoint",new T.BufferAttribute(rest,3));
  const surface=new T.Mesh(geom,mesh.material);
  surface.name="DavidMobileSurface";
  surface.frustumCulled=false;surface.receiveShadow=true;surface.castShadow=true;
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
    const a=rig.data,out=stream.array;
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
      const t=j*2;out[t]=px;out[t+1]=py;out[t+2]=pz;
      out[t+3]=nx;out[t+4]=ny;out[t+5]=nz;
    }
    stream.needsUpdate=true;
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
