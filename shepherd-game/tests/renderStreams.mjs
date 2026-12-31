// node tests/renderStreams.mjs
import assert from 'node:assert/strict'
import * as T from '../three.module.js'
import {followShadow} from '../daylight.js'
import {mobileDavid} from '../mobileGraphics.js'
import {submit} from '../battleStreams.js'

// A world shadow must follow a mounted player, but never a local-space actor.
for(const mobile of [true,false]){
 const world=new T.Scene(),field=new T.Scene(),rider=new T.Group(),mount=new T.Group()
 const renderer={shadowMap:{supportsCasterRoot:true,needsUpdate:false}}
 const light=new T.DirectionalLight()
 light.position.set(300,600,60);light.shadow.intensity=.8
 const sun=followShadow(renderer,world,{player:rider},[{light}],mobile)
 const eye=new T.PerspectiveCamera()
 world.add(mount);mount.add(rider)
 for(let j=0;j<60;j++){
  if(j%3===0)mount.add(rider)
  if(j%3===1)field.add(rider)
  if(j%3===2)world.add(rider)
  const enabled=j%3!==1
  renderer.shadowMap.needsUpdate=sun.shadow.needsUpdate=false
  rider.position.x=j*7
  world.updateMatrixWorld(true)
  world.onBeforeRender(renderer,world,eye,null)
  assert.equal(sun.shadow.intensity,enabled?.8:0)
  assert.equal(renderer.shadowMap.needsUpdate,enabled)
  assert.equal(sun.shadow.needsUpdate,enabled)
  if(enabled)assert.equal(sun.target.position.x,rider.position.x)
  sun.shadow.map??={}
 }
}
console.log('120 world/mount/battle transitions passed')

// Recreate the active prefix, including regrowth and missed drawing passes.
for(const size of [3,4,16]){
 const attr=new T.InstancedBufferAttribute(new Float32Array(48*size),size)
 const gpu=attr.array.slice()
 for(let j=0;j<180;j++){
  const count=j*29%49
  attr.array.fill(j,0,count*size)
  submit(attr,count)
  if(j%5===3||!count)continue
  if(attr.updateRanges.length){
   const [r]=attr.updateRanges
   assert.equal(r.count,count*size)
   gpu.set(attr.array.subarray(0,r.count))
   attr.clearUpdateRanges()
  }else gpu.set(attr.array)
  assert.deepEqual(gpu.slice(0,count*size),attr.array.slice(0,count*size))
 }
}
console.log('540 formation and effects stream steps passed')

// Compare the phone's interleaved positions and normals with independent
// rotations. A frozen or invalid pose must keep the last complete buffers.
const g=new T.BoxGeometry(1,2,4),n=g.attributes.position.count
g.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(n*4),4))
const weights=new Float32Array(n*4)
for(let j=0;j<n;j++)weights[j*4]=1
g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
const hero=new T.SkinnedMesh(g,new T.MeshStandardMaterial())
const bone=new T.Bone();hero.add(bone);hero.bind(new T.Skeleton([bone]))
const refresh=mobileDavid(hero),surface=hero.getObjectByName('DavidMobileSurface')
const {position,normal}=surface.geometry.attributes
assert.equal(position.data,normal.data)
for(let j=0;j<90;j++){
 bone.rotation.y=j*.14;bone.position.set(2,j*.32,-.3)
 hero.updateMatrixWorld(true)
 g.setDrawRange(j%3*3,18)
 assert.ok(refresh())
 assert.deepEqual(surface.geometry.drawRange,g.drawRange)
 for(let k=0;k<n;k++){
  const a=new T.Vector3().fromBufferAttribute(g.attributes.position,k).applyMatrix4(bone.matrixWorld)
  const b=new T.Vector3().fromBufferAttribute(g.attributes.normal,k).applyQuaternion(bone.quaternion)
  assert.ok(a.distanceTo(new T.Vector3().fromBufferAttribute(position,k))<1e-5)
  assert.ok(b.distanceTo(new T.Vector3().fromBufferAttribute(normal,k))<1e-5)
 }
 const version=position.data.version
 refresh()
 assert.equal(position.data.version,version)
 bone.matrixWorld.elements[0]=NaN
 assert.equal(refresh(),false)
 assert.equal(position.data.version,version)
}
console.log('90 mobile poses, normals, draw ranges and invalid input checks passed')

// Both bindings must read the same packed bone rows, even at full capacity.
import {band} from '../warBand.js'
{
 const g=new T.BoxGeometry()
 g.setAttribute('facePoint',g.attributes.position.clone())
 const size=g.attributes.position.count
 for(const name of ['skinWeight','skinIndex'])g.setAttribute(name,new T.Float32BufferAttribute(new Float32Array(size*4),4))
 for(let i=0;i<size;i++)g.attributes.skinWeight.setX(i,1)
 const actor=new T.SkinnedMesh(g,new T.MeshStandardMaterial())
 const bone=new T.Bone()
 actor.add(bone)
 actor.bind(new T.Skeleton([bone]))
 const lens=new T.PerspectiveCamera(70,1,.1,1000)
 const gear={lite:true,begin(){},place(){},end(){}}
 for(const count of [8,24]){
  const army=band(new T.Scene(),[actor,actor],gear,null,count)
  const {batch,vat,palette}=army.pools[1]
  const rows=vat.image.data
  for(const maxVertexUniforms of [256,399,400,1023,1024,4096]){
   const shader={vertexShader:'',fragmentShader:'',uniforms:{}}
   batch.material.onBeforeCompile(shader,{capabilities:{maxVertexUniforms}})
   if(count<=8&&maxVertexUniforms>=39*count+88){
    assert.equal(shader.uniforms.rankRows.value,rows)
    assert.ok(shader.vertexShader.includes('rankRows['+count*39+']'))
   }else assert.equal(shader.uniforms.atlasPose.value,vat)
  }
  const foes=Array.from({length:count},(_,id)=>({id,x:id,z:-210,yaw:0,width:1,height:1,depth:1,kind:1,face:.6,flash:0,color:new T.Color(),clip:'cut',phase:id/count}))
  army.draw(foes,lens,0)
  assert.equal(batch.count,count)
  for(let j=0;j<count*13;j++)for(let r=0;r<3;r++)for(let c=0;c<4;c++){
   const v=rows[j*12+r*4+c]
   assert.ok(Number.isFinite(v))
   assert.equal(v,palette[j*16+c*4+r])
  }
  // Saturation must leave the most recent buffers intact. Once the driver
  // is ready, the visible pose has to match an unthrottled game tick.
  const reference=band(new T.Scene(),[actor,actor],gear,null,count)
  const clones=foes.map(a=>({...a}))
  reference.draw(clones,lens,0)
  for(let tick=1;tick<=90;tick++){
   const show=tick%6===0
   const before=batch.instanceMatrix.version
   for(const group of [clones,foes])for(const a of group){
    a.clip=tick%13<6?'cut':'thrust'
    a.phase=(a.id+tick)%30/30
    a.z=-260+tick
    a.x=tick%17===0?700:a.id
   }
   reference.draw(clones,lens,tick/60)
   army.draw(foes,lens,tick/60,show)
   assert.deepEqual(foes,clones)
   if(!show){assert.equal(batch.instanceMatrix.version,before);continue}
   const expected=reference.pools[1]
   assert.equal(batch.count,expected.batch.count)
   assert.deepEqual(rows,expected.vat.image.data)
   assert.deepEqual(batch.instanceMatrix.array,expected.batch.instanceMatrix.array)
  }

 }
 console.log('8/24 actor palette and texture fallback passed')
}
