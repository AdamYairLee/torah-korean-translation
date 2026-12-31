// World-space boundaries. One clock belongs to the save, not to each map.
export const fronts=[
 {team:'ash',waves:[60,100,120,80],allies:100},
 {team:'bab',waves:[50,90,90,70],allies:100},
 {team:'pel',waves:[90,120,140,130],allies:200},
 {team:'ash',waves:[60,100,110,90],allies:100},
 {team:'bab',waves:[8,16,12],allies:30}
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
  seed:(s.seed>>>0)||((Math.random()*4294967295)>>>0)||1,number:s.number>>>0,active:s.active||null};
}
export function roll(s){
 s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296
}
export function advance(s,seconds,site,safe,period=1800){
 if(s.active)return s.active;
 s.remaining=Math.max(0,s.remaining-seconds);
 if(s.remaining>0||site<0||!safe)return null;
 s.remaining=period;
 if(roll(s)>=.4)return null;
 return s.active={id:++s.number,site,seed:s.seed,version:1}
}
export const rewards={camp:30,win:150,rep:30};

