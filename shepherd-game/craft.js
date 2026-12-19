// Shared material studies for close objects. A small tile stores colour
// variation and microsurface height together. All geometry is in game units.
import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
import {seed,stoneNoise,outcrops,limestone} from "./limestone.js?v=3.4.0";
const V=(...p)=>new T.Vector3(...p),tiles=new Map(),tau=Math.PI*2;
function tile(kind){
  if(tiles.has(kind))return tiles.get(kind);
  const N=256,rng=seed(843),data=new Uint8Array(N*N*4);
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k+=4){
    const u=i/N,v=j/N,s=rng()-.5;
    const curl=Math.sin(tau*(u*2+Math.sin(v*tau)*.14))*.28+Math.sin(tau*v*3)*.066;
    const n=stoneNoise(Math.cos(tau*u)*4,Math.sin(tau*u)*4,2*Math.cos(tau*v));
    const seam=Math.min(u,v,1-u,1-v);
    let value;
    if(kind==="oak"){
      const wave=u*12+curl+.16*n;
      const grain=Math.sin(wave*tau)+.46*Math.cos(wave*3*tau);
      value=195+22*grain+29*n+35*s-(grain<-.96?39:0);
    }else if(kind==="leather"){
      const stitch=seam>.019&&seam<.037&&((u+v)*21)%1<.64;
      value=seam<.013?72:stitch?252:178+40*n+50*s+13*Math.cos(tau*(6*u+curl));
    }else{
      const warp=Math.cos(tau*(33*u+.034*n)),weft=Math.sin(tau*39*v);
      value=198+19*(warp+weft)+22*s+8*n+15*warp*weft;
      if(u<.041||u>.959)value*=.63;
    }
    const c=T.MathUtils.clamp(value,0,255);
    data.set([c,c,c,255],k);
  }
  const map=new T.DataTexture(data,N,N);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  tiles.set(kind,map);return map;
}
export function finish(kind,colours=true){
  const map=tile(kind);
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:kind==="loom"?.17:.45,
    roughness:kind==="leather"?.63:.86,vertexColors:colours,side:kind==="oak"?T.FrontSide:T.DoubleSide});
}
function batch(){
  const list=[];
  function put(g,color,x=0,y=0,z=0){
    if(!g.index)g=g.clone();else g=g.toNonIndexed();
    const p=g.attributes.position,rgb=[],c=new T.Color(color);
    for(let j=0;j<p.count;j++){
      const shade=.94+.06*Math.sin(p.getX(j)+p.getZ(j)*.4);
      rgb.push(c.r*shade,c.g*shade,c.b*shade);
    }
    g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    list.push(g.translate(x,y,z));
  }
  function beam(a,b,r,col,end=r,steps=9){
    const A=V(...a),B=V(...b),axis=B.clone().sub(A),len=axis.length(),p=A.lerp(B,.5);
    const g=new T.CylinderGeometry(end,r,len,steps,1);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize()));
    put(g,col,p.x,p.y,p.z);
  }
  function bake(parent,name,mat){
    const g=mergeGeometries(list),m=new T.Mesh(g,mat);
    m.castShadow=m.receiveShadow=true;m.name=name;parent.add(m);return m;
  }
  return {put,beam,bake};
}
// One folded sheet replaces separate boards for each stripe. The last rows
// fold over the supporting pole, giving a soft, scalloped front edge.
export function canopy(){
  const g=new T.PlaneGeometry(1,1,12,5),p=g.attributes.position,uv=g.attributes.uv,c=[];
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=1-uv.getY(i),k=Math.min(1,v/.8);
    const hem=Math.max(0,v-.8)*5;
    const wrinkle=.052*Math.sin(tau*(u*5+.06*k))+.018*Math.sin(tau*u*13);
    p.setXYZ(i,u-.5,-.22*k-.09*Math.sin(k*Math.PI)+wrinkle*(.45+.55*k)-hem*(.28+.06*Math.sin(5*u*Math.PI)**2),k-.5+hem*.036);
    const gold=v>.8||Math.abs(v-.6)<.01;
    const value=gold?.58:1-.2*Math.sin(u*Math.PI)**2;
    c.push(value,gold?.46:value,gold?.34:value);
    uv.setXY(i,u*3,v*1.6);
  }
  g.computeVertexNormals();g.setAttribute("color",new T.Float32BufferAttribute(c,3));return g;
}
export function standards(parent,x,y,z,clock){
  const list=[];
  for(const side of [-1,1]){
    const g=new T.PlaneGeometry(36,150,20,16),p=g.attributes.position,uv=g.attributes.uv,colors=[],flex=[];
    for(let j=0;j<p.count;j++){
      const u=uv.getX(j),v=1-uv.getY(j),d=Math.abs(u-.5);
      const hem=d>.392||v>.93,edge=d>.31&&d<.36;
      const diamond=Math.abs(d+.23*Math.abs(v-.5)*4-.235)<.055;
      const col=new T.Color(hem||diamond?0xd6a256:edge?0x872f24:0x254365);
      colors.push(col.r,col.g,col.b);flex.push(v*v);
      p.setXYZ(j,p.getX(j)+side*64,p.getY(j)+104-v*v*3*Math.cos(2*tau*u),
        27+2.2*Math.cos(3*tau*u+v*.92)+.95*Math.sin(7*tau*u+v));
      uv.setXY(j,u,v*4);
    }
    g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.setAttribute("flex",new T.Float32BufferAttribute(flex,1));
    g.computeVertexNormals();list.push(g);
  }
  const mat=finish("loom"),mesh=new T.Mesh(mergeGeometries(list),mat);
  mat.onBeforeCompile=s=>{
    s.uniforms.clock=clock;
    s.vertexShader="uniform float clock;attribute float flex;\n"+s.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      float billow=clock*1.71+position.y*.051+position.x*.036;
      transformed.z+=flex*(4.1*sin(billow)+1.7*sin(billow*2.07));
      transformed.x+=flex*1.8*cos(billow);
    `);
  };
  mat.customProgramCacheKey=()=>"royal-fabric";
  mesh.position.set(x,y,z);mesh.name="Woven palace standards";mesh.receiveShadow=true;parent.add(mesh);
}
export function gallery(parent,x,y,z){
  const g=canopy(),b=batch(),sheets=[];
  for(const sign of [-1,1]){
    for(let i=0;i<5;i++){
      const panel=g.clone().scale(28.6,16,80).translate(sign*169+(i-2)*28.6,112,124);
      const c=panel.attributes.color,tint=new T.Color(i%2?0xe1bb86:0xa45435);
      for(let j=0;j<c.count;j++)c.setXYZ(j,c.getX(j)*tint.r,c.getY(j)*tint.g,c.getZ(j)*tint.b);
      sheets.push(panel);
    }
    for(const u of [103,169,235]){
      b.beam([sign*u,98,145],[sign*u,107,145],6,0x754329);
      b.beam([sign*u,105,165],[sign*u,109,82],3.2,0x7e4828);
    }
    for(const v of [88,161])b.beam([sign*94,106,v],[sign*244,106,v],3.4,0x71401e);
  }
  const cloth=new T.Mesh(mergeGeometries(sheets),finish("loom"));cloth.receiveShadow=cloth.castShadow=true;
  cloth.name="Council sunshades";cloth.position.set(x,y,z);parent.add(cloth);
  b.bake(parent,"Cedar gallery rafters",finish("oak")).position.set(x,y,z);
}
export function market(parent,x,y,z,yaw,pen){
  const frame=new T.Group();frame.name=pen?"Sheepfold furnishings":"Merchant fittings";
  frame.position.set(x,y,z);frame.rotation.y=yaw;parent.add(frame);
  const a=batch(),rng=seed(29),w=pen?78:64,top=pen?104:93;
  for(const s of [-1,1]){
    for(const q of pen?[2,62]:[-39,38]){
      a.beam([s*w,2,q],[s*w,top+3,q],4.35,0x805033,3.55);
      for(let j=0;j<3;j++)a.put(new T.CylinderGeometry(4.45,4.62,1.66,9,1,true),j===1?0xba904e:0xd5ac68,s*w,top-12+j*1.9,q);
      a.beam([s*w,top-30,q],[s*(w-29),top-3,q],2.4,0x643820,2);
    }
    a.beam([-w-9,top-2,s*(pen?62:39)],[w+9,top-2,s*(pen?62:39)],3.8,0x704127);
  }
  if(!pen){
    for(let i=-5;i<=5;i++)a.put(new T.BoxGeometry(12.65,28+rng(),3).rotateZ((rng()-.5)*.04),i%2?0x99663b:0x80502a,i*12.9,23,-46);
    for(let j=0;j<4;j++)a.put(new T.BoxGeometry(145,3,7.25),j%2?0xae794b:0x905e39,0,37,-45+j*7.25);
    // A continuous pot profile avoids drawing hidden caps between bands.
    const jar=new T.LatheGeometry([[5,9],[8.6,20],[8.9,29],[7.8,33],[4,38],
      [4.9,39.5],[4.5,40.4],[3.2,40.4],[3.1,37],[0,33]].map(q=>new T.Vector2(...q)),10);
    for(let j=-2;j<=2;j++){
      const shape=jar.clone().scale(1,1+.085*Math.sin(5*j),1);
      a.put(shape,j%2?0xc07541:0xa05029,j*18,0,14);
    }
  }else{
    // Open wattle baskets and individual bent straw stalks on the two margins.
    for(const s of [-1,1]){
      const cx=s*61;
      for(let j=0;j<9;j++)a.put(new T.TorusGeometry(10+j*.34,1.18,4,12).rotateX(1.57),j%2?0xb67b42:0x855329,cx,6+1.83*j,5);
      for(let k=0;k<12;k++){
        const d=k*tau/12;
        a.beam([cx+9*Math.sin(d),5,5+9*Math.cos(d)],[cx+13*Math.sin(d),23,5+13*Math.cos(d)],.73,0x785131,.71,4);
      }
      for(let j=0;j<48;j++){
        const u=rng()-.5,v=rng()-.5;
        a.beam([cx+u*12,12,5+v*12],[cx+u*29,28+rng()*21,5+v*25],.74,
          [0xbf9146,0xd7b763,0xc79754,0xf1d593][j%4],.16,3);
      }
    }
  }
  const mat=finish("oak");
  a.bake(frame,"Bound posts and wares",mat);
  return frame;
}

// Flat, irregular sprays of small leaves on the end of each spreading branch.
function spray(){
  const n=128,data=new Uint8Array(n*n*4),r=seed(327);
  for(let i=0;i<380;i++){
    const a=tau*r(),d=53*Math.sqrt(r()),u=64+d*Math.cos(a),v=64+d*Math.sin(a);
    for(let j=0;j<15;j++){
      const x=u+16*(r()-.5),y=v+18*(r()-.5),k=(Math.floor(x)+n*Math.floor(y))*4;
      const shade=97+104*r()+38*(1-y/n);
      data.set([shade,shade,shade*.82,255],k);data.set([shade,shade,shade*.82,214],k+4);
    }
  }
  const map=new T.DataTexture(data,n,n);
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.generateMipmaps=map.needsUpdate=true;return map;
}
export function desert(scene,terrain,collide,mobile){
  const r=seed(9853),sites=[],sprigs=spray(),set=new T.Group();scene.add(set);
  set.name="Umbrella acacias";
  for(const [x,z] of [[1934,2954],[2200,3040],[2810,3350],[1110,3470],[3190,2445],
    [3400,1740],[3590,798],[3428,-412],[3500,-1530],[3351,-2980],[2630,-3350],
    [1855,-3080],[-1640,3060],[-2530,3320],[-3210,-2805],[-2770,-3190]]){
    const y=terrain(x,z),s=.72+r()*.56;
    sites.push({x,y,z,s,yaw:r()*tau});
    collide(x,z,19*s,19*s,0,"acacia",y-12,y+84*s);
  }
  const sets=[];
  for(const far of [false,true]){
    const wood=batch(),crown=batch(),random=seed(819);
    wood.beam([0,-14,0],[4,47,0],9,0x563a26,5.8,far?5:9);
    for(let i=0;i<(far?6:8);i++){
      const a=i*2.4,R=38+random()*38,h=94+random()*17-R*.17;
      const x=R*Math.cos(a),z=R*Math.sin(a),joint=[x*.45,55+random()*12,z*.45];
      wood.beam([4,34+random()*10,0],joint,4.2,0x573a28,3,far?4:7);
      wood.beam(joint,[x,h,z],3.1,0x714932,1.1,far?4:6);
      for(let k=0;k<(far?2:5);k++){
        const b=a+k*2.18,p=x+17*Math.cos(b),q=z+17*Math.sin(b);
        if(!far)wood.beam([x*.8,h-12,z*.8],[p,h+2,q],1.45,0x65472b,.6,4);
        const leaf=new T.PlaneGeometry(far?96:67,far?52:39,far?1:3,far?1:2);
        const pos=leaf.attributes.position;
        for(let n=0;n<pos.count;n++)pos.setZ(n,7*Math.sin(n*17+a));
        leaf.rotateX(k%2?-1.32:-.44).rotateY(b);
        crown.put(leaf,[0x757133,0x696933,0x948347,0x555626,0x7b823d][k],p,h+3*Math.sin(b),q);
      }
    }
    const leaves=new T.MeshLambertMaterial({map:sprigs,alphaTest:far?.16:.34,vertexColors:true,side:T.DoubleSide});
    const stems=far?new T.MeshLambertMaterial({vertexColors:true}):finish("oak");
    const items=[wood.bake(set,"Twisted bark",stems),crown.bake(set,"Paired leaves",leaves)].map(src=>{
      set.remove(src);
      const mesh=new T.InstancedMesh(src.geometry,src.material,sites.length);
      mesh.name=src.name;mesh.castShadow=!mobile&&!far;mesh.receiveShadow=true;set.add(mesh);return mesh;
    });
    sets.push(items);
  }
  const dummy=new T.Object3D(),previous=[];
  function update(player,low){
    let dirty=false;
    for(const [j,p] of sites.entries()){
      const d=(player.x-p.x)**2+(player.z-p.z)**2;
      const level=d<(low?430:mobile?610:900)**2?0:d<(low?1980:mobile?2500:3400)**2?1:-1;
      if(level!==previous[j])dirty=true;previous[j]=level;
    }
    if(!dirty)return;
    for(const item of sets.flat())item.count=0;
    sites.forEach(({x,y,z,s,yaw},j)=>{
      if(previous[j]<0)return;
      dummy.position.set(x,y,z);dummy.rotation.y=yaw;dummy.scale.set(s,s*(.9+.16*Math.cos(j)),s);
      dummy.updateMatrix();
      for(const m of sets[previous[j]])m.setMatrixAt(m.count++,dummy.matrix);
    });
    for(const item of sets.flat()){
      item.visible=item.count>0;
      if(item.visible){item.computeBoundingSphere();item.instanceMatrix.needsUpdate=true;}
    }
  }
  update({x:0,z:0},false);return update;
}
export function eastAltar(scene,terrain,collide,mobile){
  const site=new T.Group(),x=2850,z=-2097,base=terrain(x,z);
  const rng=seed(1768),stone=outcrops(rng),logs=batch();
  site.name="Mount of Olives · unhewn stones";site.position.set(x,base,z);scene.add(site);
  let high=0,low=0;
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const h=terrain(x+i*20,z+j*20)-base;high=Math.max(h,high);low=Math.min(h,low);
  }
  const cap=high+30;
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const a=i*16+(rng()-.5)*4,b=j*16+(rng()-.5)*4;
    const bottom=Math.min(terrain(x+a,z+b)-base-5,high-5);
    stone.rock(a,(bottom+cap-9)/2,b,13,(cap-9-bottom)*.61,12,.72+rng()*.29,9,5,.68);
    stone.rock(a,cap-8,b,11+rng()*2,9+rng()*2,12,.91+rng()*.22,10,6,.62);
  }
  const surface=new T.Mesh(stone.geometry(),limestone(true));surface.receiveShadow=surface.castShadow=true;site.add(surface);
  for(let row=0;row<4;row++)for(let j=-2;j<=2;j++){
    const d=30+5*rng(),v=j*11+2*rng(),a=cap+5+9.3*row;
    const pt=(u,t)=>row%2?[v+t,a+rng(),u]:[u,a+rng(),v+t];
    const start=pt(-d,-1),end=pt(d,1);
    logs.beam(start,end,5.6,0x673c23,5,mobile?7:11);
    const axis=V(...end).sub(V(...start)).normalize();
    for(const point of [start,end]){
      const dir=point===start?-1:1;
      logs.beam(point,V(...point).addScaledVector(axis,dir*.42).toArray(),4.3,0xd89b5a,4.1);
    }
  }
  logs.bake(site,"Cross-laid firewood",finish("oak"));
  collide(x,z,90,90,0,"rough-altar",base+low-10,base+cap+40);
  return site;
}

// The brackets are one static draw. Only the anchors participate in the
// existing flame batches and nearest-light pool.
export function sconces(world){
  const site=world.davidPalaceProcedural;if(!site)return;
  const b=batch(),base=world.palaceDeck;
  const placements=[[-116,6,0],[116,6,0],[-292,123,0],[292,123,0],
    [-329,-46,-1],[-329,-141,-1],[329,-46,1],[329,-141,1],
    [-102,-210,2],[102,-210,2],[-245,-178,2],[245,-178,2]];
  for(const [u,v,side] of placements){
    const angle=Math.PI*side/2,dir=Math.sin(angle),d=Math.cos(angle);
    const pt=(rise,out)=>[u-45+dir*out,base+rise,v-1062.5+d*out];
    b.beam(pt(64,-1),pt(66,6),5.5,0x59331e,4);
    b.beam(pt(61,2),pt(83,14),2.1,0x573623,2.9);
    b.beam(pt(76,1),pt(76,11),1.3,0xa8783e);
    b.beam(pt(79,12),pt(85,14),4.5,0x996328,6.3);
    b.beam(pt(84,14),pt(86,14),6.6,0xecbd62,6.6);
    const anchor=new T.Group(),flame=new T.Object3D();
    anchor.name="Palace torch";anchor.position.set(...pt(90,14));
    flame.material={opacity:0};anchor.add(flame);site.add(anchor);
    anchor.userData={glow:flame,flame,sconce:true,phase:u*.74+v*.29};
    world.cityTorches.push(anchor);
  }
  b.bake(site,"Cast bronze lamp brackets",finish("oak"));
}
