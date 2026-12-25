import * as T from './three.module.js';

// Slopes from a periodic height field. One mip chain shared by every water body.
const maps=new Map();
export function currents(mobile){
 if(maps.has(mobile))return maps.get(mobile);
 const n=mobile?128:256,p=new Uint8Array(2*n*n),h=new Float32Array(n*n);
 const tau=Math.PI*2;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=tau*i/n,y=tau*j/n,a=x+.16*Math.cos(3*y+x),b=y+.12*Math.sin(2*x-y);
   h[j*n+i]=Math.sin(4*a+7*b)+.6*Math.sin(8*a-3*b)+.43*Math.sin(13*b+2*x)+.22*Math.cos(16*a+17*b)+.1*Math.sin(31*b-15*x);
 }
 const encode=t=>Math.max(0,Math.min(255,128+t*n*.53));
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const k=j*n+i;
   p[2*k]=encode(h[j*n+(i+1)%n]-h[j*n+(i+n-1)%n]);
   p[2*k+1]=encode(h[(j+1)%n*n+i]-h[(j+n-1)%n*n+i]);
 }
 const m=new T.DataTexture(p,n,n,T.RGFormat);
 m.wrapS=m.wrapT=T.RepeatWrapping;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;
 m.generateMipmaps=true;m.needsUpdate=true;maps.set(mobile,m);return m;
}

// One reusable water sheet over the measured lip of the imported trough.
// Keep the last sip alive while the animal raises its head.
export function trough(holder,world,mobile){
 const mat=new T.MeshStandardMaterial({color:0x32767a,roughness:.16,metalness:0,transparent:true,opacity:.79,depthWrite:false});
 const sip=new T.Vector4(0,0,10,0),clock={value:0};
 mat.onBeforeCompile=q=>{
   Object.assign(q.uniforms,{sip:{value:sip},waveTime:clock,slopeMap:{value:currents(mobile)}});
   q.vertexShader='varying vec2 localWater;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalWater=position.xz;');
   q.fragmentShader='varying vec2 localWater; uniform float waveTime; uniform vec4 sip; uniform sampler2D slopeMap;\n'+q.fragmentShader.replace('#include <normal_fragment_maps>',`
     vec2 st=localWater,delta=st-sip.xy;
     float radius=length(delta);
     float ring=sin(radius*1.79-sip.z*15.)*smoothstep(-1.,2.,sip.z*21.-radius)*sip.w*exp(-.074*radius);
     vec2 slope=.13*(texture2D(slopeMap,st*.018+vec2(.009,.027)*waveTime).rg-.5)+.27*ring*delta/max(.1,radius);
     normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
     diffuseColor.rgb+=.16*max(0.,ring);
   `).replace('#include <opaque_fragment>',`
     outgoingLight+=vec3(.32,.44,.47)*(.19*abs(ring)+.53*pow(1.-abs(dot(normal,normalize(vViewPosition))),4.));
     #include <opaque_fragment>`);
 };
 const geometry=new T.PlaneGeometry(50,20.6,12,4).rotateX(-Math.PI/2);
 const pos=geometry.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)*(1-.25*(pos.getX(i)/25)**8));
 const sheet=new T.Mesh(geometry,mat);sheet.name='Drinking water';sheet.position.y=16.28;
 sheet.receiveShadow=true;sheet.renderOrder=3;holder.add(sheet);
 const point=new T.Vector3(),center=new T.Vector3();let next=0,last=-10,origin=0;
 sheet.onBeforeRender=()=>{
   const t=clock.value=performance.now()/1000;
   if(t>=next){
     next=t+.1;center.setFromMatrixPosition(sheet.matrixWorld);
     for(const animal of world.sheep){
       if(!animal.visible||animal.userData.feeding!=='water'||animal.position.distanceToSquared(center)>75**2)continue;
       point.copy(animal.position);sheet.worldToLocal(point);
       if(t-last>.76||t-origin>=1.43){
         const scale=1/Math.max(1,Math.abs(point.x)/22,Math.abs(point.z)/8);
         sip.x=point.x*scale;sip.y=point.z*scale;
         origin=t;
       }
       last=t;break;
     }
   }
   sip.z=t-origin;sip.w=Math.max(0,1-(t-last)*1.7)*(1-T.MathUtils.smoothstep(sip.z,1.05,1.43));
 };
 return sheet;
}
