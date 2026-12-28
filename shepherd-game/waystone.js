// Chisel paths for the two existing road signs. Explicit centre lines keep
// the same strokes on devices without Korean or Hebrew fonts.
import * as T from "./three.module.js";
import {seed,stoneNoise as noise} from "./limestone.js?v=3.4.0";
const strokes={
  "(": "7,0 4,2 3,5 4,9 7,11", ")": "3,0 6,2 7,5 6,9 3,11",
  갈:"1,0 5,0 4,4 1,6|7,0 7,6|7,3 10,3|1,7 8,7 8,9 1,9 1,11 8,11",
  릴:"0,0 5,0 5,3 0,3 0,6 5,6|8,0 8,6|1,7 8,7 8,9 1,9 1,11 8,11",
  리:"0,1 5,1 5,5 0,5 0,10 5,10|9,0 9,11",
  호:"3,0 7,0|1,2 9,2|5,3 2,4 2,6 5,7 8,6 8,4 5,3|5,7 5,10|0,10 10,10",
  수:"5,0 4,3 1,5|4,2 9,5|0,7 10,7|5,7 5,11",
  G:"8,2 6,0 3,0 0,3 0,8 3,11 7,11 8,6 5,6",
  O:"3,0 6,0 8,3 8,8 6,11 2,11 0,8 0,3 3,0",F:"8,0 1,0 1,11|1,5 6,5",ה:"1,1 9,1 9,9|1,5 1,9",
  예:"2,1 0,3 0,8 2,10 4,8 4,3 2,1|4,4 6,4|4,7 6,7|6,0 6,11|9,0 9,11",
  루:"1,0 9,0 9,2 1,2 1,5 9,5|0,7 10,7|5,7 5,11",
  샬:"3,0 2,4 0,6|2,3 5,6|7,0 7,6|7,2 10,2|7,4 10,4|1,7 8,7 8,9 1,9 1,11 8,11",
  라:"0,1 5,1 5,5 0,5 0,10 5,10|7,0 7,11|7,5 10,5",
  임:"3,0 0,2 0,5 3,6 6,5 6,2 3,0|9,0 9,6|1,8 9,8 9,11 1,11 1,8",
  J:"2,0 8,0|7,0 7,9 5,11 2,11 0,9",U:"1,0 1,9 3,11 6,11 8,9 8,0",
  쇼:"5,1 4,4 1,6|4.6,3 9,6|3,7 3,10|7,7 7,10|0,10 10,10",
  므:"1,1 9,1 9,7 1,7 1,1|0,10 10,10",
  론:"1,0 9,0 9,2 1,2 1,4 9,4|5,4 5,7|0,7 10,7|1,8.5 1,11 9,11",
  키:"0,2 6,2 5,7 2,10|0,5 5,5|9,0 9,11",
  네:"0,1 0,9 4,9|4,5 6,5|6,0 6,10|9,0 9,11",
  레:"0,1 4,1 4,5 0,5 0,9 4,9|4,5 6.6,5|6.6,0 6.6,10|9.5,0 9.5,11",
  트:"9,1 1,1 1,7 9,7|1,4 8,4|0,10 10,10",
  베:"0,1 0,9 4,9 4,1|0,5 4,5|4,5 6.6,5|6.6,0 6.6,10|9.5,0 9.5,11",
  이:"3,2 1,3 0,6 1,9 3,10 5,9 6,6 5,3 3,2|9,0 9,11",
  렉:"0,0 4,0 4,3 0,3 0,6 4,6|4,3 6.6,3|6.6,0 6.6,6|9.5,0 9.5,6.5|1,8.5 9,8.5 9,11",
  헴:"1,0 4,0|0,2 5,2|2,3.5 0.5,4.6 1,6.1 3,6.6 4.5,5.2 4,4 2,3.5|4.6,4 6.6,4|6.6,0 6.6,6|9.5,0 9.5,6.5|2,8.4 9,8.4 9,11.5 2,11.5 2,8.4",
  S:"8,1 3,0 1,2 1,4 8,7 8,9 6,11 1,10",A:"0,11 4,0 8,11|2,7 6,7",
  M:"0,11 0,0 4,7 8,0 8,11",R:"1,11 1,0 6,0 8,2 7,5 1,6|4,6 8,11",
  I:"2,0 6,0|4,0 4,11|2,11 6,11",K:"1,0 1,11|8,0 1,6 8,11",
  N:"1,11 1,0 8,11 8,0",E:"8,0 1,0 1,11 8,11|1,5 6,5",T:"0,0 8,0|4,0 4,11",
  B:"1,0 6,0 8,2 7,5 1,5 7,5 8,8 7,10 1,11 1,0",H:"1,0 1,11|1,5 8,5|8,0 8,11",L:"1,0 1,11 8,11",
  ש:"0,1 2,9 7,9 10,1|5,1 4,5 2,6",ו:"3,1 6,1 6,9",מ:"0,1 3,3 1,9|3,3 6,1 9,3 9,9 5,9",
  ר:"1,1 7,1 9,3 9,9",ן:"3,1 6,1 6,12",כ:"1,1 7,1 9,3 9,7 7,9 1,9",
  נ:"3,1 6,1 7,9 1,9",ת:"0,1 9,1 9,9|2,1 2,9 0,9",ב:"1,1 8,1 8,9|0,9 10,9",
  י:"3,1 6,1 6,4",ל:"1,-1 1,2 9,2 8,6 4,9",ח:"1,9 1,1 9,1 9,9",ם:"1,1 8,1 9,3 9,9 1,9 1,1"
};
function engraving(lines,side){
  const N=384,rng=seed(870+side),depth=new Float32Array(N*N);
  function cut(ax,ay,bx,by,r){
    const dx=bx-ax,dy=by-ay;
    for(let y=Math.floor(Math.min(ay,by)-r-2);y<Math.max(ay,by)+r+2;y++)
      for(let x=Math.floor(Math.min(ax,bx)-r-2);x<Math.max(ax,bx)+r+2;x++){
        const u=T.MathUtils.clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);
        const d=Math.hypot(x-ax-u*dx,y-ay-u*dy)+.58*(rng()-.5)+.22*Math.sin(x*.52+y*.31);
        const k=(N-1-y)*N+x;
        depth[k]=Math.max(depth[k],1-d/r);
      }
  }
  cut(192,37,192,90,5);cut(192,37,160,68,5);cut(192,37,224,68,5);
  cut(94,109,291,108,2);
  lines.forEach((text,line)=>{
    const glyphs=[...text.toUpperCase()];
    if(/[א-ת]/.test(text))glyphs.reverse();
    const latin=/[a-z]/i.test(text),pitch=Math.min(73,310/glyphs.length);
    const sx=pitch/(latin?11:13),sy=Math.min(6.2,sx*(latin?1.48:1.06));
    glyphs.forEach((c,j)=>{
      if(c===" ")return;
      const ox=192+pitch*(j-(glyphs.length-1)*.5)-sx*(latin?4:5);
      const oy=(lines.length===1?193:158+84*line)-sy*5.4+rng()*3;
      for(const stroke of (strokes[c]||"").split("|")){
        let last;
        for(const pair of stroke.split(" ")){
          const [x,y]=pair.split(",").map(Number);
          const p=[ox+x*sx+rng()*1.6,oy+y*sy+rng()*1.7];
          if(last)cut(...last,...p,sx*(.65+.13*rng()));
          last=p;
        }
      }
    });
  });
  const bytes=new Uint8ClampedArray(N*N*4);
  for(let i=0;i<depth.length;i++){
    const d=depth[i],k=i*4;
    bytes[k]=128+285*(depth[i+1]-depth[i-1]);
    bytes[k+1]=128+285*(depth[i+N]-depth[i-N]);
    bytes[k+2]=255*Math.min(1,d*2.45);
    bytes[k+3]=255*d;
  }
  const tex=new T.DataTexture(new Uint8Array(bytes.buffer),N,N);
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
}
export function waystone(m,lines,terrain,city="예루샬라임"){
  const relief=engraving(lines,m.side),back=engraving([city],-m.side);
  const stone=new T.BoxGeometry(2,2,2,32,36,12);
  const {position:p,normal}=stone.attributes,colors=[],front=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const scale=1/Math.pow(x**6+y**6+z**6,1/6);
    const f=noise(x*3.7,y*4,z*3+m.side),g=noise(x*14,y*13,z*14),r=Math.abs(x*y);
    const chip=(.035*f+.022*g)*(1+r);
    const X=x*83*(scale+chip)+6*y*m.side;
    const Y=y*99*(scale+chip)+65+7*x*m.side;
    const Z=z*35*(scale+chip)+2.7*f;
    p.setXYZ(i,X,Y,Z);
    front.push(-m.side*normal.getZ(i));
    const tone=(.88+.21*f+.14*g+.05*Math.sin(Y*.27+f*3))*(.69+.31*T.MathUtils.smoothstep(Y,-3,53));
    colors.push(tone,tone*.88,tone*.71);
  }
  stone.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  stone.setAttribute("carved",new T.Float32BufferAttribute(front,1));
  stone.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({map:terrain.map,normalMap:terrain.normalMap,vertexColors:true,roughness:.85});
  mat.customProgramCacheKey=()=>"carved-waystone";
  mat.onBeforeCompile=shader=>{
    shader.uniforms.chisel={value:relief};shader.uniforms.reverseCut={value:back};
    const varying="varying vec2 tablet; varying float inscription;\n";
    shader.vertexShader=varying+"attribute float carved;\n"+shader.vertexShader.replace("#include <uv_vertex>",`
      #include <uv_vertex>
      tablet=uv;inscription=carved;
      vMapUv=uv*vec2(.58,.74)+.07;
      vNormalMapUv=uv*vec2(1.32,1.54);
    `);
    shader.fragmentShader=varying+"uniform sampler2D chisel,reverseCut;\n"+shader.fragmentShader
      .replace("#include <map_fragment>",`
        vec4 tool=inscription<0.?texture2D(reverseCut,tablet):texture2D(chisel,tablet);
        vec3 sand=texture2D(map,vMapUv).rgb;
        diffuseColor.rgb*=vec3(.31,.236,.162)+1.07*sand;
        diffuseColor.rgb*=1.-abs(inscription)*(.73*tool.b+.17*tool.a);
      `).replace("#include <normal_fragment_maps>",`
        vec3 grain=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;
        vec2 edge=abs(inscription)*(tool.rg-vec2(.502))*3.2;
        normal=normalize(tbn*vec3(grain.xy*.77+edge,max(.4,grain.z)));
      `);
  };
  const mesh=new T.Mesh(stone,mat);
  mesh.name="Waystone · "+lines.join(" · ");
  mesh.receiveShadow=mesh.castShadow=true;
  return mesh;
}
