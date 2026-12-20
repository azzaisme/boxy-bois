import {camera,matrix,disc,draw} from './renderer.js'
import {arena,model,player,cog} from './scene.js'
import {ground,clamp} from './math.js'
import {palette} from './progression.js'
import {play} from './audio.js'

export const stations=['Campaign','Workshop','Crew board','League']
const points=[[-4,-4],[-4,4],[4,-4],[4,4]]
const colors=[0xffbc36,0x67e6ee,0x74ffac,0xcb95ff]
const p={x:0,z:0,a:.6,drive:0}
let target=null
export function travel(index){
 const [x,z]=points[index]
 target={x,z,index}
}
export function walk(x,y){
 const [u,v]=ground(matrix,2*x/innerWidth-1,1-2*y/innerHeight)
 target={x:clamp(u,-6,6),z:clamp(v,-6,6)}
}
export function resetYard(){target=null;p.x=p.z=0}
export function yard(t,dt,data,h,v,buttons){
 const w=Math.max(16,innerWidth/innerHeight*16)
 camera(0,0,w)
 arena(t,false,0)
 const speed=dt*9
 if(h||v){
   target=null
   const norm=Math.SQRT2*Math.max(1,Math.hypot(h,v))
   p.a=Math.atan2(h+v,v-h)
   p.x=clamp(p.x+(h+v)/norm*speed,-6,6);p.z=clamp(p.z+(v-h)/norm*speed,-6,6)
   p.drive+=speed
 }else if(target){
   let x=target.x-p.x,z=target.z-p.z,d=Math.hypot(x,z)
   if(d<=speed){p.x=target.x;p.z=target.z;target=null}
   else{p.a=Math.atan2(x,z);p.x+=x*speed/d;p.z+=z*speed/d;p.drive+=speed}
 }
 let arrived=-1
 points.forEach(([x,z],i)=>{
   const color=colors[i],near=Math.hypot(x-p.x,z-p.z)<1.12
   const B=model(x*1.38,0,z*1.38,Math.atan2(-x,-z))
   B(0,.32,0,2.6,.62,1.84,0x1d2b35)
   B(0,.7,0,2.44,.16,1.7,color)
   B(0,1.23,-.35,2.1,1.36,.64,0x283342)
   B(0,1.34,0,1.87,.82,.1,0x071419)
   for(let k=-3;k<=3;k++)B(k*.23,1.13,.07,.134,.17+.36*Math.abs(Math.sin(k+t)),.07,color,'box',0,0,4)
   cog(B,0,.88,.39,.74,t*1.3)
   disc(x,z,1.31,color,.7,2,.08)
   disc(x,z,1.16,color,near?.64:.17)
   const el=buttons[i]
   el.style.left=(50+50*(matrix[0]*x+matrix[8]*z))+'%'
   el.style.top=(50-50*(matrix[1]*x+matrix[9]*z))+'%'
   if(near&&(!target||target.index===i))arrived=i
 })
 for(let j=0;j<Math.min(10,data.cleared.length);j++){
   let a=t*.25+j*2.4
   player({x:Math.cos(a)*8,z:Math.sin(a)*8,a:a+Math.PI/2,scale:.39,bot:j,noRing:true,drive:t*2,paint:colors[j%4]},t)
 }
 player({...p,bot:data.bot,paint:palette[data.color][1]},t)
 if(arrived>=0)play('pickup')
 return arrived
}
// Each district hides one blueprint per profile. Searching for it is optional.
export function relic(g,dt){
 if(!g.relic||g.found||g.time<10)return
 const q=g.relic
 if(Math.hypot(g.p.x-q.x,g.p.z-q.z)<1.4){
   g.found=true;g.p.scrap+=60;g.burst({...q,y:.5},25,0xffc135);play('buy')
 }
}
export function drawRelic(g,t){
 if(!g.relic||g.found||g.time<10)return
 let {x,z}=g.relic
 disc(x,z,1,0xffdf69,.84,2,.08)
 const B=model(x,.86+.16*Math.sin(t*4),z,t)
 B(0,0,0,.92,.92,.14,0xfeb32e,'block',0,.79,4)
 B(0,0,0,.51,.51,.18,0xfff9be,'block',0,.79,4)
}

// Pip reconstructs old shift memories as constellations. Points use the
// camera's horizontal and vertical axes so every chart fits a phone.
export const memories=[
 ['The Key','I used to leave the shop key under a tin. Seven still checks there, even though he welded it to his wrist.'],
 ['Boots','The first time the yard flooded we gave our boots to the welders. They filled them with air and floated home.'],
 ['Candle','No one knew how old Jawbreaker was. We kept putting candles on his cake until the alarm went off.'],
 ['Kite','We flew a kite between the radio towers. For three whole minutes the power meter ran backwards.'],
 ['A Pair of Hands','The Foreman taught me how to get a bolt out without stripping the thread. That was before his first reset.'],
 ['The Fish','An iron fish followed the ferry every morning. One day it surfaced with a little iron school.'],
 ['A Window','There used to be a chalk drawing of the sky on this pane. The kids downstairs had never seen it.'],
 ['The Ticket','My ticket says one adult, one toolbox. June rode in the toolbox for six summers.'],
 ['The Bell','I heard it in my sleep for years. I thought we were already at the station.'],
 ['Lighthouse','When the tides cut the power, the keepers took turns pointing their own headlights out to sea.'],
 ['Pine','Every spring the maintenance crews spray the branches green. Nobody has ever put that job on a work order.'],
 ['Windmill','On quiet days we run the motor backwards just to feel the wind on our faces.'],
 ['The Cup','A cup rattles against a cable car window. There’s blue paint on my hand. I know whose hand I’m holding.'],
 ['Snowflake','They asked me what I wanted to keep. I said the whole winter. They gave me six seconds.'],
 ['Bookmark','The books are empty. Every page number is the address of a worker who knows the story.'],
 ['The Rocket','We counted down from ten. At three I got scared. The pilot stopped and counted all the way back up with me.'],
 ['Sunflower','The flowers turn toward the nearest voice. Up here that’s usually the radio.'],
 ['Crescent','From the yard the moon looks silver. From up here it looks like an old pot with a patch on the bottom.'],
 ['The Chair','The smallest chair was never empty. When one speaker got tired the next one climbed straight up.'],
 ['Two Stars','The last thing the Loom saved was the sound of something tapping against a door. Then someone tapping back.']
]
const charts=[
 '15 13 31 51 63 45 33 17 29','11 14 46 66 68 18 11','18 58 54 24 32 40 54 28','31 63 36 03 31 36 48 29',
 '06 02 14 21 35 51 54 62 66 39','04 21 54 62 66 54 27 04','18 11 51 58 18 14 54 51 11','03 11 51 63 44 66 58 18 06 24',
 '17 23 31 43 57 17 39','18 24 14 31 54 44 58 18','30 13 23 05 25 08 68 45 65 43 53','34 01 21 34 60 63 34 68 48 34 08 05',
 '12 52 55 64 62 52 58 18 12','04 64 34 31 37 34 11 57 34 51 17','11 51 58 35 18 11','08 15 23 31 43 55 68 36 08',
 '34 11 31 34 51 54 34 57 37 34 17 14','50 21 04 27 59 37 24 32 50','11 18 14 54 58 55 15','11 36 51 17 57 11 36 39'
]
let chart=null
export function openDome(id){
 resetYard()
 const path=charts[id].split(' ').map(v=>{
   const u=(Number(v[0])-3)*1.28,w=(Number(v[1])-4.5)*1.2
   return {x:(w+u)*.707,z:(w-u)*.707}
 })
 chart={path,index:0,time:0,id}
}
export function stars(t,dt,data,h,v){
 const {path,id}=chart
 camera(0,0,Math.max(12,innerWidth/innerHeight*14))
 draw('floor',0,-.15,0,100,1,100,0x091324,0,0,4)
 for(let j=0;j<220;j++){
   const a=j*2.4,d=1+1.1*Math.sqrt(j)
   const r=.012+.018*(1+Math.sin(t*1.5+j))
   disc(Math.sin(a)*d,Math.cos(a)*d,r,0xb0d7ff,.68,1,0,-.06)
 }
 for(const r of [6.7,7.25,9])disc(0,0,r,0x5ba8db,.4,2,.006)
 for(let i=0;i<52;i++){
   const a=i*Math.PI/26
   draw('box',7*Math.sin(a),.02,7*Math.cos(a),.04,.045,i%4?.17:.4,0x3782a4,a,0,4)
 }
 const speed=dt*7
 if(h||v){
   target=null
   const n=Math.max(1,Math.hypot(h,v))
   target={x:p.x+(v+h)*.707/n,z:p.z+(v-h)*.707/n}
 }
 if(target){
   let x=target.x-p.x,z=target.z-p.z,d=Math.hypot(x,z)
   if(d>0){
     p.a=Math.atan2(x,z)
     const dist=Math.min(d,speed)
     p.x+=x*dist/d;p.z+=z*dist/d;p.drive+=dist
     const u=clamp((p.x-p.z)*.70710678,-5,5),w=clamp((p.x+p.z)*.70710678,-6.8,6.8)
     p.x=(w+u)*.70710678;p.z=(w-u)*.70710678
   }
   if(d<=speed||h||v)target=null
 }
 chart.time+=dt
 const next=path[chart.index]
 if(next&&Math.hypot(next.x-p.x,next.z-p.z)<.83){chart.index++;play('pickup',chart.index)}
 path.forEach(({x,z},i)=>{
   const active=i===chart.index,done=i<chart.index
   const c=active?0xffba23:done?0x55fffa:0x607797
   if(i){
     const dx=path[i-1].x-x,dz=path[i-1].z-z
     draw('box',x+dx/2,.04,z+dz/2,.052,.03,Math.hypot(dx,dz),done?0x30c8ff:0x263854,Math.atan2(dx,dz),0,4)
   }
   disc(x,z,active?.72:.24,c,.67,2,.085)
   if(active||done)disc(x,z,.99,c,.6,3)
   if(active)draw('block',x,.51+.1*Math.sin(t*4),z,.48,.48,.48,c,t*2,.78,4)
 })
 player({...p,bot:data.bot,paint:palette[data.color][1],scale:.51},t)
 return chart
}
