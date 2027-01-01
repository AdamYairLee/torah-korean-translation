// A batch can change size before Three submits the next draw (hidden actors,
// compile pass, delayed frames). Always cover the full newly active prefix.
const ranges=new WeakMap();
export function submit(attribute,count){
 if(!attribute||count<=0)return;
 const size=count*attribute.itemSize;
 attribute.clearUpdateRanges();
 if(size<attribute.array.length){
  let range=ranges.get(attribute);
  if(!range){range={start:0,count:size};ranges.set(attribute,range)}
  range.start=0;range.count=size;
  attribute.updateRanges.push(range);
 }
 attribute.needsUpdate=true;
}
