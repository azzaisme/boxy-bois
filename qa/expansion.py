"""Browser smoke test. Shortcuts are injected into the test page only."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 errors=[]
 page=b.new_page(device_scale_factor=.65,viewport={'width':900,'height':540})
 page.on('pageerror',lambda e:errors.append(e.stack))
 page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
 def expose(r):
  res=r.fetch()
  r.fulfill(response=res,body=res.text()+'\nwindow.test={get g(){return game},get r(){return run},get mode(){return mode},get f(){return film},board,league,hub,decide,crewBoard,data,openStage,tick,home};')
 page.route('**/main.js',expose)
 def instrument(r):
  res=r.fetch()
  r.fulfill(response=res,body=res.text()+'\nwindow.pathPending=()=>!!target')
 page.route('**/yard.js',instrument)
 ev=page.evaluate
 def check(mode):
  print(mode,errors,flush=True)
  page.wait_for_selector('body[data-screen='+mode+']',state='attached',timeout=8000)
  assert not errors,errors
 def snap(name):
  page.wait_for_timeout(300)
  page.screenshot(path='/tmp/extra-'+name+'.jpg',quality=88)
 def click(selector):page.locator(selector).first.evaluate("e=>e.click()")
 def clear():
  ev("""()=>{let g=test.g;g.queue=[];g.enemies=[];if(g.boss)g.boss.hp=0;if(g.mission)g.mission.index=g.mission.count;g.p.scrap=300;g.clear=1.3;g.loot=[];g.freeze=0;}""")
 page.goto('http://localhost:3000/')
 check('home');snap('start');click('#story');check('board');snap('board')
 ev("test.data.cleared=[0];test.hub()");check('yard');snap('yard')
 click('#stops button');check('board');snap('two')
 click('article nav button');check('film');ev('test.f.time=6');snap('intro')
 click('#skip');check('play');snap('play')
 assert ev('test.r.chapter===1')
 page.reload();check('home');print(ev('test.data.saves.campaign?.stage'));click('#start');check('play')
 assert ev('test.r.chapter===1')
 ev("""async()=>{const {paths}=await import('/waves.js');let r=test.r;Object.assign(r,{chapter:21,step:24,zone:4,site:19,guardian:25,room:4});r.route=paths(r)[0];test.openStage()}""")
 snap('last');clear();check('choice');snap('choice')
 page.reload();check('home');print(ev('test.data.saves.campaign?.stage'));click('#start');check('choice')
 click('.fork button:nth-child(3)');check('film');ev('test.f.time=8');snap('end');click('#skip');check('victory')
 assert ev("test.data.finales.includes(2)&&test.data.films.includes(49)")
 ev('test.home();test.league(215)');check('league');snap('trial');click('article nav button');check('play')
 assert ev("test.r.bot===11&&test.r.trial===215")
 ev('test.home();test.crewBoard(4)');snap('crew')
 page.set_viewport_size(dict(width=390,height=844))
 ev('test.hub()');snap('phone');ev('test.board(1)');snap('boardphone')
 ev('test.hub();test.data.stars=[0]');click('#observatory');check('charts')
 click('article nav button');check('dome');snap('dome')
 for u,v in ['15','13','31','51','63','45','33','17','29']:
  page.mouse.click(195+(int(u)-3)*1.28*390/12,422+(int(v)-4.5)*1.2*.707*390/12)
  page.wait_for_function("test.mode!=='dome'||!window.pathPending()")
 check("charts");assert ev("test.data.maps[0]>0")
 assert not errors,errors
 b.close()
