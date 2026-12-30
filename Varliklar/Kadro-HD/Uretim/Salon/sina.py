"""Galeriyi yalnız yerel HTTP üzerinde, gerçek Chromium ve iki çiziciyle sına."""
import sys,os,json,shutil,hashlib,threading,argparse,re
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from contextlib import contextmanager
from playwright.sync_api import sync_playwright
def check_search(page,field,prefix):
    """Sayı, Türkçe ad ve sade yazı aynı kişiye gitmeli. Ara teslimde eksik kodu gizle."""
    query=page.locator('#'+field)
    items=page.locator(f'button[id^="{prefix}-"]')
    codes={s.split('-',1)[1] for s in items.evaluate_all('xs=>xs.map(x=>x.id)')}
    for text,k in [('K31','K31'),('31','K31'),('Ayşe Hatun','K31'),('Ayse','K31'),
                   ('  hatun  AYSE ','K31'),('Kayseri','K11'),('Dâvûd-i Kayserî','K11'),
                   ('davud kayseri','K11'),('Çiftçi','K05'),('ciftci','K05'),('05','K05')]:
        query.fill(text)
        actual=items.evaluate_all('xs=>xs.filter(x=>!x.hidden).map(x=>x.id)')
        expected=[prefix+'-'+k] if k in codes else []
        assert actual==expected,(field,text,actual,expected)
    query.fill('')
    assert items.evaluate_all('xs=>xs.every(x=>!x.hidden)')

@contextmanager
def serve(file):
    class Page(SimpleHTTPRequestHandler):
        def log_message(self,*a):pass
        def __init__(self,*args,**kw):super().__init__(*args,directory=str(file.parent),**kw)
        def do_GET(self):
            if re.fullmatch(r'/Onizleme/(?:K[0-9]{2}-[0-9a-f]{64}|Once/[a-z0-9-]+)\.js',self.path):
                return super().do_GET()
            if self.path not in ('/'+file.name,'/Kadro.html','/Sahne.js','/Uretim.html','/Uretim.json','/Yerlesim.html','/Yerlesim.json','/Olcumler.csv','/Kadro.mp4','/Cizimler.html','/Cizimler.json') and not re.fullmatch(r'/(?:Modeller/K[0-9]{2}\.glb|Cizimler/K[0-9]{2}/(?:On|Sol|Sag|Arka|Yuz(?:-Capraz|-Profil)?)\.png)',self.path):
                self.send_error(404);return
            return super().do_GET()
    with ThreadingHTTPServer(('127.0.0.1',0),Page) as srv:
        th=threading.Thread(target=srv.serve_forever,daemon=True)
        th.start()
        try:yield f'http://127.0.0.1:{srv.server_port}/{file.name}'
        finally:srv.shutdown();th.join()
def inspect(frame):
    return frame.evaluate('''()=>{
       const q=s=>document.querySelector(s),rect=s=>q(s)?.getBoundingClientRect(),h=innerHeight,w=innerWidth;
       const check=['#play','#help','#expand','.look','.name','.angles','#download0','#download1','.clips','#bones','#time','#reset','#rate','.zoom','[data-clip="greet_01"]'];
       const errors=[];
       for(let i=0;i<check.length;i++){
          let a=rect(check[i]);if(!a||!a.width)continue;
          if(a.x<-.2||a.top<-.2||a.bottom>h+.2||a.right>w+.2)errors.push(check[i]+' sınır');
          for(let j=i+1;j<check.length;j++){
             let b=rect(check[j]);if(!b||!b.width||q(check[i]).contains(q(check[j])))continue;
             if(Math.min(a.right,b.right)-Math.max(a.x,b.x)>1.1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1.1)errors.push(check[i]+' × '+check[j]);
          }
       }
       return [innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,errors]
    }''')
def test(a):
    f=a.file.resolve()
    out=a.out;out.mkdir(exist_ok=True,parents=True)
    with serve(f) as url,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),
             args=['--disable-webgl'] if a.cpu else ['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':1350,'height':825},reduced_motion='reduce')
        page.set_default_timeout(30000)
        errors=[]
        page.on('pageerror',lambda ex:errors.append(str(ex)[:250]))
        page.on('console',lambda m:print('Tarayıcı',m.text[:185],flush=True) if m.type=='error' else None)
        page.goto(url)
        if errors:raise ValueError(errors)
        page.wait_for_selector('.card')
        page.evaluate('async()=>Promise.all([...document.querySelectorAll(".card img")].slice(0,4).map(im=>im.decode()))')
        page.screenshot(path=out/'kadro.jpg',quality=93)
        print('Kadro',page.locator('#total').inner_text(),flush=True)
        keys=page.locator('.card').evaluate_all('xs=>xs.map(x=>x.dataset.actor)')
        for k in a.keys or keys[:1]:
            page.locator('#card-'+k).click()
            page.wait_for_selector('#screen iframe')
            frame=page.locator('#screen iframe').element_handle().content_frame()
            frame.wait_for_function("document.body.dataset.ready==='yes'")
            frame.wait_for_timeout(150)
            print(k,'hazır',frame.evaluate('window.ayse.state().models.map(m=>m.info?.tri || m.tri)'),flush=True)
            if not a.short:
                for size in [(1350,825),(320,645),(355,740),(430,860),(550,370),(720,850),(760,900),(780,805),(844,390),(920,700),(1060,740),(1200,820),(1920,1080)]:
                    w,h=size
                    page.set_viewport_size({'width':w,'height':h})
                    frame.wait_for_timeout(120)
                    print('Yerleşim',size,inspect(frame),flush=True)
                    if w in (1350,320,844,760,920):
                        page.screenshot(path=out/(k+'-'+str(w)+'.jpg'),quality=90)
            else:page.screenshot(path=out/(k+'-1350.jpg'),quality=93)
            page.set_viewport_size({'width':1350,'height':825})
            page.locator('[data-view=face]').click()
            page.evaluate('async()=>Promise.all([...document.querySelectorAll("#photos img")].map(im=>im.decode()))')
            page.screenshot(path=out/(k+'-yuz.jpg'),quality=92)
            page.locator('#back').click()
        if errors:raise ValueError(errors)
        browser.close()
if __name__=='__main__':
    pa=argparse.ArgumentParser(description=__doc__)
    pa.add_argument('file',type=Path);pa.add_argument('out',type=Path);pa.add_argument('--cpu',action='store_true')
    pa.add_argument('--short',action='store_true');pa.add_argument('--keys',nargs='+');test(pa.parse_args())
