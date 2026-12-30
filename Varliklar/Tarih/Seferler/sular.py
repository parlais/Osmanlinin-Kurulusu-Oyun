"""Bölge görünümünde seçilmiş iç sular. Python 3 ve Shapely 2 gerekir.
Kıyı ve akış geometrileri çağdaştır. Baraj gölleri ile modern kanallar seçilmedi.
OSM girdi anına bağlı olarak yeniden indirme farklı sonuç verebilir.
"""
from hashlib import sha256
import json
from pathlib import Path
from sys import argv
from urllib.parse import urlencode
from urllib.request import urlopen, Request

from shapely import get_parts, make_valid
from shapely.geometry import LineString, MultiLineString, Polygon, shape, box
from shapely.ops import linemerge, polygonize

ROOT = Path(__file__).parent
NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_'
HASH = {
    'lakes': '2d036f53dedec578001c5c30c2959ee7d4eebc1306900fa4367c49929ec8f2d9',
    'rivers_lake_centerlines': 'bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a'
}
LAKES = {0:'Eğirdir', 1:'Beyşehir', 561:'Balaton', 576:'Taberiye', 588:'Sevan', 604:'İşkodra',
         641:'Dinyester Limanı', 665:'Ohri', 752:'Prespa', 753:'Küçük Prespa', 1297:'Lut',
         1298:'Urmiye', 1302:'Tuz', 1303:'Van', 1305:'Lut'}
RIVERS = {72:'Ceyhan', 75:'Simav', 78:'Kelkit', 85:'Karasu', 166:'Drin', 168:'Boyana', 187:'Dinyeper',
          188:'Dinyeper', 193:'Dicle', 209:'Dicle', 300:'Reşid kolu', 312:'Mur', 315:'Dimyat kolu',
          337:'Şeria', 338:'Şeria', 342:'Dinyester', 343:'Dinyester', 389:'Tuna', 423:'Don', 424:'Don',
          527:'Tisa', 566:'Tuna', 665:'Büyük Morava', 666:'Meriç', 710:'Kızılırmak', 719:'Kili kolu',
          724:'Sava', 730:'Hızırilyas kolu', 732:'Nil', 743:'Sulina kolu', 766:'Borcea', 793:'Prut',
          796:'Kuban', 880:'Fırat', 931:'Fırat', 932:'Fırat', 956:'Güney Bug', 1019:'Fırat', 1020:'Fırat',
          1048:'Olt', 1050:'Morava', 1083:'Kura', 1084:'Kura', 1221:'Büyük Menderes', 1222:'İnce Karasu',
          1226:'Mureş', 1227:'Drina', 1273:'Aras', 1315:'Şattülarap', 1368:'Murat', 1369:'Murat', 1454:'Drava'}
OSM = {
    'marmara':'way(id:19786571,492757813,852912181);rel(id:395698,1273044,1319095,1761470,1869452,2296756,12914685,17045554);',
    'irmaklar':'rel(id:1272910,16915457,1236869,1274824,11670815,17386434);'
}

def data(path, url, digest=None):
    if not path.exists():
        req = Request(url, headers={'User-Agent':'BeyliktenCihana offline geographic atlas 1.0'})
        buf = urlopen(req, timeout=90).read()
        json.loads(buf)
        path.write_bytes(buf)
    buf = path.read_bytes()
    if digest and sha256(buf).hexdigest() != digest:
        raise ValueError('Natural Earth sürümü değişti. Kayıt numaralarını doğrulayın.')
    return json.loads(buf)

def coords(points):
    return [[round(y, 5),round(x, 5)] for x,y in points]

def osmline(record):
    return [(p['lon'],p['lat']) for p in record['geometry']]

def build(cache):
    lakes, rivers, dates = [], [], {}
    def lake(name, source, geom, tolerance=.003):
        for p in get_parts(make_valid(geom).simplify(tolerance,preserve_topology=True)):
            if p.geom_type!='Polygon' or p.area < .00005:
                continue
            rings = [coords(list(p.exterior.coords)[:-1])]
            rings += [coords(list(h.coords)[:-1]) for h in p.interiors if h.envelope.area > .00005]
            lakes.append([name,source,rings])
    def river(name, source, geom, tolerance=.008):
        paths = [coords(p.coords) for p in get_parts(geom.simplify(tolerance)) if p.geom_type=='LineString' and p.length>.007]
        if paths:
            rivers.append([name,source,paths])
    for name, table in [('lakes',LAKES),('rivers_lake_centerlines',RIVERS)]:
        rows = data(cache/(name+'.geojson'),NE+name+'.geojson',HASH[name])['features']
        for i, label in table.items():
            entry = rows[i]
            geom = shape(entry['geometry'])
            source = 'NE5.1.2/'+name+'/'+str(i)
            if name=='lakes':
                assert entry['properties']['featurecla'] in ['Lake','Alkaline Lake']
                lake(label,source,geom)
            else:
                river(label,source,geom.intersection(box(8,23,57,54)))
    for key, query in OSM.items():
        url = 'https://overpass-api.de/api/interpreter?'+urlencode({'data':'[out:json][timeout:60];('+query+');out geom;'})
        packet = data(cache/(key+'.json'),url)
        dates[key] = packet['osm3s']['timestamp_osm_base']
        for e in sorted(packet['elements'],key=lambda r:r['id']):
            if str(e['id']) not in query:
                continue
            name = e['tags']['name']
            source = e['type']+'/'+str(e['id'])
            def lines(role):
                return [LineString(osmline(m)) for m in e['members'] if m['type']=='way' and m['role']==role]
            if e['type']=='way':
                lake(name,source,Polygon(osmline(e)),.0018)
            elif e['tags'].get('waterway')=='river' or e['tags'].get('type')=='waterway':
                river(name,source,linemerge(MultiLineString(lines('main_stream'))),.0025)
            else:
                outer = list(polygonize(lines('outer')))
                assert outer, name
                for p in outer:
                    for h in polygonize(lines('inner')):
                        p = p.difference(h)
                    lake(name,source,p,.0018)
    assert len({q[1] for q in lakes})==len(LAKES)+13
    assert len({q[1] for q in rivers})==len(RIVERS)+4
    return {'dates':dates,'lakes':lakes,'rivers':rivers}

if __name__=='__main__':
    cache = Path(argv[1])
    cache.mkdir(parents=True,exist_ok=True)
    out = build(cache)
    (ROOT/'sular.json').write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False)+'\n')
    print(len(out['lakes']),'göl parçası,',len(out['rivers']),'akarsu kaydı')
