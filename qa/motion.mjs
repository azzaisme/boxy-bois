// Pose-only sweep. Intercept drawing in test modules, leaving game files untouched.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as math from '../math.js'
import * as story from '../saga.js'
function load(file,env,exports){
  const src=readFileSync(new URL('../'+file,import.meta.url),'utf8')
    .replace(/^import .*$/gm,'').replace(/^export /gm,'')
  return Function(...Object.keys(env),src+'\nreturn {'+exports+'}')( ...Object.values(env))
}
let poses,counts,frames=0
function draw(type,x,y,z,w,h,l,color,a=0,b=0){
  if(!Number.isFinite(x+y+z+w+h+l+a+b))throw Error('Nonfinite '+type+' at frame '+frames)
  counts[type]=(counts[type]||0)+1
  if(poses)poses.push([type,x,y,z,w,h,l,color,a,b])
}
const env={draw,glow:(x,y,z,d,c)=>draw('overlay',x,y,z,d,1,d,c),disc:()=>{},
  filmCamera:(...args)=>assert.ok(args.slice(0,6).every(Number.isFinite))}
const scene=load('scene.js',env,'model,rod,player')
const {shot,chapters,duration}=load('cinema.js',{...env,...scene,...math,...story},'shot,chapters,duration')
assert.equal(chapters.length,51)
for(let id=0;id<chapters.length;id++){
  for(let i=0;i<duration(id)*12;i++){
    counts={}
    shot(id,i/12,false,id%12)
    assert.ok(Math.max(...Object.values(counts))<=4096)
    frames++
  }
}
function capture(time){
  poses=[];counts={}
  shot(0,time)
  return poses
}
const a=capture(18.3),b=capture(18.47)
for(const [name,check] of [
 ['Seven',p=>p[3]>1.25&&p[2]<1.2&&p[0]==='block'],
 ['Pip',p=>p[3]<.61&&p[3]>-.61&&p[2]>.4&&p[0]==='block'&&p[7]===0x10b4b5],
 ['rail traffic',p=>p[3]<-6&&p[0]==='block']
]){
  const xs=list=>list.filter(check).map(p=>p[1])
  assert.ok(xs(a).length>0,name)
  assert.notDeepEqual(xs(a),xs(b),name)
}
assert.deepEqual(a,capture(18.3))
console.log(frames,'poses checked. Concurrent chase movement and repeatable sampling passed.')
