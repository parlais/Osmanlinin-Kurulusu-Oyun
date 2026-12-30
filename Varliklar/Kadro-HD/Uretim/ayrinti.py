"""En ayrıntılı Studio yüzeyini aynı portre ve dört hareketle GLB olarak aç.

    python3 ayrinti.py K04 --cikti Denizci-Tam.glb
    python3 ayrinti.py K04 --dene

--dene GLB'yi bellekte kurar, onu doğrular ve yalnız denetiminin kaydını tutar.
Dış bağlantı veya Tripo çağrısı yoktur.
"""
from pathlib import Path
import os,sys,argparse,hashlib,shutil,json,tempfile
os.environ.setdefault('OMP_NUM_THREADS','2')
os.environ['OPENBLAS_NUM_THREADS']='1'
from hazirla import ROOT,rol,U
from cep import path,stamp
from kaynak import path_for,meta
from tam import create
from incele import validate
def materialize(code,out=None,verify=False,plain=False):
    role=rol(code)
    assembled=path(code)
    hd=meta(stamp(code))
    if hashlib.sha256(assembled.read_bytes()).hexdigest()!=hd['sha256']:raise ValueError('HD modelin denetimi eski')
    folder=ROOT/code
    if out:
        out=out.resolve()
        if out.exists() or out.is_symlink() or out.suffix.lower()!='.glb':
            raise ValueError('Çıktı olarak kullanılmamış bir GLB yolu seçin')
        out.parent.mkdir(parents=True,exist_ok=True)
    if code=='K31' and not plain:
        source=U.parent/'Ayrinti'/'Ayse-Hatun-Tam.glb'
        if out:
            with source.open('rb') as f,out.open('xb') as g:shutil.copyfileobj(f,g)
        return validate(out or source)
    target=folder/'ayrinti.json'
    opts=meta(folder/'ayar.json') if (folder/'ayar.json').is_file() else {}
    original=path_for(folder) if code!='K31' else U.parent/'Studio'/'ayse-hd.glb'
    raw=meta(folder/'Studio'/'ham.json' if code!='K31' else U.parent/'Studio'/'ayse-hd.json')
    with tempfile.TemporaryDirectory(prefix='kadro-tam-',dir=out.parent if out else None) as w:
        temp=Path(w)/(code+'-Tam.glb')
        payload=create(original,assembled,temp if out or plain else None,not plain,opts.get('yaw',-90))
        stat=validate(temp,full=False,payload=payload)
        del payload
        assert 0<=raw['triangles']-stat['triangles']<raw['triangles']*.005
        assert stat['joints']==hd['joints'] and hd['images']==stat['images']
        assert abs(hd['height']-stat['height'])<.001
        for left,right in zip(hd['clips'],stat['clips'],strict=True):
            for field in ('name','keys','duration','speed'):assert left[field]==right[field]
        stat['animatedSource']=hd['sha256']
        stat['studioSource']=raw['sha256']
        if verify and code!='K31':
            p=target.with_suffix('.json.tmp');p.write_text(json.dumps(stat,ensure_ascii=False,indent=2)+'\n');p.replace(target)
        if out:
            os.link(temp,out)
            stat['file']=out.name
            print('Yazıldı',out,stat['sha256'])
    return stat

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('code')
    group=ap.add_mutually_exclusive_group(required=True)
    group.add_argument('--dene',action='store_true',help='Geçici GLB oluşturup ayrinti.json kaydet')
    group.add_argument('--cikti',type=Path,help='Yeni GLB dosyası')
    ap.add_argument('--acik',action='store_true',help='Meshopt kullanmadan dışa aktar')
    a=ap.parse_args()
    if a.dene and a.acik:ap.error('Açık GLB için --cikti gerekli')
    info=materialize(a.code,a.cikti,a.dene,a.acik)
    print(a.code,'Yüksek ayrıntı',info['triangles'],info['bytes'],info['sha256'])
if __name__=='__main__':main()
