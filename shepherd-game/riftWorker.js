// One in-flight tile. Transfer the typed arrays, never a scene or a material.
import {terrainBounds} from './portView.js?v=3.47.2';
import {tile,debrisGeometry} from './basin.js?v=3.47.2';
self.onmessage=async({data})=>{
 const {col,row,fine}=data;
 const buffers=[];
 let g,waterGeo,plants,chips;
 if(data.step){
   const north=await import('./northView.js?v=3.47.2');
   g=north.tile(col,row,data.step);
   if(data.channel)waterGeo=north.riverGeometry(g);
   if(data.plant){
     plants=north.plantData(col,row,g,data.step);
     buffers.push(plants.transforms.buffer);
   }
 }else{
   ({g,waterGeo}=tile(col,row,fine));
   if(data.debris)chips=debrisGeometry(col,row,data.mobile);
 }
 function pack(geometry){
   if(!geometry)return null;
   const attrs=[];
   for(const [name,a] of Object.entries(geometry.attributes)){
     attrs.push([name,a.array,a.itemSize,a.normalized]);buffers.push(a.array.buffer);
   }
   const index=geometry.index.array;
   buffers.push(index.buffer);
   const {center,radius}=geometry.boundingSphere;
   const runs=geometry.attributes.soil&&index.length>=1440?terrainBounds(geometry):null;
   if(runs)buffers.push(runs.buffer);
   return {attrs,index,center:center.toArray(),radius,runs};
 }
 self.postMessage({land:pack(g),water:pack(waterGeo),chips:pack(chips),plants},buffers);
};
