from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':600,'height':355},device_scale_factor=.7)
 errors=[]
 page.on('pageerror',lambda e:errors.append(e.stack))
 page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
 def add(r):
  res=r.fetch()
  r.fulfill(response=res,body=res.text()+"\nwindow.statusMix=()=>[activeVox.size,nowReading?.who,nowReading?.offset,samples.size,bed,ctx?.state,currentMusic?.key,currentMusic?.offset];")
 page.route('**/audio.js',add)
 ev=page.evaluate
 page.goto('http://localhost:3000/#last-shift')
 page.wait_for_selector('#film.screening')
 page.click('#holdFilm')
 page.wait_for_function("statusMix()[0]===1")
 print(ev("statusMix()"),errors)
 page.wait_for_function("statusMix()[6]==='film0'")
 page.wait_for_timeout(320)
 ev("document.querySelector('#holdFilm').click()")
 print(ev('statusMix()'),errors)
 assert ev('statusMix()[0]===0&&statusMix()[2]>0')
 ev("document.querySelector('#holdFilm').click()")
 page.wait_for_function("statusMix()[0]===1")
 page.wait_for_function("statusMix()[1]==='Seven'&&statusMix()[0]===1")
 page.wait_for_function("statusMix()[6]==='film0'&&statusMix()[7]>0")
 print(ev('statusMix()'),errors)
 ev("document.querySelector('#skip').click()")
 page.wait_for_function("document.body.dataset.screen==='home'")
 assert ev('statusMix()[0]===0')
 assert not errors,errors
 assert ev("""async()=>{
   const api=await import('./audio.js')
   api.setVoice(.25)
   const saved=api.getVoice()===.25&&localStorage.getItem('bois.voice')==='0.25'
   api.setVoice(1)
   api.setEffects(.5)
   const fxSaved=api.getEffects()===.5&&localStorage.getItem('bois.effects')==='0.5'
   api.setEffects(1)
   return saved&&fxSaved
 }""")
 print('live intro passed')
 b.close()
