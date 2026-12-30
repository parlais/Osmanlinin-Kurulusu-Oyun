"""Birleşik GLB'lerin içinden nihai yerleşim tablosunu çıkar."""
import csv
import io
import json
from math import cos, sin, degrees, isfinite, hypot
from struct import unpack_from


def rows(data, catalog):
    doc = json.loads(data[20:20+unpack_from('<I', data, 12)[0]])
    nodes = [node.get('extras', {}) for node in doc['nodes']]
    layout, = (e for e in nodes if 'placements' in e and 'sceneId' in e)
    scene = layout['sceneId']
    mission, = (m for m in catalog['scenes'] if m['scene'] == scene)
    assets = {a['id']:a for a in catalog['collection']}
    places = layout['placements']
    ids = {e['id'] for e in places}
    links = set()
    for node, info in zip(doc['nodes'], nodes):
        if 'placementIds' not in info:
            continue
        names = info['placementIds']
        refs = node['extensions']['EXT_mesh_gpu_instancing']['attributes']
        if any(doc['accessors'][i]['count'] != len(names) for i in refs.values()):
            raise ValueError(f'{scene} örnek sayısı ile yerleşim kayıtları farklı.')
        links.update(names)
    if len(ids)!=len(places) or ids!=links or not ids or layout['unitMeters']!=1:
        raise ValueError(f'{scene} yerleşim kimlikleri eşleşmiyor {ids ^ links}')
    for e in places:
        key = e['asset']
        asset = assets[key]
        studio = e['variant']=='tripo'
        level = e['level']
        files = [r for r in asset['files'] if (r['label']=='Tripo')==studio]
        model = files[level-1]['path']
        support = e.get('support', '')
        if support and support not in ids:
            raise ValueError(f'{scene} eksik dayanak {support}')
        a = e['matrix']
        if len(a)!=16 or not all(map(isfinite,a)):
            raise ValueError(f'{scene} geçersiz matris {key}')
        x,y,z = a[12:15]
        sx,sy,sz = (hypot(*a[i:i+3]) for i in (0,4,8))
        yaw=e['yaw']
        c,s=cos(yaw),sin(yaw)
        expected = [c*sx,0,-s*sx,0, 0,sy,0,0, s*sz,0,c*sz,0, x,y,z,1]
        if min(sx,sy,sz)<=0 or any(abs(u-v)>1e-6 for u,v in zip(expected,a)):
            raise ValueError(f'{scene} dönüşüm kaybı {key}')
        yield [mission['id'],mission['name'],scene,e['id'],key,asset['name'],
               e['variant'],level,e['group'],e['layer'],support,int(e['outer']),
               int(e['landmark']),e.get('original',''),
               *(round(n,7) for n in (x,y,z,degrees(yaw),sx,sy,sz)),model,
               'Varliklar/Sehirler.html#s='+scene+'&focus='+e['id']]


def placement_csv(folder, items, catalog):
    table = io.StringIO(newline='')
    writer = csv.writer(table)
    writer.writerow(['Bölüm','Başlık','Sahne','Konum','Varlık','Ad','Sürüm','Kademe',
                     'Grup','Katman','Dayanak','Çeper','Anıt','İlk model',
                     'X (m)','Y (m)','Z (m)','Y dönüşü (°)','Ölçek X','Ölçek Y','Ölçek Z',
                     'Katalog yolu','Atölye bağlantısı'])
    for item in items:
        data = (folder/item['file']).read_bytes()
        writer.writerows(rows(data,catalog))
    return table.getvalue().encode('utf-8-sig')
