import {track} from './crew.js'
import {locate,trials,challenge,launchCap} from './tour.js'
import {stream,paths,districts,jobs} from './waves.js'
import {inventory,upgrades,maxHp} from './upgrades.js'

export const palette=[['Hazard',0xffac13],['Glacier',0x5bdeff],['Ember',0xfa5329],['Orchid',0xba7aff],['Mint',0x56ffb6],['Ivory',0xffebca],['Signal',0xff4279],['Brass',0xd49358],['Frost',0xb8d7ff],['Flare',0xff7727],['Starlight',0xfff174],['Deep sea',0x3785ce],['Lily',0xffaaed],['Neon',0xb8fa35]]
export const difficulties=['Story','Standard','Overclock']
export const modifiers=[
 ['glass','Glass cannon','Double damage dealt and received.'],
 ['rush','Hot pursuit','Faster enemy movement.'],
 ['scarcity','Scrap shortage','Less scrap from defeated guards.']
]
export const modes={campaign:'Story run',daily:'Daily challenge',endless:'Endless',league:'Foundry League'}
export const day=()=>new Date().toISOString().slice(0,10)
const key='boxy.lastshift.v1'
export function profile(){
 return {bolts:0,owned:[0],colors:[0],color:0,bot:0,difficulty:1,mods:[],perks:{armor:0,magnet:0,power:0},
   heard:[],maps:{},stars:[],pilots:[],transit:0,thaw:0,clean:0,elites:0,cleared:[],films:[],finales:[],medals:[],quest:[],history:{},runs:0,won:0,kills:0,saved:0,locks:0,records:{},discovered:[],saves:{},latest:'campaign',scenes:0}
}
export let persistent=true
const validIndex=(value,size)=>Number.isInteger(value)&&value>=0&&value<size
function validBuild(b){
 return validIndex(b?.bot,12)&&validIndex(b.difficulty,3)&&
   ['power','armor','magnet'].every(k=>validIndex(b.perks?.[k],6))&&
   Array.isArray(b.mods)&&b.mods.every(key=>modifiers.some(([id])=>id===key))
}
function validRun(r,type){
 if(!validBuild(r)||r.mode!==type||!validIndex(r.zone,5)||!validIndex(r.room,5))return false
 if(!['film','play','map','bay','choice'].includes(r.stage)||!validIndex(r.film,51))return false
 if(!Array.isArray(r.upgrades)||!r.upgrades.every(id=>upgrades.some(c=>c.id===id)))return false
 if(!['elapsed','step','scrap','hp','locks','kills','paint','rescued','seed'].every(k=>Number.isFinite(r[k])))return false
 if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date))return false
 if(!validIndex(r.chapter??0,22)||type==='league'&&!validIndex(r.trial,12*trials.length))return false
 if(!Number.isSafeInteger(r.step)||r.step<0||type!=='endless'&&r.step>=25)return false
 if(r.stage==='choice'&&(r.chapter!==21||r.step!==24))return false
 if(r.stage==='map')return true
 return typeof r.route?.name==='string'&&/^[A-Za-z0-9 ]+$/.test(r.route.name)&&
   (r.room===4?r.route.kind==='boss':Object.hasOwn(jobs,r.route.kind))
}
// Hold the exact snapshot we read so another tab cannot silently lose progress.
const snapshots=new WeakMap()
export function load(){
 let raw=null
 try{raw=localStorage.getItem(key)}catch{persistent=false}
 const data=restore(raw)
 snapshots.set(data,raw)
 return data
}
export function stale(data){
 try{return snapshots.has(data)&&localStorage.getItem(key)!==snapshots.get(data)}catch{return false}
}
function restore(raw){
 if(!raw)return profile()
 try{
   const saved=JSON.parse(raw)
   if(!validBuild(saved)||!validIndex(saved.color,palette.length))return profile()
   if(!['colors','owned','discovered'].every(k=>Array.isArray(saved[k])))return profile()
   const restored={...profile(),...saved,saves:{}}
   if(!saved.cleared&&saved.scenes>=6)restored.cleared=[0]
   if(!Array.isArray(saved.heard))restored.heard=[]
   for(const c of restored.cleared)restored.heard[c]=25
   if(!saved.films)restored.films=Array.from({length:Math.min(6,saved.scenes||0)},(_,i)=>i)
   for(const mode of Object.keys(modes)){
     const r=saved.saves?.[mode]
     if(validRun(r,mode)){
       r.chapter??=0;r.trial??=-1;r.ending??=0
       r.cycle=Math.floor(r.step/25)
       r.room=r.step%5;r.zone=Math.floor(r.step/5)%5
       locate(r)
       if(r.stage!=='map'&&((r.room===4)!==(r.route.kind==='boss')))continue
       restored.saves[mode]=r
     }
   }
   return restored
 }catch{return profile()}
}
export function write(data){
 if(stale(data)){
   globalThis.dispatchEvent?.(new Event('saveconflict'))
   return false
 }
 try{
   const raw=JSON.stringify(data)
   localStorage.setItem(key,raw)
   snapshots.set(data,raw)
   persistent=true
   return true
 }catch{persistent=false;return false}
}
export function checkpoint(data,r){
 data.latest=r.mode
 // Store plain data only. A resumed fight restarts from its original loadout.
 data.saves[r.mode]=JSON.parse(JSON.stringify(r))
 write(data)
}
export function newRun(data,mode='campaign',seed=Math.floor(Math.random()*4294967296),selection=0){
 const daily=mode==='daily',date=day()
 if(daily)seed=Number(date.replaceAll('-',''))*7919>>>0
 const run={chapter:mode==="campaign"?selection:0,trial:mode==="league"?selection:-1,ending:0,seed,mode,date,step:0,zone:0,room:0,cycle:0,branch:0,elapsed:0,kills:0,score:0,rescued:0,locks:0,
   difficulty:daily?1:data.difficulty,paint:palette[data.color][1],bot:daily?0:data.bot,
   mods:daily?[modifiers[seed%3][0]]:[...data.mods],
   perks:daily?{armor:0,power:0,magnet:0}:{...data.perks},upgrades:[],scrap:0,earned:0,
   stage:mode==='campaign'?'film':'play',film:0,recorded:false}
 const t=challenge(run)
 if(t>=0){
   run.bot=Math.floor(selection/trials.length)
   run.seed=Math.imul(selection+71,18365219)>>>0
   run.mods=[...([4,13].includes(t)?['glass']:[]),...([3,17].includes(t)?['scarcity']:[]),...(t===13?['rush']:[])]
   run.difficulty=t===17?2:1
   if(t===15)run.perks={armor:0,magnet:0,power:0}
 }
 if(run.chapter)run.film=4+2*run.chapter
 locate(run)
 run.hp=maxHp(run)
 run.route=paths(run)[0]
 if(mode==='endless')run.route={...run.route,kind:'relay',name:'Freight Office'}
 return run
}
export function setRoute(run,route){
 run.route=route
 run.branch=(Math.imul(run.branch,33)+route.lane+1)>>>0
 run.stage='play'
}
export function advance(run){
 if(challenge(run)===10)run.scrap=0
 if(run.chapter===12)run.scrap=Math.floor(run.scrap/2)
 run.lastKind=run.route.kind
 run.step++
 run.cycle=Math.floor(run.step/25)
 run.zone=Math.floor(run.step/5)%5
 run.room=run.step%5
 locate(run)
 run.hp=Math.min(maxHp(run),run.hp)
 run.stage='map'
 run.route=null
}
export function offers(run){
 const random=stream(run,1001+run.branch+run.rerolls*17)
 const counts=inventory(run),cards=[]
 const pool=upgrades.filter(c=>(!c.trigger||run.chapter||run.mode!=="campaign")&&(counts[c.id]||0)<c.max)
 for(let i=0;i<3&&pool.length;i++){
   const rank=run.room===4?'legendary':i===0&&(run.route.elite||run.room===3)?'rare':random()<.33?'rare':'common'
   const different=c=>!cards.some(card=>card.category===c.category)
   let list=pool.filter(c=>c.rarity===rank&&different(c))
   if(!list.length)list=pool.filter(c=>c.rarity===rank)
   if(!list.length)list=pool.filter(c=>different(c)&&c.rarity!=='legendary')
   if(!list.length)list=pool
   let pick=list[Math.floor(random()*list.length)]
   cards.push(pick);pool.splice(pool.indexOf(pick),1)
 }
 return cards
}
export function buy(run,card){
 if(run.stage!=='bay'||run.taken||!offers(run).includes(card))return false
 const cost=run.room===4?0:card.cost
 if(run.scrap<cost)return false
 run.scrap-=cost
 install(run,card)
 return true
}
function install(run,card){
 const oldMax=maxHp(run)
 run.upgrades.push(card.id)
 if(challenge(run)===14&&run.upgrades.length>5)run.upgrades.shift()
 run.hp=Math.max(1,run.hp+maxHp(run)-oldMax)
 run.taken=true
 return true
}
export const repairLimit=r=>launchCap(r,maxHp(r))
export const canRepair=r=>r.chapter!==19&&![3,15].includes(challenge(r))
export function repair(run){
 if(!canRepair(run)||run.stage!=='bay'||run.repaired||run.hp>=repairLimit(run)||run.scrap<60)return false
 run.scrap-=60;run.hp=Math.min(run.hp+Math.ceil(maxHp(run)*.35),repairLimit(run))
 run.repaired=true
 return true
}
export function record(data,r,win){
 if(r.recorded)return
 r.recorded=true
 data.runs++;if(win)data.won++
 const id=r.mode==='daily'?'daily-'+r.date:r.mode
 data.records[id]=Math.max(data.records[id]||0,r.score)
 if(win&&r.mode==='campaign'){
   if(!data.cleared.includes(r.chapter))data.cleared.push(r.chapter)
   if(r.chapter===21&&!data.finales.includes(r.ending))data.finales.push(r.ending)
 }
 if(win&&r.mode==='league'&&!data.medals.includes(r.trial)){
   data.medals.push(r.trial);data.bolts+=80;r.earned+=80
 }
 if(win){
   if(!data.pilots.includes(r.bot))data.pilots.push(r.bot)
   const key=r.mode+'-'+(r.mode==='league'?r.trial:r.chapter)
   const best=data.history[key]
   data.history[key]={wins:1+(best?.wins||0),time:Math.min(best?.time??Infinity,r.elapsed),score:Math.max(best?.score||0,r.score)}
 }
 delete data.saves[r.mode]
 write(data)
}
export function settleRoom(data,r,g){
 if(r.stage!=='play'||!['bay','defeat'].includes(g.status))return
 const victory=g.status==='bay',lock=r.room===4
 const crew=(g.mission?.rescued||0)+(victory&&lock?5:0)
 r.rescued+=crew;data.saved+=crew
 r.kills+=g.kills;data.kills+=g.kills
 const points=g.kills*25+crew*150+(victory?lock?3000:500:0)+Math.floor(g.p.hp)
 r.score+=Math.round(points*[.8,1,1.45][r.difficulty]*(1+r.mods.length*.25))
 const bolts=Math.floor((victory?(lock?18:4)+crew:Math.min(3,Math.floor(g.kills/6)))*
    (r.route.bonus==='Double bolts'?2:1)*(1+r.mods.length*.25))
 r.earned+=bolts;data.bolts+=bolts;r.reward=bolts
 r.scrap=g.p.scrap;r.hp=g.p.hp
 if(!victory){r.stage='defeat';record(data,r,false);return}
 track(data,r,g)
 if(lock){r.locks++;data.locks++}
 if(r.route.bonus==='Extra scrap')r.scrap+=90
 const limit=r.step===24&&r.mode!=='endless'?maxHp(r):repairLimit(r)
 const healed=Math.max(0,Math.min(limit-r.hp,(r.route.bonus==='Field repair'?25:lock?35:8)+(r.difficulty===0?12:0)))
 r.hp=Math.min(limit,r.hp+healed);r.healed=healed
 r.taken=false;r.rerolls=0;r.repaired=false
 const ending=r.step===24&&r.mode!=='endless'
 if(lock&&r.mode==='campaign'&&(!r.chapter||ending)){
   r.stage=r.chapter===21?'choice':'film';r.film=r.chapter?5+r.chapter*2:r.zone+1
 }else r.stage=ending?'victory':'bay'
 if(r.stage==='bay'&&challenge(r)===5){
   const card=offers(r)[0]
   if(card){install(r,card);if(!data.discovered.includes(card.id))data.discovered.push(card.id)}
 }
 if(r.stage==='victory')record(data,r,true)
 else checkpoint(data,r)
}
export function finishFilm(data,r){
 if(r.stage!=='film')return
 if(!data.films.includes(r.film))data.films.push(r.film)
 if(!r.chapter)data.scenes=Math.max(data.scenes,r.film+1)
 r.stage=r.chapter?(r.step===24?'victory':'play'):r.film===0?'play':r.film===5?'victory':'bay'
 if(r.stage==='victory')record(data,r,true)
 else checkpoint(data,r)
}
export function fmt(seconds){
 return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
}
export const current=r=>districts[r.site??r.zone].name+' · '+(r.room===4?'Boss':(r.room+1)+'/4')
