// Each group enters together. S spider, L laser, G guard, C crusher.
export const waves=[
 'SS SS SSS','SL SSL SL','SG SSG SLG','C SSL SSC',
 'SSG LLS SSG SLC','GGL SSSS LLG CSS','CLS SSSG LGLS CSG',
 'SSLL GLGS SSSC GLLS SSLC','CSGS SLLS GGSS CLLS SGSC',
 'SLLSG CSSGS SSLLG CGSLG SSSLC','CCSS GLLGS SSSSL CGSLS GLLSC SSSCG',
 'CGSSL SLLGS CGCSS LLGGS CSSSL CGSLC']
export function schedule(wave,run){
 if(run)return deployments(run)
 let groups=waves[wave].split(' '),queue=[]
 groups.forEach((group,i)=>[...group].forEach((type,j)=>{
 let side=(wave+i+j)%4,u=((wave*7+i*5+j*9)%15)-7
 const edge=type==='C'?8.96:9
 queue.push({type,at:i*(groups.length>4?6:5)+j*.36,x:[u,edge,-u,-edge][side],z:[-edge,u,edge,-u][side]})
 }))
 return queue
}
export const upgrades=[
 ['Spring coils','Faster rolls and stronger rebounds',55],
 ['Tungsten prow','Longer dashes and wider deflection',65],
 ['Hydraulic slam','Wider shockwave and faster recharge',75],
 ['Field repair','Restore 35% integrity',45]]

// Independent random streams keep encounters stable across saves, shop rerolls
// and route previews. The local service day is deliberately UTC for everyone.
export function rng(seed){
 let s=seed>>>0
 return ()=>{
  s=(s+0x6d2b79f5)|0
  let n=Math.imul(s^s>>>15,1|s)
  n^=n+Math.imul(n^n>>>7,61|n)
  return ((n^n>>>14)>>>0)/4294967296
 }
}
export function stream(run,salt=0){
 return rng(run.seed^Math.imul(run.step+1,0x9e3779b1)^Math.imul(salt+1,0x41c64e6d))
}
export const districts=[
 {name:'Salvage Yard',color:'#ffba32',risk:'Crane drops',brief:'The conveyor took Pip east. Find the freight log and open the first interlock.'},
 {name:'Floodworks',color:'#52ebef',risk:'Surge currents',brief:'Pip is below the waterline. Get the pumps running before the lower tunnel floods.'},
 {name:'Smelter',color:'#ff8755',risk:'Steam vents',brief:'Pip’s transport is crossing the casting floor. Cut the heat to the rails.'},
 {name:'Relay Spire',color:'#bb9cfe',risk:'Arc fences',brief:'The Foreman blocked our radio. Get the signal back and find Pip’s car.'},
 {name:'The Furnace',color:'#ff7454',risk:'Fire walls',brief:'The last interlock is inside the furnace. Shut it down and bring Pip home.'}
]
import {jobs,pools} from './jobs.js'
import {challenge} from './tour.js'
export {jobs}
for(const [i,name] of ['Tide Market','Glass Docks','Salt Subway','Bell Station','The Breakwater','Copper Pines','Wind Quarry','Sky Tram','Ice Vault','Memory Mill','Launch Ring','Sun Garden','Moon Foundry','Council Hall','The Loom'].entries()){
 const risk=['High tide','Glass shards','Express trains','Bell shock','Breakers','Lightning','Crosswinds','Cable cars','Frost traps','Memory wipe','Rocket exhaust','Sun flares','Falling ore','Security beams','Loom threads'][i]
 districts.push({name,risk,color:['#6ff9e9','#74ddff','#ffbc61','#e3a4ff','#fc8068'][i%5],brief:name+' · Watch for '+risk.toLowerCase()+'.'})
}
const places=[
 ['Sorting Line','Freight Office','Shunt Tracks','Battery Lot','Tow Depot','Crane Alley'],
 ['Intake Docks','Pump Station','Sluice Canal','The Spillway','Valve House','Sunken Pier'],
 ['Casting Floor','Kiln Control','Cinder Rail','Quench Tanks','Ash Pit','Mould Shop'],
 ['Holding Cells','Switch Room','Signal Lift','Capacitor Bank','Watchtower','Array Roof'],
 ['The Last Cage','Ignition Room','Coal Hauler','Burner Feed','Ash Guard','Slag Vault']
]
export function paths(run){
 const roll=stream(run,16+(run.branch||0)), site=run.site??run.zone, keys=pools[Math.floor(site/5)]
 if(run.room===4)return [{name:'Interlock '+(run.zone+1),kind:'boss',elite:false,bonus:'Legendary part',lane:0}]
 const choices=keys.filter(k=>k!==run.lastKind)
 const get=()=>choices.splice(Math.floor(roll()*choices.length),1)[0]
 const pair=run.step===0?[site<5?'rescue':keys[(run.chapter||site)%4]]:[get(),get()]
 return pair.map((kind,lane)=>{
   const elite=(run.chapter===17||[9,17].includes(challenge(run))||lane===1&&roll()<.63)
   const bonus=elite?'Rare part':lane?'Double bolts':run.step===0?'Field repair':roll()<.5?'Field repair':'Extra scrap'
   return {name:site<5?places[site][keys.indexOf(kind)]:jobs[kind][0],kind,lane,elite,bonus}
 })
}
export function deployments(run){
 if(run.room===4)return []
 const {zone,room,route}=run
 const roll=stream(run,70+route.lane),queue=[]
 // Replace one unit in each of three spaced groups. Use a separate
 // stream so adding armor never changes route, spawn or reward rolls.
 const first=run.mode==='campaign'&&!run.chapter&&run.step===0
 const shuffle=stream(run,812+route.lane)
 const order=first?[2,0,1]:[0,1,2]
 if(!first){
   for(let i=2;i>0;i--){
     const j=Math.floor(shuffle()*(i+1))
     ;[order[i],order[j]]=[order[j],order[i]]
   }
 }
 const guards=first?[2,5,8]:[1,4+Math.floor(shuffle()*2),8+Math.floor(shuffle()*3)]
 const groups=11+Math.min(3,zone)+room
 const total=(run.step===0?51:63+zone*2+room*2)+Math.floor(roll()*5)
 const pool=zone===0?['SSSSL','SSSLLG','SSGLSL','SSGGLLC'][room]:
  ['','SSSGGLLC','SSSGGLLCC','SSSGGLLLC','SSSGGLLCC'][zone]
 let side=Math.floor(roll()*4)
 for(let i=0;i<groups;i++){
   side=(side+1+Math.floor(roll()*3))%4
   let count=2+Number(roll()<.51+zone*.09)+Number(i%4===3&&zone>0)+Number(route.elite&&i%3===2)
   for(let j=0;j<count;j++){
     const edge=(side+j)%4,offset=Math.floor(roll()*15)-7
     let type=pool[Math.floor(roll()*pool.length)]
     if(run.step===0)type=i<5?'S':j===0?'L':'S'
     if(i===0&&j===0&&zone===0&&room>0)type=['S','G','L','C'][room]
     if(j&&type==='C')type='S'
     const armor=j===0?order[guards.indexOf(i)]:undefined
     if(armor!=null)type=['L','G','C'][armor]
     const r=type==='C'?8.85:9
     const at=i*total/(groups-1)+j*.48
     queue.push({type,armor,x:[offset,r,-offset,-r][edge],z:[-r,offset,r,-offset][edge],at})
   }
 }
 if([3,10,20].includes(run.chapter)||[8,16].includes(challenge(run))){
   for(let i=1;i<5;i++)queue.push({at:i*total/5,type:challenge(run)===16?'L':i%2?'G':'S',x:i%2?8:-8,z:3*i-7})
   queue.sort((a,b)=>a.at-b.at)
 }
 return queue
}
