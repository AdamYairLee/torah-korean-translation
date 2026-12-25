// Rebuild from the shepherd-game directory using meshoptimizer 0.24.0.
import * as T from '../three.module.js';
import {carve} from '../tsinor.js';
import {MeshoptEncoder as enc} from 'meshoptimizer';
import fs from 'node:fs';
await enc.ready;
for(const lo of [true,false]){
 const parts=carve(new T.Scene(),lo);
 const {position:p,color:c,moisture:m}=parts[0].geometry.attributes;
 const count=p.count,b=Buffer.alloc(12*count);
 for(let i=0;i<count;i++){
  for(let j=0;j<3;j++){
    b.writeInt16LE(Math.round(16*p.array[3*i+j]),12*i+2*j);
    b[12*i+6+j]=Math.min(255,Math.round(255*c.array[3*i+j]));
  }
  b[12*i+9]=m.array[i];
 }
 const v=enc.encodeVertexBuffer(b,count,12),blocks=[v],groups=[];
 for(const part of parts){
   const a=part.geometry.index.array;
   const data=enc.encodeIndexBuffer(new Uint8Array(a.buffer),a.length,a.BYTES_PER_ELEMENT);
   groups.push([part.name.slice(10),a.length,data.length]);blocks.push(data);
 }
 const header=Buffer.from(JSON.stringify({revision:334,lo,count,vertexBytes:v.length,groups}));
 const len=Buffer.alloc(4);len.writeUInt32LE(header.length);
 const file=Buffer.concat([len,header,...blocks]);console.log(lo,count,file.length);
 fs.writeFileSync('assets/terrain/shaft-334-'+(lo?'lo':'hi')+'.bin',file);
}
