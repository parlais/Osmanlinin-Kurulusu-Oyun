"""Kaydedilmiş karakterleri yeni bir dizine aç. Tripo'ya bağlanmaz.

  python3 aktar.py ./Oyun --kod K31 K34 --surum hafif
  python3 aktar.py ./Blender --kod K34 --surum hd --acik
  python3 aktar.py ./Yakin --kod K34 --surum tam
  python3 aktar.py ./Kaynak --kod K34 --surum studio
Kısmi bir aktarımda doğrulanmış dosyaları atlar. Başka bir dosyayı ezmez.
"""
from pathlib import Path
import argparse,sys,os,hashlib,shutil,tempfile,json
from kaynak import meta,insist,sha,unpacked
from katalog import ROOT,ROLES,PILOT,digest,model_stats
def install(data,target,signature):
    if target.is_symlink():raise ValueError('Bağlantı hedefi '+str(target))
    if target.exists():
        insist(target.is_file() and digest(target)==signature,'Hedefte farklı dosya var '+str(target))
        print(target,'zaten doğrulanmış',flush=True)
        return
    target.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='glb-',dir=target.parent) as tmp:
        part=Path(tmp)/target.name
        if isinstance(data,Path):
            with data.open('rb') as a,part.open('xb') as b:shutil.copyfileobj(a,b,1<<20)
        else:part.write_bytes(data)
        insist(digest(part)==signature,'Kopyalama özeti uyuşmuyor')
        os.link(part,target)
    print(target,signature,flush=True)
def studio(role,folder,out):
    pilot=folder==PILOT
    f=folder/'Studio'
    orig='ayse-hd' if pilot else 'ham'
    rig='ayse-rig' if pilot else 'rig'
    index='ayse-girdi' if pilot else 'girdi'
    body,proxy=(f/'ayse-hd.glb',f/'iskelet-girdisi.glb') if pilot else unpacked(folder)
    install(body,out/'ham.glb',meta(f/(orig+'.json'))['sha256'])
    install(proxy,out/'iskelet-girdisi.glb',meta(f/(index+'.is.json'))['inputs']['model']['sha256'])
    install(f/(rig+'.glb'),out/'rig.glb',meta(f/(rig+'.json'))['sha256'])
def convert(role,output,kind='hd',plain=False):
    code=role['code'];pilot=code=='K31'
    folder=PILOT if pilot else ROOT/code
    if kind=='studio':
        studio(role,folder,output/code);return
    src=folder/'GLB/Ayse-Hatun.glb' if pilot else folder/(code+'.glb')
    ref=meta(src.parent/'denetim.json')
    model_stats(ref,role,src)
    dest=output/(code+'-'+role['id']+'-'+kind+('-acik' if plain else '')+'.glb')
    if kind=='hd' and not plain:
        install(src,dest,ref['sha256']);return
    if kind=='tam':
        from ayrinti import materialize
        orig=meta(folder/'Ayrinti/denetim.json' if pilot else folder/'ayrinti.json')
        if not plain and dest.is_file() and not dest.is_symlink() and digest(dest)==orig['sha256']:
            print(dest,'zaten doğrulanmış',flush=True);return
        if not pilot:insist(orig['animatedSource']==ref['sha256'],'Ana ağın kaynağı değişmiş')
        if pilot and not plain:
            install(folder/'Ayrinti/Ayse-Hatun-Tam.glb',dest,orig['sha256']);return
        with tempfile.TemporaryDirectory(prefix='tam-',dir=output) as tmp:
            target=Path(tmp)/dest.name
            stat=materialize(code,target,plain=plain)
            insist(orig['triangles']==stat['triangles'],'Yoğun ağ')
            if not plain:insist(stat['sha256']==orig['sha256'],'Yoğun ağ özeti platformdan etkilenmiş olabilir')
            os.link(target,dest)
        return
    from cep import mini
    from veri import Data,glb
    from incele import validate
    with tempfile.TemporaryDirectory(prefix='aktar-',dir=output) as tmp:
        work=Path(tmp)/(code+'.glb')
        target=src
        if kind=='hafif':
            mini(code,work);target=work
        if plain:
            obj=Data(target)
            target=Path(tmp)/(code+'-acik.glb')
            target.write_bytes(glb(obj.doc,bytes(obj.buf)))
            insist('EXT_meshopt_compression' not in obj.doc.get('extensionsUsed',[]),'Sıkıştırılmış')
        stat=validate(target)
        insist(stat['joints']==ref['joints'] and stat['height']==ref['height'],'Eklem veya boy')
        if kind=='hd':insist(stat['triangles']==ref['triangles'] and stat['images']==ref['images'],'Yüzey kaybı')
        for a,b in zip(ref['clips'],stat['clips'],strict=True):
            insist(all(a[k]==b[k] for k in ('name','keys','duration','speed')),'Hareket uyuşmuyor')
        install(target,dest,stat['sha256'])
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('dizin',type=Path)
    g=p.add_mutually_exclusive_group(required=True)
    g.add_argument('--kod',nargs='+',choices=[r['code'] for r in ROLES])
    g.add_argument('--hepsi',action='store_true')
    p.add_argument('--surum',choices=['hd','tam','hafif','studio'],default='hd')
    p.add_argument('--acik',action='store_true',help='Meshopt olmadan yaz')
    a=p.parse_args()
    if a.acik and a.surum=='studio':p.error('Studio özgün dosyaları olduğu gibi açılır.')
    selection=[r for r in ROLES if a.hepsi or r['code'] in a.kod]
    if a.kod and len(selection)!=len(a.kod):p.error('Yinelenen karakter kodu.')
    out=a.dizin.resolve()
    if out.is_relative_to(ROOT) or out.is_relative_to(PILOT):p.error('Kaynak klasörlerinden ayrı bir çıktı dizini seçin.')
    out.mkdir(parents=True,exist_ok=True)
    for role in selection:
        convert(role,out,a.surum,a.acik)
if __name__=='__main__':main()
