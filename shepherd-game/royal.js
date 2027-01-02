import {tr} from './warCamp.js?v=3.44.3';
const title=()=>tr('티르짜 계곡의 대결전','The Battle of the Tirza Valley','מערכת עמק תרצה');
const rtl=()=>tr('ltr','ltr','rtl');
let prompt,shown=false;
export function invitation(active,history){
 if(active===shown)return;
 shown=active;
 if(!active){prompt?.remove();return}
 prompt=document.createElement('div');
 prompt.style.cssText='position:fixed;bottom:21%;left:50%;transform:translateX(-50%);z-index:3100;font:bold 19px system-ui;background:linear-gradient(90deg,transparent,#271905ee 18% 82%,transparent);padding:12px 58px;color:#ffedb2;text-shadow:0 1px 4px black;pointer-events:none;white-space:nowrap;border-block:1px solid #f7cd796b';
 prompt.dir=rtl();prompt.textContent=tr('중요한 소식 (F키)','Important news (F)','בשורה חשובה (F)')+
  (history?.active?' · '+tr('이어하기','Continue','המשך'):'');
 document.body.append(prompt)
}
function parchment(){
 const paper=document.createElement('canvas');paper.width=720;paper.height=560;
 const ctx=paper.getContext('2d'),img=ctx.createImageData(720,560),p=img.data;
 for(let y=0,k=0;y<560;y++)for(let x=0;x<720;x++){
  const edge=Math.min(x,720-x,y,560-y);
  const g=11*Math.random()+5*Math.sin(x*.031+Math.sin(y*.08))*Math.sin(y*.049)+4*Math.sin(y*1.7+x*.002)-76*Math.exp(-edge*.064);
  p[k++]=226+g;p[k++]=193+g;p[k++]=133+g;p[k++]=255
 }
 ctx.putImageData(img,0,0);
 for(let i=0;i<3200;i++){
  ctx.strokeStyle='rgba(100,53,20,.053)';ctx.beginPath();const x=Math.random()*720,y=Math.random()*560;
  ctx.moveTo(x,y);ctx.lineTo(x+Math.random()*26,y+Math.random()*7-3);ctx.stroke()
 }
 return paper.toDataURL('image/jpeg',.89)
}
export function letter(history){
 invitation(false);
 const cover=document.createElement('section');
 cover.id='tirza';cover.dir=rtl();
 cover.innerHTML=`<style>
 body.tirzaWar #gameScreen>:not(#rendererHost),body.tirzaWar #rendererHost:before,body.tirzaWar #rendererHost:after{display:none!important}
 #tirza{position:fixed;inset:0;display:grid;place-items:center;background:radial-gradient(#32180455,#080604e6);z-index:5000;color:#351809;font:500 clamp(13px,min(2.28vh,2.1vw),23px)/1.67 Georgia,serif;cursor:default}
 #tirza article{position:relative;box-sizing:border-box;width:min(740px,86vw);padding:2em 3em;text-align:center;box-shadow:inset 0 0 38px #45200077,0 10px 42px #140800;animation:roll 1.8s ease-out;background-size:cover}
 #tirza article:before,#tirza article:after{content:'';position:absolute;inset:-.8em -2.2em auto;height:1.5em;border-radius:6px;background:linear-gradient(90deg,#712e14,#d8a45c 3%,#603016 4%,transparent 5% 95%,#6a3011 96%,#c0883a 97%,#57220a),linear-gradient(#5c300f,#e6bb76 40%,#bd8846 68%,#50250c);box-shadow:0 3px 9px #210903a8}
 #tirza article:after{top:auto;bottom:-.8em}
 #tirza h1{font:bold 1.52em/1.4 Georgia,serif;color:#6d2310;margin:.25em auto .75em;border-bottom:3px double #75351599;padding-bottom:.34em}
 #tirza strong{display:block;font-size:1.13em;color:#711e0e;margin:.34em 0}
 #tirza aside{margin:1em 0 0;border-top:1px solid #825328;padding:.65em 0 0;font-weight:bold}
 #tirza mark{position:absolute;bottom:3em;right:5%;color:#efaf83;background:radial-gradient(#9b311d,#791d10,#a12e11);border:4px double #cd7251;border-radius:43% 49% 44% 50%;box-shadow:2px 3px 6px #32150588;font:2.3em/1.4 Georgia;width:1.4em;transform:rotate(-13deg)}
 @keyframes roll{0%{clip-path:inset(48% -12%)}100%{clip-path:inset(-12%)}}
 @media(max-height:500px){#tirza{font-size:11px;overflow:auto}#tirza article{padding:1em}}
 </style><article></article>`;
 const page=cover.querySelector('article');
 page.style.backgroundImage='url('+parchment()+')';
 page.innerHTML='<small>✧　'+title()+'　✧</small><h1>'+tr('이스라엘 왕국의 긴급 소집령','Royal summons of Israel','צו גיוס דחוף לממלכת ישראל')+'</h1>'+
 tr('이스라엘의 용사들이여! 나라의 국운이 걸린 전쟁이 벌어졌다!<br>바빌론과 플레슈팀의 군대가 연합하여 동쪽과 서쪽에서<br>우리를 에워싸고 우리의 땅과 백성을 삼키려 한다.<strong>그러나 강하고 담대하라!<br>그들을 두려워하지도 말고 그들 앞에서 떨지도 말라!</strong>하쉠께서 우리와 함께하시는 한 적들의 목숨은 우리 손에 있다.<br>하쉠과 함께하는 자는 나를 따르라!<br><small>이스라엘 왕궁에서</small>',
 'Warriors of Israel! The fate of our kingdom hangs in the balance.<br>The armies of Babylon and the Philistines have joined forces. From east and west they come to devour our land and our people.<strong>Be strong and courageous!<br>Do not fear them or tremble before them!</strong>While Hashem is with us, our enemies’ lives are in our hands.<br>Whoever stands with Hashem, follow me!<br><small>From the royal palace of Israel</small>',
 'גיבורי ישראל! פרצה מלחמה שגורל ממלכתנו תלוי בה!<br>צבאות בבל ופלשתים חברו יחדיו והם מקיפים אותנו ממזרח וממערב<br>ומבקשים לבלוע את ארצנו ואת עמנו.<strong>חִזְקוּ וְאִמְצוּ!<br>אַל תִּירְאוּ וְאַל תַּעַרְצוּ מִפְּנֵיהֶם!</strong>כל עוד השם עמנו חיי אויבינו בידינו.<br>מי שעם השם, יבוא אחריי!<br><small>מארמון מלך ישראל</small>')+
 '<mark><svg width="30" height="30" viewBox="0 0 40 40" style="vertical-align:middle"><path d="M20 3 36 29H4Z M20 37 4 11H36Z" stroke="#eab98f" fill="none" stroke-width="2"/></svg></mark><aside>F　'+(history?.active?tr('전투 계속','Resume battle','המשך הקרב'):tr('참전','Join battle','יציאה לקרב'))+'　　　 Esc　'+tr('돌아가기','Return','חזרה')+'</aside>'+
 (history?.wins?'<small>'+tr('승전 기념비','Memorial','אנדרטת הניצחון')+'　'+history.wins+' ✡　'+tr('최다 격파','Best','שיא')+' '+history.best+'</small>':'');
 document.body.classList.add('tirzaWar');document.body.append(cover);
 return {cover,load(){page.innerHTML='<h1>'+title()+'</h1>'+tr('두 깃발이 만나기 전에','Before the two banners meet','לפני שהדגלים ייפגשו')+'<br><progress></progress>'},
 close(){cover.remove();document.body.classList.remove('tirzaWar')}}
}

// The memorial belongs to the overworld, not to the battle's disposable scene.
export function memorial(T,world,scene){
 const history=world.tirza;
 let stone=world.tirzaStone;
 if(!history?.wins){if(stone)stone.visible=false;return}
 if(!Number.isFinite(world.palaceDeck))return;
 if(!stone){
  const shape=new T.Shape();shape.moveTo(-22,0);shape.lineTo(-22,56);
  shape.quadraticCurveTo(-22,74,0,76);shape.quadraticCurveTo(22,74,22,56);
  shape.lineTo(22,0);shape.closePath();
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=620;
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const geometry=new T.ExtrudeGeometry(shape,{depth:10,bevelSize:1.4,bevelThickness:1.6,bevelSegments:3});
  const a=geometry.attributes.position,u=geometry.attributes.uv;
  for(let i=0;i<a.count;i++)u.setXY(i,(a.getX(i)+23)/46,(a.getY(i)+2)/80);
  stone=world.tirzaStone=new T.Mesh(geometry,new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.32,roughness:.93}));
  stone.name='Tirza memorial';scene.add(stone)
 }
 stone.visible=true;stone.position.set(130,world.palaceDeck-1,-856);stone.rotation.y=-.34;stone.updateMatrixWorld(true);
 const record=[history.wins,history.best,rtl(),title()].join('/');
 if(stone.userData.record===record)return;
 stone.userData.record=record;
 const tex=stone.material.map,g=tex.image.getContext('2d');
 g.fillStyle='#c4ab8b';g.fillRect(0,0,384,620);
 for(let j=0;j<24000;j++){
  g.fillStyle=j%2?'#65452726':'#f5dbb83d';g.fillRect(Math.random()*384,Math.random()*620,1+Math.random()*5,2)
 }
 g.direction=rtl();g.textAlign='center';g.strokeStyle='#57442b';g.lineWidth=5;g.fillStyle='#493317';
 for(let k=0;k<2;k++){
  g.beginPath();for(let j=0;j<3;j++){const a=Math.PI*(k+.5+j*2/3);g.lineTo(192+72*Math.cos(a),154+72*Math.sin(a))}
  g.closePath();g.stroke()
 }
 g.font='bold 34px Georgia,serif';g.fillText(title(),192,295,332);
 g.font='bold 47px Georgia,serif';g.fillText(tr('승전','Victories','ניצחונות')+' '+history.wins,192,394,320);
 g.font='bold 35px Georgia,serif';g.fillText(tr('최다 격파','Best','שיא')+' '+history.best,192,478,324);
 tex.needsUpdate=true
}
