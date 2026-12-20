"""Browser smoke test. Shortcuts are injected into the test page only."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 errors=[]
 page=b.new_page(device_scale_factor=.65,viewport={'width':1080,'height':630})
 page.on('pageerror',lambda e:errors.append(e.stack))
 page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
 def expose(r):
  res=r.fetch()
  r.fulfill(response=res,body=res.text()+'\nwindow.test={get g(){return game},get r(){return run},get mode(){return mode},get f(){return film},data,openStage,tick,home};')
 page.route('**/main.js',expose)
 ev=page.evaluate
 def check(mode):
  print(mode,errors,flush=True)
  page.wait_for_selector('body[data-screen='+mode+']',state='attached',timeout=25000)
  assert not errors,errors
 def snap(name):
  page.wait_for_timeout(300)
  page.screenshot(path='/tmp/story-'+name+'.jpg',quality=88)
 def click(selector):page.locator(selector).first.click(timeout=25000)
 def clear():
  ev("""()=>{let g=test.g;g.awaitingInput=false;g.queue=[];g.enemies=[];if(g.boss)g.boss.hp=0;if(g.mission)g.mission.index=g.mission.count;g.p.scrap=300;g.clear=1.3;g.loot=[];g.freeze=0;}""")
 page.goto('http://localhost:3000/')
 check('home')
 click('#start');check('film');click('#holdFilm')
 ev('test.f.time=12')
 snap('film');click('#skip');check('play')
 page.keyboard.press('3');page.keyboard.press('Space')
 snap('play');click('#pause');check('pause')
 page.reload();check('home');click('#start');check('play')
 clear();check('bay');snap('bay')
 click('.picks button');click('article nav button');check('map');snap('map')
 click('.routes button');check('play')
 assert ev('test.r.upgrades.length')==1
 ev("""async()=>{const {paths}=await import('/waves.js');let r=test.r;r.stage='play';r.step=24;r.zone=4;r.site=4;r.guardian=4;r.room=4;r.route=paths(r)[0];test.openStage()}""")
 snap('boss');clear();check('film')
 ev('test.f.time=21');snap('ending')
 click('#skip');check('victory')
 assert ev('test.data.won===1&&!test.data.saves.campaign')
 click('article nav button:nth-child(2)');check('workshop');snap('work')
 ev('test.home()');click('#challenge');check('modes')
 click('.tabs button:nth-child(2)');click('article nav button');check('play')
 assert ev("test.r.mode==='daily'")
 page.set_viewport_size(dict(width=390,height=844))
 ev('test.home()');snap('mobile');click('#shop');snap('mobilework')
 click('.tabs button:last-child')
 click('.shelf button:first-child');check('film')
 click('#skip');check('workshop')
 ev('test.home()');click('#challenge');click('.tabs button:nth-child(3)')
 click('article nav button');check('play')
 assert ev("test.r.mode==='endless'")
 ev('test.g.hurt(10000,0)');check('defeat')
 assert ev('!!test.data.saves.daily&&!test.data.saves.endless')
 page.close()
 page=b.new_page(device_scale_factor=.65,viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 page.on('pageerror',lambda e:errors.append(e.stack))
 page.goto('http://localhost:3000/')
 page.locator('#start').tap();page.locator('#skip').tap();check('play')
 snap('phone')
 cdp=page.context.new_cdp_session(page)
 def point(selector,i,offset=0):
  rect=page.locator(selector).bounding_box()
  return dict(x=rect['x']+rect['width']/2+offset,y=rect['y']+rect['height']/2,id=i)
 def touch(kind,points):cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=points))
 a=point('#stick',1,22)
 touch('Start',[a])
 touch('Start',[a,point('#ability',2)])
 page.wait_for_timeout(300)
 assert page.locator('#stick i').evaluate('e=>e.style.transform')!=''
 touch('Cancel',[])
 assert page.locator('#stick i').evaluate('e=>e.style.transform')==''
 page.locator('footer button').first.tap()

 page.wait_for_function("document.querySelector('footer .active').innerText.toLowerCase().includes('ball')")
 page.set_viewport_size(dict(width=844,height=390));snap('land')
 print('Touch controls passed')
 assert not errors,errors
 b.close()
