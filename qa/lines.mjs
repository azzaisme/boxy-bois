import {readFileSync} from 'node:fs'
import {saga,endings} from '../saga.js'
const src=readFileSync(new URL('../cinema.js',import.meta.url),'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')
const {script,lengths}=Function('saga','endings',src+'\nreturn {script,lengths}')(saga,endings)
let lines=new Map()
function add(name,line,time,film,at=0){
 if(!line||['Dispatch','Decision','Epilogue','Shift log'].includes(name))return
 const key=name+'|'+line
 if(!lines.has(key))lines.set(key,{name,line,time,film,at})
}
script.forEach((reel,id)=>reel.forEach(([t,name,line],i)=>add(name,line,(reel[i+1]?.[0]??lengths[id])-t,id,t)))
for(const line of ['The crew is trapped! Touch the cyan cages to let them out.','Use Slab to scatter a crowd. Ball can outrun a blast.','Face incoming bolts in Wedge. Roll under high beams in Ball.','Blueprint recovered!','A gold blueprint just lit up near the edge of the floor.'])add('Pip',line,4.8,-1)
for(const chapter of saga)for(const [name,line] of chapter.radio)add(name,line,4,-1)
console.log(JSON.stringify([...lines.values()]))
