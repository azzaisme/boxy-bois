import {clamp} from './math.js'
import {dt,dist,angle,move,push,separate,settle,confine} from './physics.js'
import {schedule,stream} from './waves.js'
import {play} from './audio.js'
import {inventory,maxHp,circuits} from './upgrades.js'
import {initMission,updateMission,missionDone} from './missions.js'
import {initBoss,updateBoss,bossDone,bossHit} from './boss.js'

// Radius, integrity, approach speed, attack range, warning, attack, recovery, damage.
const configs={
 S:[.53,25,3.55,2.4,.49,.19,.84,9],
 L:[.57,40,2.6,12,.96,.15,1.64,12],
 G:[.78,70,1.85,3,.74,.29,1.4,15],
 C:[1.04,150,1.45,4,1.38,.22,2,23]
}
const cyan=0x58ffff,amber=0xffb52a,fire=0xff5931,ice=0xa1e8ff,purple=0xca7dff
// Drive ratio, recharge ratio, boost strike, dash strike and slam force.
export const armorColors=[0x52f4ff,0xffb127,0xcc8aff]
const strikes=['boost','dash','slam']
const motors=[
 [1,1,0,55,43],[1.16,.89,28,42,32],[.85,1.14,45,59,55],
 [1.06,.96,10,50,40],[.95,1.05,18,49,41],[1,1,0,54,42],
 [.94,1.02,0,51,40],[1.14,.94,26,50,37],[1.02,1.07,0,38,32],
 [1.04,.95,8,52,46],[.88,1.12,51,56,54],[1.06,1,15,47,42]
]
function body(x,z,r){return {x,z,r,vx:0,vz:0,y:0,a:0,flash:0}}
function state(e,status,t){e.state=status;e.timer=t}

export class Game{
 constructor(run=null){
  this.run=run
  this.u=inventory(run)
  this.random=run?stream(run,233):Math.random
  const difficulty=run?.difficulty??1
  const mod=id=>run?.mods?.includes(id)
  const bot=run?.bot??0
  this.motor=motors[bot]
  const max=maxHp(run)
  const tier=(run?.zone||0)*.066+(run?.cycle||0)*.18
  this.armorScale=(1+tier)*[.92,1,1.12][difficulty]*(run?.route?.elite?1.17:1)
  this.pace=(mod('rush')?1.22:1)*[.9,1,1.06][difficulty]
  this.attackScale=(1+(run?.perks?.power||0)*.05)*[1.18,1,1][difficulty]*(mod('glass')?2:1)
  this.risk=[.55,1,1.25][difficulty]*(mod('glass')?2:1)*(1+(run?.cycle||0)*.12)
  this.scrapScale=mod('scarcity')?.65:1
  this.radius=5+(run?.perks?.magnet||0)*.65+(this.u.scoop||0)*2.5
  this.p={...body(0,0,.76),form:1,bot,paint:run?.paint??0xffac13,
    hp:clamp(run?.hp??max,0,max),maxHp:max,scrap:run?.scrap??0,
    roll:0,drive:0,motor:0,turn:0,ram:0,dash:0,hop:0,swap:0,inv:0,
    cd:[0,0,0],levels:[this.u.coils||0,this.u.prow||0,this.u.hydraulics||0]}
  this.pool=Array.from({length:480},()=>({life:0}));this.cursor=0
  this.wave=(run?.step||0)-1
  this.time=this.kills=0
  this.next()
 }
 next(){
  Object.assign(this.p,{vx:0,vz:0,vy:0,y:0,dash:0,hop:0,ram:0,inv:0,flash:0,swap:0,ward:(this.u.ward||0)+(this.p.bot===6?1:0)})
  this.sockets=circuits(this.u)
  this.odometer=this.anchor=this.pickups=this.surge=this.dashKills=0
  this.chord=[-Infinity,-Infinity,-Infinity]
  this.p.cd.fill(0)
  this.combo=this.decay=this.freeze=this.shake=0
  this.lastForm=-1
  this.recent=[-Infinity,-Infinity,-Infinity]
  this.bankReady=0;this.overdrive=this.restartUsed=this.wardGained=false
  this.switchTimer=this.hits=0
  this.repairIn=6;this.wardIn=28;this.trackerIn=3;this.stormIn=7
  this.struck=new Set()
  this.queue=schedule(++this.wave,this.run);this.clock=this.clear=0;this.status='play'
  this.enemies=[];this.bolts=[];this.rings=[];this.loot=[];this.effects=[];this.delayed=[]
  this.breaks=0;this.bufferedForm=null
  if(this.run){initMission(this);initBoss(this)}
  if(this.boss)this.fitArmor(this.boss,(this.boss.guardian+1)%3)
 }
 fitArmor(e,form){
  // Blackout removes a form. Leave its corresponding armor off.
  e.armor=form===this.locked?null:form
  e.armorColor=armorColors[form]
  e.openUntil=0
 }
 // Breaks reward an immediate handoff. Only direct shape strikes can
 // open a shell. Reflected bolts and passive parts still hit exposed cores.
 crack(e,form){
  e.armor=null;e.openUntil=this.time+3;e.opener=form
  this.breaks++
  this.p.cd.forEach((_,i)=>{if(i!==form)this.p.cd[i]=0})
  this.burst(e,30,armorColors[form],true);play('break');this.impact(.2)
  if(!e.boss){
    e.shield=false
    e.vx=e.vz=0
    state(e,'stunned',1.65)
  }
 }
 // Trigger timers are armed before payloads dispatch. Impacts from a module
 // can start another chain but cannot recursively fire the same circuit.
 trigger(input){
  const slot=this.sockets[input],p=this.p
  if(!slot||this.time<slot.ready||this.clear||!p.hp)return
  slot.ready=this.time+slot.lockout
  this.burst(p,7,cyan)
  for(const output of slot.outputs){
   switch(output){
    case 'bees':this.seek(p,2,16,1.3);break
    case 'burst':{
     const target=this.nearest(p)
     if(target)this.pulse(target,2.6,27,amber,'mortar',.15)
     break
    }
    case 'nova':
     for(let i=0;i<10;i++)this.shoot(p,p.a+i*Math.PI/5,21,null,amber)
     break
    case 'frost':this.pulse(p,6,16,ice,'wake');break
    case 'burn':{
     const target=this.nearest(p)
     if(target)this.pulse(target,3,1,fire,'fire')
     break
    }
    case 'net':this.pull(7);this.pulse(p,3,24,purple,'net',.29);break
    case 'patch':this.heal(3);break
    case 'reset':for(let i=0;i<3;i++)p.cd[i]=Math.max(0,p.cd[i]-.36);break
    case 'mask':p.inv=Math.min(2.5,p.inv+.6);break
    case 'bite':
     for(const e of this.enemies)if(dist(p,e)<=7){
      e.acid=3
      this.effects.push({x:p.x,z:p.z,tx:e.x,tz:e.z,color:0xaaff77,life:.28})
     }
     break
    case 'surge':this.surge=Math.min(108,this.surge+36);break
    case 'jam':this.invert(8);break
   }
  }
 }
 pull(radius){
  const p=this.p
  for(const e of this.enemies)if(!e.boss&&dist(p,e)<radius){
   this.effects.push({x:e.x,z:e.z,tx:p.x,tz:p.z,color:purple,life:.25})
   push(e,angle(e,p),Math.min(48,dist(e,p)*6.5))
  }
 }
 invert(radius){
  const p=this.p
  for(const b of this.bolts)if(!b.dead&&!b.friend&&dist(b,p)<=radius){
   b.dead=true;this.burst(b,4,purple);this.seek(b,1,24)
  }
 }
 switch(f){
  const p=this.p
  if(f===this.locked||f<0||f>2||this.status!=='play')return
  if(p.hop>0){this.bufferedForm=f;return}
  if(f===p.form)return
  if(p.dash){p.vx*=.22;p.vz*=.22}
  p.dash=0;p.form=f;p.swap=.135;p.r=[.59,.76,1][f]
  confine(p);play('shift',f);this.trigger('change');this.anchor=0
  this.overdrive=!!this.u.overdrive
  if(this.u.shift&&this.time>=this.switchTimer){
   this.switchTimer=this.time+2
   this.pulse(p,2.8,24,purple)
  }
 }
 burst(e,n,c=0xffad23,heavy=false){
  // Cosmetic particles never consume the seeded gameplay stream.
  const random=Math.random
  for(let i=0;i<n;i++){
   const v=this.pool[this.cursor++%this.pool.length],a=random()*6.28,k=random()*6
   Object.assign(v,{x:e.x,z:e.z,y:(e.y||0)+.34,vx:k*Math.cos(a),vz:k*Math.sin(a),vy:random()*6,
    life:.16+random()*(heavy?.69:.29),size:heavy?.09+random()*.24:.036+random()*.052,
    c:heavy&&i%2?0x44505e:c,smoke:heavy&&i%5===0})
  }
 }
 impact(force){this.shake=force*(1+Math.min(10,this.combo)*.04);this.freeze=force>.19?3:2}
 heal(amount){
  const p=this.p
  if(p.hp>0&&p.hp<p.maxHp){
   p.hp=Math.min(p.hp+amount,p.maxHp)
   this.burst(p,8,0x5bffaf)
  }
 }
 hurt(damage,a=0){
  const p=this.p,u=this.u
  if(p.inv>0||p.hop>0||p.dash>0||!p.hp||this.clear)return
  if(p.ward>0){
   p.ward--;p.inv=.85;this.trigger('hurt');this.burst(p,17,cyan);play('ping');return
  }
  const old=p.hp
  const reduction=(p.form===2?.43:1)*(1-.09*(u.steel||0))*(u.last&&old<p.maxHp*.3?.65:1)
  p.hp=Math.max(0,p.hp-Math.ceil(damage*this.risk*reduction))
  if(p.hp<old)this.untouched=false
  if(p.form!==2)push(p,a,p.bot===2?6:9)
  this.repairIn=6
  p.inv=.83+.28*(u.grace||0);p.flash=.11
  this.burst(p,14,0xffb31e,Math.floor(old*4/p.maxHp)!==Math.floor(p.hp*4/p.maxHp))
  this.impact(.17);play('damage')
  this.trigger('hurt')
  if(u.thorns)this.pulse(p,3.8,42*u.thorns,amber)
  if(!p.hp){
   if(u.restart&&!this.restartUsed){
    this.restartUsed=true
    p.hp=Math.ceil(p.maxHp*.35);p.inv=2
    this.burst(p,50,cyan);play('repair')
   }else this.status='defeat'
  }
 }
 // Contact, projectile and pulse attacks share a single damage path, including
 // shields and multipart bosses. Secondary arcs cannot recursively proc arcs.
 hit(e,d,a,k,pierce=false,source='impact'){
  if(e.hp<=0)return
  const p=this.p,u=this.u
  const strike=source==='return'?1:strikes.indexOf(source)
  const shielded=e.shield
  if(e.armor!=null){
   if(strike!==e.armor){
    if(!(e.blockedUntil>this.time)){
     e.blockedUntil=this.time+.52
     this.burst(e,8,armorColors[e.armor]);play('ping')
    }
    return
   }
   this.crack(e,strike)
   d=Math.max(d,[48,60,62][strike])
  }else if(e.openUntil>this.time&&strike>=0&&strike!==e.opener){
   e.openUntil=0
   d=Math.max(d,48)*2
   this.burst(e,18,cyan);play('clear')
  }
  let power=this.attackScale
  if(this.locked===1&&source==='slam')pierce=true
  if(e.shield&&!pierce&&Math.cos(a-e.a)<-.25){this.burst(e,4);return}
  if(this.surge){d+=this.surge;this.surge=0}
  if(e.acid>0)power*=1.3
  if(p.bot===4&&e.burn>0&&source!=='burn')power*=1.2
  if(p.bot===5&&e.chill>0&&source==='dash'){
   d+=42;e.chill=0;this.burst(e,18,ice)
  }
  if(u.shatter&&source==='dash'&&(shielded||e.boss&&e.stage<2))power*=1+.4*u.shatter
  if(u.momentum)power*=1+Math.min(this.combo,15)*.02
  if(u.fury&&p.hp<p.maxHp*.5)power*=1.28
  if(u.finish&&e.hp<.3*e.maxHp)power*=1.5
  if(u.mark&&e.tag>0)power*=1.25
  if(this.overdrive){power*=1.3;this.overdrive=false}
  d=Math.max(1,Math.round(d*power))
  if(e.boss){
   const stage=e.stage
   bossHit(this,e,d,a,k,pierce)
   if(e.hp>0&&stage!==e.stage)this.fitArmor(e,(e.guardian+1+e.stage)%3)
  }else{
   if(e.shield&&pierce){e.shield=false;this.burst(e,17,0xaac1c4,true);play('break')}
   this.combo++;e.hp-=d;e.flash=.1
   this.burst(e,7+Math.min(16,this.combo))
   if(e.hp<=0)this.destroy(e)
   else{
    play('hit')
    if(source!=='burn'){
     if(e.openUntil>this.time)state(e,'stunned',Math.max(e.timer,.52))
     else if(e.type!=='C'||e.state!=='telegraph')state(e,'stunned',.52)
     push(e,a,k*(e.type==='C'?.22:1))
    }
   }
  }
  this.decay=3+1.5*(u.timer||0)
  const combo=this.combo,hits=++this.hits
  if(e.hp>0){
   if(u.mark){e.tag=3;if(!e.boss)e.mark=3}
   if(source==='fire'||((u.scorch||p.bot===4)&&source==='dash')||((u.core||p.bot===4)&&source==='slam')){
    if(!(e.burn>0))e.tick=.5
    e.burn=2
   }
   if(((u.ice||p.bot===5)&&source==='slam')||source==='wake'||(u.mirror&&source==='return'))e.chill=3
  }else{
   if(p.bot===6&&source==='dash'&&++this.dashKills%3===0)this.heal(6)
   if(u.reload&&source==='dash')p.cd[1]=Math.max(0,p.cd[1]-.22)
   if(u.drain&&this.kills%5===0)this.heal(4*u.drain)
  }
  if(combo%7===0)this.trigger('streak')
  if(p.bot===3&&(source==='dash'||source==='slam'))this.chain(e,2,22)
  if(u.comboWard&&!this.wardGained&&combo>=12){
   this.wardGained=true;p.ward++;this.burst(p,15,cyan)
  }
  if(u.loop&&combo%8===0){p.cd.fill(0);this.burst(p,8,purple)}
  if(source!=='arc'){
   const chain=u.pulse&&combo%6===0
   if(chain||u.arc&&hits%4===0)this.chain(e,chain?3:1,chain?24:32)
  }
 }
 destroy(e){
  this.kills++;if(this.kills%3===0)this.trigger('kill');play('kill');this.burst(e,15,0xda6925,true)
  if(this.u.mine)this.pulse(e,2.5,30,fire)
  const amount=this.run?{S:4,L:6,G:8,C:13}[e.type]:{S:12,L:18,G:24,C:42}[e.type]
  const bonus=2*(this.u.bounty||0)+(this.u.payday&&this.combo>=5?3:0)
  const value=Math.round(this.scrapScale*(amount+bonus))
  for(let j=0;j<3;j++){
   const gem={...body(e.x,e.z,.13),y:.6,vy:3+this.random()*2,
      value:Math.floor((value+j)/3)}
   push(gem,j*2.09,3);this.loot.push(gem)
  }
 }
 nearest(from,exclude=null){
  let best=null,range=Infinity
  for(const e of this.enemies)if(e.hp>0&&!exclude?.has(e)){
   const d=dist(from,e)
   if(d<range){range=d;best=e}
  }
  return best
 }
 chain(from,count,damage){
  const excluded=new Set([from])
  for(let i=0;i<count;i++){
   const e=this.nearest(from,excluded)
   if(!e||dist(from,e)>8)return
   this.effects.push({x:from.x,z:from.z,tx:e.x,tz:e.z,color:cyan,life:.16})
   this.hit(e,damage,angle(from,e),2,false,'arc')
   excluded.add(e);from=e
  }
 }
 pulse(from,max,damage,color=cyan,source='pulse',delay=0){
  const ring={x:from.x,z:from.z,r:0,max,damage,color,source,hits:new Set()}
  if(delay)this.delayed.push({at:this.time+delay,ring})
  else this.rings.push(ring)
 }
 shoot(from,a,damage,target=null,color=cyan,source='bolt'){
  if(this.bolts.length>=128)return
  const b={...body(from.x,from.z,.16),y:.65,friend:true,damage,color,source,target,ttl:2.1}
  push(b,a,21);this.bolts.push(b)
 }
 seek(from,n,damage,spread=.2){
  const target=this.nearest(from)
  if(!target)return
  for(let i=0;i<n;i++)this.shoot(from,angle(from,target)+(i-(n-1)/2)*spread,damage,target,purple)
 }
 cooldown(f){
  const p=this.p,u=this.u
  const base=[1.05-.13*(u.reel||0),.85-.1*(u.turbo||0),
   1.95-(this.run?.22*(u.valves||0):.14*p.levels[2])][f]
  return Math.max(.38,base*this.motor[1])
 }
 active(){
  const p=this.p,f=p.form,u=this.u
  if(p.cd[f]>0||p.hop||p.dash)return
  p.cd[f]=Math.max(.35,this.cooldown(f)-(u.swap&&this.lastForm>=0&&this.lastForm!==f?.18:0))
  if(p.bot===11){
   this.chord[f]=this.time
   if(this.chord.every(t=>this.time-t<=6)){
    this.chord.fill(-Infinity);p.cd.fill(0);this.pulse(p,6,60,purple);this.burst(p,20,purple)
   }else if(this.lastForm!==f&&this.lastForm!==-1)this.pulse(p,3.7,22,cyan)
  }
  if(p.bot===8&&f!==2)this.seek(p,f+1,14,1.5)
  this.lastForm=f;this.recent[f]=this.time
  if(u.cross)for(let i=0;i<3;i++)if(i!==f)p.cd[i]=Math.max(0,p.cd[i]-.25)
  if(u.overload&&this.recent.every(time=>this.time-time<=6)){
   this.recent.fill(-Infinity)
   this.pulse(p,5.2,60,purple);this.burst(p,24,purple)
  }
  p.vx=p.vz=0
  if(f===2){
   p.hop=.4;p.vy=10
   if(u.pull||p.bot===10)this.pull(8)
  }else{
   this.struck.clear()
   if(f===0){
    p.dash=.23*(1+.18*(u.wind||0))
    push(p,p.a,(18+p.levels[0])*this.motor[0])
    this.trigger('boost')
    if(p.bot===3)this.seek(p,1,30)
    if(p.bot===4)this.pulse(p,3.4,14,fire,'fire',.25)
    if(p.bot===9)this.invert(6)
    if(u.launch)this.pulse(p,2.6,26*u.launch,amber)
    if(u.magnet||p.bot===6)for(const gem of this.loot)gem.pulled=true
   }else{
    p.dash=.2+.027*p.levels[1];push(p,p.a,26)
    if(p.bot===7)for(const side of [-1,1])this.shoot(p,p.a+side*1.25,36,null,ice)
    if(p.bot===1||u.lance)this.shoot(p,p.a,(p.bot===1?24:0)+28*(u.lance||0))
   }
  }
  play('boost',f)
 }
 land(){
  const p=this.p,u=this.u
  p.y=p.vy=0;this.impact(.26);play('slam');this.burst(p,32)
  const radius=4+(this.run?.65:.45)*p.levels[2]+(p.bot===2?1.1:0)
  const power=this.motor[4]+18*(u.piston||0)
  this.pulse(p,radius,power,cyan,'slam')
  this.trigger('land')
  if(p.bot===7)for(let i=0;i<4;i++){
   const a=p.a+Math.PI*(.25+i*.5)
   this.pulse({x:p.x+3*Math.sin(a),z:p.z+3*Math.cos(a)},2.8,24,ice,'wave',.17)
  }
  if(p.bot===8)this.seek(p,3,14,1.5)
  if(p.bot===9)this.invert(8)
  if(p.bot===1)this.pulse(p,radius,.6*power,purple,'slam',.25)
  if(u.echo)this.pulse(p,radius,.75*power,amber,'slam',.44)
  if(u.bolts)for(let i=0;i<8;i++)this.shoot(p,p.a+i*Math.PI/4,20)
  if(u.brace||p.bot===6)p.inv=Math.max(p.inv,.55)
 }
 controller(input){
  if(this.bufferedForm!=null&&!this.p.hop){
   this.switch(this.bufferedForm);this.bufferedForm=null
  }
  const p=this.p,f=p.form,u=this.u
  for(const k of ['flash','inv','swap'])p[k]=Math.max(0,p[k]-dt)
  for(let i=0;i<3;i++)p.cd[i]=Math.max(0,p.cd[i]-dt)
  if(!p.dash){
   const delta=input.a-p.a
   const rotation=Math.atan2(Math.sin(delta),Math.cos(delta))*(input.fire?1:.4)
   p.turn+=rotation;p.a+=rotation
  }
  if(input.fire&&!this.clear)this.active()
  if(p.hop){
   p.hop=Math.max(0,p.hop-dt);p.vy-=50*dt;p.y=Math.max(0,p.y+p.vy*dt)
   if(!p.hop)this.land()
  }else if(p.dash){
   this.burst(p,3,f?amber:cyan)
  }else{
   let v=[9+p.levels[0]*(this.run?.81:.7),6.1,3.8][f]*this.motor[0]
   const acc=[.077,.21,.14][f]
   if(f===1)v*=.78+.22*Math.abs(Math.sin(p.a)*input.x+Math.cos(p.a)*input.z)
   p.vx+=(input.x*v-p.vx)*acc;p.vz+=(input.z*v-p.vz)*acc
  }
  const vx=p.vx,vz=p.vz,oldX=p.x,oldZ=p.z
  move(p,f===0?1+.055*p.levels[0]:0)
  if((this.odometer+=Math.hypot(p.x-oldX,p.z-oldZ))>=20){
   this.odometer-=20;this.trigger('drive')
  }
  if(f===2&&(this.anchor+=dt)>=3){this.anchor=0;this.trigger('guard')}
  const rebound=f===0&&(vx*p.vx<0||vz*p.vz<0)
  if(rebound)this.trigger('bank')
  if(rebound&&u.bank&&this.time>=this.bankReady){
   this.seek(p,2,24);this.bankReady=this.time+.25
  }
  const speed=Math.hypot(p.vx,p.vz)
  p.drive+=(p.vx*Math.sin(p.a)+p.vz*Math.cos(p.a))*dt
  p.roll+=speed*dt*1.6
  p.motor+=dt*(1.5+Math.min(6,speed*.49))
  p.ram+=((p.dash&&f===1?.38:0)-p.ram)*(p.dash?.62:.21)
  if(p.hp<p.maxHp*.5&&Math.random()<.16)this.burst(p,2)
  for(const e of this.enemies){
   if(e.hp<=0)continue
   const drill=p.dash&&f===0&&(p.bot===1||p.bot===7||p.bot===10||u.drill)
   if(p.dash&&dist(p,e)<p.r+e.r+(f===1?.31:.08)&&!this.struck.has(e)){
    const first=this.struck.size===0
    this.struck.add(e)
    if(f===1){
     if(first)this.trigger('strike')
     this.hit(e,this.motor[3]+16*(u.blade||0),p.a,12,true,'dash')
     this.impact(.16)
     if(first&&p.bot===10)this.pulse(e,3.5,24,purple,'sink',.35)
     if(first&&p.bot===2)this.pulse(e,2.9,24,amber)
     if(first&&u.spray)for(let i=-1;i<=1;i++)this.shoot(e,p.a+i*.55,18)
    }else{
     const damage=Math.max(e.type==='L'?40:0,this.motor[2])+30*(u.studs||0)+(u.drill?55:0)
     if(damage>0||e.armor===0||e.openUntil>this.time)this.hit(e,damage,angle(p,e),10,p.bot===10||!!u.drill,'boost')
    }
   }
   if(!p.hop&&!drill&&!(p.dash&&f===1))
    separate(p,e,e.boss?1:f===2?0:e.shield?.96:.62,f===0||e.shield)
  }
  if(p.dash){
   p.dash=Math.max(0,p.dash-dt)
   if(!p.dash){
    if(f===1){p.vx*=.17;p.vz*=.17}
    else{
     if(p.bot===5||u.wake)this.pulse(p,3.1,24,ice,'wake')
     if(u.ghost)p.inv=Math.max(p.inv,.35)
    }
   }
  }
  confine(p)
 }
 ai(e){
 let [r,h,speed,range,wind,duration,recover,damage]=configs[e.type],p=this.p,d=dist(e,p),a=angle(e,p)
 const pace=this.pace*(e.chill>0?.55:1)
 speed*=pace
 e.timer-=dt*pace;e.flash-=dt
 e.vx*=.85;e.vz*=.85
 if(e.state==='approach'){
 e.a=a
 if(d<=range&&e.wait<=0){
 e.sweep=e.type==='L'&&(e.armor===0||++e.volley%3===0)
 state(e,'telegraph',e.sweep?1.25:wind);e.vx=e.vz=0
 }else{
 e.wait-=dt
 let dir=e.type==='L'&&d<10?a+1.73:a
 push(e,dir,speed*.15)
 }
 }else if(e.state==='attack'){
 if(e.sweep){
 e.beam=e.a+(.45-e.timer)*1.48
 const offset=angle(e,p)-e.beam
 if(Math.cos(offset)>0&&Math.abs(Math.sin(offset)*d)<p.r+.1){
   if(p.form!==0)this.hurt(damage,e.beam)
   else if(e.armor===0)this.hit(e,48,angle(p,e),2,false,'boost')
 }
 }else if(e.type!=='L'&&e.type!=='C'){
 e.vx=e.vz=0;push(e,e.a,(e.type==='S'?14:10)*pace)
 if(d<r+p.r+.22)this.hurt(damage,e.a)
 }
 if(e.timer<=0)state(e,'recover',recover)
 }else if(e.timer<=0){
 if(e.state==='telegraph'){
 state(e,'attack',duration)
 if(e.sweep){
 e.beam=e.a-.66
 e.timer=.9
 play('fire')
 }else if(e.type==='L'){
 let b=body(e.x,e.z,.16);push(b,e.a,14);b.y=.65;this.bolts.push(b);play('fire')
 }
 if(e.type==='C'){
 play('slam');this.burst(e,25);this.shake=.17
 if(d<4.35){
   // Standing firm in Slab drives the shock back into the anchors.
   if(e.armor===2&&p.form===2&&!p.hop)this.hit(e,62,angle(p,e),5,false,'slam')
   else this.hurt(damage,a)
 }
 }
 }else{
 state(e,'approach',0);e.wait=e.type==='L'?.8:0
 }
 }
 const oldX=e.x,oldZ=e.z
 move(e)
 e.travel=(e.travel||0)+(e.x-oldX)*Math.sin(e.a)+(e.z-oldZ)*Math.cos(e.a)
 }
 projectiles(){
  const p=this.p,u=this.u
  for(const b of this.bolts){
   if(b.dead)continue
   if(!b.friend&&!this.queue.length&&!this.enemies.some(e=>e.hp>0)){b.dead=true;continue}
   if(b.target){
    if(b.target.hp<=0)b.target=this.nearest(b)
    if(b.target){
     const heading=angle(b,b.target)
     b.vx+=(Math.sin(heading)*21-b.vx)*.37
     b.vz+=(Math.cos(heading)*21-b.vz)*.37
    }
   }
   if(b.ttl!==undefined&&(b.ttl-=dt)<=0){b.dead=true;continue}
   b.x+=b.vx*dt;b.z+=b.vz*dt
   if(b.friend){
    for(const e of this.enemies)if(e.hp>0&&dist(e,b)<e.r+.28){
     this.hit(e,b.damage??65,angle(b,e),8,false,b.source||'bolt');b.dead=true;break
    }
   }else if(dist(p,b)<p.r+.28){
    const arc=(55+6*p.levels[1])*Math.PI/180
    if(p.form===1&&(p.bot===9||u.prism||Math.cos(angle(p,b)-p.a)>Math.cos(arc))){
     const target=this.nearest(b)
     b.friend=true;b.vx=b.vz=0;b.damage=65+(u.mirror?40:0);b.source='return';b.color=cyan
     push(b,target?angle(b,target):p.a,21);play('ping');this.burst(b,12,cyan)
     this.trigger('parry')
     if(p.bot===9)this.seek(b,2,20,1.1)
     if(u.prism)this.seek(b,2,32,.74)
    }else{this.hurt(b.damage??12,angle(b,p));b.dead=true}
   }
  }
  for(const ring of this.rings){
   ring.r=Math.min(ring.max,ring.r+dt*17)
   if(ring.source==='slam'&&u.quench)for(const b of this.bolts){
    if(!b.friend&&!b.dead&&dist(b,ring)<=ring.r+.22){b.dead=true;this.burst(b,4,cyan)}
   }
   for(const e of this.enemies){
    const d=dist(ring,e)
    if(d<=ring.r+e.r&&!ring.hits.has(e)){
     ring.hits.add(e)
     this.hit(e,ring.damage,angle(ring,e),Math.max(4,18-2*d),false,ring.source)
    }
   }
  }
  this.bolts=this.bolts.filter(b=>!b.dead&&Math.max(Math.abs(b.x),Math.abs(b.z))<10.2)
  this.rings=this.rings.filter(r=>r.r<r.max)
 }
 collect(){
  for(const v of this.pool)if(v.life>0){
   v.life-=dt;v.x+=v.vx*dt;v.z+=v.vz*dt
   v.vy-=dt*18;v.y+=dt*v.vy
   if(v.y<0){v.y=.01;v.vy*=-.42}
  }
  this.loot=this.loot.filter(g=>{
   g.vy-=dt*18;g.y+=g.vy*dt
   if(g.y<.14){g.y=.14;g.vy*=-.47}
   g.vx*=.91;g.vz*=.91
   if(this.clear||g.pulled||dist(g,this.p)<this.radius)push(g,angle(g,this.p),this.clear||g.pulled?2.4:1.45)
   move(g,.55)
   if(dist(g,this.p)<1){this.p.scrap+=g.value;if(++this.pickups%9===0)this.trigger('scrap');play('pickup',this.combo);return false}
   return true
  })
 }
 systems(){
  const p=this.p,u=this.u
  if(this.effects.length)this.effects=this.effects.filter(f=>(f.life-=dt)>0)
  if(this.delayed.length)this.delayed=this.delayed.filter(event=>{
   if(event.at>this.time)return true
   if(event.ring)this.rings.push(event.ring)
   if(event.storm)for(const e of this.enemies)if(e.hp>0&&dist(p,e)<10){
    this.shoot(p,angle(p,e),16,e,amber)
   }
   return false
  })
  if(!this.enemies.length)return
  if(u.regen&&(this.repairIn-=dt)<=0){this.heal(1);this.repairIn=3}
  if(u.shield&&!p.ward&&(this.wardIn-=dt)<=0){
   p.ward=1;this.wardIn=28;this.burst(p,11,cyan)
  }
  if(u.tracker&&(this.trackerIn-=dt)<=0){this.seek(p,u.tracker,28,.5);this.trackerIn=3}
  if(u.storm&&(this.stormIn-=dt)<=0){
   for(let i=0;i<3;i++)this.delayed.push({at:this.time+i*.22,storm:true})
   this.burst(p,12,amber);this.stormIn=7
  }
  for(const e of this.enemies){
   if(e.acid>0)e.acid-=dt
   if(e.chill>0)e.chill-=dt
   if(e.tag>0){e.tag-=dt;if(!e.boss)e.mark=e.tag}
   if(e.burn>0){
    e.burn=Math.max(0,e.burn-dt);e.tick-=dt
    if(e.tick<.00001){
     e.tick+=.5
     this.hit(e,8,angle(p,e),0,true,'burn')
    }
   }
  }
 }
 spawn(type,x,z){
  const [r,h]=configs[type],hp=Math.round(h*this.armorScale)
  const e={...body(x,z,r),type,hp,maxHp:hp,phase:this.time*2.13+x*.73+z*.19,volley:0,shield:type==='G'}
  confine(e);state(e,'spawn',.75);this.enemies.push(e)
  return e
 }
 step(input){
  if(this.status!=='play')return
  if(this.freeze>0){this.freeze--;return}
  this.time+=dt;this.clock+=dt;this.shake*=.82
  this.decay=Math.max(0,this.decay-dt)
  if(!this.decay){this.combo=0;this.wardGained=false}
  // In campaign mode the objective and reinforcements share the same clock.
  if(this.queue.length&&(!this.run||this.enemies.length<14)&&
     ((!this.run&&!this.enemies.length)||this.queue[0].at<=this.clock)){
   const {type,x,z,at,armor}=this.queue.shift()
   this.clock=Math.max(this.clock,at)
   const unit=this.spawn(type,x,z)
   if(armor!=null)this.fitArmor(unit,armor)
  }
  if(this.run)this.systems()
  this.controller(input);this.projectiles()
  this.enemies=this.enemies.filter(e=>e.hp>0)
  for(const e of this.enemies)if(!e.boss)this.ai(e)
  if(this.run&&this.p.hp&&!this.clear){
   updateMission(this,dt)
   if(this.p.hp)updateBoss(this,dt)
   this.enemies=this.enemies.filter(e=>e.hp>0)
  }
  // Heavy bosses own their movement. Never let ordinary contact resolution
  // translate an arena-sized telegraph or drag a boss around with the player.
  const drill=this.p.form===0&&this.p.dash&&(this.p.bot===1||this.p.bot===7||this.p.bot===10||this.u.drill)
  const normal=this.boss?this.enemies.filter(e=>!e.boss):this.enemies
  settle(drill?{...this.p,form:1}:this.p,normal)
  this.collect()
  if(!this.enemies.length&&!this.queue.length&&this.p.hp&&
     (!this.run||missionDone(this)&&bossDone(this))){
   this.bolts.length=0
   this.clear+=dt
   if(this.clear>1.25&&!this.loot.length)this.status=!this.run&&this.wave===11?'victory':'bay'
  }
 }
}
