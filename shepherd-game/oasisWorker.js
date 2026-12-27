import {Group} from './three.module.js';
import {ground} from './geography.js?v=3.40.0';
import {buildRelief} from './oasis.js?v=3.40.0';
self.onmessage=({data:{mobile,south}})=>{
 const root=new Group(),stone={},transfer=[];
 buildRelief(root,ground,mobile,south,stone);
 const data=root.children.map(({geometry:g,castShadow:cast,material,name})=>{
   const attrs=Object.entries(g.attributes).map(([key,a])=>{
     transfer.push(a.array.buffer);return [key,a.array,a.itemSize,a.normalized];
   });
   const index=g.index.array;transfer.push(index.buffer);
   return {attrs,index,cast,leaf:material!==stone,name};
 });
 self.postMessage(data,transfer);
};
