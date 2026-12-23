import * as T from "./three.module.js";
import {recital} from "./kinnor.js?v=3.14.0";
import {parchment} from "./masonry.js?v=3.9.0";
import {forage} from "./wells.js?v=3.26.0";
import {strawButt} from "./artisan.js?v=3.13.0";
import {translator} from "./journeyText.js?v=3.28.0";

const V=T.Vector3, clamp=T.MathUtils.clamp, ease=T.MathUtils.smoothstep;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const follow=(a,b,t)=>a+wrap(b-a)*t;
const start={x:-1080,z:-5850}, oasis={x:-615,z:-6315}, mark={x:-1000,z:-6370};
const keys={move:'W A S D',run:'W A S D  +  Space',jump:'Shift',call:'Z'};
const controls={move:'Joystick',run:'RunBtn',jump:'Jump',call:'CallBtn',pick:'CollectBtn',sight:'AttackBtn',aim:'AttackBtn',spin:'AttackBtn',shoot:'AttackBtn',defend:'AttackBtn',club:'WeaponBtn'};
const scenes=new Set(['about','title','gather','pet','water','pan','drink','practice','wolf','reward','finale']);
const exercise=new Set(['sight','aim','spin','shoot']);
const $=id=>document.getElementById(id);

function display(tr,mobile,exit){
  const panel=document.createElement('section');
  panel.id='journey';panel.setAttribute('data-no-i18n','');
  panel.innerHTML='<div class="veil"></div><div class="stone" hidden></div><div class="pin" hidden aria-hidden="true">▼</div><div class="cue" role="status" hidden><span></span><b></b><small></small></div><button type="button" id="journeyExit"></button>';
  panel.hidden=true;document.body.append(panel);document.body.classList.add('inJourney');
  const [veil,title,pin,box,back]=panel.children;
  const [line,num,tip]=box.children;
  back.textContent=tr('menu');back.onclick=exit;
  let taught;
  function prompt(text='',action='',count=''){
    const label=text?tr(text):'';
    const hint=action?(mobile?tr(action+'Touch'):keys[action]||tr(action+'Key')):'';
    if(line.textContent!==label)line.textContent=label;
    if(tip.textContent!==hint)tip.textContent=hint;
    if(num.textContent!==count)num.textContent=count;
    box.hidden=!text;
    const btn=mobile&&controls[action]?$('mobile'+controls[action]):null;
    if(taught!==btn){taught?.classList.remove('teach');btn?.classList.add('teach');taught=btn;}
  }
  function book(){
    const scroll=document.createElement('article');
    scroll.className='scroll';
    scroll.style.setProperty('--vellum','url('+parchment(680,600).toDataURL('image/jpeg',.93)+')');
    scroll.innerHTML='<i class="roller"></i><div class="leaf"><h2></h2><p></p><p></p><button type="button"></button></div><i class="roller"></i>';
    const [invitation,story,source,button]=scroll.children[1].children;
    invitation.textContent=tr('invitation');story.textContent=tr('story');source.textContent=tr('inspiration');
    let first=true,auto=true;
    function page(open){
      first=open;invitation.hidden=!open;story.hidden=source.hidden=open;
      button.textContent=tr(open?'next':'previous');
      if(scroll.isConnected)scroll.animate?.([{opacity:.35},{opacity:1}],{duration:420});
    }
    button.onclick=()=>{auto=false;page(!first)};
    page(true);panel.append(scroll);
    return time=>{if(auto&&time>6){auto=false;page(false)}};
  }
  return {prompt,book,veil,pin,back,title};
}

// One batched ribbon mesh for the transitional grassland. World-space patches,
// not a flat plane, so the stems sit on the same triangles as David's feet.
function meadow(scene,ground,mobile){
  let seed=572;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pos=[],rgb=[],indices=[];
  for(let i=0;i<(mobile?1050:1980);i++){
    const x=start.x+(r()-.5)*840,z=start.z+(r()-.65)*710;
    const band=Math.sin(.018*x+.009*z)+Math.cos(.025*z+.015*x);
    if(band<-.23&&r()<.82)continue;
    const h=4+r()*5,base=new T.Color().setHSL(.167+.055*r(),.27+.18*r(),.27+.14*r());
    for(let j=0;j<8;j++){
      const a=r()*Math.PI*2,t=r()*17,dx=Math.cos(a),dz=Math.sin(a);
      const u=x+t*dx,v=z+t*dz,y=ground(u,v)-.22,k=h*(.42+.83*r()),w=.45+r()*.62;
      const s=pos.length/3;
      pos.push(u-w*dz,y,v+w*dx,u+w*dz,y,v-w*dx,u+k*.43*dx,y+k,v+k*.43*dz);
      for(const l of [.45,.62,1.6])rgb.push(base.r*l,base.g*l,base.b*l);
      indices.push(s,s+1,s+2);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();
  const tuft=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  tuft.receiveShadow=true;scene.add(tuft);
}

export function journey(mode,game){
  const {mt,state,scene,camera,ground,mobile,camp,bleat,animate,exit}=game;
  const hero=mt.player,p=hero.position,flock=mt.sheep,map=mt.miniView;
  const tr=translator(document.documentElement.lang),ui=display(tr,mobile,exit);
  const about=mode==='about',song=about?recital():null,rtl=document.documentElement.dir==='rtl';
  const origin=about?{x:2450,z:1320}:start;
  const well=mt.wells[0],anchors=[],scratch=new V(),ray=new V(),contact=new V();
  const point=(q,h=0)=>new V(q.x,ground(q.x,q.z)+h,q.z);
  let step='',age=0,time=0,lastX,lastZ,travel,lookYaw,lookPitch,shot=0,pass=0,hit=false;
  let water=18,turnFrom,turnTo,tiltFrom,tiltTo,wolf,stone,target,view,focus,exitAt,book;
  const lesson={get step(){return step},get locked(){return scenes.has(step)},get skyline(){return step==='finale'&&age>=8},
    get pet(){return step==='pet'?age:0},get playing(){return step==='finale'},get water(){return water},
    get camp(){return step==='camp'||step==='rest'},get drill(){return exercise.has(step)},
    get weapons(){return exercise.has(step)||step==='defend'||step==='club'},
    get blink(){return step==='pan'||step==='well'},
    get blinkSize(){return 7.3+2.7*Math.cos(time*9)},
    get showCamp(){return this.camp||step==='reward'||step==='finale'},
    call,fire,herd,hunt,won,finish,frame,contact,exit,report:()=>{hit=true},
    sunTarget:new V(0,220,-1550),
    pointerLock(active){
      ui.back.textContent=(active?'Esc · ':'')+tr('menu');
    },
    frameWolf(eye,look){
      if(!wolf?.parent)return;
      // Keep the wolf beside David's silhouette. Do not touch the sling sight.
      const d=gap(wolf.position,p),u=ease(d,70,255);
      const a=follow(angle(p,wolf.position),game.yaw,u);
      const x=Math.sin(a),z=Math.cos(a),reach=68+58*u,side=105-21*u;
      eye.set(p.x-reach*x-side*z,p.y+64-20*u,p.z-reach*z+side*x);
      eye.y=Math.max(eye.y,ground(eye.x,eye.z)+28);
      const lead=Math.min(240,d*.68);
      look.set(p.x+lead*x,T.MathUtils.lerp(p.y,wolf.position.y+19,lead/Math.max(1,d)),p.z+lead*z);
    },
    bound(move){
      // Keep objectives within walking distance even if the player heads off course.
      const range=this.camp?920:step==='well'?1110:step==='pick'?155:this.weapons?290:405;
      const center=this.camp?camp:step==='well'||this.weapons?well:step==='pick'?stone:start;
      const dx=p.x-center.x,dz=p.z-center.z,d=Math.hypot(dx,dz);
      const outward=(move.x*dx+move.z*dz)/Math.max(d,1);
      if(outward>0&&d>range-40){
        const cut=outward*ease(d,range-40,range)/d;
        move.x-=cut*dx;move.z-=cut*dz;
      }
    }
  };
  function go(next){
    step=next;age=0;lastX=p.x;lastZ=p.z;travel=0;
    ui.pin.hidden=true;ui.prompt();
    document.body.classList.toggle('cinematic',about||step==='finale'||step==='title');
    if(next==='look'){ui.title.hidden=true;lookYaw=game.yaw;lookPitch=game.pitch}
    if(next==='pet'||next==='gather')hero.rotation.y=game.yaw;
    if(next==='pan'||next==='practice'||next==='wolf'||next==='camp'){
      const q=next==='pan'?well:next==='practice'?target:next==='wolf'?wolf.position:camp;
      turnFrom=game.yaw;turnTo=angle(p,q);
      tiltFrom=game.pitch;tiltTo=next==='practice'?-.11:-.18;
      if(next==='practice')turnTo-=.205;
    }
    if(next==='camp'){game.disarm();bleat('sheep')}
    if(next==='defend'){
      const pitch=Math.atan2(wolf.position.y+22-p.y-19,gap(p,wolf.position));
      game.startPitch(pitch);
    }
    if(next==='sight'&&!game.aim)initialPitch();
    if(next==='pick')game.pitch=-.28;
    if(next==='water')game.pitch=-.17;
    if(next==='title'){ui.title.hidden=false;ui.title.textContent=tr('title')}
    if(next==='about')book=ui.book();
    if(next==='reward'){
      const banner=$('missionResult');banner.setAttribute('data-no-i18n','');
      banner.querySelector('strong').textContent=tr('success');
      banner.querySelector('span').textContent=tr('reward');
    }
  }
  function initialPitch(){
    // A starting pitch only. Reticle/velocity still come from the player's actual view.
    const pitch=Math.atan2(target.y-p.y-19,gap(p,target))-.045;
    game.startPitch(pitch);
  }
  function call(){if(step==='call'&&hero.userData.grounded)go('gather')}
  function aimed(q,radius){
    camera.getWorldDirection(ray);
    scratch.copy(q).sub(camera.position);
    const along=scratch.dot(ray);
    return along>0&&scratch.addScaledVector(ray,-along).length()<radius;
  }
  function fire(power){
    if(lesson.drill){
      pass=power>=.58&&aimed(target,67)?1:-1;
      hit=false;
    }else if(step==='defend'&&power>.1){
      // A missed throw still brings the animal into melee range.
      go('club');
    }
  }
  function won(enemy){
    if(enemy!==wolf)return;
    enemy.removeFromParent();mt.enemies.splice(mt.enemies.indexOf(enemy),1);
    go('camp');
  }
  function finish(){if(lesson.camp)go('reward')}
  function walk(actor,q,speed,dt,face,stop=1){
    const a=actor.position,d=gap(q,a),len=Math.min(Math.max(0,d-stop),dt*speed);
    const dx=(q.x-a.x)/Math.max(.01,d),dz=(q.z-a.z)/Math.max(.01,d);
    a.x+=dx*len;a.z+=dz*len;a.y=ground(a.x,a.z)+1;
    const heading=actor===wolf?Math.atan2(dx,dz):Math.atan2(-dz,dx);
    if(len||face!=null)actor.rotation.y=follow(actor.rotation.y,d<stop+6&&face!=null?face:heading,1-Math.exp(-11*dt));
    animate(actor,len>.1,len>.1?Math.min(1,speed/140):.12,false);
    return d;
  }
  function herd(s,j,dt){
    const d=s.userData,a=anchors[j];
    d.feeding=null;d.atWater=false;
    if(about||['title','look','move','run','jump','call'].includes(step)){
      const u=time*.37+2*j,r=about?66:38;
      walk(s,{x:a.x+r*Math.sin(u),z:a.z+r*.64*Math.cos(u)},about?31:17,dt);return;
    }
    if(step==='drink'){
      const q=forage(well,s,j,3,time);
      const dist=walk(s,q,143,dt,d.sipFacing);
      d.atWater=dist<6&&d.feeding==='water'&&Math.abs(wrap(s.rotation.y-d.sipFacing))<.17;
      return;
    }
    if(step==='gather'||step==='pet'||step==='water'||step==='pan'){
      const yaw=hero.rotation.y,across=[-13,73,-95][j],along=[46,23,-8][j];
      const q={x:p.x+Math.sin(yaw)*along+Math.cos(yaw)*across,z:p.z+Math.cos(yaw)*along-Math.sin(yaw)*across};
      const delta=walk(s,q,159,dt,Math.PI/2+yaw);
      d.gathered=delta<4;
      if(!j&&delta<5){
        const head=d.animalRig?.head?.[0];
        if(head?.getWorldPosition)head.getWorldPosition(contact);
        else contact.set(q.x-22*Math.sin(yaw),s.position.y+28,q.z-22*Math.cos(yaw));
      }
      return;
    }
    if(wolf&&wolf.parent){
      const dir=j*2.095+.9;
      walk(s,{x:well.x+Math.cos(dir)*295,z:well.z+Math.sin(dir)*286},155,dt);return;
    }
    const dest=lesson.camp?p:step==='well'?p:well;
    const dir=j*2.095+(lesson.camp||step==='well'?0:1);
    const dist=dest===p?64:105;
    walk(s,{x:dest.x+dist*Math.cos(dir),z:dest.z+dist*Math.sin(dir)},Math.max(118,Math.min(265,gap(s.position,dest)*1.2)),dt);
  }
  function hunt(dt){
    if(!wolf?.parent)return;
    const near=step==='club',d=gap(wolf.position,p);
    if(near&&d<156)wolf.userData.hp=32;
    walk(wolf,p,near?165:step==='wolf'?53:78,dt,null,near?68:238);
    if(wolf.userData.walkAction)wolf.userData.walkAction.paused=d<(near?70:240);
  }
  function placeRange(){
    game.disarm();
    const rack=strawButt();rack.position.copy(point(mark));rack.rotation.y=angle(mark,p);
    rack.userData.hitRadius=67;rack.userData.staticTarget=true;
    scene.add(rack);mt.practiceTarget=rack;
    target=rack.position.clone();target.y+=108;
    game.practice(rack);
    const a=angle(p,target);
    stone=point({x:p.x+Math.sin(a)*83,z:p.z+Math.cos(a)*83},9);
    for(const off of [-11,0,11])game.rock('좋은 돌',stone.x+Math.cos(a)*off,stone.z-Math.sin(a)*off);
    go('practice');
  }
  function encounter(){
    mt.practiceTarget.removeFromParent();mt.practiceTarget=null;game.practice(null);
    game.disarm();wolf=game.spawn('wolf');
    wolf.position.copy(point({x:well.x+244,z:well.z+458},1));wolf.userData.hp=100;
    wolf.rotation.y=angle(wolf.position,p);
    game.startPitch(-.07);bleat('danger');bleat('sheep');go('wolf');
  }
  function practice(){
    if(pass){
      if(mt.projectiles.length)return;
      if(pass===1)shot++;if(!state.stones)game.refill();
      const text=pass<0?'retry':hit?'hit':null;pass=0;
      if(shot===3){encounter();return}
      go('sight');
      if(text){ui.prompt(text,'',shot+' / 3');exitAt=.95}
      return;
    }
    if(exitAt&&age<exitAt)return;
    exitAt=0;
    const {aim,spin,charge}=game;
    // Touch starts aiming and winding in one press. Both inputs share release validation.
    const next=!aim?'sight':!aimed(target,67)?'aim':!spin||charge<.58?'spin':'shoot';
    if(next!==step)go(next);
    ui.prompt(step,step,shot+1+' / 3');
  }
  function sit(){
    game.disarm();game.stop();
    $('missionResult').classList.remove('show');
    const q=point({x:camp.x+265,z:camp.z+122});
    const rock=new T.Mesh(new T.DodecahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xa38b6a,map:mt.dirtMap,roughness:.96}));
    rock.scale.set(36,27,28);rock.position.copy(q);rock.rotation.y=.49;rock.castShadow=rock.receiveShadow=true;scene.add(rock);
    const stand=p.clone(),yaw=1.25;
    const seat={x:q.x+10,z:q.z+4,top:q.y+23,w:50,d:42};
    mt.seat={seat,stand,yaw};hero.rotation.y=yaw;
    p.set(seat.x,seat.top+game.feet,seat.z);
    Object.assign(hero.userData,{grounded:true,verticalVelocity:0,landTime:0,airTime:0});
    state.worldTime=.706;
    view=new T.CatmullRomCurve3([new V(2190,405,1280),new V(1600,500,450),new V(1210,617,-620),new V(920,900,-1960),new V(310,1440,-3060),new V(510,2150,-3940)]);
    focus=new T.CatmullRomCurve3([new V(1140,105,460),new V(730,181,-175),new V(260,233,-1270),new V(12,255,-1860),new V(-75,164,-1080),new V(-170,94,-550)]);
    go('finale');
  }
  function shotCamera(from,to){
    camera.position.copy(from);camera.lookAt(to);camera.updateMatrixWorld();
  }
  function finale(){
    const u=ease(age,0,1.15);
    ui.veil.style.opacity=age<6?1-u:age<8?ease(age,6.75,8):1-ease(age,8,9.35);
    if(age<8){
      const a=1.68-age*.089,reach=116+age*7;
      shotCamera(new V(p.x+Math.sin(a)*reach,p.y+17+age*2,p.z+Math.cos(a)*reach),new V(p.x,p.y-13,p.z));
    }else{
      const t=ease(age,8,28);
      scene.fog.density=.00018;
      shotCamera(view.getPoint(t),focus.getPoint(t));
      game.vista();
      if(age>26.5&&ui.title.hidden){
        ui.title.classList.add('final');ui.title.textContent=tr('end');ui.title.hidden=false;
        ui.back.classList.add('last');document.exitPointerLock?.();
      }
    }
  }
  function guide(q){
    const v=scratch.copy(q);v.y+=14;v.project(camera);
    ui.pin.hidden=false;
    const dir=wrap(angle(p,q)-game.yaw);
    const out=v.z>1||Math.abs(v.x)>.93;
    ui.pin.style.transform='translate(-50%,-50%) rotate('+(out?Math.sign(dir)*90:0)+'deg)';
    ui.pin.style.left=(out?dir>0?5:95:50+v.x*50)+'%';
    ui.pin.style.top=(out?47:clamp(50-v.y*50,17,71))+'%';
  }
  function frame(dt){
    if(!time)$('journey').hidden=false;
    age+=dt;time+=dt;
    if(about){
      book(time);const a=.26*Math.sin(time*.095);
      const eye=new V(p.x+255*Math.cos(a),p.y+48+9*Math.sin(time*.24),p.z+235*Math.sin(a));
      eye.y=Math.max(ground(eye.x,eye.z)+28,eye.y);
      shotCamera(eye,new V(p.x,p.y+14,p.z+(rtl?-83:143)));
      game.music(song,time);return;
    }
    if(step==='finale'){finale();return}
    if(step==='reward'){ui.veil.style.opacity=ease(age,3.9,5);if(age>5)sit();return}
    if(lesson.drill){practice();return}
    const {yaw,pitch}=game;
    if(['pan','practice','wolf','camp'].includes(step)&&age<1.18){
      const u=ease(age,.04,1.04);
      game.yaw=follow(turnFrom,turnTo,u);game.pitch=T.MathUtils.lerp(tiltFrom,tiltTo,u);
    }
    const moved=Math.hypot(p.x-lastX,p.z-lastZ);
    lastX=p.x;lastZ=p.z;
    if(step!=='run'||game.running)travel+=moved;
    switch(step){
      case 'title':
        if(age>2.9)go('look');break;
      case 'look':
        ui.prompt('look','look');
        if(age>.75&&Math.abs(wrap(yaw-lookYaw))+Math.abs(pitch-lookPitch)>.23)go('move');break;
      case 'move':case 'run':
        ui.prompt(step,step);
        if(travel>(step==='move'?64:134))go(step==='move'?'run':'jump');break;
      case 'jump':
        ui.prompt(step,step);if(hero.userData.verticalVelocity>25)go('call');break;
      case 'call':
        ui.prompt('call','call');break;
      case 'gather':
        if(age-dt<.72&&age>=.72||age-dt<1.61&&age>=1.61)bleat('sheep');
        if(age>1.8&&flock.every(s=>s.userData.gathered))go('pet');break;
      case 'pet':{
        const a=hero.rotation.y+1.02;
        const q=new V(p.x+123*Math.sin(a),p.y+25,p.z+123*Math.cos(a));
        q.y=Math.max(ground(q.x,q.z)+12,q.y);
        shotCamera(q,new V(p.x,p.y-2,p.z));
        if(age>3.4)go('water');break;
      }
      case 'water':ui.prompt('water');if(age>2.55)go('pan');break;
      case 'pan':{
        const u=ease(age,0,.88)*(1-ease(age,1.74,2.94));
        // Sweep the real camera along the same vector as the mini-map.
        const dest=point(well,32);
        const eye=dest.clone().lerp(p,.34);eye.y=Math.max(eye.y,well.y,p.y)+135;
        const close=camera.position.clone().lerp(eye,u);
        camera.getWorldDirection(ray);
        shotCamera(close,camera.position.clone().addScaledVector(ray,500).lerp(dest,u));
        map.dx=(well.x-p.x)*u;map.dz=(well.z-p.z)*u;map.moving=true;
        ui.prompt('well');
        if(age>3){map.end();go('well')}break;
      }
      case 'well':
        ui.prompt('well');if(gap(p,well)<156&&hero.userData.grounded)go('drink');break;
      case 'drink':{
        const a=angle(well,p)+.57;
        shotCamera(new V(well.x+245*Math.sin(a),well.y+162,well.z+245*Math.cos(a)),new V(well.x,well.y+15,well.z));
        ui.prompt('drink');
        if(flock.every(s=>s.userData.atWater))water=Math.min(100,water+dt*21);
        if(water===100)placeRange();break;
      }
      case 'practice':ui.prompt('practice');if(age>2.5)go('pick');break;
      case 'pick':
        ui.prompt('pick','pick');guide(stone);
        if(state.stones>0){game.refill();go('sight')}break;
      case 'wolf':ui.prompt('wolf');if(age>2.55)go('defend');break;
      case 'defend':ui.prompt('defend','defend');break;
      case 'club':
        hero.rotation.y=follow(hero.rotation.y,angle(p,wolf.position),1-Math.exp(-12*dt));
        if(gap(p,wolf.position)>159){ui.prompt('defend');break}
        ui.prompt('club',game.rod&&!mobile?'clubHit':'club');break;
      case 'camp':
        ui.prompt('camp','move');guide(mt.goalSite.position);
        if(game.resting)go('rest');break;
      case 'rest':
        ui.prompt('rest');if(!game.resting)go('camp');break;
    }
    if(lesson.weapons&&!state.stones)game.refill();
  }
  game.position(origin);
  map.scale=.074;
  if(!about){
    meadow(scene,ground,mobile);
    Object.assign(well,oasis,{y:ground(oasis.x,oasis.z)});
    const pump=mt.wellGroup.children[0];pump.position.copy(well);pump.rotation.y=well.x%Math.PI;
    game.placeWell(well);
  }
  state.thirst=water;state.lowThirstWarned=true;
  for(let j=0;j<flock.length;j++){
    const a=about?[[10,84],[-61,67],[14,4],[-125,32],[57,94],[-64,153]][j]:[[-120,-50],[93,41],[-15,-94]][j];
    const q=point({x:p.x+a[0],z:p.z+a[1]},1);anchors.push(q);flock[j].position.copy(q);
  }
  mt.dog.visible=false;
  go(mode);
  return lesson;
}
