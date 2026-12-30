"""Tek dosya seferde iskelet, klipler, harita ve yerel GLB geçişleri.

Python Playwright ve Chromium gerekir. Başka bir derlemeyi sınamak için
python3 hareket_test.py --dosya /yol/Sogut-ve-Bursa.html kullanılabilir.
"""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from struct import unpack_from
from threading import Thread
from urllib.parse import quote

from playwright.sync_api import sync_playwright
from oynanis_test import ROOT, Silent


def test(browser, url):
    p = browser.new_page(viewport={'width': 360, 'height': 802}, locale='tr-TR')
    p.set_default_timeout(95000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('request', lambda r: errors.append(r.url[:140])
         if r.url != url and not r.url.startswith(('blob:', 'data:')) else None)
    js = p.evaluate
    p.goto(url)
    p.locator('#land3d[data-cargo="ready"]').wait_for(state='attached')
    js('paused=true')
    start = js('JSON.stringify(S)')
    roles = js('Object.keys(roster)')
    places = dict(market='student', barn='farmer', forge='porter', drill='archer', inn='guard')
    packed = js("Array.from(document.querySelectorAll('script[data-motion]'),e=>e.dataset.motion)")
    assert len(packed) == len(set(packed))
    assert set(packed) == set(roles + list(places.values())), packed

    def visible(key):
        p.locator(f'#land3d[data-live~="{key}"]').wait_for(state='attached')

    def still():
        p.locator('#land3d[data-live=""]').wait_for(state='attached')

    js("walk3.zoomMap('caravan')")
    visible('porter')
    visible('farmer')
    assert js("""()=>{
        const canvas=$('land3d'),before=canvas.toDataURL()
        walk3.frame(S,anim+.2,true)
        return canvas.toDataURL()!==before
    }""")
    p.emulate_media(reduced_motion='reduce')
    still()
    p.emulate_media(reduced_motion='no-preference')
    visible('farmer')
    js("walk3.zoomMap('restore')")
    still()
    # Sahneye geçici bir durum göster. Ekonomi, kayıt ve görevler sabit kalmalı.
    js('''types=>walk3.frame({...S,plots:types.map(type=>({type,lv:1}))},anim,true)''',
       list(places))
    for i, key in enumerate(places.values()):
        js('i=>walk3.near(plots[i],3.5)', i)
        visible(key)
    js("walk3.frame({...S,hero:'ayse'},anim,true);walk3.near([425,617],3.5)")
    visible('ayse')
    print('Kervan durağı, beş yapı, görevli ve hareket azaltma doğrulandı.', flush=True)

    panel = p.locator('#heroCanvas')
    chooser = p.locator('#heroAction')
    toggle = p.locator('#roleMotion button')

    def pose():
        return js("document.querySelector('#heroCanvas canvas').toDataURL()")

    for i, key in enumerate(roles):
        p.set_viewport_size({'width': 320 if i % 2 == 0 else 1180, 'height': 750})
        js('i=>inspectRole(i)', i)
        chooser.wait_for()
        assert panel.get_attribute('data-model') == 'tripo'
        assert js("document.documentElement.scrollWidth<=innerWidth+1 && $('dialog').scrollWidth<=$('dialog').clientWidth+1")
        assert js("$('roleMotion').scrollWidth<=$('roleMotion').clientWidth+1")
        actions = chooser.evaluate('s=>Array.from(s.options,o=>o.value).filter(Boolean)')
        assert {'idle','walk','run'} <= set(actions)
        assert panel.get_attribute('data-clip') in actions
        toggle.click()
        assert toggle.inner_text() == 'Oynat'
        chooser.select_option('walk')
        assert panel.get_attribute('data-clip') == 'walk'
        if key == 'ayse':
            frozen = pose()
            js('()=>new Promise(resolve=>setTimeout(resolve,450))')
            assert pose() == frozen
            p.locator('#rotatebar button').first.click()
            assert pose() != frozen
            js("window.frozen=document.querySelector('#heroCanvas canvas').toDataURL()")
            toggle.click()
            p.wait_for_function("document.querySelector('#heroCanvas canvas').toDataURL()!==window.frozen")
            js('delete window.frozen')
            p.locator('#seeReference').click()
            assert chooser.is_hidden()
            p.locator('#seeReference').click()
            p.locator('.uploadTest summary').click()
            p.locator('#fromDisk').set_input_files(ROOT/'Varliklar/GLB/ayse.glb')
            p.locator('#heroCanvas[data-model="local"]').wait_for()
            assert chooser.is_hidden() and p.locator('#animatedGLB').is_hidden()
            p.locator('#land3d[data-live~="ayse"]').wait_for(state='detached')
            p.locator('#restoreLocal').click()
            chooser.wait_for()
            visible('ayse')
        with p.expect_download() as event:
            p.locator('#animatedGLB').click()
        download = event.value
        raw = download.path().read_bytes()
        assert raw == b64decode(p.locator(f'script[data-motion="{key}"]').text_content(), validate=True)
        magic, version, size, count = unpack_from('<4sIII', raw)
        assert (magic, version, size) == (b'glTF', 2, len(raw))
        asset = json.loads(raw[20:20+count])
        assert asset['skins'][0]['joints']
        assert {a['name'] for a in asset['animations']} == set(actions)
        download.delete()
        js('closeModal()')
        print(key, len(actions), 'klip ve iskeletli GLB', flush=True)
    # Geç gelen bir yükleme hanedan görünümünü değiştirmemeli.
    js("inspectRole(0);inspectRole(1);rulerStudy('osman')")
    p.locator('#heroCanvas.royalStudio canvas').wait_for()
    assert not panel.get_attribute('data-clip') and not chooser.count()
    js("closeModal();walk3.frame(S,anim,true);walk3.zoomMap('restore')")
    still()
    assert js('JSON.stringify(S)') == start
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--dosya', type=Path, default=Path(__file__).with_name('Sogut-ve-Bursa.html'))
    game = parser.parse_args().dosya.resolve(strict=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Silent, directory=str(game.parent))) as http:
        Thread(target=http.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
            try:
                test(b, f'http://127.0.0.1:{http.server_port}/'+quote(game.name))
            finally:
                b.close()
                http.shutdown()
