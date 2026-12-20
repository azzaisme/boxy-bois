import assert from 'node:assert/strict'
import {Game} from '../entities.js'
import {upgrades,inventory,maxHp} from '../upgrades.js'
import {newRun,profile} from '../progression.js'
const idle={a:0,x:0,z:0,fire:false}
const fire={...idle,fire:true}
function setup(id){
 const run=newRun(profile(),'campaign',3)
 run.upgrades=[id]
 run.hp=maxHp(run)
 const g=new Game(run)
 g.queue=[];g.mission=null
 return g
}
const effects={
 coils:g=>{g.switch(0);g.step({...idle,z:1});return g.p.vz},
 wind:g=>{g.switch(0);g.active();return g.p.dash},
 reel:g=>g.cooldown(0),
 studs:g=>{const e=g.spawn('C',0,1.85);g.switch(0);g.step(fire);return e.hp},
 launch:g=>{g.switch(0);g.active();return g.rings.length},
 wake:g=>{g.switch(0);g.active();for(let i=0;i<15;i++)g.controller(idle);return g.rings.length},
 bank:g=>{g.spawn('S',5,5);g.switch(0);g.p.z=9.3;g.controller(fire);return g.bolts.length},
 magnet:g=>{g.loot.push({});g.switch(0);g.active();return g.loot[0].pulled},
 ghost:g=>{g.switch(0);g.active();for(let i=0;i<15;i++)g.controller(idle);return g.p.inv},
 drill:g=>{const e=g.spawn('G',0,1.64);g.switch(0);g.step(fire);return e.shield},
 prow:g=>{g.active();return g.p.dash},
 blade:g=>{const e=g.spawn('C',0,2.2);g.step(fire);return e.hp},
 turbo:g=>g.cooldown(1),
 scorch:g=>{const e=g.spawn('C',0,2.2);g.step(fire);return e.burn},
 shatter:g=>{const e=g.spawn('G',0,2);g.step(fire);return e.hp},
 mirror:g=>{g.spawn('L',0,4);g.bolts.push({x:0,z:1.1,y:1,vx:0,vz:-14});g.step(idle);return g.bolts[0].damage},
 reload:g=>{g.spawn('S',0,2);g.step(fire);return g.p.cd[1]},
 lance:g=>{g.active();return g.bolts.length},
 spray:g=>{g.spawn('C',0,2.2);g.controller(fire);return g.bolts.length},
 prism:g=>{g.spawn('L',0,-4);g.bolts.push({x:0,z:-1.1,y:1,vx:0,vz:14});g.step(idle);return g.bolts.length},
 hydraulics:g=>{g.land();return g.rings[0].max},
 valves:g=>g.cooldown(2),
 piston:g=>{g.land();return g.rings[0].damage},
 core:g=>{const e=g.spawn('C',0,1);g.land();g.projectiles();return e.burn},
 ice:g=>{const e=g.spawn('C',0,1);g.land();g.projectiles();return e.chill},
 pull:g=>{const e=g.spawn('S',0,4);g.switch(2);g.active();return e.vz},
 quench:g=>{g.land();g.spawn('L',0,4);g.bolts.push({x:0,z:2,y:1,vx:0,vz:0});for(let i=0;i<7;i++)g.projectiles();return g.bolts.length},
 bolts:g=>{g.land();return g.bolts.length},
 brace:g=>{g.land();return g.p.inv},
 echo:g=>{g.land();return g.delayed.length},
 hull:g=>g.p.hp,
 steel:g=>{g.hurt(20);return g.p.hp},
 grace:g=>{g.hurt(20);return g.p.inv},
 ward:g=>{g.hurt(20);return g.p.hp},
 regen:g=>{g.spawn('S',0,8);g.p.hp=80;for(let i=0;i<370;i++)g.systems();return g.p.hp},
 thorns:g=>{g.hurt(20);return g.rings.length},
 last:g=>{g.p.hp=25;g.hurt(20);return g.p.hp},
 drain:g=>{g.p.hp=58;for(let i=0;i<5;i++)g.hit(g.spawn('S',0,8),50,0,0);return g.p.hp},
 shield:g=>{g.spawn('S',0,8);for(let i=0;i<1700;i++)g.systems();return g.p.ward},
 restart:g=>{g.hurt(200);return g.p.hp},
 timer:g=>{g.hit(g.spawn('S',0,8),50,0,0);return g.decay},
 momentum:g=>{g.combo=6;const e=g.spawn('C',0,4);g.hit(e,60,0,0);return e.hp},
 swap:g=>{g.active();g.switch(0);g.active();return g.p.cd[0]},
 shift:g=>{g.switch(2);return g.rings.length},
 overdrive:g=>{g.switch(2);const e=g.spawn('C',0,4);g.hit(e,60,0,0);return e.hp},
 pulse:g=>{g.combo=5;const e=g.spawn('C',0,4);g.hit(g.spawn('L',0,2),60,0,0);return e.hp},
 comboWard:g=>{g.combo=11;g.hit(g.spawn('L',0,2),60,0,0);return g.p.ward},
 overload:g=>{g.active();g.switch(0);g.active();g.switch(2);g.active();return g.rings.length},
 cross:g=>{g.active();g.switch(0);g.active();return g.p.cd[1]},
 loop:g=>{g.active();g.combo=7;g.hit(g.spawn('L',0,2),60,0,0);return g.p.cd[1]},
 scoop:g=>g.radius,
 bounty:g=>{g.hit(g.spawn('L',0,2),60,0,0);return g.loot.reduce((a,b)=>a+b.value,0)},
 payday:g=>{g.combo=4;g.hit(g.spawn('L',0,2),60,0,0);return g.loot.reduce((a,b)=>a+b.value,0)},
 fury:g=>{g.p.hp=49;const e=g.spawn('C',0,4);g.hit(e,60,0,0);return e.hp},
 tracker:g=>{g.spawn('L',0,4);for(let i=0;i<190;i++)g.systems();return g.bolts.length},
 mine:g=>{g.hit(g.spawn('L',0,2),60,0,0);return g.rings.length},
 mark:g=>{const e=g.spawn('C',0,4);g.hit(e,60,0,0);g.hit(e,60,0,0);return e.hp},
 finish:g=>{const e=g.spawn('C',0,4);e.hp=40;g.hit(e,20,0,0);return e.hp},
 arc:g=>{g.hits=3;const e=g.spawn('C',0,4);g.hit(g.spawn('L',0,2),60,0,0);return e.hp},
 storm:g=>{g.spawn('S',0,4);for(let i=0;i<460;i++)g.systems();return g.bolts.length}
}
const originals=upgrades.filter(c=>!c.trigger)
assert.equal(originals.length,60)
assert.equal(new Set(upgrades.map(c=>c.id)).size,upgrades.length)
for(const {id,max} of originals){
 const test=effects[id]
 assert.ok(test,id)
 const old=test(setup(null)),fresh=test(setup(id))
 assert.notEqual(old,fresh,id)
 assert.equal(inventory({upgrades:Array(20).fill(id)})[id],max)
}
console.log('60/60 distinct upgrade effects and level caps proved')
