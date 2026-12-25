import {currents} from './hydrology.js?v=3.33.0';
import {market,finish as craftFinish,gallery,standards} from "./craft.js?v=3.9.0";
import {localLights,softSun} from "./masonry.js?v=3.9.0";
import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";
import {caves,ground,cropRuns,kidron,reserved,slopeLight} from "./geography.js?v=3.26.0";

// Bake the vertex tints once. A shelter, a field or a stall is one mesh.
function builder() {
  const parts=[];
  function put(g,tint,x,y,z,rot=0) {
    const geo=g.index?g.toNonIndexed():g;
    geo.rotateZ(rot).translate(x,y,z);
    const p=geo.attributes.position, colors=[], c=new T.Color(tint);
    for(let j=0;j<p.count;j++) {
      const stratum=.91+.09*Math.cos(p.getY(j)*.45+p.getX(j)*.05);
      colors.push(c.r*stratum,c.g*stratum,c.b*stratum);
    }
    geo.deleteAttribute("uv");
    geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    parts.push(geo);
  }
  const block=(x,y,z,w,h,d,color,rot)=>put(new T.BoxGeometry(w,h,d),color,x,y,z,rot);
  function finish(name){
    const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.name=name;mesh.receiveShadow=true;
    return mesh;
  }
  return {put,block,finish};
}
export function buildCaves(scene,collide,mobile=false){
  const near=mobile?budgetStone():limestone(true),far=budgetStone();
  const {smoothstep:s,lerp:mix}=T.MathUtils;
  for(const mat of [near,far]){
    const prepare=mat.onBeforeCompile;
    mat.onBeforeCompile=shader=>{
      prepare(shader);
      if(mobile&&mat===near){
        // A second projection keeps the overhead beds and floor from
        // stretching parallel to the oblique wall projection.
        const vary="varying vec3 floorUV;\n";
        shader.vertexShader=vary+shader.vertexShader.replace("#include <begin_vertex>",`
          #include <begin_vertex>
          floorUV=vec3(position.xz/76.,smoothstep(.39,.82,abs(normal.y)));`);
        shader.fragmentShader=vary+shader.fragmentShader.replace("texture2D(karst,stoneUV.xy).rgb",
          "mix(texture2D(karst,stoneUV.xy).rgb,texture2D(karst,floorUV.xy).rgb,floorUV.z)")
          .replace("#include <normal_fragment_maps>",`
            vec2 tilt=bed.xy*2.-1.;
            vec3 relief=mix(vec3(tilt.x,tilt.y,.81*tilt.x-.57*tilt.y),vec3(tilt.x,0.,tilt.y),floorUV.z);
            normal=normalize(normal+mat3(viewMatrix)*relief*.58);
          `);
      }
      if(mobile)slopeLight(shader);
      shader.fragmentShader=shader.fragmentShader.replace("#include <lights_fragment_begin>",localLights)
        .replace("#include <shadowmap_pars_fragment>",softSun);
    };
    const key=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>key+(mat===near?"-shelter":"-shelter-far");
  }
  return caves.map((c,index)=>{
    const p=[],colors=[],wet=[],idx=[];
    // Recess follows the six omitted grid cells on the western face.
    const D=mobile?2:3,N=6*D,S=mobile?8:12,L=mobile?16:23;
    let last;
    function add(dx,h,dz,ao,soil=0){
        const x=c.mouth+dx,y=c.y+h,z=c.z+dz;
        const depth=s(dx,0,c.depth);
        const [r,g,b,w]=tint(x,y,z,ao*(1-.64*depth),.58,.04+.37*s(depth,0,1)*(1-s(h,0,22)));
        p.push(x,y,z);colors.push(r*(1-.38*soil),g*(1-.52*soil),b*(1-.74*soil));wet.push(w);
      }
    function ringAt(j,shrink=1){
      const ring=[],u=j/L;
      function vertex(part,q){
        const top=part===0,base=part===2,side=!top&&!base;
        const v=side?(part===1?1:-1):top?2*q-1:1-2*q;
        const t=side?(part===1?1-q:q):top?1:0;
        const delta=c.lip-c.mouth;
        const lip=ground(c.lip,c.z+v*c.r)-c.y;
        const warp=u;
        const dx=mix(delta*t,c.depth-6,warp);
        const f=noise(dx*.026,t*2.85,v*2.8+7*index);
        const rib=noise(dx*.067,t*7.6,v*7.2+9*index);
        const k=s(j,0,3);
        const recess=4.7*f+2.6*rib+2.4*Math.sin(t*23+u*9+v*1.4);
        let x=dx+k*(3.7*f+2*rib)*(1-s(u,.78,1));
        const width=74+recess-15*t**5-6*(1-s(t,0,.14));
        let z=mix(v*c.r,width*v+k*2*Math.sin(u*6+index),k);
        const vault=112+recess+4*Math.cos(7*u+index)-36*Math.abs(v)**3;
        const floor=(.8*f+.5*rib)+5*s(Math.abs(v),.8,1);
        let h=mix(t*lip,mix(floor,vault,t),k);
        if(j===L){
          x=c.depth-6+(1-shrink)*(7+12*noise(z*.053*shrink,(h-50)*.053*shrink,index)+4*rib*shrink);
          h=mix(50,h,shrink);z*=shrink;
        }
        // Carry the vault out past the cut and roll the cheeks onto
        // the slope. The walkable part of the sill stays on the floor.
        if(j<=3){
          const lipWeight=1-s(j,0,3);
          const corner=s(Math.abs(v),.45,1);
          const bulge=lipWeight*(1+f*.36+rib*.17);
          x-=bulge*(12*t+corner*9);
          h+=lipWeight*((base?0:4)-corner*17*t);
          z-=bulge*corner*12*v;
          if(base)h=.24+floor*k;
          if(j===0&&side)h=mix(.24,lip-13,t)+5*Math.sin(q*6.283);
        }
        const occlusion=(.95+.14*f+.12*rib)*(1-.38*s(Math.abs(v),.6,1)*(1-s(t,0,.24)));
        ring.push(p.length/3);add(x,h,z,occlusion,.46*(1-t)*(1-s(j,0,6)));
      }
      for(let part=0;part<4;part++){
        const count=part%2?S:N;
        for(let k=0;k<count;k++)vertex(part,k/count);
      }
      if(last)for(let k=0;k<ring.length;k++){
        const n=(k+1)%ring.length;
        idx.push(last[k],ring[k],last[n],last[n],ring[k],ring[n]);
      }
      last=ring;
    }
    // Apron rings use the actual sampled triangle heights at the join.
    // The last row is buried so the silhouette cannot float.
    for(let row=6;row>=1;row--){
      const a=row/6,ring=[];
      for(let part=0;part<4;part++){
        const count=part%2?S:N;
        for(let k=0;k<count;k++){
          const q=k/count,side=part%2;
          const v=side?(part===1?1:-1):part===0?2*q-1:1-2*q;
          const t=side?(part===1?1-q:q):part===0?1:0;
          const dz=v*(c.r-9+a*104);
          const f=noise(dz*.038,t*4+a,index);
          const dx=(c.lip-c.mouth)*t-13+(2*t-1)*a*(58+f*17);
          const h=ground(c.mouth+dx,c.z+dz)-c.y;
          const crest=ground(c.lip,c.z+T.MathUtils.clamp(dz,-c.r,c.r))-c.y;
          const bump=(t>.99?3:side?4:0)*(1+f*.78);
          ring.push(p.length/3);
          add(dx,mix(crest*t,h,s(a,0,.64))+bump*(1-a)+.23-13*s(a,.64,1),dz,.76+.1*f,Math.min(1,a*1.35+(1-t)*.46));
        }
      }
      if(last)for(let k=0;k<ring.length;k++){
        const n=(k+1)%ring.length;
        idx.push(last[k],ring[k],last[n],last[n],ring[k],ring[n]);
      }
      last=ring;
    }
    for(let j=0;j<=L;j++)ringAt(j);
    for(let j=1;j<=7;j++)ringAt(L,1-j/8);
    const pole=p.length/3;
    p.push(c.mouth+c.depth+1+12*noise(0,0,index),c.y+50,c.z);colors.push(.18,.15,.12);wet.push(.13);
    for(let k=0;k<last.length;k++)idx.push(last[k],pole,last[(k+1)%last.length]);
    const cave=new T.Mesh(surface(p,idx,colors,wet),near);
    cave.name="Silwan cave "+(index+1);
    cave.renderOrder=-110;
    cave.receiveShadow=!mobile;
    cave.userData.selectDetail=(x,z,limit)=>{
      const range=(c.x-x)**2+(c.z-z)**2;
      cave.material=range<Math.min(920,limit)**2?near:far;
    };
    scene.add(cave);
    const mid=c.mouth+c.depth/2;
    for(const dir of [-1,1])collide(mid,c.z+dir*88,c.depth,31,0,"cave",-Infinity,c.y+109);
    collide(c.mouth+c.depth,c.z,15,182,0,"cave",-Infinity,c.y+109);
    collide(mid+20,c.z,c.depth-40,166,0,"cave",c.y+100,c.y+127);
    return cave;
  });
}
// Four botanical silhouettes per species. Rasterise the fine awns once
// instead of paying for separate triangles on every kernel and leaf.
const herbarium=new Map();
function blades(kind){
  if(herbarium.has(kind))return herbarium.get(kind);
  const rng=seed(315+kind),w=128,h=256,stride=w*4;
  const pixels=new Uint8ClampedArray(stride*h*4);
  const barley=kind===1,grass=kind===2;
  let tile=0;
  function line(x,y,u,v,r,end,tone,tint){
    const n=Math.ceil(1.25*Math.hypot(u-x,v-y))+1;
    for(let j=0;j<=n;j++){
      const t=j/n,cx=x+t*(u-x),cy=y+t*(v-y),radius=r+(end-r)*t;
      for(let a=Math.floor(cx-radius);a<=cx+radius+1;a++)
        for(let b=Math.floor(cy-radius);b<=cy+radius+1;b++){
          if(a<2||a>w-3||b<0||b>h-3)continue;
          const d=Math.hypot(a-cx,b-cy),alpha=255*Math.min(1,radius+.49-d);
          if(alpha<=0)continue;
          const i=4*(tile*w+a+b*stride);
          if(pixels[i+3]>alpha)continue;
          const light=tone*(1+.19*(cx-a)/(radius+.4));
          pixels[i]=light*tint[0];pixels[i+1]=light*tint[1];pixels[i+2]=light*tint[2];pixels[i+3]=alpha;
        }
    }
  }
  for(;tile<4;tile++){
    for(let j=0;j<(grass?31:6);j++){
      const x=grass?35+58*rng():16+j*18+6*rng();
      const dx=grass?(rng()-.5)*112:(rng()-.5)*24;
      const height=grass?81+148*rng():(barley?125:151)+rng()*42;
      const leaf=grass?[216,210,157]:barley?[158,172,74]:[199,163,73];
      const tone=.66+.38*rng();
      const tip=x+dx,m=x+dx*.29;
      line(x,0,m,height*.61,grass?3:1.9,1.47,tone*.78,leaf);
      line(m,height*.61,tip,height,1.5,grass?.26:1.1,tone,leaf);
      if(grass){
        if(j%5===1){
          for(let k=0;k<6;k++){
            const a=tip-k*dx*.019,b=height-k*3.4;
            line(a,b,a+(k%2?1:-1)*4,b+7,1.53,.36,1,[243,217,151]);
          }
        }
        continue;
      }
      for(let k=0;k<3;k++){
        const start=height*(.13+.19*k),a=x+dx*.18;
        const lean=(k%2?1:-1)*(13+rng()*18),rise=11+rng()*35;
        line(a,start,a+lean*.56,start+rise,3,2.4,tone,leaf);
        line(a+lean*.56,start+rise,a+lean,start+rise+21*rng()-10,2.4,.3,tone,leaf);
      }
      const bend=barley?dx*.69:dx*.34;
      const gold=barley?[241,218,147]:[255,201,100];
      for(let k=0;k<12;k++){
        const a=tip+bend*k/12,b=height-4+3.1*k;
        const side=k%2?1:-1;
        const u=a+side*(barley?3.7:5.4)*(1-k*.037);
        line(a,b,u,b+7,barley?2.35:3.1,1.3,tone*(.79+rng()*.31),gold);
        line(u,b+7,u+side*(barley?6:1)+bend*.27,b+(barley?36:13),.87,.24,1.03,gold);
      }
    }
  }
  const tex=new T.DataTexture(new Uint8Array(pixels.buffer),stride,h);
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  const options={vertexColors:true,map:tex,side:T.DoubleSide,alphaTest:.29};
  const mat=grass?new T.MeshStandardMaterial({...options,roughness:.86}):new T.MeshLambertMaterial(options);
  breeze(mat,grass?"grass":"grain");
  herbarium.set(kind,mat);
  return mat;
}
export function stand(kind,random,soil=ground){
  const p=[],uv=[],rgb=[],idx=[],flex=[],normals=[];
  function plant(x,z,width,height,angle,col){
    const a=Math.cos(angle)*width*.5,b=Math.sin(angle)*width*.5;
    const tile=Math.floor(random()*4),start=p.length/3;
    for(const up of [0,1])for(const side of [-1,1]){
      const w=x+a*side,d=z+b*side;
      p.push(w,soil(w,d)-1.2+up*height,d);
      uv.push((tile+(side+1)*.5)*.25,up);
      const scale=up?1:.43;
      rgb.push(col.r*scale,col.g*scale,col.b*scale);
      normals.push(-.26*b/width,.99,.26*a/width);
      flex.push(up);
    }
    idx.push(start,start+1,start+2,start+2,start+1,start+3);
  }
  function finish(name){
    const g=new T.BufferGeometry();
    for(const [key,values,n] of [["position",p,3],["uv",uv,2],["color",rgb,3],["normal",normals,3],["flex",flex,1]])
      g.setAttribute(key,new T.Float32BufferAttribute(values,n));
    g.setIndex(idx);g.computeBoundingSphere();g.boundingSphere.radius+=7;
    const mesh=new T.Mesh(g,blades(kind));
    mesh.name=name;
    return mesh;
  }
  return {plant,finish};
}
export function buildGrain(scene,mobile,random){
  return cropRuns.map(([start,end],j)=>{
    const barley=j===1,field=stand(barley?1:0,random);
    const count=Math.ceil((end-start)*(mobile ? .44 : .66));
    for(let k=0;k<count;k++){
      const z=start+random()*(end-start);
      const offset=(random()*2-1)*(57+7*Math.cos(z*.086)+6*Math.sin(z*.023));
      const x=kidron(z)-113+offset+7*Math.sin(z*.053)+4*Math.sin(z*.14);
      if(Math.abs(offset)>49&&random()<.21)continue;
      const height=(barley?39:45)+random()*13+4*Math.sin(z*.061);
      const tint=new T.Color(barley?0xbaa469:0xd9af78).multiplyScalar(.75+random()*.51);
      const angle=random()*Math.PI;
      field.plant(x,z,22+9*random(),height,angle,tint);
      if(k%4===0)field.plant(x,z,25,height*.95,angle+1.51,tint);
    }
    const crop=field.finish(barley?"Kidron barley":"Kidron wheat");
    scene.add(crop);return crop;
  });
}
// Shallow weathered limestone lenses and loose scree. Bake a tile together
// and bury each root into its own hillside, including on cross slopes.
export function scree(root,inside,mobile){
  const rng=seed(9219),zones=new Map(),detail=budgetStone();
  for(let j=0;j<(mobile?2250:3250);j++){
    const x=7400*(rng()-.5),z=7400*(rng()-.5);
    if(inside(x,z,72)||reserved(x,z,43)||Math.abs(x-kidron(z))<48)continue;
    const gx=(ground(x+20,z)-ground(x-20,z))/40;
    const gz=(ground(x,z+20)-ground(x,z-20))/40;
    const steep=Math.hypot(gx,gz);
    const bank=steep>.26&&rng()<.33;
    if(steep>.86||(!bank&&noise(x*.004,z*.004,27)<-.15))continue;
    const key=Math.floor(x/1360)*12+Math.floor(z/1360);
    if(!zones.has(key))zones.set(key,outcrops(rng));
    const r=bank?13+rng()*18:2.2+8*rng();
    const cluster=bank?3:1;
    for(let k=0;k<cluster;k++){
      const u=x+(bank?k-1:0)*gz*1.9*r,v=z-(bank?k-1:0)*gx*1.9*r;
      const size=r*(.69+.52*rng());
      const ry=Math.min(12,size*.49);
      zones.get(key).rock(u,ground(u,v)-ry*.44,v,size,ry,size*(.62+rng()*.69),
        .32+.36*rng(),bank?8:6,bank?4:3,.65+.28*rng(),-2000);
    }
  }
  const patches=[];
  for(const batch of zones.values()){
    const mesh=new T.Mesh(batch.geometry(),detail);
    mesh.geometry.computeBoundingSphere();
    mesh.receiveShadow=!mobile;mesh.name="Limestone shelves";
    root.add(mesh);patches.push(mesh);
  }
  return patches;
}

export function plantSlopes(root,inside,mobile){
  const zones=new Map(),rng=seed(617);
  for(let j=0;j<(mobile?3000:5220);j++){
    const bank=j%11===0;
    const z=bank?[-1020,1220,1785][j%3]+rng()*534:7420*(rng()-.5);
    const x=bank?kidron(z)+(rng()>.5?8:-46)+rng()*23:7420*(rng()-.5);
    if(inside(x,z,42)||reserved(x,z,30))continue;
    const grove=Math.exp(-(((x-1970)/576)**2))*Number(z<2050);
    const shade=noise(x*.006,z*.006,5);
    const moisture=bank?1:Math.max(grove,.74*Math.exp(-Math.abs(x-kidron(z))/114));
    if(!bank&&rng()>.19+.56*moisture+.43*shade)continue;
    const grade=Math.hypot(ground(x+9,z)-ground(x-9,z),ground(x,z+9)-ground(x,z-9))/18;
    if(grade>.62+.14*moisture)continue;
    const key=Math.floor(x/1160)*16+Math.floor(z/1160);
    if(!zones.has(key))zones.set(key,stand(2,rng));
    const green=bank||moisture+.38*shade-.2*grade>.44;
    const color=new T.Color(green?0x7b9349:0xc0a471).multiplyScalar(.59+.67*rng());
    const height=(green?14:9)+rng()*12;
    const size=9+rng()*18,angle=rng()*3.14;
    const standHere=zones.get(key);
    standHere.plant(x,z,size,height,angle,color);
    standHere.plant(x,z,size*.92,height*.85,angle+1.53,color);
  }
  const patches=[];
  for(const zone of zones.values()){
    const mesh=zone.finish("Wadi grass");
    // First half contains a complete stand. Drop the secondary crossed
    // cards by changing drawRange without re-sorting or uploading indices.
    const a=mesh.geometry.index.array,sorted=new Uint16Array(a.length);
    for(let j=0;j<a.length;j+=12){
      sorted.set(a.subarray(j,j+6),j/2);
      sorted.set(a.subarray(j+6,j+12),(j+a.length)/2);
    }
    a.set(sorted);mesh.receiveShadow=true;
    root.add(mesh);patches.push(mesh);
  }
  return patches;
}
// Unique UV strips for 11 boards plus three hand-cut inscriptions.
// Pack the deck and the selected inscription together in one material pass.
const cedarSets=new Map();
function cedarMaterial(mobile){
  if(cedarSets.has(mobile))return cedarSets.get(mobile);
  const mat=new T.MeshStandardMaterial({color:0x91623e,roughness:.93,vertexColors:true});
  if(typeof document==="undefined")return mat;
  // Commit the three textures together so the first visit compiles one
  // PBR variant, even if the images finish in different frames.
  const loader=new T.TextureLoader(),ready={};
  let pending=3;
  function commit(){
    if(--pending)return;
    if(ready.map)mat.color.set(0xffffff);
    Object.assign(mat,ready);mat.needsUpdate=true;
  }
  for(const [slot,kind] of [["map","oak"],["normalMap","grain"],["roughnessMap","wear"]]){
    loader.load("./assets/terrain/pen-"+kind+(mobile?"-m":"")+"321.webp",map=>{
      if(slot==="map")map.colorSpace=T.SRGBColorSpace;
      map.anisotropy=mobile?2:4;
      ready[slot]=map;commit();
    },undefined,commit);
  }
  mat.normalScale.set(.76,.76);
  cedarSets.set(mobile,mat);
  return mat;
}
function penWood(shop,label,mobile){
  const row=/[א-ת]/.test(label)?2:/[A-Za-z]/.test(label)?1:0;
  const mat=cedarMaterial(mobile);
  function joinery(near){
    const xyz=[],uv=[],col=[],indices=[];
    function face(points,tint=1){
      const i=xyz.length/3;
      for(const [x,y,z,u,v] of points){
        xyz.push(x,y,z);uv.push(u/1024,1-v/1536);col.push(tint,tint,tint);
      }
      for(let j=2;j<points.length;j++)indices.push(i,i+j-1,i+j);
    }
    function edges(a,b,tone){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        face([a[i],b[i],b[j],a[j]],tone);
      }
    }
    if(near)for(let i=0;i<11;i++){
      const left=(i-5.5)*15+.17,right=left+14.65,back=64.2+.4*Math.sin(7*i);
      const front=-68+.61*Math.cos(4*i),h=5+.061*Math.cos(i*14);
      function board(inset,y,offset){
        const a=93*i+offset,b=93*i+93-offset;
        return [[left+inset,y,front+inset,a,5+offset],[left+inset,y,back-inset,a,763-offset],
          [right-inset,y,back-inset,b,763-offset],[right-inset,y,front+inset,b,5+offset]];
      }
      const top=board(.42,h,3),round=board(0,h-.49,1);
      face(top);edges(top,round,.91);edges(round,board(0,1.3,18),.59);
    }else{
      face([[-82,5,-68,2,6],[-82,5,64,2,762],[82,5,64,1021,762],[82,5,-68,1021,6]]);
    }
    // Worn corners and a shallow chamfer catch grazing light at the board edge.
    const outline=[[-61,-15.7],[8,-16.1],[60,-15.8],[63,-13],[63.4,6],[62.6,14],[60,15.9],
      [-32,15.7],[-59,16.2],[-63,13],[-63.4,-3],[-62.8,-13]];
    const panel=(inset,z,pad)=>outline.map(([x,y])=>[-x*(1-inset/63),94+y*(1-inset/16),z,
      512+x*(504-pad)/63.5,896+256*row-y*(122-pad)/16.2]);
    const front=panel(near?.82:0,-76.4,9);
    face(front);
    if(near){
      const edge=panel(0,-75.5,3);
      edges(front,edge,.93);edges(edge,panel(.2,-69,25),.49);
    }
    const g=new T.BufferGeometry();
    for(const [name,arr,n] of [["position",xyz,3],["uv",uv,2],["color",col,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
    const m=new T.Mesh(g,mat);m.receiveShadow=true;m.name=near?"Carved cedar and floorboards":"Distant cedar";
    return m;
  }
  const wood=new T.LOD();wood.name="Livestock sign";
  wood.addLevel(joinery(true),0);wood.addLevel(joinery(false),mobile?460:690,.12);
  shop.add(wood);
}

export function dressPen(shop,label,mobile=false) {
  const {block,put,finish}=builder();
  const cedar=0x70432a, rope=0xe0bb78;
  block(0,-5.3,0,169,14,138,0x52311e);
  penWood(shop,label,mobile);
  for(const side of [-1,1]){
    for(const z of [2,62]){
      block(side*78,56,z,7,117,7,cedar);
      for(let j=0;j<3;j++) block(side*78,90+j*3,z,9,2,9,rope);
    }
    for(const y of [21,44]){
      block(side*78,y,32,5,7,64,cedar);
    }
    block(0,103,side*62,186,7,7,cedar);
    block(side*78,104,0,6,6,145,cedar);
    // Cantilevered eave supported by a diagonal brace from the recessed post.
    put(new T.BoxGeometry(5,53,5).rotateX(-.88),cedar,side*78,87,-18);
    for(let j=-6;j<=6;j++)
      block(side*94,96,j*12,3,12+3*Math.cos(j),12,j%2?0x714c35:0x765138);
    for(let j=0;j<3;j++)
      put(new T.IcosahedronGeometry(1,0).scale(12,9,14),rope,side*63,9,9+j*20);
  }
  block(0,126,0,6,6,162,cedar);
  // Recessed timber back, kept separate from the carved face.
  block(0,94,-70.8,123,30,3.5,0x694027);
  for(const x of [-57.4,57.4]){
    block(x,100,-68,3,15,10,cedar);
    put(new T.CylinderGeometry(1.4,1.55,1.4,8).rotateX(Math.PI/2),0x583820,x,94,-76.7);
  }
  const timbers=finish("Timber sheepfold");
  timbers.material=craftFinish("oak");
  const p=timbers.geometry.attributes.position,uv=[];
  for(let j=0;j<p.count;j++)uv.push((p.getX(j)+p.getZ(j))/37,p.getY(j)/104);
  timbers.geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  shop.add(timbers);
  coverStall(shop,0,115,0,0,true);
}

// Iron Age Levantine volutes, stone courses and timber lintels. The
// arrangement of the palace is interpretive, not a surveyed reconstruction.
export function dressPalace(parent,cx,cz,level,bottom,blocks,column){
  const {block,put,finish}=builder();
  const ivory=0xecd6aa,cedar=0x65412b,sand=0xcda573;
  for(const sign of [-1,1])for(const depth of [40,114,188]){
    const x=sign*146;
    column(x,depth,28,28,105);
    block(x,20,depth,26,10,26,sand);
    put(new T.CylinderGeometry(8.5,10,77,12),ivory,x,62,depth);
    block(x,99,depth,22,6,22,sand);
    block(x,108,depth,34,15,21,ivory);
    block(x,118,depth,39,6,25,sand);
    for(const sign of [-1,1]){
      const line=[];
      for(let k=0;k<=24;k++){
        const a=k*.315,r=7.4-.253*k;
        line.push(new T.Vector3(sign*(9-r*Math.cos(a)),r*Math.sin(a),0));
      }
      put(new T.TubeGeometry(new T.CatmullRomCurve3(line),24,1.22,5,false),0xb18457,x,107,depth+11);
      block(x+sign*3,108,depth+11,1.6,12,2,cedar,-sign*.57);
    }
  }
  for(const side of [-1,1]){
    const x=side*146;
    block(x,125,114,32,9,198,cedar);
    block(x,132,114,36,6,202,ivory);
    column(x,114,36,202,119,105);
    for(let k=0;k<12;k++)block(x-side*17,125,26+k*16,6,6,7,0xb48338);
    // Deep indigo standards with woven borders flank the royal portal.
    block(side*64,179,26,44,4,5,0xd99f42);
    block(side*32,71,7,56,110,5,cedar);
    for(let k=0;k<5;k++)block(side*(5+12*k),71,11,10,106,3,0x97603c);
    for(const y of [36,102])block(side*32,y,14,54,4,3,0xc89b52);
    block(side*83,71,6,12,110,14,ivory);
    block(side*91,16.6,121,4,1,203,0xb38c44);
  }
  block(0,140,7,184,15,21,ivory);
  block(0,152,7,192,9,26,cedar);
  block(0,161,7,196,9,28,0xd5ab56);
  for(const [x,z,w,d,h] of blocks){
    const front=z+d/2;
    for(let j=-1;j<=1;j++){
      const u=x+j*w*.27,v=16+h*.68;
      // Deep, nearly black back panel is recessed behind projecting jambs.
      block(u,v,front+.3,17,32,1,0x160f0c);
      block(u,v-9,front+.9,14,9,.4,0x302019);
      for(const side of [-1,1]){
        block(u+side*8,v,front+4,3,31,8,cedar);
        block(u+side*10.5,v,front+2,2,32,5,sand);
      }
      block(u,v+16,front+4,24,4,10,ivory);
      block(u,v-16,front+4,23,4,11,sand);
      block(u,v,front+5,1.3,30,2,0x51321e);
    }
    for(let k=0;k<3;k++){
      const extra=2+k*2;
      block(x,h+9+k*5,z,w+extra,5,d+extra,k===1?cedar:ivory);
    }
    if(x===0)continue;
    block(x,51,front+1,37,71,3,cedar);
    for(let j=-2;j<=2;j++)block(x+j*7,51,front+3,5.8,67,2,0x805032);
    for(const sign of [-1,1])block(x+sign*21,51,front+3,5,71,5,ivory);
    put(new T.BoxGeometry(2,6.6,1.7).rotateZ(.22).rotateX(-.16),0x482714,x+19.7,66,front+5.7);
    block(x,89,front+3,49,7,9,ivory);
  }
  for(let row=0;row<Math.ceil((level-bottom+35)/19);row++){
    for(const sign of [-1,1])for(const side of [0,1]){
      const span=side?470:772;
      for(let a=0;a<span;){
        const w=Math.min(a===0 && row%2?22:48+6*Math.sin(a+row),span-a);
        const offset=a+w/2-span/2;
        const tone=[0xa68863,0xb69971,0x9a7e5d,0xc09e73][Math.floor(a/47+row)%4];
        if(w>1)block(side?sign*384:offset,2-row*19,side?offset:sign*233,
          side?6:w-1,18,side?w-1:6,tone);
        a+=w;
      }
    }
  }
  standards(parent,cx,level,cz,windTime);
  const trim=finish("Royal portico");
  trim.position.set(cx,level,cz);
  parent.add(trim);
}

// Seamed hide panels with a sag between poles. Procedural mottling is
// shared by both stalls, with no extra downloaded textures.
export function coverStall(parent,x,y,z,yaw,pen){
  market(parent,x,y-(pen?115:97),z,yaw,pen);
  const patches=[];
  const cols=pen?6:5,rows=pen?4:3,w=pen?194:150,d=pen?158:98;
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
    const g=new T.PlaneGeometry(w/cols,d/rows,5,5).rotateX(-Math.PI/2).toNonIndexed();
    const pos=g.attributes.position,colors=[],weights=[];
    const tint=new T.Color([0x8c6749,0x946f52,0x775337,0x825b41,0x77583e][(k*7+j*3+j*k)%5]);
    for(let a=0;a<pos.count;a++){
      const u=pos.getX(a)+w*((k+.5)/cols-.5),v=pos.getZ(a)+d*((j+.5)/rows-.5);
      const side=1-(2*u/w)**2;
      weights.push(Math.max(0,side)*(pen?Math.min(1,Math.abs(u)/24):1)*(.65+.65*(2*v/d)**2));
      const sag=4*(1-(2*v/d)**2);
      pos.setXYZ(a,u,(pen?13-.265*Math.abs(u):v*.055)-sag+1.2*Math.sin(u*.23+v*.02),v);
      colors.push(tint.r,tint.g,tint.b);
    }
    g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.setAttribute("flex",new T.Float32BufferAttribute(weights,1));
    g.computeVertexNormals();patches.push(g);
  }
  const mesh=new T.Mesh(mergeGeometries(patches),craftFinish("leather"));
  mesh.position.set(x,y,z);mesh.rotation.y=yaw;
  mesh.receiveShadow=mesh.castShadow=true;
  breeze(mesh.material,"hide");
  mesh.name="Stitched hide awning";parent.add(mesh);
}

// A single travelling wind field across the hillside and both market stalls.
// Weights live in the static geometry. No per-frame vertex uploads.
export const windTime={value:0};
export function breeze(material,kind){
  material.customProgramCacheKey=()=>"breeze-"+kind+(material.userData.oliveDepth?"-slices":material.userData.oliveSprays?"-canopy":"");
  material.onBeforeCompile=shader=>{
    shader.uniforms.windTime=windTime;
    const tree=kind==="olive";
    shader.vertexShader="uniform float windTime;\n"+(tree?"":"attribute float flex;\n")+
      shader.vertexShader.replace("#include <project_vertex>",`
        vec3 site = (modelMatrix * ${tree?"instanceMatrix *":""} vec4(transformed,1.)).xyz;
        float gust = sin(dot(site.xz,vec2(.012,.005))-windTime*1.65)
                   + .37*sin(dot(site.xz,vec2(.032,-.021))-windTime*2.77);
        ${tree?`transformed.xz += vec2(.014,.006)*smoothstep(.24,.99,position.y)*
                      (gust+.16*sin(4.2*windTime+position.y*23.));`
          :kind==="hide"?"transformed.y+=flex*(gust+.24*sin(site.x*.16-windTime*4.));"
          :kind==="grass"?"transformed.xz+=vec2(1.14,.55)*gust*flex;": "transformed.xz+=vec2(3.65,1.48)*gust*flex;"}
        #include <project_vertex>`);
    if(kind==="grass"){
      // Both card sides represent the same upward-facing blade canopy.
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
        normal=normalize(mix(normal*faceDirection,viewMatrix[1].xyz,.55));`);
    }
    if(material.userData.oliveDepth){
      shader.vertexShader="attribute vec3 layerAxis;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec3 centre=(instanceMatrix*vec4(0.,.49,0.,1.)).xyz;
        vec3 lookDir=normalize(cameraPosition-centre);
        vec3 axis=normalize(mat3(instanceMatrix)*layerAxis);
        bool selected=lookDir.y>.75 ? layerAxis.y>.5 :
          layerAxis.y<.5 && dot(lookDir.xz,axis.xz)>=.92387*length(lookDir.xz);
        if(!selected){gl_Position=vec4(2.,2.,2.,1.);return;}
      `);
    }
    if(kind==="grain"||kind==="grass"||material.userData.oliveSprays){
      // The stems are small compared with light falloff. Evaluate the
      // existing scene lights at the rooted and swaying ends of each tuft.
      shader.vertexShader="varying vec3 stemLight;\n"+shader.vertexShader
        .replace("#include <common>","#include <common>\n#include <lights_pars_begin>")
        .replace("#include <project_vertex>",`
          #include <project_vertex>
          vec3 leaf=normalize(transformedNormal);
          stemLight=ambientLightColor;
          #if NUM_HEMI_LIGHTS > 0
            stemLight+=getHemisphereLightIrradiance(hemisphereLights[0],leaf);
          #endif
          #if NUM_DIR_LIGHTS > 0
            stemLight+=directionalLights[0].color*(.18+.82*max(0.,dot(leaf,directionalLights[0].direction)));
          #endif
          #if NUM_POINT_LIGHTS > 0
            for(int k=0;k<NUM_POINT_LIGHTS;k++){
              vec3 delta=pointLights[k].position-mvPosition.xyz;
              float d2=dot(delta,delta);
              if(d2<pointLights[k].distance*pointLights[k].distance){
                float d=sqrt(max(d2,25.));
                stemLight+=pointLights[k].color*(.28+.72*max(0.,dot(leaf,delta)/d))*
                  getDistanceAttenuation(d,pointLights[k].distance,pointLights[k].decay);
              }
            }
          #endif
          stemLight*=RECIPROCAL_PI;
        `);
      shader.fragmentShader="varying vec3 stemLight;\n"+shader.fragmentShader.replace(
        /#include <normal_fragment_begin>[\s\S]*?#include <envmap_fragment>/,
        "vec3 outgoingLight=stemLight*diffuseColor.rgb;");
    }

  };
}

// Collapse nearby vertices in model space. Faces retain their own UV seams
// and normal directions, including where separate islands share one cell.
export function oliveLod(g,resolution){
  const {position:p,normal:n,uv}=g.attributes;
  const stride=Math.max(16,resolution)+2, ids=new Uint32Array(p.count);
  const sums=new Float32Array(stride**3*4);
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
    // Coarse cells can collapse the narrow trunk to a line. Keep a finer
    // horizontal grid at the base and pin the root to the planting point.
    const xz=y<.28?Math.max(16,resolution):resolution;
    const cell=4*(Math.round((x+.5)*xz)+stride*(
      Math.round(y*resolution)+stride*Math.round((z+.5)*xz)));
    ids[j]=cell;
    sums[cell]+=x;sums[cell+1]+=y<.017?0:y;sums[cell+2]+=z;sums[cell+3]++;
  }
  const points=[],normals=[],coords=[],faces=[],used=new Int32Array(p.count);
  function add(j){
    if(!used[j]){
      const k=ids[j],w=sums[k+3];
      points.push(sums[k]/w,sums[k+1]/w,sums[k+2]/w);
      normals.push(n.getX(j),n.getY(j),n.getZ(j));
      coords.push(uv.getX(j),uv.getY(j));
      used[j]=points.length/3;
    }
    faces.push(used[j]-1);
  }
  const idx=g.index.array;
  for(let j=0;j<idx.length;j+=3){
    const a=idx[j],b=idx[j+1],c=idx[j+2];
    if(ids[a]===ids[b]||ids[a]===ids[c]||ids[b]===ids[c])continue;
    add(a);add(b);add(c);
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(faces);
  geo.setAttribute("position",new T.Float32BufferAttribute(points,3));
  geo.setAttribute("normal",new T.Float32BufferAttribute(normals,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(coords,2));
  return geo;
}

// WebGLRenderer calls this once the current camera matrices are valid.
// A visible chunk can contain dozens of trees behind the viewer.
export function prepareOlives(scene,levels,mobile){
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),batches=new Set();
  const previous=scene.onBeforeRender;
  levels.view={batches,mobile};
  scene.onBeforeRender=function(renderer,world,camera,target){
    previous.call(this,renderer,world,camera,target);
    if(world!==scene||!camera)return;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const group of batches){
      if(group.parent?.visible)group.userData.select(frustum,camera.position,matrix);
    }
  };
}
// All distances use the exact same tree origins, yaw, scale and wind.
export function oliveBatch(trees,levels,groundAt){
  const batch=new T.Group(),dummy=new T.Object3D();
  batch.name="OliveGroveSpatialBatch";
  const meshes=levels.map(([geometry,material])=>{
    const mesh=new T.InstancedMesh(geometry,material,trees.length);
    mesh.count=0;
    mesh.receiveShadow=true;
    batch.add(mesh);
    return mesh;
  });
  const matrices=trees.map(tree=>{
    dummy.position.set(tree.x,groundAt(tree.x,tree.z)-1.5,tree.z);
    dummy.rotation.y=tree.rotation;dummy.scale.setScalar(tree.scale);
    dummy.updateMatrix();
    return dummy.matrix.clone();
  });
  const previous=new Int8Array(trees.length).fill(-1);
  // Skip an olive only when its crown is between the follow camera
  // and the shepherd. Retain its world placement and collision data.
  const view=levels.view;
  const projected=new T.Vector3();
  const bounds=matrices.map((m,j)=>new T.Sphere(new T.Vector3(0,.50,0).applyMatrix4(m),trees[j].scale*.59));
  let p,near,mid,far,eye;
  if(view){
    view.batches.add(batch);
    batch.userData.release=()=>view.batches.delete(batch);
  }
  batch.userData.updateTrees=(player,a,b,c,lens=null)=>{
    p=player;near=a;mid=b;far=c;eye=lens;
    if(!view)batch.userData.select();
  };
  batch.userData.select=(frustum,camera,matrix)=>{
    if(!p)return;
    const vx=eye?eye.x-p.x:0,vy=eye?eye.y-p.y:0,vz=eye?eye.z-p.z:0;
    const ray2=vx*vx+vy*vy+vz*vz;
    let changed=false;
    for(let j=0;j<trees.length;j++){
      const tree=trees[j],d=(p.x-tree.x)**2+(p.z-tree.z)**2,last=previous[j];
      let excluded=false;
      if(frustum&&(d>=far*far||!frustum.intersectsSphere(bounds[j]))){
        if(last!==3){previous[j]=3;changed=true;}
        continue;
      }
      if(ray2>1 && d<500*500){
        const x=tree.x-p.x,y=matrices[j].elements[13]+tree.scale*.63-p.y,z=tree.z-p.z;
        // Cover the actor's shoulders and head, not just the pivot ray.
        // The extra margin when already hidden avoids flickering at the edge.
        const f=Math.max(0,Math.min(1,(x*vx+y*vy+z*vz)/ray2));
        const radius=tree.scale*(last===4?.55:.49)+16*(1-f);
        // Also skip crowns enclosing the lens when looking across a slope.
        const lens=(x-vx)**2+(y-vy)**2+(z-vz)**2<(tree.scale*(last===4?.66:.59))**2;
        excluded=lens||(x*vx+z*vz>=0 || d<36*36) &&
          (x-vx*f)**2+(y-vy*f)**2+(z-vz*f)**2<radius*radius;
      }
      // Projected size uses camera distance, so a nearby branch does not
      // get simplified just because the player is ahead of the camera.
      const dist=camera?bounds[j].center.distanceToSquared(camera):d;
      let limit=camera?tree.scale*(view.mobile?1.83:1.72)*Math.min(1,near/(view.mobile?160:245)):near;
      if(camera&&dist<limit*limit*1.31){
        projected.copy(bounds[j].center).applyMatrix4(matrix);
        // Only the outer tips can be on screen at these angles.
        if(Math.max(Math.abs(projected.x),Math.abs(projected.y))>1.32)limit*=.64;
      }
      const middle=camera?Math.min(mid,tree.scale*(view.mobile?3.22:3.74)):mid;
      const level=excluded?4:dist<(limit+(last===0?limit*.14:0))**2?0:
        dist<(middle+(last===1?middle*.12:0))**2?1:d<far*far?2:3;
      if(last!==level){previous[j]=level;changed=true;}
    }
    if(!changed)return;
    for(const mesh of meshes)mesh.count=0;
    matrices.forEach((mat,j)=>{
      const mesh=meshes[previous[j]];
      if(mesh)mesh.setMatrixAt(mesh.count++,mat);
    });
    for(const mesh of meshes){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      mesh.instanceMatrix.needsUpdate=true;
      mesh.computeBoundingSphere();
      mesh.boundingSphere.radius+=5;
    }
    batch.visible=meshes.some(m=>m.visible);
  };
  batch.userData.updateTrees({x:0,z:0},0,0,4600);
  return batch;
}

export function dressHall(parent,x,y,z,blocks,column){
  const {block,put,finish}=builder();
  const cedar=0x71482e,cream=0xe1c292;
  for(const [dx,dz,w,d,h] of blocks){
    const face=dz+d/2;
    block(dx,h+10,dz,w+7,6,d+7,cedar);
    block(dx,55,face+1,38,74,3,cedar);
    for(const side of [-1,1]){
      block(dx+side*24,56,face+2,8,76,5,cream);
      for(let j=0;j<2;j++){
        const slot=dx+side*(w*.25+18*j);
        block(slot,h*.68,face+1,9,27,3,0x38261d);
        block(slot,h*.68+15,face+2,14,4,5,cream);
      }
    }
    put(new T.BoxGeometry(2,6.6,1.7).rotateZ(.22).rotateX(-.16),0x482714,dx+21.5,71,face+4.9);
    block(dx,96,face+2,61,8,5,cream);
  }
  // Open council yard, short shaded galleries and red clay capitals.
  for(const sign of [-1,1]){
    for(const dx of [119,218]){
      block(sign*dx,60,145,19,84,19,cream);
      block(sign*dx,23,145,26,10,26,cedar);
      block(sign*dx,98,145,29,10,26,0x98563d);
      column(sign*dx,145,26,26,85);
    }
    column(sign*169,124,143,79,95,85);
    for(let j=0;j<7;j++)block(sign*(104+j*21),106,168,8,8,12,cedar);
    for(let j=0;j<3;j++)block(sign*60,19,80+j*23,8,1.5,15,0xaa7650);
  }
  gallery(parent,x,y,z);
  const hall=finish("Council hall trim");
  hall.position.set(x,y,z);parent.add(hall);
}

// The avenue reuses the same baked GLB as the wilderness. Each instance
// keeps its previous 177.42-unit crown height, even on quantized mobile GLBs.
export function palaceAvenue(scene,sites,source,mobile){
  const group=new T.Group(),dummy=new T.Object3D();
  group.name="Palace date palms";
  const near=source.geometry;
  near.computeBoundingBox();
  const box=near.boundingBox;
  // Reuse the tree simplifier on a height-normalized copy for distant crowns.
  const height=box.max.y-box.min.y;
  const normalized=near.clone().translate(0,-box.min.y,0).scale(1,1/height,1);
  const far=oliveLod(normalized,mobile?24:43);
  normalized.dispose();
  const batches=[near,far].map(g=>{
    g.computeBoundingBox();
    const mesh=new T.InstancedMesh(g,source.material,sites.length);
    mesh.receiveShadow=true;
    mesh.userData.sy=179.42/(g.boundingBox.max.y-g.boundingBox.min.y);
    group.add(mesh);
    return mesh;
  });
  const previous=sites.map(()=>-1);
  group.userData.updateRange=(p,slow)=>{
    let changed=false;
    sites.forEach(({x,z},j)=>{
      const dist=(x-p.x)**2+(z-p.z)**2;
      const range=(slow?300:mobile?460:395)+(previous[j]===0?80:0);
      const level=dist<range**2?0:dist<(mobile?1900:3400)**2?1:2;
      if(previous[j]!==level){previous[j]=level;changed=true;}
    });
    if(!changed)return;
    for(const mesh of batches)mesh.count=0;
    sites.forEach(({x,y,z,size=1},j)=>{
      const mesh=batches[previous[j]];
      if(!mesh)return;
      const sy=mesh.userData.sy*size;
      dummy.position.set(x,y-2-mesh.geometry.boundingBox.min.y*sy,z);
      dummy.rotation.y=j*2.4;
      const scale=179.42*size/height;
      dummy.scale.set(scale,sy,scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(mesh.count++,dummy.matrix);
    });
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();}
    }
  };
  group.userData.updateRange({x:0,z:0},false);
  scene.add(group);
  return group;
}

// Playable cutaway. The spring, western interaction point and north approach
// retain their existing locations. The irregular apron dies into the ground.
import {limestone,budgetStone,outcrops,seed,stoneNoise as noise,surface,tint} from "./limestone.js?v=3.4.0";
export function springEnclosure(group,collide,mobile=false){
  // Use the single-scale material outdoors, where terrain and the city share the frame.
  const {x,y,z}=group.position,random=seed(4817),mat=limestone(true);
  const {rock,geometry}=outcrops(random),smooth=T.MathUtils.smoothstep;
  const n=mobile?10:13,m=mobile?6:8;
  const core=outcrops(seed(927));
  const bed=(a,b,c,w,h,d)=>core.rock(a,b,c,w,h,d,.35,12,7,.22);
  const solid=(a,b,w,d,top,base=-Infinity)=>
    collide(x+a,z+b,w,d,0,"spring-rock",base+y,y+top);
  // Ancient stone protection over exposed limestone. Keep the entrance free.
  function ledge(cx,cz,run,depth,height,along){
    const rows=Math.round(height/37);
    bed(cx,height*.41,cz,along?depth*.414:run*.505,height*.52,along?run*.505:depth*.414);
    for(let j=0;j<rows;j++){
      const h=height/rows;
      let a=-run/2;
      while(a<run/2){
        let len=Math.min(55+random()*45,run/2-a);
        if(run/2-a-len<35)len=run/2-a;
        const u=a+.5*len,r=depth*(.49+.08*random());
        rock(cx+(along?0:u),h*(j+.39)-2,cz+(along?u:0),along?r:len*.55,
          h*(.58+random()*.086),along?len*.55:r,.75+random()*.33,n,m,.37+random()*.23);
        a+=len;
      }
    }
    solid(cx,cz,along?depth:run,along?run:depth,height);
  }
  ledge(-4,99,244,49,102,false);
  ledge(100,-1,155,46,79,true);
  for(const sign of [-1,1]){
    ledge(-106,sign*70,58,62,136,true);
    bed(-104,48,sign*59,36,60,23);
    solid(-84,sign*55,49,36,96);
    solid(-59,sign*54,34,46,77);
    for(let j=0;j<4;j++){
      const w=28+random()*7;
      rock(-91+j*3,j*23+7,sign*(59-j*1.6),w,20+random()*6,22+j*1.6,.84,n,m,.57);
    }
  }
  bed(-104,103,0,35,24,65);
  for(const sign of [-1,1]){
    core.rock(-97,78,sign*47,27,31,24,.44,14,9,.74);
    core.rock(-83,61,sign*43,18,25,17,.55,12,8,.69);
  }
  rock(-110,110,0,37,31,69,.83,n+6,m+3,.44);
  rock(-85,104,-9,29,28,59,.92,n+6,m,.52);
  solid(-105,0,67,90,137,79);
  // The brow projects east beyond the arch and over the clear entrance.
  solid(-66,-4,30,74,125,81);
  // Bond the throat into the eastern city curtain. The sloping grade
  // rises sharply behind the mouth, so embed the stone in the hillside.
  for(let j=0;j<3;j++){
    const u=-173-j*46,top=139+22*j;
    bed(u,top*.43,0,47,top*.59,83);
    for(let k=-1;k<=1;k++)rock(u,top-17,46*k,37,24,34,.93,n,m,.49);
    // The raised shoulder at the rear extends into the adjacent course.
    // Overlap both flanks so there is no open slot along the city curtain.
    solid(u,0,55,154,top);
    if(!j){
      solid(u-10,0,31,150,top+23);
      solid(u+5,0,22,148,top+12);
    }
  }
  solid(-146,2,33,103,132);
  solid(-137,66,21,28,151);
  for(const sign of [-1,1])solid(-118,sign*38,38,22,91);
  // Jagged, tapering throat. The dark bend is recessed behind the trigger.
  const pos=[],idx=[],colors=[],wet=[];
  const add=(a,b,c,light,water)=>{
    const [r,g,blue,damp]=tint(a,b,c,light,.82,water);
    colors.push(r,g,blue);wet.push(damp);pos.push(a,b,c);
  };
  const arcs=mobile?18:32;
  for(let j=0;j<=16;j++){
    const t=j/16;
    for(let k=0;k<=arcs;k++){
      const theta=-.44+(Math.PI+.88)*k/arcs;
      const a=-81-t*67,displace=noise(.044*a,Math.sin(theta)*3,Math.cos(theta)*2);
      const r=40-10*t+4*displace;
      const b=12+(1.91-.34*t)*r*Math.sin(theta),c=r*Math.cos(theta)+t*t*11;
      add(a+3*displace,b,c,.06+.94*(1-smooth(t,0,.81)),1-smooth(b,7,40));
      const i=pos.length/3-1;
      if(k&&j)idx.push(i-arcs-2,i-1,i,i-arcs-2,i,i-arcs-1);
    }
  }
  rock(-148,34,6,13,55,46,.007,n,m,.6);
  // Bank and rock floor overlap the original terrain below the water level.

  for(let j=0;j<=11;j++)for(let k=0;k<=10;k++){
    const a=-61-8*j,c=(k-5)*8,f=noise(a*.067,1,c*.067);
    const b=1.6+f+5*smooth(Math.abs(c+4*f),9,30);
    add(a,b,c,.64*(1-smooth(j,1,11)),1-smooth(b,3,9));
    const i=pos.length/3-1;
    if(j&&k)idx.push(i-12,i-1,i,i-12,i,i-11);
  }
  const start=pos.length/3,N=mobile?48:72;
  for(let j=0;j<=16;j++)for(let k=0;k<N;k++){
    const a=2*Math.PI*k/N,r=1+j*8;
    const px=r*Math.cos(a),pz=r*Math.sin(a);
    const f=noise(px*.037,2,pz*.037),d=noise(px*.088,1,pz*.088);
    const apron=1-smooth(r+f*16,79,124);
    const channel=smooth(-px,30,62)*(1-smooth(Math.abs(pz+5*f),7,25));
    const edge=smooth(r+f*8,48,69)*(1-channel);
    const b=-1+Math.max(apron,channel*smooth(-px,38,76))*(2.4+edge*(5+4*f+2.3*d))+.44*d;
    const ao=.34+.66*smooth(Math.min(79-pz,79-px,px+104),0,27);
    const dry=smooth(r+f*8,69,110);
    const shore=(1-dry*.55)*ao*(.76+.16*d);
    add(px,b,pz,shore,(1-dry)*(1-smooth(b,3,9)));
    colors[colors.length-2]*=1-dry*.35;
    colors[colors.length-1]*=1-dry*.59;
    if(j){
      const i=start+j*N+k,l=start+j*N+(k+1)%N;
      idx.push(i-N,l-N,i,l-N,l,i);
    }
  }
  for(let i=0;i<(mobile?65:100);i++){
    const a=random()*Math.PI*2,r=54+random()*16;
    const px=r*Math.cos(a),pz=r*Math.sin(a);
    if(px< -42&&Math.abs(pz)<21)continue;
    const size=2+random()**3*(pz< -34?5:11);
    rock(px,2.3,pz,size,2+.57*size,size*.89,.62+.34*random(),7,4,.77,3);
  }
  // Scour lines, exposed bedding and fallen stone at the foot of the mouth.
  for(const sign of [-1,1]){
    for(let j=0;j<6;j++){
      const a=-83+random()*20;
      rock(a,3+j*12,sign*(51+random()*5),20+random()*10,8+random()*6,20+random()*4,.64+random()*.3,12,6,.6);
    }
    for(let j=0;j<18;j++){
      const r=3+random()*7;
      rock(-36-random()*50,3+random()*2,sign*(20+random()*16),r,r*.86,r,.64,7,4,.75,2);
    }
  }
  // Bedrock webs behind the individual blocks. Follow the arch at both jambs.
  for(const sign of [-1,1]){
    rock(-73,36,sign*53,22,47,21,.51,n,m,.33);
    rock(-61,33,sign*47,14,39,16,.48,n,m,.46);
    const r=seed(772+sign);
    for(let j=0;j<26;j++){
      const t=r(),a=-37-61*t,c=sign*(50-24*t+6*r());
      const radius=1+4*r();
      rock(a,3.95+r(),c,1.2*radius,radius*.62,radius,.54+.17*r(),7,4,.61,4.5);
    }
  }
  const foundation=core.geometry(),apron=surface(pos,idx,colors,wet);
  const gp=apron.attributes.position,col=apron.attributes.color;
  for(let k=0;k<gp.count;k++){
    const a=gp.getX(k),b=gp.getY(k),c=gp.getZ(k);
    const stain=1-smooth(b+.94*noise(.07*a,3,c*.081),3.4,8.65);
    col.setXYZ(k,col.getX(k)*(1-.57*stain),col.getY(k)*(1-.48*stain),col.getZ(k)*(1-.41*stain));
  }
  const g=mergeGeometries([apron,geometry(),foundation]);
  const mesh=new T.Mesh(g,mat);mesh.name="Gihon spring fortification";
  mesh.castShadow=mesh.receiveShadow=true;mesh.renderOrder=-5;
  const distant=new T.Mesh(foundation,new T.MeshLambertMaterial({color:0xa59172}));
  const lod=new T.LOD();
  const reduced=budgetStone();
  let recoverAt=0;
  group.userData.detail=(slow,now)=>{
    if(slow)recoverAt=now+8000;
    mesh.material=now<recoverAt?reduced:mat;
  };
  // Retain the weathered shell at the Kidron approach. In the far
  // pass keep mineral variation, dampness and contact shading on the core.
  if(mobile)distant.material=reduced;
  lod.addLevel(mesh,0);lod.addLevel(distant,mobile?1090:1120,.13);
  group.add(lod);
  const poolGeometry=new T.CircleGeometry(60,84),p=poolGeometry.attributes.position;
  for(let k=1;k<p.count;k++){
    const a=(k-1)*Math.PI*2/84,c=Math.cos(a),r=65+Math.sin(3*a)*4+Math.cos(7*a)*3+Math.sin(13*a)*1.66;
    p.setXY(k,c*(r+78*Math.pow(Math.max(0,-c),7)),Math.sin(a)*r);
  }
  // Use the world's HDR probe and direct sun cascades. The pool is only
  // one draw and shares the underground ripple texture and frame clock.
  const springWater=new T.MeshStandardMaterial({color:0x376664,roughness:.272,metalness:0,
    transparent:true,opacity:.86,depthWrite:false});
  const phase={value:0},slopes=currents(mobile);
  springWater.customProgramCacheKey=()=>'spring-PBR-'+mobile;
  springWater.onBeforeCompile=q=>{
    q.uniforms.springWave={value:slopes};q.uniforms.clock=phase;
    q.vertexShader='varying vec2 poolP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n poolP=position.xy;');
    q.fragmentShader='varying vec2 poolP;uniform sampler2D springWave;uniform float clock;\n'+q.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 drift=texture2D(springWave,poolP*.011+clock*vec2(-.076,.007)).rg-.5;
        ${mobile?'':'drift+=.48*(texture2D(springWave,poolP.yx*.025+clock*vec2(.01,-.041)).gr-.5);'}
        float bank=length(vec2(max(-23.,poolP.x),poolP.y));
        float depth=1.-smoothstep(15.,63.,bank+7.*drift.y);
        float rim=1.-smoothstep(.83,1.,length(poolP)/max(1.,65.+4.*sin(3.*atan(poolP.y,poolP.x))+
          3.*cos(7.*atan(poolP.y,poolP.x))+77.*pow(max(0.,-normalize(poolP+vec2(.0001)).x),8.)));
        diffuseColor.rgb*=.79+.21*rim;
        diffuseColor.rgb*=mix(vec3(1.54,1.14,.79),vec3(.43,.85,.92),depth);
        diffuseColor.a*=(.73+.37*depth)*rim;
      `).replace('#include <normal_fragment_maps>',`
        normal=normalize(normal+mat3(viewMatrix)*vec3(.265*drift.x,0.,-.265*drift.y));
      `).replace('#include <opaque_fragment>',`
        float fres=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
        diffuseColor.a=min(.98,diffuseColor.a+fres*rim*.65);
        #include <opaque_fragment>
      `);
  };
  const pool=new T.Mesh(poolGeometry,springWater);
  pool.name='Gihon spring water';pool.receiveShadow=true;
  pool.onBeforeRender=()=>{phase.value=performance.now()*.001};
  pool.rotation.x=-Math.PI/2;pool.position.y=3.2;group.add(pool);
}
