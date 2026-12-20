// Chapter routes are hand ordered. A slot indexes one of the five sites in an act.
export const acts=['Last Shift','The Drowned Line','The Memory Debt','Above the Clouds']
export const actOf=n=>Math.ceil(n/7)
const routes=['01234','01234','12043','21340','30142','41032','03421','32104']
const rivals={3:20,7:21,10:22,14:23,17:24,21:25}
export const trials=[
 ['Cold start','Start each sector with at most half hull. Complete jobs to repair.'],
 ['Redline','Fast guards. Your abilities recharge twice as fast.'],
 ['Borrowed steel','Swap to a different chassis at every new district.'],
 ['Short supply','No repairs in the upgrade bay. Pickups are worth less.'],
 ['Broken mirror','Double damage both ways. Face a new rival at every gate.'],
 ['Wild draft','A free random part replaces the upgrade choices in every bay.'],
 ['Storm chaser','Environmental hazards strike twice as often. Start with a ward.'],
 ['Thin ice','One ward per room. Begin with at most 35 HP.'],
 ['Heavy traffic','Reinforcement guards patrol every regular sector.'],
 ['No quarter','All routes have elite guards and a rare offer.'],
 ['Magnetic north','Twice the salvage range. Lose unspent scrap on departure.'],
 ['After hours','Boss fights bring an escort of drones.'],
 ['Blackout','One form is disabled per chamber. The other two recharge faster.'],
 ['Glass rails','Fast guards, double damage and a ward for every ten kills.'],
 ['Pawn shop','Only the last five installed parts remain active.'],
 ['Last stand','No workshop tools or bay repairs. Get two wards per room.'],
 ['Crossfire','Extra lasers, faster hazards and a permanent attack boost.'],
 ['Final exam','Overclock difficulty, elite routes, mixed bosses and fewer drops.']
]
export const challenge=r=>r.mode==='league'?r.trial%trials.length:-1
export function itinerary(r){
 const trial=challenge(r)
 if(trial>=0)return Array.from({length:5},(_,i)=>(r.trial*7+i*[3,7,9][trial%3])%20)
 if(r.mode==='endless')return [0,1,2,3,4].map(i=>i+5*(r.cycle%4))
 if(r.mode==='daily')return [0,1,2,3,4].map(i=>(r.seed+7*i)%20)
 const n=r.chapter||0
 return [...routes[n?(n-1)%7+1:0]].map(j=>5*actOf(n)+Number(j))
}
export function locate(r){
 r.site=itinerary(r)[r.zone]
 if(challenge(r)===2)r.bot=(Math.floor(r.trial/trials.length)+r.zone)%12
 const special=r.mode==='campaign'?rivals[r.chapter]:r.mode==='endless'?20+r.cycle%6:20+r.seed%6
 r.guardian=[4,17].includes(challenge(r))?20+(r.zone+r.trial)%6:r.zone===4&&special!=null?special:r.site
}
// The chapter mechanic also serves as the tactical briefing at the map.
export const twists=[
 '', 'Pip sends a ward at every launch.','Waterlogged relays bring the tides in twice as often.',
 'Rook races ahead. Extra guards cut off the exits.','A salvage crane doubles pickup range.',
 'Storm damage caps starting integrity at 75%.','Alarm bells boost guard speed. Your cooldowns run faster.',
 'The Harbor Master has called in drone escorts.',
 'June patches each job with a 20 scrap advance.','Frozen cells slow your recharges. Attacks deal 35% more damage.',
 'Rook has installed an extra shield on your hull. Guards bring reinforcements.',
 'Avalanche season. Hazards trigger twice as often.','The Curator taxes half of unspent scrap on departure.',
 'Frozen guards have thicker armor. Breaking ten opens a new ward.',
 'Drones defend every boss. Two wards cover your approach.',
 'Low gravity shortens cooldowns and doubles salvage range.','Radiation limits your starting hull to 70%. One ward per chamber.',
 'Rook races you through elite routes. Expect rare parts.','Solar storms double hazards. Ten kills grant a ward.',
 'Council rationing closes the repair bays. Start with two wards.',
 'The Loom sends extra guards. Your damage increases by 25%.',
 'The Auditor calls drone escorts. The crew sends wards every ten kills.'
]
export function launchCap(r,max){
 const t=challenge(r)
 if(t===7)return Math.min(max,35)
 return Math.ceil(max*(t===0?.5:r.chapter===5?.75:r.chapter===16?.7:1))
}
export function tune(g){
 const r=g.run,n=r.chapter,t=challenge(r),p=g.p
 if([1,10,16].includes(n)||[6,7].includes(t))p.ward=(p.ward||0)+1
 if(n===14||n===19||t===15)p.ward=(p.ward||0)+2
 if(n===4||n===15||t===10)g.radius*=2
 p.hp=Math.min(p.hp,launchCap(r,p.maxHp))
 if(n===8)p.scrap+=20
 if(n===9||n===20||t===16)g.attackScale*=n===9?1.35:1.25
 if(n===13)g.armorScale*=1.15
 if(n===6||t===1)g.pace*=1.18
 if(t===12){g.locked=r.step%3;if(g.boss?.armor===g.locked)g.boss.armor=null;if(p.form===g.locked)g.switch((p.form+1)%3)}
 g.coolRate=t===1?2:n===9?.78:t===12||n===6||n===15?1.35:1
 g.storm=[2,11,18].includes(n)||[6,16].includes(t)
 g.resupply=[13,18,21].includes(n)||t===13
 if(g.boss&&([7,14,21].includes(n)||t===11)){
   for(let i=0;i<3;i++)g.queue.push({type:'L',at:5+i*9,x:i%2?8:-8,z:i===1?-6:5})
 }
}
export function simulate(g,dt,input){
 if(g.storm&&g.mission&&!g.freeze)g.mission.nextHazard-=dt
 if(g.coolRate!==1&&!g.freeze)for(let i=0;i<3;i++)if(g.p.cd[i]>0)g.p.cd[i]=Math.max(0,g.p.cd[i]-dt*(g.coolRate-1))
 const k=g.kills
 g.step(input)
 if(g.resupply&&Math.floor(k/10)<Math.floor(g.kills/10))g.p.ward=(g.p.ward||0)+1
}
