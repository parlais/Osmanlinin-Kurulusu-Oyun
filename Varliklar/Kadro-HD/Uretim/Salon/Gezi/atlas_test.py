"""Üretilen atlasın görünüm, merkez, tarih, kaynak ve bütün durak bağlantılarını denetle.
python3 -B atlas_test.py <oyun-deposu> <atlas.json>
"""
import argparse,json
from pathlib import Path
from collections import Counter
from urllib.parse import parse_qsl,urlsplit

def read(path):return json.loads(path.read_bytes())

def test(repo,file):
    root=repo/'Varliklar/Tarih'
    data=read(file)
    cities={c['id']:c for c in data['cities']}
    assert len(cities)==len(data['cities'])==71
    assert set(cities)=={p.stem for p in (root/'Sehirler').glob('*.json')}
    count=Counter();routes=set();accuracy=Counter();spans=[]
    for cid,c in cities.items():
        raw=read(root/'Sehirler'/(cid+'.json'))
        grid=read(root/'Yukseklik'/(cid+'.json'))
        assert c['center']==raw['center']==grid['center']
        assert c['name']==raw['name'] and c['note']==raw['note']
        epochs={e['year']:e for e in raw['epochs']}
        assert c['preferred'] in epochs
        src={s['id']:{k:s[k] for k in ('title','url','note')} for s in raw['sources']}
        assert src==c['sources']
        count['sources']+=len(src)
        places={p['id']:p for p in raw['places']}
        assert set(c['places'])==set(places)
        for pid,p in c['places'].items():
            assert all(p[k]==places[pid].get(k) for k in ('id','name','note','point','accuracy','sources','model','from','to'))
            assert set(p['sources'])<=src.keys()
            count['places']+=1
            count['modeled']+=int(bool(p['model']))
            accuracy[p['accuracy']]+=1
        found=set()
        for view in c['views']:
            y=view['year'];is_near=view['inset'];section=raw['inset'] if is_near else raw
            assert y in epochs
            assert view['center']==section['center']
            if is_near:assert grid['inset']['center']==section['center'] and view['note']==section['note']
            ref=section if is_near else epochs[y]
            assert view['label']==ref['label'] and view['focus']==ref['focus']
            assert view['scene']==epochs[y]['scene']
            allowed=set(section['places']) if is_near else set(places)
            expected={pid for pid,p in places.items() if pid in allowed
                      and (p['from'] is None or p['from']<=y)
                      and (p['to'] is None or p['to']>y)}
            assert set(view['links'])==expected and view['focus'] in expected
            found.update(expected)
            count['views']+=1
            count['insets' if is_near else 'epochs']+=1
            count['links']+=len(expected)
            for pid,url in [(None,view['url']),*view['links'].items()]:
                u=urlsplit(url)
                assert u.path=='Sehirler.html' and not (u.netloc or u.scheme or u.query)
                params=parse_qsl(u.fragment,strict_parsing=True,keep_blank_values=True)
                required={'h':cid,'y':str(y),'maket':'1'}
                if is_near:required['inset']='1'
                if pid:required.update(spot=pid,gaze='1')
                assert len(params)==len(required) and dict(params)==required
                assert url not in routes
                routes.add(url)
            spans.append((y,cid,len(expected)))
        assert found==set(places)
    count['cities']=len(cities)
    assert dict(accuracy)==data['stats']['accuracy']
    assert all(data['stats'][k]==v for k,v in count.items())
    assert count['epochs']==188 and count['views']==190 and count['links']==1998
    ist={v['year']:v['links'] for v in cities['istanbul']['views']}
    assert 'zincir' in ist[1453] and 'zincir' not in ist[1453.5] and 'atmeydani' in ist[1453.5]
    assert 'suleyman-insa' in ist[1550] and 'suleyman' in ist[1557] and 'suleyman-insa' not in ist[1557]
    print('Doğrulandı',dict(count),dict(accuracy))
    print('Bağlantı',len(routes),'yıl aralığı',min(spans)[0],max(spans)[0])

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('repo',type=Path)
    p.add_argument('atlas',type=Path)
    args=p.parse_args()
    test(args.repo,args.atlas)
