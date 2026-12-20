"""Targeted input regression tests. The exposed state is confined to this page."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':910,'height':570},has_touch=True,device_scale_factor=.48)
 errors=[]
 page.on('pageerror',lambda ex: errors.append(ex.stack))
 def expose(req):
  res=req.fetch()
  req.fulfill(response=res,body=res.text()+"""
  window.qa={get game(){return game},get run(){return run},get film(){return film},get mode(){return mode}, begin,skip,data,home,screening,readPad,board,openStage,selectMode,hub,launch,league,help,bay,readPad,tick}
  """)
 page.route('**/main.js',expose)
 page.goto('http://localhost:3000/')
 page.wait_for_function('!!window.qa')
 ev=page.evaluate
 press=page.keyboard.press
 def check(mode):
  got=ev('qa.mode')
  assert got==mode,(mode,got,errors)
  assert not errors,errors
 def click(css):page.locator(css).first.evaluate('e=>e.click()')
 click('#story');check('board')
 click('article nav button');check('film')
 click('#skip');check('play')
 press('Enter');check('play')
 press('KeyP');check('pause')
 press('Enter');check('play')
 press('Enter');check('play')
 print('Hidden dialog keyboard isolation passed')
 assert ev('qa.game.time===0&&qa.game.p.hp===qa.game.p.maxHp')
 press('Space')
 page.wait_for_function('qa.game.time>0')
 press('Escape');click('article nav button:nth-child(4)');check('log')
 assert ev("document.querySelectorAll('.messages p').length===1")
 click('.messages p button')
 page.wait_for_function("async()=> (await import('./audio.js')).voiceEnergy()!==null")
 press('Escape');check('pause')
 ev('qa.hub()');click('#yardExit');check('home')
 ev("""()=>{
  window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad]})
  qa.readPad()
  pad.buttons[0].pressed=true
  qa.readPad()
  pad.buttons[0].pressed=false
  qa.readPad()
 }""")
 check('play')
 print('First input, radio log, yard exit and slot 1 controller passed')
 ev("document.body.classList.add('touch'); qa.begin('campaign');qa.skip()")
 for width,height in [(568,320),(640,360),(844,390),(390,844),(360,640)]:
  page.set_viewport_size(dict(width=width,height=height))
  page.wait_for_timeout(220)
  overlapping=ev("""()=>{
   const keys=['#objective','footer','#radio','#stick','#ability','#sector','section','#hud aside','#tools']
   const bounds=keys.map(s=>document.querySelector(s).getBoundingClientRect())
   const result=[]
   bounds.forEach((a,i)=>bounds.forEach((b,j)=>{
    if(j<i&&a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y)result.push([keys[i],keys[j]])
   }))
   return result
  }""")
  page.screenshot(path='/tmp/touch-'+str(width)+'.jpg',scale='css')
  print(width,overlapping)
  assert not overlapping
 ev("qa.home();qa.league()")
 click('article nav button:nth-last-child(2)');check('crew')
 ev('qa.home()');click('#help');check('help')
 assert ev("document.activeElement.tagName==='SUMMARY'")
 press('Enter');assert ev("document.querySelector('details').open")
 press('Escape');check('home')
 click('#challenge');click('.tabs button:nth-child(3)');click('.level button:last-child');click('.rules button');click('article nav button:last-child')
 ev('qa.begin("campaign");qa.skip()')
 assert ev('qa.run.difficulty===1&&!qa.run.mods.length')
 ev("""()=>{
 const g=qa.game
 g.spawn('S',-5,0)
 pad.axes[2]=1;pad.buttons[0].pressed=true
 qa.readPad();qa.tick()
 pad.axes[2]=0;pad.buttons[0].pressed=false;qa.readPad()
 }""")
 assert ev("Math.abs(qa.game.p.a-3*Math.PI/4)<.01")
 ev("""()=>{
   Object.assign(qa.run,{room:4,stage:'bay',rerolls:0,scrap:0,taken:false})
   qa.bay()
 }""")
 assert ev("!!document.activeElement.closest('.picks')")
 press('Enter');check('bay')
 assert ev("qa.run.taken===true")
 print('Crew navigation, help focus, mode separation, touch device gamepad aim and free part selection passed')
 ev("""()=>{localStorage.setItem('boxy.lastshift.v1',JSON.stringify({...qa.data,bolts:999}));qa.begin('endless')}""")
 assert ev("document.querySelector('#conflict').open&&JSON.parse(localStorage.getItem('boxy.lastshift.v1')).bolts===999")
 print('Stale write refused')
 assert not errors,errors
 browser.close()
