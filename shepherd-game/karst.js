// The procedural shell is the source of truth. Stream an offline, seam-welded
// version when available; the positions are quantized to 1/16 game unit.
import * as T from './three.module.js';
import {seed} from './limestone.js?v=3.4.0';
export function unpack(data,decoder,mobile){
  const bytes=new Uint8Array(data),len=new DataView(data).getUint32(0,true);
  const {revision,lo,count,vertexBytes,groups}=JSON.parse(new TextDecoder().decode(bytes.subarray(4,len+4)));
  if(revision!==334||lo!==mobile||!count||count>200000||groups.length>120)throw Error('Wrong Gihon mesh');
  let offset=len+4;
  const raw=new Uint8Array(count*12),view=new DataView(raw.buffer);
  decoder.decodeVertexBuffer(raw,count,12,bytes.subarray(offset,offset+=vertexBytes));
  const p=new Float32Array(3*count),rgb=new Uint8Array(3*count),m=new Uint8Array(count);
  for(let k=0;k<count;k++){
    for(let j=0;j<3;j++){
      p[3*k+j]=view.getInt16(12*k+2*j,true)/16;
      rgb[3*k+j]=raw[12*k+6+j];
    }
    m[k]=raw[12*k+9];
  }
  const shell=new T.BufferGeometry(),batches=new Map(),tri=[];
  shell.setAttribute('position',new T.BufferAttribute(p,3));
  shell.setAttribute('color',new T.BufferAttribute(rgb,3,true));
  shell.setAttribute('moisture',new T.BufferAttribute(m,1,true));
  for(const [name,n,size] of groups){
    if(n>150000)throw Error('Damaged Gihon chunk');
    const a=new Uint32Array(n);
    decoder.decodeIndexBuffer(new Uint8Array(a.buffer),n,4,bytes.subarray(offset,offset+=size));
    batches.set(name,count<65536?new Uint16Array(a):a);
    for(const id of a)tri.push(id);
  }
  if(offset!==bytes.length)throw Error('Incomplete Gihon mesh');
  shell.setIndex(tri);shell.computeVertexNormals();shell.setIndex(null);
  return {shell,batches};
}

// A tile of irregular tool cuts in local wall coordinates, with short,
// fan-shaped clusters, chipped edges and exposed calcite.
let tooled;
function cuts(){
  if(tooled)return tooled;
  const n=256,r=seed(512),h=new Float32Array(n*n),pixels=new Uint8ClampedArray(n*n*4);
  const at=(x,y)=>(x&255)+256*(y&255);
  for(let k=0;k<86;k++){
    let x=256*r(),y=256*r(),angle=(r()>.5?-1:1)*(.35+.69*r()),depth=.22+.8*r();
    for(let j=0;j<5;j++){
      const a=angle+.13*r()+.055*j,c=Math.cos(a),s=Math.sin(a),len=7+14*r(),w=1.1+1.75*r();
      for(let v=-4;v<=4;v++)for(let u=0;u<len;u++){
        const t=u/len,d=v-.85*t*t;
        h[at(Math.round(x+c*u-s*v),Math.round(y+s*u+c*v))]-=depth*Math.max(0,1-Math.abs(d)/w)*(1-t)*(.71+.43*r());
      }
      x-=s*(2+4*r());y+=c*(2+4*r());
    }
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=at(x,y);
    pixels[i*4]=128+117*(h[at(x-1,y)]-h[at(x+1,y)]);
    pixels[i*4+1]=128+117*(h[at(x,y-1)]-h[at(x,y+1)]);
    pixels[i*4+2]=255+130*h[i];pixels[i*4+3]=r()*255;
  }
  const tex=tooled=new T.DataTexture(new Uint8Array(pixels.buffer),n,n);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;
  return tex;
}
export function dressShell(mat,mobile,grain){
  const install=mat.onBeforeCompile,jar=new T.Vector4(),chisel=cuts();
  mat.onBeforeCompile=q=>{
    install(q);
    q.uniforms.tooling={value:chisel};q.uniforms.potBase={value:jar};
    if(grain)q.uniforms.soil={value:grain};
    q.fragmentShader='uniform sampler2D tooling,soil;uniform vec4 potBase;\n'+q.fragmentShader
      .replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        vec2 side=vec2(rockP.z*.86+rockP.x,rockP.y);
        // Stable oblique horizontal projection, no normal-dependent UV swimming.

        vec4 strike=texture2D(tooling,side/77.+.018*mineral.x);
        float floorMask=smoothstep(.53,.91,facet.y);
        float height=rockP.y-(rockP.y>494.?520.+max(0.,-rockP.z-52.)*.136:0.);
        float shaft=1.-smoothstep(57.,96.,length(rockP.xz));
        float wall=(1.-abs(facet.y))*(1.-shaft)*(.36+.64*smoothstep(.4,.8,mineral.x));
        float wash=smoothstep(.29,.79,damp+.29*(mineral.x-.6));
        float salt=1.-smoothstep(.3,2.9,abs(height-10.-6.*(mineral.x-.6)-1.6*strike.b));
        float film=1.-smoothstep(-.15,1.85,height+1.35*(mineral.x-.57));
        vec3 calcite=mix(vec3(.49,.365,.245),vec3(1.22,1.18,1.09),smoothstep(.39,.82,mineral.x));
        diffuseColor.rgb*=mix(vec3(1.),calcite,.72);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.68,.81,.86),shaft*.76+floorMask*.22);
        diffuseColor.rgb*=1.-wall*(1.-strike.b)*1.28;
        diffuseColor.rgb*=1.+salt*wash*.47;
        diffuseColor.rgb*=mix(vec3(1.),vec3(.84,.72,.59),floorMask*.71);
        roughnessFactor=mix(roughnessFactor,.27,clamp(.41*wash+.83*film,0.,1.));
        slope*=mix(.71,.42,film);
        vec2 tool=wall*(strike.xy-.5)*1.33;
        slope+=vec3(tool.x,tool.y,tool.x*.86);
        ${grain?'slope.xz+=floorMask*.46*(texture2D(soil,rockP.xz/49.).rg-.5);':''}
        slope-=facet*dot(facet,slope);
        if(potBase.w>.5){
          float d=length(rockP.xz-potBase.xz);
          vec2 offsetJar=rockP.xz-potBase.xz;
          vec2 away=normalize(potBase.xz-cameraPosition.xz+vec2(.001));
          float fall=clamp(dot(offsetJar,away),0.,16.);
          float penumbra=1.-smoothstep(2.,10.+fall*.26,length(offsetJar-away*fall));
          diffuseColor.rgb*=(.31+.69*smoothstep(4.,17.,d))*(1.-.58*penumbra*(1.-smoothstep(8.,22.,d)));
        }
      `);
  };
  return jar;
}

export function motes(scene,mobile){
  // One recycled volume of dust. Fade at both ends of each wrap and at
  // the camera. Actual depth testing keeps motes behind rock out of sight.
  const n=mobile?104:260,r=seed(179),a=new Float32Array(n*3);
  for(let i=0;i<a.length;i++)a[i]=r();
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(a,3));
  const uniforms={tick:{value:0},torch:{value:new T.Vector3()},day:{value:0}};
  const mat=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float tick,day;uniform vec3 torch;varying vec4 hue;
    void main(){
      vec3 size=vec3(173.,142.,194.);
      vec3 uv=fract(position+(vec3(2.7*sin(5.*position.z+tick*.48),tick*(.68+position.x),tick*.78)-cameraPosition)/size);
      vec3 p=cameraPosition+(uv-.5)*size;
      float boundary=1.-smoothstep(.32,.5,max(max(abs(uv.x-.5),abs(uv.y-.5)),abs(uv.z-.5)));
      float flame=1.-smoothstep(16.,92.,distance(torch,p));
      float sun=day*smoothstep(1360.,1680.,p.z);
      float d=distance(cameraPosition,p);
      hue=vec4(mix(vec3(1.,.63,.28),vec3(.8,.89,1.),sun),boundary*smoothstep(14.,39.,d)*(.07+.65*flame+.41*sun)*(.49+.46*position.y));
      gl_PointSize=clamp((1.+position.y)*76./max(1.,d),1.,3.6);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`varying vec4 hue;
      void main(){
        gl_FragColor=vec4(hue.rgb,hue.a*(1.-smoothstep(.06,.49,length(gl_PointCoord-.5))));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const cloud=new T.Points(geo,mat);cloud.name='Shaft dust';cloud.renderOrder=2;
  cloud.frustumCulled=false;scene.add(cloud);
  return (eye,flame,t,day)=>{uniforms.tick.value=t;uniforms.torch.value.copy(flame);uniforms.day.value=day};
}
export function looseStone(scene,chunks,mobile){
  // Sample real bed triangles once. Split by region and vary scale, burial
  // and pigment without a separate object per flake.
  const geo=new T.OctahedronGeometry(1,0);
  const pos=geo.attributes.position;
  for(let k=0;k<pos.count;k++){
    geo.attributes.normal.setXYZ(k,pos.getX(k),pos.getY(k),pos.getZ(k));
    pos.setXYZ(k,pos.getX(k)+.28*pos.getY(k),pos.getY(k),pos.getZ(k)-.22*pos.getX(k));
  }
  const mat=new T.MeshStandardMaterial({roughness:.72});
  const regions=new Map(),r=seed(712),m=new T.Object3D(),tint=new T.Color();
  const u=new T.Vector3(),v=u.clone(),w=u.clone(),c=u.clone();
  for(const {geometry:g} of chunks){
    const p=g.attributes.position,a=g.index.array;
    for(let j=0;j<a.length;j+=3){
      u.fromBufferAttribute(p,a[j]);v.fromBufferAttribute(p,a[j+1]);w.fromBufferAttribute(p,a[j+2]);
      if(u.y>9||u.y< -4||u.z<50||r()>.17)continue;
      c.copy(u).add(v).add(w).multiplyScalar(1/3);
      if(c.y>7||c.y< -2||v.sub(u).cross(w.sub(u)).normalize().y<.78)continue;
      const key=Math.floor(c.z/335)*10+Math.floor(c.x/430);
      if(!regions.has(key))regions.set(key,[]);
      const size=.39+1.84*r()**3;
      m.position.copy(c);m.position.y-=.035;m.scale.set(size,size*(.22+.37*r()),size*(.63+.63*r()));
      m.rotation.set(r()*.25,6.28*r(),r()*.38);
      m.updateMatrix();regions.get(key).push([m.matrix.clone(),tint.setHSL(.061+.04*r(),.1+.17*r(),.024+.147*r()).clone()]);
    }
  }
  const batches=[];
  for(const parts of regions.values()){
    const mesh=new T.InstancedMesh(geo,mat,parts.length);mesh.name='Stream gravel';
    parts.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col)});
    mesh.computeBoundingSphere();scene.add(mesh);batches.push(mesh);
  }
  return eye=>{for(const item of batches){
    const b=item.boundingSphere;item.visible=eye.distanceToSquared(b.center)<(b.radius+(mobile?103:156))**2;
  }};
}
