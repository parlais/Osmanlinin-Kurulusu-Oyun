"""Yerel Ayşe karşılaştırma sayfasını Chromium ile çevrimdışı sına."""
import hashlib
import json
import shutil
import time
import threading
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from argparse import ArgumentParser
from pathlib import Path
from playwright.sync_api import sync_playwright

SIZES = [
    (1350,825), (320,645), (360,740), (430,870), (540,370), (844,390),
    (620,570), (760,860), (761,900), (916,690), (1121,730), (1920,1080)
]

@contextmanager
def local_page(path):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass

        def do_GET(self):
            if self.path!='/ayse.html':
                return self.send_error(404)
            with path.open('rb') as stream:
                self.send_response(200)
                self.send_header('Content-Type','text/html; charset=utf-8')
                self.send_header('Content-Length',str(path.stat().st_size))
                self.send_header('Cache-Control','no-store')
                self.end_headers()
                shutil.copyfileobj(stream,self.wfile,length=1024*1024)

    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
        worker=threading.Thread(target=server.serve_forever,daemon=True)
        worker.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/ayse.html'
        finally:
            server.shutdown()
            worker.join()
VIEW = """() => {
 const tags = 'header,main,.label,.playback,.moves,.transport,.look,.angles,.name,.clips,button,.facts,.heading,.sign b,.zoom,.caption';
 const bad = Array.from(document.querySelectorAll(tags)).filter(e=>e.clientWidth && (e.scrollWidth>e.clientWidth+1 || e.getBoundingClientRect().right>innerWidth+1));
 const panels = Array.from(document.querySelectorAll('.slot'),a=>{let r=a.getBoundingClientRect();return [r.width,r.height]});
 return {w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,panels,bad:bad.map(e=>[e.tagName,e.id,e.className,e.scrollWidth-e.clientWidth,Math.round(e.getBoundingClientRect().right)])};
}"""
PIXELS = """() => {
 const gpu=document.querySelector('#gpu'), slots=document.querySelectorAll('.slot');
 const out=[];
 for(let id=0;id<2;id++){
  let px,w,h;
  if(!gpu.hidden){
   const ctx=gpu.getContext('webgl2');
   w=Math.round(slots[0].getBoundingClientRect().width*gpu.width/gpu.getBoundingClientRect().width);
   h=gpu.height;
   px=new Uint8Array(w*h*4);
   ctx.readPixels(id?gpu.width-w:0,0,w,h,ctx.RGBA,ctx.UNSIGNED_BYTE,px);
  }else{
   const cpu=slots[id].querySelector('.raster');
   w=cpu.width;h=cpu.height;
   px=cpu.getContext('2d').getImageData(0,0,w,h).data;
  }
  let hash=0,count=0,bright=0,edges=[0,0,0,0],xMin=w+1,xMax=0,yMin=h+1,yMax=0;
  for(let i=0;i<px.length;i+=4){
    if(px[i+3]<128)continue;
    const x=(i>>2)%w, y=((i>>2)/w)|0;
    count++;
    hash=Math.imul(hash^i^((px[i]<<16)+(px[i+1]<<8)+px[i+2]),16777619);
    bright+=px[i]+px[i+1]+px[i+2];
    if(!x)edges[0]++;
    if(x===w-1)edges[1]++;
    if(!y)edges[2]++;
    if(y===h-1)edges[3]++;
    if(x<xMin)xMin=x;if(x>xMax)xMax=x;if(y<yMin)yMin=y;if(y>yMax)yMax=y;
  }
  out.push({hash,count,edges,occupancy:count/(w*h),bright:bright/count,bounds:[xMin/w,xMax/w,yMin/h,yMax/h]});
 }
 return out;
}"""


def screen(page, w, h):
    page.set_viewport_size(dict(width=w,height=h))
    page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')


def check(path, cpu=False, quick=False, output=None, downloads=True, frames=0):
    start=time.monotonic()
    errors,requests=[],[]
    label='cpu' if cpu else 'webgl'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--disable-webgl'] if cpu else ['--enable-unsafe-swiftshader'])
        page=browser.new_page(locale='tr-TR',reduced_motion='reduce',viewport={'width':1350,'height':825})
        page.set_default_timeout(60000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text[:240]) if m.type=='error' else None)
        page.on('request',lambda r:requests.append(r.url[:120]) if r.url.startswith(('https:','http:')) else None)
        with local_page(path.resolve(strict=True)) as url:
            page.goto(url,timeout=120000)
            page.context.set_offline(True)
        assert requests==[url],requests
        requests.clear()
        page.wait_for_function('window.ayse?.ready || document.querySelector(".error")',timeout=120000)
        state=lambda:page.evaluate('window.ayse.state()')
        pose=lambda **opts:page.evaluate('v=>window.ayse.pose(v)',opts)
        assert not errors and page.evaluate('window.ayse?.ready'), (errors,page.locator('#message').inner_text())
        s=state()
        assert not s['playing'] and s['renderer']==label,s
        assert len(s['models'])==2
        same=s['models'][0]['sha']==s['models'][1]['sha']
        assert not same or 'ARAYÜZ SINAMASI' in page.locator('.name').inner_text()
        print(label, f'{time.monotonic()-start:.2f} sn', json.dumps(s['models'],ensure_ascii=False),flush=True)
        for model in s['models']:
            assert model['tri']>0 and model['color']>0 and model['bones']>0 and len(model['actions'])==4
        def pixels():
            a,b=page.evaluate(PIXELS)
            for item in (a,b):
                assert item['occupancy']>.009 and item['bright']>25,item
            if same:
                assert abs(a['occupancy']-b['occupancy'])<.002,(a,b)
                assert abs(a['bright']-b['bright'])<2,(a,b)
            return a,b
        def snap(name):
            if output:
                output.mkdir(parents=True,exist_ok=True)
                page.screenshot(path=output/f'{label}-{name}.png')
        for clip in ('idle','walk','run','greet_01'):
            hashes=[]
            for phase in (.19,.61):
                frame=pose(phase=phase,face=False,clip=clip)
                assert frame['clip']==clip and frame['phase']==phase
                assert frame['models'][0]['camera']==frame['models'][1]['camera']
                for model in frame['models']:
                    assert abs(model['time']-model['actions'][clip]*phase)<.00002
                a,b=pixels()
                hashes.append([a['hash'],b['hash']])
            assert all(x!=y for x,y in zip(*hashes)),(clip,hashes)
        for face in (True,False):
            detail = pose(clip='walk',face=face,phase=.28,yaw=0)
            a,b=pixels()
            print('Yüz' if face else 'Tam boy',*(tuple(round(t,3) for t in q['bounds']) for q in (a,b)),flush=True)
        if not quick:
            page.click('[data-face="1"]')
            assert state()['face']
            page.click('[data-angle="-90"]')
            assert state()['yaw']==-90
            page.click('#near')
            assert state()['zoom']>1
            page.click('#far')
            assert state()['zoom']==1
            page.click('#reset')
            assert state()['yaw']==0
            page.click('#bones')
            assert state()['bones']
            assert page.evaluate("""()=>Array.from(document.querySelectorAll('.lines')).every(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x))""")
            page.click('#bones')
            page.click('[data-face="0"]')
            page.click('[data-clip="run"]')
            assert state()['clip']=='run'
            for speed in ('0.25','0.5','0.75','1','1.25','1.5','2'):
                page.select_option('#rate',speed)
                page.click('#rewind')
                assert state()['rate']==float(speed) and page.input_value('#rate')==speed
            page.click('#play')
            page.wait_for_function('window.ayse.state().phase>.06')
            page.click('#play')
            assert not state()['playing']
            page.locator('#time').fill('0.39')
            assert abs(state()['phase']-.39)<.002, state()
            page.click('#next')
            t=state()['phase']
            assert t>.39
            page.click('#prev')
            assert state()['phase']<t
            page.focus('#stages')
            page.keyboard.press('1')
            page.keyboard.press('ArrowRight')
            assert state()['clip']=='idle' and state()['yaw']==10
            page.keyboard.press('y')
            assert state()['face']
            page.keyboard.press('Space')
            page.wait_for_function('window.ayse.state().playing')
            page.keyboard.press('Space')
            assert not state()['playing']
            page.click('#help')
            assert page.locator('#sheet').is_visible() and page.locator('#metrics tr').count()>=10
            snap('bilgi')
            page.keyboard.press('Escape')
            page.click('#expand')
            page.wait_for_function("document.querySelector('#expand').getAttribute('aria-pressed')==='true'")
            page.click('#expand')
            page.wait_for_function("document.querySelector('#expand').getAttribute('aria-pressed')==='false'")
            page.click('#reset')
            rect=page.locator('.slot').first.bounding_box()
            x,y=[rect[a]+rect[b]*.5 for a,b in (('x','width'),('y','height'))]
            page.mouse.move(x,y)
            page.mouse.down()
            page.mouse.move(x+30,y+42)
            page.mouse.up()
            assert state()['pitch']>0 and state()['yaw']<0
            page.mouse.wheel(0,-180)
            page.wait_for_function('window.ayse.state().zoom>1')
            page.mouse.down(button='right')
            page.mouse.move(x-22,y-28)
            page.mouse.up(button='right')
            assert state()['dx']>0 and state()['dy']<0
            if downloads:
                for i,model in enumerate(s['models']):
                    with page.expect_download() as dl:
                        page.click(f'#download{i}')
                    download=dl.value
                    assert download.path().stat().st_size==model['size']
                    hasher=hashlib.sha256()
                    with download.path().open('rb') as fp:
                        for block in iter(lambda:fp.read(1024*1024),b''):
                            hasher.update(block)
                    assert hasher.hexdigest()==model['sha']
                    download.delete()
                print('İki GLB indirmesi için SHA-256 eşleşti.',flush=True)
        layouts=SIZES[:2] if quick else SIZES
        for w,h in layouts:
            screen(page,w,h)
            pose(clip='walk',face=False,phase=.28,yaw=0)
            info=page.evaluate(VIEW)
            assert info['w']==w and info['h']==h and not info['bad'],(w,h,info)
            assert abs(info['panels'][0][0]-info['panels'][1][0])<1 and info['panels'][0][1]>120
            if w in (1350,320,430,540,761):
                pixels()
                snap(f'{w}-boy')
                pose(face=True)
                pixels()
                snap(f'{w}-yuz')
        if frames:
            screen(page,390,840)
            for clip in ('idle','walk','run','greet_01'):
                for yaw in (0,-45,45,-90,180):
                    pose(clip=clip,face=False,yaw=yaw)
                    for i in range(frames):
                        pose(phase=i/frames)
                        for m in pixels():
                            assert max(m['edges'])<3,('Kadraj dışı',clip,yaw,i/frames,m)
                print(clip,5*frames,'mobil kadraj sınandı.',flush=True)
        assert not errors and not requests,(errors,requests)
        browser.close()
        print(f'{len(layouts)} ekran, ağ çağrısı yok, başarılı. {time.monotonic()-start:.2f} sn',flush=True)


if __name__=='__main__':
    cli=ArgumentParser(description=__doc__)
    cli.add_argument('dosya',type=Path)
    cli.add_argument('--cpu',action='store_true',help='WebGL kapalı yazılım görünümünü sına')
    cli.add_argument('--hizli',action='store_true',help='Hareketleri ve iki ekran boyutunu sına')
    cli.add_argument('--kareler',type=Path,help='Denetim karelerini yazmak için dizin')
    cli.add_argument('--indirmeden',action='store_true',help='Tarayıcıdan GLB dosyalarını kaydetme')
    cli.add_argument('--kadraj',type=int,default=0,help='Dört klibi beş açıda taramak için poz sayısı')
    args=cli.parse_args()
    check(args.dosya,args.cpu,args.hizli,args.kareler,not args.indirmeden,args.kadraj)
