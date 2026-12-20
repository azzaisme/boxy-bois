"""Sample every film with Chromium, including held poses and an isolated viewing."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':960,'height':540})
    failures=[]
    page.on('pageerror',lambda e:failures.append(e.stack))
    page.on('console',lambda e:failures.append(e.text) if e.type=='error' else None)
    def route(r):
        name=r.request.url.split('/')[-1].split('#')[0].split('?')[0] or 'index.html'
        if name=='screen':
            return r.fulfill(body='<style>body{margin:0}</style><canvas></canvas>',content_type='text/html')
        if not (root/name).is_file():return r.fulfill(status=204)
        if name.endswith('.mp3'):return r.fulfill(path=root/name,content_type='audio/mpeg')
        s=(root/name).read_text()
        if name=='main.js':s+='\nwindow.peek=()=>film'
        if name=='renderer.js':
            s=s.replace('let group=batches[type]',"if(!Number.isFinite(x+y+z+w+h+l+a+b))throw Error('Bad pose '+type);let group=batches[type]")
        r.fulfill(body=s,content_type=mimetypes.guess_type(name)[0])
    page.route('**/*',route)
    ev=page.evaluate
    page.goto('http://localhost:3000/#last-shift')
    page.wait_for_function("window.peek !== undefined")
    assert not failures,failures
    assert ev('peek().paused')
    page.screenshot(path='/tmp/last-shift.png')
    save=ev('JSON.stringify(localStorage)')
    page.click('#holdFilm')
    page.wait_for_function('peek().time>.15')
    page.click('#holdFilm')
    assert ev('peek().paused')
    ev('peek().time=19')
    page.wait_for_function("document.querySelector('#caption span').textContent.includes('Two taps')")
    page.screenshot(path='/tmp/chase.png')
    page.click('#skip')
    assert ev("document.body.dataset.screen==='home' && !peek()")
    assert ev('JSON.stringify(localStorage)')==save
    print('Standalone play/pause/skip, unchanged save',flush=True)
    page.goto('http://localhost:3000/screen')
    ev("""async()=>{window.movie=await import('/cinema.js');window.r=await import('/renderer.js')
      window.sample=(id,t,hold)=>{
        const cue=movie.shot(id,t,hold); r.render(hold?0:t)
        const c=document.querySelector('canvas'),g=c.getContext('webgl2')
        if(g.getError()||!cue.heading||g.isContextLost())throw Error('film '+id+' at '+t)
        return c.toDataURL()
      }}""")
    count=0
    for hold in [False,True]:
        page.set_viewport_size({'width':180,'height':345} if hold else {'width':384,'height':216})
        for i in range(51):
            end=ev('i=>movie.duration(i)',i)
            times=[1.3,5.9,8.4,12.3]+([14.83,16.5,19,22.7,26] if end>14 else [])+([30] if end>28 else [])
            for t in times:
                ev('([id,t,h])=>{sample(id,t,h)}',[i,t,hold])
                count+=1
            assert not failures,failures
            if i%10==0:print('held',hold,'through',i,flush=True)
        if hold:assert ev('sample(0,1,true)===sample(0,2,true)')
        else:assert ev('sample(0,1,false)!==sample(0,2,false)')
    print(count,'frames checked')
    b.close()
