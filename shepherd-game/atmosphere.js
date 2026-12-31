import {currents} from './hydrology.js?v=3.33.0';
import {roofGoods} from './architecture.js?v=3.31.0';
import {stoneNoise} from "./limestone.js?v=3.4.0";
import {canopy,finish} from "./craft.js?v=3.9.0";
import {drainX,drainFlow,rimShade} from "./geography.js?v=3.26.0";
import {reliefOf,cutStone,stoneFinish,softSun,localLights,fittings,grainMap} from "./masonry.js?v=3.31.0";
import {streetWear} from "./town.js?v=3.31.0";
import * as T from "./three.module.js";

// These tileable textures share one allocation per style and no image downloads.
// Keep their random stream independent of missions and flock behaviour.
function texture(size, pixel, repeat=false) {
  const bytes=new Uint8Array(4*size*size);
  let state=8843;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const channels=pixel(x/size,y/size,rand);
    for(let k=0;k<4;k++) bytes[(y*size+x)*4+k]=
      Math.round(255*T.MathUtils.clamp(channels[k]??1,0,1));
  }
  const map=new T.DataTexture(bytes,size,size);
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  if(repeat) map.wrapS=map.wrapT=T.RepeatWrapping;
  map.needsUpdate=true;
  return map;
}
function limestone() {
  return texture(256,(u,v,rand)=>{
    const row=Math.floor(v*8), a=v*8-row;
    const b=u*4+(row%2)*0.5+0.12*Math.sin(row*14), col=Math.floor(b)%4;
    const d=Math.min(a,1-a,2*Math.abs(b-Math.round(b)))+rand()*0.025;
    const patina=0.86+0.077*Math.sin(row*25+col*8)+rand()*0.075;
    const f=d<0.045 ? 0.52 : d<0.09 ? (a>0.5?1:0.74) : patina;
    return [f,f*0.98,f*(0.92+0.07*rand())];
  },true);
}
// Derive a tiled normal map from the same mortar lines as the colour texture.
// Mip levels average out the small chips at long range.
function relief(map) {
  const {data,width:n}=map.image;
  const height=(x,y)=>data[4*(((y+n)%n)*n+(x+n)%n)]/255;
  const normal=texture(n,(u,v)=>{
    const x=u*n,y=v*n;
    const a=(height(x-1,y)-height(x+1,y))*1.9;
    const b=(height(x,y-1)-height(x,y+1))*1.9;
    const len=.5/Math.hypot(a,b,1);
    return [.5+a*len,.5+b*len,.5+len];
  },true);
  normal.repeat.copy(map.repeat);
  return normal;
}

// Small, static counter models share a single coloured mesh and draw.
function stockCounter(scene,world,mobile) {
  if(!world.market) return ()=>{};
  const points=[],colors=[],normals=[];
  function add(shape,color,x,y,z,rz=0) {
    shape.rotateZ(rz).translate(x,y,z);
    const tint=new T.Color(color),p=shape.attributes.position,n=shape.attributes.normal;
    for(let k=0;k<(shape.index?.count||p.count);k++) {
      const j=shape.index?shape.index.getX(k):k;
      points.push(p.getX(j),p.getY(j),p.getZ(j));
      normals.push(n.getX(j),n.getY(j),n.getZ(j));
      colors.push(tint.r,tint.g,tint.b);
    }
    shape.dispose();
  }
  const oval=(x,y,z,w,h,d,color)=>add(new T.SphereGeometry(1,mobile?8:12,6).scale(w,h,d),color,x,y,z);
  const box=(x,y,z,w,h,d,color,rz)=>add(new T.BoxGeometry(w,h,d),color,x,y,z,rz);
  // Two stitched waterskins with stoppers and leather carrying loops.
  for(const x of [-51,-35]) {
    oval(x,48,-32,7,10,5,0xb3642b);
    add(new T.CylinderGeometry(2,3,6,8),0x82441f,x,58,-32);
    add(new T.CylinderGeometry(3,3,1.6,8),0xf1bc73,x,58,-32);
    add(new T.TorusGeometry(5,.7,4,10),0x633417,x+3,55,-32);
    oval(x,48,-36.8,2.6,3.4,.7,0x369ac5);
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9;
      box(x+5.6*Math.cos(a),48+8.4*Math.sin(a),-35.1,.57,1.6,.51,0xf3c383,a);
    }
    add(new T.TorusGeometry(2.1,.56,4,10).rotateX(Math.PI/2),0x753b21,x,59.4,-32);
  }
  // The label faces the customer on the inside of the wall.
  box(0,48,-32,28,20,11,0x8e4526);
  box(0,55,-32,29,6,12,0xc68e4e);
  box(0,48,-38.4,18,18,.7,0xfff2cd);
  add(new T.TorusGeometry(5,1,5,12),0x673719,0,58,-32);
  for(const dir of [-1,1]) for(let j=0;j<3;j++) {
    const a=j*2*Math.PI/3;
    box(dir*3.6*Math.sin(a),48-dir*3.6*Math.cos(a),-39,12.6,1.55,.55,0xcf1024,a);
  }
  // Open pita pockets, greens, tomato and round falafel.
  for(const x of [33,53]) {
    oval(x,46,-30,10,9,4,0xe3a856);
    for(let k=-1;k<=1;k++) {
      oval(x+k*6,51,-33,4,3,3,k?0x77a73d:0xbc3824);
      oval(x+k*5.3,52+(k===0?3:0),-34,3,3,3,0x924314);
    }
    oval(x,44,-36,9.4,6.5,3,0xf2c274);
    oval(x,39,-34,10,1,7,0x9b6245);
  }
  const g=new T.BufferGeometry();
  for(const [key,data] of [["position",points],["normal",normals],["color",colors]])
    g.setAttribute(key,new T.Float32BufferAttribute(data,3));
  const uv=[];
  for(let j=0;j<points.length;j+=3)uv.push((points[j]+points[j+2]*.4)/23,points[j+1]/18);
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  const display=new T.Mesh(g,finish("leather"));display.receiveShadow=true;
  display.material.side=T.FrontSide;
  display.name="South gate goods";
  display.position.copy(world.market);
  display.rotation.y=Math.atan2(-world.marketForward.x,-world.marketForward.z);
  scene.add(display);
  return (p,tier)=>{display.visible=p.distanceToSquared(display.position)<(tier?440:mobile?690:1050)**2;};
}

// Pack only nearby household fixtures, retaining one draw for each shape.
function streetDetails(quarter,desktop,groundAt) {
  const pots=[],stripes=[],rods=[],local=new T.Object3D();
  const pottery=new T.LatheGeometry([[0,0],[.55,0],[1,.42],[.88,.7],[.5,.86],
    [.5,.92],[.65,.95],[.65,1],[.38,1],[.36,.78],[0,.76]].map(([x,y])=>new T.Vector2(x,y)),desktop?10:7);
  for(const [j,h] of quarter.houses.entries()) {
    const angle=h.doorDirection;
    if(!Number.isFinite(angle)) continue;
    const c=Math.cos(angle),s=Math.sin(angle);
    function add(list,offset,depth,y,w,height,d,tilt,tint) {
      const x=h.doorX+offset*c+depth*s,z=h.doorZ-offset*s+depth*c;
      local.position.set(x,y??groundAt(x,z)-1,z);
      local.rotation.set(tilt,angle,0,"YXZ");
      local.scale.set(w,height,d);
      local.updateMatrix();
      list.push({x,z,matrix:local.matrix.clone(),color:new T.Color(tint)});
    }
    // Stay within the existing facade clearance so lanes remain usable.
    const side=j%2?1:-1, offset=Math.min(h.frontage*.39,47);
    const shop=h.district==="market" || h.district==="craft";
    add(pots,side*offset,6,null,6,18+(j%4)*3,6,0,[0xaf5533,0xc78850,0x845039][j%3]);
    if(j%4===0) add(pots,-side*offset,6,null,5,17,5,0,0xaa643b);
    const tones=[0x8c5237,0xb78146,0x54665f,0x8a442d,0xb4986f,0x806353];
    const span=Math.min(h.frontage*.69,shop?79:54+5*(j%4)),high=h.sill+(shop?94:92);
    const reach=shop?27:20+j%4;
    add(stripes,0,reach*.5,high,span,15,reach,0,tones[Math.abs(j*5+Math.floor(h.x))%6]);
    for(const s of [-1,1]){
      add(rods,s*(span*.46),reach*.46,high-6,1.53,reach+4,1.53,1.73,0x83512d);
      add(rods,s*(span*.46),reach*.38,high-12,1.23,reach,1.23,.94,0x663619);
    }
  }
  function batch(geometry,name,parts) {
    const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),parts.length);
    mesh.name=name;
    mesh.count=0;
    mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    quarter.proceduralGroup.add(mesh);
    return {mesh,parts};
  }
  const groups=[batch(pottery,"Clay jars",pots),batch(canopy(),"Striped awnings",stripes),
    batch(new T.CylinderGeometry(.86,1,1,7),"Pegged awning struts",rods)];
  for(const {mesh,parts} of groups.slice(1)){
    const map=finish(parts===rods?"oak":"loom").map;
    mesh.material=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:parts===stripes});
    mesh.receiveShadow=true;mesh.castShadow=desktop;
  }
  let lastX=Infinity,lastZ=Infinity,quality=-1;
  return (p,tier)=>{
    if(tier===quality && (lastX-p.x)**2+(lastZ-p.z)**2<65**2) return;
    lastX=p.x; lastZ=p.z; quality=tier;
    for(const {mesh,parts} of groups) {
      const range=(desktop?1050:tier>1?350:tier?510:720)*(parts===pots?.72:parts===rods?.51:1);
      mesh.count=0;
      for(const part of parts) {
        if((part.x-p.x)**2+(part.z-p.z)**2>range*range) continue;
        mesh.setMatrixAt(mesh.count,part.matrix);
        mesh.setColorAt(mesh.count++,part.color);
      }
      mesh.visible=mesh.count>0;
      if(mesh.visible) {
        mesh.instanceMatrix.clearUpdateRanges();
        mesh.instanceColor.clearUpdateRanges();
        mesh.instanceMatrix.needsUpdate=true;
        mesh.instanceColor.needsUpdate=true;
      }
    }
  };
}

// Bake footprints to a small single channel field. Contact darkening follows
// rotated lots and stone stairs, also on phones without a shadow map.
function footprint(buildings){
  const width=512,height=1024,bytes=new Uint8Array(width*height).fill(255);
  for(const {x,z,w,d,c,s} of buildings){
    const ex=Math.abs(w*c)+Math.abs(d*s)+24,ez=Math.abs(w*s)+Math.abs(d*c)+24;
    for(let j=Math.max(0,Math.floor((z-ez)/6)+512);j<=Math.min(1023,(z+ez)/6+512);j++)
      for(let i=Math.max(0,Math.floor((x-ex)/6)+256);i<=Math.min(511,(x+ex)/6+256);i++){
        const u=(i-255.5)*6-x,v=(j-511.5)*6-z;
        const a=Math.max(0,Math.abs(u*c-v*s)-w),b=Math.max(0,Math.abs(u*s+v*c)-d);
        const k=j*width+i;
        bytes[k]=Math.min(bytes[k],255-130*Math.exp(-(a*a+b*b)/110));
      }
  }
  // Green stores an eight-direction sky visibility integral. The first
  // occupied distance in each sector approximates the local horizon.
  // Bake once for the city, alongside the higher-frequency footprint.
  const rg=new Uint8Array(bytes.length*2);
  const sectors=[1,-1,width,-width,width-1,width+1,1-width,-1-width];
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const k=j*width+i;rg[k*2]=bytes[k];
    let blocked=0;
    if(i>=20&&i<width-20&&j>=20&&j<height-20&&bytes[k]>125){
      for(const offset of sectors){
        if(bytes[k+offset*3]<=125)blocked+=1;
        else if(bytes[k+offset*7]<=125)blocked+=.83;
        else if(bytes[k+offset*12]<=125)blocked+=.60;
        else if(bytes[k+offset*19]<=125)blocked+=.34;
      }
    }
    rg[2*k+1]=255-17*blocked;
  }
  const tex=new T.DataTexture(rg,width,height,T.RGFormat);

  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
}

// Terrain, paving and alley shade share the original triangle mesh. This
// also keeps the surface aligned on the descending market street.
function streetPaving(ground,quarter,position,color,colliders,mobile){
  const mask=new Float32Array(position.count),wear=new Float32Array(position.count);
  const buildings=[];
  for(const a of colliders)if(a.shape==="rect"&&a.yMin===-Infinity&&
     ["government","palace","wall","building","civic-step"].includes(a.type)){
    buildings.push({x:a.x,z:a.z,w:a.w/2,d:a.d/2,c:Math.cos(a.rotation),s:Math.sin(a.rotation)});
  }
  const ring=quarter.perimeter;
  for(let j=0;j<mask.length;j++){
    const x=position.getX(j),z=position.getZ(j);
    if(Math.abs(x)>1500||Math.abs(z)>3100)continue;
    let inside=false;
    for(let k=0,l=ring.length-1;k<ring.length;l=k++){
      const a=ring[k],b=ring[l];
      if((a.z>z)!==(b.z>z) && x<a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z))inside=!inside;
    }
    if(!inside)continue;
    let near=1e6;
    for(const a of buildings){
      const dx=x-a.x,dz=z-a.z;
      if(Math.abs(dx)>a.w+a.d+80||Math.abs(dz)>a.w+a.d+80)continue;
      const u=Math.max(0,Math.abs(dx*a.c-dz*a.s)-a.w);
      const v=Math.max(0,Math.abs(dx*a.s+dz*a.c)-a.d);
      near=Math.min(near,u*u+v*v);
    }
    mask[j]=1;
    const lane=wear[j]=streetWear(x,z);
    const fleck=Math.sin(x*.083+Math.cos(z*.036)*1.9)*Math.cos(z*.092+x*.04);
    const shade=(1-.46*Math.exp(-near/970))*(.88+lane*.14+fleck*.08);
    color.setXYZ(j,shade,shade,shade);
    // Sub-centimetre wear in the original indexed surface. Keep the edges
    // of the marble platform, threshold contacts and the ramparts fixed.
    if(near>1600 && !(z< -1460&&Math.abs(x-70)<740))
      position.setY(j,position.getY(j)+fleck*.31);
  }
  position.needsUpdate=true;color.needsUpdate=true;
  ground.geometry.setAttribute("cityStone",new T.BufferAttribute(mask,1));
  ground.geometry.setAttribute("cityWear",new T.BufferAttribute(wear,1));
  return {paving:cutStone(mobile?512:1024,true),contact:footprint(buildings)};
}

function dressBuildings(world,quarter,desktop) {
  const rooftops=roofGoods(quarter,!desktop);
  const wall=limestone(), high=wall.clone();
  high.repeat.y=3;
  high.needsUpdate=true;
  // Assign the map after the static city has been batched. Applying a map
  // earlier would exclude every individual block from the merge pass.
  if(world.wallStone) {
    world.wallStone.map=high;
    world.wallStone.normalMap=relief(high);
    world.wallStone.normalScale.setScalar(desktop ? .95 : .67);
    world.wallStone.needsUpdate=true;
  }
  const masonry=new T.MeshStandardMaterial({vertexColors:true});
  stoneFinish(masonry,!desktop);
  world.jerusalem.traverse(mesh=>{
    if(mesh.material?.userData?.quarried){
      mesh.material=masonry;mesh.renderOrder=-2;mesh.castShadow=mesh.receiveShadow=true;
    }
  });
  fittings(world.jerusalem.getObjectByName("Royal portico"),false);
  fittings(world.jerusalem.getObjectByName("Council hall trim"),false);
  fittings(quarter.proceduralGroup.getObjectByName("Doors and courtyard furniture"),true);
  for(const mat of quarter.stoneMaterials)stoneFinish(mat,!desktop);
  if(world.gateMasonry){
    stoneFinish(world.gateMasonry.children[0].material,!desktop,true);
  }
  const details=[], panes=[], dummy=new T.Object3D();
  quarter.houses.forEach((house,j)=>{
    const {doorX,doorZ,doorDirection:angle,ground,height}=house;
    let c=Math.cos(angle),s=Math.sin(angle),cx=doorX,cz=doorZ,rot=angle;
    const box=(group,offset,y,depth,w,h,d,tint)=>{
      dummy.position.set(cx+offset*c+depth*s,ground+y,cz-offset*s+depth*c);
      dummy.rotation.set(0,rot,0);
      dummy.scale.set(w,h,d);
      dummy.updateMatrix();
      group.push([dummy.matrix.clone(),tint]);
    };
    function windowAt(offset,y){
      box(details,offset,y,0,22,28,3,0x574638);
      box(panes,offset,y,1.8,17,23,1,j%4?0xffdc99:0x82583e);
      box(details,offset,y-15,4,28,4,12,0xe4cb9d);
      box(details,offset,y+15,3,29,4,9,0xd5b788);
      for(const side of [-1,1])box(details,offset+side*10,y,3,3,28,8,0x67452c);
      box(details,offset,y,3.6,1.6,24,2,0x52331f);
      // Depth at the return, with a secondary rail and recessed lattice.
      box(details,offset,y+(j%2?3:-2),3.3,18,1.5,2.7,0x503523);
      if(desktop)for(const k of [-1,1])
        box(details,offset+k*5,y,3.25,1,23,1.3,0x8a5e36);
      if(j%3!==2)for(const side of [-1,1]){
        box(details,offset+side*17,y,3,9,25,3,0x825639);
        for(const k of [-1,1])box(details,offset+side*17,y+k*8,5,10,2,2,0x54301b);
      }
    }
    if(house.frontage>=132){
      const x=house.frontage*.34,y=Math.max(24,house.sill-ground+55);
      windowAt(x,y);
      if(j%3===0)windowAt(-x,y);
    }
    if(height>175)for(const sign of [-1,1])windowAt(sign*house.frontage*.22,157);
    if(house.district==="court" || height>175)
      box(details,0,height-11,0,house.frontage*.84,4,4,0xe0c591);
    // Bronze studs on the crossbars and deep reveals on side elevations.
    const market=house.district==='market'||house.district==='craft';
    for(const side of [-1,1])for(const n of [-1,1]){
      box(details,n*(market?18:15),house.sill-ground+(market?40:38)+side*24,3.9,2,2,1.6,0xb98141);
    }
    for(const side of [1,2,3]){
      rot=angle+side*Math.PI/2;c=Math.cos(rot);s=Math.sin(rot);
      const radius=((side+house.side)%2?house.width:house.depth)/2;
      const width=((side+house.side)%2?house.depth:house.width);
      cx=house.x+s*radius;cz=house.z+c*radius;
      const y=Math.min(height-25,64+8*((j+side)%3));
      if(side===2||width>151)windowAt((j%3-1)*width*.14,y);
      else{
        for(let k=-1;k<=1;k++){
          box(details,k*12,height-24,.6,6,10,2.3,0x392b24);
        }
        box(details,0,height-18,1.6,38,3,6,0xdcb885);
      }
      for(const sign of [-1,1])box(details,sign*width*.37,height-5,1.8,6,6,9,0x76482f);
    }
  });
  function fixtures(parts,material) {
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,parts.length);
    parts.forEach(([matrix,color],index)=>{
      mesh.setMatrixAt(index,matrix);
      mesh.setColorAt(index,new T.Color(color));
    });
    mesh.computeBoundingSphere();
    let cx=Infinity,cz=Infinity,limit=0;
    mesh.userData.local=(p,range)=>{
      if(range===limit && (p.x-cx)**2+(p.z-cz)**2<65**2)return;
      cx=p.x;cz=p.z;limit=range;
      let n=0;
      for(const [matrix,color] of parts){
        const e=matrix.elements;
        if((cx-e[12])**2+(cz-e[14])**2>range*range)continue;
        mesh.setMatrixAt(n,matrix);mesh.setColorAt(n++,tint.setHex(color));
      }
      mesh.count=n;
      if(!n)return;
      mesh.computeBoundingSphere();
      for(const [a,k] of [[mesh.instanceMatrix,16],[mesh.instanceColor,3]]){
        a.clearUpdateRanges();a.addUpdateRange(0,k*n);a.needsUpdate=true;
      }
    };
    const tint=new T.Color();
    quarter.proceduralGroup.add(mesh);
    return mesh;
  }
  const trims=fixtures(details,new T.MeshLambertMaterial());
  trims.name="Window returns and cedar shutters";
  fittings(trims,false);
  const windows=fixtures(panes,new T.MeshBasicMaterial());
  windows.name="Evening windows";
  const lamps={value:new T.Vector3()};
  windows.material.customProgramCacheKey=()=>"oil-lamps";
  windows.material.onBeforeCompile=shader=>{
    shader.uniforms.lamps=lamps;
    const header="uniform vec3 lamps; varying vec3 pane;\n";
    shader.vertexShader=header+shader.vertexShader.replace("#include <project_vertex>",`
      pane=vec3(position.xy,fract(sin(dot(instanceMatrix[3].xz,vec2(.283,.721)))*513.7));
      #include <project_vertex>`);
    shader.fragmentShader=header+shader.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      float seed=pane.z, time=lamps.x;
      float light=smoothstep(.12+.57*seed,.34+.57*seed,lamps.y);
      // Stagger bedtime. Retain a handful of late lamps until dawn.
      light*=1.-smoothstep(.79+seed*.30,.836+seed*.30,lamps.z);
      float flicker=.91+.042*sin(time*4.+seed*47.)+.025*sin(time*7.66+seed*73.);
      float pass=fract(time*.032+seed*14.);
      float x=pane.x-(pass-.5)*8.;
      float head=1.-smoothstep(.11,.18,length(vec2(x,pane.y-.08)));
      float body=1.-smoothstep(.19,.27,length(vec2(x,max(0.,pane.y+.22))));
      float shade=1.-.82*max(head,body)*step(.36,seed);
      float edge=1.-.7*dot(pane.xy,pane.xy);
      diffuseColor.rgb=mix(vec3(.038,.029,.025),diffuseColor.rgb*vec3(1.,.72,.39)*edge*flicker*shade,light);
    `);
  };
  const houses=[];
  for(const part of quarter.proceduralGroup.children) {
    if (quarter.stoneMaterials.includes(part.material)) {
      if(part.userData.lod)houses.push(part);
      part.castShadow=true;
      part.receiveShadow=true;
    }
  }
  return (night,p,tier,sec)=>{
    for(const mesh of houses){
      const {fine,coarse,center}=mesh.userData.lod;
      const threshold=(desktop?1740:tier?1090:1310)+(mesh.geometry===fine?80:0);
      mesh.geometry=(p.x-center.x)**2+(p.z-center.z)**2<threshold**2?fine:coarse;
    }


    for(const part of [trims,windows]){
      part.userData.local(p,desktop?1490:tier>0?740:1020);
      part.visible=part.count>0;
    }
    rooftops(p,tier);
    const phase=world.dayFraction??.8;
    lamps.value.set(sec,night,phase<.35?phase+1:phase);
  };
}
function dressWilderness(ground,mobile,quarter,colliders) {
  const {normal,color,position}=ground.geometry.attributes;
  const drain=new Float32Array(normal.count*2);
  const tint=new T.Color(),rock=new T.Color(0x998572);
  for(let j=0;j<normal.count;j++) {
    const slope=T.MathUtils.smoothstep(1-normal.getY(j),0.035,0.38);
    const x=position.getX(j),z=position.getZ(j);
    drain[j*2]=x-drainX(z);
    drain[j*2+1]=drainFlow(z);
    const band=stoneNoise(.0045*x,.0041*z,201);
    tint.fromBufferAttribute(color,j).lerp(rock,0.58*slope).multiplyScalar(1+0.073*band);
    color.setXYZ(j,tint.r,tint.g,tint.b);
  }
  color.needsUpdate=true;
  ground.geometry.setAttribute("drain",new T.BufferAttribute(drain,2));
  ground.material.map.anisotropy=2;
  ground.material.normalMap.anisotropy=1;
  // Reuse the rock normal map at a finer scale. No extra terrain pass or
  // extra sampler on mobile.
  ground.material.normalMap.repeat.set(mobile?32:45,mobile?32:45);
  ground.material.normalScale.setScalar(mobile?0.54:0.69);
  // A low-altitude layer for the middle distance. The regular exponential
  // fog still takes care of the horizon and all performance-related culling.
  const sky={value:new T.Vector3()};
  const {paving,contact}=streetPaving(ground,quarter,position,color,colliders,mobile);
  ground.material.customProgramCacheKey=()=>"dry-haze-flags-"+mobile;
  ground.material.onBeforeCompile=shader=>{
    shader.uniforms.drySky=sky;
    shader.uniforms.air={value:ground.userData.air??new T.Vector4(1,0,0,0)};
    shader.uniforms.paving={value:paving};shader.uniforms.paveDepth={value:reliefOf(paving)};
    shader.uniforms.footprint={value:contact};
    shader.uniforms.mineral={value:grainMap()};shader.uniforms.flowSlope={value:currents(mobile)};
    shader.vertexShader="attribute vec2 drain; varying vec4 bedInfo; attribute float cityStone,cityWear; varying vec2 plan; varying vec4 street; varying float airDepth;\n"+shader.vertexShader.replace("#include <project_vertex>",`
      #include <project_vertex>
      vec2 path=position.xz;plan=path;
      bedInfo=vec4(drain,position.y,1.-normal.y);
      path+=vec2(3.5*sin(path.y*.019)+2.*sin(path.x*.024),2.1*cos(path.x*.017)+2.8*sin(path.y*.013));
      street=vec4(path/vec2(311.,237.),cityStone,cityWear);
      airDepth=smoothstep(640.,3950.,length(mvPosition.xyz))*(1.-.38*smoothstep(0.,590.,position.y));
    `);
    shader.fragmentShader=rimShade+"varying vec4 bedInfo; uniform sampler2D paveDepth,paving,footprint,mineral,flowSlope;varying vec2 plan; varying vec4 street; uniform vec3 drySky; varying float airDepth;\n"+
      shader.fragmentShader.replace("#include <lights_fragment_begin>",localLights).replace("#include <map_fragment>",`
        vec4 flags=vec4(.5,.5,1.,1.);
        float paved=smoothstep(.14,.94,street.z);
        vec3 earth=diffuseColor.rgb;
        float stream=0.,mud=0.,strata=0.;
        vec2 ripple=vec2(0.);
        ${mobile?`// Take derivatives before the paving and stream branches.
          vec2 gravelUV=(plan+bedInfo.z*vec2(.16,.38))*.0038184;
          vec2 gravelX=dFdx(gravelUV),gravelY=dFdy(gravelUV);
          vec2 pavingX=dFdx(street.xy),pavingY=dFdy(street.xy);
          vec2 slopeX=dFdx(vNormalMapUv),slopeY=dFdy(vNormalMapUv);
          `:""}
        vec2 fieldX=dFdx(plan),fieldY=dFdy(plan);
        // With full mineral coverage, mineralMix replaces the legacy
        // gravel albedo completely. Keep the strata normal multiplier.
        #ifdef SHEPHERD_GROUND
        strata=smoothstep(.036,.33,bedInfo.w);
        // Keep the neighbouring pixels of every blend for mip derivatives.
        vec3 rim=fwidth(vec3(street.z,bedInfo.xy))*2.;
        if(paved<1. && (street.z+rim.x>=.14 || (abs(bedInfo.x)<49.+rim.y && bedInfo.y+rim.z>.01))){
        #else
        if(paved<1.){
        #endif
          ${mobile?`
          vec3 gravel=textureGrad(map,gravelUV,gravelX,gravelY).rgb;
          vec3 fines=gravel;
          strata=smoothstep(.036,.33,bedInfo.w);
          diffuseColor.rgb*=(.045+1.07*gravel.r)*vec3(1.03,.99,.89);
          `:`          vec2 uv=(plan+bedInfo.z*vec2(.16,.38))*.00258;
          vec3 gravel=texture2D(map,uv).rgb;
          vec3 fines=texture2D(map,mat2(.0063,.0081,-.0081,.0063)*plan+gravel.r*.024).rgb;
          float vein=clamp(2.7*(gravel.r-fines.r),-1.,1.);
          strata=smoothstep(.036,.33,bedInfo.w);
          float patina=clamp(.54+.9*(gravel.r-fines.r)+.2*strata*vein,.12,.88);
          float tone=mix(fines.r,gravel.r,patina);
          vec3 dry=mix(vec3(.85,.65,.42),vec3(1.15,1.01,.86),smoothstep(.1,.55,tone));
          dry*=.034+.84*tone+.26*fines.r;
          dry*=1.+strata*(.19*vein-.27*smoothstep(.8,1.,vein));
          diffuseColor.rgb*=dry*vec3(1.02,1.1,1.21);
          `}
          if(abs(bedInfo.x)<49. && bedInfo.y>.01){
            float edge=abs(bedInfo.x+3.*sin(plan.y*.094)+6.*(gravel.r-.36));
            float width=bedInfo.y*(11.+2.*sin(plan.y*.121)+5.*fines.r);
            mud=1.-smoothstep(width,width+23.,edge);
            stream=1.-smoothstep(width-1.3,width+1.6,edge);
            vec2 flowUV=plan*vec2(.029,.018)-vec2(.016,.18)*air.w;
            ripple=textureGrad(flowSlope,flowUV,fieldX*vec2(.029,.018),fieldY*vec2(.029,.018)).rg-.5;
            ripple+=.12*vec2(sin(plan.y*.39+gravel.r*8.-air.w*3.),cos(plan.x*.43+air.w*2.));
            float depthMix=smoothstep(.0,10.,width-edge+3.*fines.r);
            diffuseColor.rgb*=mix(vec3(1.),vec3(.46,.63,.49),mud);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.084,.172,.143)*(.58+fines.r+.32*ripple.y),stream*(.42+.47*depthMix));
          }
        }
        float laneSky=1.,wallReturn=0.;
        if(paved>0.){
          flags=${mobile?"textureGrad(paving,street.xy,pavingX,pavingY)":"texture2D(paving,street.xy)"};
          vec3 stone=flags.b*mix(vec3(.384,.271,.166),vec3(.514,.403,.277),street.w);
          vec2 streetAO=${mobile?"textureLod(footprint,plan/vec2(3072.,6144.)+.5,0.)":"texture2D(footprint,plan/vec2(3072.,6144.)+.5)"}.rg;
          vec2 surface=${mobile?"textureGrad(paveDepth,street.xy,pavingX,pavingY)":"texture2D(paveDepth,street.xy)"}.rg;
          stone*=1.+(surface.r-.6)*.34*(1.-smoothstep(160.,595.,length(vViewPosition)));
          laneSky=streetAO.g*surface.g;
          // Direction-integrated sky map. Reflect a small fraction of the
          // ambient light intercepted by limestone back onto exposed paving.
          wallReturn=(1.-streetAO.g)*streetAO.r*surface.g;
          float patina=${mobile?"textureGrad(mineral,plan*.019,fieldX*.019,fieldY*.019)":"texture2D(mineral,plan*.019)"}.r;
          float inset=smoothstep(.12,.54,flags.b);
          stone*=mix(vec3(.72,.68,.63),vec3(1.04),inset);
          stone*=mix(vec3(1.08,1.,.93),vec3(.94,1.,1.11),smoothstep(.64,.93,flags.a));
          stone*=mix(vec3(.84,.75,.66),vec3(1.16,1.17,1.17),patina)*mix(.46,1.,streetAO.r);
          diffuseColor.rgb=mix(diffuseColor.rgb,earth*stone,paved);
        }
      `).replace("#include <roughnessmap_fragment>",`
        float roughnessFactor=mix(.93-.18*mud-.50*stream,flags.a-.035*street.w,paved);
      `).replace("#include <normal_fragment_maps>",`
        vec3 flatBed=normal;
        if(paved<1.){
          vec2 gradients=${mobile?"textureGrad(normalMap,vNormalMapUv,slopeX,slopeY)":"texture2D(normalMap,vNormalMapUv)"}.rg*2.-1.;
          vec2 tilt=mix(gradients*(.88+.34*strata),ripple*.4,stream);
          normal=normalize(flatBed+mat3(viewMatrix)*vec3(tilt.x,0.,-tilt.y));
        }
        vec2 slopes=(flags.rg*2.-1.)*(1.1-.15*street.w);
        vec3 bed=normalize(flatBed+mat3(viewMatrix)*vec3(slopes.x,0.,slopes.y)*1.31);
        normal=normalize(mix(normal,bed,paved));
      `).replace("#include <shadowmap_pars_fragment>",softSun)
      .replace("#include <aomap_fragment>",`
        #include <aomap_fragment>
        reflectedLight.indirectDiffuse*=vec3(mix(1.,laneSky,paved))+vec3(.173,.123,.072)*wallReturn*paved;
        reflectedLight.indirectSpecular*=mix(1.,laneSky,paved);`)
      .replace("#include <opaque_fragment>",`
        outgoingLight=mix(outgoingLight,drySky,.32*airDepth);
        if(stream>0.){
          float glancing=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
          outgoingLight+=drySky*stream*(.066+.22*glancing+.13*ripple.x);
        }
        float edgeFade=smoothstep(3450.,3800.,max(abs(plan.x),abs(plan.y)));
        edgeFade*=mix(1.,smoothstep(1210.,3600.,length(vViewPosition)),smoothstep(2910.,3450.,plan.x));
        if(edgeFade>0.)outgoingLight=mix(outgoingLight,
          edgeRock(earth*vColor.rgb,${mobile?"textureGrad(map,plan*.0035,fieldX*.0035,fieldY*.0035)":"texture2D(map,plan*.0035)"}.r,length(vViewPosition)),edgeFade);
        #include <opaque_fragment>`).replace("#include <fog_fragment>",`
        vec3 beforeFog=gl_FragColor.rgb;
        #include <fog_fragment>
        // Keep the original city's hills legible through distant desert haze.
        float belt=smoothstep(3050.,5800.,length(vViewPosition));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,beforeFog,max(edgeFade,.46*belt));`);
  };
  ground.userData.haze=sky.value;
  ground.material.flatShading=false;
  ground.material.needsUpdate=true;
}
function waterSurfaces(world){
  // Two drifting wave scales, a shallow bottom, Fresnel sky and a moving
  // glint. One shared periodic slope texture, no camera reflection pass.
  const slopes=texture(128,(u,v)=>{
    let x=0,z=0;
    for(const [a,b,w] of [[2,1,.32],[-3,4,.25],[5,7,.19],[7,-11,.15],[-13,19,.09]]){
      const phase=2*Math.PI*(a*u+b*v)+1.3*Math.sin(2*Math.PI*(v-u));
      x+=Math.cos(phase)*w;z+=Math.sin(phase+u*Math.PI*2)*w;
    }
    return [.5+.5*x,.5+.5*z,.5+.5*Math.cos(x*7+z*4)];
  },true);
  const pools=[];
  function pool(surface,kind){
    const env={value:new T.Vector4(0,1,0,kind)},contact={value:new T.Vector3()};
    const mat=new T.MeshBasicMaterial({transparent:true,side:T.FrontSide,depthWrite:false});
    surface.material.dispose();surface.material=mat;
    mat.customProgramCacheKey=()=>"living-water";
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{springCenter:{value:new T.Vector2(world.gihon.position.x,world.gihon.position.z)},waterState:env,waveSlopes:{value:slopes},visitor:contact});
      const vary="varying vec3 poolWorld; varying vec2 poolUv;\n";
      shader.vertexShader=vary+shader.vertexShader.replace("#include <project_vertex>",`
        poolWorld=(modelMatrix*vec4(transformed,1.)).xyz;
        poolUv=uv*2.-1.;
        #include <project_vertex>`);
      shader.fragmentShader=vary+"uniform vec2 springCenter;uniform sampler2D waveSlopes;uniform vec4 waterState;uniform vec3 visitor;\n"+
        shader.fragmentShader.replace("#include <opaque_fragment>",`
          float clock=waterState.x, day=waterState.y, kind=waterState.w;
          vec2 uvFlow=poolWorld.xz*(kind>1.5?.037:.0085);
          vec3 flowA=texture2D(waveSlopes,uvFlow+clock*vec2(.018,-.031)).xyz;
          vec3 flowB=texture2D(waveSlopes,uvFlow.yx*1.92+clock*vec2(-.037,.015)).yxz;
          vec2 slope=(flowA.xy-.5)*.43+(flowB.xy-.5)*.25;
          vec2 delta=poolWorld.xz-visitor.xy;
          float radius=length(delta);
          float ripple=sin(radius*.49-clock*5.)*exp(-radius*.043)*visitor.z;
          slope+=delta/max(1.,radius)*ripple*.18;
          vec3 N=normalize(vec3(slope.x,1.,slope.y));
          vec3 V=normalize(cameraPosition-poolWorld);
          vec3 R=reflect(-V,N);
          float edge=kind>.5 && kind<1.5?max(abs(poolUv.x),abs(poolUv.y)):length(poolUv);
          float foam=smoothstep(.58,1.08,edge+.14*flowA.x);
          vec3 bottom=mix(vec3(.015,.154,.161),vec3(.23,.44,.337),foam);
          if(kind>1.5)bottom=mix(vec3(.018,.16,.21),vec3(.24,.29,.23),foam);
          bottom+=.075*pow(max(0.,1.-abs(flowA.z-flowB.z)),8.);
          float fresnel=.18+.7*pow(1.-max(dot(N,V),0.),4.);
          vec3 sky=mix(vec3(.27,.42,.53),vec3(.68,.84,.97),max(0.,R.y));
          float elevation=sin(waterState.z);
          vec3 sun=normalize(vec3(cos(waterState.z),.075+.93*elevation,.13+.48*elevation));
          float glint=pow(max(0.,dot(R,sun)),92.);
          outgoingLight=mix(bottom,sky,fresnel)+glint*vec3(1.6,1.24,.84)+.09*ripple;
          outgoingLight*=mix(vec3(.095,.16,.24),vec3(1.),day);
          diffuseColor.a=kind>1.5?.97:.93-.17*foam;
          if(kind<.5){
            // Parallax-corrected approximation of the local cliff reflection.
            // No mirrored draw of the city. Portal occlusion follows the bank.
            vec2 q=poolWorld.xz-springCenter;
            float mouth=(1.-smoothstep(12.,40.,abs(q.y)))*(1.-smoothstep(-122.,-40.,q.x));
            float shade=1.-.93*mouth;
            vec2 rc=q+R.xz*(53./(.42+R.y));
            float cliff=(1.-smoothstep(-95.,-55.,rc.x))+smoothstep(62.,96.,max(rc.x,rc.y));
            vec3 bed=mix(vec3(.017,.099,.11),vec3(.21,.265,.18),smoothstep(26.,70.,length(q)+6.*flowA.z));
            vec3 wall=mix(vec3(.047,.036,.022),vec3(.29,.239,.17),flowB.z);
            vec3 env=mix(sky,wall,clamp(cliff,0.,1.));
            float caustic=pow(max(0.,1.-abs(flowA.z-flowB.z)),13.);
            outgoingLight=mix(bed+.036*caustic,env,fresnel)+glint*vec3(1.4,1.2,.8)+.055*ripple;
            outgoingLight*=shade*mix(vec3(.053,.102,.18),vec3(.89,.95,.97),day);
            outgoingLight+=vec3(1.,.51,.18)*pow(max(0.,dot(R,normalize(cameraPosition+vec3(0.,-13.,0.)-poolWorld))),23.)*(1.-day)*.68;
            diffuseColor.a=.76+.19*fresnel;
          }
          #include <opaque_fragment>`);
    };
    const center=surface.getWorldPosition(new T.Vector3());
    pools.push({surface,kind,center,env,contact});
  }
  pool(world.gihon.children.find(c=>c.geometry?.type==="CircleGeometry"),0);
  pool(world.siloam.children.find(c=>c.geometry?.type==="PlaneGeometry"),1);
  if(world.basinWater)pool(world.basinWater,2);
  return (sec,p,tier,night)=>{
    for(const {surface,kind,center,env,contact} of pools){
      if(kind===2){
        surface.visible=!!world.purchasedFirstTemple;
        if(!surface.visible)continue;
      }
      env.value.set(sec,1-night*(kind===2?.53:1),T.MathUtils.clamp(((world.dayFraction??.4)-.03)/.76,0,1)*Math.PI,kind);
      const v=contact.value;v.z=0;
      if(kind===2 || p.distanceToSquared(center)>1100**2 || tier>1)continue;
      if(kind===0)v.set(center.x-43,center.z,.68);
      const near=q=>Math.abs(q.y-center.y)<75 && (kind===0?
        Math.hypot(q.x-center.x,q.z-center.z)<58:
        Math.abs(q.x-center.x)<152 && Math.abs(q.z-center.z)<112);
      const d=near(p)?p:world.sheep.find(a=>near(a.position))?.position;
      if(d)v.set(d.x,d.z,1);
    }
  };
}

// A tapered, camera-facing sheet uses a single draw even beyond the mobile
// scenery range. The depth test still lets nearer buildings hide the base.
function altarPlume(scene,origin,mobile) {
  if(!origin) return ()=>{};
  const field=texture(128,(_x,_y,random)=>[random(),random(),random()],true);
  field.minFilter=T.LinearFilter;
  const height=3900;
  const uniforms={grain:{value:field},clock:{value:0},darkness:{value:0},detail:{value:0}};
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        vec3 p=position;
        p.x*=0.115+0.885*sqrt(uv.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_Position.z=min(gl_Position.z,gl_Position.w);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D grain;
      uniform float clock,darkness,detail;
      void main(){
        float h=st.y;
        float rise=h*28.-clock*.39;
        vec2 coord=vec2(st.x*4.+clock*.08,rise);
        vec3 n=texture2D(grain,coord/128.).rgb;
        if(detail>.5) n=mix(n,texture2D(grain,(coord*2.62+vec2(0.,clock*.27))/128.).rgb,.34);
        if(detail>1.5) n=mix(n,texture2D(grain,(coord*6.5-clock*.4)/128.).rgb,.18);
        float center=.50+.016*sin(rise*.61)+.009*sin(21.*h-clock*.24)+.038*(n.r-.5);
        float radius=.16+.21*n.g+.026*sin(rise*2.4);
        float opacity=1.-smoothstep(.01,radius,abs(st.x-center));
        opacity*=(1.+.2*darkness)*smoothstep(0.,.005,h)*(1.-smoothstep(.63,1.,h))*(.28+.53*n.b);
        vec3 tint=mix(vec3(.57,.54,.48),vec3(.98,.94,.85),n.r);
        tint=mix(tint,vec3(.26,.31,.40)*(.72+.53*n.r),darkness);
        gl_FragColor=vec4(tint,opacity);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(710,height,8,72).translate(0,height/2,0),material);
  mesh.name="Altar smoke";
  mesh.position.copy(origin).y+=19;
  mesh.frustumCulled=false;
  mesh.visible=false;
  scene.add(mesh);
  const frustum=new T.Frustum(),vp=new T.Matrix4();
  const bounds=new T.Box3();
  let next=0;
  return (sec,camera,night,tier)=>{
    camera.updateWorldMatrix(true,false);
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    // In the bundled Three release plane 4 is the far plane only.
    frustum.planes[4].constant=Infinity;
    const {x,y,z}=mesh.position;
    const dx=camera.position.x-x,dz=camera.position.z-z;
    const distance=Math.hypot(dx,dz);
    // Test narrow lower and wider upper sections, even when the altar itself
    // lies below the viewport. No texture animation or submission off camera.
    mesh.visible=false;
    for(let j=0;j<4;j++) {
      const low=(j/4)**2,high=((j+1)/4)**2;
      const radius=355*(0.115+0.885*(j+1)/4);
      const halfX=radius*Math.abs(dz)/Math.max(1,distance);
      const halfZ=radius*Math.abs(dx)/Math.max(1,distance);
      bounds.min.set(x-halfX,y+height*low,z-halfZ);
      bounds.max.set(x+halfX,y+height*high,z+halfZ);
      if(frustum.intersectsBox(bounds)) {mesh.visible=true;break;}
    }
    if(!mesh.visible) return;
    mesh.rotation.y=Math.atan2(dx,dz);
    const detail=distance>3200 || tier>1 ? 0 : mobile || distance>1350 || tier ? 1 : 2;
    uniforms.detail.value=detail;
    uniforms.darkness.value=night;
    if(sec>=next) {
      uniforms.clock.value=sec;
      next=sec+(detail===0?1/12:mobile?1/20:0);
    }
  };
}

// Feather the edge of the local sun map. Use the bundled Three shadow
// function so lighting, bias and PCF sampling stay in sync with the renderer.
function softenSun(scene) {
  const chunk=softSun;
  const materials=new Set();
  scene.traverse(node=>{
    if(!node.receiveShadow || !node.material) return;
    for(const m of Array.isArray(node.material)?node.material:[node.material]) materials.add(m);
  });
  for(const m of materials) {
    if(m.isShaderMaterial || m.onBeforeCompile!==T.Material.prototype.onBeforeCompile) continue;
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace("#include <shadowmap_pars_fragment>",chunk);
    };
    m.needsUpdate=true;
  }
}

// Fixed-capacity batches bound draw submissions and avoid spawning objects
// in the animation loop. Alpha textures are generated once during loading.
export function installAtmosphere(scene,world,quarter,mobile,groundAt,floorAt,footOffset,colliders=[]) {
  const facades=dressBuildings(world,quarter,!mobile);
  const goods=stockCounter(scene,world,mobile);
  // The diffuse weave and seams remain present at every quality level.
  // Avoid derivative-based bump sampling on phones and during slow frames.
  const crafts=[];
  scene.traverse(o=>{
    if(!o.material?.bumpMap||o.material.map!==o.material.bumpMap)return;
    const mat=o.material;
    if(mobile){mat.bumpMap=null;mat.needsUpdate=true;}
    else crafts.push([o,mat,new T.MeshLambertMaterial({map:mat.map,vertexColors:mat.vertexColors,side:mat.side})]);
  });
  let cheap=false;
  const street=streetDetails(quarter,!mobile,groundAt);
  dressWilderness(world.terrain,mobile,quarter,colliders);
  const water=waterSurfaces(world);
  const dummy=new T.Object3D(), center=new T.Vector3(), normal=new T.Vector3();
  const up=new T.Vector3(0,0,1);
  const soft=texture(64,(x,y)=>[1,1,1,Math.max(0,1-Math.hypot(x-0.5,y-0.5)*2)**2]);
  // Three irregular lobes and a hot core in one mipmapped sprite. The UV
  // distortion runs in the shared fire batch even between lighting updates.
  const flame=texture(128,(x,y,random)=>{
    const wick=(offset,height,width,bend)=>{
      const h=y/height;
      if(h>=1)return 0;
      const dx=x-.5-offset-bend*h*h+.035*Math.sin(h*9+offset*18);
      const radius=width*Math.pow(1-h,.78)*(.68+.44*Math.sin(h*4));
      return Math.max(0,1-dx*dx/(radius*radius+.00001))*Math.min(1,y*16,(1-h)*4);
    };
    const v=Math.max(wick(.015,.99,.266,.14),wick(-.18,.69,.123,-.105),wick(.18,.54,.15,.185));
    const body=Math.min(1,v*(1.32-.81*y)+.055*(random()-.5));
    return [1,.035+.77*body**2.15,.004+.37*body**5,Math.min(1,v*1.7)];
  });
  function batch(name,limit,map,additive=false) {
    const mesh=new T.InstancedMesh(new T.PlaneGeometry(),
      new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,
        blending:additive?T.AdditiveBlending:T.NormalBlending}),limit);
    mesh.name=name;
    mesh.count=0;
    mesh.frustumCulled=false;
    scene.add(mesh);
    return mesh;
  }
  const dust=batch("Running dust",mobile?4:8,soft);
  dust.setColorAt(0,new T.Color());
  dust.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",
      "diffuseColor.a *= vColor.r; diffuseColor.rgb = vec3(.78,.54,.31);");
  };
  const trail=Array.from({length:dust.instanceMatrix.count},()=>({born:-Infinity}));
  let cursor=0,clock=0;
  world.kickDust=(x,y,z)=>{
    const puff=trail[cursor++%trail.length];
    puff.x=x;puff.y=y;puff.z=z;puff.born=clock;
  };
  function updateDust(sec,camera,night){
    clock=sec;dust.count=0;
    for(const puff of trail){
      const age=(sec-puff.born)/.55;
      if(age<0 || age>=1)continue;
      dummy.quaternion.copy(camera.quaternion);
      put(dust,puff.x+age*14,puff.y+4+11*age,puff.z+age*5,
        22+age*36,11+age*20,0xffffff,(1-age)**2*(.39-.23*night));
    }
    dust.visible=dust.count>0;
    if(dust.visible)dust.instanceMatrix.needsUpdate=dust.instanceColor.needsUpdate=true;
  }
  const shadows=batch("Contact shade",mobile?14:32,soft);
  // The loading screen compiles invisible batches before their first update.
  shadows.setColorAt(0,new T.Color(0xffffff));
  const halos=batch("Torch glow",mobile?10:22,soft,true);
  const flames=batch("Fire",mobile?16:32,flame,true);
  const burn={value:0};
  flames.material.onBeforeCompile=shader=>{
    shader.uniforms.burn=burn;
    shader.vertexShader="varying float firePhase;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>","#include <begin_vertex>\nfirePhase=dot(instanceMatrix[3].xz,vec2(.04,.073));");
    shader.fragmentShader="varying float firePhase; uniform float burn;\n"+shader.fragmentShader.replace(
      "#include <map_fragment>",`
      vec2 uvFire=vMapUv;
      uvFire.x+=.098*uvFire.y*sin(uvFire.y*8.-burn+firePhase);
      diffuseColor*=texture2D(map,uvFire);`);
  };
  if(mobile){
    // A billboard crossing the eye can cover the entire phone. Limit its
    // projected size every frame, including between torch pool updates.
    for(const mesh of [flames,halos]){
      const mat=mesh.material,prepare=mat.onBeforeCompile;
      mat.customProgramCacheKey=()=>"mobile-near-"+mesh.name;
      mat.onBeforeCompile=(shader,renderer)=>{
        prepare.call(mat,shader,renderer);
        shader.vertexShader=shader.vertexShader.replace("#include <project_vertex>",`
          float eyeDepth=-(modelViewMatrix*instanceMatrix[3]).z;
          transformed.xy*=smoothstep(38.,93.,eyeDepth);
          #include <project_vertex>`);
      };
    }
  }
  const plume=altarPlume(scene,world.altarFire,mobile);
  if(!mobile) softenSun(scene);
  const batches=[shadows,halos,flames];
  // Store contact opacity in the red instance channel, independently from tint.
  shadows.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",
      "diffuseColor.a *= vColor.r; diffuseColor.rgb = vec3(.017,.011,.009);");
  };
  shadows.material.polygonOffset=true;
  shadows.material.polygonOffsetFactor=-1;
  shadows.material.polygonOffsetUnits=-1;
  const color=new T.Color();
  function put(batch,x,y,z,w,h,tint,intensity=1) {
    if (batch.count>=batch.instanceMatrix.count) return;
    dummy.position.set(x,y,z);
    dummy.scale.set(w,h,1);
    dummy.updateMatrix();
    batch.setMatrixAt(batch.count,dummy.matrix);
    batch.setColorAt(batch.count++,color.setHex(tint).multiplyScalar(intensity));
  }
  // One additional instanced draw for both feet and short penumbrae away
  // from moving lights. All coordinates are snapped to the walkable surface.
  const tracks=batch("Foot and fire contact",mobile?40:76,soft);
  tracks.material=shadows.material;tracks.setColorAt(0,new T.Color(0xffffff));
  batches.push(tracks);
  const spinAxis=new T.Quaternion(),sole=new T.Vector3();
  let owner=null,feet=[],nextFootLookup=0;
  function mark(x,y,z,width,length,alpha,yaw,flat){
    if(tracks.count>=tracks.instanceMatrix.count || alpha<.012)return;
    if(flat)normal.set(0,1,0);
    else normal.set(groundAt(x-6,z)-groundAt(x+6,z),12,groundAt(x,z-6)-groundAt(x,z+6)).normalize();
    dummy.quaternion.setFromUnitVectors(up,normal).multiply(spinAxis.setFromAxisAngle(up,yaw));
    put(tracks,x,y+(flat ? .10 : .35),z,width,length,0xffffff,alpha);
  }
  function groundShades(hero,sec,tier,heroOnly=false){
    if(!hero)return;
    if(owner!==hero||(!feet[0]&&sec>nextFootLookup)){
      owner=hero;feet=['L_Foot','R_Foot'].map(k=>hero.getObjectByName(k));nextFootLookup=sec+1;
    }
    const p=hero.position;
    if(hero.visible)for(const joint of feet){
      if(!joint)continue;
      joint.getWorldPosition(sole);
      const {x,y,z}=sole,h=floorAt(x,z,p.y),drop=Math.max(0,y-h-2.4);
      if(drop<12&&Math.abs(h-p.y+footOffset)<14)
        mark(x,h,z,14,22,1.31*(1-drop/12),hero.rotation.y,h>groundAt(x,z)+1);
    }
    function project(actor,height,width){
      if(!actor?.visible||actor.position.distanceToSquared(p)>(tier?225:450)**2)return;
      const {x,y,z}=actor.position;
      const terrain=groundAt(x,z),h=actor===hero?floorAt(x,z,y):terrain;
      const raised=h>terrain+1;
      if(Math.abs(y-h-(actor===hero?footOffset:0))>18)return;
      let best=.045,axisX=0,axisZ=0,extent=0;
      function candidate(light){
        if(!light?.intensity)return;
        const u=x-light.position.x,v=z-light.position.z,d=Math.hypot(u,v);
        if(d<5||d>light.distance)return;
        const rise=light.position.y-h;
        if(rise<6)return;
        const power=light.intensity*(1-T.MathUtils.smoothstep(d,75,light.distance*.76))/(340+d*1.9);
        if(power<=best)return;
        best=power;axisX=u/d;axisZ=v/d;extent=Math.min(height*1.62,d*height/Math.max(18,rise-height*.44));
      }
      candidate(world.handLight);
      for(const light of world.torchPool||[])candidate(light);
      if(!extent&&actor!==hero&&world.sunAmount>.05){
        const dir=world.sunVector;
        axisX=-dir.x;axisZ=-dir.z;
        extent=height/Math.max(.39,dir.y);best=.53*world.sunAmount;
      }
      if(extent<2)return;
      const length=extent*Math.hypot(axisX,axisZ);
      const u=x+axisX*extent*.48,v=z+axisZ*extent*.48;
      const level=raised?h:groundAt(u,v);
      if(Math.abs(level-h)>height*.52)return;
      mark(u,level,v,width*1.4,width*1.3+length*1.56,Math.min(.9,best),Math.atan2(axisX,axisZ),raised);
    }
    if(hero.visible)project(hero,57,25);
    if(mobile)reserve(tracks,3);
    if(heroOnly)return;
    for(const a of world.sheep)project(a,31,34);
    for(const a of world.enemies)project(a,41,33);
  }
  let cutoff;
  function contact(actor,radius,limit,p) {
    if(!actor?.visible || shadows.count>=limit) return;
    const dist2=actor.position.distanceToSquared(p);
    if(dist2>=cutoff*cutoff) return;
    const fade=1-T.MathUtils.smoothstep(dist2,(cutoff*.52)**2,cutoff*cutoff);
    const {x,y,z}=actor.position;
    const terrain=groundAt(x,z);
    const floor=actor===world.player ? floorAt(x,z,y) : terrain;
    const gap=actor===world.player ? Math.max(0,y-footOffset-floor) : 0;
    if (gap>95) return;
    if(floor>terrain+1) normal.set(0,1,0);
    else normal.set(groundAt(x-12,z)-groundAt(x+12,z),24,groundAt(x,z-12)-groundAt(x,z+12)).normalize();
    dummy.quaternion.setFromUnitVectors(up,normal);
    const size=radius*(1-gap/117);
    // A high contact decal can slice through toes, especially in the court.
    const bias=actor===world.player?(actor.userData?.barefoot ? .14 : .48):.85;
    put(shadows,x,floor+bias,z,size,size*0.82,0xffffff,fade*(1-gap/100));
  }
  // Fixed slots keep the contact patch, two soles and torch projection
  // moving with David between the less frequent mobile scenery updates.
  function reserve(batch,n){
    while(batch.count<n)put(batch,0,0,0,0,0,0,0);
  }
  function playerContacts(player,sec,tier,heroOnly){
    const groundCount=shadows.count,footCount=tracks.count;
    shadows.count=tracks.count=0;
    contact(player,66,1,player.position);
    if(mobile)reserve(shadows,1);
    groundShades(player,sec,tier,heroOnly);
    if(heroOnly){
      shadows.count=groundCount;tracks.count=footCount;
      for(const mesh of [shadows,tracks]){
        const count=mesh===shadows?1:3;
        for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
          attr.clearUpdateRanges();
          attr.addUpdateRange(0,count*attr.itemSize);
          attr.needsUpdate=true;
        }
      }
    }
  }
  function putHand(sec,tier) {
    // Reserve slots for the hand first, even on the lowest thermal tier.
    const hand=world.staffNightLight;
    if(hand?.visible && hand.userData.glow.intensity>0) {
      hand.userData.glow.getWorldPosition(center);
      const {x,y,z}=center;
      const pulse=1+.1*Math.sin(14*sec)+.06*Math.sin(23*sec);
      put(halos,x,y,z,76,93,0xff7927,pulse*.63);
      const tongues=tier>1?2:mobile?3:5;
      for(let j=0;j<tongues;j++) {
        const phase=sec*(10+j)+j*2.4;
        const h=(j?15:24)*pulse+4*Math.sin(phase);
        put(flames,x+3*Math.sin(j*3.8)+1.4*Math.sin(phase),y-8+h*.5,
          z+2*Math.cos(j*3.8),j?10:16,h,j?0xffb147:0xfff2ca,j ? .68 : 1);
      }
    }
  }
  const nearTorches=[],byDistance=(a,b)=>a.userData.distanceSq-b.userData.distanceSq;
  function clearLens(camera){
    // The street torch is a fixed prop. Hide only its solid holder when
    // the chase camera passes through it. Keep local lighting unchanged.
    if(mobile)for(const torch of nearTorches){
      const data=torch.userData;
      if(data.sconce || !torch.visible)continue;
      const holder=torch.children[0];
      if(!holder?.isMesh)continue;
      data.flame.getWorldPosition(center);
      const q=camera.position,dx=q.x-center.x,dz=q.z-center.z;
      holder.visible=q.y>center.y+38 || q.y<center.y-135 ||
        dx*dx+dz*dz>(holder.visible?42:50)**2;
    }
  }
  let next=0,lastTier=-1,lit=false,anchorX=Infinity,anchorZ=Infinity;
  return function update(sec,camera,night,tier) {
    burn.value=(sec*9.2)%(Math.PI*2);
    const daylight=1-night,dusk=world.dusk??0;
    world.terrain.userData.haze.set(.05+.48*daylight+.24*dusk,.062+.56*daylight+.042*dusk,.12+.59*daylight-.085*dusk);
    updateDust(sec,camera,night);
    plume(sec,camera,night,tier);
    const hand=world.staffNightLight;
    const active=!!(hand?.visible && hand.userData.glow.intensity>0);
    // A respawn or a scene change can outpace the mobile lighting timer.
    const pos=world.player.position;
    if(sec<next && active===lit && tier===lastTier && (pos.x-anchorX)**2+(pos.z-anchorZ)**2<65**2) {
      clearLens(camera);
      if(mobile)playerContacts(world.player,sec,tier,true);
      // Keep the small hand layer locked to the moving staff between
      // lower-frequency updates of city torches and ground effects.
      if(active) {
        dummy.quaternion.copy(camera.quaternion);
        const fireCount=flames.count,glowCount=halos.count;
        flames.count=halos.count=0;
        putHand(sec,tier);
        flames.count=fireCount;
        halos.count=glowCount;
        flames.instanceMatrix.needsUpdate=halos.instanceMatrix.needsUpdate=true;
        halos.instanceColor.needsUpdate=true;
      }
      return;
    }
    lit=active;
    lastTier=tier;
    next=sec+(mobile?(tier?0.09:0.05):0);
    const player=world.player,p=player.position;
    anchorX=p.x;anchorZ=p.z;
    facades(night,p,tier,sec);
    if(cheap!==!!tier){
      cheap=!!tier;
      for(const [obj,full,light] of crafts){
        if(obj.name==="Woven palace standards"||obj.name==="Stitched hide awning")continue;
        obj.material=cheap?light:full;
      }
    }
    goods(p,tier);
    street(p,tier);
    water(sec,p,tier,night);
    for(const mesh of batches) mesh.count=0;
    const limit=tier>1?5:tier?9:shadows.instanceMatrix.count;
    cutoff=tier>1?420:tier?570:mobile?760:1050;
    shadows.material.opacity=0.76-0.16*night;
    playerContacts(player,sec,tier,false);
    for(const actor of world.sheep) contact(actor,78,limit,p);
    for(const actor of world.cityCitizens) contact(actor,72,limit,p);
    for (const priest of world.kohanim || []) contact(priest,78,limit,p);
    for(const actor of world.enemies) contact(actor,94,limit,p);
    dummy.quaternion.copy(camera.quaternion);
    putHand(sec,tier);
    if(world.hearth&&world.goalSite?.visible){
      const power=Math.max(night,.62*T.MathUtils.smoothstep(world.dayFraction??0,.638,.655));
      world.hearth.flame.getWorldPosition(center);
      if(power>.01&&center.distanceToSquared(p)<(mobile?720:1200)**2){
        const count=mobile?3:6;
        for(let j=0;j<count;j++){
          const a=j*2.4,u=sec*9+j*5.1,h=30+5*Math.cos(u)+6*Math.sin(sec*5+j);
          put(flames,center.x+Math.cos(a)*6+1.5*Math.cos(u),center.y-13+h*.5,center.z+Math.sin(a)*6,
           18,h,0xffd698,power*.94);
        }
        put(halos,center.x,center.y,center.z,109,90,0xff6e25,power*(.7+.08*Math.sin(sec*9)));
      }
    }
    const fire=world.altarFire;
    if(fire && fire.distanceToSquared(p)<(tier>1?1100:2300)**2) {
      const tongues=tier?4:mobile?6:10;
      for(let j=0;j<tongues;j++) {
        const phase=sec*8.4+j*4.7;
        const height=38+10*Math.sin(phase)+6*Math.cos(phase*1.7);
        put(flames,fire.x+13*Math.cos(j*2.4)+2*Math.sin(phase),fire.y+height*0.48,
          fire.z+14*Math.sin(j*2.4),30,height,0xffecbe);
      }
      put(halos,fire.x,fire.y+19,fire.z,146,125,0xff7628,0.65);
    }
    const range=tier?500:mobile?850:1250;
    // Reserve the capped batch for close lights first, even at a gate.
    const visibleTorches=nearTorches;
    visibleTorches.length=0;
    for(const torch of world.cityTorches) {
      if(torch.visible && (torch.userData.distanceSq??0)<=range*range) visibleTorches.push(torch);
    }
    clearLens(camera);
    if(visibleTorches.length>1)visibleTorches.sort(byDistance);
    for(const torch of visibleTorches) {
      if(flames.count===flames.instanceMatrix.count)break;
      const data=torch.userData;
      const amount=data.flame.material.opacity;
      if (amount<0.02) continue;
      data.flame.getWorldPosition(center);
      const pulse=0.84+0.18*Math.sin(12*sec+data.phase)+0.08*Math.cos(23*sec);
      const size=data.sconce?.52:data.campTorch?1.23:1;
      put(halos,center.x,center.y,center.z,106*size,116*size,0xff822b,pulse*amount*0.65);
      put(flames,center.x+2*Math.sin(sec*9+data.phase),center.y+size*(19*pulse-15),center.z,33*size,38*size*pulse,0xffb873,amount);
    }
    for(const mesh of batches) {
      mesh.visible=mesh.count>0;
      if(mesh.visible) {
        mesh.instanceMatrix.clearUpdateRanges();
        mesh.instanceColor.clearUpdateRanges();
        mesh.instanceMatrix.needsUpdate=true;
        mesh.instanceColor.needsUpdate=true;
      }
    }
  };
}

// Keep real direct-light specular from the standard material and approximate
// a broad sky reflection without another scene render or environment texture.
export function polishCopper(material){
  material.metalness=.56;
  material.roughness=.32;
  material.customProgramCacheKey=()=>"court-copper";
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",`
      vec3 eye = normalize(vViewPosition);
      vec3 skyRay = inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float rim = pow(1.-clamp(dot(normal,eye),0.,1.),3.);
      float sky = smoothstep(-.22,.55,skyRay.y);
      vec3 reflectedSky = mix(vec3(.38,.17,.06),vec3(.91,.65,.42),sky);
      outgoingLight += reflectedSky * (.09+.23*rim) * min(vec3(1.),irradiance);
      #include <opaque_fragment>`);
  };
}

// The large basin is part of TempleStone, unlike the small TempleGold fittings.
// Split by its local court bounds after model fitting so quantized mobile
// meshes work too. The two ranges share all original vertex buffers.
export function separateBasin(model,level){
  model.updateMatrixWorld(true);
  model.traverse(mesh=>{
    if(mesh.material?.name!=="TempleStone")return;
    const g=mesh.geometry,p=g.attributes.position,idx=g.index;
    if(!idx || g.userData.basinSplit)return;
    const inside=new Uint8Array(p.count),v=new T.Vector3();
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld);
      if(Math.abs(v.x-218)<43 && Math.abs(v.z-108)<44 &&
        v.y>level+4.3 && v.y<level+79)inside[j]=1;
    }
    const order=new idx.array.constructor(idx.count);
    let start=0,end=idx.count;
    for(let j=0;j<idx.count;j+=3){
      const a=idx.array[j],b=idx.array[j+1],c=idx.array[j+2];
      const metal=inside[a] && inside[b] && inside[c];
      const k=metal?(end-=3):start;
      order[k]=a;order[k+1]=b;order[k+2]=c;
      if(!metal)start+=3;
    }
    if(end===idx.count)return;
    const copper=new T.MeshStandardMaterial({color:0xb87333,name:"Bronze basin"});
    polishCopper(copper);
    g.setIndex(new T.BufferAttribute(order,1));
    g.clearGroups();
    g.addGroup(0,start,0);g.addGroup(start,idx.count-start,1);
    mesh.material=[mesh.material,copper];
    g.userData.basinSplit=true;
  });
}
