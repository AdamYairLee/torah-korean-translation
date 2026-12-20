// node tests/loom.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../three.module.js';
import {change,closet,wares,special,names} from '../attire.js';
import {boutique,text} from '../boutique.js';
import {workshop,walk,clear,exit,counter} from '../loomRoom.js';
for(const entry of [...Object.values(text),...names,...wares.flat().map(i=>i.label)]){
 assert.equal(entry.length,3);assert(entry.every(Boolean));
 assert(!/[가-힣]/.test(entry[1]+entry[2]));
}
const normal=x=>x;
for(let i=0;i<3;i++){
 const stock=closet(),wallet={money:1200};
 for(const [j,item] of wares[i].entries()){
  if(i===1&&j===special){assert.equal(change(stock,wallet,i,j,normal),"reward");continue;}
  const before=wallet.money;
  if(j){
   assert.equal(change(stock,{money:item.price-1},i,j,normal),"poor");
   assert.equal(change(stock,wallet,i,j,normal),"bought");
  }
  const restored=closet(JSON.parse(JSON.stringify(stock)));
  assert.equal(restored.worn[i],j);
  assert.equal(change(restored,wallet,i,0,normal),"worn");
  assert.equal(change(restored,wallet,i,j,normal),"worn");
  assert.equal(wallet.money,before-item.price);
 }
}
assert.deepEqual(closet({owned:[0,0,0],worn:[12,1,3]}),closet());
assert.deepEqual(wares[2].map(v=>v.price),[0,120,50,50,80,80,50,120,120]);
for(const small of [false,true]){
 const room=workshop(small);
 for(const obj of room.scene.children){
  if(obj.geometry)assert(obj.geometry.attributes.position.array.every(Number.isFinite));
 }
 const p={x:0,z:76};assert(clear(p.x,p.z));
 for(let i=0;i<27;i++)walk(p,0,-2);
 for(let i=0;i<16;i++)walk(p,2,0);
 assert(Math.hypot(p.x-counter.x,p.z-counter.z)<54);
 for(let i=0;i<70;i++)walk(p,0,-2);
 assert(p.z>=-2); // counter
 for(let i=0;i<16;i++)walk(p,-2,0);
 for(let i=0;i<80;i++)walk(p,0,2);
 assert(p.z<96&&Math.hypot(p.x-exit.x,p.z-exit.z)<31);
 for(let j=0;j<2000;j++){
   walk(p,3.7*Math.sin(j*.03),3.7*Math.cos(j*.05));assert(clear(p.x,p.z));
 }
}
const code=readFileSync(new URL('../game.js',import.meta.url),'utf8');
assert(code.includes('forkPurchased=forkOwned||saved.forkPurchased===true'));
assert(code.includes('wardrobe: mt.wardrobe, forkPurchased'));
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
for(const lang of ["ko","en","he"])for(const mobile of [true,false]){
 globalThis.window={devicePixelRatio:1,ShepherdI18n:{getLanguage:()=>lang}};
 const controls={},screen={addEventListener:(k,cb)=>controls[k]=cb,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:800,height:400})};
 const stock=closet(),wallet={money:120},hero=new T.Group(),model=new T.Group();hero.add(model);
 Object.assign(hero.userData,{importedAvatar:model,importedAvatarBaseY:0,changeClothes(){}});
 const fit=boutique({screen,wallet,mobile,save(){},leave(){},price:normal,sound:()=>[]});
 const frames=()=>{for(let j=0;j<36;j++)fit.frame(.033,800,400,j/30);};
 const tap=(x,y,dx=0)=>{
   const p={pointerId:1,clientX:x,clientY:y,preventDefault(){},stopPropagation(){}};
   controls.pointerdown(p);p.clientX+=dx;controls.pointerup(p);frames();
 };
 const key=c=>{fit.keypress(c);frames();};
 const accept=()=>mobile?tap(200,319):key("Enter");
 const next=()=>mobile?tap(210,160,-60):key("ArrowRight");
 const back=()=>mobile?tap(730,24):key("Escape");
 fit.open(hero,stock,new T.Scene());frames();
 assert(!model.visible);accept();assert(model.visible);
 next();accept();assert.equal(wallet.money,0);assert.equal(stock.worn[0],1);
 next();accept();assert.equal(stock.worn[0],1);
 key("ArrowLeft");key("ArrowLeft");accept();assert.equal(stock.worn[0],0);
 next();accept();assert.equal(stock.worn[0],1);assert.equal(wallet.money,0);
 back();next();accept();next();back();assert.equal(stock.worn[1],0);
 wallet.money=500000;accept();assert.equal(fit.index,special);next();accept();assert(stock.override);
 key("ArrowLeft");accept();assert(!stock.override);assert.equal(wallet.money,500000);
 back();wallet.money=240;next();accept();
 for(let j=0;j<7;j++)next();
 accept();assert.equal(stock.worn[2],7);assert.equal(wallet.money,120);
 next();accept();assert.equal(stock.worn[2],8);assert.equal(wallet.money,0);
 next();accept();assert.equal(stock.worn[2],0);
 for(let j=0;j<8;j++)next();
 accept();assert.equal(stock.worn[2],8);assert.equal(wallet.money,0);
 back();key("ArrowLeft");accept();back();assert.equal(stock.worn[2],8);
 accept();accept();assert.equal(stock.worn[2],0);assert.equal(stock.owned[2]&384,384);
 back();back();assert(!fit.active&&screen.hidden&&model.parent===hero);
}
console.log("Loom paths, counters, saved clothing, free changes, reward and 6 localized input profiles passed");

// The shoes are the trailing index range on the same animated mesh.
// Check the production GLBs on both render paths, including repeated visits.
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({height:1,width:1});
const {GLTFLoader}=await import('../GLTFLoader.js');
const {formalWardrobe}=await import('../formal.js');
for(const mobile of [false,true]){
 const data=readFileSync(new URL('../assets/models/'+(mobile?'mobile/':'')+'david_animated_optimized.glb',import.meta.url));
 const {scene,animations}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
 scene.updateMatrixWorld(true);
 let base;scene.traverse(o=>{if(o.isSkinnedMesh)base=o;});
 const box=new T.Box3().setFromObject(scene),model=new T.Matrix4().makeScale(164,164,164);
 model.setPosition(0,-58,0).multiply(base.matrixWorld);
 const outfits=formalWardrobe(base,model,mobile),mixer=new T.AnimationMixer(scene);
 assert(!box.isEmpty());
 for(const [id,name] of [[7,'BlackSuit'],[8,'SilverBekishe']]){
   outfits.wear(id,false);
   const layer=base.getObjectByName(name),g=layer.geometry;
   assert(layer.visible&&layer.skeleton===base.skeleton);
   assert.equal(g.index.count,g.drawRange.count);
   assert(g.index.array.every(i=>i<g.attributes.position.count));
   for(const clip of animations){
     mixer.stopAllAction();mixer.clipAction(clip).play();mixer.update(.2);
     for(const bare of [false,true,false]){
       outfits.wear(id,bare);scene.updateMatrixWorld(true);outfits.update();
       const shown=mobile?layer.getObjectByName('DavidMobileSurface').geometry:g;
       assert.equal(shown.drawRange.count<g.index.count,bare);
       assert(shown.drawRange.count>0);
       assert(shown.attributes.position.array.every(Number.isFinite));
       assert(shown.attributes.normal.array.every(Number.isFinite));
     }
   }
   outfits.wear(0,false);assert(!layer.visible);
   outfits.wear(id,false);assert.equal(base.getObjectByName(name),layer);
 }
}
console.log('Both suits, shoe visibility and rig reuse passed');
