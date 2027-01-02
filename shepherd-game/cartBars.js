import {Vector3} from './three.module.js';
export function cartBars(el,unit=1){
 const point=new Vector3(),pool=[];
 const style=document.createElement('style');
 style.textContent=`
 :is(#warHUD,#tirzaHud) .cartLife{position:absolute;top:0;left:0;height:7px;padding:1px;border:1px solid #100e09;background:#1c1310eb;box-shadow:0 1px 3px #090400ab;border-radius:3px;pointer-events:none;box-sizing:border-box;overflow:hidden}
 :is(#warHUD,#tirzaHud) .cartLife.hit{box-shadow:0 0 0 1px #ff8d4f,0 0 8px #ff6a2d}
 :is(#warHUD,#tirzaHud) .cartLife span{display:block;height:100%;transform-origin:left;background:linear-gradient(#ffffff65,#0001),#53ecc1}
 :is(#warHUD,#tirzaHud) .cartLife.warn span{background-color:#ffc35b}
 :is(#warHUD,#tirzaHud) .cartLife.critical span{background-color:#ff7156}`;
 el.append(style);
 function create(){
  const pin=document.createElement('div'),fill=document.createElement('span');
  pin.className='cartLife';pin.hidden=true;pin.append(fill);el.append(pin);
  const bar={pin,fill};pool.push(bar);return bar
 }
 function draw(camera,items,floor){
  let used=0;
  const w=innerWidth,h=innerHeight;
  if(camera)for(const g of items){
   if((g.kind&&g.kind!=='cart')||!g.hp)continue;
   const x=g.x*unit,z=g.z*unit,eye=camera.position;
   const d2=(eye.x-x)**2+(eye.z-z)**2;
   if(d2>2400**2)continue;
   const y=floor(g.x,g.z)*unit+88;
   point.set(x,y,z).project(camera);
   if(point.z>=1||point.z<=-1||Math.abs(point.x)>=1||Math.abs(point.y)>=1)continue;
   // Do not show bars through a nearby ridge.
   let blocked=false;
   for(let f=.2;f<1;f+=.2){
    const height=floor((x+(eye.x-x)*f)/unit,(z+(eye.z-z)*f)/unit)*unit;
    if(height>y+(eye.y-y)*f){blocked=true;break}
   }
   if(blocked)continue;
   const width=Math.round(Math.max(32,Math.min(62,w*.08,31000/Math.max(1,Math.sqrt(d2)))));
   const left=Math.round(((1+point.x)*w-width)*.5);
   let top=Math.round((1-point.y)*h*.5)-8;
   if(left<0||left+width>w||top<0||top+8>h)continue;
   // Separate projected bars when two wagons line up with the camera.
   for(let i=0;i<used;i++){
    const other=pool[i];
    if(left<other.left+other.width+2&&left+width+2>other.left&&Math.abs(top-other.top)<10){
     top=other.top-10;i=-1
    }
   }
   if(top<0)continue;
   const bar=pool[used++]||create(),{pin,fill}=bar;
   if(pin.hidden)pin.hidden=false;
   if(width!==bar.width){bar.width=width;pin.style.width=width+'px'}
   if(left!==bar.left||top!==bar.top){
    bar.left=left;bar.top=top;pin.style.transform='translate3d('+left+'px,'+top+'px,0)'
   }
   const level=Math.min(1,g.hp/(g.max||100)),hit=g.hit>0;
   if(bar.level!==level||bar.hit!==hit){
    bar.level=level;bar.hit=hit;
    pin.className='cartLife'+(level<=.25?' critical':level<=.5?' warn':'')+(hit?' hit':'');
    fill.style.transform='scaleX('+level+')'
   }
  }
  for(let j=used;j<pool.length;j++)if(!pool[j].pin.hidden)pool[j].pin.hidden=true
 }
 return draw
}
