// Run with node tests.mjs. No DOM, GL context or audio device needed.
import assert from 'node:assert/strict'
import {Game} from './entities.js'
import {dist,angle} from './physics.js'
import {lookAt,ground,mul,ortho} from './math.js'

const camera=mul(ortho(28,17),lookAt([27,Math.sqrt(1250),22],[2,0,-3]))
for(let [x,z] of [[0,0],[4,-9],[-3,8]]){
 const screen=[0,1].map(i=>x*camera[i]+z*camera[i+8]+camera[i+12])
 const [u,v]=ground(camera,...screen)
 assert.ok(Math.hypot(u-x,v-z)<.0001)
}
const idle={a:0,x:0,z:0,fire:false}
function encounter(type,z){
 let g=new Game()
 g.queue=[{x:0,z,type,at:0}]
 g.step(idle)
 return g
}
{
 let g=encounter('G',2),guard=g.enemies[0]
 g.step({...idle,fire:true})
 assert.equal(guard.shield,false)
 assert.equal(guard.hp,15)
 assert.ok(g.freeze>0)
}
{
 let g=encounter('L',4)
 g.bolts.push({x:0,z:1.1,vx:0,vz:-12})
 g.step(idle)
 assert.equal(g.bolts[0].friend,true)
 for(let i=0;i<15;i++)g.step(idle)
 assert.equal(g.kills,1)
 assert.equal(g.p.hp,100)
}
{
 let g=encounter('S',3)
 g.switch(2);g.step({...idle,fire:true})
 for(let i=0;i<44;i++)g.step(idle)
 assert.equal(g.p.y,0)
 assert.equal(g.kills,1)
}
{
 let g=encounter('S',8)
 g.switch(0);g.p.x=9.35;g.step({...idle,a:Math.PI/2,fire:true})
 assert.ok(g.p.vx<0)
}
{
 let g=new Game()
 for(let i=0;i<5000&&g.status==='play';i++)g.step(idle)
 assert.equal(g.status,'defeat')
}
{
 let g=new Game()
 for(let wave=0;wave<12;wave++){
 let p=g.p
 for(let frame=0;frame<9000&&g.status==='play';frame++){
 let target=g.enemies.reduce((best,e)=>!best||dist(p,e)<dist(p,best)?e:best,null)
 let a=target?angle(p,target):0,d=target?dist(p,target):12
 if(!p.dash&&!p.hop){
 if(!p.cd[1]&&d<5.5)g.switch(1)
 else if(!p.cd[2]&&d<3)g.switch(2)
 }
 g.step({x:target?Math.sin(a):0,z:target?Math.cos(a):0,a,fire:d<(p.form===2?3:5.5)})
 }
 assert.equal(g.status,wave===11?'victory':'bay')
 if(wave!==11){
 if(p.hp<80){p.hp=Math.min(p.hp+35,100);p.scrap-=45}
 if(p.levels[2]<6&&p.scrap>=75+p.levels[2]*25){p.scrap-=75+p.levels[2]*25;p.levels[2]++}
 g.next()
 }
 }
 assert.equal(g.kills,192)
}
for(const form of [0,1]){
 let g=encounter('L',4)
 g.switch(form)
 Object.assign(g.enemies[0],{state:'attack',timer:.45,a:Math.PI,beam:Math.PI,sweep:true})
 g.step(idle)
 assert.equal(g.p.hp,form===0?100:88)
}

{
 const g=new Game()
 const motor=g.p.motor
 g.step(idle)
 assert.ok(g.p.motor>motor)
 g.step({...idle,fire:true})
 assert.ok(g.p.ram>0 && g.p.drive>0)
 const drive=g.p.drive
 g.freeze=2
 g.step(idle)
 assert.equal(g.p.drive,drive)
}
console.log('Camera, abilities, drivetrain, defeat and 12-wave victory passed.')
