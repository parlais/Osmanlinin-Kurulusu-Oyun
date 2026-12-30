"""Yereldeki tek dosyayı iki ekran boyutunda ve çevrimdışı dene."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright
import hashlib,sys,time
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def do_GET(self):
        if self.path!='/Cizim-ve-Model.html':
            self.send_error(404)
            return
        super().do_GET()
http=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}/Cizim-ve-Model.html'
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
p=browser.new_page(viewport={'width':1270,'height':820},locale='tr-TR',has_touch=True)
p.set_default_timeout(60000)
errors=[]
p.on('console',lambda m:print('Browser',m.type,m.text[:150]) if m.type in ['error','warning'] and 'ReadPixels' not in m.text else None)
p.on('pageerror', lambda err:errors.append(str(err)))
p.on('request', lambda r:errors.append(r.url[:110]) if r.url!=url and not r.url.startswith(('blob:','data:')) else None)
js=p.evaluate
def ready():
    p.wait_for_function('["yes","error"].includes(document.body.dataset.ready)')
    assert js("document.body.dataset.ready")== 'yes',p.locator('#status').inner_text()
def snap(name):
    p.screenshot(path=name+'.png',full_page=True)
    print(name,js("[document.body.dataset.character,document.documentElement.scrollWidth,document.documentElement.scrollHeight,photo.getBoundingClientRect().height,document.querySelector('#art').clientHeight]"),flush=True)
def size(w,h=765):
    p.set_viewport_size({'width':w,'height':h})
    js('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
def finish():
    print('Errors',errors,flush=True)
    browser.close();pw.stop();http.shutdown()
t=time.monotonic();p.goto(url,wait_until='load');print('Load',round(time.monotonic()-t,2),errors);ready();print('Ready',round(time.monotonic()-t,2));
p.context.set_offline(True)
try:
    if '--shots' in sys.argv:
        def pause_ui():
            js('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
            p.wait_for_timeout(160)
        def turn(degrees):
            bb=p.locator('#model').bounding_box()
            x=bb['x']+bb['width']*.5;y=bb['y']+bb['height']*.45
            p.mouse.move(x,y);p.mouse.down()
            p.mouse.move(x+bb['width']*degrees/270,y,steps=4)
            p.mouse.up();p.mouse.move(2,5)
            pause_ui()
            assert js('degree.textContent')==str(degrees)+'°',js('degree.textContent')
        def choose(name):
            p.locator('#query').fill(name)
            p.keyboard.press('Enter');p.mouse.move(1,4);ready()
        def click(s):
            p.locator('#'+s).click();p.mouse.move(1,4);pause_ui()
        assert js("count.textContent")=="41"
        click('closeup');turn(20);snap('ayse-yuz')
        click('zero');click('whole')
        choose('K24');pause_ui();snap('kemal-reis')
        click('closeup');snap('kemal-yuz')
        size(390,844);choose('ayse');turn(20);snap('mobil-yuz')
        click('zero');click('whole');snap('mobil-boy')
        size(320,675);choose('K24');snap('dar-kemal')
        assert not errors,errors
        size(1270,820);choose('K31')
    rows=js("JSON.parse(catalog.textContent)")
    assert len(rows)==41 and len({x['name'] for x in rows})==41
    with p.expect_download() as info:
        p.locator('#save').click()
    dl=info.value
    assert dl.suggested_filename=='K31.png'
    assert hashlib.sha256(dl.path().read_bytes()).hexdigest()==rows[0]['imageSha']
    print('Original download SHA256',rows[0]['imageSha'])
    geometry="""row=>{
     let art=document.getElementById('art'), left=art.getBoundingClientRect(), image=photo.getBoundingClientRect(), stage=document.getElementById('stage');
     let eyeline=parseFloat(framesHere().style.getPropertyValue('--eye')),h=image.height;
     function framesHere(){return document.getElementById('frames')}
     let err=Math.abs(image.top-left.top+h*row.sourceEye[1]/row.artSize[1]-eyeline);
     let top=image.top-left.top+h*row.bounds[1]/row.artSize[1], bottom=left.bottom-image.top-h*row.bounds[3]/row.artSize[1];
     let padX=Math.min(image.left-left.left+image.width*row.bounds[0]/row.artSize[0],left.right-image.left-image.width*row.bounds[2]/row.artSize[0]);
     return [document.body.dataset.character, photo.naturalWidth, photo.naturalHeight, err, top, bottom, padX,
     document.documentElement.scrollWidth-innerWidth,model.width>0,document.getElementById('status').hidden,
     stage.clientHeight===art.clientHeight,document.getElementById('name').textContent,model.toDataURL().length]
    }"""
    for w,h in [(1270,820),(320,680)]:
     size(w,h);worst=0;minimum=1e10
     for r in rows:
        ready()
        res=js(geometry,r)
        assert res[0]==r['id'] and res[1:3]==r['artSize'] and res[3]<.11 and min(res[4:7])>0,(r['id'],res)
        assert res[7]==0 and all(res[8:11]) and res[11]==r['name'] and res[12]>5000,(r['id'],res)
        worst=max(worst,res[3]);minimum=min(minimum,res[12])
        js("closeup.click()")
        face=js(geometry,r)
        assert face[3]<.11 and face[7]==0 and face[12]>5000 and face[12]!=res[12],(r['id'],face)
        worst=max(worst,face[3]);minimum=min(minimum,face[12])
        js("whole.click();document.getElementById('next').click()")
        if rows.index(r)%10==0:print('Loaded',w,rows.index(r)+1,r['name'],round(time.monotonic()-t,1))
     ready()
     print('Viewport',w,h,'max alignment error',round(worst,3),'min png bytes',minimum)
     assert js("document.body.dataset.character")=="ayse"
    size(390,844)
    p.locator('#query').fill('kose')
    assert js("document.querySelector('#matches > div').textContent").startswith('Köse')
    p.keyboard.press('Enter');ready()
    print('Köse found',js('document.body.dataset.character'))
    p.locator('#query').fill('K31');p.keyboard.press('Enter');ready()
    assert js("document.body.dataset.character")=="ayse"
    p.locator('#query').fill('K32');assert not js("document.querySelector('#matches > div')")
    p.keyboard.press('Escape')
    assert js("document.querySelector('#count').textContent")=='41'
    p.locator('#query').fill('K31')
    p.locator('#clear').click();p.keyboard.press('Escape')
    p.locator('#closeup').tap();assert js("closeup.getAttribute('aria-pressed')")=="true"
    p.locator('#whole').tap();assert js("whole.getAttribute('aria-pressed')")=="true"
    p.locator('#cw').click();assert js("degree.textContent")=="30°"
    p.locator('#zero').click();assert js("degree.textContent")=="0°"
    p.locator('#model').focus();p.keyboard.press('ArrowLeft');assert js("degree.textContent")=="-15°"
    p.keyboard.press('Home')
    assert js("degree.textContent")=="0°"
    a=js("model.toDataURL().length");p.locator('#light').click()
    b=js("model.toDataURL().length")
    assert a!=b and js("light.getAttribute('aria-pressed')")=="false"
    p.locator('#guideBtn').click()
    assert js("document.querySelector('#frames').classList.contains('lines')")
    p.keyboard.press('ArrowLeft');ready()
    assert js("document.body.dataset.character")==rows[-1]['id']
    p.keyboard.press('ArrowRight');ready()
    assert js("document.body.dataset.character")=="ayse"
    assert not errors,errors
    print('PNG, 164 renders, WebGL, search, Turkish, filter, rotation, lighting and controls passed')
finally:
    finish()
