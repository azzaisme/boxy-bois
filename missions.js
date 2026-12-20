import {dist,angle,push} from './physics.js'
import {stream} from './waves.js'
import {play} from './audio.js'

// Number of stages, interaction radius, seconds to fill, objective label.
const tasks={
 rescue:[4,1.6,.12,'Free the crew'],relay:[3,2.5,4.2,'Hold the relay'],
 escort:[5,3.45,0,'Guide the cart'],cells:[4,1.65,.12,'Deliver batteries'],
 hunt:[5,0,0,'Defeat marked guards'],salvage:[6,1.95,.8,'Recover the logs'],
 drift:[6,1.8,.14,'Catch the lifeboat'],gates:[3,2.45,6,'Anchor in Slab'],
 bells:[5,2.65,1,'Stay until the bell rings'],tram:[5,1.9,.44,'Board the tram'],
 ice:[4,2.25,3.8,'Slam or thaw the ice'],link:[4,1.8,.1,'Pick up the cable'],
 drill:[5,1.95,2.8,'Dash through ore'],beacon:[3,2.5,6,'Aim at the star'],
 orbit:[3,2.75,6.5,'Follow the probe'],solar:[4,2.55,2.6,'Stand in sunlight'],
 forge:[3,3.25,7,'Fuel the forge'],weave:[9,1.98,.12,'Thread the eyelets']
}
const center={x:0,z:0}
export function initMission(g){
 const r=g.run
 if(!r||r.room===4)return
 const roll=stream(r,98+r.route.lane),kind=r.route.kind
 const [count,radius,hold,verb]=tasks[kind]
 const phase=roll()*6.28,points=[]
 for(let i=0;i<count;i++){
   const a=phase+i*(kind==='escort'?1.36:kind==='weave'?2.08:2.4)
   const d=i===0&&r.step===0?3.6:5+roll()*3
   points.push({x:Math.sin(a)*d,z:Math.cos(a)*d})
 }
 g.mission={kind,count,points,radius,hold,verb,phase,index:0,progress:0,cart:{x:0,z:0},carrying:false,
   roll,hazards:[],nextHazard:r.step===0?21:9,hazardId:0,targets:new Set(),next:0,
   until:g.queue.at(-1)?.at||0,rescued:0,pulse:0,lastKills:0,wasUp:false,ride:null}
}
export function missionDone(g){return !g.mission||g.mission.index>=g.mission.count}
export function goal(g){
 const m=g.mission
 if(!m||missionDone(g)||m.next>g.time)return null
 if(m.kind==='escort')return m.cart
 if(m.kind==='hunt')return m.targets.values().next().value
 if(m.kind==='orbit'||m.kind==='drift'){
   const a=m.phase+g.time*(m.kind==='orbit'?.43:.55)+m.index*2.2
   return {x:6*Math.sin(a),z:6*Math.cos(m.kind==='orbit'?a:a*.64)}
 }
 if(m.kind==='link'&&m.carrying)return m.endpoint
 return m.carrying?center:m.points[m.index]
}
export const daylight=t=>t%5.5<3.75
export const bellBeat=t=>t%2.4/2.4
export const star=m=>({x:8*Math.sin(m.phase+m.index*2.4+1.5),z:8*Math.cos(m.phase+m.index*2.4+1.5)})
export function objective(g){
 const m=g.mission,remaining=g.enemies.length+g.queue.length
 if(g.clear)return 'Sector secured'
 if(g.boss)return g.boss.tip||'Break the interlock'
 if(!m||missionDone(g))return 'Clear the guards · '+remaining
 let v=m.carrying?'Return to center':m.verb
 if(m.kind==='escort'&&dist(m.cart,g.p)>m.radius)v='Return to the cart'
 if(m.kind==='link'&&m.carrying)v='Connect the cable'
 if(m.kind==='solar'&&!daylight(g.time))v='Eclipse · Wait for light'
 if(m.kind==='tram'&&m.ride)v='On board'
 if(m.next>g.time)v='Next signal in '+Math.ceil(m.next-g.time)+'s'
 return v+' · '+m.index+'/'+m.count
}
function complete(g,where){
 const m=g.mission
 m.index++;m.progress=0;m.pulse=1;m.carrying=false
 if(['rescue','ice','drift'].includes(m.kind))m.rescued++
 if(m.kind==='escort'&&missionDone(g))m.rescued+=3
 if(m.kind==='tram')m.rescued++
 g.p.scrap+=10;g.p.hp=Math.min(g.p.maxHp,g.p.hp+4)
 g.burst({x:where.x,z:where.z,y:0},19,0x37fcf5)
 play('rescue')
 if(m.kind==='weave'){
   if(m.index%3===0){g.pulse(where,9,65,0x82f8ff);m.next=m.index*m.until*.88/m.count}
 }else if(m.kind!=='escort')m.next=Math.min(m.until*.82,m.index*m.until*.88/m.count)
}
function interact(g,target,dt){
 const m=g.mission,p=g.p,k=m.kind
 if(m.ride){
   const {from,to}=m.ride
   const t=Math.min(1,m.ride.t+=dt/.72)
   p.x=from.x+(to.x-from.x)*t;p.z=from.z+(to.z-from.z)*t
   p.inv=.55;p.vx=p.vz=0
   if(t>=1){m.ride=null;g.pulse(p,4,45,0x4affed);complete(g,p)}
   return
 }
 if(k==='forge')m.progress+=.21*Math.max(0,g.kills-m.lastKills)
 if(dist(target,p)<m.radius){
   if(k==='escort'){
     const dest=m.points[m.index],a=angle(m.cart,dest)
     m.cart.x+=Math.sin(a)*dt*.92;m.cart.z+=Math.cos(a)*dt*.92
     if(dist(m.cart,dest)<.1)complete(g,m.cart)
     return
   }
   if((k==='cells'||k==='link')&&!m.carrying){
     m.carrying=true;m.endpoint={x:-target.x,z:-target.z};m.bonusUntil=g.time+3.5;play('ping')
     return
   }
   const amount=dt/m.hold
   if(k==='bells')m.progress=bellBeat(g.time)>.89?1:0
   else if(k==='beacon')m.progress+=amount*(Math.cos(p.a-angle(p,star(m)))>.83?3:1)
   else if(k==='gates')m.progress+=amount*(p.form===2?4:1)
   else if(k==='ice'&&m.wasUp&&!p.hop)m.progress=1
   else if(k==='drill'&&p.form===1&&p.dash)m.progress=1
   else if(k!=='solar'||daylight(g.time))m.progress+=amount
 }
 if(m.progress>=1){
   if(k==='tram'){
     m.ride={from:{x:p.x,z:p.z},to:m.points[m.index+1]||center,t:0};play('ping');return
   }
   if(k==='link'&&g.time<m.bonusUntil)g.pulse(p,7,70,0xffb228)
   if(k==='bells'||k==='forge')g.pulse(target,6,36,0xffb228)
   complete(g,target)
 }
}
export function updateMission(g,dt){
 const m=g.mission
 if(!m)return
 m.pulse=Math.max(0,m.pulse-dt)
 if(!missionDone(g)){
   const target=goal(g)
   if(m.kind==='hunt'){
     if(!target&&m.next<=g.time){
       if(g.enemies.length)m.targets.add(g.enemies[0])
       else if(!g.queue.length)m.index=m.count
     }else if(target&&target.hp<=0){complete(g,target);m.targets.clear()}
   }else if(target)interact(g,target,dt)
   m.wasUp=!!g.p.hop;m.lastKills=g.kills
 }
 hazards(g,dt)
}
function hazards(g,dt){
 const m=g.mission,p=g.p,z=g.run.site??g.run.zone
 if(g.time>=m.nextHazard&&g.queue.length){
   const id=m.hazardId++,lateral=id%2===0
   const delay=[1.75,1.65,1.45,1.65,1.85][z]??1.7
   const add=(x,w,u,l,life,extra=0)=>{
     const wind=z===1||z===5||z===11
     const dir=(id%4<2?0:Math.PI)+(l===20?0:Math.PI/2)
     m.hazards.push({struck:new Set(),x,z:u,w,l,wind,dir,t:-delay-extra,life,delay:delay+extra,hit:false})
   }
   const row=(coord,width,life)=>lateral?add(coord,width,0,20,life):add(0,20,coord,width,life)
   const pos=lateral?p.x:p.z
   if(z===0)add(p.x,3.8,p.z,3.8,.42)
   if(z===1)row(pos,4.5,2.65)
   if(z===2){
     add(p.x,2.9,p.z,2.9,2.3)
     for(let j=0;j<3;j++)add(m.roll()*16-8,2.9,m.roll()*16-8,2.9,2.3)
   }
   if(z===3)for(let j=-1;j<=1;j++)if(Math.abs(pos+j*5)<10)row(pos+j*5,1.37,1.7)
   if(z===4){
     const gap=m.roll()*12-6
     row((gap-12.6)/2,gap+7.4,1.2);row((gap+12.6)/2,7.4-gap,1.2)
   }
   // Tidal channels, falling glass, express tracks, ringing shock grids and breaking waves.
   if(z===5)for(const shift of [-5,0,5])row(pos+shift,3.4,2.4)
   if(z===6)for(let i=-2;i<=2;i++)add(p.x+i*2.1,2,p.z+(lateral?i:-i)*2.1,2,1.15,.22*Math.abs(i))
   if(z===7){row(pos,2.7,.68);row(pos+(pos>0?-6:6),2.7,.68)}
   if(z===8){
     add(p.x,3,p.z,3,.38)
     for(const d of [-1,1]){
       add(p.x+d*3,2,p.z,8,.44,.49)
       add(p.x,4,p.z+d*3,2,.44,.49)
     }
   }
   if(z===9)for(let i=0;i<5;i++)add((lateral?1:-1)*(i*4-8),4,0,20,.4,i*.47)
   // Mountain storms, crosswind, cable tracks, ice and the mill's alternating cutters.
   if(z===10)for(let i=0;i<4;i++)add(i?m.roll()*16-8:p.x,2.7,i?m.roll()*16-8:p.z,2.7,.38,i*.23)
   if(z===11)row(pos,9,2.95)
   if(z===12)for(let i=-1;i<=1;i++)row(i*6,2.6,1.6)
   if(z===13)for(let x=-1;x<=1;x++)for(let u=-1;u<=1;u++){
     if((x+u)%2===0)add(p.x+x*4,3.8,p.z+u*4,3.8,2.8)
   }
   if(z===14)for(let i=-1;i<=1;i++){
     add(i*6,1.85,0,20,.51)
     add(0,20,i*6,1.85,.51,.85)
   }
   // Engine nozzles, solar cross, falling ore, high security lasers and interleaved threads.
   if(z===15)for(let i=-1;i<=1;i++)add(p.x+i*5,3.5,p.z,5,1.9,.15*(i+1))
   if(z===16){add(p.x,2.25,0,20,1.3);add(0,20,p.z,2.25,1.3)}
   if(z===17)for(let i=-2;i<=2;i++)add(p.x+i*3,2.85,p.z+Math.abs(i)*2,2.85,.3,.32*Math.abs(i))
   if(z===18)for(let i=-2;i<=2;i++)row(i*4,2,1.6)
   if(z===19)for(let i=-2;i<=2;i++){
     if(i%2)add(0,20,i*4,2,1.4)
     else add(i*4,2,0,20,1.4)
   }
   m.nextHazard+=g.run.route.elite?7.3:10-g.run.zone*.4
   play('warning')
 }
 for(const h of m.hazards){
   h.t+=dt
   if(h.t<0)continue
   const inside=e=>Math.abs(e.x-h.x)<h.w/2&&Math.abs(e.z-h.z)<h.l/2
   if(inside(p)&&!p.hop&&!(z===18&&p.form===0)){
     if(h.wind){if(p.form!==2)push(p,h.dir,.84)}
     else if(z===13){p.vx*=.88;p.vz*=.88}
     else if(!h.hit&&!p.inv&&!p.dash){
       g.hurt([13,0,9,10,14][z]??10,angle(h,p));h.hit=true
     }
   }
   for(const e of g.enemies)if(inside(e)&&e.hp>0){
     if(h.wind)push(e,h.dir,.62)
     else if(z===13){e.vx*=.88;e.vz*=.88}
     else if(!h.struck.has(e)){h.struck.add(e);g.hit(e,19,angle(h,e),3)}
   }
 }
 m.hazards=m.hazards.filter(h=>h.t<h.life)
}
