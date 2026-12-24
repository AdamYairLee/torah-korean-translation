// Development only. Run from shepherd-game with meshoptimizer 0.24.0 installed.
import {MeshoptSimplifier as simp,MeshoptEncoder as enc} from 'meshoptimizer';
import * as T from '../three.module.js'; import fs from 'node:fs';import {MeshoptDecoder} from '../meshopt_decoder.module.js';import {GLTFLoader} from '../GLTFLoader.js';
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({height:1,width:1});
const io=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
for(const f of ['animals/sheep-329','mobile/animals/sheep-329']){
 const a=await io.parseAsync(new Uint8Array(fs.readFileSync('assets/models/'+f+'.glb')).buffer,'');let m;a.scene.traverse(o=>{if(o.isSkinnedMesh)m=o});
 const g=m.geometry,p=g.attributes.position,v=new T.Vector3(),pos=new Float32Array(p.count*3),a1=new Float32Array(p.count*2);
 for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).multiplyScalar(m.scale.x).toArray(pos,3*j);a1[2*j]=g.attributes.uv.getX(j);a1[2*j+1]=g.attributes.uv.getY(j)}
 let index=Uint32Array.from(g.index.array);await Promise.all([simp.ready,enc.ready]);
 let out=[];
 for(const target of f.includes('mobile')?[3400]:[24000,7000]){
 let [idx,err]=simp.simplifyWithAttributes(index,pos,3,a1,2,[.27,.27],null,target*3,.06,["Prune"]);
 const bin=enc.encodeIndexBuffer(idx,idx.length,4)
 console.log(f,target,idx.length/3,err,bin.length);
 out.push(idx.length,bin.length,bin);
 }
 let u=out.map(e=>{if(typeof e!=='number')return e;let b=Buffer.alloc(4);b.writeUInt32LE(e);return b})
 fs.writeFileSync('assets/models/'+f.replace('329','lod-332')+'.bin',Buffer.concat(u));
}
