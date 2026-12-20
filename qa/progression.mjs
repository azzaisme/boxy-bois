import assert from 'node:assert/strict'
import {profile,load,newRun,settleRoom,checkpoint,advance,setRoute,finishFilm,buy,offers,repair} from '../progression.js'
import {paths,deployments} from '../waves.js'
import {Game} from '../entities.js'

const storage=new Map()
globalThis.localStorage={getItem:key=>storage.get(key),setItem:(key,val)=>storage.set(key,val)}
const data=profile()
data.bot=2;data.difficulty=2;data.perks.armor=4
const daily=newRun(data,'daily')
assert.deepEqual(daily,newRun(profile(),'daily'))
checkpoint(data,daily)
const story=newRun(data,'campaign',111)
finishFilm(data,story)
assert.equal(story.hp,155)
assert.deepEqual(deployments(story),deployments(load().saves.campaign))
assert.equal(new Game(story).p.bot,2)
const loop=newRun(data,'endless',111)
checkpoint(data,loop)
const clear={p:{hp:35,scrap:350},status:'bay',kills:12}
for(let i=0;i<51;i++){
 const current=load().saves.endless
 assert.deepEqual(current,loop)
 assert.equal(loop.step,i)
 assert.equal(loop.cycle,Math.floor(i/25))
 settleRoom(data,loop,clear)
 const bank=data.bolts
 settleRoom(data,loop,clear)
 assert.equal(data.bolts,bank)
 assert.equal(loop.stage,'bay')
 const cards=offers(loop)
 assert.equal(cards.length,3)
 assert.deepEqual(cards,offers(load().saves.endless))
 if(loop.room===4&&loop.cycle===0)assert.ok(cards[0].rarity==='legendary')
 assert.ok(repair(loop));assert.ok(!repair(loop))
 assert.ok(buy(loop,cards[0]));assert.ok(!buy(loop,cards[1]))
 advance(loop)
 const lanes=paths(loop)
 assert.equal(lanes.length,loop.room===4?1:2)
 if(lanes.length>1)assert.notEqual(lanes[0].kind,lanes[1].kind)
 setRoute(loop,lanes[i%lanes.length]);checkpoint(data,loop)
}
settleRoom(data,loop,{...clear,status:'defeat'})
const saved=load()
assert.deepEqual(saved.saves.daily,daily)
assert.deepEqual(saved.saves.campaign,story)
assert.equal(saved.saves.endless,undefined)
assert.equal(saved.records.endless,loop.score)
assert.equal(saved.locks,10)
console.log('Daily parity, independent save slots, workshop stats, rewards, purchases, 51 endless rooms and defeat passed.')
const [key]=storage.keys()
saved.saves.campaign.route=null
storage.set(key,JSON.stringify(saved))
assert.equal(load().saves.campaign,undefined)
assert.deepEqual(load().saves.daily,daily)
storage.set(key,'invalid')
assert.deepEqual(load(),profile())
