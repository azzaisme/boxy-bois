import {Game} from '../entities.js'
import {dist,angle} from '../physics.js'
import {profile,newRun,settleRoom,buy,offers,setRoute,advance,finishFilm,repair} from '../progression.js'
import {paths} from '../waves.js'
import {goal} from '../missions.js'
import {upgrades} from '../upgrades.js'
import assert from 'node:assert/strict'
function sim(bot,difficulty,seed,loadout=false){
 const data=profile()
 data.bot=bot;data.difficulty=difficulty
 const r=newRun(data,'campaign',seed)
 if(loadout)r.upgrades=upgrades.map(c=>c.id)
 let elapsed=0,kill=0,stages=[],findings=[],rooms=[],step=0
 finishFilm(data,r)
 for(;step<25;step++){
  const g=new Game(r),p=g.p
  let i=0
  for(;i<15000&&g.status==='play';i++){
   let enemy=g.nearest(p),d=enemy?dist(enemy,p):Infinity
   let objective=goal(g),target=objective||enemy
   let walk=!!target&&dist(target,p)>.4
   let dir=target?angle(p,target):0
   let a=enemy?angle(p,enemy):dir
   if(!p.hop&&!p.dash){
    if(!p.cd[1]&&d<=(p.bot===1?6:5))g.switch(1)
    else if(!p.cd[2]&&d<=3.6)g.switch(2)
    else if(d>5&&target)g.switch(0)
   }
   let fire=p.form===2&&d<=3.6||p.form===1&&d<=5
   g.step({a,x:walk?Math.sin(dir):0,z:walk?Math.cos(dir):0,fire})
   if(i%50===0){
    assert.ok([p.hp,p.x,p.z,p.y,p.vx,p.vz,p.scrap].every(Number.isFinite))
    for(const e of g.enemies)assert.ok([e.hp,e.x,e.z,e.a,e.vx,e.vz].every(Number.isFinite))
    assert.ok(g.bolts.length<140)
   }
  }
  if(g.status==='play'){console.log('Stall',step, g.enemies.length,g.mission?.index, r.route.kind);break}
  elapsed+=i/60;kill+=g.kills;stages.push(Math.round(i/60));rooms.push(p.hp)
  settleRoom(data,r,g)
  if(g.status==='defeat')break
  if(r.stage==='film')finishFilm(data,r)
  if(r.stage==='victory')break
  if(!loadout){
   repair(r)
   const cards=offers(r).sort((a,b)=>b.cost-a.cost)
   for(const c of cards)if(buy(r,c))break
  }
  advance(r)
  const pth=paths(r)
  setRoute(r,pth[(seed+step)%pth.length])
 }
 assert.equal(r.stage,"victory")
 assert.equal(r.locks,5)
 if(difficulty===1)assert.ok(elapsed>=1500&&elapsed<=2400)
 console.log({bot,difficulty,seed,loadout,elapsed:Math.round(elapsed),kills:kill,step:step+1,status:r.stage,stages,rooms,cards:r.upgrades.join(' ')})
}
for(const [bot,diff,seed,full] of [[0,1,14],[0,0,15],[1,1,17],[2,1,18],[1,2,19,true]])sim(bot,diff,seed,full)
