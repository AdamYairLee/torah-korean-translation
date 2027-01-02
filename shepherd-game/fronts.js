// World-space boundaries. One clock belongs to the save, not to each map.
export const fronts=[
 {team:'ash',waves:[60,100,120,80],allies:50},
 {team:'bab',waves:[50,90,90,70],allies:50},
 {team:'pel',waves:[90,120,140,130],allies:150},
 {team:'ash',waves:[60,100,110,90],allies:50},
 {team:'bab',waves:[8,16,12],allies:10}
];
export function region(x,z,mobile){
 if(mobile)return x>=4540&&x<=6820&&z>=2850&&z<6960?4:-1;
 if(z< -29710)return 3;
 if(z< -3800)return 2;
 if(x>2840||z>4880)return 1;
 return 0;
}
export function schedule(s={}){
 return {remaining:Number.isFinite(s.remaining)?Math.min(2700,Math.max(s.remaining,0)):1800,
  seed:(s.seed>>>0)||((Math.random()*4294967295)>>>0)||1,number:s.number>>>0,active:s.active||null,suspended:{...s.suspended}};
}
export function roll(s){
 s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296
}
// Only an explicit guard interaction may create an entry. Old timer values
// have no effect. Loading a saved, unfinished battle does not roll again.
export function enlist(s,site,volunteer){
 if(!s.active&&volunteer&&fronts[site]){
  // A palace return is saved without forcing a battle on the next
  // exploration frame. Only the guard at that front can resume it.
  if(s.suspended?.[site]?.site===site){
   s.active=s.suspended[site];delete s.suspended[site];return s.active
  }
  roll(s);s.active={id:++s.number,site,seed:s.seed,version:2}
 }
 return s.active
}
export function settleWar(state,result){
 const old=state.respect;
 if(result===true){
  state.respect=Math.min(100,old+rewards.rep);
  state.money=Math.min(1e7,state.money+rewards.win)
 }else if(result===false)state.respect=Math.max(0,old-30);
 return state.respect-old
}
export const rewards={camp:30,win:150,rep:30};

