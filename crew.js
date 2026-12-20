export const quests=[
 ['Pip','A light in the window','Free 120 crew','One lamp for every family still waiting. When they come home we turn it off together.',120],
 ['Rook','Night express','Clear 20 escort or tram jobs','I’m putting the last tram back on the rails. I need drivers who stay with the passengers.',20],
 ['June','Names in the ice','Finish 15 ice or link jobs','The librarians are frozen in alphabetical order. I know where to start digging.',15],
 ['Seven','A safer yard','Clear 40 elite sectors','We promised the crew they could walk the tracks at night again.',40],
 ['Pip','Pocket stars','Recover 20 blueprints','A gold diamond hides in the third job in each district. Bring them back and I can rebuild the planetarium.',20],
 ['Rook','Clean getaway','Finish 30 sectors without taking hull damage','There’s a seat on my engine for someone who can bring back a car without a scratch.',30],
 ['June','A choir of machines','Win with all 12 chassis','Every drive motor has its own note. Imagine the twelve of them together.',12],
 ['Seven','Open late','Win 12 League events','The League pays for our free repair nights. A dozen trophies should keep us open for a year.',12]
]
export const progress=(data,i)=>[data.saved,data.transit,data.thaw,data.elites,data.stars.length,data.clean,data.pilots.length,data.medals.length][i]
export function track(data,r,g){
 if(['escort','tram'].includes(r.route.kind))data.transit++
 if(['ice','link'].includes(r.route.kind))data.thaw++
 if(r.route.elite)data.elites++
 if(g.found&&!data.stars.includes(r.site))data.stars.push(r.site)
 if(g.p.hp>0&&g.untouched)data.clean++
}
