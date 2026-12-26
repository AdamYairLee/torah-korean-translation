import * as T from "./three.module.js";
import {names,wares,special,change} from "./attire.js?v=3.16.0";
export const text={
 enter:["옷 공방 들어가기","Enter the weaver’s workshop","כניסה לבית האריגה"],
 exit:["골목으로 나가기","Return to the lane","יציאה לסמטה"],
 talk:["옷 상인과 대화하기","Talk to the clothier","שיחה עם סוחר הבגדים"],
 title:["동문 옷 공방","The Weaver’s House","בית האריגה"],
 money:["셰켈","shekels","שקלים"],
 poor:["셰켈이 부족합니다","Not enough shekels","אין מספיק שקלים"],
 bought:["예!","Yeah!","יש!"],worn:["착용했습니다","Equipped","נלבש"],
 back:["돌아가기","Back","חזרה"],pick:["선택","Select","בחירה"],
 wear:["무료 착용","Wear free","לבישה ללא תשלום"],buy:["구매하고 착용","Buy and wear","קנייה ולבישה"],
 on:["착용 중","Equipped","בשימוש"],sale:["존중 할인 10%","Respect · 10% off","הנחת כבוד 10%"],
 reward:["50만 셰켈 보상","500,000 shekel reward","פרס של 500,000 שקלים"],
 free:["무료","Free","חינם"],help:["좌우로 밀어 선택","Swipe to browse","החליקו לבחירה"],
 spin:["다비드를 끌어 회전","Drag David to turn","גררו את דוד לסיבוב"],
 suit:["흰 셔츠 · 검은 넥타이 · 구두","White shirt · Black tie · Dress shoes","חולצה לבנה · עניבה שחורה · נעליים"],
 silver:["은실 꽃무늬 · 긴 흰 양말 · 구두","Silver brocade · High white socks · Shoes","רקמה כסופה · גרביים לבנים גבוהים · נעליים"],
 ready:["옷을 고르세요","Choose a garment","בחרו בגד"],
 wait:["공방을 준비하고 있습니다","Preparing the workshop","מכינים את בית האריגה"]
};
export const lang=()=>({ko:0,en:1,he:2})[window.ShepherdI18n?.getLanguage?.()]??0;
export const tr=k=>text[k][lang()];
const V=(...args)=>new T.Vector3(...args);
const clamp=T.MathUtils.clamp;
function stage(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,1,750);
 scene.background=new T.Color(0x060506);
 const key=new T.SpotLight(0xffdcab,90000,550,.53,.8,1.85);
 key.position.set(-67,152,136);key.target.position.y=26;
 const rim=new T.DirectionalLight(0xffbd75,2.6);rim.position.set(4,3,-3);
 const fill=new T.HemisphereLight(0xfff7ee,0xebbaa5,1.16);
 scene.add(key,key.target,rim,fill);
 const backdrop=new T.Mesh(new T.PlaneGeometry(670,330),new T.ShaderMaterial({
   vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
   fragmentShader:`varying vec2 st;void main(){
    vec2 p=(st-.5)*vec2(2.,1.);
    float v=exp(-5.*abs(p.x+.18*p.y)/(1.+p.y))*smoothstep(-.42,.49,p.y);
    float floorLight=exp(-length((p+vec2(0.,.293))*vec2(5.,36.)));
    gl_FragColor=vec4(vec3(.012,.009,.009)+vec3(.19,.118,.052)*v+floorLight*vec3(.35,.21,.087),1.);
   }`
 }));
 backdrop.position.set(0,26,-48);scene.add(backdrop);
 camera.position.set(0,27,333);camera.lookAt(0,27,0);
 return {scene,camera,key};
}
function cheer(ctx,out){
 if(!ctx||!out||ctx.state!=="running")return;
 // Gliding voice excitation through three vowel formants.
 const now=ctx.currentTime,s=ctx.createOscillator(),amp=ctx.createGain();
 s.type="sawtooth";
 for(const [u,hz] of [[0,261],[.085,422],[.20,377],[.37,303]])s.frequency.linearRampToValueAtTime(hz,now+u);
 amp.gain.setValueAtTime(0,now);amp.gain.linearRampToValueAtTime(.19,now+.065);
 amp.gain.exponentialRampToValueAtTime(.001,now+.41);amp.connect(out);
 for(const [a,b] of [[320,654],[2810,2230],[3500,3120]]){
   const f=ctx.createBiquadFilter();f.type="bandpass";f.Q.value=6;
   f.frequency.setValueAtTime(a,now);f.frequency.linearRampToValueAtTime(b,now+.12);s.connect(f).connect(amp);
 }
 s.start(now);s.stop(now+.42);
}
function celebrate(model){
 const links=[];
 for(const [id,next,dir] of [["R_Upperarm","R_Forearm",[-.58,.77,.17]],["R_Forearm","R_Hand",[.1,1,.08]],
  ["L_Upperarm","L_Forearm",[.73,.52,.29]],["L_Forearm","L_Hand",[.3,.95,.18]]]){
   const bone=model.getObjectByName(id),end=model.getObjectByName(next);
   if(bone&&end)links.push({bone,orig:bone.quaternion.clone(),end,dir:V(...dir).normalize()});
 }
 let last=0;
 return power=>{
   if(!last&&!power)return;
   last=power;
   for(const {bone,orig,end,dir} of links){
     bone.quaternion.copy(orig);
     if(!power)continue;
     const inv=bone.parent.getWorldQuaternion(new T.Quaternion()).invert();
     const a=end.getWorldPosition(V()).sub(bone.getWorldPosition(V())).normalize().applyQuaternion(inv);
     const b=dir.clone().applyQuaternion(model.getWorldQuaternion(new T.Quaternion())).applyQuaternion(inv);
     bone.quaternion.slerp(new T.Quaternion().setFromUnitVectors(a,b).multiply(orig),power);
   }
   model.position.y=power*6;
 };
}
export function boutique({screen,mobile,wallet,price,save,leave,sound}){
 const {scene,camera,key}=stage();
 let owner,model,home,stock,pose,choice=0,cat=0,items=false,angle=0,spin=0,joy=0,flash="",life=0,dirty=true;
 let rects=[],down=null,ratio=0,viewW=0,viewH=0,prevVisible;
 const active=()=>items?choice:cat;
 const count=()=>items?wares[cat].length-(cat===1&&wallet.money<500000?1:0):3;
 const equipped=i=>i===1&&wallet.money>=500000&&!stock.override?special:stock.worn[i];
 const showing=()=>choice===equipped(cat)&&!(cat===1&&stock.worn[2]>=7);
 const worn=()=>[equipped(0),equipped(1),equipped(2)];
 function fit(){
   const look=worn();if(items)look[cat]=choice;
   if(items&&cat===1&&look[2]>=7)look[2]=0;
   owner.userData.changeClothes(stock.worn,look);
   model.visible=items;
   dirty=true;
 }
 function open(hero,inventory,world){
   stock=inventory;owner=hero;
   const d=hero.userData;d.restoreFallPose?.();
   for(let j=0;j<6;j++)d.updateLocomotionAnimation?.(.04,false,false);
   model=d.importedAvatar;home=model.parent;
   prevVisible=hero.visible;hero.visible=true;
   scene.add(model);scene.onBeforeRender=world.onBeforeRender;
   pose=celebrate(model);
   cat=choice=spin=angle=joy=life=0;flash="";down=null;
   items=false;screen.hidden=false;fit();
 }
 function close(){
   if(!owner)return;
   pose(0);home.add(model);model.position.y=owner.userData.importedAvatarBaseY;model.rotation.y=0;model.visible=true;
   owner.visible=prevVisible;owner.userData.changeClothes(stock.worn);
   screen.hidden=true;down=null;scene.onBeforeRender=T.Scene.prototype.onBeforeRender;owner=null;model=null;pose=null;home=null;stock=null;
 }
 function scroll(dir){
   if(!owner||joy>0)return;
   const n=count(),j=(active()+dir+n)%n;
   if(items)choice=j;else cat=j;
   spin=dir;flash="";life=0;fit();
 }
 function select(){
   if(joy>0||!owner)return;
   if(!items){items=true;choice=equipped(cat);spin=1;angle=0;fit();return;}
   if(showing())return;
   let result;
   if(cat===1&&choice===special){
     if(wallet.money<500000)return;
     stock.override=false;result="worn";
   }else{
     result=change(stock,wallet,cat,choice,price);
     if(result!=="poor"&&cat===1)stock.override=wallet.money>=500000;
   }
   flash=result;life=1.25;
   if(result!=="poor"){
     if(result==="bought"){joy=.86;cheer(...sound());}
     if(cat===1&&stock.worn[2]>=7)stock.worn[2]=0;
     save();
   }
   fit();
 }
 function back(){
   if(!items){close();leave();return;}
   pose(0);joy=life=0;items=false;spin=-1;flash="";fit();
 }
 function keypress(code){
   if(code==="Escape")back();
   if(code==="Enter"||code==="NumpadEnter")select();
   if(["ArrowRight","ArrowDown","KeyD","KeyS"].includes(code))scroll(1);
   if(["ArrowLeft","ArrowUp","KeyA","KeyW"].includes(code))scroll(-1);
 }
 function point(ev){
   const b=screen.getBoundingClientRect();
   return [(ev.clientX-b.left)*viewW/b.width,(ev.clientY-b.top)*viewH/b.height];
 }
 screen.addEventListener("pointerdown",ev=>{
   if(!owner||down||!viewW)return;
   ev.preventDefault();ev.stopPropagation();
   const [x,y]=point(ev);down={x,y,id:ev.pointerId,angle};screen.setPointerCapture?.(ev.pointerId);
 });
 screen.addEventListener("pointermove",ev=>{
   if(!down||down.id!==ev.pointerId||!items||down.x<viewW*.5)return;
   angle=down.angle+(point(ev)[0]-down.x)*.018;
 });
 screen.addEventListener("pointerup",ev=>{
   if(!down||down.id!==ev.pointerId)return;
   const [x,y]=point(ev),dx=x-down.x,dy=y-down.y;down=null;
   if(Math.hypot(dx,dy)>16){
     if(x-dx<viewW*.5||!items)scroll((Math.abs(dx)>Math.abs(dy)?dx:dy)<0?1:-1);
     return;
   }
   rects.find(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h)?.[4]();
 });
 screen.addEventListener("pointercancel",()=>down=null);
 screen.addEventListener("lostpointercapture",()=>down=null);
 screen.addEventListener("wheel",ev=>{ev.preventDefault();if(Math.abs(spin)<.1)scroll(ev.deltaY>0?1:-1)},{passive:false});
 function draw(){
   const g=screen.getContext("2d"),w=viewW,h=viewH,cx=w*.252,l=lang(),gold="#edc487",ivory="#fff3dd",muted="#bcaa94";
   const s=Math.min(h/660,w/1100);
   const unit=Math.max(12,Math.min(22,20*s));
   rects=[];
   g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h);
   g.direction=l===2?"rtl":"ltr";g.textAlign="center";g.textBaseline="middle";
   function word(str,x,y,size,col=ivory,max=w*.405,bold=false){
     g.direction=l===2&&str!=="‹"&&str!=="›"?"rtl":"ltr";
     const face=l===2?"'DejaVu Sans', Arial, 'Noto Sans Hebrew', sans-serif":"Georgia, 'Noto Serif CJK KR', serif";
     g.fillStyle=col;g.font=(bold?"600 ":"400 ")+size+"px "+face;
     g.fillText(str,x,y,max);
   }
   function panel(x,y,width,height,fill,border){
     g.beginPath();g.roundRect(x-width/2,y-height/2,width,height,Math.min(10,height*.17));
     g.fillStyle=fill;g.fill();
     if(border){g.lineWidth=1;g.strokeStyle=border;g.stroke();}
   }
   function hit(x,y,width,height,fn){rects.push([x-width/2,y-height/2,width,height,fn]);}
   const bg=g.createRadialGradient(cx,h*.45,0,cx,h*.45,w*.375);
   bg.addColorStop(0,"#35241aed");bg.addColorStop(.7,"#0a0706f5");bg.addColorStop(1,"#05040300");g.fillStyle=bg;g.fillRect(0,0,w*.61,h);
   word(tr("title"),cx,h*.082,unit*1.33,gold,w*.39,true);
   word(wallet.money.toLocaleString(["ko","en","he"][l])+" "+tr("money"),cx,h*.148,unit*.97);
   if(wallet.respect>90)word(tr("sale"),cx,h*.197,unit*.86,"#a6d5a0");
   const backX=w*.913,backW=w*.145;
   panel(backX,h*.068,backW,Math.max(30,unit*1.95),"#100d0ae8","#796046");
   word("Esc  ·  "+tr("back"),backX,h*.068,unit*.86,ivory,backW*.92);
   hit(backX,h*.068,backW,Math.max(44,h*.115),back);
   const center=h*.432,gap=h*.118;
   const n=count();
   for(let k=-2;k<=2;k++){
     const phase=k+spin,alpha=Math.max(0,1-Math.abs(phase)*.56);
     if(alpha<.01)continue;
     const j=(active()+k+n*2)%n,entry=items?wares[cat][j]:null;
     const x=cx-Math.abs(phase)*w*.012,y=center+gap*phase;
     g.globalAlpha=alpha;
     if(!k)panel(cx,center,w*.355,gap*.94,"#60432964","#bc8950");
     const option=owner.userData.hero==="yosef"&&entry&&j===0&&cat>0;
     const caption=option?(cat===1?["겉옷 벗기","No outer garment","ללא בגד עליון"]:["크토네트 파씸","Ketonet Passim","כתונת פסים"])[l]:entry?entry.label[l]:names[j][l];
     word(caption,x,y,(1.6-.44*Math.abs(phase))*unit,ivory,w*.323,true);
     g.globalAlpha=1;
     if(Math.abs(k)===1)hit(cx,center+gap*k,w*.34,gap*.94,()=>scroll(k));
   }
   for(const dir of [-1,1]){
     const x=cx+dir*w*.209;
     word(dir<0?"‹":"›",x,center,unit*2.4,gold);
     hit(x,center,Math.max(42,w*.075),gap*1.32,()=>scroll(dir));
   }
   hit(cx,center,w*.335,gap*.9,()=>items?null:select());
   const current=items&&showing(),owned=items&&((stock.owned[cat]&(1<<choice))||cat===1&&choice===special);
   const status=flash?tr(flash==="bought"?"worn":flash):items?(cat===1&&choice===special?tr("reward"):current?tr("on"):owned?tr("free"):price(wares[cat][choice].price)+" "+tr("money")):tr("ready");
   if(items&&cat===2&&choice>=7)word(tr(choice===7?"suit":"silver"),cx,h*.617,unit*.82,ivory,w*.39);
   word(status,cx,h*.679,unit*1.11,flash==="poor"?"#ffa790":gold);
   const action=items?(current?"on":owned?"wear":"buy"):"pick";
   panel(cx,h*.796,w*.339,h*.106,current?"#46392a":"#ecc38a","#ffdab4");
   word((mobile?"":"Enter  ·  ")+tr(action),cx,h*.796,unit*1.1,current?ivory:"#2a1a10",w*.31,true);
   hit(cx,h*.796,w*.356,Math.max(44,h*.118),select);
   word(mobile?tr("help"):"←  →   /   ↑  ↓    "+tr("pick"),cx,h*.922,unit*.9,muted);
   if(items){
     word(owner.userData.hero==="yosef"?["요쎄프를 끌어 회전","Drag Yosef to turn","גררו את יוסף לסיבוב"][l]:tr("spin"),w*.74,h*.969,unit*.8,muted);
     if(joy>0)word(tr("bought"),w*.565,h*.26,unit*1.9,gold,w*.145,true);
   }else{
     const x=w*.737,y=h*.48;
     g.save();g.translate(x,y);g.strokeStyle=gold;g.lineWidth=2*s;
     g.beginPath();g.arc(0,0,87*s,0,Math.PI*2);g.stroke();
     g.rotate(spin*.75);g.scale(1.2*s,1.2*s);
     g.lineJoin="round";g.lineWidth=2.6;
     const shapes=[
     "M -44 12 Q -36 -57 23 -27 Q 43 -13 44 12 Q 0 26 -44 12 Z M -43 4 Q 0 17 43 4 M -16 6 Q -12 -20 0 -32 Q 15 -12 18 7",
     "M -32 -42 L -10 -45 Q 0 -15 10 -45 L 32 -42 L 32 30 L -32 30 Z M -30 19 H 30 M -30 24 H 30 M -31 30 L -34 49 M 31 30 L 34 49 M -26 30 L -28 45 M 26 30 L 28 45",
     "M -14 -42 L -49 -24 L -39 0 L -24 -7 L -34 41 Q 0 48 34 41 L 24 -7 L 39 0 L 49 -24 L 14 -42 Q 0 -19 -14 -42 Z M 0 -30 V -16 M -30 33 Q 0 39 30 33"
     ];
     if(typeof Path2D!=="undefined")g.stroke(new Path2D(shapes[cat]));
     g.restore();word(names[cat][l],x,h*.704,unit*1.14,gold);
   }
 }
 function frame(dt,w,h,now){
   if(!owner)return;
   if(w!==viewW||h!==viewH){
     viewW=w;viewH=h;ratio=Math.min(mobile?1.35:1.6,window.devicePixelRatio||1,1920/w);
     screen.width=Math.round(w*ratio);screen.height=Math.round(h*ratio);
     camera.setViewOffset(w,h,-.234*w,0,w,h);
     camera.position.z=Math.max(349,196*h/w/.566);camera.updateProjectionMatrix();dirty=true;
   }
   if(spin){spin=Math.sign(spin)*Math.max(0,Math.abs(spin)-dt*5.6);dirty=true;}
   if(life>0&&(life-=dt)<=0){flash="";dirty=true;}
   if(joy>0){joy=Math.max(0,joy-dt);if(!joy)dirty=true;}
   pose(Math.min(1,Math.sin(Math.PI*joy/.86)*1.35));
   key.intensity=90000+1400*Math.sin(now*5);
   model.rotation.y=angle+.11*Math.sin(now*1.4);
   if(dirty){draw();dirty=false;}
 }
 return {scene,camera,open,close,frame,keypress,get active(){return !!owner},get category(){return cat},get index(){return choice}};
}
