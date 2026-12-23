import * as T from "./three.module.js";
// The painted surface is the in-engine sunrise shot. Its depth grid comes
// from the same camera's depth pass. Both are discarded before play.
const root=document.querySelector('#titleScreen'),host=root.querySelector('.title-bg');
const title=root.querySelector('h1');
// Original hand-drawn contours. Units are shared by the bevelled 3D sign,
// the no-WebGL fallback and the loading screen. Each counter is a hole.
function brand(lang){
 const outlines=[];
 let x=0,y=0,k=1,tilt=0;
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
   // 양 떼를 지켜라. The short arm in ㅔ projects left into the gap after ㄸ.
   cut('0 27 C0 -7 59 -8 59 26 C59 60 0 61 0 27','18 26 C18 41 41 41 41 26 C41 11 18 11 18 26');
   cut('67 2 70 0 86 0 86 6 102 6 102 20 86 20 86 31 102 31 102 43 99 45 86 45 86 54 67 54');
   cut('12 82 C12 49 90 49 90 82 C90 115 12 115 12 82','32 82 C32 94 70 94 70 82 C70 70 32 70 32 82');
   next(128);
   cut('0 12 3 9 25 9 25 26 14 26 14 72 25 72 25 89 0 89');
   cut('32 9 55 9 55 26 46 26 46 72 55 72 55 89 34 89 32 87');
   cut('66 3 80 3 80 99 66 99 66 56 52 56 52 39 66 39');
   cut('88 0 101 0 104 3 104 103 88 103');
   next(116);
   cut('8 1 93 1 93 26 28 26 28 32 95 32 95 42 8 42 8 17 73 17 73 11 8 11');
   cut('0 48 103 48 103 58 0 58');
   cut('8 64 93 64 93 89 28 89 28 95 96 95 96 105 11 105 8 102 8 80 73 80 73 74 8 74');
   next(133);
   cut('2 8 67 8 67 26 45 26 45 36 Q45 58 71 77 59 93 Q41 81 34 64 Q26 82 9 95 -3 79 Q23 57 23 36 23 26 2 26');
   cut('79 0 97 0 100 3 100 104 79 104');
   next(113);
   cut('0 9 58 9 58 24 Q58 70 15 96 1 81 Q23 67 31 50 0 50 0 34 37 34 38 26 0 26');
   cut('83 0 103 0 103 104 83 104 83 70 55 70 60 53 83 53 83 37 65 37 65 20 83 20');
   next(117);
   cut('1 8 58 8 58 57 21 57 21 73 63 70 63 86 54 89 4 92 1 89 1 40 38 40 38 25 1 25');
   cut('70 0 90 0 90 37 109 37 109 55 90 55 90 102 87 105 70 105');
 }else if(lang==='he'){
   // Visual order from the left edge. The accessible heading remains RTL.
   tilt=0;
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
   next(75);
   cut('1 18 8 -2 23 7 22 86 2 91 4 23');
   next(41);
   cut('2 12 17 -1 24 11 Q38 -4 56 4 Q72 9 71 32 69 87 31 87 34 69 50 68 51 30 Q48 13 33 28 26 84 5 90 15 34');
   next(78);
   cut('1 9 19 -1 24 46 Q35 33 32 7 51 0 Q55 37 27 59 30 69 35 70 Q67 60 65 7 85 0 Q88 81 15 91');

 }else{
   tilt=0;
   const P=()=>cut('0 3 35 1 Q62 1 62 29 Q62 56 22 58 23 86 0 91','22 18 22 42 Q42 41 42 29 42 16 22 18');
   const O=()=>cut('0 45 Q0 0 35 0 Q69 0 69 43 Q69 88 33 90 Q0 90 0 45','22 44 Q22 75 34 73 Q47 73 47 43 Q47 16 34 17 Q22 17 22 44');
   const T=()=>cut('0 4 66 1 62 22 44 21 43 87 20 91 22 22 3 24');
   const E=()=>cut('1 3 58 1 54 20 23 20 23 35 51 33 49 50 23 51 23 70 59 66 55 87 1 89');
   const C=()=>cut('60 6 56 27 C15 -4 5 93 61 64 56 85 C-19 117 -16 -25 60 6');
   P();next(72);P();cut('23 53 44 46 69 89 43 87');next(76);O();next(77);T();next(70);E();next(64);C();next(67);T();
   next(81,26,.45);T();next(36,26,.45);cut('0 0 22 0 22 34 43 34 43 0 65 0 65 88 43 88 43 53 22 53 22 88 0 88');
   next(36,26,.45);E();next(51,-4,1.07);
   cut('0 3 60 1 58 20 23 21 23 38 52 36 51 53 22 54 23 87 0 92');
   next(70,-4,1.07);cut('0 3 22 0 22 69 57 66 54 87 0 89');
   next(66,-4,1.07);O();next(78,-4,1.07);C();next(75,-4,1.07);
   cut('1 3 22 0 22 35 44 2 69 0 39 41 69 87 43 90 22 54 22 87 0 91');

 }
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
 // Deep slab sides, a broad dressed bevel and smaller broken edges.
 const g=new T.ExtrudeGeometry(shapes,{depth:32,bevelSegments:2,steps:1,bevelSize:.92,bevelThickness:1.55,curveSegments:7});
 g.clearGroups();g.center();g.computeBoundingBox();
 const p=g.attributes.position,colors=new Float32Array(p.count*3),c=new T.Color();
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   c.setHex(z>17?0xe4d3b5:z>16?0xf8e9c6:z>0?0xb19770:0x987e5a);
   c.multiplyScalar(.96+.045*Math.sin(x*.072+y*.034)).toArray(colors,3*i);
 }
 g.setAttribute("color",new T.BufferAttribute(colors,3));return g;
}
function JerusalemStone(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,metalness:0});
 mat.onBeforeCompile=q=>{
   q.vertexShader="varying vec3 quarry;\n"+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nquarry=position;');
   q.fragmentShader=`
     varying vec3 quarry;
     float grit(vec2 p){
       vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
       a+=dot(a,a.yzx+33.33);
       return fract((a.x+a.y)*a.z);
     }
     float bed(vec2 p){
       vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
       return mix(mix(grit(a),grit(a+vec2(1,0)),b.x),mix(grit(a+vec2(0,1)),grit(a+1.),b.x),b.y);
     }
   `+q.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 p=quarry.xy+quarry.z*vec2(.42,.65);
     float vein=bed(p*vec2(.04,.11)),sand=bed(p*.83),pore=bed(p*.44+2.);
     float grain=grit(floor(p*1.3));
     float pits=smoothstep(.68,.92,pore+.16*(grain-.5));
     float layer=bed(vec2(.075*p.x,.57*p.y+vein*1.2));
     float seam=abs(fract((p.x+.36*p.y+7.*vein+1.8*sand)/49.)-.5)*49.;
     float split=(1.-smoothstep(.05,.92,seam))*smoothstep(.34,.72,bed(p*.07));

     float stratum=bed(p*vec2(.014,.051));
     diffuseColor.rgb*=vec3(.69,.63,.56)+vec3(.45,.53,.59)*stratum+
        .32*(sand-.5)+.25*(layer-.5)+.20*grain-.38*pits-.6*split;
     diffuseColor.rgb=max(diffuseColor.rgb,vec3(.008));
   `).replace('#include <normal_fragment_maps>',`
     float relief=(sand*.24+pore*.3+layer*.21+grain*.07-.45*pits-.5*split);
     normal=normalize(normal+.82*vec3(-dFdx(relief),-dFdy(relief),0.));
   `);
 };
 return mat;
}
// A transparent render of the same geometry for loading and non-WebGL screens.
function stamp(lang){
 return 'url("assets/ui/quarry-'+(lang==='ko'||lang==='he'?lang:'en')+'.webp")';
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
 const text=new T.Mesh(new T.BufferGeometry(),JerusalemStone());
 const backing=new T.Mesh(text.geometry,new T.MeshBasicMaterial({color:0x24190e,transparent:true,opacity:.82}));
 scene.add(backing);
 const sun=new T.DirectionalLight(0xfff7e8,2.48);sun.position.set(-.44,.78,1);
 scene.add(ground,text,sun,new T.HemisphereLight(0xfffcf5,0xd6b791,1.46));
 const render=()=>{
   if(ended)return;
   backing.geometry=text.geometry;backing.rotation.copy(text.rotation);
   backing.position.copy(text.position);backing.position.y-=3*text.scale.x;
   backing.position.z-=42*text.scale.x;backing.scale.copy(text.scale);
   renderer.render(scene,cam);
 };
 function resize(){
  if(ended)return;
  const r=title.getBoundingClientRect();w=host.clientWidth;h=host.clientHeight;
  if(!w||!h||!r.width)return;
  const name=document.documentElement.lang||'en';
  if(name!==lang){lang=name;text.geometry.dispose();text.geometry=extrude(lang)}
  const size=text.geometry.boundingBox.getSize(new T.Vector3());
  const s=Math.min(r.width*.965/size.x,r.height*.92/size.y);
  text.scale.setScalar(s);
  text.position.set(r.x+(name==='he'?r.width-size.x*s*.5:size.x*s*.5)-w/2,h/2-r.y-r.height*.48,120);
  text.rotation.set(-.223,-.074,0);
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
  text.rotation.set(-.223+ty*.075,-.074+tx*.065,0);
  sun.position.x=tx-.44;cancelAnimationFrame(id);id=requestAnimationFrame(render);
 }
 function end(){
  if(ended)return;ended=true;clearTimeout(timer);
  root.querySelector('.title-wrap').classList.remove('title-3d');
  cancelAnimationFrame(id);observer.disconnect();language.disconnect();
  window.removeEventListener('resize',resize);root.removeEventListener('pointermove',point);
  for(const m of [text,ground]){m.geometry.dispose();m.material.dispose()}
  backing.material.dispose();bg.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
 }
 // Character selection is reversible. Release the title renderer only
 // when the game begins loading, before allocating the world renderer.
 const loading=document.querySelector('#gameLoading');
 const observer=new MutationObserver(()=>{
  if(!loading.classList.contains('hidden'))end();
  else if(root.classList.contains('active'))resize();
 });
 for(const screen of [root,loading])observer.observe(screen,{attributes:true,attributeFilter:['class']});
 const language=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(resize,0)});
 language.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 root.addEventListener('pointermove',point);window.addEventListener('resize',resize);
 resize();
}
const depth=atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEwAAAAAAAAAUVEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATQBOVk1NAABQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVFRPTwAAAFJQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEoAAAAAAFNSTVMAAE8AUgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExTAE5VVE4AAFJQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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dHSxs7W2t7i4t7e0s66QkJGRkZAgICAgICEhISEhISEhISEhISEhISEhIiJKS0xNTk9PUFF5eXx6eXiHiouKiYiFhIODg4KBgKanqqqqqainpaWkoJ+dmW5vfnF1c3iodXZ3q62vsLGytKywkpSWeHh4d7GztLW3uLi4t7S0rqyRkZGSkCIiIiIiIiIiIiIiIiIiIiIiIiIiIiNKS017fHt6UVF6e3t8fX16h4qMi4uKiYiHhoWFg4KBpqepqqqpqaimpqWioJ+ccXNzfnV2eKh4eaerra+xsrK0sY+SlJZ9fHx8sLO0tLe4uLi4s7KtkJCRkpKQIyMjIyMjIyMjIyMjIyMjIyMjIyNIS0x8fH19fHx8fH19fH19e3qLjY2NjIyKiYmIhoaFgoGlpqmqqqqpqaampaOgn511dnd4eXp7qH1+p6uusLGys7OykJKUl4GAgICys7S0trm5ubeyrqyPkZGSko8jIyMjIyQkJCQkJCQkJCQkJCRGSkxNfH1+fn19fn5+fn19fH18eouNjY2NjIuKiomHh4WDgaWmp6qqqqqppqWkoaCfm3h6e3x+f4Cnp4qorK6wsbOztLOTlJWXl5iFhIOzs7O1uLmuq6ytjI+RkpKNjiQkJCQkJCQkJCQkJCQkJCRCSUxNT1F9fn5+fn9/f35/fn58fXt4ioyNjY2Ni4uLioiGhoWApaWmq6urqaikpKOgoJx6fH1/jI2Oj6eokpOUqaiWl7CxmpucnZ6foKGio7Kzpqe3uIOAq4t9fJCQfYaHJSUlJSUlJSUlJSUlJSUlSEtNT1FTVH1+f35/gIB/f4B/f318e2GKjY6NjY2Mi4uKiYeGhoOlpaWqq6uioqCbnZ+ffI+QkZKTlJWWl6iZmqepp56fsLGioqOkpaanqKmqq7Ktrq+4sbKzs7R/kJB/lpcmJiYmJiYmJiYmWlhYR0pOUFJTVVhafX9/f3+AgH9/f4B/f3x7ZomKjY6OjYyLiomHh4aFbKSlb3CqdHV3l5OTnpWWl5iZmpucnZ6fqKeqq6mopaa0tLGqq6ytrq+wsbKztLW2t7m4ubq7vL2+v8DBwicnJycnJycnJ1haWFhOUFJWWlxdX2B9f39/f39/f35/gH99fHtqiYqOjo6NiYmKiYaGhXBxcqR0dqqWl5iZmpudnZ6foKGio6Slpqeoqqysq6yttba3tbKztLW2t7i5uru7vL2+v8DBwsPExcbHyMnKKCgoKSgoKCgoWVpZWVZbXV5fYWJjZH5/f358fn5+fX9/fnx6bG2JiY6OjIWHhoCBhoaFdXZ3o6J6qoCDoKGio6SlpqeoqaqrrKytrq+wsbKztLW2t7i5uru8vb6/v8DBwsPExcbHyMnKy8zNzs/Ql5cqKioqKioqKkpZWllcXl9hYmNkZWZnfn5+amprbGxtfn59b29vcHCJjY1xcnJzdIB2hHh5eXp7o4KriY2QmJaqq6ytrq+wsbKztLW2t7e4ubq7vL2+v8DBwsPExcbHyMnKysvMzc7P0NHS09SamZiXmCwsLCwsRUtPV1teX2FiZGVmZ2doaWprfnhtbW5ub299fXhycnJyc4h0jXV2dnd3gHmEe3x+gYWIjKqqlZicoaeoqrW2t7i5uru7vL2+v8DBwsPExcbHyMnKy8zNzc7P0NHS09TV1tfY2bq5uLetp52cLy4uUVRWWV1fYGJkZWZnaGlqa2xtbW5+fXBwcXFycnN9dHR1dXaJiHh4jHp6e3uAfYWBhIiLjpKVmJ2jqausrq+xs7S2v8DBwsPExcbHyMnKy8zNzs/Q0NHS09TV1tfY2drb3N3excTDwsC/vr28u6tTVVdZXF5gYmRlZ2hoaWprbG1ub3BxcXJ+c3N0dHV1dn53eHmFiIqKi4uMi4mIhoWDhoqNkZSYnqSqrK6wsbO0tri6vL7AwsTKysvMzc7P0NHS09TV1tfY2drb29zd3t/g4eLjz87NzMvJyMfGxcPCwVpdXmBiZGVnaGlqa2xtbm9wcHFyc3R1dX52d3d4eHl6e3yNjo+QkJCQlpiXlpKOjY+Rk5qgpqyvsbO1t7m7vb/Bw8bHysvMzc7Oz9TV1tfY2drb3N3e39/g4eLj5OXm5+jU1NXV1dXU09LQz87NzMrJYWJkZmhpamtsbW1ub3BxcnN0dXV2d3h5eXp6e3x9fn9/jY+WmZudnZ6en5+enZybmqGmq6+ytbi7vsHDxcfJy83Oz9DR0tPU1NXW19jZ3+Dh4uPk5OXm5+jp6uvs7dzb29va2tra29vb2tnY19XU09JmZ2lqa2xtbm9wcXJyc3R1dnd4eHl6e3x9fn5/gIGCg4SPkZyfoqSlpaWlpaWko6WprbCzt7q9wMPGyc3P0dLT1NXW1tfY2drb3N3d3t/g4ejp6uvs7e7u7/Dx5eXl5OTk4+Pj4+Li4uHh4eDe3dzb2WprbG1ub3BxcnN0dXV2d3h5ent7fH5/gIGBgoOEhYaHj5Kan6Klp6enp6enqKirr7K2uby/wsXIzM/T1dja29zd3d7f4ODh4uPj5OXl5ufo6erq8vP09fbw7+/v7u7u7e3s7Ovr6urp6ejo5+fk4+HgbW5vcHFyc3R1dnd4eHl6e3x9fn+AgYODhIWGh4iJioySmZ+ipaipqampqaqusbS4u77BxMfLz9PX2dvd3+Hk5ufo6Onq6+vs7e3u7/Dw8fLy8/T19fb39/f4+Pb29fX09PPz8vLx8fDw7+/u7u3s6udwcXJzdHV2d3h5ent7fH1+f4CCg4SFhoeIiYqLjI6QkpSWoqWoq6urq62ws7e6vcDDx8vP09ba3N7g4uXn6evt7/Lz8/T19fb3+Pj5+vv7/P39/v7+/v/////////+/fv7+vr5+fj49/f29vX19PTz83N0dXZ3eHl6e3x8fX5/gIGDhIWGiImKi4yNj5GTlJaYmqGlqKutra6xtbi7vsLGys7S1trc3uHj5efp7O7w8vT3+fv9/v7///////////////////////////////////////////7+/f38/Pv7+vr5dnd4eXp7fH1+f3+AgYOEhYaIiYqLjY6PkZOVl5ianJ6go6aqrrC0t7q+wsbKztLW2t3f4uTm6Ovt7/Hz9fj6/P7///////////////////////////////////////////////////////////////96e3t8fX5/gIGCg4SGh4mKi42Oj5GSk5WXmZqcnqCipqmsr7O2ub3CxsrO0tba3eHj5efp7O7w8vT2+fv9/////////////////////////////////////////////////////////////////////35/gIGCg4SFhoeJioyNj5CRkpOUlpeZmpyen6Gkp6uusbW3ur7DyM3R1dnd4ePl6Ors7vDz9ff6/P//////////////////////////////////////////////////////////////////////////hISFh4iJiouNjo+RkpOVlpeYmZqbnJ6goqOmqq2ws7a5vMDFyc7T2Nzh5Obp6+7w8/b4+/7///////////////////////////////////////////////////////////////////////////////8=');
try{start()}catch(error){console.warn("Static title fallback",error)}
