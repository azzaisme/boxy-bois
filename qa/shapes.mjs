import {Game} from '../entities.js'
import {profile,newRun,finishFilm} from '../progression.js'
import {dist,angle} from '../physics.js'
import {goal} from '../missions.js'
import {engage} from './pilot.mjs'
import assert from 'node:assert/strict'
const game=(seed=14)=>{
 const data=profile(),run=newRun(data,'campaign',seed)
 finishFilm(data,run)
 return new Game(run)
}
for(let f=0;f<3;f++){
 const g=game(),e=g.spawn('C',0,2),p=g.p
 const strikes=['boost','dash','slam']
 g.fitArmor(e,f)
 for(const s of ['burn','bolt','arc','pulse',...strikes.filter((_,i)=>i!==f)])g.hit(e,9999,0,0,true,s)
 assert.equal(e.hp,e.maxHp)
 p.cd.fill(.4)
 g.hit(e,1,0,0,false,strikes[f])
 assert.equal(e.armor,null)
 assert.equal(p.cd[(f+1)%3],0)
 assert.equal(e.state,'stunned')
 g.hit(e,55,0,0,false,strikes[(f+1)%3])
 assert.ok(e.hp<=0)
}
for(let guardian=0;guardian<26;guardian++){
 const base=game().run
 const g=new Game({...base,guardian,room:4}),b=g.boss
 const forms=new Set()
 for(let i=0;i<3;i++){
   const f=b.armor,hp=b.hp
   forms.add(f)
   g.hit(b,9999,0,0,true,'burn')
   assert.equal(hp,b.hp)
   g.hit(b,1,0,0,false,['boost','dash','slam'][f])
   assert.equal(b.armor,null)
   if(i<2)g.hit(b,b.parts[i].hp,b.a+(i?-.8:.8),0,true,'impact')
 }
 assert.equal(forms.size,3)
}
for(const fixed of [0,1,2,null]){
 let clears=0
 for(let seed=14;seed<20;seed++){
  const g=game(seed),p=g.p
  if(fixed!=null)g.switch(fixed)
  for(let i=0;i<60*100&&g.status==='play';i++){
   const enemy=g.nearest(p),target=goal(g)||enemy
   const a=enemy?angle(p,enemy):0,dir=target?angle(p,target):0
   const walk=target&&dist(p,target)>.4
   const fire=fixed==null?engage(g,enemy):enemy&&dist(p,enemy)<[4.5,5,3.6][fixed]
   g.step({fire,a,x:walk?Math.sin(dir):0,z:walk?Math.cos(dir):0})
  }
  if(g.status==='bay'){clears++;assert.equal(g.breaks,3)}
 }
 console.log(['Ball','Wedge','Slab'][fixed]||'Switch',clears,'/ 6')
 assert.equal(clears,fixed==null?6:0)
}
// Passive counters use the normal combat simulation.
for(const f of [0,1,2]){
 const g=game(),p=g.p
 g.queue=[]
 const e=g.spawn(['L','G','C'][f],0,3)
 g.fitArmor(e,f);g.switch(f)
 Object.assign(e,{a:Math.PI,state:'telegraph',timer:.001})
 if(f===0)Object.assign(e,{state:'attack',sweep:true,timer:.45})
 if(f===1)g.bolts.push({x:0,z:1.1,vx:0,vz:-12})
 for(let i=0;i<20;i++)g.step({x:0,z:0,a:0,fire:false})
 assert.equal(e.armor,null)
 assert.equal(p.hp,p.maxHp)
}
{
 const g=game()
 g.switch(2);g.active();g.switch(1)
 assert.equal(g.p.form,2)
 for(let i=0;i<30;i++)g.step({x:0,z:0,a:0,fire:false})
 assert.equal(g.p.form,1)
}
