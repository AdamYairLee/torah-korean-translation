// One tileable, linear PBR atlas for both sides of the spring.
// RG = signed normal slopes, B = diffuse reflectance, A = roughness.
// Synthesised once, no external images, colour space conversion or texture downloads.
import * as T from "./three.module.js";
const {smoothstep:s,clamp}=T.MathUtils;
export function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);}
const rng=seed(96247),lattice=Float32Array.from({length:32768},()=>2*rng()-1);
const ease=x=>x*x*(3-2*x);
const lerp=(a,b,k)=>a+(b-a)*k;
export function stoneNoise(x,y,z){
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);
  const u=ease(x-i),v=ease(y-j),w=ease(z-k);
  const n=(i+j*73+k*709)&32767;
  const row=a=>lerp(lattice[a&32767],lattice[(a+1)&32767],u);
  return lerp(lerp(row(n),row(n+73),v),lerp(row(n+709),row(n+782),v),w);
}
let atlas;
function minerals(){
  if(atlas)return atlas;
  const N=512,M=N-1,area=N*N,rand=seed(745);
  // Periodic multiscale height field, then warp the bedding and joints.
  const a=new Float32Array(area),b=new Float32Array(area);
  for(let n=4;n<=256;n*=2){
    const m=n-1,tile=Float32Array.from({length:n*n},()=>rand()-.5);
    const gain=Math.pow(4/n,.67);
    for(let y=0;y<N;y++){
      const fy=y*n/N,j=fy|0,v=ease(fy-j),r=j*n,q=((j+1)&m)*n;
      for(let x=0;x<N;x++){
        const fx=x*n/N,i=fx|0,u=ease(fx-i),p=(i+1)&m;
        const d=lerp(lerp(tile[r+i],tile[r+p],u),lerp(tile[q+i],tile[q+p],u),v);
        a[y*N+x]+=d*gain;
        b[y*N+x]+=d*(n<32?.24:1);
      }
    }
  }
  const h=new Float32Array(area),data=new Uint8ClampedArray(area*4);
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
    const f=a[i],g=a[(i+87423)%area],d=b[i],grain=rand()-.5;
    const layer=Math.abs(Math.sin(y*.0490873852+2.8*f+.41*d));
    const split=Math.min(Math.abs(g+.038*d+.14),Math.abs(f+.03*d-.1));
    const fissure=Math.max(0,1-split*29)**2;
    const seam=Math.max(0,1-layer*6)**2;
    const pit=Math.max(0,Math.abs(d)-.58);
    h[i]=f*12+g*4+d*.66+grain*.17-1.72*fissure-.68*seam-pit*2;
    data[4*i+2]=165+40*g+43*f+36*d+30*grain-88*fissure-52*seam-98*pit;
    data[4*i+3]=198+45*d+44*fissure+20*grain;
  }
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
    data[4*i]=128+62*(h[y*N+((x-1)&M)]-h[y*N+((x+1)&M)]);
    data[4*i+1]=128+62*(h[((y-1)&M)*N+x]-h[((y+1)&M)*N+x]);
  }
  atlas=new T.DataTexture(new Uint8Array(data.buffer),N,N);
  atlas.name="Joints, calcite and pitting";
  atlas.generateMipmaps=true;
  atlas.minFilter=T.LinearMipmapLinearFilter;atlas.magFilter=T.LinearFilter;
  atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.needsUpdate=true;
  return atlas;
}
// Object positions are in the same metric frame on every adjoining chunk.
// A blended three-plane gradient avoids both UV seams and mirrored normals.
export function limestone(mobile=false){
  const mat=new T.MeshStandardMaterial({roughness:1,metalness:0,vertexColors:true});
  mat.customProgramCacheKey=()=>"karst-"+mobile;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.karst={value:minerals()};
    const varying="varying vec3 rockP,rockN; varying float damp;\n";
    shader.vertexShader=varying+"attribute float moisture;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      rockP=position; rockN=normal; damp=moisture;`);
    shader.fragmentShader=varying+`
    uniform sampler2D karst;
    vec4 grain(vec2 p){
      vec4 a=texture2D(karst,p);
      ${mobile?'':`vec4 fine=texture2D(karst,p*3.73+vec2(.31,.2));
        a.xy+=(fine.xy-.5)*.53;
        a.z*=.45+.84*fine.z;`}
      return a;
    }
    `+shader.fragmentShader.replace("#include <roughnessmap_fragment>",`
      vec3 facet=normalize(rockN);
      vec3 w=facet*facet; w*=w; w/=max(dot(w,vec3(1.)),.001);
      vec3 p=rockP/86.;
      p.y+=.085*p.x-.041*p.z;
      p+=.022*texture2D(karst,p.xz*.273+p.y*.11).z;
      vec4 a=grain(p.zy), b=grain(p.xz+vec2(.14,.41)), c=grain(p.xy+vec2(.2,.8));
      vec2 mineral=(a.zw*w.x+b.zw*w.y+c.zw*w.z);
      float wet=smoothstep(.12,.91,damp+.31*(mineral.x-.62));
      float roughnessFactor=mix(clamp(mineral.y,.58,.96),.215+.17*mineral.x,wet);
      diffuseColor.rgb*=mineral.x*mix(vec3(1.),vec3(.36,.47,.51),wet);
      vec3 slope=(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.xy,0.)*w.z)*2.-1.+w;
      slope-=facet*dot(slope,facet);
    `).replace("#include <normal_fragment_maps>",`
      normal=normalize(normal+mat3(viewMatrix)*slope*mix(.65,.41,wet));`);
  };
  return mat;
}
// Attribute colours are linear. Shaded crevices, iron staining & evaporation line.
export function tint(x,y,z,occlusion,base,wet){
  const f=stoneNoise(x*.024,y*.035,z*.024);
  const h=stoneNoise(x*.064,y*.09,z*.064);
  const band=Math.cos(y*.26+f*2.8+x*.022-z*.017);
  const ochre=clamp(.42+.62*f+.15*h,0,1);
  const k=base*occlusion*(.94+.16*f+.09*h+.07*band-.26*s(band,.78,1));
  return [k*(.91+.26*ochre),k*(.86-.027*ochre),k*(.79-.21*ochre),
    clamp(wet+.19*h+.18*f,0,1)];
}
export function surface(p,idx,colors,wet){
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));
  g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  g.setAttribute("moisture",new T.Uint8BufferAttribute(wet.map(v=>Math.round(255*v)),1,true));
  g.setIndex(idx);g.computeVertexNormals();return g;
}

// Rounded, ledged blocks of bedrock. The poles share a single vertex,
// no duplicate seam or hard face where the horizontal section wraps.
export function outcrops(random){
  const p=[],idx=[],colors=[],wet=[];
  function rock(x,y,z,rx,ry,rz,tone=1,n=12,m=7,round=.63,water=0){
    const rows=[],skew=(random()-.5)*.43,tilt=(random()-.5)*.24;
    const pow=t=>Math.sign(t)*Math.pow(Math.abs(t),round);
    for(let j=0;j<=m;j++){
      const a=Math.PI*(j/m-.5),v=pow(Math.sin(a)),r=pow(Math.cos(a)),row=[];
      for(let i=0;i<(j===0||j===m?1:n);i++){
        const theta=i*2*Math.PI/n;
        const u=pow(Math.cos(theta))*r,w=pow(Math.sin(theta))*r;
        const a0=x+rx*(u+v*skew),b0=y+ry*(v+tilt*u),c0=z+rz*w;
        const low=stoneNoise(a0*.037,b0*.062,c0*.037);
        const flake=stoneNoise(a0*.09,b0*.125,c0*.09);
        const erosion=1+.142*low+.094*flake-.083*s(Math.sin(.38*b0+.08*a0+low),.46,1);
        const px=a0+rx*u*(erosion-1),py=b0+ry*v*.115*(low+flake),pz=c0+rz*w*(erosion-1);
        const occlusion=(.5+.5*s(v,-.94,.36))*(.55+.45*s(erosion,.77,1.09));
        const [red,green,blue,damp]=tint(px,py,pz,occlusion,tone,1-s(py-water,3,22));
        row.push(p.length/3);p.push(px,py,pz);colors.push(red,green,blue);wet.push(damp);
      }
      rows.push(row);
      if(j)for(let i=0;i<n;i++){
        const prev=rows[j-1],k=(i+1)%n;
        const a=prev[i]??prev[0],b=prev[k]??prev[0],c=row[i]??row[0],d=row[k]??row[0];
        if(a!==b)idx.push(a,c,b);
        if(c!==d)idx.push(b,c,d);
      }
    }
  }
  return {rock,geometry:()=>surface(p,idx,colors,wet)};
}

// Fallback for sustained load outdoors. One oblique texture projection,
// vertex dampness and diffuse torch lighting, with identical collision geometry.
export function budgetStone(){
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey=()=>"gihon-diffuse";
  mat.onBeforeCompile=shader=>{
    shader.uniforms.karst={value:minerals()};
    const varying="varying vec3 stoneUV;\n";
    shader.vertexShader=varying+"attribute float moisture;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      stoneUV=vec3((position.xy+position.z*vec2(.81,-.57))/79.,moisture);`);
    shader.fragmentShader=varying+"uniform sampler2D karst;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 bed=texture2D(karst,stoneUV.xy).rgb;
      diffuseColor.rgb*=clamp(bed.z+.41*(bed.y-bed.x),.1,1.)*mix(vec3(1.),vec3(.37,.48,.53),stoneUV.z);`);
  };
  return mat;
}
