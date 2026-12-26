import * as T from './three.module.js';
import {fibers} from './living.js?v=3.32.0';
import {mergeGeometries} from './BufferGeometryUtils.js';

const smooth=T.MathUtils.smoothstep;
const bell=(v,w)=>Math.exp(-(v*v)/(w*w));
// Sculpt in the same fitted bind space for the floating point and quantized
// meshes. Never move the sole plane, change joint axes or touch clip data.
export function shapeDavid(g,rest,transform,joseph=false){
 const {normal:n,position:p,skinIndex:ids,skinWeight:w}=g.attributes;
 const inv=transform.clone().invert(),v=new T.Vector3(),adj=new Map();
 for(let j=0;j<p.count;j++){
   v.fromArray(rest,3*j);
   const x=Math.abs(v.x),y=v.y,z=v.z;
   const cheek=bell(y-64,4.2)*bell(x-8.2,5.1);
   const bridge=bell(y-65,3.5)*bell(x-1,2.3);
   if(z>9&&y>56&&y<78)
     v.z+=smooth(z,9,17)*(.61*cheek+.78*bridge-.42*bell(x-7,4)*bell(y-69,2.2));
   if(joseph&&z>9&&y>53&&y<81&&x<17){
     const front=smooth(z,9,16)*(1-smooth(x,12,17));
     const brow=bell(y-76,2.45)*(1.2-2.45*smooth(x,2,12));
     const smile=bell(y-63,3.5)*(-.55+1.7*smooth(x,.15,3.6))*(1-smooth(x,5,9));
     v.y+=front*(brow+smile);
   }
   // Sculpt shallow separations along the existing knuckles and toe tips.
   if(x>34&&y<14&&y>1){
     const groove=Math.pow(.5+.5*Math.cos((z+.8)*2.88),4);
     const tips=1-smooth(y,4,12);
     v.y+=tips*(.54*groove+.014*(z-1)**2);
     v.x-=Math.sign(v.x)*tips*(.24*groove+.17);
   }
   if(y< -47&&z>9)v.y+=.18*bell(y+52,2.8)*Math.sin(x*2.62);
   if(y<0&&y> -37&&x<27){
     const pleat=.51*Math.sin(v.x*.66+y*.064)+.26*Math.sin(v.x*.93-y*.085);
     v.z+=Math.sign(z)*pleat*smooth(Math.abs(z),6,13)*smooth(-y,1,19);
   }
   if((x>24&&y>15&&y<37)||(y< -14&&y> -28&&x<24))adj.set(j,[]);
   v.applyMatrix4(inv);
   p.setXYZ(j,v.x,v.y,v.z);
 }
 // Adjacent skin weights soften the inner elbow/knee crease without
 // introducing a fifth influence. Same neighbourhood on either leg.
 const ix=g.index.array;
 for(let j=0;j<ix.length;j+=3)for(let k=0;k<3;k++)
   adj.get(ix[j+k])?.push(ix[j+(k+1)%3],ix[j+(k+2)%3]);
 const vec=new T.Vector3(),sum=new T.Vector3(),bary=new Float32Array(4),updates=[];
 for(const [a,near] of adj){
   if(!near.length)continue;
   sum.fromBufferAttribute(n,a).multiplyScalar(near.length*2.8);
   let total=0;
   for(const b of near)sum.add(vec.fromBufferAttribute(n,b));
   for(let h=0;h<4;h++){
     const own=w.getComponent(a,h),bone=ids.getComponent(a,h);
     let mean=0;
     if(own>0)for(const b of near)for(let l=0;l<4;l++)
       if(ids.getComponent(b,l)===bone)mean+=w.getComponent(b,l);
     total+=bary[h]=.66*own+.34*mean/near.length;
   }
   if(total>0)updates.push([a,...sum.normalize().toArray(),...bary.map(x=>x/total)]);
 }
 for(const [i,x,y,z,a,b,c,d] of updates){
   n.setXYZ(i,x,y,z);w.setXYZW(i,a,b,c,d);
 }
 // UV islands duplicate vertices at the same bind point. Independent
 // one-ring smoothing there opens cracks when the knee flexes. Keep UVs
 // and normals split but share the exact joint indices and weight bytes.
 const seams=new Map();
 for(const i of adj.keys()){
   const key=p.getX(i)+','+p.getY(i)+','+p.getZ(i);
   const source=seams.get(key);
   if(source===undefined){
     seams.set(key,i);
     if(w.normalized&&w.array instanceof Uint8Array){
       let total=0,biggest=i*4;
       for(let k=i*4;k<i*4+4;k++){
         total+=w.array[k];
         if(w.array[k]>w.array[biggest])biggest=k;
       }
       w.array[biggest]+=255-total;
     }
   }else{
     for(let k=0;k<4;k++){
       w.setComponent(i,k,w.getComponent(source,k));
       ids.setComponent(i,k,ids.getComponent(source,k));
     }
   }
 }
 p.needsUpdate=n.needsUpdate=w.needsUpdate=ids.needsUpdate=true;
}

export function portrait(shader,state,small){
 shader.uniforms.woven={value:fibers(small)};
 shader.uniforms.motion=state.motion;
 shader.vertexShader='uniform vec3 motion;\n'+shader.vertexShader.replace('cloth=(position+loom.yzw)*loom.x;',`
    cloth=(position+loom.yzw)*loom.x;
    float drop=smoothstep(.0,.21,.36-cloth.y)*smoothstep(.116,.136,cloth.y)*(1.-smoothstep(.15,.175,abs(cloth.x)));
    float flap=sin(8.*cloth.x+motion.y)*motion.x;
    transformed.z+=drop*(.004*flap-.011*motion.x+.0013*sin(motion.z*2.3+cloth.x*23.))/loom.x;
    transformed.x+=drop*.004*motion.x*cos(motion.y*.5)/loom.x;
 `);
 shader.fragmentShader='uniform sampler2D woven;\n'+shader.fragmentShader
 .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float front=smoothstep(.04,.095,cloth.z);
    float face=smoothstep(.683,.724,y)*(1.-smoothstep(.816,.86,y))*front;
    float flesh=smoothstep(.085,.27,fabric.r)*(1.-smoothstep(.47,.7,pale));
    float skin=flesh*max(face,max((1.-smoothstep(.06,.085,y)),smoothstep(.20,.235,x)*(1.-smoothstep(.425,.47,y))));
    float hair=smoothstep(.68,.73,y)*(1.-smoothstep(.81,.885,y))*(1.-smoothstep(.032,.115,fabric.g))*smoothstep(.042,.12,fabric.r);
    float yarn=max(smoothstep(.835,.89,y),smoothstep(.126,.15,y)*(1.-smoothstep(.66,.715,y)))*(1.-skin)*(1.-hair);
    float cheek=exp(-pow(abs(x-.049)*41.,2.)-pow(abs(y-.744)*49.,2.));
    vec2 cutUV=vec2(cloth.x+cloth.z*.54,y+.13*cloth.z);
    vec4 weave=texture2D(woven,cutUV*7.);
    vec4 lock=texture2D(woven,cutUV*2.4);
    float curl=sin(131.*cloth.x+58.*cloth.z+3.2*lock.b+16.*y);
    float pleat=sin(cloth.x*112.+3.*sin(12.*y)+cloth.z*31.);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.045,.996,1.03)+vec3(.085,-.027,-.014)*cheek,skin);
    diffuseColor.rgb+=skin*vec3(.018,.008,.005);
    diffuseColor.rgb*=1.+hair*(.18*curl+.34*(lock.b-.5));
    diffuseColor.rgb*=1.+yarn*(.18*(weave.a-.5)+.058*pleat);
    roughnessFactor=mix(roughnessFactor,.61+.09*lock.b,skin);
    roughnessFactor=mix(roughnessFactor,.64+.15*lock.b,hair);
    roughnessFactor=mix(roughnessFactor,.79+.16*weave.a,yarn*.7);
 `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    #ifdef USE_NORMALMAP_TANGENTSPACE
    vec2 relief=(lock.xy-.5)*(.40*hair+.055*skin)+yarn*((weave.xy-.5)*.15+vec2(.06*pleat,0.));
    normal=normalize(normal+tbn*vec3(relief,0.));
    #endif
 `).replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    float rim=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*(skin*vec3(.082,.04,.025)+rim*(hair*.31+yarn*.055));
 `);
}

// One draw, four knotted corners with a dyed cord in each bundle.
// The hip supplies the current pose. Motion falls off at attachment points.
export function fringes(root,hip,small,flow){
 const parts=[];
 for(const sx of [-1,1])for(const sz of [-1,1]){
   const x=sx*18.9,z=sz<0?-10.7:13.7;
   function add(g,col){
     const a=g.attributes.position,rgb=new Float32Array(3*a.count),color=new T.Color(col);
     for(let i=0;i<a.count;i++)color.toArray(rgb,i*3);
     g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g);
   }
   for(let j=0;j<4;j++){
     const d=(j-1.5)*.64;
     const points=[[0,0,0],[1.2,-4,1.8],[1.3,-10,2.1],[1.9+d,-16,2.4],[2.7+d*1.15,-24+Math.sin(6*sx+j)*1.7,2.8]];
     const path=new T.CatmullRomCurve3(points.map(([a,b,c])=>new T.Vector3(x+sx*a,b-.1,z+sz*c)));
     add(new T.TubeGeometry(path,small?6:10,.33,small?3:5,false),j===1?0x376088:0xffeed1);
   }
   for(let j=0;j<4;j++)add(new T.CylinderGeometry(.96,.87,1.44,small?5:7).translate(x+sx*1.23,-4.45-j*1.48,z+sz*1.97),j===1?0x315e91:0xeedaad);
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86});
 mat.customProgramCacheKey=()=> 'david-cords332';
 mat.onBeforeCompile=s=>{
   s.uniforms.flow=flow;
   s.vertexShader='uniform vec3 flow;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float freeEnd=pow(clamp(-position.y*.043,0.,1.),1.6);
     float swing=flow.y+sign(position.x)*1.45+position.z*.052;
     transformed.z+=freeEnd*(flow.x*(5.*sin(swing)-4.)+.84*sin(flow.z*2.6+position.x));
     transformed.x+=freeEnd*(flow.x*(2.4*sin(swing*.5)+sign(position.x)*1.7)+.48*sin(flow.z*3.+position.z));
     transformed.y+=freeEnd*flow.x*(1.6+1.48*cos(swing));
   `);
 };
 const mesh=new T.Mesh(mergeGeometries(parts),mat);
 mesh.name='Four woven corners';mesh.frustumCulled=false;mesh.receiveShadow=true;
 root.updateWorldMatrix(true,false);hip.updateWorldMatrix(true,false);
 mesh.matrix.copy(hip.matrixWorld).invert().multiply(root.matrixWorld);
 mesh.matrixAutoUpdate=false;hip.add(mesh);
 return mesh;
}

// Closed, continuous heel, arch, instep and ankle. Only toes use separate caps.
export function barefoot(side,small){
 const rings=[
  [.07, 2.7, 4.7, 8.2],[.48, 2.8, 5.7, 9.55],[1.7,3.2,6.11,10.5],
  [3.3,3.1,6.37,10.63],[4.6,2.78,6.24,9.9],[5.7,1.56,5.92,8.9],
  [7.9,.22,5.43,7.1],[10.8,-.21,5.21,6.04],[12.3,-.23,5.37,6.03],
  [14.4,-.48,5.43,6.11],[17,-.53,5.54,6.15],[21,-.52,5.68,6.22],[24,-.5,3.64,4.71]
 ];
 const pos=[],index=[],segments=small?12:20;
 rings.forEach(([y,center,width,length],i)=>{
   for(let j=0;j<segments;j++){
     const a=j*Math.PI*2/segments,u=Math.sin(a),v=Math.cos(a);
     const arch=.86*Math.max(0,-u)*bell(y-1,1.55)*bell(v, .42);
     const midline=-.88-1.02*smooth(y,4,13);
     pos.push(side*(midline+width*u*(.95+.13*v)),y+arch,center+length*v);
     if(!i)continue;
     const a0=i*segments+j,b0=i*segments+(j+1)%segments;
     index.push(a0-segments,b0-segments,a0,a0,b0-segments,b0);
   }
 });
 const top=(rings.length-1)*segments;
 for(let k=1;k<segments-1;k++)index.push(0,k+1,k,top,top+k,top+k+1);
 if(side<0)index.reverse();
 const skin=new T.BufferGeometry();
 skin.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 skin.setIndex(index);skin.computeVertexNormals();
 const parts=[skin];
 for(let k=0;k<5;k++){
   const toe=new T.SphereGeometry(1,small?8:12,small?6:8);
   toe.deleteAttribute('uv');
   toe.scale(1.73-.145*k,2.11-.139*k,3.93-.28*k).rotateY(side*(k-1.6)*.068);
   toe.translate(side*(k*2.61-6.07),2.22-.116*k,13.15-k*.55);
   parts.push(toe);
 }
 return mergeGeometries(parts);
}
