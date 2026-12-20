// Shared, local materials. The masks stay in the original skin's bind space.
import * as T from "./three.module.js";
import {mergeGeometries} from "./BufferGeometryUtils.js";

export function festiveLinen(mesh){
  const mat=mesh.material.clone(),g=mesh.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  const b=g.boundingBox,size=b.getSize(new T.Vector3());
  const frame=new T.Vector4(1/size.y, -(b.max.x+b.min.x)*.5,-b.min.y,-(b.max.z+b.min.z)*.5);
  mat.name="Indigo mantle · woven gold";
  mat.customProgramCacheKey=()=>"shepherd-linen-v1";
  mat.onBeforeCompile=shader=>{
    shader.uniforms.loom={value:frame};
    shader.vertexShader="uniform vec4 loom; varying vec3 cloth;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>","#include <begin_vertex>\n cloth=(position+loom.yzw)*loom.x;");
    shader.fragmentShader="varying vec3 cloth;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
      #include <map_fragment>
      // A dye mask from undyed linen. Leave skin, fringes, belt, collar and underdress intact.
      float y=cloth.y;
      if(y>.315 && y<.716 && abs(cloth.x)<.148){
        vec3 fabric=diffuseColor.rgb;
        float dye=smoothstep(.46,.64,fabric.b/max(.03,fabric.r))*smoothstep(.075,.24,fabric.g);
        float x=abs(cloth.x);
        float hem=y-.346-.92*x*x;
        float seam=min(abs(hem-.025),abs(y-.558));
        float trim=abs(x-.083+.025*(y-.56));
        float line=min(seam,trim);
        float aa=clamp(fwidth(line),.0006,.01);
        float edge=1.-smoothstep(.001,.001+aa,abs(line-.011));
        float lattice=abs(fract((seam<trim?cloth.x:y)*31.)-.5)*.018;
        float thread=1.-smoothstep(.001,.001+aa,abs(line-lattice));
        float braid=max(edge,thread);
        vec3 base=mix(vec3(.027,.052,.18),vec3(.081,.117,.32),smoothstep(.012,.015,line));
        vec3 ink=mix(base,vec3(1.38,.81,.22),braid);
        diffuseColor.rgb=mix(fabric,fabric.r*ink,dye);
      }`);
  };
  return mat;
}

const tau=2*Math.PI;
function mapBytes(data,n,color=false){
  const t=new T.DataTexture(data,n,n);
  if(color)t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.needsUpdate=true;
  return t;
}
function relief(n,sample,strength){
  const pixels=new Uint8ClampedArray(4*n*n),h=new Float32Array(n*n),normal=new Uint8ClampedArray(4*n*n);
  let seed=1559;
  for(let i=0;i<h.length;i++){
    const noise=((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
    const [r,g,b,v]=sample((i%n+.5)/n,((i/n|0)+.5)/n,noise);
    const k=i*4;pixels[k]=r;pixels[k+1]=g;pixels[k+2]=b;pixels[k+3]=255;h[i]=v;
  }
  const at=(x,y)=>h[(y+n)%n*n+(x+n)%n];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const dx=(at(x-1,y)-at(x+1,y))*strength,dy=(at(x,y-1)-at(x,y+1))*strength;
    const f=127/Math.sqrt(1+dx*dx+dy*dy),k=(y*n+x)*4;
    normal[k]=128+dx*f;normal[k+1]=128+dy*f;normal[k+2]=128+f;normal[k+3]=255;
  }
  return {map:mapBytes(new Uint8Array(pixels.buffer),n,true),normalMap:mapBytes(new Uint8Array(normal.buffer),n)};
}
let grain;
function wood(){
  return grain??=relief(128,(u,v,noise)=>{
    const a=tau*u+.043*Math.sin(tau*v*2)+.021*Math.sin(tau*(4*u-v));
    const ridge=Math.sin(13*a+Math.sin(29*a+tau*v))*.46+Math.sin(48*a)*.28+noise*.65;
    const l=1+.25*ridge;
    return [200*l,178*l,149*l,ridge];
  },.25);
}
function finishParts(parts){
  const geom=mergeGeometries(parts);
  for(const p of parts)p.dispose();
  return new T.Mesh(geom,new T.MeshStandardMaterial({...wood(),vertexColors:true,roughness:.84}));
}
function tint(g,hex){
  const p=g.attributes.position,c=new T.Color(hex),rgb=new Float32Array(p.count*3);
  for(let j=0;j<p.count;j++)c.toArray(rgb,j*3);
  g.setAttribute("color",new T.BufferAttribute(rgb,3));
  return g;
}
let detailed,far;
function brazier(near){
  const parts=[],add=(g,c)=>parts.push(tint(g,c));
  const pole=new T.CylinderGeometry(3.8,5.3,93,near?10:6,near?4:1);
  const pos=pole.attributes.position;
  for(let j=0;j<pos.count;j++)pos.setX(j,pos.getX(j)+.85*Math.sin(.074*pos.getY(j)));
  add(pole.translate(0,46,0),0x98562c);
  const profile=near?[[4,85],[6,86],[6,89],[9,90],[12,94],[12,96],[13,96],[13,98],[11,98],[10,95],[0,94]]:[[5,88],[12,97],[0,97]];
  add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),near?12:7),0x78462e);
  if(near){
    for(let i=0;i<5;i++)add(new T.CylinderGeometry(5.35,5.4,1.25,8,1,true)
      .rotateZ((i-2)*.044).translate(.05,78+i*1.42,0),i%2?0xb68551:0xd7ae75);
    for(let j=0;j<6;j++){
      const a=tau*j/6;
      add(new T.CylinderGeometry(2.45,2.7,7,5).rotateZ(.36).rotateY(a)
          .translate(5*Math.cos(a),98+Math.sin(a),-5*Math.sin(a)),0x39231d);
    }
  }
  const mesh=finishParts(parts);mesh.name="Bound cedar and fired clay";return mesh;
}
export function lamp(parent,camp=false){
  detailed??=brazier(true);far??=brazier(false);
  const holder=detailed.clone(),anchor=new T.Object3D();
  anchor.position.y=112;anchor.material={opacity:0};
  parent.add(holder,anchor);
  parent.userData={flame:anchor,glow:anchor,campTorch:camp,phase:Math.random()*tau,
    setDetail(near){holder.geometry=near?detailed.geometry:far.geometry;}};
  return parent;
}

let target;
export function strawButt(){
  if(target)return target.clone();
  const parts=[];
  function stake(a,b,r){
    const from=new T.Vector3(...a),to=new T.Vector3(...b),axis=to.clone().sub(from);
    const g=new T.CylinderGeometry(r*.8,r,axis.length(),9);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
    parts.push(tint(g.translate(...from.lerp(to,.5).toArray()),0x985d32));
  }
  stake([-34,-4,-10],[-8,138,-9],5);stake([34,-4,-10],[8,138,-9],5);
  stake([0,-5,-47],[0,121,-12],4.6);stake([-32,52,-9],[32,52,-9],3.8);
  const load=new T.TextureLoader();
  const mats={map:load.load("./assets/ui/straw-dye-313.webp"),normalMap:load.load("./assets/ui/straw-coil-313.webp")};
  mats.map.colorSpace=T.SRGBColorSpace;
  // Both maps were baked in UV order (bottom scanline first).
  mats.map.flipY=mats.normalMap.flipY=false;
  mats.map.wrapS=mats.normalMap.wrapS=T.RepeatWrapping;
  const face=new T.CylinderGeometry(58,58,13,56,1,false).rotateX(Math.PI/2);
  const p=face.attributes.position,uv=face.attributes.uv;
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j),a=Math.atan2(y,x);
    const f=1+.007*Math.sin(7*a)+.005*Math.sin(11*a);
    p.setXYZ(j,x*f,y*f,p.getZ(j)+.7*Math.sin(8*a)*Math.hypot(x,y)/58);
    if(j<114)uv.setXY(j,uv.getX(j)*3,.95+uv.getY(j)*.047);
  }
  face.computeVertexNormals();
  for(let j=0;j<18;j++){
    const a=tau*j/18;
    parts.push(tint(new T.CylinderGeometry(1,1,16,5).rotateX(Math.PI/2)
      .translate(0,58,0).rotateZ(a).translate(0,108,-6),0xe3bc7d));
  }
  const drum=new T.Mesh(face,new T.MeshStandardMaterial({...mats,roughness:.96}));
  drum.position.set(0,108,-6.5);
  target=new T.Group();target.name="Coiled straw and cedar tripod";
  target.add(finishParts(parts),drum);
  return target.clone();
}

// The small oil jar occupies the original 16 × 22 camp-prop footprint.
export function oilJar(){
  const wall=[[0,-11],[4,-11],[6,-9],[7.7,-4],[8,1],[7,4],[4.2,7],[3.4,9],[4,10],[4,11],[2.8,11],[2.7,8],[0,6]];
  const shell=new T.LatheGeometry(wall.map(p=>new T.Vector2(...p)),16);
  const p=shell.attributes.position,c=new T.Color(),rgb=new Float32Array(p.count*3);
  for(let j=0;j<p.count;j++){
    const k=j%wall.length;
    c.setHex(k>9?0x3c241b:k===5||k===3?0x8d3823:k===4?0xf1d39d:0xca754e);
    c.toArray(rgb,j*3);
  }
  shell.setAttribute("color",new T.BufferAttribute(rgb,3));
  return finishParts([shell,tint(new T.TorusGeometry(3.2,.72,5,12).scale(.69,1,1).translate(5.52,5,0),0xc87547)]);
}
