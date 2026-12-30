"""Konum dayanağı olan yapıların güncel dış çizgilerini OSM'den alır.

Ağ yalnız bu yenileme adımı içindir. Harita, paketlenmiş sayılardan çizilir.
19–21. yüzyıl onarımları içerebilen sınırlar tarihî yapının alanı sayılmaz.
"""
from argparse import ArgumentParser
from collections import defaultdict
from hashlib import sha256
import json
from math import cos, hypot, radians
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
ENDPOINT = 'https://overpass-api.de/api/interpreter?'
CREDIT = '© OpenStreetMap katkıcıları, ODbL 1.0 · https://www.openstreetmap.org/copyright'


def subjects(ids=None):
    groups = defaultdict(set)
    for path in sorted((ROOT/'Sehirler').glob('*.json')):
        if ids and path.stem not in ids:
            continue
        city = json.loads(path.read_text(encoding='utf8'))
        for place in city['places']:
            key = place.get('osm')
            if not key or place['accuracy'] != 'konum':
                continue
            kind, value = key.split('/')
            if kind in ('way','relation') and value.isdigit():
                groups[kind].add(int(value))
    return groups


def read_rows(groups, cache):
    for kind, ids in sorted(groups.items()):
        ids = sorted(ids)
        for i in range(0,len(ids),40):
            part = ','.join(map(str,ids[i:i+40]))
            query = f'[out:json][timeout:45];{kind}(id:{part});out geom;'
            dest = cache / ('iz-' + sha256(query.encode()).hexdigest()[:12] + '.json') if cache else None
            if dest and dest.exists():
                data = json.loads(dest.read_bytes())
            else:
                req = Request(ENDPOINT+urlencode({'data':query}),
                              headers={'User-Agent':'BeyliktenCihana/1.0 (historic buildings)'})
                with urlopen(req, timeout=90) as response:
                    data = json.load(response)
                if data.get('remark'):
                    raise RuntimeError(data['remark'])
                if dest:
                    dest.parent.mkdir(exist_ok=True,parents=True)
                    dest.write_text(json.dumps(data),encoding='utf8')
            yield from data['elements']


def pieces(obj):
    members = [obj] if obj['type']=='way' else obj.get('members',[])
    for s in members:
        if s['type']!='way' or s.get('role','') not in ('outer',''):
            continue
        geom = s.get('geometry') or []
        if len(geom)<2 or not all(geom):
            continue
        pts = []
        for p in geom:
            pair = [round(p['lat'],7),round(p['lon'],7)]
            if not pts or pair != pts[-1]:
                pts.append(pair)
        if len(pts)>1:
            yield pts


def diameter(lines):
    # Sadece görünen dış çizginin uzun uçları arasındaki yatay açıklık.
    pts = [p for line in lines for p in line]
    if not pts:
        return 0
    k = 111320*cos(radians(pts[0][0]))
    return max(hypot((a-c)*111120,(b-d)*k) for a,b in pts for c,d in pts)


def write(cache, add=None):
    target = ROOT/'izler.json'
    recorded = json.loads(target.read_text(encoding='utf8'))['footprints'] if add and target.exists() else {}
    if add:
        missing = set(add) - {p.stem for p in (ROOT/'Sehirler').glob('*.json')}
        if missing:
            raise ValueError('Şehir bulunamadı. '+', '.join(sorted(missing)))
    for obj in read_rows(subjects(add),cache):
        tags = obj.get('tags',{})
        key = obj['type']+'/'+str(obj['id'])
        lines = list(pieces(obj))
        if not lines or sum(map(len,lines))>1100:
            continue
        if (tags.get('type') in ('site','route','boundary') or
            tags.get('boundary') or tags.get('natural') or tags.get('landuse') or
            tags.get('highway') or tags.get('leisure') in ('park','garden')):
            continue
        if not (tags.get('building') or tags.get('historic') in ('castle','city_gate','tower','fort','ruins','tomb','cistern','wall')
                or tags.get('man_made') in ('bridge','tower')):
            continue
        meters = round(diameter(lines))
        if not 3<=meters<=540:
            continue
        print(key,meters,tags.get('name',''),flush=True)
        recorded[key] = {'span':meters,'lines':lines}
    # Bir im yaklaşık konuma taşındığında eski bina izi eklemeli
    # yenilemede de temizlenmeli. Başka bir kent izi kullanıyor olabilir.
    active = {f'{kind}/{key}' for kind, ids in subjects().items() for key in ids}
    result = {'credit':CREDIT,'footprints':{key:recorded[key] for key in sorted(recorded.keys() & active)}}
    target.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
    print(len(result['footprints']),'konum izi')


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--cache',type=Path,help='Overpass girdilerinin saklanacağı yer')
    parser.add_argument('--ekle',nargs='+',help='Yalnız bu kentlere ait güncel izleri ortak dosyaya ekle.')
    args=parser.parse_args()
    write(args.cache,args.ekle)
