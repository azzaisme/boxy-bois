from playwright.sync_api import sync_playwright
from pathlib import Path
import json,subprocess
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 page=browser.new_page()
 source=Path('audio.js').read_text()
 # Offline contexts only advance during render; suspend every tenth of a second
 # to feed scheduler events and allow source ended callbacks to reap voices.
 source=source.replace("new AudioContext({latencyHint:'interactive'})","window.offline").replace("ctx.state==='suspended'||ctx.state==='interrupted'","false").replace("ctx.state!=='running'","false").replace("export ","")
 source+="\nreturn {unlock,score,play,setMusic,toggle,chatter,library,samples,warmVoice,decode,soundtrack,musicKey,prepareMusic};"
 page.evaluate('s=>window.build=new Function(s)',source)
 def asset(name):return json.loads(Path(name+'.js').read_text().removeprefix('export default '))
 cues=json.loads(subprocess.check_output(['node','qa/lines.mjs']))
 page.evaluate("""async ([cast,fx,cues,packs])=>{
   window.offline=new OfflineAudioContext(2,44100,44100)
   const api=build()
   api.unlock()
   window.fx=new Map()
   for(const [id,data] of Object.entries(fx)){
      const b=await api.decode(data)
      if(!b.duration||!b.getChannelData(0).some(x=>Math.abs(x)>.02))throw Error(id)
      window.fx.set(id,b)
   }
   window.cast=cast;window.voices={};window.cues=cues
   for(const row of cues){
     const [p,id]=cast[row.name+'|'+row.line]
     const data=packs[p][id]
     const b=await api.decode(data)
     if(!b.duration||!b.getChannelData(0).some(x=>Math.abs(x)>.02))throw Error(row.line)
     if(row.film>=0&&b.duration>row.time+.04)throw Error('overlong '+row.line+' '+b.duration)
     if(row.film>=0)window.voices[id]=data
   }
 }""",[asset('cast'),asset('foley'),cues,[asset('voice'+str(i)) for i in range(50)]])
 print(len(cues),'decoded lines',flush=True)
 cases=[('home',0,4),('menu',1,4),('cinema',0,32),('cinema',1,14),('cinema',2,14),('cinema',3,14),('cinema',4,14),('cinema',5,28),('play',0,10),('play',1,10),('play',2,10),('play',3,10),('play',4,10),('boss',4,10),('pause',1,3),('victory',1,6),('defeat',1,5),('mix',2,10),('mute',1,4)]
 cases += [("play",i,5) for i in range(5,20)]+[("cinema",i,14 if i<47 else 28) for i in range(6,51)]
 cases += [('boss',i,5) for i in range(26) if i!=4]
 page.route('http://localhost/ost-*',lambda r:r.fulfill(path=Path(r.request.url.split('/')[-1]),headers={'Access-Control-Allow-Origin':'*'},content_type='audio/mpeg'))
 page.evaluate('x=>window.loops=x',asset('loops'))
 for mode,zone,duration in cases:
  stats=page.evaluate('''async ([mode,z,len])=>{
    const rate=44100
    window.offline=new OfflineAudioContext(2,len*rate,rate)
    const api=build()
    api.unlock()
    for(const [id,b] of fx)api.samples.set(id,b)
    api.library(cast,async()=>({default:voices}))
    const key=api.musicKey(mode==='mix'?'boss':mode,z)
    if(mode!=='mute'&&key){
      api.soundtrack(async k=>(await fetch('http://localhost/ost-'+k+'.mp3')).arrayBuffer(),loops)
      const entry=api.prepareMusic(key)
      await entry.ready
      if(!entry.buffer||!entry.buffer.getChannelData(0).some(x=>Math.abs(x)>.04))throw Error('Empty score '+key)
      if(mode==='cinema'&&Math.abs(len-entry.buffer.duration)>.11)throw Error('Timing '+key)
      if(loops[key]&&Math.abs(loops[key]+1105/32000-entry.buffer.duration)>.05)throw Error('Loop '+key)
    }
    const lines=cues.filter(row=>row.film===z)
    await Promise.all(lines.map(row=>api.warmVoice(row.name,row.line)))
    if(mode==='mute')api.toggle()
    const effects=['shift','hit','kill','damage','rescue','warning','boss','fire','boost','slam','break','clear']
    let j=0
    function pump(){
      let t=offline.currentTime
      api.score(mode==='mix'?'boss':mode,z,t)
      if(mode==='cinema'&&lines[j]&&t>=lines[j].at){
        const row=lines[j++];api.chatter(row.name,row.line)
      }
      if(mode==='mix')api.play(effects[j++%effects.length])
    }
    pump()
    let promise=offline.suspend(.12)
    const done=offline.startRendering()
    await promise
    for(let t=.24;t<len-.005;t+=.12){
      pump()
      promise=offline.suspend(t)
      await offline.resume()
      await promise
    }
    await offline.resume()
    const out=await done
    const a=out.getChannelData(0),b=out.getChannelData(1)
    let peak=0,ss=0,bad=0,quiet=0,jump=0
    for(let i=0;i<a.length;i++){
      if(!isFinite(a[i]+b[i]))bad++
      peak=Math.max(peak,Math.abs(a[i]),Math.abs(b[i]))
      jump=Math.max(jump,Math.abs(a[i]-(a[i-1]||0)))
      ss+=a[i]*a[i]+b[i]*b[i]
      if(i>=9*rate&&i<9.9*rate)quiet+=a[i]**2
    }
    return {peak:+peak.toFixed(3),db:+(10*Math.log10(ss/(a.length*2)+1e-16)).toFixed(1),bad,jump:+jump.toFixed(3),gap:+(10*Math.log10(quiet/rate+1e-16)).toFixed(1)}
  }''',[mode,zone,duration])
  print(mode,zone,stats,flush=True)
  assert not stats['bad'] and stats['peak']<1
  if mode in ['pause','mute']:assert stats['peak']==0
  else:assert stats['peak']>0
 browser.close()
