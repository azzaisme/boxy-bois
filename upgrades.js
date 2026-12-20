// Ids are save data. A card's description gives the effect of ONE copy.
export const chassis=[
  {id:0,name:'Seven',hp:100,desc:'Balanced handling. Wide deflection arc and fast form recovery.',abilities:['Boost','Dash','Slam']},
  {id:1,name:'Zip',hp:85,desc:'Fast and light. Blink through enemies, launch a bolt with each dash and slam twice.',abilities:['Blink','Lance','Echo']},
  {id:2,name:'Atlas',hp:135,desc:'Heavy and slow. Ram in Ball, detonate on dash impact and slam a wider area.',abilities:['Ram','Breach','Quake']},
  {id:3,name:'Coil',hp:90,desc:'Boost launches a spark. Chain lightning jumps between bots on dash and slam hits.',abilities:['Spark','Arc','Thunder']},
  {id:4,name:'Kiln',hp:110,desc:'Lay a fire trap at boost. Your dash and slam burn targets. Hit burning foes for 20% more damage.',abilities:['Cinder','Brand','Forge']},
  {id:5,name:'Frost',hp:98,desc:'Boost leaves a cold wake. Slam chills bots. Dash into chilled targets to shatter for 42 extra damage.',abilities:['Glide','Shatter','Blizzard']},
  {id:6,name:'Patch',hp:120,desc:'Start rooms with a shield. Boost gathers scrap. Every third dash kill repairs 6 HP. Slam gives brief immunity.',abilities:['Hoover','Salvage','Shelter']},
  {id:7,name:'Manta',hp:88,desc:'Skate through enemies in Ball. Dash cuts across both flanks. Slam sends four waves down the diagonals.',abilities:['Skim','Fin cut','Riptide']},
  {id:8,name:'Orbit',hp:82,desc:'Each ability launches homing satellites. Boost launches one, dash two and slam three.',abilities:['Launch','Binary','Eclipse']},
  {id:9,name:'Prism',hp:96,desc:'Boost and slam convert nearby enemy fire into darts. Wedge reflects from all angles and splits each shot.',abilities:['Lens','Refract','Halo']},
  {id:10,name:'Maw',hp:126,desc:'Drill through armor in Ball. Dash sends out a delayed shockwave. Slab drags targets inward before landing.',abilities:['Bore','Sinkhole','Vortex']},
  {id:11,name:'Chord',hp:94,desc:'Use different shapes in succession for a sonic pulse. Play all three within 6s to reset cooldowns and fire a chord.',abilities:['Bass','Treble','Chorus']}
]

export const upgrades=[]
function deck(category,rows){
  for(const [id,name,desc,cost,max=1,rarity=cost>=105?'rare':'common'] of rows)
    upgrades.push({id,name,desc,cost,rarity,category,max})
}
deck('Ball',[
 ['coils','Spring coils','Roll 9% faster and rebound harder off barriers.',75,3],
 ['wind','Wind tunnel','Boost travels 18% farther.',80,2],
 ['reel','Cable reel','Recharge Boost 0.13s sooner.',85,3],
 ['studs','Rail spikes','Boost deals 30 extra damage on contact.',90,2],
 ['launch','Jump start','Boost launches a close shockwave for 26 damage.',95,2],
 ['wake','Ion wake','Boost leaves a freezing pulse where it ends.',110],
 ['bank','Bank shot','Bounce off a wall to launch two homing sparks.',110],
 ['magnet','Tow cable','Boost pulls in all loose scrap in the arena.',70],
 ['ghost','Ghost gear','Stay invulnerable for 0.35s after a boost.',125],
 ['drill','Tunnel bore','Boost drills through bots and shields for 55 extra damage.',155,1,'legendary']
])
deck('Wedge',[
 ['prow','Tungsten prow','Dash 13% farther and widen your deflection arc by 12°.',85,3],
 ['blade','Saw teeth','Add 16 damage to each dash strike.',90,3],
 ['turbo','Turbo clutch','Reduce dash recharge by 0.10s.',95,3],
 ['scorch','Plasma tip','Dash sets bots ablaze for 32 damage over two seconds.',105],
 ['shatter','Guard breaker','Dash hits shielded bots and boss armor 40% harder.',85,2],
 ['mirror','Mirror finish','Reflected bolts gain 40 damage and freeze targets.',90],
 ['reload','Pit crew','Each dash kill refunds 0.22s of dash recharge.',95],
 ['lance','Arc lance','Every dash also fires a 28-damage bolt.',110,2],
 ['spray','Scrap cannon','The first bot struck per dash launches 3 shrapnel bolts.',120],
 ['prism','Prism array','Reflect from any angle and fire two extra seeking bolts.',155,1,'legendary']
])
deck('Slab',[
 ['hydraulics','Hydraulic slam','Add 0.65m to your shockwave radius.',75,3],
 ['valves','Fast valves','Shorten slam recharge by 0.22s.',95,3],
 ['piston','Piledriver','Add 18 damage to slam impacts.',90,3],
 ['core','Molten core','Slam leaves targets burning for 32 damage.',105],
 ['ice','Cold snap','Slam slows bots for three seconds.',105],
 ['pull','Gravity well','Pull nearby enemies under you at takeoff.',95],
 ['quench','Ground wire','Your slam destroys hostile bolts as the wave passes.',80],
 ['bolts','Starburst','Land a slam to fire eight bolts in a circle.',115],
 ['brace','Landing gear','Gain 0.55s of invulnerability on landing.',120],
 ['echo','Aftershock','An extra shockwave follows each slam at 75% power.',155,1,'legendary']
])
deck('Hull',[
 ['hull','Spare plating','Raise maximum integrity by 20 and restore 20 now.',95,3],
 ['steel','Tempered steel','Take 9% less damage.',95,3],
 ['grace','Safety latch','Gain 0.28s more immunity after taking damage.',85,2],
 ['ward','Bubble wrap','Absorb one extra hit at the start of each room.',100,3],
 ['regen','Repair arm','After six seconds unharmed, recover 1 integrity every 3s in combat.',115],
 ['thorns','Reactive plate','Taking damage fires a 42-damage shockwave.',90,2],
 ['last','Emergency lock','Below 30% integrity, take 35% less damage.',110],
 ['drain','Parts donor','Every fifth kill restores 4 integrity.',105,2],
 ['shield','Fuse box','Get a free hit shield every 28s if you have none.',125],
 ['restart','Backup core','Once per room, survive destruction at 35% integrity.',155,1,'legendary']
])
deck('Link',[
 ['timer','Slow fuse','Extend the combo window by 1.5 seconds.',75,2],
 ['momentum','Chain drive','Each combo hit adds 2% damage, up to 30%.',105],
 ['swap','Relay switch','Alternating ability shapes cuts 0.18s off the new recharge.',100],
 ['shift','Gear shock','Changing shape sends a 24-damage pulse every 2s.',105],
 ['overdrive','Redline','The first hit after changing shape deals 30% more damage.',100],
 ['pulse','Combo battery','Every sixth combo hit emits a chain of three electric arcs.',120],
 ['comboWard','Circuit guard','Reach a 12-hit combo for a shield, once per chain.',120],
 ['overload','Triple play','Use all three shapes within 6s to release a 60-damage nova.',125],
 ['cross','Crossfeed','Each ability reduces both other cooldowns by 0.25s.',110],
 ['loop','Feedback loop','Every eighth combo hit recharges all abilities.',155,1,'legendary']
])
deck('Salvage',[
 ['scoop','Deep magnet','Pull scrap from 2.5m farther away.',70,2],
 ['bounty','Salvage rights','Each regular enemy drops 2 extra scrap.',80,2],
 ['payday','Overtime','At five combo hits, each regular kill grants 3 bonus scrap.',90],
 ['fury','Hot engine','Below half integrity, deal 28% more damage.',95],
 ['tracker','Range finder','Fire a seeking bolt at the nearest enemy every 3s.',105,2],
 ['mine','Volatile scrap','Destroyed bots explode for 30 damage in a 2.5m radius.',120],
 ['mark','Laser etcher','Hitting a bot marks it for 3s. Marked bots take 25% more damage.',110],
 ['finish','Cutoff switch','Deal 50% more damage to targets below 30% health.',85],
 ['arc','Live wire','Every fourth hit arcs to a second target for 32 damage.',115],
 ['storm','Orbital salvage','Every 7s fire three volleys at all nearby targets.',155,1,'legendary']
])

// A socket combines one input with one output. Matching inputs on the same
// chassis share the impulse, so every equipped output fires together.
export const triggers=[
 // id, name, category, activating input, lockout in seconds
 ['boost','Booster','Ball','On boost',3],
 ['bank','Ricochet','Ball','On Ball wall bounce',1.5],
 ['strike','Impact','Wedge','On first dash hit',4],
 ['parry','Mirror','Wedge','On deflection',1],
 ['land','Crater','Slab','On landing a slam',4],
 ['guard','Bunker','Slab','After 3s in Slab',3],
 ['hurt','Recoil','Hull','When hit or shielded',1.5],
 ['drive','Odometer','Hull','Every 20m traveled',2],
 ['change','Shifter','Link','On shape change',4],
 ['streak','Cadence','Link','Every 7 combo hits',1.5],
 ['kill','Hunter','Salvage','Every 3 kills',1],
 ['scrap','Recycler','Salvage','Every 9 pickups',1]
]
export const outputs=[
 ['bees','Swarm','fire two seeking darts for 16 each.',90],
 ['burst','Mortar','blast the closest foe and nearby bots for 27.',100],
 ['nova','Sunburst','launch 10 radial shots for 21 each.',95],
 ['frost','Cryo','chill enemies within 6m and deal 16.',85],
 ['burn','Flare','ignite the closest foe and its neighbors for 32.',90],
 ['net','Tractor','pull bots from 7m away into a 24-damage blast.',100],
 ['patch','Welder','restore 3 integrity.',115],
 ['reset','Ratchet','cut all recharges by 0.36s.',115],
 ['mask','Veil','gain immunity for 0.6s.',110],
 ['bite','Acid','weaken nearby armor for 3s (+30% damage).',105],
 ['surge','Amplifier','add 36 damage to your next hit.',110],
 ['jam','Inverter','erase hostile shots within 8m and return a 24-damage dart per shot.',80]
]
const sockets=new Map()
for(const [trigger,prefix,category,condition,lockout] of triggers){
 for(const [output,suffix,action,cost] of outputs){
   const id=trigger+'_'+output
   const part={id,trigger,output,category,lockout,max:1,name:prefix+' '+suffix,
     desc:condition+', '+action+' '+lockout+'s cooldown.',
     cost,rarity:cost>=105?'rare':'common'}
   sockets.set(id,part)
   upgrades.push(part)
 }
}
export function circuits(counts){
 const map=Object.create(null)
 for(const id in counts){
   const card=sockets.get(id)
   if(!card)continue
   const {trigger,output,lockout}=card
   const slot=map[trigger]??={ready:0,lockout,outputs:[]}
   slot.outputs.push(output)
 }
 return map
}

const catalog=new Map(upgrades.map(card=>[card.id,card]))
export function inventory(run){
  const counts=Object.create(null)
  for(const id of run?.upgrades||[]){
    const card=catalog.get(id)
    if(card)counts[id]=Math.min(card.max,(counts[id]||0)+1)
  }
  return counts
}
export function maxHp(run){
  return (chassis[run?.bot]?.hp??100)+(run?.difficulty===0?20:0)+5*(run?.perks?.armor||0)+20*(inventory(run).hull||0)
}
