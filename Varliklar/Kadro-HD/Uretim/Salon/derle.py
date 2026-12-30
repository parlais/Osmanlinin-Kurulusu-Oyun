"""Eski ve yeni hareketleri çevrimdışı galeri olarak hazırla."""
from pathlib import Path
import argparse, json, hashlib, os, struct, sys, base64, tempfile, gzip, shutil
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
from cep import path,stamp,rol,ROOT,U
from portreler import old,asset
from katalog import metrics
from gomulu import preview as read_preview
from onizleme import publish
from referans import LAYOUT,media
from Izle.yap import bundle,safe_json
GAME=ROOT.parents[1]
MOTION=ROOT.parent/'Hareket'
def read(p):return json.loads(p.read_bytes())
def sha(raw):return hashlib.sha256(raw).hexdigest()
def b64(b):return base64.b64encode(b)
def legacy(d):
    js=(MOTION/'Paket'/(d['id']+'.js')).read_bytes()
    start=b'window.bcHareket("'+d['id'].encode()+b'","'
    assert js.startswith(start)
    raw=base64.b64decode(js[len(start):].split(b'"')[0],validate=True)
    assert sha(raw)==d['packageSha256']
    return raw
def group(k):
    i=int(k[1:])
    if i in (1,3,4,9,13,14,15,19,21,23,24,25,26,28):return 'Ordu ve deniz'
    if i in (7,8,10,12,16,17,20,29):return 'Saray ve divan'
    if i in (6,11,18,22,27,30):return 'İlim ve sanat'
    return 'Çarşı ve köy'
def descriptor(p,data,key,sm):
    n=struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:20+n])
    assert int.from_bytes(data[8:12],'little')==len(data) and data[:4]==b'glTF'
    clips=dict(zip(('idle','walk','run','greet_01'),p['clips']))
    assert {a['name'] for a in doc['animations']}==set(clips.values())
    assert not any('uri'in a for a in doc['buffers']+doc['images'])
    new=key=='yeni'
    return dict(title=('Yeni' if new else 'Eski')+(' model' if not sm else ' önizleme'),
        height=p['height'],head='Head',note='',model=key,sha=sha(data),size=len(data),clips=clips,
        file=f"{p['code']}-{key}-{'cep' if sm else 'HD'}.glb")
def one(p,prev,cache,page=None):
    code=p['code']
    w=cache/code
    hd=read(stamp(code));mini=read(w/'cep.json')
    for rec in (hd,mini):assert rec['gltf']['numErrors']==rec['gltf']['numWarnings']==0
    raw=path(code).read_bytes();light=read_preview(w,code,mini,page)
    assert hd['sha256']==sha(raw) and mini['sha256']==sha(light)
    check=read(w/'portre.json')
    assert check['eski']==prev['sha256']==sha(old(code).read_bytes())
    assert check['kaynak']==sha(asset(code).read_bytes())
    assert check['yeni']==hd['sha256']
    parent=asset(code).parents[1]
    reference=read(parent/'Studio'/('ayse-hd.json' if code=='K31' else 'ham.json'))
    assert check['studio']==reference['sha256']
    results=read(parent/'olcum.json')
    assert results['yeni']['sha256']==hd['sha256'] and results['eski']['sha256']==prev['sha256']
    measurements=[metrics(results[k]) for k in ('eski','yeni')]
    detail=read(parent/'Ayrinti'/'denetim.json' if code=='K31' else parent/'ayrinti.json')
    if code!='K31':assert detail['animatedSource']==hd['sha256']
    x=legacy(prev)
    full=descriptor(p,raw,'yeni',False)
    oldMeta=descriptor(p,x,'eski',True)
    newMeta=descriptor(p,light,'yeni',True)
    assert mini['joints']==hd['joints'] and mini['height']==hd['height']
    assert [t['name'] for t in mini['clips']]==p['clips']
    roleClip=dict(look_around='Bakınma',wave_goodbye_02='Veda',agree='Onay',wait='Bekleyiş',
      standing_relax='Dinlenme',bow='Eğilme').get(p['clips'][-1],'Selam')
    if code=='K04':roleClip='El sallama'
    badge=group(code)
    distinct=dict(code=code,name=p['name'],group=badge,gesture=roleClip,clips=p['clips'],joints=hd['joints'],
            height=hd['height'],tri=hd['triangles'],color=max(hd['images']),size=hd['bytes'],
            oldTri=prev['triangles'],oldColor=prev['colorSize'],mini=mini['triangles'],id=p['id'],
            old=oldMeta,new=newMeta,full=full,measures=measurements,detail=detail['triangles'])
    return distinct,{'eski':x,'yeni':light}

def frame():
    code,license=bundle(GAME)
    d=U/'Izle'
    tpl=(d/'sayfa.html').read_text()
    tpl=tpl.replace('Ayşe Hatun','@@KISI@@').replace('>Selam</button>','>@@OZEL@@</button>').replace('Yürürken selam (4)','@@OZEL@@ (4)')
    css=(d/'izle.css').read_text()+(HERE/'ikili.css').read_text()
    tpl=tpl.replace('@@CSS@@',css).replace('@@LIBS@@',license.decode())
    tpl=tpl.replace('@@JS@@',code.decode())
    return b64(tpl.encode())
def install(src,out):
    out.parent.mkdir(exist_ok=True,parents=True)
    if out.exists() and out.samefile(src):return
    if out.exists() and (out.is_symlink() or out.read_bytes()!=src.read_bytes()):
        raise ValueError('HD kopyası farklı '+str(out))
    if not out.exists():
        try:
            os.link(src,out)
        except OSError:
            with src.open('rb') as inp, out.open('xb') as dest:
                shutil.copyfileobj(inp,dest)
    assert out.stat().st_size==src.stat().st_size
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('temp',type=Path)
    ap.add_argument('target',type=Path)
    ap.add_argument('--kod',nargs='+',help='Seçili modellerle bir ara sürüm derle')
    ap.add_argument('--modeller',action='store_true')
    ap.add_argument('--bolumlu',action='store_true',help='Hafif modelleri kişi seçilince yükle')
    args=ap.parse_args()
    prev=read(MOTION/'dizin.json')
    people=read(ROOT/'kadro.json')
    if args.kod:
        people=[p for p in people if p['code'] in args.kod]
        assert len(people)==len(args.kod)
    else:assert len(people)==42
    order=['K31','K04','K33','K07','K24','K10','K11','K39']
    people.sort(key=lambda p:order.index(p['code']) if p['code'] in order else int(p['code'][1:])+len(order))
    preview=frame()
    html=(HERE/'kadro.html').read_text().replace('@@CSS@@',(HERE/'kadro.css').read_text())
    html=html.replace('@@CITY@@','' if (args.target.parent/'Sahne.js').is_file() else 'hidden')
    gezi = '<a href="../Gezi.html">Şehirler ve seferler <svg><use href="#right"/></svg></a>'
    html=html.replace('@@GEZI@@',gezi if (args.target.parent.parent/'Gezi.html').is_file() else '')
    pre,post=html.split('@@VERI@@')
    post=post.replace('@@JS@@',(HERE/'kadro.js').read_text().replace('// @@ARSIV@@',(HERE/'arsiv.js').read_text()))
    out=args.target
    out.parent.mkdir(parents=True,exist_ok=True)
    data=[]
    with tempfile.NamedTemporaryFile('wb',dir=out.parent,delete=False) as f:
        def embed(k,d):f.write(b'<script type="application/octet-stream" id="'+k.encode()+b'">'+d+b'</script>\n')
        f.write(pre.encode())
        embed('ikili',preview)
        for p in people:
            k=p['code'];row,glbs=one(p,prev[p['id']],args.temp,out)
            if args.bolumlu:
                src=MOTION/'Paket'/(p['id']+'.js')
                slots=publish(out,p,src,glbs['eski'],glbs['yeni'])
                for n,b in slots.items():embed(k+'-'+n,b)
            else:
                for n,b in glbs.items():
                    embed(k+'-'+n,b64(gzip.compress(b,compresslevel=5,mtime=0)))
            for label in ('eski','yeni','kaynak','kart','studio'):
                picture=(args.temp/k/(label+'.webp')).read_bytes()
                assert picture.startswith(b'RIFF')
                embed(k+'-resim-'+label,b64(picture))
            cache=media(k,args.temp)
            for label in LAYOUT:
                embed(k+'-resim-'+label,b64((cache/(label+'.webp')).read_bytes()))
            if args.modeller:
                install(path(k),out.parent/'Modeller'/(k+'.glb'))
                for label in ('Yuz',*LAYOUT):
                    install(asset(k).parent/(label+'.png'),out.parent/'Cizimler'/k/(label+'.png'))
            data.append(row)
            print(k,row['name'],row['tri'],row['mini'],flush=True)
        f.write(post.replace('@@KADRO@@',safe_json(data)).encode())
        tmp=Path(f.name)
    tmp.replace(out)
    print(out,len(people),'karakter',out.stat().st_size,'bayt')
if __name__=='__main__':main()
