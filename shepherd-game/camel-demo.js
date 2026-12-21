import * as T from './three.module.js';
import {OrbitControls} from './OrbitControls.js';
import {CamelRig} from './CamelRig.js?v=3.20.0';
const el=id=>document.getElementById(id),viewport=el('view');
const mobile=matchMedia('(pointer: coarse)').matches;
const renderer=new T.WebGLRenderer({antialias:!mobile,alpha:true});
viewport.append(renderer.domElement);
renderer.setPixelRatio(Math.min(mobile?1.4:2,devicePixelRatio));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.04,160);
scene.fog=new T.FogExp2(0xead7b5,.031);
const orbit=new OrbitControls(camera,renderer.domElement);
orbit.enableDamping=true;orbit.enablePan=false;orbit.minDistance=.68;orbit.maxDistance=16;orbit.maxPolarAngle=1.64;
const rig=new CamelRig({mobile}),axes=new T.AxesHelper(.47),sun=new T.DirectionalLight(0xffebc6,2.62);
rig.saddleSocket.add(axes);
rig.traverse(m=>{if(m.isMesh)m.castShadow=true});
scene.add(rig,sun,sun.target,new T.HemisphereLight(0xfff9ee,0xe3bb87,1.6));
sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?512:1024);sun.shadow.normalBias=.008;
Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.5,far:20});sun.shadow.camera.updateProjectionMatrix();
let rolling=true;
const {sin,cos}=Math;
function land(x,z){return rolling?.41*sin(x*.62+z*.17)+.21*sin(z*1.4-.5*x)+.054*sin(x*2+z)*cos(z*1.7):0}
const geo=new T.PlaneGeometry(88,88,mobile?168:256,mobile?168:256).rotateX(-Math.PI/2);
const ground=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));ground.receiveShadow=true;
const p=geo.attributes.position,c=new T.Color(),tint=new T.BufferAttribute(new Float32Array(p.count*3),3);
geo.setAttribute('color',tint);
for(let i=0;i<p.count;i++){
 const x=p.getX(i),z=p.getZ(i);
 c.setHex(0xba945f).multiplyScalar(1+.09*sin(1.8*x+cos(z))+.045*sin(4*x+3*z)+Math.random()*.09);
 tint.setXYZ(i,c.r,c.g,c.b);
}
const stones=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xb59975}),mobile?600:1250);
const pebble=new T.Object3D(),scatter=Array.from({length:stones.count},()=>[Math.random()*86-43,Math.random()*86-43,.016+Math.random()**4*.087]);
scene.add(ground,stones);
function shapeGround(){
 rolling=el('terrain').checked;
 for(let i=0;i<p.count;i++)p.setY(i,land(p.getX(i),p.getZ(i)));
 p.needsUpdate=true;geo.computeVertexNormals();
 scatter.forEach(([x,z,s],i)=>{
   pebble.position.set(x,land(x,z),z);pebble.rotation.set(.2,i*1.89,.1);pebble.scale.set(s*1.6,s*.56,s);
   pebble.updateMatrix();stones.setMatrixAt(i,pebble.matrix);
 });
 stones.instanceMatrix.needsUpdate=true;rig.resetContacts();
}
el('terrain').onchange=shapeGround;
const values={},ranges=[];
function slider(group,id,title,limit){
 const row=document.createElement('label'),bar=document.createElement('input'),out=document.createElement('output');
 bar.type='range';bar.min=-limit;bar.max=limit;bar.value=0;
 bar.oninput=()=>{values[id]=T.MathUtils.degToRad(+bar.value);out.value=bar.value+'°';if(group==='joints')el('manual').checked=true};
 row.append(title,bar,out);el(group).append(row);ranges.push(bar);
}
for(const s of [['yaw','고개 돌리기',60],['pitch','고개 들기',34],['jaw','턱',14],['ear','귀',42],['lean','몸통 앞뒤',17],['roll','몸통 좌우',16],['tail','꼬리',60]])slider('pose',...s);
for(const s of [['upper','윗다리',65],['lower','아랫다리',85],['foot','발목',70]])slider('joints',...s);
const keys=new Set(),modes=[...document.querySelectorAll('[data-speed]')];
let auto=0,velocity=0;
function select(v){auto=v;for(const b of modes)b.setAttribute('aria-pressed',+b.dataset.speed===v)}
for(const b of modes)b.onclick=()=>select(+b.dataset.speed);
const codes=['KeyW','KeyA','KeyS','KeyD','Space'];
addEventListener('keydown',e=>{
 if(!codes.includes(e.code)||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.code==='Space'&&e.target.matches('summary,select,input[type=checkbox]'))return;
 e.preventDefault();if(e.code==='KeyW'||e.code==='KeyS')select(0);keys.add(e.code);
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(/Key[WS]/.test(b.dataset.key))select(0);keys.add(b.dataset.key)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.key);
}
const target=new T.Vector3(),delta=new T.Vector3();
function resize(){
 const {clientWidth:w,clientHeight:h}=viewport;
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
}
new ResizeObserver(resize).observe(viewport);resize();
function reset(){
 keys.clear();velocity=0;select(0);
 for(const bar of ranges){bar.value=0;bar.oninput()}
 el('terrain').checked=el('ik').checked=true;el('manual').checked=el('seat').checked=false;
 shapeGround();rig.position.set(0,0,0);rig.rotation.y=0;rig.phase=rig.clock=rig.gallop=0;
 target.set(.23,1.23,0);orbit.target.copy(target);
 camera.position.set(2.42,1.77,5.65).sub(target).multiplyScalar(Math.max(1,1.34/camera.aspect)).add(target);
 orbit.update();
}
el('reset').onclick=reset;reset();
let last=performance.now(),readout=-1;
function frame(now){
 const dt=Math.max(0,Math.min(.05,(now-last)*.001));last=now;
 const turn=(+keys.has('KeyA')-keys.has('KeyD'))*1.57;
 const intent=keys.has('KeyW')?(keys.has('Space')?12:2):keys.has('KeyS')?-1.6:auto;
 velocity+=(intent-velocity)*(1-Math.exp(-dt*8));if(Math.abs(velocity)<.01)velocity=0;
 rig.rotation.y+=turn*dt;
 const a=rig.rotation.y,pos=rig.position;
 if(Math.hypot(pos.x+velocity*dt*cos(a),pos.z-velocity*dt*sin(a))>35){
   select(0);velocity=0;
 }
 pos.x+=velocity*dt*cos(a);pos.z-=velocity*dt*sin(a);pos.y=land(pos.x,pos.z);
 rig.ik=el('ik').checked;axes.visible=el('seat').checked;
 rig.setHeadLookAt(values.yaw,values.pitch).setBodyLean(values.lean,values.roll);
 rig.updateProceduralGait(velocity,turn,dt,land);
 rig.jaw.rotation.z-=values.jaw;rig.tail.rotation.x+=values.tail;
 rig.ears[0].rotation.x-=values.ear;rig.ears[1].rotation.x+=values.ear;
 if(el('manual').checked)rig.setLegAngles(el('leg').value,values.upper,values.lower,values.foot);
 sun.target.position.copy(pos);sun.position.set(4,6,3).add(pos);
 target.set(pos.x+.23*cos(a),pos.y+1.23,pos.z-.23*sin(a));
 delta.subVectors(target,orbit.target);camera.position.add(delta);orbit.target.copy(target);
 orbit.update();renderer.render(scene,camera);
 if(now-readout>120){
   el('info').textContent=(velocity<0?'후진':velocity===0?'정지':rig.gallop>.5?'달리기':'걷기')+'　'+Math.abs(velocity).toFixed(1)+' m/s';
   readout=now;
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
