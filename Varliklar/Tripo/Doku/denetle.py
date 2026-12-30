"""Gerçek ZIP dosyalarıyla çevrimdışı sahne seçimini ve 2K çıktıyı sına."""
from argparse import ArgumentParser
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import struct
import sys
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

TRIPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(TRIPO.parent/'Atolye'))
from duzenle import parse, view, maps


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def header(src):
    magic, version, size, length, tag = struct.unpack('<4sIII4s', src.read(20))
    assert magic == b'glTF' and version == 2 and tag == b'JSON' and size > length
    return json.loads(src.read(length))


def materials(doc):
    return {m['name'] for m in doc['materials'] if 'normalTexture' in m}


def match(scenes, models, plan, catalog):
    source = {}
    for key, row in catalog.items():
        with models.open(row['dosya']) as f:
            name, = materials(header(f))
            source[key] = name
    for scene in plan:
        with scenes.open(scene['file']) as f:
            doc = header(f)
        assert materials(doc) == {source[k] for k in scene['modeller']}, scene['file']
        assert scene['konum'] == sum('placementId' in n.get('extras', {}) for n in doc['nodes'])
    print(len(plan), 'sahne ve', len(source), 'modelin malzeme adları doğru.', flush=True)


def channels(doc, blob, mat):
    return [(i['mimeType'], sha256(view(doc, blob, i['bufferView'])).digest()) for i in maps(doc, mat)]


def compare(scenes, models, row, catalog, output):
    original, data = parse(scenes.read(row['file']))
    result, blob = parse(output.read_bytes())
    for k in ['scenes', 'nodes', 'meshes', 'accessors', 'materials', 'textures']:
        assert original[k] == result[k], k
    for acc in result['accessors']:
        i = acc['bufferView']
        assert view(original, data, i) == view(result, blob, i)
    expected = {}
    for key in row['modeller']:
        doc, raw = parse(models.read(catalog[key]['dosya']))
        mat, = (m for m in doc['materials'] if 'normalTexture' in m)
        expected[mat['name']] = channels(doc, raw, mat)
    for mat in result['materials']:
        if 'normalTexture' in mat:
            assert channels(result, blob, mat) == expected[mat['name']]


def run(scenes, models, names, app):
    with ZipFile(scenes) as a, ZipFile(models) as b:
        plan = json.loads(a.read('sahne-dizin.json'))['items']
        catalog = json.loads(b.read('Dizin.json'))
        match(a, b, plan, catalog)
        with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=app.parent)) as http, sync_playwright() as pw:
            Thread(target=http.serve_forever, daemon=True).start()
            browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
            try:
                page = browser.new_page(locale='tr-TR')
                url = f'http://127.0.0.1:{http.server_port}/{app.name}'
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('request', lambda r: errors.append(r.url[:80]) if r.url != url and
                        not r.url.startswith(('data:', 'blob:')) else None)
                page.set_default_timeout(120000)
                page.goto(url)
                page.context.set_offline(True)
                page.set_input_files('#scenes', models)
                page.locator('#scenesBox.error').wait_for()
                assert page.locator('#build').is_disabled()
                page.set_input_files('#scenes', scenes)
                page.set_input_files('#models', models)
                page.locator('#build:enabled').wait_for()
                assert page.locator('#choice option').count() == len(plan)
                counts = page.evaluate('''()=>Array.from(choice.options,(_,i)=>{
                    choice.selectedIndex=i;choice.dispatchEvent(new Event('change'));
                    return document.querySelectorAll('#thumbs figure').length
                })''')
                assert counts == [len(r['modeller']) for r in plan]
                for w, h in ((1280, 856), (820, 730), (380, 820), (320, 620)):
                    page.set_viewport_size(dict(width=w, height=h))
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                for name in names:
                    row, = (r for r in plan if r['file'] == 'sahne-'+name+'.glb')
                    page.select_option('#choice', row['file'])
                    assert page.locator('#result').is_hidden()
                    page.click('#build')
                    page.locator('#result:visible,#state.bad').wait_for()
                    assert not page.locator('#state.bad').count(), page.locator('#state').inner_text()
                    with page.expect_download() as dl:
                        page.click('#result')
                    compare(a, b, row, catalog, dl.value.path())
                    dl.value.delete()
                    print(page.locator('#state').inner_text(), flush=True)
                assert not errors, errors
            finally:
                browser.close()
                http.shutdown()


if __name__ == '__main__':
    arg = ArgumentParser(description=__doc__)
    arg.add_argument('sahneler', type=Path)
    arg.add_argument('modeller', type=Path)
    arg.add_argument('--yer', nargs='+', default=['sogut', 'halic', 'ridaniye'])
    arg.add_argument('--sayfa', type=Path, default=TRIPO/'Sahne-Dokulari.html')
    opts = arg.parse_args()
    run(opts.sahneler, opts.modeller, opts.yer, opts.sayfa)
