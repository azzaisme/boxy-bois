import assert from 'node:assert/strict'
import {Game} from '../entities.js'
import {tune,locate,simulate} from '../tour.js'
import {newRun,profile,load,write,repair,checkpoint,settleRoom,finishFilm,advance,setRoute} from '../progression.js'
import {paths} from '../waves.js'
import {dt,dist} from '../physics.js'

const idle={a:0,x:0,z:0,fire:false}
const data=profile()
const room=(zone,site,kind)=>new Game({zone,step:6,site,room:1,seed:1,route:{kind,lane:0}})
// Each hazard can hit a guard only once, even at an intersection.
{
 const g=room(1,16,'solar')
 g.queue=[{at:100,type:'S',x:0,z:9}]
 g.mission.nextHazard=0;g.step(idle)
 g.p.x=g.p.z=6
 while(g.time<1.65)g.step(idle)
 const e=g.spawn('C',0,0),initial=e.hp
 while(g.time<1.82)g.step(idle)
 assert.equal(initial-e.hp,38)
}
for(const [event,step] of [[174,4],[156,14]]){
 const r=newRun(data,'league',1,event)
 Object.assign(r,{room:4,step,zone:Math.floor(step/5)});locate(r)
 const g=new Game(r);tune(g)
 let ordered=false
 for(let i=0;i<4000;i++){
  g.p.hp=g.p.maxHp
  simulate(g,dt,idle)
  if(g.boss.attack==='decree'&&g.boss.state==='telegraph'){
   assert.notEqual(g.boss.demand,g.locked);ordered=true
  }
 }
 assert.ok(ordered)
}
for(const side of [-1,1]){
 const g=new Game({zone:0,step:4,site:0,room:4,seed:1})
 const b=g.boss
 Object.assign(b,{x:0,z:0,a:0});g.p.x=side*5
 // Open the plate before measuring which module the projectile hits.
 g.hit(b,60,0,0,true,'dash')
 const difference=b.parts[1].hp-b.parts[0].hp
 g.shoot({x:-3,z:0},Math.PI/2,50)
 for(let i=0;i<4;i++)g.projectiles()
 assert.equal(b.parts[1].hp-b.parts[0].hp-difference,50)
}
for(let form=0;form<3;form++){
 const r={mode:'campaign',chapter:7,step:24,zone:4,room:4,route:{kind:'boss'},seed:1};locate(r)
 const g=new Game(r);tune(g);const b=g.boss;g.switch(form)
 Object.assign(b,{x:0,z:0,state:'idle',timer:0,turn:3});g.p.z=2
 g.step(idle);assert.equal(b.attack,'toll')
 while(b.state==='telegraph')g.step(idle)
 assert.ok(dist(g.p,b)<b.radius)
 g.step(idle);assert.equal(g.p.hp,g.p.maxHp)
}
{
 const r={mode:'campaign',chapter:20,step:1,zone:0,room:1,site:15,route:{kind:'forge',lane:0,elite:false},seed:1}
 const g=new Game(r)
 assert.equal(g.queue.length,new Game({...r,chapter:19}).queue.length+4)
 g.queue=[];g.shoot(g.p,0,15)
 for(let i=0;i<300;i++)g.step(idle)
 assert.equal(g.bolts.length,0)
}
{
 const r=newRun(data,'endless',10)
 r.difficulty=0;r.upgrades=['hurt_patch']
 const g=new Game(r)
 g.untouched=true;g.switch(2)
 const hp=g.p.hp
 g.hurt(9,0);assert.equal(g.p.hp,hp);assert.equal(g.untouched,false)
 r.bot=3;r.upgrades=['loop']
 const coil=new Game(r)
 const e=coil.spawn('C',3,3);coil.spawn('C',2,4);coil.spawn('C',4,3)
 coil.combo=7;coil.p.cd.fill(1);coil.hit(e,5,0,0,true,'dash')
 assert.equal(coil.combo,10);assert.deepEqual([...coil.p.cd],[0,0,0])
}
let raw=null
globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>raw=v}
{
 const a=load(),b=load();a.owned.push(1)
 assert.ok(write(a));assert.equal(write(b),false)
 assert.deepEqual(load().owned,[0,1])
 const r=newRun(data,'campaign',111)
 r.site=20;r.guardian=-1
 checkpoint(data,r)
 const repaired=load().saves.campaign
 assert.equal(repaired.site,0);assert.equal(repaired.guardian,0)
}
for(const [mode,n,max] of [['campaign',5,75],['campaign',16,70],['league',0,50],['league',7,35]]){
 const r=newRun(data,mode,7,n)
 finishFilm(data,r)
 settleRoom(data,r,{status:'bay',kills:1,p:{hp:72,scrap:100}})
 assert.equal(r.hp,max);assert.ok(!repair(r));assert.equal(r.scrap,100)
 r.hp=max-2;assert.ok(repair(r));assert.equal(r.hp,max)
}
{
 const r=newRun(data,'league',1,41)
 for(let i=0;i<=11;i++){
   settleRoom(data,r,{status:'bay',kills:1,p:{hp:i===11?35:135,scrap:100}})
   if(i<11){advance(r);setRoute(r,paths(r)[0])}
 }
 assert.equal(r.upgrades.at(-1),'hull');assert.equal(r.hp,80)
}
console.log('Blind review combat, upgrades, missions, saves and repair regressions passed')
