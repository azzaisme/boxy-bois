import {draw,disc} from './renderer.js'
import {model} from './scene.js'
import {goal,missionDone,bellBeat,star,daylight} from './missions.js'
import {angle,dist} from './physics.js'

const cyan=0x4affed,white=0xd1fffd,steel=0x435265,dark=0x141b24,gold=0xffb228
function passenger(B,y){
 B(0,y,0,.91,.68,.71,0x129499)
 B(0,y+.32,0,.98,.13,.81,cyan)
 B(0,y,.36,.76,.35,.095,dark)
 for(const d of [-1,1]){
  B(d*.17,y,.418,.097,.184,.04,white,'box',0,0,4)
  B(d*.47,y,.04,.18,.33,.37,gold)
 }
}
function cell(B,y){
 B(0,y,0,.55,.98,.55,cyan,'pipe',0,0,4)
 for(const d of [-1,1])B(0,y+d*.45,0,.65,.144,.65,steel,'pipe')
 B(0,y+.58,0,.29,.15,.29,gold,'pipe')
}
export function drawMission(g){
 const m=g.mission
 if(!m)return
 const t=g.time,p=g.p,site=g.run.site??g.run.zone
 for(const h of m.hazards){
   const active=h.t>=0,c=active?(h.wind||site===13?0x56daff:site===19?0xff4274:0xff5421):0xff922e
   const B=model(h.x,0,h.z,0)
   draw('overlay',h.x,.05,h.z,h.w,1,h.l,c,0,0,4,0,active?.58:.2)
   for(const d of [-1,1]){
     B(d*h.w*.49,.08,0,.065,.04,h.l,c,'box',0,0,4)
     B(0,.08,d*h.l*.49,h.w,.04,.065,c,'box',0,0,4)
   }
   if(!active){
     const k=1+h.t/h.delay
     draw('overlay',h.x,.06,h.z,h.w*k,1,h.l*k,c,0,0,4,0,.2)
     for(const a of [-.785,.785])B(0,.075,0,.112,.04,1.44,0xff5115,'box',a,0,4)
   }else if(site===0){
     B(0,.07,0,3.7,.14,3.7,dark)
     B(0,.18,0,3.42,.1,3.42,gold,'box',0,0,8)
     disc(h.x,h.z,.01+h.t*7,0xff9c31,.97,2,.072)
   }else if(site===7||site===12){
     const axle=h.l===20?0:Math.PI/2
     const R=model(h.x,0,h.z,axle)
     for(const side of [-1,1])R(side*.72,.1,0,.095,.07,20,steel)
     for(let i=0;i<4;i++){
       const d=((h.t/h.life+i/4)%1-.5)*20
       const body=site===7?0xe24921:0x3bb2b3
       R(0,.49,d,1.77,.79,3.49,body)
       R(0,.89,d,1.61,.18,2.91,steel)
       R(0,.63,d+1.74,1.53,.32,.06,dark)
       for(const side of [-1,1]){
         R(side*.57,.34,d+1.76,.22,.17,.06,white,'box',0,0,4)
         R(side*.881,.62,d,.09,.29,2.79,dark)
       }
     }
   }else{
     for(let i=0;i<18;i++){
       const k=(i*.232+t*2)%1,x=Math.sin(i*53)*.45*h.w,z=Math.sin(i*49)*.45*h.l
       if(h.wind){
         const f=((i/18+t*.68)%1-.5)
         B(h.l===20?x:f*h.w*Math.sin(h.dir),.13,h.l===20?f*h.l*Math.cos(h.dir):z,.12,.083,.6,white,'box',h.dir,0,4)
       }else if(site===13||site===6)B(x,.17,z,.19,.6*(1-k*.85),.19,white,'gem',0,.28)
       else if(site===18){
          if(i<2)B(0,.94+i*.13,0,h.l===20?.06:h.w,.065,h.l===20?h.l:.06,i?white:c,'box',0,0,4)
       }
       else B(x,.1+k*.67,z,.123,1-k*.98,.105,i%3?c:0xffeca4,'block',0,.13,4)
     }
   }
 }
 if(missionDone(g))return
 const q=m.ride?p:goal(g)
 if(!q)return
 const kind=m.kind,escort=kind==='escort',hunt=kind==='hunt'
 const radius=hunt?q.r+.4:m.radius
 const c=hunt?gold:kind==='solar'&&!daylight(t)?0x738fbc:cyan
 const B=model(q.x,0,q.z,escort?angle(q,m.points[m.index]):.36)
 disc(q.x,q.z,radius,c,.97,2,.047,.061)
 disc(q.x,q.z,radius,c,.13)
 disc(q.x,q.z,radius*.97*m.progress+.014,c,.4)
 const y=(hunt?q.r*2:1.58)+.17*Math.cos(4*t)
 for(const d of [-1,1])B(.128*d,y+.1,0,.124,.38,.13,c,'block',Math.PI/2,d*.84,4)
 if(hunt)return
 disc(q.x,q.z,.96,0x000712,.73)
 B(0,.114,0,1.46,.213,1.31,steel)
 B(0,.235,0,1.29,.06,1.17,dark)
 if(kind==='drift'||kind==='ice'||kind==='tram'){
   passenger(B,.79+.045*Math.sin(t*6))
   for(const d of [-1,1]){
     if(kind==='drift')B(d*.68,.32,0,.41,1.75,.37,0xff7628,'pipe',0,1.57)
     if(kind==='ice')for(let i=-1;i<=1;i++)B(.63*d,.64,.4*i,.4,(1.48+i*.26)*(1.05-m.progress),.45,cyan,'gem',t*.4,.24)
     if(kind==='tram'){
       B(.71*d,.69,0,.15,1,.96,0xde6351)
       if(d===1)B(0,1.28,0,1.57,.18,1.49,gold)
     }
   }
   if(kind==='tram'&&!m.ride)trail(q,m.points[m.index+1]||{x:0,z:0},steel,.12)
 }else if(kind==='bells'){
   const beat=bellBeat(t)
   disc(q.x,q.z,radius*beat+.01,gold,.95,2,.095,.1)
   B(0,.84,0,1.2,.98,1.2,gold,'cone',0,.14*Math.sin(beat*6.28))
   B(0,.42,0,1.2,.19,1.2,beat>.89?white:gold,'pipe')
   B(0,1.19,0,.36,.29,.36,gold,'sphere')
 }else if(kind==='gates'){
   B(0,.34,0,1.6,.17,1.6,gold,'gear',m.progress*9)
   for(const d of [-1,1])B(d*(1.16-m.progress*.57),.5,0,.88,.55,1.65,steel,'box',0,0,8)
 }else if(kind==='link'){
   B(0,.55,0,.93,.62,.93,steel,'pipe')
   B(0,.89,0,.79,.11,.79,cyan,'pipe',0,0,4)
   if(m.carrying)trail(m.points[m.index],p,t<m.bonusUntil?gold:cyan,.28)
 }else if(kind==='drill'){
   for(let i=-1;i<=1;i++)B(i*.51,.66,0,.72,(1.05-m.progress)*(1.57+i*.3),.92,i?0x745951:gold,'gem',.5,-i*.29)
 }else if(kind==='beacon'||kind==='orbit'){
   const A=model(q.x,0,q.z,t*1.21)
   A(0,.92,0,.72,.76,.72,cyan,'sphere')
   for(const d of [-1,1]){
     A(d*.72,.92,0,.87,.09,.79,steel,'box',0,.33)
     for(let j=-1;j<=1;j++)A(d*.72,.995-j*.079,j*.232,.75,.045,.161,0x4579ed,'box',0,.33)
   }
   if(kind==='beacon'){
     const aim=star(m)
     trail(q,aim,gold,.095)
     const S=model(aim.x,0,aim.z,t)
     for(const a of [0,1.57])S(0,1,0,.37,1.56,.37,gold,'gem',0,a,4)
     disc(aim.x,aim.z,.87,gold,.72,2,.091)
   }
 }else if(kind==='solar'||kind==='forge'){
   const sun=kind==='solar',bright=sun?daylight(t):true
   B(0,.37,0,1.43,.41,1.43,steel,'gear',t)
   B(0,.92+.12*Math.sin(t*4),0,.81,.81,.81,bright?sun?gold:0xff6644:dark,sun?'sphere':'gem',t,0,bright?4:0)
   if(bright)for(let i=0;i<8;i++){
     const a=i*.785+t
     B(.71*Math.sin(a),.86,.71*Math.cos(a),.065,.09,.38,gold,'box',a,0,4)
   }
 }else if(kind==='weave'){
   const start=m.index-m.index%3
   for(let i=start;i<start+2;i++)trail(m.points[i],m.points[i+1],i<m.index?gold:steel,.077)
   for(const d of [-1,1])B(d*.55,.84,0,.19,1.19,.19,cyan)
   B(0,1.32,0,1.27,.18,.22,gold)
 }else if(kind==='rescue'||escort){
   passenger(B,.72+.035*Math.sin(4*t))
   for(const d of [-1,1])for(const e of [-1,1]){
     if(!escort)B(.577*d,.79,.47*e,.069,1.35,.069,cyan,'box',0,0,4)
     else B(.726*d,.22,.45*e,.31,.47,.44,dark)
   }
   if(escort){
     const dest=m.points[m.index],l=dist(q,dest)
     for(let z=1;z<l;z+=.8)B(0,.083,z,.1,.045,.42,cyan,'box',0,0,4)
     disc(dest.x,dest.z,.66,cyan,.85,2,.1)
   }
 }else if(kind==='cells'){
   if(m.carrying)cell(model(p.x,p.y,p.z,p.a),2.08)
   else cell(B,.87+.06*Math.sin(t*4))
 }else{
   B(0,.6,0,1.08,.64,.92,kind==='salvage'?gold:steel)
   B(0,.907,0,.96,.24,.74,dark)
   for(let j=-2;j<3;j++)B(.15*j,1.03,0,.092,.1,.47,j<5*m.progress-2?white:cyan,'box',0,0,4)
 }
}

function trail(a,b,c,y){
 const length=dist(a,b)
 if(length<.05)return
 const B=model(a.x,0,a.z,angle(a,b))
 if(y>.2)B(0,y,length/2,.062,.062,length,c,'box',0,0,4)
 else for(let i=.36;i<length;i+=.7)B(0,y,i,.13,.064,.41,c,'box',0,0,4)
}
