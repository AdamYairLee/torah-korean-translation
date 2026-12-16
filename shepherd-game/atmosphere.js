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
function dressBuildings(world,quarter,desktop) {
  const wall=limestone(), high=wall.clone();
  high.repeat.y=3;
  high.needsUpdate=true;
  // Assign the map after the static city has been batched. Applying a map
  // earlier would exclude every individual block from the merge pass.
  if(world.wallStone) {
    world.wallStone.map=high;
    world.wallStone.needsUpdate=true;
  }
  for(const material of quarter.stoneMaterials||[]) {
    material.map=wall;
    material.needsUpdate=true;
  }
  const details=[], panes=[], dummy=new T.Object3D();
  quarter.houses.forEach((house,j)=>{
    const {doorX,doorZ,doorDirection:angle,ground,height}=house;
    const c=Math.cos(angle),s=Math.sin(angle);
    const box=(group,offset,y,depth,w,h,d,tint)=>{
      dummy.position.set(doorX+offset*c+depth*s,ground+y,doorZ-offset*s+depth*c);
      dummy.rotation.set(0,angle,0);
      dummy.scale.set(w,h,d);
      dummy.updateMatrix();
      group.push([dummy.matrix.clone(),tint]);
    };
    const fabric=[0x95442e,0x326367,0xaca068,0x855232][j%4];
    const count=1+(j%3===0?1:0);
    for(let k=0;k<count;k++) {
      const offset=k===0?22:-22, y=height*(j%2?0.61:0.7);
      box(details,offset,y,0,16,21,3,0x574638);
      box(panes,offset,y,1.8,11,16,1,j%4?0xffdc99:0x82583e);
      box(details,offset,y-11,1,19,3,5,0xe4cb9d);
    }
    if(j%3!==1) box(details,0,51,3,32,4,11,fabric);
    if(j%3===1 || height>115) box(details,0,height-11,0,house.width*0.7,4,4,0xe0c591);
  });
  function fixtures(parts,material) {
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,parts.length);
    parts.forEach(([matrix,color],index)=>{
      mesh.setMatrixAt(index,matrix);
      mesh.setColorAt(index,new T.Color(color));
    });
    mesh.computeBoundingSphere();
    quarter.proceduralGroup.add(mesh);
    return mesh;
  }
  const trims=fixtures(details,new T.MeshLambertMaterial());
  const windows=fixtures(panes,new T.MeshBasicMaterial());
  for(const part of quarter.proceduralGroup.children) {
    if (quarter.stoneMaterials.includes(part.material)) {
      part.castShadow=desktop;
      part.receiveShadow=desktop;
    }
  }
  return (night,p,tier)=>{
    const distance=Math.hypot(p.x,p.z-1300);
    trims.visible=distance<(tier>0?1550:2250);
    windows.visible=trims.visible;
    windows.material.color.setRGB(0.052+night,0.062+night*0.77,0.088+night*0.48);
  };
}
function dressWilderness(ground,mobile) {
  const {normal,color,position}=ground.geometry.attributes;
  const tint=new T.Color(),rock=new T.Color(0x998572);
  for(let j=0;j<normal.count;j++) {
    const slope=T.MathUtils.smoothstep(1-normal.getY(j),0.035,0.38);
    const x=position.getX(j),z=position.getZ(j);
    const band=Math.sin(x*0.009+Math.sin(z*0.013)*2+z*0.004);
    tint.fromBufferAttribute(color,j).lerp(rock,0.58*slope).multiplyScalar(1+0.073*band);
    color.setXYZ(j,tint.r,tint.g,tint.b);
  }
  color.needsUpdate=true;
  ground.material.map.anisotropy=mobile?2:4;
  ground.material.normalMap.anisotropy=mobile?1:2;
  // Reuse the rock normal map at a finer scale. No extra terrain pass or
  // extra sampler on mobile.
  ground.material.normalMap.repeat.set(mobile?32:45,mobile?32:45);
  ground.material.normalScale.setScalar(mobile?0.54:0.69);
  ground.material.flatShading=false;
  ground.material.needsUpdate=true;
}
function waterSurfaces(world) {
  const pools=[];
  const waves=texture(128,(x,y,random)=>{
    const a=Math.sin(Math.PI*2*(y*13+0.28*Math.sin(x*18.85)+0.14*Math.cos(y*12.57+x*31.42)));
    const f=0.64+0.13*a+0.13*random()+0.16*Math.max(0,8*a-7);
    return [f*f,f,0.24+0.76*f];
  },true);
  for(const group of [world.gihon,world.siloam]) {
    const surface=group.children.find(c=>c.geometry?.type==="CircleGeometry" || c.geometry?.type==="PlaneGeometry");
    const material=new T.MeshPhongMaterial({map:waves,color:0x53b2b4,specular:0x93d8ef,
      shininess:42,transparent:true,opacity:0.86,depthWrite:false,side:T.FrontSide});
    surface.material.dispose();
    surface.material=material;
    const ring=new T.Mesh(new T.RingGeometry(0.93,1,32),
      new T.MeshBasicMaterial({color:0xc1f6ed,transparent:true,depthWrite:false}));
    ring.rotation.x=-Math.PI/2;
    group.add(ring);
    pools.push({group,surface,ring});
  }
  return (sec,p,tier)=>{
    waves.offset.set((sec*0.021)%1,(sec*0.053)%1);
    for(const {group,surface,ring} of pools) {
      ring.visible=false;
      if(tier>1 || p.distanceToSquared(group.position)>1100**2) continue;
      const spring=group===world.gihon;
      const range=spring?190:240;
      const visitor=world.sheep.find(a=>a.position.distanceToSquared(group.position)<range*range);
      const d=(visitor?.position||p);
      if(d.distanceToSquared(group.position)>range*range) continue;
      const f=(sec*0.76)%1;
      ring.visible=true;
      ring.position.set(T.MathUtils.clamp((d.x-group.position.x)*0.35,spring?-15:-85,spring?15:85),
        surface.position.y+0.85,T.MathUtils.clamp((d.z-group.position.z)*0.35,spring?-15:-55,spring?15:55));
      ring.scale.setScalar(5+(spring?28:50)*f);
      ring.material.opacity=0.55*(1-f);
    }
  };
}

// Fixed-capacity batches bound draw submissions and avoid spawning objects
// in the animation loop. Alpha textures are generated once during loading.
export function installAtmosphere(scene,world,quarter,mobile,groundAt,floorAt,footOffset) {
  const facades=dressBuildings(world,quarter,!mobile);
  dressWilderness(world.terrain,mobile);
  const water=waterSurfaces(world);
  const dummy=new T.Object3D(), center=new T.Vector3(), normal=new T.Vector3();
  const up=new T.Vector3(0,0,1);
  const soft=texture(64,(x,y)=>[1,1,1,Math.max(0,1-Math.hypot(x-0.5,y-0.5)*2)**2]);
  const flame=texture(64,(x,y)=>{
    const dx=x-0.5-0.085*y*Math.sin(8*y);
    const v=Math.max(0,1-Math.abs(dx)/(0.34*(1-y)+0.004));
    return [1,0.12+0.83*v,0.025+v**4*0.64,
      Math.min(1,10*y,3*(1-y),2*v)];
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
  const shadows=batch("Contact shade",mobile?14:32,soft);
  const halos=batch("Torch glow",mobile?10:22,soft,true);
  const flames=batch("Fire",mobile?16:32,flame,true);
  const smoke=batch("Altar smoke",mobile?7:13,soft);
  const batches=[shadows,halos,flames,smoke];
  const color=new T.Color();
  function put(batch,x,y,z,w,h,tint,intensity=1) {
    if (batch.count>=batch.instanceMatrix.count) return;
    dummy.position.set(x,y,z);
    dummy.scale.set(w,h,1);
    dummy.updateMatrix();
    batch.setMatrixAt(batch.count,dummy.matrix);
    batch.setColorAt(batch.count++,color.setHex(tint).multiplyScalar(intensity));
  }
  function contact(actor,radius,limit,p) {
    if(!actor?.visible || shadows.count>=limit || actor.position.distanceToSquared(p)>850**2) return;
    const {x,y,z}=actor.position;
    const terrain=groundAt(x,z);
    const floor=actor===world.player ? floorAt(x,z,y) : terrain;
    const gap=actor===world.player ? Math.max(0,y-footOffset-floor) : 0;
    if (gap>95) return;
    if(floor>terrain+1) normal.set(0,1,0);
    else normal.set(groundAt(x-12,z)-groundAt(x+12,z),24,groundAt(x,z-12)-groundAt(x,z+12)).normalize();
    dummy.quaternion.setFromUnitVectors(up,normal);
    const size=radius*(1-gap/117);
    put(shadows,x,floor+1.6,z,size,size*0.82,0x211711);
  }
  let next=0;
  return function update(sec,camera,night,tier) {
    if(sec<next) return;
    next=sec+(mobile?(tier?0.09:0.05):0);
    const player=world.player,p=player.position;
    facades(night,p,tier);
    water(sec,p,tier);
    for(const mesh of batches) mesh.count=0;
    const limit=tier>1?5:tier?9:shadows.instanceMatrix.count;
    shadows.material.opacity=0.75-0.28*night;
    contact(player,86,limit,p);
    for(const actor of world.sheep) contact(actor,92,limit,p);
    for(const actor of world.cityCitizens) contact(actor,72,limit,p);
    contact(world.kohen,78,limit,p);
    for(const actor of world.enemies) contact(actor,94,limit,p);
    dummy.quaternion.copy(camera.quaternion);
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
      const count=tier?4:smoke.instanceMatrix.count;
      smoke.material.opacity=0.31;
      for(let j=0;j<count;j++) {
        const f=(j/count+sec*0.14)%1;
        const width=(49+125*f)*Math.min(1,(1-f)*4);
        put(smoke,fire.x+f*(48+14*Math.sin(4*f+sec)),fire.y+32+330*f,
          fire.z+15*Math.sin(f*4+sec*0.8),width,width*1.35,0xbfb8a9);
      }
    }
    const range=tier?500:mobile?850:1250;
    for(const torch of world.cityTorches) {
      if(!torch.visible || torch.userData.distanceSq>range*range) continue;
      const data=torch.userData;
      const amount=data.flame.material.opacity;
      if (amount<0.02) continue;
      data.flame.getWorldPosition(center);
      const pulse=0.84+0.18*Math.sin(12*sec+data.phase)+0.08*Math.cos(23*sec);
      put(halos,center.x,center.y,center.z,106,116,0xff822b,pulse*amount*0.65);
      put(flames,center.x+2*Math.sin(sec*9+data.phase),center.y+3,center.z,28,42*pulse,0xffddad,amount);
    }
    for(const mesh of batches) {
      mesh.visible=mesh.count>0;
      if(mesh.visible) {
        mesh.instanceMatrix.needsUpdate=true;
        mesh.instanceColor.needsUpdate=true;
      }
    }
  };
}
