import * as T from "./three.module.js";
// The painted surface is the in-engine sunrise shot. Its depth grid comes
// from the same camera's depth pass. Both are discarded before play.
const root=document.querySelector('#titleScreen'),host=root.querySelector('.title-bg');
const title=root.querySelector('h1');
// Original hand-drawn contours. Units are shared by the bevelled 3D sign,
// the no-WebGL fallback and the loading screen. Each counter is a hole.
function brand(lang){
 const outlines=[];
 let x=0,y=0,k=1,width=0,tilt=0;
 function cut(...paths){
   outlines.push(paths.map(d=>{
     const coords=d.match(/-?[\d.]+|Q|C/g),path=[];
     for(let i=0;i<coords.length;){
       const n=coords[i]==='Q'?4:coords[i]==='C'?6:2;
       if(n!==2)i++;
       const p=[];
       for(let j=0;j<n;j+=2){
         const u=+coords[i++],v=+coords[i++];
         p.push(x+k*(u+tilt*(100-v)),y+k*v);
       }
       path.push(p);
     }
     return path;
   }));
 }
 const next=(w,dy=0,scale=1)=>{x+=w;y=dy;k=scale};
 if(lang==='ko'){
   tilt=.061;
   cut('0 28 C0 -6 56 -10 56 24 C56 57 0 62 0 28','17 28 C17 44 39 39 39 24 C39 10 17 13 17 28');
   cut('61 2 82 -4 81 10 99 6 95 21 80 23 80 31 97 27 95 42 79 44 78 51 61 54 64 9');
   cut('13 79 C13 48 85 41 85 72 C85 105 13 112 13 79','32 78 C32 92 66 86 66 74 C66 61 32 65 32 78');
   next(103,7,.94);
   cut('0 11 26 8 24 24 15 26 14 68 26 65 24 80 1 86');
   cut('29 9 54 5 54 21 43 23 42 64 55 60 54 76 28 82');
   cut('57 4 74 0 73 34 81 33 82 0 99 -5 96 95 78 99 80 49 73 50 72 89 57 94');
   next(100,5,.93);
   cut('11 2 87 0 84 24 31 25 31 30 89 29 86 39 13 41 13 17 67 16 67 11 15 13');
   cut('1 46 99 43 96 54 0 57');
   cut('10 61 86 58 85 82 29 83 29 88 90 85 87 97 10 99 11 75 67 74 67 69 13 71');
   next(119,-1,1.04);
   cut('1 13 59 6 56 23 42 25 38 43 Q42 54 63 69 52 84 Q34 74 28 61 Q16 80 -2 89 -5 72 Q17 55 21 27 4 30');
   cut('65 5 86 -2 84 94 64 101 68 17');
   next(98,6,.97);
   cut('0 9 55 4 Q56 63 15 92 1 81 Q22 61 29 46 1 51 3 34 35 31 36 22 2 26');
   cut('75 1 95 -4 93 97 73 102 75 62 51 65 55 50 75 46 76 36 56 38 58 22 76 19');
   next(103,-1,1.06);
   cut('1 10 54 6 52 51 19 55 18 73 61 64 57 81 1 93 1 41 34 37 35 24 4 28');
   cut('63 4 84 -2 82 37 100 32 97 51 81 54 80 96 60 102 65 14');
   width=622;
 }else if(lang==='he'){
   // Visual order from the left edge. The accessible heading remains RTL.
   tilt=-.035;
   cut('2 18 9 2 24 12 24 112 5 118 5 25');
   next(36);
   cut('0 14 6 -2 Q25 15 39 37 48 24 44 8 64 -1 Q69 26 49 49 71 78 55 91 25 48 Q16 67 23 82 2 89 Q-3 62 15 35');
   next(76);
   cut('1 16 8 -1 Q22 10 31 33 Q43 25 41 7 61 1 Q66 26 41 44 60 66 65 73 60 87 0 87 6 69 38 69');
   next(72);
   cut('2 18 8 -2 62 4 66 10 65 85 45 90 46 23');
   cut('5 40 24 33 23 84 4 90');
   next(100);
   cut('0 -16 21 -22 21 4 61 4 57 33 Q51 65 17 90 4 74 Q34 55 38 23 0 23');
   next(70);
   cut('4 12 22 -1 36 60 Q50 43 47 9 68 0 Q76 65 4 98 -2 79 18 70');
   next(100);
   cut('0 16 7 -2 48 3 Q62 5 62 25 61 86 40 91 41 30 Q42 23 35 22');
   next(71);
   cut('1 18 8 -2 23 7 22 86 2 91 4 23');
   next(38);
   cut('2 12 17 -1 24 11 Q38 -4 56 4 Q72 9 71 32 69 87 31 87 34 69 50 68 51 30 Q48 13 33 28 26 84 5 90 15 34');
   next(78);
   cut('1 9 19 -1 24 46 Q35 33 32 7 51 0 Q55 37 27 59 30 69 35 70 Q67 60 65 7 85 0 Q88 81 15 91');
   width=729;
 }else{
   tilt=.05;
   const P=()=>cut('0 3 35 1 Q62 1 62 29 Q62 56 22 58 23 86 0 91','22 18 22 42 Q42 41 42 29 42 16 22 18');
   const O=()=>cut('0 45 Q0 0 35 0 Q69 0 69 43 Q69 88 33 90 Q0 90 0 45','22 44 Q22 75 34 73 Q47 73 47 43 Q47 16 34 17 Q22 17 22 44');
   const T=()=>cut('0 4 66 1 62 22 44 21 43 87 20 91 22 22 3 24');
   const E=()=>cut('1 3 58 1 54 20 23 20 23 35 51 33 49 50 23 51 23 70 59 66 55 87 1 89');
   const C=()=>cut('60 6 56 27 C15 -4 5 93 61 64 56 85 C-19 117 -16 -25 60 6');
   P();next(69);P();cut('23 53 44 46 69 89 43 87');next(69);O();next(73);T();next(70);E();next(64);C();next(63);T();
   next(81,26,.45);T();next(32,26,.45);cut('0 0 22 0 22 34 43 34 43 0 65 0 65 88 43 88 43 53 22 53 22 88 0 88');
   next(33,26,.45);E();next(45,-4,1.07);
   cut('0 3 60 1 58 20 23 21 23 38 52 36 51 53 22 54 23 87 0 92');
   next(70,-4,1.07);cut('0 3 22 0 22 69 57 66 54 87 0 89');
   next(62,-4,1.07);O();next(78,-4,1.07);C();next(71,-4,1.07);
   cut('1 3 22 0 22 35 44 2 69 0 39 41 69 87 43 90 22 54 22 87 0 91');
   width=940;
 }
 // A ram in symmetry, curled horns and a split muzzle.
 tilt=0;k=lang==='en'?1.21:1.07;x=-134*k;y=-7;
 cut('39 40 Q59 25 79 40 74 61 67 88 59 93 51 88 44 65','47 52 56 57 55 64 48 60','71 52 62 57 63 64 70 60','54 79 64 79 59 85');
 cut('48 26 C25 -1 -11 32 6 59 C12 72 32 74 38 58 Q23 67 17 54 C10 38 27 21 40 32');
 cut('70 26 C93 -1 129 32 112 59 C106 72 86 74 80 58 Q95 67 101 54 C108 38 91 21 78 32');
 cut('38 41 Q25 35 22 49 41 57');cut('80 41 Q93 35 96 49 77 57');
 cut('59 2 69 15 59 27 49 15');
 const w=width;x=0;y=lang==='he'?116:lang==='en'?105:116;k=1;
 cut('0 5 '+(w*.45)+' 0 '+(w*.47)+' 5 '+(w*.45)+' 9');
 cut(w+' 5 '+(w*.55)+' 0 '+(w*.53)+' 5 '+(w*.55)+' 9');
 x=w/2;cut('-14 5 0 -3 14 5 0 13');
 return outlines;
}
const marks={};
function engraving(lang){return marks[lang]??=brand(lang)}
function extrude(lang){
 const shapes=engraving(lang).map(paths=>{
   const [outer,...holes]=paths.map((commands,index)=>{
     const path=index?new T.Path():new T.Shape();
     for(const [i,pts] of commands.entries()){
       const a=pts.map((n,j)=>j%2?-n:n);
       const op=i===0?'moveTo':pts.length===2?'lineTo':pts.length===4?'quadraticCurveTo':'bezierCurveTo';
       path[op](...a);
     }
     path.closePath();return path;
   });
   outer.holes=holes;return outer;
 });
 const g=new T.ExtrudeGeometry(shapes,{depth:7.8,bevelSegments:2,steps:1,bevelSize:.83,bevelThickness:1.4,curveSegments:8});
 g.clearGroups();g.center();g.computeBoundingBox();
 const p=g.attributes.position,colors=new Float32Array(p.count*3),c=new T.Color();
 for(let i=0;i<p.count;i++){
   const h=p.getY(i),z=p.getZ(i);
   c.setHex(z<3.9?0x713412:h< -42?0xe9ac47:0xc87123);
   if(z>=3.9)c.lerp(ivory,T.MathUtils.clamp(.38+h/100,0,1));
   c.toArray(colors,i*3);
 }
 g.setAttribute("color",new T.BufferAttribute(colors,3));return g;
}
const ivory=new T.Color(0xfff1c4);
function stamp(lang){
 const paths=engraving(lang).map(c=>'<path d="'+c.map(arr=>arr.map((a,i)=>(!i?'M':a.length===2?'L':a.length===4?'Q':'C')+a.join(' ')).join('')+'Z').join('')+'"/>').join('');
 const box=lang==='en'?'-167 -14 1120 147':lang==='he'?'-155 -30 902 177':'-155 -10 795 155';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#fff5d7"/><stop offset=".49" stop-color="#ffd790"/><stop offset=".92" stop-color="#eea349"/></linearGradient><g id="a" fill-rule="evenodd">'+paths+'</g></defs><use href="#a" y="5" fill="#73350f" stroke="#4a230e" stroke-width="3"/><use href="#a" fill="url(#g)" stroke="#ffe2a4" stroke-width=".75"/></svg>';
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}
function imprint(){
 const lang=document.documentElement.lang||'en';
 document.documentElement.style?.setProperty('--flock-mark',stamp(lang));
 document.documentElement.classList?.add('branded');
}
imprint();
new MutationObserver(imprint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
function start(){
 const mobile=matchMedia('(pointer:coarse)').matches,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,3000);
 cam.position.z=1400;
 const g=new T.PlaneGeometry(1,1,112,63),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,depth.charCodeAt(i)/255);
 const loader=new T.TextureLoader();
 let ended=false,id=0,w,h,lang,tx=0,ty=0,last=0,timer;
 const bg=loader.load('./assets/ui/dawn.webp',()=>{if(!ended)resize()});bg.colorSpace=T.SRGBColorSpace;
 const ground=new T.Mesh(g,new T.ShaderMaterial({
  uniforms:{photo:{value:bg},screen:{value:new T.Vector2()}},
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D photo;uniform vec2 screen;varying vec2 st;
   void main(){
    vec2 uv=gl_FragCoord.xy/screen;
    vec3 src=texture2D(photo,st).rgb;
    float shade=smoothstep(.01,.68,uv.x)*.94+.045;
    src=mix(vec3(.009,.005,.003),src,shade)*(.76+.37*smoothstep(0.,.23,uv.y));
    src+=vec3(.09,.053,.014)*pow(max(0.,1.-distance(st,vec2(.55,.91))),5.);
    gl_FragColor=vec4(src,1.);
    #include <colorspace_fragment>
   }`
 }));
 const text=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.14}));
 const backing=new T.Mesh(text.geometry,new T.MeshBasicMaterial({color:0x331b0c,transparent:true,opacity:.74}));
 scene.add(backing);
 const sun=new T.DirectionalLight(0xfff7e8,2.25);sun.position.set(-.3,.67,1);
 scene.add(ground,text,sun,new T.HemisphereLight(0xfff9e3,0xe59550,1.62));
 const render=()=>{
   if(ended)return;
   backing.geometry=text.geometry;backing.rotation.copy(text.rotation);
   backing.position.copy(text.position);backing.position.y-=3*text.scale.x;
   backing.position.z-=16*text.scale.x;backing.scale.copy(text.scale);
   renderer.render(scene,cam);
 };
 function resize(){
  if(ended)return;
  const r=title.getBoundingClientRect();w=host.clientWidth;h=host.clientHeight;
  if(!w||!h||!r.width)return;
  const name=document.documentElement.lang||'en';
  if(name!==lang){lang=name;text.geometry.dispose();text.geometry=extrude(lang)}
  const size=text.geometry.boundingBox.getSize(new T.Vector3());
  const s=Math.min(r.width*.965/size.x,r.height*.91/size.y);
  text.scale.setScalar(s);
  text.position.set(r.x+(name==='he'?r.width-size.x*s*.5:size.x*s*.5)-w/2,h/2-r.y-r.height*.48,120);
  text.rotation.set(.26,-.065,.015);
  ground.scale.set(Math.max(w,h*16/9)*1.035,Math.max(h,w*9/16)*1.035,1);
  ground.position.set((w-ground.scale.x)*.21,0,-300);
  cam.left=-w*.5;cam.right=w*.5;cam.top=h*.5;cam.bottom=-h*.5;cam.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.25:1.55,2000/w));
  renderer.setSize(w,h,false);renderer.getDrawingBufferSize(ground.material.uniforms.screen.value);
  render();
  if(!renderer.domElement.parentElement)host.appendChild(renderer.domElement);
  root.querySelector('.title-wrap').classList.add('title-3d');
 }
 function point(e){
  if(ended||still||mobile||!w||e.timeStamp-last<40)return;
  last=e.timeStamp;tx=e.clientX/w-.5;ty=e.clientY/h-.5;
  ground.rotation.y=tx*.012;ground.rotation.x=ty*.009;
  ground.scale.z=190;
  text.rotation.set(.26+ty*.12,-.065+tx*.12,.015);
  sun.position.x=tx-.28;cancelAnimationFrame(id);id=requestAnimationFrame(render);
 }
 function end(){
  if(ended)return;ended=true;clearTimeout(timer);
  cancelAnimationFrame(id);observer.disconnect();language.disconnect();
  window.removeEventListener('resize',resize);root.removeEventListener('pointermove',point);
  for(const m of [text,ground]){m.geometry.dispose();m.material.dispose()}
  backing.material.dispose();bg.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
 }
 const observer=new MutationObserver(()=>{if(!root.classList.contains('active'))end()});
 observer.observe(root,{attributes:true,attributeFilter:['class']});
 const language=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(resize,0)});
 language.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 root.addEventListener('pointermove',point);window.addEventListener('resize',resize);
 resize();
}
const depth=atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEwAAAAAAAAAUVEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATQBOVk1NAABQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVFRPTwAAAFJQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEoAAAAAAFNSTVMAAE8AUgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExTAE5VVE4AAFJQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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dHSxs7W2t7i4t7e0s66QkJGRkZAgICAgICEhISEhISEhISEhISEhISEhIiJKS0xNTk9PUFF5eXx6eXiHiouKiYiFhIODg4KBgKanqqqqqainpaWkoJ+dmW5vfnF1c3iodXZ3q62vsLGytKywkpSWeHh4d7GztLW3uLi4t7S0rqyRkZGSkCIiIiIiIiIiIiIiIiIiIiIiIiIiIiNKS017fHt6UVF6e3t8fX16h4qMi4uKiYiHhoWFg4KBpqepqqqpqaimpqWioJ+ccXNzfnV2eKh4eaerra+xsrK0sY+SlJZ9fHx8sLO0tLe4uLi4s7KtkJCRkpKQIyMjIyMjIyMjIyMjIyMjIyMjIyNIS0x8fH19fHx8fH19fH19e3qLjY2NjIyKiYmIhoaFgoGlpqmqqqqpqaampaOgn511dnd4eXp7qH1+p6uusLGys7OykJKUl4GAgICys7S0trm5ubeyrqyPkZGSko8jIyMjIyQkJCQkJCQkJCQkJCRGSkxNfH1+fn19fn5+fn19fH18eouNjY2NjIuKiomHh4WDgaWmp6qqqqqppqWkoaCfm3h6e3x+f4Cnp4qorK6wsbOztLOTlJWXl5iFhIOzs7O1uLmuq6ytjI+RkpKNjiQkJCQkJCQkJCQkJCQkJCRCSUxNT1F9fn5+fn9/f35/fn58fXt4ioyNjY2Ni4uLioiGhoWApaWmq6urqaikpKOgoJx6fH1/jI2Oj6eokpOUqaiWl7CxmpucnZ6foKGio7Kzpqe3uIOAq4t9fJCQfYaHJSUlJSUlJSUlJSUlJSUlSEtNT1FTVH1+f35/gIB/f4B/f318e2GKjY6NjY2Mi4uKiYeGhoOlpaWqq6uioqCbnZ+ffI+QkZKTlJWWl6iZmqepp56fsLGioqOkpaanqKmqq7Ktrq+4sbKzs7R/kJB/lpcmJiYmJiYmJiYmWlhYR0pOUFJTVVhafX9/f3+AgH9/f4B/f3x7ZomKjY6OjYyLiomHh4aFbKSlb3CqdHV3l5OTnpWWl5iZmpucnZ6fqKeqq6mopaa0tLGqq6ytrq+wsbKztLW2t7m4ubq7vL2+v8DBwicnJycnJycnJ1haWFhOUFJWWlxdX2B9f39/f39/f35/gH99fHtqiYqOjo6NiYmKiYaGhXBxcqR0dqqWl5iZmpudnZ6foKGio6Slpqeoqqysq6yttba3tbKztLW2t7i5uru7vL2+v8DBwsPExcbHyMnKKCgoKSgoKCgoWVpZWVZbXV5fYWJjZH5/f358fn5+fX9/fnx6bG2JiY6OjIWHhoCBhoaFdXZ3o6J6qoCDoKGio6SlpqeoqaqrrKytrq+wsbKztLW2t7i5uru8vb6/v8DBwsPExcbHyMnKy8zNzs/Ql5cqKioqKioqKkpZWllcXl9hYmNkZWZnfn5+amprbGxtfn59b29vcHCJjY1xcnJzdIB2hHh5eXp7o4KriY2QmJaqq6ytrq+wsbKztLW2t7e4ubq7vL2+v8DBwsPExcbHyMnKysvMzc7P0NHS09SamZiXmCwsLCwsRUtPV1teX2FiZGVmZ2doaWprfnhtbW5ub299fXhycnJyc4h0jXV2dnd3gHmEe3x+gYWIjKqqlZicoaeoqrW2t7i5uru7vL2+v8DBwsPExcbHyMnKy8zNzc7P0NHS09TV1tfY2bq5uLetp52cLy4uUVRWWV1fYGJkZWZnaGlqa2xtbW5+fXBwcXFycnN9dHR1dXaJiHh4jHp6e3uAfYWBhIiLjpKVmJ2jqausrq+xs7S2v8DBwsPExcbHyMnKy8zNzs/Q0NHS09TV1tfY2drb3N3excTDwsC/vr28u6tTVVdZXF5gYmRlZ2hoaWprbG1ub3BxcXJ+c3N0dHV1dn53eHmFiIqKi4uMi4mIhoWDhoqNkZSYnqSqrK6wsbO0tri6vL7AwsTKysvMzc7P0NHS09TV1tfY2drb29zd3t/g4eLjz87NzMvJyMfGxcPCwVpdXmBiZGVnaGlqa2xtbm9wcHFyc3R1dX52d3d4eHl6e3yNjo+QkJCQlpiXlpKOjY+Rk5qgpqyvsbO1t7m7vb/Bw8bHysvMzc7Oz9TV1tfY2drb3N3e39/g4eLj5OXm5+jU1NXV1dXU09LQz87NzMrJYWJkZmhpamtsbW1ub3BxcnN0dXV2d3h5eXp6e3x9fn9/jY+WmZudnZ6en5+enZybmqGmq6+ytbi7vsHDxcfJy83Oz9DR0tPU1NXW19jZ3+Dh4uPk5OXm5+jp6uvs7dzb29va2tra29vb2tnY19XU09JmZ2lqa2xtbm9wcXJyc3R1dnd4eHl6e3x9fn5/gIGCg4SPkZyfoqSlpaWlpaWko6WprbCzt7q9wMPGyc3P0dLT1NXW1tfY2drb3N3d3t/g4ejp6uvs7e7u7/Dx5eXl5OTk4+Pj4+Li4uHh4eDe3dzb2WprbG1ub3BxcnN0dXV2d3h5ent7fH5/gIGBgoOEhYaHj5Kan6Klp6enp6enqKirr7K2uby/wsXIzM/T1dja29zd3d7f4ODh4uPj5OXl5ufo6erq8vP09fbw7+/v7u7u7e3s7Ovr6urp6ejo5+fk4+HgbW5vcHFyc3R1dnd4eHl6e3x9fn+AgYODhIWGh4iJioySmZ+ipaipqampqaqusbS4u77BxMfLz9PX2dvd3+Hk5ufo6Onq6+vs7e3u7/Dw8fLy8/T19fb39/f4+Pb29fX09PPz8vLx8fDw7+/u7u3s6udwcXJzdHV2d3h5ent7fH1+f4CCg4SFhoeIiYqLjI6QkpSWoqWoq6urq62ws7e6vcDDx8vP09ba3N7g4uXn6evt7/Lz8/T19fb3+Pj5+vv7/P39/v7+/v/////////+/fv7+vr5+fj49/f29vX19PTz83N0dXZ3eHl6e3x8fX5/gIGDhIWGiImKi4yNj5GTlJaYmqGlqKutra6xtbi7vsLGys7S1trc3uHj5efp7O7w8vT3+fv9/v7///////////////////////////////////////////7+/f38/Pv7+vr5dnd4eXp7fH1+f3+AgYOEhYaIiYqLjY6PkZOVl5ianJ6go6aqrrC0t7q+wsbKztLW2t3f4uTm6Ovt7/Hz9fj6/P7///////////////////////////////////////////////////////////////96e3t8fX5/gIGCg4SGh4mKi42Oj5GSk5WXmZqcnqCipqmsr7O2ub3CxsrO0tba3eHj5efp7O7w8vT2+fv9/////////////////////////////////////////////////////////////////////35/gIGCg4SFhoeJioyNj5CRkpOUlpeZmpyen6Gkp6uusbW3ur7DyM3R1dnd4ePl6Ors7vDz9ff6/P//////////////////////////////////////////////////////////////////////////hISFh4iJiouNjo+RkpOVlpeYmZqbnJ6goqOmqq2ws7a5vMDFyc7T2Nzh5Obp6+7w8/b4+/7///////////////////////////////////////////////////////////////////////////////8=');
try{start()}catch(error){console.warn("Static title fallback",error)}
