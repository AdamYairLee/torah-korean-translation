// The far mesh reuses every attribute and index of the authored sheep LOD.
// Keep one pose per instance, including the individual fleece and ambient shade.
// The phone uniform path and all close / mounted sheep remain separate draws.
import * as T from './three.module.js';
export function flockDraw(scene,first,getFlock){
 const {mesh,far}=first,capacity=32,bones=mesh.skeleton.bones.length,tail=bones*4,width=tail+6;
 const pixels=new Float32Array(width*4*capacity);
 const pose=new T.DataTexture(pixels,width,capacity,T.RGBAFormat,T.FloatType);
 const src=mesh.material,material=src.clone(),matrix=new T.Matrix4();
 const key=src.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+'-flock-'+bones;
 material.onBeforeCompile=function(s,r){
   src.onBeforeCompile.call(this,s,r);
   s.uniforms.herdPose={value:pose};
   s.vertexShader=`#define USE_SKINNING
     attribute vec4 skinWeight;
     attribute vec4 skinIndex;
     uniform highp sampler2D herdPose;
     vec4 herd(int x){return texelFetch(herdPose,ivec2(x,gl_InstanceID),0);}
   `+s.vertexShader
    .replace('#include <skinning_pars_vertex>',`
      const mat4 bindMatrix=mat4(1.), bindMatrixInverse=mat4(1.);
      mat4 getBoneMatrix(float i){
        int k=4*int(i);
        return mat4(herd(k),herd(k+1),herd(k+2),herd(k+3));
      }`)
    .replace('uniform vec4 coat;uniform vec3 flick;','varying vec4 coat;')
    .replace('ram=animalRest;',`coat=herd(${tail});vec3 flick=herd(${tail+1}).xyz;ram=animalRest;`)
    .replace('uniform vec4 neighbours[4];uniform float pasture;','')
    .replace('modelMatrix*vec4(transformed,1.)','modelMatrix*instanceMatrix*vec4(transformed,1.)')
    .replace('float cover=.32*',`
       vec4 neighbours[4];
       for(int n=0;n<4;n++)neighbours[n]=herd(${tail+2}+n);
       float pasture=herd(${tail+1}).w;
       float cover=.32*`);
   s.fragmentShader=s.fragmentShader.replace('uniform vec4 coat;','varying vec4 coat;');
 };
 const batch=new T.InstancedMesh(far,material,capacity),members=[];
 batch.name='Far flock';batch.count=0;batch.visible=false;batch.receiveShadow=true;
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
 // Actor spheres have already passed the gameplay frustum test.
 batch.frustumCulled=false;scene.add(batch);(scene.userData.prewarm??=[]).push(batch);
 const before=scene.onBeforeRender,after=scene.onAfterRender;
 function restore(){
   for(const d of members)d.flockRig.mesh.visible=true;
   members.length=0;batch.visible=false;
 }
 scene.onBeforeRender=function(renderer,world,camera,target){
   before.call(this,renderer,world,camera,target);
   if(world!==scene)return;
   restore();
   for(const sheep of getFlock()){
     const d=sheep.userData,m=d.flockRig?.mesh;
     if(!sheep.visible||sheep.parent!==scene||!d.importedSheepModel?.visible||
        !m?.visible||m.geometry!==far||m.skeleton.bones.length!==bones||
        d.wool?.neighbours.length!==4||m.material.map!==src.map||m.castShadow)continue;
     members.push(d);
     if(members.length===capacity)break;
   }
   if(members.length<3){members.length=0;return}
   for(let j=0;j<members.length;j++){
     const d=members[j],{mesh:m,body,twitch}=d.flockRig,rig=m.skeleton;
     let offset=j*width*4;
     for(let n=0;n<bones;n++,offset+=16){
       // Attached skeletons have updated their inverse bind at this point.
       matrix.multiplyMatrices(m.bindMatrixInverse,rig.bones[n].matrixWorld)
          .multiply(rig.boneInverses[n]).multiply(m.bindMatrix).toArray(pixels,offset);
     }
     body.toArray(pixels,offset);twitch.toArray(pixels,offset+4);
     pixels[offset+7]=d.wool.base.value;
     for(let n=0;n<4;n++)d.wool.neighbours[n].toArray(pixels,offset+8+n*4);
     batch.setMatrixAt(j,m.matrixWorld);m.visible=false;
   }
   batch.visible=true;batch.count=members.length;
   batch.instanceMatrix.needsUpdate=true;pose.needsUpdate=true;
 };
 scene.onAfterRender=function(renderer,world,camera,...rest){
   if(world===scene)restore();
   after.call(this,renderer,world,camera,...rest);
 };
 return batch;
}

// The old single palm draw covered the entire valley. Compact the same
// matrices in place only when the visible subset changes.
export function trimPalms(scene,mesh){
 const all=mesh.instanceMatrix.array.slice(),count=mesh.count,shown=new Uint8Array(count).fill(1);
 const mat=new T.Matrix4(),view=new T.Frustum(),bounds=[];
 if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
 for(let j=0;j<count;j++){
   mesh.getMatrixAt(j,mat);
   bounds.push(mesh.geometry.boundingSphere.clone().applyMatrix4(mat));
 }
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const before=scene.onBeforeRender;
 scene.onBeforeRender=function(renderer,world,camera,target){
   before.call(this,renderer,world,camera,target);
   if(world!==scene||!mesh.visible||!mesh.parent?.parent)return;
   view.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   let dirty=false,n=0;
   for(let j=0;j<count;j++){
     const seen=+view.intersectsSphere(bounds[j]);
     if(shown[j]!==seen){dirty=true;shown[j]=seen}
     if(!seen)continue;
     if(dirty)for(let k=0;k<16;k++)mesh.instanceMatrix.array[n*16+k]=all[j*16+k];
     n++;
   }
   if(dirty){mesh.count=n;mesh.instanceMatrix.needsUpdate=true}
 };
}
