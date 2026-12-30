"""Kayıtlı modellerden bağımsız galeriyi ve filmi yeniden kur. Studio işlemi yapmaz.

python3 Varliklar/Kadro-HD/Uretim/Salon/kur.py ./Inceleme
python3 Varliklar/Kadro-HD/Uretim/Salon/kur.py ./Kisa --kod K31 K06 K33
"""
import os, sys, argparse, json, subprocess, tempfile, shutil
from pathlib import Path
from contextlib import nullcontext

HERE=Path(__file__).resolve().parent
TOOLS=HERE.parent
sys.path.insert(0,str(TOOLS))
from katalog import ROOT,PILOT,ROLES,meta,digest,insist
from gomulu import preview

CODES=[p['code'] for p in ROLES]
# Teslimin ilk on bölümü ve devamındaki kişilerin sırası.
FIRST=['K31','K04','K05','K06',*[f'K{i:02}' for i in range(33,43)],'K32']
ORDER=FIRST+[k for k in CODES if k not in FIRST]

def launch(script,*args):
    subprocess.run([sys.executable,'-Bu',str(script),*map(str,args)],check=True)

def basket(out):
    src=TOOLS/'Kufe'
    dst=out/'Yan-Modeller'
    dst.mkdir(exist_ok=True)
    ref=meta(src/'Denetim.json')
    insist(digest(ROOT/'K02/K02.glb')==ref['govdeSHA256'],'Küfenin kalıbı K02 ile uyuşmuyor')
    actor,prop='Hamal-Kufeli.glb','Kufe.glb'
    expected={actor:ref['sonucSHA256'],prop:ref['tek']['sha256']}
    photos={'Kufe-'+key:src/key for key in ('Genel.jpg','Hareket.jpg','Acilar.jpg')}
    expected.update({key:digest(value) for key,value in photos.items()})
    for key,val in expected.items():
        if (dst/key).exists():insist(digest(dst/key)==val,'Farklı dosya var '+key)
    with tempfile.TemporaryDirectory(dir=dst) as directory:
        work=Path(directory)
        if not all((dst/key).is_file() for key in (actor,prop)):
            launch(src/'kufe.py','--repo',ROOT.parents[1],'--calisma',work,'--cikti',actor,'--tek',prop)
            for key in (actor,prop):insist(digest(work/key)==expected[key],'Küfe denetimi '+key)
        for key,val in expected.items():
            if not (dst/key).is_file():
                if key in photos:shutil.copyfile(photos[key],work/key)
                os.link(work/key,dst/key)
            insist(digest(dst/key)==val,'Yan model '+key)

def current(code,cache,out):
    w=cache/code
    if not all((w/f).is_file() for f in ['portre.json','cep.json','kaynak.webp','eski.webp','yeni.webp','studio.webp','kart.webp']):
        return False
    from portreler import asset,old,path
    data=meta(w/'portre.json')
    ref=asset(code).parents[1]/'Studio'/('ayse-hd.json' if code=='K31' else 'ham.json')
    if any(data.get(key)!=digest(fn(code)) for key,fn in [('yeni',path),('eski',old),('kaynak',asset)]):
        return False
    if data.get('studio')!=meta(ref)['sha256']:return False
    info=meta(w/'cep.json')
    if info.get('sourceHash',data['yeni'])!=data['yeni']:return False
    try:preview(w,code,info,out/'Kadro.html')
    except (FileNotFoundError,ValueError,EOFError):return False
    return True

def release(codes,cache,out,jobs,update,onefile=False):
    for k in codes:
        if not update and current(k,cache,out):
            print('Güncel',k,flush=True);continue
        mini=cache/k/'cep.glb'
        launch(TOOLS/'portreler.py',cache,k)
        launch(TOOLS/'cep.py',k,mini)
        launch(TOOLS/'incele.py',mini,cache/k/'cep.json')
        from cep import path
        stamp=cache/k/'cep.json'
        flags=meta(stamp)
        flags['sourceHash']=digest(path(k))
        stamp.write_text(json.dumps(flags,ensure_ascii=False,indent=2)+'\n')
    # Sahne verileri ve eski oyun dosyaları değişebileceğinden her defasında paketle.
    subprocess.run(['node',str(HERE/'Sahne/derle.mjs'),str(out/'Sahne.js')],check=True)
    opt=[] if onefile else ['--bolumlu']
    launch(HERE/'derle.py',cache,out/'Kadro.html','--modeller',*opt,'--kod',*codes)
    launch(TOOLS/'katalog.py','--onbellek',cache,'--teslim',out,'--yaz',out,'--kod',*codes)
    launch(HERE/'yerler.py',cache,out/'Yerlesim.html','--kod',*codes)
    launch(HERE/'defter.py',out)
    launch(HERE/'isler.py',ROOT.parents[1],out,out)
    launch(HERE/'film.py',cache/'film','--kod',*codes,'--cek','--islem',jobs,'--birlestir',out/'Kadro.mp4')
    if 'K02' in codes:basket(out)
    intro=HERE/'Beni-oku.md'
    if intro.exists():
        lines=intro.read_text(encoding='utf-8').splitlines(keepends=True)
        def available(line):
            if 'K02' not in codes and 'Yan-Modeller/' in line:
                return False
            for page in ['Denetim/Eller.html','Denetim/Hafif/Kiyas.html']:
                if page in line and not (out/page).is_file():
                    return False
            return True
        (out/intro.name).write_text(''.join(line for line in lines if available(line)),encoding='utf-8')
    print('Tamamlandı',out/'Kadro.html',len(codes),'karakter',flush=True)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('dizin',type=Path)
    p.add_argument('--kod',nargs='+',choices=CODES)
    p.add_argument('--onbellek',type=Path,help='Tekrar derlemek için önizlemeleri bu klasörde sakla')
    p.add_argument('--yenile',action='store_true',help='Portre ve hafif GLB önbelleğini yenile')
    p.add_argument('--tek-dosya',action='store_true',help='Karşılaştırılan hafif sürümleri doğrudan Kadro.html içine ekle')
    p.add_argument('--islem',type=int,default=2,choices=range(1,9))
    a=p.parse_args()
    os.environ.update(OPENBLAS_NUM_THREADS='1',PYTHONDONTWRITEBYTECODE='1')
    codes=a.kod or ORDER
    insist(len(set(codes))==len(codes),'Yinelenen kod')
    out=a.dizin.resolve()
    if any(out.is_relative_to(q) for q in (ROOT,PILOT)):p.error('Kaynaklar dışında bir çıktı dizini seçin.')
    out.mkdir(exist_ok=True,parents=True)
    if any(out.iterdir()) and not ((out/'Kadro.html').is_file() and (out/'dizin.json').is_file()):
        p.error('Boş bir dizin veya önceki kadro teslimini seçin.')
    if a.onbellek:
        a.onbellek.mkdir(exist_ok=True,parents=True)
        cm=nullcontext(a.onbellek.resolve())
    else:cm=tempfile.TemporaryDirectory(dir=out)
    with cm as work:
        release(codes,Path(work),out,a.islem,a.yenile,a.tek_dosya)

if __name__=='__main__':main()
