import loopLengths from './loops.js'
import {reelLines} from './cinema.js'
import {saga,endings} from './saga.js'
import {tune,simulate,actOf,acts,trials,challenge,twists,itinerary} from './tour.js'
import {quests,progress as favorProgress} from './crew.js'
import {memories,stars,openDome,stations,travel,resetYard,walk,yard,relic,drawRelic} from './yard.js'
import {stale,canRepair,repairLimit} from './progression.js'
import {camera,matrix,render,budgetFrame} from './renderer.js'
import {arena,titleScene,combat} from './scene.js'
import {Game} from './entities.js'
import {dt} from './physics.js'
import {ground,mix,clamp} from './math.js'
import cast from './cast.js'
import effects from './foley.js'
import {soundtrack,prepareMusic,setEffects,getEffects,voiceEnergy,library,warmVoice,suspendSpeech,continueSpeech,stopSpeech,getVoice,setVoice,chatter,unlock,toggle,play,isMuted,score,getMusic,setMusic} from './audio.js'
import {districts,jobs,paths} from './waves.js'
import {upgrades,inventory,maxHp,chassis} from './upgrades.js'
import {palette,difficulties,modifiers,modes,day,load,write,persistent,checkpoint,newRun,setRoute,advance,offers,buy,repair,settleRoom,finishFilm,fmt,current} from './progression.js'
import {goal,objective} from './missions.js'
import {drawMission} from './missionArt.js'
import {drawBoss} from './bossArt.js'
import {bossNames} from './boss.js'
import {duration,shot,chapters} from './cinema.js'
import {radio,icon} from './interface.js'

const $=s=>document.querySelector(s),keys=new Set(),forms=['Ball','Wedge','Slab']
let game,mode='home',mouse=null,held=false,queued=false,cx=0,cz=0,previous=0,accumulator=0,clock=0
const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
document.body.classList.toggle('touch',touch)
const defaultKeys={KeyW:'Up',KeyA:'Left',KeyS:'Down',KeyD:'Right',Space:'Ability',Digit1:'Ball',Digit2:'Wedge',Digit3:'Slab',KeyP:'Pause'}
let bindings=Object.keys(defaultKeys),rebinding=-1,calm=false
try{
 const saved=JSON.parse(localStorage.getItem('bois.keys'))
 if(Array.isArray(saved)&&saved.length===bindings.length&&new Set(saved).size===saved.length&&saved.every(k=>typeof k==='string'&&/^(Key[A-Z]|Digit[0-9]|Space)$/.test(k)))bindings=saved
 calm=localStorage.getItem('bois.calm')==='1'
}catch{}
function action(key){return Object.keys(defaultKeys)[bindings.indexOf(key)]||(!Object.hasOwn(defaultKeys,key)?key:'')}
function keyName(code){return code.replace(/^Key|^Digit/,'')}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const stick=$('#stick'),ability=$('#ability')
let assist=false
let moveId=null,fireId=null,stickX=0,stickY=0,padX=0,padY=0,padAim=null,padFire=false
function resetInput(){
 keys.clear();assist=false;held=queued=padFire=false
 moveId=fireId=padAim=null
 stickX=stickY=padX=padY=0
 stick.firstChild.style.transform=''
}
const icons=[
 '<defs><radialGradient id="ball" cx=".3" cy=".25" r=".8"><stop stop-color="#f9ffff"/><stop offset="1" stop-color="#46556c"/></radialGradient></defs><circle cx="24" cy="24" r="18" fill="url(#ball)"/><path d="M6 22Q25 40 39 14M22 6Q38 26 20 42" fill="none" stroke="#455566"/>',
 '<path fill="#ffda55" d="M3 35L23 5L24 44Z"/><path fill="#ef9917" d="M24 44L23 5L45 32Z"/>',
 '<path fill="#98d8ef" d="M3 23L29 9L46 17L20 32Z"/><path fill="#498099" d="M3 23L20 32V42L3 33Z"/><path fill="#22506b" d="M20 32L46 17V27L20 42Z"/>']
const slots=forms.map((name,i)=>{
 let button=document.createElement('button')
 button.innerHTML='<small>'+keyName(bindings[5+i])+'</small><svg viewBox="0 0 48 48">'+icons[i]+'</svg>'+name+'<span></span>'
 button.onclick=()=>swap(i)
 $('footer').append(button)
 return button
})
const data=load()
const conflict=$('#conflict')
function checkSave(){
 if(!stale(data)||conflict.open)return
 if(mode==='play')pause()
 if(film&&!film.paused)holdFilm()
 conflict.showModal()
}
conflict.oncancel=e=>e.preventDefault()
conflict.querySelector('button').onclick=()=>location.reload()
addEventListener('storage',checkSave)
addEventListener('saveconflict',()=>queueMicrotask(checkSave))
addEventListener('pageshow',checkSave)
let run=null, film=null, preview=data.bot,previewColor=data.color,workTab='Chassis',pickedMode='campaign'
let selectedDifficulty=data.difficulty,selectedMods=[...data.mods]
const money=n=>Number(n).toLocaleString('en-US')
const heading=()=>districts[run.site]
const kick=s=>'<div class="kicker">'+s+'</div>'
const cash=n=>'<span class="currency">⬡ '+money(n)+' bolts</span>'
const resource=()=>'<div class="wallet"><span>'+Math.min(Math.ceil(run.hp),repairLimit(run))+' / '+repairLimit(run)+(repairLimit(run)<maxHp(run)?' HP at launch':' HP')+'</span><em>◆ '+money(run.scrap)+' scrap</em>'+cash(data.bolts)+'</div>'
const medals=bot=>data.medals.filter(n=>Math.floor(n/trials.length)===bot).length
const tier=bot=>Math.floor(medals(bot)/6)
const nextChapter=()=>Math.min(21,data.cleared.length)
const actName=n=>'Act '+['I','II','III','IV'][actOf(n)]+' · '+acts[actOf(n)]
let selected=nextChapter(),event=0,archive=0,patron=0
const labelRun=r=>r.mode==='campaign'?saga[r.chapter].title:r.mode==='league'?trials[challenge(r)][0]:modes[r.mode]
function board(n=nextChapter()){
 selected=n
 show('board')
 const item=saga[n],complete=data.cleared.includes(n),save=data.saves.campaign
 const best=data.history['campaign-'+n]
 menu(item.title,kick(actName(n)+' / '+(n+1)+' of 22')+
 '<div class="tabs"></div><div class="rail"></div><p>'+item.brief+'</p>'+
 '<div class="order"><b>'+item.objective+'</b><span>'+(twists[n]||'Break five locks and bring your brother home.')+'</span></div>'+
 '<div class="level"></div><p class="dim">'+chassis[data.bot].name+' · '+(selectedMods.length?selectedMods.length+' modifiers · ':'')+(best?'Best '+fmt(best.time)+' · '+money(best.score)+' points':'25–40 min · Saves each sector')+'</p>',
 [...(save?[['Continue · '+(save.chapter+1),start]]:[]),[complete?'Replay':'Launch',()=>askNew('campaign'),save?'':'primary'],['Yard',hub],['Title',home]])
 choices($('.tabs'),acts.map((a,i)=>['Act '+['I','II','III','IV'][i],()=>board(i?i*7-6:0),actOf(n)===i?'selected':'',actOf(nextChapter())<i,a]))
 choices($('.rail'),saga.flatMap((chapter,i)=>actOf(n)===actOf(i)?[[data.cleared.includes(i)?'✓ '+(i+1):i+1,()=>board(i),i===n?'selected':'',i>nextChapter(),chapter.title]]:[]))
 chooseDifficulty(()=>board(n))
}
function chooseDifficulty(repaint){
 choices($('.level'),difficulties.map((d,i)=>[d,()=>{selectedDifficulty=i;repaint()},selectedDifficulty===i?'selected':'']))
}
let leaveLog
function transmissionLog(chapter,limit,back,page=Math.floor((limit-1)/5),archiveMode=false){
 leaveLog=back
 show('log')
 const lines=saga[chapter].radio.slice(page*5,Math.min(limit,page*5+5))
 const parts=Array.from({length:Math.ceil(limit/5)},(_,i)=>[''+(i+1),()=>transmissionLog(chapter,limit,back,i,archiveMode),i===page?'selected':''])
 const controls=[['Back',back]]
 if(archiveMode){
   const unlocked=saga.flatMap((_,i)=>data.heard[i]?[i]:[])
   const index=unlocked.indexOf(chapter)
   for(const step of [-1,1]){
     const dest=unlocked[index+step]
     controls.push([step<0?'Previous chapter':'Next chapter',()=>transmissionLog(dest,data.heard[dest],back,0,true),'',dest==null])
   }
 }
 menu('Radio log',kick(saga[chapter].title+' · District '+(page+1))+'<div class="rail"></div><div class="messages">'+lines.map(([who,line])=>'<p><b>'+who+'</b> '+line+'</p>').join('')+'</div>',controls)
 choices($('.rail'),parts)
 document.querySelectorAll('.messages p').forEach((row,i)=>{
   const [who,line]=lines[i]
   const button=document.createElement('button')
   button.textContent='▶'
   button.setAttribute('aria-label','Play '+who+' · '+line)
   button.onclick=()=>chatter(who,line)
   row.prepend(button)
 })
}

function decide(){
 show('choice')
 menu('What we keep',kick('The Loom · Final decision')+'<p>'+saga[21].close+' You can replay this chapter to see another ending.</p><div class="fork"></div>',[['Radio log',()=>transmissionLog(21,25,decide)],['Save & quit',home]])
 choices($('.fork'),endings.map((e,i)=>['<b>'+(data.finales.includes(i)?'✓ ':'')+e.title+'</b><span>'+e.brief+'</span>',()=>{
   run.ending=i;run.stage='film';run.film=47+i;checkpoint(data,run);openStage()
 }]))
}
function league(id=event){
 event=id
 const i=id%trials.length,b=Math.floor(id/trials.length),best=data.history['league-'+id]
 show('league')
 menu('Foundry League',kick(data.medals.length+' / '+trials.length*chassis.length+' wins · +80 bolts per first clear')+
 '<div class="level"></div><div class="rail grid"></div><div class="order"><b>'+trials[i][0]+'</b><span>'+trials[i][1]+'</span></div>'+
 '<p>Fixed seed · '+(i===17?'Overclock':'Standard')+' · '+(best?fmt(best.time)+' best · '+money(best.score)+' points':'Guest chassis supplied')+'</p><p class="dim">Win 6, 12 and 18 events per chassis for bronze, silver and gold rings.</p>',
 [...(data.saves.league?[['Continue',()=>resumeRun('league')]]:[]),['Enter',()=>askNew('league')],['Crew',()=>crewBoard()],['Title',home]])
 choices($('.level'),[['◀',()=>league((id+198)%216)], [chassis[b].name+' · '+medals(b)+'/18',()=>{},'selected',true],['▶',()=>league((id+18)%216)]])
 choices($('.rail'),trials.map(([name],j)=>[data.medals.includes(b*18+j)?'✓':j+1,()=>league(b*18+j),i===j?'selected':'',false,name]))
}
function crewBoard(index=patron){
 patron=index;show('crew')
 const [who,title,goal,line,max]=quests[index],paid=data.quest.includes(index)
 const n=Math.min(max,favorProgress(data,index))
 menu(title,kick(who+' · '+data.quest.length+' / 8 favors returned')+'<div class="rail"></div><p>“'+line+'”</p><div class="order"><b>'+goal+' · '+n+'/'+max+'</b><span>Reward · '+palette[6+index][0]+' paint + 100 bolts</span></div>'+
 (index===4?'<p class="dim">'+districts.filter((d,i)=>!data.stars.includes(i)).map(d=>d.name).join(' · ')+'</p>':'')+
 '<p class="dim">All favors track automatically across runs.</p>',
 [[paid?'Collected':'Collect',()=>{data.bolts+=100;data.quest.push(index);data.colors.push(index+6);data.color=index+6;write(data);play('buy');crewBoard(index)},'primary',paid||n<max],['Yard',hub],['Title',home]])
 choices($('.rail'),quests.map((q,i)=>[data.quest.includes(i)?'✓':favorProgress(data,i)>=q[4]?'★':i+1,()=>crewBoard(i),index===i?'selected':'',false,q[1]]))
}
const stops=[()=>board(),()=>{workTab='Chassis';workshop()},()=>crewBoard(),()=>league()]
let chartId=0
function planetarium(i=chartId){
 chartId=i
 show('charts')
 const unlocked=data.stars.includes(i),time=data.maps[i]
 menu('Planetarium',kick('Pip’s project · '+Object.keys(data.maps).length+'/20 restored')+
 '<div class="rail grid"></div><div class="order"><b>'+districts[i].name+' · '+memories[i][0]+'</b><span>'+
 (time?'“'+memories[i][1]+'”':unlocked?'Drive through the gold stars in sequence to recover an old memory.':'Find the gold diamond in the third job of this district during a campaign run. Clear the room to bring it home.')+
 '</span></div><p>'+(time?'Fastest trace · '+time.toFixed(1)+'s':'First trace · 45 bolts')+'</p>',
 [[time?'Retrace':'Trace',()=>{show('dome');openDome(i)},'primary',!unlocked],['Yard',hub],['Title',home]])
 choices($('.rail'),memories.map(([name],j)=>[data.maps[j]?'✓':data.stars.includes(j)?'★':j+1,()=>planetarium(j),i===j?'selected':'',false,name]))
}
$('#observatory').onclick=()=>planetarium(data.stars.find(i=>!data.maps[i])??chartId)
function hub(){
 game=run=film=null;show('yard');resetYard()
 choices($('#stops'),stations.map((s,i)=>[s,()=>travel(i),i===0?'primary':'']))
 $('#yard small').textContent=data.cleared.length+' / 22  ·  '+data.saved+' freed  ·  '+data.bolts+' bolts'
}
$('#yardExit').onclick=()=>mode==='dome'?planetarium():home()
$('#story').onclick=()=>board()

function show(next){
 if(mode==='log')stopSpeech()
 if(mode==='play'&&next!=='play'){
   if(next==='pause')suspendSpeech()
   else stopSpeech()
 }
 if(next==='home'||next==='film')stopSpeech()
 if(mode==='pause'&&next==='play')continueSpeech()
 $('canvas').style.opacity='1'
 mode=next;rebinding=-1;pausedSize=0;resetInput()
 $('#yard').hidden=!['yard','dome'].includes(next)
 $('#yardExit').textContent=next==='dome'?'Exit':'Title'
 $('#yard p').textContent=next==='dome'?'Trace the gold stars · Move or tap':'Drive to a station or select its sign'
 const dialog=!['play','home','film','yard','dome'].includes(next)
 $('#tools').inert=dialog||next==='film'
 $('#tools').hidden=next==='film'||next==='yard'||next==='dome'
 $('#film').hidden=next!=='film'
 $('#saveNotice').hidden=persistent||next!=='home'
 if(!dialog)document.activeElement?.blur()
 if(next!=='play')accumulator=0
 $('#home').hidden=mode!=='home'
 $('#hud').hidden=mode!=='play'
 $('#pause').hidden=mode!=='play'
 $('#modal').hidden=!dialog
 document.body.classList.toggle('play',!!game&&mode!=='film')
 document.body.dataset.screen=mode
 document.documentElement.style.setProperty('--zone',run?heading().color:'#ffbb23')
}
function resetOptions(type='campaign'){
 const source=type==='endless'?data.endlessOptions:data
 selectedDifficulty=source?.difficulty??1
 selectedMods=[...(source?.mods||[])]
}
function home(){
 resetOptions()
 game=run=film=null
 show('home')
 const save=data.saves.campaign
 label('#start span',save?'Continue':data.cleared.length?'Visit yard':'Story run')
 label('#hook',save?labelRun(save)+'   /   '+current(save)+'   /   '+fmt(save.elapsed):data.cleared.length===22?'Campaign complete · '+data.finales.length+'/4 endings · '+data.medals.length+' League wins':data.cleared.length?actName(nextChapter())+' · '+saga[nextChapter()].title:'Pip is on the furnace line. Break five locks and bring your little brother home.')
}
function askNew(type){
 const save=data.saves[type]
 if(!save)return begin(type)
 show('confirm')
 menu('Replace run?',kick(modes[type])+'<p>'+current(save)+' · '+fmt(save.elapsed)+'. Starting over will erase this checkpoint. Your workshop stays intact.</p>',[['Keep run',()=>resumeRun(type)],['Start over',()=>begin(type)]])
}
function begin(type){
 const options={difficulty:selectedDifficulty,mods:[...selectedMods]}
 if(type==='campaign')Object.assign(data,options)
 if(type==='endless')data.endlessOptions=options
 run=newRun({...data,...options},type,undefined,type==='league'?event:selected)
 checkpoint(data,run);openStage()
}
function start(){if(data.saves.campaign)resumeRun('campaign');else if(data.cleared.length)hub();else{selected=0;begin('campaign')}}
function resumeRun(type){
 run=JSON.parse(JSON.stringify(data.saves[type]))
 openStage()
}
function openStage(){
 if(run.stage==='play')launch()
 else if(run.stage==='choice')decide()
 else if(run.stage==='film')screening(run.film)
 else if(run.stage==='bay')bay()
 else if(run.stage==='map')routeMap()
 else finish()
}
function launch(){
 game=new Game(run)
 if(run.mode==='campaign'){
   const pair=saga[run.chapter]?.radio[run.step]
   if(pair)warmVoice(...pair)
 }
 game.awaitingInput=run.mode==='campaign'&&!run.chapter&&run.step===0
 if(run.mode==='campaign'&&(data.heard[run.chapter]||0)<=run.step){
   data.heard[run.chapter]=run.step+1
   write(data)
 }
 game.p.tier=tier(run.bot)
 tune(game);game.untouched=true
 if(run.mode==='campaign'&&run.room===2&&!data.stars.includes(run.site)){
   const a=run.site*2.4
   game.relic={x:8*Math.sin(a),z:8*Math.cos(a)}
 }
 cx=cz=accumulator=0;mouse=null
 if(game.boss){cx=game.boss.x*.38-.52;cz=game.boss.z*.38-.52}
 show('play')
 play(run.room===4?'boss':'launch')
}
function screening(id,replay=false){
 prepareMusic('film'+id)
 for(const [,speaker,line] of reelLines(id))warmVoice(speaker,line)
 film={id,time:0,paused:false,replay}
 game=null;show('film')
 label('#holdFilm','Pause')
 $('#filmTime').style.transform='scaleX(0)'
}
function holdFilm(){
 if(!film)return
 film.paused=!film.paused
 if(film.paused)suspendSpeech();else continueSpeech()
 $('#film').classList.remove('screening')
 label('#holdFilm',film.paused?'Resume':'Pause')
}
function skip(){
 if(!film)return
 stopSpeech()
 const replay=film.replay
 film=null
 $('#film').classList.remove('screening')
 if(replay==='preview'){home();return}
 if(replay){workTab='Archive';workshop();return}
 finishFilm(data,run);openStage()
}
$('#holdFilm').onclick=holdFilm
$('#skip').onclick=skip
function movie(delta,reduced){
 if(!film.paused&&!document.hidden)film.time+=delta
 const {id,time}=film,len=duration(id)
 if(time>=len){skip();return}
 if(film.paused&&film.still===time&&film.held===reduced&&glPaused())return
 film.still=film.paused?time:null
 film.held=reduced
 const frame=shot(id,time,reduced,run?.bot??data.bot,run?.paint??palette[data.color][1],voiceEnergy())
 render(reduced?0:time)
 if(!film.paused&&film.line!==frame.line){
   film.line=frame.line
   chatter(frame.speaker,frame.line)
 }
 const tint={Pip:'#94ffff',June:'#e0bfff',Rook:'#ffa3ae',Foreman:'#ff8362',Auditor:'#ff8362'}
 $('#caption b').style.color=tint[frame.speaker]||''
 label('#sceneName',frame.heading||'')
 label('#caption b',frame.speaker||'')
 label('#caption span',frame.line||'')
 $('#filmTime').style.transform='scaleX('+time/len+')'
 $('#caption').hidden=!frame.line
 $('canvas').style.opacity=String(reduced||film.paused?1:Math.min(1,.16+time*3,(len-time)*2))
}
function choices(box,buttons){
 box.innerHTML=''
 buttons.forEach(([html,fn,css='',disabled=false,title])=>{
   const button=document.createElement('button')
   button.innerHTML=html
   button.className=css
   button.disabled=disabled
   if(title)button.setAttribute('aria-label',title)
   button.onclick=()=>{play('select');fn(button)}
   box.append(button)
 })
}
function menu(title,copy,buttons){
 const el=$('article')
 el.innerHTML='<h1 id="dialog-title">'+title+'</h1>'+copy+'<nav></nav>'
 choices(el.querySelector('nav'),buttons.map(([name,fn,cls,off],i)=>[name,fn,cls??(i?'':'primary'),off]))
 $('#modal').scrollTop=0
 const initial=el.querySelector(['pause','help','settings'].includes(mode)?'summary,button':'h1')
 if(initial.tagName==='H1')initial.tabIndex=-1
 initial.focus({preventScroll:true})
}
function pause(){
 if(mode==='pause')return show('play')
 if(mode!=='play')return
 show('pause')
 const r=run
 menu('Paused',kick(labelRun(r)+' / '+fmt(r.elapsed))+'<p>'+current(r)+' · '+r.route.name+'</p><p>'+(r.room===4?'Break the cyan modules and strike during recovery.':jobs[r.route.kind][1])+'</p><p class="dim">Returning to title saves the start of this encounter.</p>',[['Resume',pause],['Parts · '+r.upgrades.length,loadout],['Controls',help],...(r.mode==='campaign'?[['Radio log',()=>transmissionLog(r.chapter,r.step+1,()=>{show('play');pause()})]]:[]),['Save & quit',home]])
}
function loadout(){
 show('loadout')
 const counts=inventory(run)
 menu('Installed parts',kick(chassis[run.bot].name+' / '+difficulties[run.difficulty])+'<div class="inventory">'+(Object.keys(counts).map(id=>{
   const c=upgrades.find(u=>u.id===id)
   return '<div><em>'+c.name+' ×'+counts[id]+'</em><p>'+c.desc+'</p></div>'
 }).join('')||'<p>Clear a sector to find your first part.</p>')+'</div>',[['Back',()=>{show('play');pause()}]])
}
function help(){
 show('help')
 const intro=touch?'<p>Drag the left stick to move. Tap a shape to switch. Hold Dash in Wedge to ram the nearest guard, or press the floor to aim and attack. Ball boosts past danger. Slab slams crowds.</p><details><summary>Keyboard, mouse and gamepad</summary>':''
 menu('Controls',intro+'<dl><dt>'+bindings.slice(0,4).map(keyName).join('')+' / Arrows</dt><dd>Move around the bay</dd><dt>Mouse</dt><dd>Aim your bot</dd><dt>Click / '+keyName(bindings[4])+'</dt><dd>Use ability · hold to repeat</dd><dt>'+keyName(bindings[5])+' · Ball</dt><dd>Boost past blasts and roll under high beams</dd><dt>'+keyName(bindings[6])+' · Wedge</dt><dd>Dash through shields. Face bolts to reflect.</dd><dt>'+keyName(bindings[7])+' · Slab</dt><dd>Slam nearby bots and resist damage</dd><dt>Wheel</dt><dd>Cycle shapes</dd><dt>Esc / '+keyName(bindings[8])+'</dt><dd>Pause or resume</dd></dl><p>Gamepad · Left stick moves, right stick aims, A activates, shoulders cycle, Start pauses.</p>'+(touch?'</details>':'')+'<p>Match the armor label with an ability. Boost under cyan hoops or duck the high beam in Ball. Dash through gold plates or reflect a bolt in Wedge. Slam violet anchors in Slab or brace against a Crusher blast. Breaking armor readies your other shapes. Hit the same target with a different shape within 3 seconds for double damage. Follow cyan signals and clear all guards. Buy run parts with scrap. Bolts stay in your workshop.</p>',[['Back',back],['Settings',settings]])
}
function settings(){
 show('settings')
 menu('Settings','<p>Select an action and press a letter, number or Space. A key already in use swaps actions.</p><div class="bindings"></div>',[
   ['Back',help],['Reset keys',()=>{bindings=Object.keys(defaultKeys);saveKeys()}],
   ['Voices · '+Math.round(getVoice()*100)+'%',()=>{setVoice(getVoice()>=.99?0:Math.min(1,getVoice()+.25));settings()}],
   ['Effects · '+Math.round(getEffects()*100)+'%',()=>{setEffects(getEffects()>=.99?0:Math.min(1,getEffects()+.25));settings()}],
   ['Music · '+Math.round(getMusic()*100)+'%',()=>{setMusic(getMusic()>=.99?0:Math.min(1,(Math.floor(getMusic()*4)+1)/4));settings()}],
   ['Motion · '+(calm||motion.matches?'Reduced':'Full'),()=>{
     calm=!calm
     try{localStorage.setItem('bois.calm',calm?'1':'0')}catch{}
     settings()
   }]
 ])
 if(motion.matches){
   const btn=$('article nav button:last-child')
   btn.textContent='Reduced by device';btn.disabled=true
 }
 Object.values(defaultKeys).forEach((label,i)=>{
   const b=document.createElement('button')
   b.textContent=label+' · '+keyName(bindings[i])
   b.onclick=()=>{
     if(rebinding!==-1)settings()
     rebinding=i
     $('.bindings').children[i].textContent=label+' · ?'
   }
   $('.bindings').append(b)
 })
}
function saveKeys(){
 try{localStorage.setItem('bois.keys',JSON.stringify(bindings))}catch{}
 slots.forEach((slot,i)=>slot.firstChild.textContent=keyName(bindings[i+5]))
 settings()
}
function back(){show(game?'play':'home');if(game)pause()}
function finish(){
 const won=run.stage==='victory'
 show(run.stage)
 const best=data.records[run.mode==='daily'?'daily-'+run.date:run.mode]
 const story=run.mode==='campaign'
 const ending=story?(run.chapter===21?endings[run.ending].close:saga[run.chapter].close):'All five interlocks are down. Your shift is over.'
 const advice=run.room===4?'Break the side modules. Attack when the machine pauses to recover.':'Use Ball to escape, face bolts in Wedge and land a Slab slam when surrounded.'
 menu(won?(story?(run.chapter===21?endings[run.ending].title:run.chapter%7===0?'Act '+['I','II','III','IV'][actOf(run.chapter)]+' complete':'Chapter clear'):'Shift complete'):'Signal lost',
   kick(modes[run.mode]+' · '+heading().name+' / '+fmt(run.elapsed))+
   '<p>'+(won?ending:advice)+'</p><div class="totals">'+
   [[run.locks,'Locks'],[run.kills,'Guards'],[run.rescued,'Crew freed'],['+'+run.earned,'Bolts']].map(([n,name])=>'<div><b>'+n+'</b>'+name+'</div>').join('')+
   '</div><p>Score '+money(run.score)+' · Personal best '+money(best)+'</p>'+
   '<p class="dim">Your workshop keeps '+money(data.bolts)+' bolts. Run parts and scrap reset.</p>',
   [[story&&won?'Campaign':run.mode==='league'?'League':won?'New run':'Retry',()=>{const r=run;home();if(story&&won)return board();if(r.mode==='league')return league(r.trial);selected=r.chapter;selectedDifficulty=r.difficulty;selectedMods=[...r.mods];begin(r.mode)}],['Workshop',()=>{home();workshop()}],['Title',home]])
 play(won?'clear':'damage')
}
function progress(){
 return '<div class="track">'+itinerary(run).map(site=>districts[site]).map((zone,i)=>'<div style="--paint:'+zone.color+'" class="'+(run.zone===i?'current':run.zone>i?'done':'')+'"><b>'+(run.zone>i?'✓':'0'+(i+1))+'</b><span>'+zone.name+'</span></div>').join('')+'</div>'
}
function routeMap(){
 show('map')
 const routes=paths(run)
 const boss=run.room===4
 menu(boss?'Interlock 0'+(run.zone+1):'Choose your route',
  kick(current(run)+' · '+fmt(run.elapsed))+progress()+
  '<p>'+(run.mode==='campaign'&&!run.chapter?heading().brief:(run.chapter?saga[run.chapter].objective+' · ':'' )+heading().name+' · Watch for '+heading().risk.toLowerCase()+'.')+'</p><div class="routes"></div>'+resource(),
  [['Save & quit',home,'dark']])
 choices($('.routes'),routes.map(route=>[
   icon(route.kind)+'<div><small>'+(boss?'Lock guardian':route.elite?'Elite · Tougher guards':jobs[route.kind][0])+'</small><b>'+(boss?bossNames[run.guardian]:route.name)+'</b><span>'+(boss?'Break both modules. Strike while the core recovers.':jobs[route.kind][1])+'</span><em>'+(boss?'Open the lock':route.bonus)+' &nbsp; ▸</em></div>',
   ()=>{setRoute(run,route);checkpoint(data,run);launch()},route.elite?'elite':''
 ]))
}
function bay(){
 show('bay')
 const free=run.room===4
 const cards=offers(run)
 const reward=run.route.bonus==='Extra scrap'?' &nbsp; +90 scrap':''
 const title=run.taken?'Part installed':free?'Claim a rare find':'Upgrade bay'
 const info=run.taken?upgrades.find(c=>c.id===run.upgrades.at(-1)):null
 menu(title,kick((run.blueprint?'Blueprint found · ':'')+run.route.name+' clear · +'+run.reward+' bolts'+reward+(run.healed?' · +'+run.healed+' HP':''))+
   resource()+(info?'<div class="installed">'+icon(info.category)+'<div><b>'+info.name+'</b><span>'+info.desc+'</span></div></div>':
   '<p>'+(cards.length?(free?'Take one part for free.':'Fit one part for this run or keep your scrap.'):'All parts are at maximum rank.')+'</p><div class="picks"></div>'),
   [[run.taken?'Choose route':free&&cards.length?'Skip free part':'Proceed',()=>{advance(run);checkpoint(data,run);routeMap()}],
    [!canRepair(run)?'Bay closed':run.repaired?'Repaired':'Repair 35% · 60',()=>{if(repair(run)){checkpoint(data,run);play('repair');bay()}},'',!canRepair(run)||run.repaired||run.hp>=repairLimit(run)||run.scrap<60],
    ...(!run.taken&&cards.length>0?[['Reroll · 35',()=>{run.scrap-=35;run.rerolls++;checkpoint(data,run);bay()},'',run.scrap<35||run.rerolls>=3]]:[]),
    ...(run.blueprint?[['Planetarium',()=>{const site=run.site;home();planetarium(site)}]]:[]),
    ['Save & quit',home]])
 if(info)return
 const parts=inventory(run)
 choices($('.picks'),cards.map(c=>[
   '<small>'+c.category+' / '+c.rarity+'</small>'+icon(c.category)+'<b>'+c.name+'</b><span>'+c.desc+'</span><em>'+(free?'Free':'◆ '+c.cost)+(c.max>1?' · Rank '+((parts[c.id]||0)+1):'')+'</em>',
   ()=>{if(!buy(run,c))return
     if(!data.discovered.includes(c.id))data.discovered.push(c.id)
     play('buy');checkpoint(data,run);bay()
   },c.rarity,!free&&run.scrap<c.cost
 ]))
 if(free&&cards.length)$('.picks button').focus()
}
function selectMode(){
 if(pickedMode==='league')return league()
 show('modes')
 const daily=pickedMode==='daily',save=data.saves[pickedMode]
 const note={campaign:'22 chapters across four acts. Choose difficulty and modifiers before choosing a chapter.',endless:'Loop the districts until you fall. Every circuit makes enemies tougher.',daily:'Same layout and parts for everyone today. Standard Seven, no workshop bonuses. Resets at midnight UTC.'}
 const recordKey=daily?'daily-'+day():pickedMode
 const modifier=daily?modifiers[newRun(data,'daily').seed%3]:null
 menu('Run modes',
   '<div class="tabs"></div><p>'+note[pickedMode]+'</p>'+
   (daily?kick(day()+' · '+modifier[1])+'<p>'+modifier[2]+'</p>':'<div class="level"></div><p class="dim">'+['Forgiving damage, extra hull and stronger repairs.','Classic combat with full-strength guards.','Faster, tougher enemies. Earn 45% more score.'][selectedDifficulty]+'</p><div class="rules"></div>')+
   '<p>Best score · '+money(data.records[recordKey]||0)+(save?'<br>Saved · '+(daily?save.date+' · ':'')+current(save)+' · '+fmt(save.elapsed):'')+'</p>',
   [...(save?[['Continue',()=>resumeRun(pickedMode)]]:[]),[pickedMode==='campaign'?'Chapters':'New run',()=>pickedMode==='campaign'?board():askNew(pickedMode)],['Back',home]])
 choices($('.tabs'),Object.entries(modes).map(([k,v])=>[v,()=>{if(pickedMode!==k)resetOptions(k);pickedMode=k;selectMode()},pickedMode===k?'selected':'']))
 if(daily)return
 choices($('.level'),difficulties.map((d,i)=>[d,()=>{selectedDifficulty=i;selectMode()},selectedDifficulty===i?'selected':'']))
 choices($('.rules'),modifiers.map(([key,name,desc])=>[
    '<b>'+(selectedMods.includes(key)?'✓ ':'')+name+'</b><span>'+desc+'</span>',
    ()=>{if(selectedMods.includes(key))selectedMods=selectedMods.filter(k=>k!==key);else selectedMods.push(key);selectMode()},
    selectedMods.includes(key)?'selected':'']))
}
function workshop(){
 if(mode!=='workshop'){preview=data.bot;previewColor=data.color}
 show('workshop')
 const tabs=['Chassis','Paint','Tools','Archive']
 let text='',panels=[],buttons=[['Back',home]]
 if(workTab==='Chassis'){
   const b=chassis[preview],owned=data.owned.includes(preview),price=[0,32,66,110,155,200,245,290,335,380,430,480][preview]
   text='<div class="botdata"><b>'+b.name+'</b><em>'+b.hp+' HP</em></div><p>'+b.desc+'</p>'+kick(b.abilities.join(' · '))+'<p class="dim">'+medals(preview)+'/18 League medals · '+['Unranked','Bronze','Silver','Gold'][tier(preview)]+'</p>'
   panels=chassis.map((bot,i)=>[bot.name+['',' · B',' · S',' ★'][tier(i)],()=>{preview=i;workshop()},i===preview?'selected':''])
   buttons.unshift([data.bot===preview?'Equipped':owned?'Equip':'Unlock · '+price,()=>{
     if(!owned){data.bolts-=price;data.owned.push(preview)}
     data.bot=preview;play('buy');write(data);workshop()
   },'primary',data.bot===preview||!owned&&data.bolts<price])
 }else if(workTab==='Paint'){
   const owned=data.colors.includes(previewColor)
   text='<p>Finish · '+palette[previewColor][0]+'</p>'
   panels=palette.slice(0,6).map(([name,color],i)=>['<div style="background:#'+color.toString(16).padStart(6,'0')+'"></div>'+name,()=>{previewColor=i;workshop()},'swatch '+(previewColor===i?'selected':'')])
   panels.push(...data.colors.filter(i=>i>=6).map(i=>[palette[i][0],()=>{previewColor=i;workshop()},i===previewColor?'selected':'']))
   buttons.unshift([data.color===previewColor?'Applied':owned?'Apply':'Unlock · 12',()=>{
     if(!owned){data.bolts-=12;data.colors.push(previewColor)}
     data.color=previewColor;write(data);workshop()
   },'primary',data.color===previewColor||!owned&&data.bolts<12])
 }else if(workTab==='Tools'){
   text='<p>Permanent upgrades for new story and endless runs.</p>'
   panels=[['armor','Hull press','+5 maximum integrity'],['magnet','Salvage crane','+0.65 m pickup range'],['power','Arc welder','+5% attack damage']].map(([id,title,desc])=>{
     const level=data.perks[id],cost=8+level*8
     return ['<div><b>'+title+' · '+level+'/5</b><span>'+desc+'</span></div><em>'+(level===5?'Max':'⬡ '+cost)+'</em>',()=>{
       data.bolts-=cost;data.perks[id]++;write(data);play('buy');workshop()
     },'tool',level===5||data.bolts<cost]
   })
 }else{
   text=kick(data.saved+' freed · '+data.won+' wins · '+data.discovered.length+'/'+upgrades.length+' parts')+
    '<p>Replay the transmissions you’ve unlocked.</p>'
   panels=chapters.flatMap((s,i)=>Math.floor(i/6)===archive?[[data.films.includes(i)?s:'Locked · '+(i+1),()=>screening(i,true),'',!data.films.includes(i)]]:[])
   const recent=data.heard.findLastIndex(n=>n>0)
   if(recent>=0)buttons.unshift(['Radio log',()=>transmissionLog(recent,data.heard[recent],workshop,0,true)])
   buttons.unshift(['◀',()=>{archive=(archive+8)%9;workshop()}],[(archive+1)+' / 9 ▶',()=>{archive=(archive+1)%9;workshop()}])
 }
 menu('Workshop',cash(data.bolts)+'<div class="tabs"></div><div class="shelf"></div>'+text+'<p class="dim">Earn bolts by freeing crew and clearing sectors. Upgrades apply to new runs.</p>',buttons)
 choices($('.tabs'),tabs.map(s=>[s,()=>{workTab=s;preview=data.bot;previewColor=data.color;workshop()},s===workTab?'selected':'']))
 choices($('.shelf'),panels)
}
function exitDialog(){
 if(mode==='film')holdFilm()
 else if(mode==='settings')help()
 else if(mode==='help')back()
 else if(mode==='log')leaveLog()
 else if(mode==='loadout'){show('play');pause()}
 else if(mode==='dome')planetarium()
 else if(['charts','board','crew','yard','league','choice','modes','confirm','workshop','victory','defeat','bay','map'].includes(mode))home()
 else pause()
}
function swap(i){if(mode==='play')game.switch(i)}
function cycleForm(step){
 const next=((game.bufferedForm??game.p.form)+step)%3
 swap(next===game.locked?(next+step)%3:next)
}
$('#shop').onclick=()=>{workTab='Chassis';workshop()}
$('#challenge').onclick=()=>{pickedMode='campaign';selectMode()}
$('#start').onclick=start;$('#help').onclick=help;$('#pause').onclick=pause
function soundState(){
 $('#sound').classList.toggle('muted',isMuted())
 $('#sound').setAttribute('aria-pressed',String(!isMuted()))
}
soundState()
$('#sound').onclick=()=>{unlock();toggle();soundState();play('pickup')}
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('#full').hidden=true}
}
addEventListener('keydown',e=>{
 if(conflict.open)return
 unlock()
 if(mode==='film'&&!e.target.closest?.('button')){
   if(e.repeat)return
   if(e.code==='Enter'||e.code==='Escape')skip()
   else if(e.code==='Space'||e.code==='KeyP'){e.preventDefault();holdFilm()}
   return
 }
 if(rebinding>=0){
   e.preventDefault()
   if(e.code==='Escape')settings()
   else if(/^(Key[A-Z]|Digit[0-9]|Space)$/.test(e.code)){
     const other=bindings.indexOf(e.code)
     if(other>=0)bindings[other]=bindings[rebinding]
     bindings[rebinding]=e.code;saveKeys()
   }
   return
 }
 if(e.code==='Tab'&&!$('#modal').hidden){
   const buttons=[...$('article').querySelectorAll('summary,button:enabled')]
   const i=buttons.indexOf(document.activeElement)
   buttons[i===-1?(e.shiftKey?buttons.length-1:0):(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()
   e.preventDefault();return
 }
 if(e.target.matches?.('summary')&&['Enter','Space'].includes(e.code))return
 if(e.code==='Space'&&e.target.closest?.('button')&&(mode!=='play'||e.target.matches(':focus-visible')))return
 if(e.code==='Space'||(mode==='play'&&e.code.startsWith('Arrow')))e.preventDefault()
 if(e.repeat)return
 const code=action(e.code)
 keys.add(code)
 if(e.code==='Escape'||code==='KeyP'){
 exitDialog()
 }
 if(e.code==='Enter'&&(e.target===document.body||e.target.id==='dialog-title')){
 if(mode==='home')start()
 else if(mode==='yard')$('#stops button').click()
 else if(mode==='dome')return
 else if(mode==='map')$('.routes button').click()
 else if(mode==='workshop')return
 else if(mode==='bay'&&run.room===4&&!run.taken&&$('.picks button'))$('.picks button').focus()
 else if(!$('#modal').hidden)$('article nav button:enabled')?.click()
 }
 if(code==='Space'&&mode==='play'){assist=false;queued=true}
 if(/^Digit[123]$/.test(code))swap(Number(code.at(-1))-1)
})
addEventListener('keyup',e=>keys.delete(action(e.code)))
addEventListener('wheel',e=>{if(mode==='play')cycleForm(e.deltaY>0?1:2)})
function steer(e){
 const rect=stick.getBoundingClientRect()
 const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
 const r=rect.width*.31,scale=Math.max(r,Math.hypot(x,y))
 stickX=x/scale;stickY=y/scale
 stick.firstChild.style.transform='translate('+stickX*r+'px,'+stickY*r+'px)'
}
addEventListener('pointermove',e=>{
 if(e.pointerId===moveId)steer(e)
 else if(e.pointerType!=='touch'||(fireId===e.pointerId&&e.target!==ability))mouse=[e.clientX,e.clientY]
})
addEventListener('pointerdown',e=>{
 unlock()
 if((mode==='yard'||mode==='dome')&&e.target===$('canvas'))walk(e.clientX,e.clientY)
 if(e.button!==0||mode!=='play')return
 if(stick.contains(e.target)&&moveId===null){
   moveId=e.pointerId;stick.setPointerCapture(moveId);steer(e)
 }else if((e.target===$('canvas')||e.target===ability)&&fireId===null){
   fireId=e.pointerId;e.target.setPointerCapture(fireId)
   assist=e.target===ability&&e.pointerType==='touch'
   mouse=e.target===ability?null:[e.clientX,e.clientY];held=queued=true
 }
},true)
function release(e){
 if(e.pointerId===moveId){moveId=null;stickX=stickY=0;stick.firstChild.style.transform=''}
 if(e.pointerId===fireId){fireId=null;held=false;if(e.pointerType==='touch')mouse=null}
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])addEventListener(type,release)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()})
let padPrevious=[],padIndex=-1
function readPad(){
 if(conflict.open)return
 let pad
 try{
   const pads=Array.from(navigator.getGamepads?.()||[])
   const next=pads[padIndex]?.connected!==false&&pads[padIndex]?padIndex:pads.findIndex(p=>p&&p.connected!==false)
   if(next!==padIndex){
     if(padIndex>=0&&mode==='play')pause()
     padIndex=next;padPrevious=[];padFire=false;padAim=null;padX=padY=0
   }
   pad=pads[next]
 }catch{return}
 if(!pad){
   if(padPrevious.length&&mode==='play')pause()
   padPrevious=[];return
 }
 const buttons=pad.buttons.map(b=>b.pressed)
 const pressed=i=>buttons[i]&&!padPrevious[i]
 const axis=i=>Math.abs(pad.axes[i])>.2?pad.axes[i]:0
 if(buttons.some(Boolean))unlock()
 if(mode==='film'){if(pressed(0))skip();else if(pressed(9)||pressed(1))holdFilm()}else if(pressed(9)||pressed(1)){
   exitDialog()
 }else if(mode==='yard'||mode==='dome'){
   if(pressed(3)&&mode==='yard')$('#observatory').click()
   padX=axis(0);padY=axis(1)
   if(mode==='yard')for(let i=0;i<4;i++)if(pressed([12,14,15,13][i]))travel(i)
 }else if(mode==='play'){
   padX=axis(0);padY=axis(1)
   const x=axis(2),y=axis(3)
   padAim=x||y?Math.atan2(x+y,y-x):null
   if(padX||padY||padAim!==null)mouse=null
   if(pressed(4)||pressed(5))cycleForm(pressed(5)?1:2)
   padFire=buttons[0]||buttons[7]
   if(pressed(0)||pressed(7)){queued=true;assist=false}
   if(pressed(3))$('#sound').click()
 }else{
   const choices=[...document.querySelectorAll(mode==='home'?'#home button,#tools button:not([hidden])':'article summary,article button:enabled')]
   let i=choices.indexOf(document.activeElement)
   const step=pressed(12)||pressed(14)?-1:pressed(13)||pressed(15)?1:0
   if(step)choices[(i+step+choices.length)%choices.length]?.focus()
   else if(pressed(0)){if(mode!=='home'&&i<0)choices[0]?.focus();else (choices[i]||choices[0])?.click()}
 }
 padPrevious=buttons
}
addEventListener('blur',()=>{if(mode==='play')pause();else if(film&&!film.paused)holdFilm()})
function label(selector,text){
 let el=$(selector)
 if(el.textContent!==text)el.textContent=text
}
const indicators=[]
function edgeWarnings(){
 let count=0
 for(const e of game.enemies){
   const dx=matrix[0]*e.x+matrix[8]*e.z+matrix[12]
   const dy=-(matrix[1]*e.x+matrix[9]*e.z+matrix[13])
   if(Math.max(Math.abs(dx),Math.abs(dy))<.99)continue
   const scale=Math.max(Math.abs(dx)/.89,Math.abs(dy)/.84)
   if(!indicators[count]){
     const arrow=document.createElement('div')
     arrow.className='warning'
     arrow.setAttribute('aria-hidden','true')
     $('#hud').append(arrow)
     indicators.push(arrow)
   }
   const arrow=indicators[count++]
   arrow.hidden=false
   arrow.style.left=(50+50*dx/scale)+'%'
   arrow.style.top=(50+50*dy/scale)+'%'
   arrow.style.transform='translate(-50%,-50%) rotate('+Math.atan2(dy*innerHeight,dx*innerWidth)+'rad)'
 }
 for(let i=count;i<indicators.length;i++)indicators[i].hidden=true
}
const armorTags=[]
function armorHud(g){
 let count=0,nearest=Infinity,match=-1
 for(const e of g.enemies){
   const f=e.armor,broken=f==null&&e.openUntil>g.time
   if(e.hp<=0||f==null&&!broken)continue
   const dx=matrix[0]*e.x+matrix[8]*e.z+matrix[12]
   const dy=-(matrix[1]*e.x+matrix[9]*e.z+matrix[13])
   const x=(dx+1)*innerWidth/2
   const y=(dy+1)*innerHeight/2
   const d=(g.p.x-e.x)**2+(g.p.z-e.z)**2
   if(!broken&&d<nearest){nearest=d;match=f}
   if(!armorTags[count]){
     const tag=document.createElement('div')
     tag.className='armorTag'
     $('#hud').append(tag)
     armorTags.push(tag)
   }
   const tag=armorTags[count++]
   tag.hidden=false
   const color=broken?'#78ffd2':'#'+e.armorColor.toString(16).padStart(6,'0')
   tag.style.color=color
   const edge=Math.min(83,innerWidth*.21)
   tag.style.left=clamp(x,edge,innerWidth-edge)+'px'
   tag.style.top=clamp(y-(e.r+.85)*innerWidth*matrix[0]*.92,innerHeight*.2,innerHeight*.77)+'px'
   const ability=chassis[g.p.bot].abilities[f]
   const prompt=broken?'Swap · 2× DMG · '+Math.ceil(e.openUntil-g.time)+'s':
     forms[f]+' · '+(f===0&&e.sweep&&['telegraph','attack'].includes(e.state)?'Duck beam':f===2&&!e.boss&&e.state==='telegraph'?'Brace or slam':ability)
   const text=e.blockedUntil>g.time&&!broken?'Blocked! '+prompt:prompt
   if(tag.textContent!==text)tag.textContent=text
   tag.classList.toggle('blocked',e.blockedUntil>g.time&&!broken)
 }
 for(let i=count;i<armorTags.length;i++)armorTags[i].hidden=true
 return match
}
function hud(){
 let p=game.p
 label('#ability',p.cd[p.form]>.01?p.cd[p.form].toFixed(1)+'s':chassis[p.bot].abilities[p.form])
 label('#integrity',Math.ceil(p.hp)+' / '+p.maxHp+' HP'+(p.ward?' ◈'+p.ward:''))
 $('section').classList.toggle('crack',p.hp<.5*p.maxHp)
 $('meter').value=100*p.hp/p.maxHp;$('meter').style.setProperty('--hp',p.hp<.3*p.maxHp?'#ff5238':p.hp<.6*p.maxHp?'#ffba23':'#51e5a4')
 let stats='<em>◆ '+p.scrap+'</em> '+(game.kills+run.kills)+' KOs'
 if($('#stats').innerHTML!==stats)$('#stats').innerHTML=stats
 label('#combo em','×'+Math.max(1,game.combo))
 $('#decay').style.transform='scaleX('+Math.min(1,game.decay/(3+1.5*(game.u.timer||0)))+')'
 missionHud()
 edgeWarnings()
 const match=armorHud(game)
 slots.forEach((b,i)=>{
 b.disabled=i===game.locked
 b.classList.toggle('counter',match===i)
 b.classList.toggle('active',i===p.form)
 const active=String(i===p.form)
 if(b.getAttribute('aria-pressed')!==active)b.setAttribute('aria-pressed',active)
 b.lastChild.style.height=100*p.cd[i]/game.cooldown(i)+'%'
 })
}
function tick(){
 let p=game.p,dx=0,dz=0
 if(mouse){
 let [x,z]=ground(matrix,2*mouse[0]/innerWidth-1,1-2*mouse[1]/innerHeight)
 dx=x-p.x;dz=z-p.z
 }
 let down=(a,b)=>Number(keys.has(a)||keys.has(b))
 let h=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),v=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
 h+=stickX+padX;v+=stickY+padY
 let len=Math.SQRT2*Math.max(1,Math.hypot(h,v)),x=(h+v)/len,z=(v-h)/len
 let a=mouse?Math.atan2(dx,dz):x||z?Math.atan2(x,z):p.a
 if(padAim!==null)a=padAim
 if(assist&&(p.form===1||p.form===0)&&padAim===null&&!mouse&&(held||queued)&&game.enemies.length){
   const distance=e=>(p.x-e.x)**2+(p.z-e.z)**2
   const counters=game.enemies.filter(e=>e.armor===p.form&&distance(e)<32)
   const target=(counters.length?counters:game.enemies).reduce((best,e)=>distance(e)<distance(best)?e:best)
   if(p.form===1||counters.length)a=Math.atan2(target.x-p.x,target.z-p.z)
 }
 if(game.awaitingInput){
   if(!h&&!v&&!queued&&!held&&!padFire&&!keys.has('Space'))return
   game.awaitingInput=false
 }
 const frozen=game.freeze>0
 run.elapsed+=dt
 relic(game,dt)
 simulate(game,dt,{a,x,z,fire:queued||held||padFire||keys.has('Space')})
 if(!frozen){queued=false;if(!held)assist=false}
 // Keep the boss and its breakable modules below the overhead panel.
 const focus=game.boss
 const follow=(player,enemy,aim)=>focus
   ?player+clamp((enemy-player)*.38,-3,3)-.52+clamp(aim*.035,-.35,.35)
   :player*.73+clamp(aim*.09,-.8,.8)
 cx=mix(cx,follow(p.x,focus?.x,dx),.1)
 cz=mix(cz,follow(p.z,focus?.z,dz),.1)
 if(game.status!=='play'){
 run.blueprint=!!game.found
 settleRoom(data,run,game)
 if(run.stage==='bay')play('clear')
 openStage()
 }
}
function missionHud(){
 const g=game,m=g.mission,b=g.boss
 const r=run
 const hint=$('#radio')
 const s=$('#sector')
 s.classList.toggle('boss',!!b)
 $('#health').hidden=!b
 label('#sector span',b?'Interlock 0'+(r.zone+1):heading().name+'  /  '+(r.room+1)+' of 4')
 label('#sector b',b?b.name:r.route.name)
 if(b){
   $('#health div').style.width=100*Math.max(0,b.hp/b.maxHp)+'%'
   label('#sector small',b.parts.map(part=>part.name+' '+(part.hp<=0?'×':Math.ceil(100*part.hp/part.maxHp)+'%')).join('   ·   '))
 }else label('#sector small',(g.enemies.length+g.queue.length)+' guards  ·  '+r.locks+' locks  ·  '+fmt(r.elapsed))
 let task=objective(g)
 if(g.enemies.some(e=>e.sweep&&['telegraph','attack'].includes(e.state)))task='High beam · Roll under in Ball'
 if(m?.hazards.some(h=>h.t<0))task=heading().risk+' · Move!'
 label('#objective',task)
 let message=(r.chapter?saga[r.chapter].radio:radio)[r.step%25]
 const t=g.time
 if(r.mode!=='campaign'||r.step>24)message=['Dispatch',m?jobs[m.kind][1]:'Break the side modules and hit the exposed core.']
 if(t>5.5&&m)message=['Mission',jobs[m.kind][1]]
 if(t>10.5&&m)message=null
 if(!m&&t>4)message=null
 if(!r.chapter&&r.mode==="campaign"&&r.step===0&&t<=6)message=['Seven',touch?'Hold Dash to ram. Tap Ball, Wedge or Slab to switch.':padPrevious.length?'Move with the left stick. Aim with the right. Press A to dash.':'Move with '+bindings.slice(0,4).map(keyName).join('')+'. Aim with the mouse and click to ram guards.']
 if(!r.chapter&&r.mode==="campaign"&&r.step===0&&t>6&&t<12&&r.mode==='campaign')message=['Pip','The crew is trapped! Touch the cyan cages to let them out.']
 if(!r.chapter&&r.mode==="campaign"&&r.step===0&&t>13&&t<19)message=['Pip','Use Slab to scatter a crowd. Ball can outrun a blast.']
 if(!r.chapter&&r.mode==="campaign"&&r.step===0&&t>30&&t<36)message=['Pip','Face incoming bolts in Wedge. Roll under high beams in Ball.']
 if(r.step===0&&t>11&&t<17&&(r.chapter||r.mode==='league'))message=['Dispatch',r.chapter?twists[r.chapter]:trials[challenge(r)][1]]
 if(g.relic&&t>10&&t<15)message=['Pip',g.found?'Blueprint recovered!':'A gold blueprint just lit up near the edge of the floor.']
 if(g.awaitingInput)message=['Pip',touch?'Drag to the cyan cages. Hold Dash to ram. Tap a shape to switch.':padPrevious.length?'Drive to cyan cages with the left stick. Press A to ram.':'Move with '+bindings.slice(0,4).map(keyName).join('')+' to free the cyan cages. Aim and click to ram.']
 if(m?.pulse>0)message=['Recovered','+10 scrap · +4 integrity']
 if(g.clear)message=null
 if(message&&g.lastCall!==message[1]&&cast[message[0]+'|'+message[1]]){
   g.lastCall=message[1]
   chatter(...message)
 }
 hint.hidden=!message
 if(message){label('#radio b',message[0]);label('#radio span',message[1])}
 const target=goal(g)
 const pointer=$('#target')
 pointer.hidden=!target||m.kind==='hunt'&&target.hp<=0
 if(target&&!pointer.hidden){
   const x=matrix[0]*target.x+matrix[8]*target.z+matrix[12]
   const y=-(matrix[1]*target.x+matrix[9]*target.z+matrix[13])
   const k=Math.max(1,Math.abs(x)/.84,Math.abs(y)/.7)
   pointer.style.left=(50+x/k*50)+'%'
   pointer.style.top=(50+y/k*50)+'%'
   pointer.hidden=k===1
   pointer.style.transform='translate(-50%,-50%) rotate('+Math.atan2(y*innerHeight,x*innerWidth)+'rad)'
 }
}
let pausedSize=0
function glPaused(){
 const size=innerWidth*65536+innerHeight
 if(pausedSize===size)return true
 pausedSize=size
 return false
}
function frame(now){
 readPad()
 const delta=clamp((now-previous)/1000,0,mode==='film' ? .75 : .1)
 previous=now
 const reduced=motion.matches||calm
 if(mode==='yard'||mode==='dome'){
   score('menu',0,clock);clock+=delta
   const down=(a,b)=>Number(keys.has(a)||keys.has(b))
   if(mode==='dome'){
     const c=stars(reduced?0:clock,delta,data,down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+padX,down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+padY)
     label('#yard small',memories[c.id][0]+' · '+c.index+'/'+c.path.length+' · '+c.time.toFixed(1)+'s')
     render(reduced?0:clock)
     if(c.index>=c.path.length){
       if(!data.maps[c.id])data.bolts+=45
       data.maps[c.id]=Math.min(data.maps[c.id]||Infinity,c.time)
       play('clear');write(data);planetarium(c.id)
     }
     requestAnimationFrame(frame);return
   }
   const i=yard(reduced?0:clock,delta,data,down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+padX,down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+padY,$('#stops').children)
   render(reduced?0:clock)
   if(i>=0)stops[i]()
   requestAnimationFrame(frame);return
 }
 if(mode==='film'){
   score(film.paused?'pause':'cinema',film.id,film.time)
   movie(delta,reduced)
   if(!film)$('canvas').style.opacity='1'
   requestAnimationFrame(frame)
   return
 }
 const live=mode==='play'
 const musicMode=live?(game.boss?'boss':'play'):['home','defeat','victory','pause'].includes(mode)?mode:'menu'
 score(musicMode,run?.site??0,live?game.time:clock,game?.boss?.guardian??run?.guardian??run?.site??0)
 if(!game||live)clock+=delta
 if(((game&&!live)||(!game&&reduced))&&glPaused()){
   requestAnimationFrame(frame);return
 }
 if(live)pausedSize=0
 if(!game){
   const work=mode==='workshop'
   titleScene(reduced?0:clock,innerWidth>innerHeight,work?preview:data.bot,palette[work?previewColor:data.color][1],tier(work?preview:data.bot))
 }else{
   const width=Math.max(21,innerWidth/innerHeight*17.5)
   camera(cx,cz,width)
   if(live){
     budgetFrame(delta)
     accumulator+=delta
     while(accumulator>=dt&&mode==='play'){accumulator-=dt;tick()}
     if(mode!=='play'){requestAnimationFrame(frame);return}
     hud()
   }
   const shake=reduced?0:game.shake
   camera(cx+shake*Math.sin(clock*80),cz+shake*Math.cos(clock*80),width)
   arena(clock,false,run.site);drawRelic(game,clock);drawMission(game);combat(game,game.time)
   if(game.boss)drawBoss(game,game.time)
 }
 render(reduced?0:clock);requestAnimationFrame(frame)
}
soundtrack(async key=>{
 const response=await fetch('./ost-'+key+'.mp3')
 if(!response.ok)throw Error('Missing score '+key)
 return response.arrayBuffer()
},loopLengths)
library(cast,n=>import('./voice'+n+'.js'),effects)
warmVoice(...reelLines(0)[0].slice(1))
home()
// A standalone viewing link never enters or advances a campaign slot.
if(location.hash==='#last-shift'&&mode==='home'){
 screening(0,'preview')
 film.paused=true
 $('#film').classList.add('screening')
 label('#holdFilm','▶  Watch Last Shift')
 $('#holdFilm').focus()
}
frame(0)
