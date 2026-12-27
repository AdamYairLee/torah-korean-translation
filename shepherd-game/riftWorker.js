// One in-flight tile. Transfer the typed arrays, never a scene or a material.
import {tile} from './basin.js?v=3.39.0-r1';
self.onmessage=async({data})=>{
 const {col,row,fine}=data;
 const {g,waterGeo}=data.step?{g:(await import('./northView.js?v=3.39.0-r1')).tile(col,row,data.step)}:tile(col,row,fine),buffers=[];
 function pack(geometry){
   if(!geometry)return null;
   const attrs=[];
   for(const [name,a] of Object.entries(geometry.attributes)){
     attrs.push([name,a.array,a.itemSize,a.normalized]);buffers.push(a.array.buffer);
   }
   const index=geometry.index.array;
   buffers.push(index.buffer);
   const {center,radius}=geometry.boundingSphere;
   return {attrs,index,center:center.toArray(),radius};
 }
 self.postMessage({land:pack(g),water:pack(waterGeo)},buffers);
};
