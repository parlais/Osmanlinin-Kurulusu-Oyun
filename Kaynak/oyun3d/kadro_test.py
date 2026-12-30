"""Oyun içi görevli, GLB, yerel karşılaştırma ve dar ekran doğrulaması."""
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
import json
from shutil import which
from struct import unpack_from
from threading import Thread

from playwright.sync_api import sync_playwright
from oynanis_test import ROOT, GAME, Silent


def test(browser, url):
    p = browser.new_page(viewport={'width': 1180, 'height': 802}, locale='tr-TR')
    p.set_default_timeout(95000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append(str(r.status)+' '+r.url[:160])
         if r.status >= 400 and not r.url.endswith('/favicon.ico') else None)
    js = p.evaluate
    p.goto(url + GAME)
    p.locator('#land3d[data-cargo="ready"]').wait_for(state='attached')
    before = js("JSON.stringify([S.food,S.gold,S.troops,S.hero,S.xp])")
    keys = js("Object.keys(roster)")
    models = js("[...document.querySelectorAll('[data-piece]')].map(o=>o.dataset.piece)")
    assert len(set(models)) == len(models)
    assert {'porter','farmer','stall','barrel','sacks','saddle','basket','crate','cloth','amphora'} <= set(models)
    assert {'student','archer','guard','chest'} <= set(models)
    assert set(keys)=={'ayse','ali','selma','sinan','mihal','akca','konur'}
    assert set(keys) <= set(models)
    for i, key in enumerate(keys):
        p.set_viewport_size({'width': 360 if i % 2 else 1180, 'height': 785})
        js("index=>inspectRole(index)", i)
        p.locator('#heroCanvas[data-model="tripo"] canvas').wait_for()
        p.locator('#magnifyRole').click()
        assert p.locator('#magnifyRole').get_attribute('aria-pressed') == 'true'
        p.locator('#seeReference').click()
        assert p.locator('#portraitRef').is_visible()
        assert js("getComputedStyle(document.getElementById('portraitRef')).backgroundImage.includes('image/webp')")
        p.locator('#seeReference').click()
        assert js("document.documentElement.scrollWidth <= innerWidth+1")
        with p.expect_download() as event:
            p.locator('#modalBody .exportGLB').click()
        result = event.value
        raw = result.path().read_bytes()
        assert result.suggested_filename.endswith('.glb')
        assert raw == b64decode(p.locator(f'script[data-piece="{key}"]').text_content(),validate=True)
        magic, ver, size, n = unpack_from('<4sIII', raw)
        assert (magic, ver, size) == (b'glTF', 2, len(raw))
        asset = json.loads(raw[20:20+n])
        assert len(asset['images']) == 3 and all('uri' not in im for im in asset['images'])
        assert any(o.get('extras',{}).get('asset') == key for o in asset['nodes'])
        result.delete()
        if key == 'mihal':
            p.locator('.uploadTest summary').click()
            p.locator('#fromDisk').set_input_files(ROOT/'Varliklar/GLB/mihal.glb')
            p.locator('#heroCanvas[data-model="local"] canvas').wait_for()
            assert js("walk3.hasOwn('mihal')")
            p.locator('#restoreLocal').click()
            p.locator('#heroCanvas[data-model="tripo"] canvas').wait_for()
            assert not js("walk3.hasOwn('mihal')")
        js("closeModal()")
        print(key, len(raw), 'bayt · tam boy, yakın plan, çizim, GLB', flush=True)
    assert before == js("JSON.stringify([S.food,S.gold,S.troops,S.hero,S.xp])")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Silent, directory=str(ROOT))) as http:
        Thread(target=http.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
            try:
                test(b, f'http://127.0.0.1:{http.server_port}')
            finally:
                b.close()
                http.shutdown()
