"""Yerel HTML ve JSON tutarlılığını düşük disk kullanımıyla Chromium'da sınar."""
from pathlib import Path
import argparse,json,os,shutil,tempfile
from playwright.sync_api import sync_playwright


def gallery(tab,pagepath,root,code,actor):
    import threading,re
    from http.server import HTTPServer,BaseHTTPRequestHandler
    class Local(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def do_GET(self):
            if self.path=='/Denetim/Eller.html':path=pagepath
            elif self.path=='/Kadro.html':path=root/'Kadro.html'
            elif re.fullmatch(r'/Onizleme/(?:K[0-9]{2}-[0-9a-f]{64}|Once/[a-z0-9-]+)\.js',self.path):path=root/self.path[1:]
            elif self.path=='/favicon.ico':
                self.send_response(204);self.end_headers();return
            else:self.send_error(404);return
            with path.open('rb') as file:
                self.send_response(200)
                self.send_header('Content-Type',('text/html' if path.suffix=='.html' else 'text/javascript')+';charset=utf-8')
                self.send_header('Content-Length',str(os.fstat(file.fileno()).st_size))
                self.send_header('Cache-Control','no-store')
                self.end_headers()
                try:shutil.copyfileobj(file,self.wfile,length=65536)
                except (BrokenPipeError,ConnectionResetError):pass
    with HTTPServer(('127.0.0.1',0),Local) as server:
        local='http://127.0.0.1:'+str(server.server_port)
        worker=threading.Thread(target=server.serve_forever,daemon=True)
        worker.start()
        try:
            tab.route('**/*',lambda route:route.continue_() if route.request.url.startswith(local+'/') else route.abort())
            tab.context.set_offline(False)
            tab.set_default_timeout(45000)
            tab.goto(local+'/Denetim/Eller.html',wait_until='domcontentloaded')
            tab.locator('#'+code+' .model').click()
            tab.wait_for_selector('#who:visible')
            assert tab.url==local+'/Kadro.html#'+code+'/move',tab.url
            assert tab.locator('#who').inner_text()==actor
            assert tab.locator('[data-view="move"]').get_attribute('aria-pressed')=='true'
            assert tab.locator('#high').get_attribute('download')==code+'.glb'
            print('Yerel galerinin hareket görünümü açıldı.',code,actor)
            tab.close()
        finally:
            server.shutdown()
            worker.join()

def run(source,pagepath,proof,temp,root=None):
    data=json.loads(source.read_bytes())
    rows=data['kadro']
    for var in ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME','HOME']:
        os.environ[var]=str(temp)
    opts=['--disable-background-networking','--disable-gpu','--disable-sync','--disable-webgl',
          '--no-first-run','--no-default-browser-check','--no-zygote','--single-process',
          '--disable-extensions','--disable-component-update','--disk-cache-size=8192',
          '--media-cache-size=8192','--disable-breakpad','--disable-crash-reporter']
    with sync_playwright() as pw:
        engine=pw.chromium.launch(executable_path=shutil.which('chromium'),args=opts)
        tab=engine.new_page(viewport={'width':1340,'height':920},locale='tr-TR',offline=True)
        tab.set_default_timeout(12000)
        errors=[]
        tab.on('pageerror',lambda e:errors.append(str(e)))
        tab.on('request',lambda req:errors.append(req.url) if req.url.startswith(('https:','http:')) else None)
        tab.set_content(pagepath.read_text(encoding='utf-8'),wait_until='domcontentloaded')
        count=lambda:tab.locator('article:visible').count()
        assert count()==data['kisi']==len(rows)
        assert tab.locator('.stage').count()==2
        for i,stage in enumerate(('ilk','son')):
            stats=data['toplam'][stage]
            texts=tab.locator('.stage').nth(i).locator('dd').all_inner_texts()
            assert [int(n.replace('.','')) for n in texts]==[stats[q] for q in ('uzakEl','yalnizKucukEl','temizEl')]
        links=tab.locator('a.model').evaluate_all("(items)=>items.map(a=>[a.getAttribute('href'),a.querySelector('.actor').textContent.trim()])")
        assert sorted(links)==sorted([['../Kadro.html#'+r['kod']+'/move',r['ad']] for r in rows])
        one=rows[0]['kod']
        for w,h in [(1360,900),(1024,900),(940,850),(900,820),(815,860),(768,790),(650,750),(412,892),(390,850),(375,812),(360,780),(320,700)]:
            tab.set_viewport_size(dict(width=w,height=h))
            tab.evaluate('window.scrollTo(0,0)')
            if proof and w in (1360,390):tab.screenshot(path=pagepath.parent/f'el-{w}.jpg',quality=87,full_page=w==390)
            sizecheck="""() => {
             const overflow=[...document.querySelectorAll('article .core,.overview,.person,.stat,.value,.people,.breakdown,.pairs,.summary,.scope,.head,.method')]
               .filter(e=>e.getBoundingClientRect().height>0&&e.scrollWidth>e.clientWidth+1)
               .map(e=>[e.className,e.scrollWidth,e.clientWidth]);
             if(document.documentElement.scrollWidth>innerWidth)overflow.push('body');
             return overflow;
            }"""
            assert not (bad:=tab.evaluate(sizecheck)),(w,bad)
            tab.locator('#'+one+' summary').click()
            assert tab.locator('#'+one+' .breakdown').is_visible()
            assert not (bad:=tab.evaluate(sizecheck)),(w,bad)
            tab.locator('#'+one+' summary').click()
            assert not tab.locator('#'+one+' .breakdown').is_visible()
        for mode,key in [('away','uzakEl'),('local','yalnizKucukEl'),('next','kucukKomsu')]:
            tab.select_option('#filter',mode)
            assert count()==sum(r['son'][key]>0 for r in rows)
        tab.select_option('#filter','all')
        tab.fill('#q','bulunmayankişi')
        assert count()==0 and tab.locator('#empty').is_visible()
        tab.click('#clear')
        assert count()==len(rows)
        for word in [one,one[1:]]:
            tab.fill('#q',word)
            assert count()==1 and tab.locator('#'+one).is_visible()
        tab.press('#q','Escape')
        assert count()==len(rows)
        if 'K29' in {r['kod'] for r in rows}:
            tab.fill('#q','hurrem sultan')
            assert count()==1 and tab.locator('#K29').is_visible()
            tab.evaluate("""()=>document.addEventListener('click',e=>{const a=e.target.closest('a');if(a){e.preventDefault();document.body.dataset.clicked=a.getAttribute('href')}})""")
            tab.click('#K29 .model')
            assert tab.locator('body').get_attribute('data-clicked')=='../Kadro.html#K29/move'
        assert not errors,errors
        if root:
            role=next((r for r in rows if r['kod']=='K29'),rows[0])
            gallery(tab,pagepath,root,role['kod'],role['ad'])
        usage=sum(p.stat().st_size for p in temp.rglob('*') if p.is_file() and not p.is_symlink())
        print('Çevrimdışı 320–1360 px, arama, filtre, ayrıntılar ve model bağlantıları geçti.',usage,'bayt geçici tarayıcı verisi')
        engine.close()

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('page',type=Path)
    p.add_argument('--kanit',action='store_true')
    p.add_argument('--kadro',type=Path)
    args=p.parse_args()
    with tempfile.TemporaryDirectory(prefix='bc-el-') as work:
        run(args.source,args.page.resolve(),args.kanit,Path(work),args.kadro)
