import assert from 'node:assert/strict'
import {tune,simulate,itinerary,trials} from '../tour.js'
import {advance,checkpoint,finishFilm,load,newRun,profile,setRoute,settleRoom,offers,buy} from '../progression.js'
import {paths,districts} from '../waves.js'
import {Game} from '../entities.js'
import {saga,endings} from '../saga.js'
import {upgrades,chassis} from '../upgrades.js'
import {bossNames} from '../boss.js'
let raw
globalThis.localStorage={setItem:(k,v)=>raw=v,getItem:()=>raw}
const data=profile(),sites=new Set(),guardians=new Set(),jobs=new Set()
assert.equal(upgrades.length,204)
assert.equal(chassis.length,12)
assert.equal(saga.length,22)
assert.equal(endings.length,4)
for(const c of saga){
 assert.equal(c.radio.length,25)
 assert.ok(c.radio.every(([speaker,line])=>speaker&&line))
}
const simulateClear=(mode,id,ending=0)=>{
 const r=newRun(data,mode,1234,id)
 if(r.stage==='film')finishFilm(data,r)
 const trip=itinerary(r)
 assert.equal(new Set(trip).size,5)
 for(let i=0;i<25;i++){
   assert.equal(r.site,trip[r.zone]);assert.ok(districts[r.site])
   sites.add(r.site)
   if(mode==='campaign'){
     checkpoint(data,r)
     assert.deepEqual(load().saves[mode],r)
   }
   const game=new Game(r)
   tune(game)
   if(game.boss){
     assert.ok(bossNames[r.guardian]);guardians.add(r.guardian)
   }else jobs.add(r.route.kind)
   simulate(game,1/60,{a:0,x:0,z:0,fire:true})
   assert.ok(game.p.hp>0&&Number.isFinite(game.p.hp))
   game.status='bay';game.p.scrap=300
   settleRoom(data,r,game)
   if(r.stage==='choice'){
     assert.equal(load().saves.campaign.stage,'choice')
     r.film=47+ending;r.ending=ending;r.stage='film'
   }
   if(r.stage==='film')finishFilm(data,r)
   if(i===24)break
   assert.equal(r.stage,'bay')
   if(!r.taken)assert.ok(buy(r,offers(r)[0]))
   advance(r)
   setRoute(r,paths(r).at(-1))
 }
 assert.equal(r.stage,'victory')
 assert.equal(data.saves[mode],undefined)
}
for(let i=0;i<22;i++)simulateClear('campaign',i)
for(let i=1;i<4;i++)simulateClear('campaign',21,i)
assert.equal(data.films.length,51)
assert.equal(data.finales.length,4)
assert.equal(data.cleared.length,22)
for(let i=0;i<trials.length*chassis.length;i++)simulateClear('league',i)
assert.equal(data.medals.length,216)
assert.equal(guardians.size,26)
assert.equal(jobs.size,18)
assert.equal(sites.size,20)
const old=profile()
old.scenes=6
delete old.films;delete old.cleared
raw=JSON.stringify(old)
assert.deepEqual(load().cleared,[0])
assert.equal(load().films.length,6)
console.log('All 216 League schedules, 22 story schedules, 51 films unlocked, 4 endings, migration, 26 guardians, 18 jobs and 20 sites verified with simulated room clears.')
