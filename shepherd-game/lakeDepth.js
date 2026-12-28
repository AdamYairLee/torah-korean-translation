import * as T from './three.module.js';
import {seed} from './limestone.js?v=3.4.0';
import {surface} from './kinneret.js?v=3.42.0';
import {school} from './lakeFish.js?v=3.42.0';
import {currents} from './hydrology.js?v=3.33.0';
const {min,max,sin,cos,floor,PI}=Math;

// Keep caustics in the existing north material rather than drawing a second bottom.
export function lakeLight(land){
 const data={value:new T.Vector2()},compile=land.onBeforeCompile,key=land.customProgramCacheKey();
 land.customProgramCacheKey=()=>key+'-lake-light-342';
 land.onBeforeCompile=function(q,r){
  compile.call(this,q,r);
  q.uniforms.waterClock=data;
  q.fragmentShader='uniform vec2 waterClock;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
    if(waterClock.y>0. && strataPos.y<${surface.toFixed(2)}){
      float d=${surface.toFixed(2)}-strataPos.y;
      vec2 v=strataPos.xz*.114;
      float t=waterClock.x;
      v+=.73*sin(v.yx*1.3+t)+.31*cos(v.yx*1.8-t);
      v+=.32*sin(2.7*v.yx-.43*t);
      float ca=abs(sin(v.x+.84*t)+cos(v.y-.6*t)+.46*cos(v.x+v.y+t));
      ca=min(ca,abs(sin(v.y*1.51+v.x+.28*t)+cos(v.x*1.79-.4*t))+.08);
      float band=1.-smoothstep(.018,.23+fwidth(ca)*.6,ca);
      float dim=exp(-d*.004);
      outgoingLight*=vec3(.38,.79,.75)*dim;
      outgoingLight+=waterClock.y*dim*(vec3(.024,.054,.045)+vec3(.13,.21,.18)*band*.43);
    }
    #include <opaque_fragment>`);
 };
 return data;
}
function bottomPlants(){
 const p=[],col=[],idx=[];
 for(let j=0;j<7;j++){
  const a=j*2.4,b=p.length/3;
  for(let i=0;i<=4;i++){
   const v=i*.25,dy=v*(1.1-.062*j),lean=v*v*(.32+.06*j);
   for(const s of [-1,1]){
    const w=s*(.06-.056*v*v);
    p.push(cos(a)*lean+sin(a)*w+.1*sin(6*v),dy,sin(a)*lean-cos(a)*w);
    col.push(.04+.16*v,.09+.31*v,.027+.084*v);
   }
   if(i){const k=b+2*i;idx.push(k-2,k,k+1,k-2,k+1,k-1)}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
 return geo;
}
// One small camera-centred light volume replaces the sky and above-water
// reflection shader only while the eye is below the waterline.
export function diveView(scene,mobile,ground,clock){
 const root=new T.Group();scene.add(root);root.visible=false;
 const optics=new T.Vector4(),surfaceRipple=currents(mobile);
 const dome=new T.Mesh(new T.SphereGeometry(395,18,10),new T.ShaderMaterial({
  side:T.BackSide,uniforms:{optics:{value:optics},flow:{value:surfaceRipple}},
  vertexShader:`varying vec3 dir; void main(){dir=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec4 optics;uniform sampler2D flow;varying vec3 dir;
   void main(){
    vec3 v=normalize(dir);
    float t=optics.x,lit=optics.y,depth=optics.z;
    vec2 uv=(cameraPosition.xz+v.xz*depth/max(.08,v.y))*.00195;
    vec2 ripple=texture2D(flow,uv+vec2(.01,.016)*t).rg-.5;
    ripple+=.52*(texture2D(flow,uv.yx*1.92-.013*t).rg-.5);
    float tilt=v.y+.08*ripple.x;
    float sky=smoothstep(.018,.56,tilt);
    float line=v.x*.85+v.z*.46+v.y*.23;
    float rays=pow(.5+.5*sin(27.*line+t*.24+1.8*sin(line*14.-.41*t)+.014*cameraPosition.x),5.);
    vec3 c=vec3(.014,.094,.118)+vec3(.04,.31,.34)*sky*(1.+ripple.y*1.2);
    c+=vec3(.065,.16,.14)*rays*smoothstep(-.2,.38,v.y);
    c+=vec3(.18,.31,.25)*smoothstep(.58,.85,tilt);
    gl_FragColor=vec4(c*(.052+lit*exp(-depth*.004)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }));
 root.add(dome);
 const random=seed(8952),o=new T.Object3D(),tint=new T.Color();
 const stoneCount=mobile?97:165,plantCount=mobile?27:56;
 const pebble=new T.IcosahedronGeometry(1,1),pos=pebble.attributes.position;
 const colors=[];
 for(let k=0;k<pos.count;k++){
  const x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k),r=1+.16*sin(14*x+3*y)*cos(6*z);
  pos.setXYZ(k,x*r,y*r+.16*x+.06*z,z*r);
  const light=.53+.34*y+.12*sin(x*17+z*8);
  colors.push(light*.86,light,light*.96);
 }
 pebble.setAttribute('color',new T.Float32BufferAttribute(colors,3));pebble.computeVertexNormals();
 const rocks=new T.InstancedMesh(pebble,new T.MeshStandardMaterial({vertexColors:true,roughness:.75}),stoneCount);
 const weeds=new T.InstancedMesh(bottomPlants(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),plantCount);
 const group=school(true,mobile?6:11),particles=[];
 for(let i=0;i<(mobile?104:245);i++)particles.push((random()-.5)*300,(random()-.5)*185,(random()-.5)*300);
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(particles,3)),
  new T.PointsMaterial({color:0xb5e1d7,transparent:true,opacity:.34,depthWrite:false,size:.43}));
 for(const m of [rocks,weeds,group,dust]){m.frustumCulled=false;root.add(m)}
 let cellX=Infinity,cellZ=Infinity;
 function bed(eye){
  const a=floor(eye.x/82),b=floor(eye.z/82);if(cellX===a&&cellZ===b)return;
  cellX=a;cellZ=b;
  for(const m of [rocks,weeds]){
   const plant=m===weeds,count=plant?plantCount:stoneCount;
   m.count=0;
   for(let j=0;j<count;j++){
    const u=a+j%5-2,v=b+floor(j/5)%5-2,r=seed((u*178627)^(v*328721)^(floor(j/25)*903787)^(plant?871:621));
    const x=(u+r())*82,z=(v+r())*82,y=ground(x,z);
    if(y>surface-21||plant&&y<surface-181)continue;
    const size=plant?9+14*r():1.6+10*r()**4;
    o.position.set(x,y-(plant?2.8:.45),z);o.rotation.set(0,r()*PI*2,plant?0:r()*.38-.19);
    o.scale.set(size,plant?size:size*(.26+.37*r()),size*(.41+.48*r()));o.updateMatrix();
    m.setMatrixAt(m.count,o.matrix);
    m.setColorAt(m.count++,plant?tint.setScalar(.65+.54*r()):tint.setHex([0x747562,0x626455,0x99947d,0x686556][j%4]));
   }
   m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
  }
 }
 function draw(camera,mt,paint){
  const eye=camera.position,hero=mt.player.position,t=mt.swim.phase*.31,lit=.08+.92*(mt.sunAmount??1);
  root.visible=true;bed(eye);
  dome.position.copy(eye);optics.set(t,lit,surface-eye.y,0);clock.value.set(t,lit);
  dust.position.set(floor(eye.x/70)*70,eye.y+5*sin(t*.28),floor(eye.z/70)*70);
  dust.material.opacity=.08+lit*.27;
  // Fish keep moving through a bounded patch. Clamp each to the local sloping bed.
  group.count=0;
  for(let j=0;j<(mobile?6:11);j++){
   const a=t*.43+j*.108,rx=56+48*sin(j*14),rz=71+19*cos(8*j);
   const x=hero.x+rx*cos(a),z=hero.z+rz*sin(a),h=ground(x,z);
   if(h>surface-28)continue;
   o.position.set(x,min(surface-15,max(h+13,hero.y+17+sin(7*j+t)*12)),z);
   o.rotation.set(0,Math.atan2(-rz*cos(a),-rx*sin(a))+.14*sin(t*7+j),.08*sin(a*4));
   o.scale.setScalar(.53+.27*cos(j*13));o.updateMatrix();group.setMatrixAt(group.count++,o.matrix);
  }
  group.instanceMatrix.needsUpdate=true;
  const fog=scene.fog,water=mt.east.water,col=fog.color.getHex(),density=fog.density,far=camera.far,oldWater=water.visible;
  water.visible=false;fog.color.setRGB(.014,.094,.118).multiplyScalar(.052+lit*Math.exp((eye.y-surface)*.004));fog.density=.0069;
  camera.far=min(425,far);camera.updateProjectionMatrix();
  try{paint()}finally{
   root.visible=false;water.visible=oldWater;clock.value.y=0;fog.color.setHex(col);fog.density=density;
   camera.far=far;camera.updateProjectionMatrix();
  }
 }
 return draw;
}
