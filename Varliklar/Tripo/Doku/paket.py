"""Yerel sahne doku aracını bağımsız bir HTML'ye derle."""
import argparse
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parents[1]
TARGET = HERE.parent / 'Sahne-Dokulari.html'


def build():
    packed = (HERE.parent / 'Secim.html').read_bytes()
    rows = json.loads(packed.split(b'<script id="catalog" type="application/json">')[1].split(b'</script>')[0])
    views = {r['id']: r for r in rows['models']}
    data = json.loads((ASSETS / 'Plan/katalog.json').read_bytes())
    models = {}
    for r in data['collection']:
        v = next((f for f in r['files'] if f['label'] == 'Tripo'), None)
        if not v:
            continue
        key = r['id']
        group = 'Karakterler' if r['category'] == 'kadro' else 'Nesneler'
        thumb = views[key]
        assert thumb['glb'] == Path(v['path']).name and thumb['triangles'] == v['triangles']
        models[key] = dict(name=r['name'], file=group + '/' + thumb['glb'], bytes=v['bytes'],
                           sha=v['sha256'], image=thumb['images'][1], person=thumb['person'])
    if set(views) != set(models):
        raise ValueError('Varlık seçkisi eski. Önce Galeri/galeri.py ile yenileyin.')
    source = (ASSETS / 'Atolye/studio.mjs').read_text(encoding='utf-8')
    values = {
        'CATALOG': json.dumps(models, ensure_ascii=False, separators=(',', ':')).replace('<',r'\u003c'),
        'STUDIO': source.replace('export function ', 'function '),
        'ZIP': (HERE / 'zip.js').read_text(encoding='utf-8'),
        'SCRIPT': (HERE / 'arac.js').read_text(encoding='utf-8')
    }
    text = (HERE / 'arac.tpl').read_text(encoding='utf-8')
    for token, value in values.items():
        tag = '<!--' + token + '-->'
        assert text.count(tag) == 1 and '</script' not in value.lower()
        text = text.replace(tag, value)
    return text.encode('utf-8')


def main():
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument('--kontrol', action='store_true')
    opt = arg.parse_args()
    payload = build()
    if opt.kontrol:
        if not TARGET.is_file() or TARGET.read_bytes() != payload:
            arg.error('Doku aracını Tripo/Doku/paket.py ile güncelleyin.')
    else:
        tmp = TARGET.with_suffix('.html.part')
        tmp.write_bytes(payload)
        tmp.replace(TARGET)
    print(TARGET.name, f'{len(payload)/2**20:.1f} MiB')


if __name__ == '__main__':
    main()
