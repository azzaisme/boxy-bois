import {dist} from '../physics.js'
// Use the same visible armor tells and ability timers as a player.
export function engage(g,e){
 const p=g.p,d=e?dist(e,p):Infinity
 if(!p.hop&&!p.dash){
   if(e?.armor!=null&&d<6)g.switch(e.armor)
   else if(g.locked!==1&&!p.cd[1]&&d<=(p.bot===1?6:5))g.switch(1)
   else if(g.locked!==2&&!p.cd[2]&&d<=3.6)g.switch(2)
   else if(d>5)g.switch(0)
   else if(g.locked===1)g.switch(2)
 }
 return p.form===2?d<=3.6:p.form===1?d<=5:e?.armor===0&&d<4.5
}
