import * as T from './three.module.js';

// Only for the fixed pose used by the harbour evacuation. The residents in
// the walking world still use their original skeletons and animation clips.
export function convoy(scene,passengers){
 if(!passengers.length)return;
 const actor=passengers[0],parts=[];
 actor.updateMatrixWorld(true);
 actor.traverse(o=>{if(o.isMesh)parts.push(o)});
 const mesh=parts[0];
 if(parts.length!==1||!mesh.isSkinnedMesh||mesh.morphTargetInfluences||
   !mesh.material?.isMeshStandardMaterial||mesh.material.transparent||
   mesh.geometry.attributes.tangent||mesh.geometry.groups.length)return;
 const {geometry:g,skeleton:rig,bindMatrix:bind,bindMatrixInverse:inv}=mesh;
 const {position:p,normal:n,skinIndex:idx,skinWeight:w}=g.attributes;
 if(!p||!n||!idx||!w||!rig.bones.length)return;
 const bones=rig.bones.map((b,j)=>new T.Matrix4().multiplyMatrices(b.matrixWorld,rig.boneInverses[j])
    .premultiply(inv).multiply(bind).elements);
 // The pose is common to all passengers. Bake the same weighted affine
 // transforms as skinning_vertex and skinnormal_vertex, in mesh space.
 const xyz=new T.BufferAttribute(new Float32Array(p.count*3),3);
 const dir=new T.BufferAttribute(new Float32Array(p.count*3),3);
 for(let i=0;i<p.count;i++){
  let x=0,y=0,z=0,nx=0,ny=0,nz=0;
  const a=p.getX(i),b=p.getY(i),c=p.getZ(i),u=n.getX(i),v=n.getY(i),s=n.getZ(i);
  for(let j=0;j<4;j++){
   const f=w.getComponent(i,j);if(!f)continue;
   const m=bones[idx.getComponent(i,j)];if(!m)return;
   x+=f*(m[0]*a+m[4]*b+m[8]*c+m[12]);nx+=f*(m[0]*u+m[4]*v+m[8]*s);
   y+=f*(m[1]*a+m[5]*b+m[9]*c+m[13]);ny+=f*(m[1]*u+m[5]*v+m[9]*s);
   z+=f*(m[2]*a+m[6]*b+m[10]*c+m[14]);nz+=f*(m[2]*u+m[6]*v+m[10]*s);
  }
  if(!Number.isFinite(x+y+z+nx+ny+nz))return;
  xyz.setXYZ(i,x,y,z);dir.setXYZ(i,nx,ny,nz)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',xyz);geo.setAttribute('normal',dir);
 for(const key of ['uv','uv1','uv2','color'])if(g.attributes[key])geo.setAttribute(key,g.attributes[key].clone());
 if(g.index)geo.setIndex(g.index.clone());
 geo.setDrawRange(g.drawRange.start,g.drawRange.count);
 geo.computeBoundingSphere();
 const batch=new T.InstancedMesh(geo,mesh.material,passengers.length);
 batch.name='Tiberias evacuation';batch.userData.borrowedActor=true;
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;
 batch.receiveShadow=mesh.receiveShadow;scene.add(batch);
 const local=mesh.matrixWorld.clone(),matrix=new T.Matrix4(),sphere=new T.Sphere();
 const frustum=new T.Frustum();
 return {
  draw(camera){
   camera.updateMatrixWorld();
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   let count=0;
   for(const rider of passengers){
    if(!rider.visible)continue;
    rider.updateMatrix();
    matrix.multiplyMatrices(rider.matrix,local);
    sphere.copy(geo.boundingSphere).applyMatrix4(matrix);
    sphere.radius+=.25;
    if(frustum.intersectsSphere(sphere))batch.setMatrixAt(count++,matrix);
   }
   batch.count=count;batch.visible=count>0;
   if(count)batch.instanceMatrix.needsUpdate=true
  },
  dispose(){geo.dispose()}
 };
}
