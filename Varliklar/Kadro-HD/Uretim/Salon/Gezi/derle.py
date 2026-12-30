"""Teslim rehberini çevrimdışı verilerden üret. Oyun ve karakter dosyaları salt okunur."""
import argparse
import base64
from pathlib import Path
import collections
import hashlib
import json
import os
import re
import struct
import subprocess
import sys
import tempfile
from urllib.parse import parse_qs, urlsplit
sys.dont_write_bytecode=True
HERE=Path(__file__).resolve().parent

def check(ok,message):
    if not ok:raise ValueError(str(message))

def read(p):return json.loads(p.read_bytes())

def archive(base,name,stem,count,deep):
    entries=read(base/name/(stem+'-dizin.json'))['items']
    check(len(entries)==count,(name,len(entries)))
    files={}
    for row in entries:
        f=row['file']
        check(re.fullmatch(r'[\w.-]+\.glb',f),f)
        p=base/name/f
        with p.open('rb') as src:
            magic,version,n=struct.unpack('<4sII',src.read(12))
            check(magic==b'glTF' and version==2 and n==row['bytes']==p.stat().st_size,f)
            if deep:
                src.seek(0)
                check(hashlib.file_digest(src,'sha256').hexdigest()==row['sha256'],'Dosya özeti '+f)
        q=row['query']
        check(q not in files and all(i in 'abcdefghijklmnopqrstuvwxyz0123456789.-_=&' for i in q),q)
        files[q]=dict(file=name+'/'+f,size=n,title=row['title'],tri=row['triangles'])
    return files

def relief(root):
    # Eş aralıklı gridin ilgili kısmını al. Deniz çokgenleri enlem, boylam sırasında.
    base=root/'Varliklar/Tarih/Seferler'
    source=read(base/'bolge.json')
    water=read(base/'sular.json')
    e=source['elevation']
    original=base64.b64decode(e['data'])
    check(len(original)==e['w']*e['h'],'Arazi boyutu')
    left,bottom,right,top=10,25,50,55
    step=e['step']
    w=(right-left)*step+1
    h=(top-bottom)*step+1
    i=(left-e['west'])*step+(e['north']-top)*step*e['w']
    heights=b''.join(original[i+j*e['w']:i+j*e['w']+w] for j in range(h))
    check(len(heights)==w*h,'Kesit')
    polys=[p for a,b,groups in source['sheets'] if bottom<=a<top and left<=b<right for p in groups]
    lakes=[p for _,_,rings in water['lakes'] for p in rings]
    rivers=[p for _,_,paths in water['rivers'] for p in paths]
    return dict(w=w,h=h,left=left,top=top,step=step,quantum=e['quantum'],height=base64.b64encode(heights).decode(),
                sea=polys,lakes=lakes,rivers=rivers)

def cast(base,missions):
    kadro=base/'Kadro-HD'
    gallery=(kadro/'Kadro.html').read_bytes()
    actors={}
    for k in read(kadro/'dizin.json')['kadro']:
        code=k['kod']
        match=re.search(rb'id="'+code.encode()+rb'-resim-kart">([a-zA-Z0-9+/=]+)</script>',gallery)
        check(match,'Portre '+code)
        data=match[1]
        check(base64.b64decode(data,validate=True)[8:12]==b'WEBP','WebP '+code)
        actors[code]=dict(name=k['ad'],img=data.decode())
    check(len(actors)==42,'Kadro')
    places=read(kadro/'Yerlesim.json')['yerlesim']
    check(len(places)==624 and set(r['kod'] for r in places)==actors.keys(),'Yerleşimler')
    for r in places:
        k=r['kod'];scene=missions[r['sahne']]
        check(scene['bolum']==r['gorev'],r['sahne'])
        check(re.fullmatch('[a-z0-9_-]+',r['konum']),r['konum'])
        scene['actors'].setdefault(k,[]).append(r['konum'])
    check(sum(bool(r['actors']) for r in missions.values())==116,'Oyunculu sahne sayısı')
    return actors

def link(query):
    return query.split('#',1)[-1]

def collect(repo,base,deep=False):
    src=repo/'Varliklar'
    def run(*args):return json.loads(subprocess.check_output([*args,str(repo),str(base)],cwd=repo))
    atlas=run('node',HERE/'atlas.mjs')
    bindings=run(sys.executable,'-B',HERE/'baglar.py')
    clips=archive(base,'Sahneler','sahne',120,deep)
    cities=archive(base,'Maketler','maket',190,deep)
    plans=archive(base,'Seferler','sefer',11,deep)
    info=read(src/'Plan/plan.json')
    lookup={v['scene']:v for v in info['missions']}
    missions={}
    for row in bindings:
        key=row['id']
        view=lookup[key]
        check(key not in missions and row['bolum']==view['id'],key)
        missions[key]=dict(row,period=view['period'],query='s='+key,area=view['area'],actors={},**clips['s='+key])
    check(len(missions)==len(lookup)==120 and len(atlas['cities'])==71,'Dizinler')
    actors=cast(base,missions)
    periods=[dict(id=v['id'],name=v['name'],query=q,**archive_) for v,(q,archive_) in zip(info['periods'],plans.items(),strict=True)]
    for p in periods:
        check(p['name'] in p['title'] or p['id']=='F',p['title'])
    seen=set()
    keys={city['id'] for city in atlas['cities']}
    for city in atlas['cities']:
        for view in city['views']:
            q=link(view['url'])
            # URL anahtarı ile GLB anahtarını aynı yer, yıl ve yakın plan üzerinden eşleştir.
            def identity(text):
                t=parse_qs(text)
                return t.get('h'),t.get('y'),t.get('inset'),t.get('alt')
            candidates=[k for k in cities if identity(k)==identity(q)]
            if q in cities:candidates=[q]
            check(len(candidates)==1,(q,candidates))
            filekey=candidates[0]
            check(filekey not in seen,filekey)
            seen.add(filekey)
            view.update(cities[filekey])
            view['query']=q
            check(all(pid in city['places'] for pid in view['links']),city['id'])
            check(all('spot=' in url and url.startswith('Sehirler.html#') for url in view['links'].values()),'Durak '+q)
        for item in city['sources'].values():
            if item.get('url') and not urlsplit(item['url']).scheme in ('http','https'):
                item.pop('url')
    check(len(seen)==190,'Maketler')
    for scene in missions.values():
        check(scene.get('harita') in keys or not scene.get('harita'),scene['id'])
        for part in [scene,scene.get('ikinci')]:
            if part and part.get('harita'):check(part['harita'] in keys,'Ek merkez')
    for f in ('Sehirler.html','Dosyalar.html','Kadro-HD/Kadro.html','Kadro-HD/Yerlesim.html','Kadro-HD/Uretim.html','Kadro-HD/Cizimler.html','Kadro-HD/Kadro.mp4','Ayse-Hatun/Karsilastirma.html'):
        check((base/f).is_file(),f)
    return dict(atlas=atlas,actors=actors,scenes=missions,periods=periods,base=relief(repo),credit=(src/'Tarih/ATIF.txt').read_text())

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('depo',type=Path)
    ap.add_argument('teslim',type=Path)
    ap.add_argument('--dosya',type=Path,help='Yazılacak HTML. Varsayılan Teslim/Gezi.html')
    ap.add_argument('--sha',action='store_true',help='321 GLB dosyasını yayın kayıtlarıyla karşılaştır')
    args=ap.parse_args()
    root=args.depo.resolve();base=args.teslim.resolve()
    out=(args.dosya or base/'Gezi.html').resolve()
    data=collect(root,base,args.sha)
    src=(HERE/'gezi.html').read_text()
    raw=json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False).replace('<','\\u003c')
    content=src.replace('@@CSS@@',(HERE/'gezi.css').read_text()).replace('@@MAP@@',(HERE/'harita.js').read_text()).replace('@@JS@@',(HERE/'gezi.js').read_text()).replace('@@VERI@@',raw)
    check(out.name.endswith('.html') and out.name not in {'Kadro.html','Sehirler.html','Dosyalar.html'},out)
    if out.is_file():
        with out.open('rb') as f:check(b'gezi-rehberi' in f.read(340),'Başka bir HTML dosyası korunuyor')
    with tempfile.NamedTemporaryFile('w',encoding='utf-8',dir=out.parent,delete=False) as f:
        f.write(content)
    os.replace(f.name,out)
    print(out,out.stat().st_size,data['atlas']['stats'],len(data['scenes']),'sahne')
if __name__=='__main__':main()
