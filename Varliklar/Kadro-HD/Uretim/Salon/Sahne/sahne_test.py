"""Yerel 3B kadro sahnesini ana galeriye dokunmadan bir iframe içinde sınar."""
import argparse
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
KADRO = HERE.parents[2]
LAUNCHER = """<!doctype html>
<html lang="tr"><meta charset="utf-8"><link rel="icon" href="data:,">
<title>Sahne sınaması</title>
<style>body{margin:0}iframe{display:block;border:0;width:100vw;height:100vh}</style>
<script src="Sahne.js"></script><body>
<script>
const roles=@@ROLES@@, models={}, events=[], sizes=[];
let frame, fail=false;
function mount(actor,place='',spot='',hd=false) {
 if(frame){frame.bcScene.dispose();frame.remove()}
 const r=roles[actor];
 frame=document.createElement('iframe');
 frame.title='Görev sahnesi';
 frame.bcScene={codes:Object.keys(roles),actor,key:r.code,name:r.name,place,spot,hd,
  resources:bcPlace.resources,
  model:async (id,isSubject=true)=>{
   events.push(['model',id,isSubject]);
   if(fail){fail=false;return new Uint8Array(22)}
   const value=isSubject&&hd&&models.hd?models.hd:models[id];
   sizes.push([id,isSubject,value.byteLength]);
   return value
  },
  select:(...args)=>events.push(['select',...args]),
  pick:(...args)=>events.push(['pick',...args]),
  close:()=>events.push(['close'])};
 frame.srcdoc=bcPlace.markup;
 document.body.append(frame)
}
const sources=Object.entries(roles);
if(@@HD@@)sources.push(['hd',{code:'K06-HD'}]);
Promise.all(sources.map(async ([id,r])=>{
 models[id]=new Uint8Array(await (await fetch('/'+r.code+'.glb')).arrayBuffer())
})).then(()=>mount('ayse'));
</script>
</body></html>
"""


def test(page, url, output, webgl, student_sizes):
    issues, requests = [], []
    page.on('pageerror', lambda e: issues.append(str(e)))
    page.on('console', lambda m: issues.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: issues.append(r.url) if r.status >= 400 else None)
    page.on('request', lambda r: requests.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
    page.set_default_timeout(60000)
    page.goto(url)
    page.locator('iframe').wait_for()
    page.context.set_offline(True)
    data = page.frame_locator('iframe')
    first = requests.copy()

    def ready(value='yes'):
        try:
            data.locator('body[data-ready="'+value+'"]').wait_for()
        except Exception:
            print(issues, data.locator('body').inner_text(), flush=True)
            raise
        assert not issues, issues
        assert requests == first, requests[len(first):]

    def event():
        return page.evaluate("events.at(-1)")

    def mount(actor, scene='', spot='', hd=False, error=False):
        page.evaluate("args=>{fail=args.pop();mount(...args)}", [actor, scene, spot, hd, error])
        ready('error' if error else 'yes')

    def image(name):
        if output:
            page.screenshot(path=str(output / (('gl-' if webgl else 'cpu-')+name+'.jpg')), quality=88)

    def layout(width, height):
        page.set_viewport_size({'width': width, 'height': height})
        conflict = data.locator('body').evaluate("""el=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
          const controls=[...el.querySelectorAll('header button,header .field,footer button,footer .field,.zoom,#nearby:not([hidden])')];
          const boxes=controls.map(el=>el.getBoundingClientRect()),bad=[];
          for(const [i,b] of boxes.entries()){
           if(b.left<0||b.top<0||b.right>innerWidth+.1||b.bottom>innerHeight+.1)bad.push([i,b.toJSON()]);
           for(const [j,d] of boxes.entries())if(j>i&&b.left<d.right&&b.right>d.left&&b.bottom>d.top&&b.top<d.bottom)bad.push([i,j]);
          }
          resolve(bad)
        })))""")
        assert not conflict, (width, height, conflict)

    def state(value):
        data.locator('body[data-motion="'+value+'"]').wait_for()

    def frame():
        return data.locator('#screen').evaluate("""el=>{
         const c=document.createElement('canvas');
         c.width=c.height=200;
         c.getContext('2d').drawImage(el,0,0,200,200);
         return c.toDataURL()
        }""")

    ready()
    assert data.locator('body').get_attribute('data-renderer') == ('webgl' if webgl else 'cpu')
    state('paused')
    assert data.locator('#date').inner_text().startswith('1280')
    assert data.locator('#place').input_value() == 'sogut'
    assert data.locator('#spot').input_value() == 'sogut-ayse-1'
    assert page.evaluate("events.filter(e=>e[0]==='model')") == [['model', 'ayse', True]]
    assert data.locator('#nearby').get_attribute('aria-pressed') == 'false'
    initial = frame()
    image('sogut')
    page.wait_for_timeout(420)
    assert initial == frame(), 'Durağan ilk poz değişti'
    print('Söğüt ve duraklatılmış ilk poz doğrulandı.', flush=True)
    for width, height in ((320, 579), (367, 695), (390, 738), (667, 292), (844, 321), (960, 600), (1260, 740)):
        layout(width, height)
        assert data.locator('.camera [aria-pressed=true]').count() == 1
        if width in (390, 667):
            image(str(width))
    assert data.locator('[data-clip]:is(button)').count() == 4
    data.locator('#toggle').click()
    state('playing')
    for motion in ('walk', 'run', 'greet_01', 'idle'):
        data.locator('button[data-clip="'+motion+'"]').click()
        data.locator('button[data-clip="'+motion+'"][aria-pressed=true]').wait_for()
        pose = frame()
        page.wait_for_timeout(500)
        assert frame() != pose, motion
    data.locator('#toggle').click()
    state('paused')
    pose = frame()
    page.wait_for_timeout(410)
    assert frame() == pose
    for time in ('night', 'sunset', 'dawn', 'day'):
        data.locator('#light').select_option(time)
        data.locator('label[data-time="'+time+'"]').wait_for()
        assert frame() != pose, time
        pose = frame()
        if time == 'sunset':
            image('aksam')
    print('Dört klip, duraklatma ve dört aydınlatma doğrulandı.', flush=True)
    data.locator('#wide').click()
    data.locator('#wide[aria-pressed=true]').wait_for()
    image('genel')
    selma = data.locator('button[data-spot="sogut-selma-1"]')
    selma.click()
    assert event() == ['pick', 'selma', 'sogut', 'sogut-selma-1']
    data.locator('#cast').select_option('farmer')
    assert event() == ['pick', 'farmer', 'sogut', 'sogut-farmer-1']
    # Etiketin ucunun biraz altındaki gerçek 3B bedene tıkla.
    rect = selma.bounding_box()
    page.mouse.click(rect['x']+rect['width']/2, rect['y']+rect['height']+19)
    assert event() == ['pick', 'selma', 'sogut', 'sogut-selma-1'], event()
    data.locator('#near').click()
    data.locator('#near[aria-pressed=true]').wait_for()
    assert page.evaluate("events.filter(e=>e[0]==='model').length") == 1
    data.locator('#place').select_option('yenisehir')
    ready()
    assert page.evaluate("events.filter(e=>e[0]==='select').at(-1)") == ['select', 'yenisehir', 'yenisehir-ayse-1']
    assert data.locator('#date').inner_text().startswith('1302')
    image('yenisehir')
    # HD isteğinin yalnızca seçili konuma gittiğini ve diğer örneklerin
    # önizlemeyi paylaştığını köprüdeki çağrılar ve bayt sayısıyla sına.
    mount('student', 'iznik', 'iznik-student-3', True)
    assert data.locator('#spot option').count() == 4
    assert data.locator('#spot').input_value() == 'iznik-student-3'
    assert 'HD' in data.locator('#castLabel').inner_text()
    data.locator('#nearby').click()
    data.locator('body[data-nearby*="iznik-student-"]').wait_for()
    assert page.evaluate("events.filter(e=>e[0]==='model'&&e[1]==='student')") == [
        ['model', 'student', True], ['model', 'student', False]]
    assert 'iznik-student-3' not in data.locator('body').get_attribute('data-nearby').split()
    data.locator('#spot').select_option('iznik-student-1')
    ready()
    assert data.locator('#spot').input_value() == 'iznik-student-1'
    data.locator('body[data-nearby*="iznik-student-"]').wait_for()
    assert 'iznik-student-1' not in data.locator('body').get_attribute('data-nearby').split()
    assert page.evaluate("events.filter(e=>e[0]==='model'&&e[1]==='student').slice(-2)") == [
        ['model', 'student', True], ['model', 'student', False]]
    assert page.evaluate("sizes.filter(e=>e[0]==='student').map(e=>e[2])") == student_sizes * 2
    assert data.locator('#date').inner_text().startswith('1336')
    image('ogrenci')
    print('Uzak plan, seçimler, görev değişimi ve yinelenen konumlar doğrulandı.', flush=True)
    # İznik Gölü kıyısındaki çiftçi seçili kalırken başka karakterin dört
    # kopyasına bak. Bir ortak GLB isteğine karşın her biri ayrı iskelet.
    page.evaluate('events.length=0')
    mount('farmer', 'iznik', 'iznik-farmer-1')
    data.locator('#wide').click()
    data.locator('#wide[aria-pressed=true]').wait_for()
    data.locator('#plus').evaluate('b=>{for(let i=0;i<5;i++)b.click()}')
    data.locator('#nearby').click()
    limit = 3 if webgl else 1
    data.get_by_text(f'{limit} / {limit}', exact=True).wait_for()
    others = data.locator('body').get_attribute('data-nearby').split()
    assert len(set(others)) == limit and all(x.startswith('iznik-student-') for x in others), others
    assert page.evaluate("events.filter(e=>e[0]==='model')") == [
        ['model', 'farmer', True], ['model', 'student', False]]
    image('yakin')
    data.locator('#toggle').click()
    state('playing')
    initial = frame()
    page.wait_for_timeout(650)
    assert initial != frame()
    data.locator('#toggle').click()
    state('paused')
    pose = frame()
    page.wait_for_timeout(400)
    assert frame() == pose
    data.locator('#nearby').click()
    data.locator('body[data-nearby=""]').wait_for()
    assert data.locator('#spot').input_value() == 'iznik-farmer-1'
    assert data.locator('#nearby').get_attribute('aria-pressed') == 'false'
    assert page.evaluate("events.filter(e=>e[0]==='model').length") == 2
    print('Ortak önizlemeyle ayrı iskelet, bekleme ve duraklatma doğrulandı.', others, flush=True)
    mount('eleni', 'gecersiz', 'yok', error=True)
    data.locator('#retry').click()
    ready()
    assert data.locator('#place').input_value() == 'bursa'
    image('bursa')
    data.locator('#screen').press('Escape')
    assert event() == ['close']
    page.evaluate('frame.bcScene.dispose();frame.bcScene.dispose();frame.remove()')
    assert requests == first and not issues, (requests, issues)
    print('Yeniden deneme, çıkış ve çevrimdışı çalışma doğrulandı.', flush=True)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('paket', type=Path, help='derle.mjs çıktısının yolu')
    cli.add_argument('cache', type=Path, help='K31/cep.glb ve diğer önizleme modellerinin dizini')
    cli.add_argument('--webgl', action='store_true')
    cli.add_argument('--hd', type=Path, help='Aynı öğrencinin yüksek çözünürlüklü K06.glb dosyası')
    cli.add_argument('--goruntu', type=Path)
    args = cli.parse_args()
    if args.goruntu:
        args.goruntu.mkdir(parents=True, exist_ok=True)
    actors = json.loads((KADRO / 'kadro.json').read_text())
    roles = {p['id']: p for p in actors if p['id'] in {'ayse', 'selma', 'farmer', 'student', 'eleni'}}
    files = {'/'+p['code']+'.glb': args.cache / p['code'] / 'cep.glb' for p in roles.values()}
    files['/Sahne.js'] = args.paket
    if args.hd:
        files['/K06-HD.glb'] = args.hd
    assert all(p.is_file() for p in files.values()), files
    student_sizes = [(args.hd or files['/K06.glb']).stat().st_size, files['/K06.glb'].stat().st_size]
    launcher = LAUNCHER.replace('@@ROLES@@', json.dumps(roles, ensure_ascii=False))
    launcher = launcher.replace('@@HD@@', json.dumps(bool(args.hd))).encode()

    class Local(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def do_GET(self):
            if self.path == '/':
                raw, mime = launcher, 'text/html; charset=utf-8'
            elif self.path in files:
                raw = files[self.path].read_bytes()
                mime = 'text/javascript' if self.path.endswith('.js') else 'model/gltf-binary'
            else:
                return self.send_error(404)
            self.send_response(200)
            self.send_header('Content-Type', mime)
            self.send_header('Content-Length', str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

    with ThreadingHTTPServer(('127.0.0.1', 0), Local) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=which('chromium'),
                    args=['--enable-unsafe-swiftshader' if args.webgl else '--disable-webgl'])
                try:
                    page = browser.new_page(locale='tr-TR', viewport={'width': 1260, 'height': 740},
                                            reduced_motion='reduce')
                    test(page, f'http://127.0.0.1:{server.server_port}/', args.goruntu, args.webgl, student_sizes)
                finally:
                    browser.close()
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
