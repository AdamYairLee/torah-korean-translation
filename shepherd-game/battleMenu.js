import {tr} from './warCamp.js?v=3.44.3';

// Both battle loops own their input listeners. Keep focus, selection and
// the save-in-progress lock in one place without registering more listeners.
export function battleMenu(hud,resume,leave){
 const panel=document.createElement('div'),title=document.createElement('h1');
 panel.className='combatMenu';panel.hidden=true;
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 title.id=hud.id+'MenuTitle';panel.setAttribute('aria-labelledby',title.id);
 title.setAttribute('aria-live','polite');
 const style=document.createElement('style');
 style.textContent=`
 :is(#warHUD,#tirzaHud).inMenu>:not(.combatMenu){visibility:hidden!important;pointer-events:none!important}
 :is(#warHUD,#tirzaHud) .combatMenu{position:absolute;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:clamp(6px,1.35vh,14px);pointer-events:auto;background:radial-gradient(ellipse at center,#120e08ad,#0b0a08d9);color:#ffe5aa;text-shadow:0 2px 6px #110903;font:700 clamp(15px,2.65vh,22px)/1.24 system-ui}
 :is(#warHUD,#tirzaHud) .combatMenu[hidden]{display:none}
 :is(#warHUD,#tirzaHud) .combatMenu h1{font:800 clamp(24px,5.5vh,50px)/1.4 system-ui;margin:0 0 .24em}
 :is(#warHUD,#tirzaHud) .combatMenu button{position:static;transform:none;box-sizing:border-box;padding:0 1em;width:min(88vw,17.5em);height:clamp(39px,7.6vh,66px);margin:0;font:inherit;text-shadow:inherit;border:1px solid #c6a46d88;border-radius:5px;background:linear-gradient(#2d241bed,#19140fed);color:#ffefd4;cursor:pointer;touch-action:manipulation}
 :is(#warHUD,#tirzaHud) .combatMenu button:is(:focus,:hover){outline:1px solid #ffe2a0;outline-offset:2px;background:linear-gradient(#765631,#493119);color:#fff5de}
 `;
 panel.append(title);hud.append(style,panel);
 const labels=[tr('계속하기','Resume','המשך'),tr('궁전으로 돌아가기','Return to the palace','חזרה לארמון'),tr('저장 후 메인으로','Save and return to main menu','שמירה וחזרה למסך הראשי')];
 let saving=false;
 const buttons=labels.map((label,i)=>{
  const button=document.createElement('button');
  button.type='button';button.textContent=label;button.dir='auto';
  button.onclick=async()=>{
   if(saving||panel.hidden)return;
   if(!i){
    panel.hidden=true;hud.classList.remove('inMenu');resume();return
   }
   saving=true;
   try{
    if(await leave(i===2))return
   }catch(error){console.error(error)}
   // Never exit after a failed save or add a permanent fourth menu item.
   saving=false;title.textContent=tr('저장하지 못했습니다.','Save failed.','השמירה נכשלה.')
  };
  panel.append(button);return button
 });
 function open(){
  title.textContent=tr('메뉴','Menu','תפריט');
  hud.classList.add('inMenu');panel.hidden=false;buttons[0].focus({preventScroll:true})
 }
 function key(code,shift){
  if(saving||panel.hidden)return;
  const index=Math.max(0,buttons.indexOf(document.activeElement));
  if(code==='Escape')buttons[0].click();
  else if(code==='Enter'||code==='NumpadEnter'||code==='Space')buttons[index].click();
  else if(code==='Tab'||code==='ArrowDown'||code==='ArrowUp'){
   const direction=code==='ArrowUp'||code==='Tab'&&shift?-1:1;
   buttons[(index+direction+buttons.length)%buttons.length].focus({preventScroll:true})
  }
 }
 return {open,key}
}
