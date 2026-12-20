import assert from 'node:assert/strict'
import {Game} from '../entities.js'
import {upgrades,inventory,maxHp,chassis,triggers,outputs} from '../upgrades.js'
import {newRun,profile} from '../progression.js'
const idle={a:0,x:0,z:0,fire:false}
const fire={...idle,fire:true}
function setup(bot=0,ids=[]){
 const run=newRun(profile(),'campaign',42)
 run.bot=bot
 run.upgrades=ids
 run.hp=maxHp(run)
 const g=new Game(run)
 g.queue=[];g.mission=null
 return g
}
const testInput={
 boost:g=>{g.switch(0);g.active()},
 bank:g=>{g.switch(0);g.p.z=9.3;g.controller(fire)},
 strike:g=>{g.spawn('C',0,2);g.controller(fire)},
 parry:g=>{g.spawn('L',0,3);g.bolts.push({x:0,z:1.1,y:1,vx:0,vz:-14});g.step(idle)},
 land:g=>{g.switch(2);g.active();for(let j=0;j<26;j++)g.controller(idle)},
 guard:g=>{g.switch(2);for(let j=0;j<181;j++)g.controller(idle)},
 hurt:g=>g.hurt(10),
 drive:g=>{g.switch(0);for(let j=0;j<220;j++)g.controller({...idle,z:j<55||j>165?1:-1})},
 change:g=>g.switch(2),
 streak:g=>{for(let j=0;j<7;j++)g.hit(g.spawn('S',0,4),1,0,0)},
 kill:g=>{for(let j=0;j<3;j++)g.hit(g.spawn('S',0,4),50,0,0)},
 scrap:g=>{for(let j=0;j<3;j++)g.hit(g.spawn('S',0,0),50,0,0);g.collect()}
}
const testOutput={
 bees:g=>g.bolts.filter(b=>b.target).length===2,
 burst:g=>g.delayed.some(d=>d.ring.source==='mortar'),
 nova:g=>g.bolts.filter(b=>b.friend).length===10,
 frost:g=>g.rings.some(r=>r.source==='wake'),
 burn:g=>g.rings.some(r=>r.source==='fire'),
 net:g=>g.delayed.some(d=>d.ring.source==='net')&&g.enemies[0].vz<0,
 patch:g=>g.p.hp===53,
 reset:g=>g.p.cd.every(n=>n<1),
 mask:g=>g.p.inv===.6,
 bite:g=>g.enemies[0].acid===3,
 surge:g=>g.surge===36,
 jam:g=>g.bolts[0].dead&&g.bolts[1].damage===24
}
const parts=upgrades.filter(c=>c.trigger)
assert.equal(parts.length,144)
assert.equal(parts.length,outputs.length*triggers.length)
assert.equal(chassis.length,12)
assert.equal(new Set(upgrades.map(c=>c.id)).size,204)
for(const {id,trigger,output,lockout} of parts){
 const g=setup(0,[id])
 g.spawn('C',0,4)
 g.p.hp=50;g.p.cd.fill(1)
 g.bolts.push({x:0,z:3})
 g.trigger(trigger)
 assert.ok(testOutput[output](g),id)
 assert.equal(g.sockets[trigger].ready,lockout)
 assert.equal(inventory({upgrades:[id,id]})[id],1)
 const wired=setup(0,[id])
 testInput[trigger](wired)
 assert.ok(wired.sockets[trigger].ready>0,id)
}
for(const {id,hp} of chassis){
 const g=setup(id)
 assert.equal(g.p.hp,hp)
 g.spawn('C',0,2)
 g.spawn('C',1,4)
 g.controller(fire)
 if(id===3)assert.ok(g.effects.length)
 if(id===4)assert.ok(g.enemies[0].burn>0)
 if(id===6)assert.equal(g.p.ward,1)
 if(id===7||id===8)assert.equal(g.bolts.length,2)
 if(id===10)assert.ok(g.delayed.length)
 g.switch(0);g.active()
 g.switch(2);g.active()
 if(id===11)assert.deepEqual(g.p.cd,[0,0,0])
 g.land();for(let q=0;q<7;q++)g.projectiles()
 if(id===5)assert.ok(g.enemies[0].chill>0)
 if(id===9){
  g.p.hop=0;g.switch(1)
  g.bolts.push({x:0,z:g.p.z-1,y:1,vx:0,vz:14})
  g.projectiles()
  assert.ok(g.bolts.some(b=>b.source==='return'))
 }
 for(let i=0;i<500&&g.status==='play';i++){
  if(i%35===0)g.switch((g.p.form+1)%3)
  g.step({...fire,z:Math.cos(i/30),a:i/15})
  assert.ok([g.p.hp,g.p.x,g.p.z,g.p.vx,g.p.vz,...g.p.cd].every(Number.isFinite))
  assert.ok(g.enemies.every(e=>Number.isFinite(e.hp)))
 }
}
const locked=setup()
locked.locked=0;locked.switch(0)
assert.equal(locked.p.form,1)
console.log('144 event modules, 12 activation paths and 12 chassis passed.')
