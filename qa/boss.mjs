import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {initBoss,updateBoss,bossHit,bossDone} from '../boss.js'
const url=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64')
const code=readFileSync(new URL('../scene.js',import.meta.url),'utf8').replace(/^import .*renderer.js'$/m,
 'const {draw,disc,cameraForTitle}=globalThis.record')
let max=0,num=0
globalThis.record={
 draw(name,...v){
   assert.ok(v.every(q=>q===undefined||Number.isFinite(q)),name+' '+v)
   assert.ok(v[3]>0&&v[4]>0&&v[5]>0)
   num++
 },
 disc(...v){assert.ok(v.every(Number.isFinite))},
 cameraForTitle(...v){assert.ok(v.every(Number.isFinite))}
}
const art=readFileSync(new URL('../bossArt.js',import.meta.url),'utf8').replace(/^import .*renderer.js'$/m,
 'const {draw,disc}=globalThis.record').replace("'./scene.js'", "'"+url(code)+"'")
const {drawBoss}=await import(url(art))
for(let z=0;z<26;z++){
 for(let k=0;k<3;k++){
  let attacks=new Set(),dmg=0
  const g={run:{zone:z%5,guardian:z,room:4},enemies:[],p:{x:0,z:0,scrap:0,hp:100,r:.8},bolts:[],combo:0,kills:0,hurt(d){dmg+=d},burst(){},impact(){}}
  initBoss(g)
  const b=g.boss
  if(k)bossHit(g,b,b.maxHp*.24*k,1,1,false)
  for(let i=0;i<4020;i++){
   g.p.x=7*Math.sin(i*.013)
   g.p.z=7*Math.cos(i*.012)
   g.p.form=Math.floor(i/60)%3
   updateBoss(g,1/60)
   assert.ok(Number.isFinite(b.hp)&&Number.isFinite(b.timer))
   if(b.state==='telegraph')attacks.add(b.attack)
   if(i%20===0){
    num=0
    drawBoss(g,i/60)
    max=Math.max(num,max)
   }
  }
  bossHit(g,b,b.maxHp*2,1,1,false)
  assert.equal(g.p.scrap,180)
  assert.equal(g.kills,1)
  assert.equal(b.hp,0)
  assert.ok(bossDone(g))
  console.log(z,k,[...attacks].join(' '),dmg)
 }
}
console.log({max})
