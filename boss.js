// Foreman's industrial wardens. The same locked data drives the decals and damage.
import {angle,dist,confine,push} from './physics.js'
import {clamp} from './math.js'
import {play} from './audio.js'

export const bossNames=['Jawbreaker','The Undertow','Bellows','Switchblade','The Foreman']
const modules=['Crusher','Pump','Stack','Emitter','Gauntlet']
const pi=Math.PI
const stats=[
  // Integrity, collision radius, movement speed and attack deck
  [4650,1.8,2.45,['ram','press','ram','salvo']],
  [7000,1.7,2.05,['suction','tide','salvo','tide']],
  [9400,1.96,1.85,['mortar','press','kiln','mortar','salvo']],
  [12000,1.72,3.7,['sweep','salvo','grid','sweep','grid']],
  [15700,2.08,2.3,['grid','press','sweep','mortar','ram','salvo','judgement']]
]
// Each warden uses a different movement profile, attack sequencing and construction.
// Health follows the position along the route, independent of which site opens first.
// Name, module, radius, speed, movement bias, attack sequence.
const wardens=[
 ['Riptide','Net',1.74,2.9,1.16,'drag tide harpoons suction'],
 ['Chandelier','Prism',1.8,2.3,.7,'mirrors grid shards sweep'],
 ['Cold Rail','Axle',1.93,3.46,.26,'freight ram freight press'],
 ['Big Ben','Clapper',1.75,1.8,.78,'toll tide toll collapse salvo'],
 ['Keelhaul','Anchor',2.12,2.2,.59,'harpoons drag leap suction'],
 ['Widowmaker','Saw',1.93,2.85,.67,'spokes leap salvo spokes'],
 ['Cyclone','Rotor',1.78,3.1,1.62,'gust sweep shards tide'],
 ['Funicular','Winch',1.8,2.5,.45,'freight drag mortar ram'],
 ['Permafrost','Cooler',1.99,1.82,.35,'collapse freeze grid toll'],
 ['Typesetter','Drum',1.86,2.42,.88,'stamp freight mirrors press'],
 ['Flare','Tank',1.81,3.12,1.04,'leap shards ram kiln'],
 ['Helianthus','Petal',1.97,2.4,1.43,'bloom spokes sweep collapse'],
 ['Meteor','Drill',2.1,1.9,.35,'stamp leap press mortar'],
 ['The Speaker','Horn',1.74,2.71,.9,'toll decree harpoons tide'],
 ['Shuttle','Spool',1.88,3.6,1.56,'weave shards spokes harpoons'],
 ['Rook','Fender',1.66,3.4,.36,'ram harpoons leap drag'],
 ['Harbor Master','Buoy',2.12,2.52,.62,'freight suction tide toll harpoons collapse'],
 ['Rook II','Seal',1.69,3.87,1.2,'leap spokes freeze stamp ram'],
 ['The Curator','Lens',1.92,2.62,1.39,'mirrors freeze stamp decree bloom spokes'],
 ['Rook III','Receiver',1.7,4,1.5,'shards leap weave bloom ram'],
 ['The Auditor','Scale',2.16,2.44,.49,'decree weave judgement bloom stamp decree mirrors collapse']
]
for(const [name,part,r,speed,,deck] of wardens){
  bossNames.push(name)
  modules.push(part)
  stats.push([0,r,speed,deck.split(' ')])
}
const patterns={
  drag:[1.6,1.17,'Slab · Anchor against tow'],
  harpoons:[1.38,.25,'Wedge · Face the wall guns'],
  mirrors:[1.43,.71,'Dodge the reflected rays'],
  shards:[1.2,.94,'Wedge · Reflect the spiral'],
  freight:[1.52,1.05,'Cross the rails'],
  toll:[1.42,.71,'Step inside the bell'],
  collapse:[1.19,1.91,'Slab · Hop the closing wave'],
  leap:[1.54,.42,'Clear the landing zone'],
  spokes:[1.35,.57,'Avoid the radial saws'],
  gust:[1.42,.89,'Slab · Resist the crosswind'],
  freeze:[1.54,.52,'Ball · Keep rolling or freeze'],
  stamp:[1.56,.52,'Clear the stamping blocks'],
  bloom:[1.48,1.26,'Avoid the moving petals'],
  decree:[2.25,.26,'Match the form'],
  weave:[1.63,.64,'Find a gap in the weave'],

  // Warning duration, active duration, response
  ram:[1.22,.72,'Sidestep the charge'],
  press:[1.35,.34,'Ball · Escape the blast'],
  salvo:[1.12,.32,'Wedge · Face the bolts'],
  suction:[1.9,.24,'Boost away from the intake'],
  tide:[1.15,1.84,'Slab · Hop over the tide'],
  mortar:[1.53,.44,'Move off the impact marks'],
  kiln:[1.45,1.12,'Step between flame lanes'],
  sweep:[1.27,2.2,'Ball · Roll under the beams'],
  grid:[1.35,.55,'Clear the targeting lines'],
  judgement:[1.75,.48,'Get inside the safe ring']
}

function setPhase(b,state,duration,tip){
  b.state=state
  b.timer=b.duration=duration
  b.tip=tip
}

export function initBoss(g){
  g.boss=null
  if(g.run?.room!==4)return
  const {zone,cycle=0,difficulty=1,seed=0}=g.run
  const guardian=g.run.guardian??g.run.site??zone
  const [health]=stats[zone]
  const [,r,speed,deck]=stats[guardian]
  const hp=Math.round(health*[.78,1,1.17][difficulty]*(1+.22*cycle))
  const chunk=Math.floor(hp*.235)
  const parts=['Port','Starboard'].map(name=>({name:name+' '+modules[guardian],hp:chunk,maxHp:chunk,flash:0}))
  const b=g.boss={
    x:-3,z:-4,y:0,vx:0,vz:0,a:Math.atan2(3,4),r,flash:0,travel:0,
    name:bossNames[guardian],guardian,zone,boss:true,type:'C',hp,maxHp:hp,parts,
    speed,deck,turn:0,spin:(seed%2?1:-1),age:0,stage:0,attack:'',
    damage:0,hitTime:0,points:[],lines:[],cool:0
  }
  setPhase(b,'arrival',1.42,'Break the two cyan modules')
  g.enemies.push(b)
}
export function bossDone(g){return !g.boss||g.boss.hp<=0}

function reward(g,value){
  g.p.scrap+=Math.round(value*(g.run.mods?.includes('scarcity')?.65:1))
}

// Modules absorb damage on their own side. A straight hit or a broken side
// routes through the remaining module. Spillover never disappears on a break.
export function bossHit(g,b,d,a,k,pierce){
  if(b.hp<=0||!Number.isFinite(d)||d<=0)return
  const vulnerable=b.state==='stunned'||b.state==='recover'
  const side=Math.sin(b.a-a)
  let first=side>0?1:0
  if(Math.abs(side)<.12)first=b.parts[1].hp<b.parts[0].hp?1:0
  const amount=Math.min(b.hp, Math.max(1,Math.round(d*(vulnerable?1.22:1))))
  b.hp-=amount
  b.flash=.084
  b.damage=amount
  b.hitTime=.42
  g.combo++;g.decay=3
  if(b.cool<=0){
    play('hit');b.cool=.073
    g.burst(b,8,0xffba3d)
  }
  let remaining=amount
  for(const i of [first,1-first]){
    const part=b.parts[i]
    if(part.hp<=0||!remaining)continue
    const loss=Math.min(remaining,part.hp)
    part.hp-=loss;remaining-=loss;part.flash=.16
    if(!part.hp){
      b.stage++
      const x=(i?1:-1)*b.r*.78
      g.burst({x:b.x+x*Math.cos(b.a),y:1.45,z:b.z-x*Math.sin(b.a)},28,0x29edef,true)
      reward(g,35);g.heal?.(10)
      play('break');g.impact(.24)
      b.vx=b.vz=0
      b.attack=''
      setPhase(b,'stunned',2.35,b.stage===2?'Core exposed · Attack now':'Module offline · Attack now')
    }
  }
  if(!b.hp){
    const duel=[20,22,24].includes(b.guardian)
    b.state='dead';b.tip=duel?'Rook is safe':'Interlock released'
    g.kills++;reward(g,110)
    g.bolts.length=0
    g.burst(b,48,duel?0x1dcadb:0xff8527,!duel);g.burst(b,30,duel?0xd2fcff:0xffd94a)
    g.impact(.34);play('boss')
  }
}

function strip(b,x,z,a,r,length,maxLength=30){
  if(Math.abs(x)>10||Math.abs(z)>10)return
  const dx=Math.sin(a),dz=Math.cos(a)
  const edge=(p,v)=>Math.abs(v)<1e-7?Infinity:((v>0?10:-10)-p)/v
  const start=Math.max(-length,-edge(x,-dx),-edge(z,-dz))
  const end=Math.min(maxLength,edge(x,dx),edge(z,dz))
  if(end>start)b.lines.push({x:x+dx*(start+end)*.5,z:z+dz*(start+end)*.5,a,r,len:end-start})
}

function warn(g,b){
  const p=g.p
  b.a=angle(b,p)
  b.attack=b.deck[b.turn%b.deck.length]
  if(b.guardian===4&&b.stage===2&&b.turn%3===0)b.attack='judgement'
  b.turn++;b.spin*=-1
  b.lines=[];b.points=[]
  b.origin={x:b.x,z:b.z}
  b.lock=b.a
  // Losing an attachment reduces coverage. The unarmored core retaliates faster.
  const count=2-b.stage
  switch(b.attack){
    case 'drag':b.radius=3.55;break
    case 'freeze':b.radius=5.65;break
    case 'decree':
      b.demand=(b.demand === undefined ? b.turn : b.demand + 1)%3
      if(b.demand===g.locked)b.demand=(b.demand+1)%3
      break
    case 'harpoons':{
      const a=b.spin>0?pi/2:0
      for(let j=-2;j<=2;j++){
        const v=clamp((a?p.z:p.x)+j*2.74,-9.5,9.5)
        if(j&&Math.abs(v)>=9.5)continue
        strip(b,a?-9.76:v,a?v:-9.76,a,.054,0)
      }
      break
    }
    case 'mirrors':{
      const a=angle(b,p)
      strip(b,b.x,b.z,a,.83,0)
      for(let i=0;i<=count;i++){
        const l=b.lines.at(-1)
        const x=l.x+.5*l.len*Math.sin(l.a),z=l.z+.5*l.len*Math.cos(l.a)
        const next=Math.abs(x)>Math.abs(z)?-l.a:pi-l.a
        strip(b,clamp(x,-9.99,9.99),clamp(z,-9.99,9.99),next,.83,0)
      }
      break
    }
    case 'shards':{
      b.burstIndex=0
      for(let i=0;i<8;i++)strip(b,b.x,b.z,b.a+i*pi/4,.048,0)
      break
    }
    case 'freight':case 'gust':{
      const a=b.spin>0?0:pi/2,x=a?0:p.x,z=a?p.z:0
      strip(b,x,z,a,1.62,30)
      const dir=(x+z)>0?-1:1
      if(count)strip(b,x+(a?0:dir*5),z+(a?dir*5:0),a,1.62,30)
      break
    }
    case 'toll':b.radius=b.r+1.55;break
    case 'collapse':b.radius=18;break
    case 'leap':{
      const e=10-b.r
      b.points.push({x:clamp(p.x,-e,e),z:clamp(p.z,-e,e),r:3.57})
      break
    }
    case 'spokes':
      for(let i=0;i<3+count;i++)strip(b,b.x,b.z,b.a+i*pi/(3+count),.63,30)
      break
    case 'stamp':{
      for(const d of [-1,0,1]){
        for(const e of [-1,0,1]){
          if(d*e&&count<2)continue
          const x=p.x+4.9*d,z=p.z+4.9*e
          if(Math.abs(x)<10&&Math.abs(z)<10)b.points.push({x,z,r:1.78})
        }
      }
      break
    }
    case 'bloom':{
      const n=5+count
      for(let j=0;j<n;j++){
        const a=b.a+j*2*pi/n
        b.points.push({x:b.x+4*Math.sin(a),z:b.z+4*Math.cos(a),a,r:1.62})
      }
      break
    }
    case 'weave':
      for(let i=-1;i<=1;i++){
        strip(b,p.x+i*5,p.z,0,.85,30)
        strip(b,p.x,p.z+i*5,pi/2,.85,30)
      }
      break
    case 'ram': {
      const dx=Math.sin(b.a),dz=Math.cos(b.a),edge=10-b.r
      b.reach=Math.min(15,Math.abs(dx)<.001?30:((dx>0?edge:-edge)-b.x)/dx,
        Math.abs(dz)<.001?30:((dz>0?edge:-edge)-b.z)/dz)
      strip(b,b.x,b.z,b.a,b.r+.05,0,b.reach)
      break
    }
    case 'press':b.radius=4.6+.38*count;break
    case 'suction':b.radius=4.8+.4*count;break
    case 'judgement':b.radius=4.86;break
    case 'tide':b.radius=b.r;break
    case 'salvo':{
      const side=count+1
      for(let j=-side;j<=side;j++)strip(b,b.x,b.z,b.a+j*.295,.052,0)
      break
    }
    case 'sweep':b.arms=(b.guardian===4?2:1)+count;break
    case 'grid':{
      const a=b.spin>0?pi/4:0
      strip(b,p.x,p.z,a,.87,30)
      strip(b,p.x,p.z,a+pi/2,.87,30)
      if(count===2)strip(b,b.x,b.z,a,.7,30)
      break
    }
    case 'kiln':{
      const a=b.spin>0?pi/2:0
      for(let j=-2;j<=2;j++){
        const offset=j*4.15+(b.turn%2?0:1.85)
        if(Math.abs(offset)<9.8)strip(b,Math.cos(a)*offset,-Math.sin(a)*offset,a,1,30)
      }
      break
    }
    case 'mortar':{
      b.points.push({x:p.x,z:p.z,r:2.25})
      const number=4+count
      for(let i=0;i<number;i++){
        const a=b.a+2*pi*i/number
        b.points.push({x:clamp(b.x+5*Math.sin(a),-9,9),z:clamp(b.z+5*Math.cos(a),-9,9),r:1.83})
      }
      break
    }
  }
  const [wind,,tip]=patterns[b.attack]
  setPhase(b,'telegraph',wind,prompt(b,tip))
  play('warning')
}

function prompt(b,tip){
  return b.attack==='decree'?'Order · Switch to '+['Ball','Wedge','Slab'][b.demand]:tip
}
function shoot(g,x,z,a,damage){
  const bolt={x,z,y:.69,r:.16,vx:0,vz:0,damage}
  push(bolt,a,11.8)
  g.bolts.push(bolt)
}
function launch(g,b){
  const [,time,tip]=patterns[b.attack]
  setPhase(b,'attack',time,prompt(b,tip))
  if(b.attack==='harpoons'){
    for(const l of b.lines)shoot(g,l.x-l.len*.5*Math.sin(l.a),l.z-l.len*.5*Math.cos(l.a),l.a,10)
    play('fire')
  }else if(b.attack==='leap'){
    b.x=b.points[0].x;b.z=b.points[0].z
    play('slam');g.burst(b,22,0xff7c1f)
  }else if(b.attack==='salvo'){
    for(const line of b.lines){
      shoot(g,b.x,b.z,line.a,10)
    }
    play('fire')
  }else if(['sweep','kiln','grid'].includes(b.attack))play('fire')
  else if(b.attack==='ram')play('boost')
  else{
    play('slam')
    if(b.attack==='mortar')for(const m of b.points)g.burst({...m,y:0},9,0xff7405)
    else g.burst(b,20,0xff9528)
  }
}

function attack(g,b,dt){
  const p=g.p,d=dist(b,p),a=angle(b,p),u=1-b.timer/b.duration
  switch(b.attack){
    case 'decree':
      if(p.form!==b.demand)g.hurt(15,a)
      break
    case 'drag':
      if(p.form!==2&&!p.dash&&!p.hop){
        p.x-=Math.sin(a)*dt*5.7;p.z-=Math.cos(a)*dt*5.7
        if(u>.75&&d<b.radius)g.hurt(11,a)
      }
      break
    case 'freeze':
      if(d<b.radius&&(p.form!==0||Math.hypot(p.vx,p.vz)<1.1))g.hurt(10,a)
      break
    case 'shards':
      if(b.burstIndex<=2&&u>=b.burstIndex*.41){
        for(const l of b.lines)shoot(g,b.x,b.z,l.a+b.spin*b.burstIndex*.18,9)
        b.burstIndex++;play('fire')
      }
      break
    case 'collapse':
      b.radius=18-16*u
      if(Math.abs(d-b.radius)<.93)g.hurt(10,a)
      break
    case 'toll':
      if(d>b.radius&&d<7.64)g.hurt(13,a)
      break
    case 'leap':case 'stamp':
      for(const m of b.points)if(dist(m,p)<m.r)g.hurt(13,angle(m,p))
      break
    case 'bloom':
      for(const m of b.points){
        const theta=m.a+u*.75*b.spin
        m.x=b.x+(4+5*u)*Math.sin(theta);m.z=b.z+(4+5*u)*Math.cos(theta)
        if(dist(m,p)<m.r)g.hurt(10,angle(m,p))
      }
      break
    case 'ram':{
      const l=b.reach*(1-Math.pow(1-u,1.5))
      b.x=b.origin.x+Math.sin(b.lock)*l
      b.z=b.origin.z+Math.cos(b.lock)*l
      b.travel+=b.reach*dt
      if(dist(b,p)<b.r+p.r+.12)g.hurt(12,b.lock)
      break
    }
    case 'suction':case 'press':
      if(d<b.radius)g.hurt(b.attack==='press'?13:11,a)
      break
    case 'judgement':
      if(d>b.radius)g.hurt(18,a)
      break
    case 'tide':
      b.radius=b.r+u*15
      if(Math.abs(d-b.radius)<.5+p.r*.6)g.hurt(10,a)
      break
    case 'mortar':
      for(const m of b.points)if(dist(m,p)<m.r)g.hurt(14,angle(m,p))
      break
    case 'sweep':
      b.a=b.lock+b.spin*u*pi*1.06
      if(p.form===0)break
      for(let i=0;i<b.arms;i++){
        const offset=a-b.a-i*2*pi/b.arms
        if(Math.cos(offset)>0&&Math.abs(Math.sin(offset)*d)<p.r+.1)g.hurt(11,a)
      }
      break
    case 'mirrors':case 'spokes':case 'gust':case 'freight':case 'weave':
    case 'kiln':case 'grid':
      for(const l of b.lines){
        const lateral=(p.x-l.x)*Math.cos(l.a)-(p.z-l.z)*Math.sin(l.a)
        const along=(p.x-l.x)*Math.sin(l.a)+(p.z-l.z)*Math.cos(l.a)
        if(Math.abs(lateral)<l.r&&Math.abs(along)<l.len*.5)g.hurt(13,a)
      }
      break
  }
}

export function updateBoss(g,dt){
  if(bossDone(g))return
  const b=g.boss,p=g.p
  const pace=(g.run.mods?.includes('rush')?1.1:1)*(b.chill>0?.83:1)
  const elapsed=dt*pace
  b.age+=dt
  b.timer=Math.max(0,b.timer-elapsed)
  b.flash=Math.max(0,b.flash-dt)
  b.cool=Math.max(0,b.cool-dt)
  b.hitTime=Math.max(0,b.hitTime-dt)
  for(const part of b.parts)part.flash=Math.max(0,part.flash-dt)
  switch(b.state){
    case 'idle':{
      const aim=angle(b,p),delta=aim-b.a
      b.a+=Math.atan2(Math.sin(delta),Math.cos(delta))*.16
      const d=dist(b,p)
      const turn=wardens[b.guardian-5]?.[4]??(b.guardian===3?1.45:b.guardian===1?1:.43)
      const heading=d<3.3?aim+b.spin*2.18:aim+b.spin*turn
      const speed=b.speed*(1+b.stage*.09)
      b.x+=Math.sin(heading)*elapsed*speed
      b.z+=Math.cos(heading)*elapsed*speed
      b.travel+=elapsed*speed
      confine(b)
      if(!b.timer)warn(g,b)
      break
    }
    case 'telegraph':
      // The aiming and collision point must follow a vaulting chassis.
      if(b.attack==='leap'){
        const f=(1-b.timer/b.duration)**2
        b.x=b.origin.x+(b.points[0].x-b.origin.x)*f
        b.z=b.origin.z+(b.points[0].z-b.origin.z)*f
      }
      if(b.attack==='gust'&&p.form!==2&&!p.dash&&!p.hop){
        p.x+=Math.cos(b.lines[0].a)*dt*2.8;p.z-=Math.sin(b.lines[0].a)*dt*2.8
        confine(p)
      }
      if(b.attack==='suction'&&p.form!==2&&!p.dash&&!p.hop&&dist(p,b)>p.r+b.r){
        const a=angle(p,b)
        p.x+=Math.sin(a)*dt*2.1;p.z+=Math.cos(a)*dt*2.1
      }
      if(!b.timer)launch(g,b)
      break
    case 'attack':
      attack(g,b,elapsed)
      if(!b.timer)setPhase(b,'recover',1.24-b.stage*.12,'Vents open · Strike now')
      break
    default:
      if(!b.timer)setPhase(b,'idle',1.15-b.stage*.13,b.stage===2?'Hit the exposed core':'Break the cyan modules')
  }
}
