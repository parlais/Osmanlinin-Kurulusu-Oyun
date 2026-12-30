"""Yerel Şehirler görünümünde karakter hareketlerini ve iki GLB türünü sına."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from struct import unpack_from
from threading import Thread
from playwright.sync_api import sync_playwright

ART = Path(__file__).resolve().parents[1]
PAGE = ART / 'Sehirler.html'
FRAME = """()=>{
 const c=document.createElement('canvas');
 c.width=c.height=160;
 c.getContext('2d').drawImage(document.getElementById('screen'),0,0,160,160);
 return c.toDataURL()
}"""


class Files(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def translate_path(self, path):
        return str(PAGE) if path == '/Sehirler.html' else super().translate_path(path)


def run(page, url, single):
    page.set_default_timeout(90000)
    issues, requests = [], []
    page.on('pageerror', lambda e: issues.append(str(e)))
    page.on('response', lambda r: issues.append(r.url) if r.status >= 400 else None)
    page.on('request', lambda r: requests.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
    get = page.locator

    def goto(key):
        if page.url == 'about:blank':
            page.goto(url+'#'+key)
        else:
            page.evaluate("""key=>new Promise(done=>{
             addEventListener('hashchange',()=>done(),{once:true});location.hash=key
            })""", key)
        page.wait_for_function("()=>['yes','error'].includes(document.body.dataset.ready)")
        assert get('body').get_attribute('data-ready') == 'yes', get('#error').inner_text()
        assert not issues, issues

    def state(value):
        get('#motion[data-state="'+value+'"]').wait_for(state='visible')

    def toggle(value):
        get('#motionToggle').click()
        state(value)

    def save(button, filename):
        with page.expect_download() as event:
            get(button).click()
        result = event.value
        assert result.suggested_filename == filename
        data = result.path().read_bytes()
        result.delete()
        magic, version, size, length = unpack_from('<4sIII', data)
        assert (magic, version, size) == (b'glTF', 2, len(data))
        return json.loads(data[20:20+length])

    def still():
        frame = page.evaluate(FRAME)
        page.wait_for_timeout(400)
        assert page.evaluate(FRAME) == frame

    def face():
        before = page.evaluate(FRAME)
        get('#motionFace').click()
        get('#motionFace[aria-pressed=true][aria-busy=false]').wait_for()
        assert page.evaluate(FRAME) != before
        state('paused')
        still()

    goto('a=farmer')
    state('paused')
    assert not any('/Hareket/Paket/' in r for r in requests)
    assert get('#motionClip').input_value() == 'idle'
    if single:
        face()
        get('#motionFace').click()
    else:
        # Eksik hareket dosyası sabit modeli veya diğer sayfaları bozmamalı.
        page.route('**/Hareket/Paket/farmer.js', lambda r: r.fulfill(body='void 0', content_type='text/javascript'), times=1)
        toggle('error')
        assert get('body').get_attribute('data-ready') == 'yes'
    toggle('playing')
    get('#motionClip').select_option('walk')
    page.wait_for_function('frame=>('+FRAME+')()!==frame', arg=page.evaluate(FRAME))
    toggle('paused')
    still()
    animated = save('[data-motionfile]', 'farmer-hareket.glb')
    clips = get('#motionClip option').evaluate_all('options=>options.map(o=>o.value)')
    assert set(clips) == {a['name'] for a in animated['animations']}
    assert len(animated['skins'][0]['joints']) > 10
    static = save('#save', 'farmer-tripo.glb')
    assert not static.get('skins') and not static.get('animations')
    assert not issues, issues
    print('Tekil model, değişen ve duran kareler, iki GLB ·', ', '.join(clips), flush=True)
    if single:
        assert [r for r in requests if r.split('#')[0] != url] == [], requests
        return

    face()
    assert get('#motionClip').input_value() == 'walk'
    get('#where').select_option('sogut')
    get('[data-locate=farmer]').click()
    get('body[data-mode=s][data-ready=yes]').wait_for()
    state('paused')
    assert get('#motionFace').is_hidden()
    assert get('#peek [data-model]').get_attribute('data-model') == 'farmer'
    assert get('#motionClip').input_value() == 'idle'

    # Geç ulaşan bir istek, değiştirilen görünümü yeniden oynatmamalı.
    late = []
    page.route('**/Hareket/Paket/archer.js', lambda r: late.append(r), times=1)
    goto('a=archer')
    toggle('loading')
    goto('a=archer&variant=local')
    with page.expect_event('requestfinished', predicate=lambda r: '/Hareket/Paket/archer.js' in r.url):
        late[0].continue_()
    still()
    assert get('#motion').is_hidden()

    # Bir okçu oynarken öteki örnekler aynı yerleşim grubunda kalır.
    goto('s=pelekanon&target=archer')
    toggle('playing')
    get('#motionClip').select_option('run')
    get('[data-time=night]').click()
    get('[data-tool=plus]').click()
    assert get('#motionClip').input_value() == 'run'
    box = get('#screen').bounding_box()
    before = get('#peek [data-focus]').get_attribute('data-focus')
    page.mouse.click(box['x']+box['width']/2, box['y']+box['height']/2)
    assert get('#peek [data-focus]').get_attribute('data-focus') == before
    scene = save('#save', 'sahne-pelekanon.glb')
    assert not scene.get('skins') and not scene.get('animations')
    positions = next(n['extras']['placements'] for n in scene['nodes'] if 'placements' in n.get('extras', {}))
    ids = {p['id'] for p in positions if p['asset'] == 'archer'}
    assert before in ids and len(ids) > 1
    assert any(set(n.get('extras', {}).get('placementIds', ())) == ids and
               'EXT_mesh_gpu_instancing' in n['extensions'] for n in scene['nodes'])
    get('[data-tool=home]').click()
    state('far')
    still()
    print('Geç gelen hareket, gece, yakın çekim, seçim ve sabit sahne ·', len(ids), 'okçu', flush=True)
    page.set_viewport_size({'width': 390, 'height': 844})
    goto('s=sogut&target=farmer')
    state('paused')
    for w, h in [(390, 844), (667, 375), (1280, 820)]:
        page.set_viewport_size({'width': w, 'height': h})
        collisions = page.evaluate("""()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
         const buttons=['motion','peek','tools','full','hide','times','focusTag'].map(id=>document.getElementById(id));
         const hits=[];
         for(const item of buttons)for(const other of buttons)if(item!==other){
          const a=item.getBoundingClientRect(),b=other.getBoundingClientRect();
          if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)hits.push([item.id,other.id])
         }
         resolve(hits)
        })))""")
        assert not collisions, (w, h, collisions)
    assert not issues, issues
    print('Dikey telefon, yatay telefon ve masaüstünde kumandalar açık.')


if __name__ == '__main__':
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('--sayfa', type=Path, default=PAGE)
    cli.add_argument('--tek', action='store_true')
    cli.add_argument('--webgl', action='store_true')
    args = cli.parse_args()
    PAGE = args.sayfa.resolve(strict=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Files, directory=str(ART))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            flag = '--enable-unsafe-swiftshader' if args.webgl else '--disable-webgl'
            browser = pw.chromium.launch(executable_path=which('chromium'), args=[flag])
            try:
                view = browser.new_page(locale='tr-TR', viewport={'width': 1200, 'height': 800}, reduced_motion='reduce')
                run(view, f'http://127.0.0.1:{server.server_port}/Sehirler.html', args.tek)
            finally:
                browser.close()
                server.shutdown()
