"""Özgün Studio çıktısı ve ön portreden hareketli HD dosyayı tekrar kur.

Kayıtlı modeli değiştirmez. Sonuç varsayılan olarak asıl GLB ile byte
düzeyinde karşılaştırılır. Yeni bir kopya için boş bir --cikti yolu seçin.
"""
from pathlib import Path
import argparse,hashlib,os,sys,tempfile,json,subprocess,shutil
os.environ['OPENBLAS_NUM_THREADS']='1'
os.environ.setdefault('OMP_NUM_THREADS','2')
from hazirla import ROOT,U,here,run,rol
from kaynak import insist,meta,sha
from cep import path,stamp
from incele import validate
def command(program,*args):
    subprocess.run([sys.executable,'-Bu',str(program),*map(str,args)],check=True)
def build(code,tool,work):
    tmp=work/code
    tmp.mkdir()
    if code=='K31':
        src=U.parent/'Studio'/'ayse-hd.glb'
        run(src,'--hedef',265000,'--cikti',tmp/'yuzey.glb')
        command(U/'portre.py',tmp/'yuzey.glb',tmp/'portre.glb','--arac',tool)
        (tmp/'yuzey.glb').unlink()
        command(U/'canlandir.py',tmp/'portre.glb',tmp/'K31.glb','--config',U/'ayse.json')
    else:
        cfg=ROOT/code/'ayar.json'
        opt=meta(cfg) if cfg.exists() else {}
        insist((ROOT/code/'Studio/kaynak.zst').is_file(),'Kayıpsız kaynak paketi gerekiyor')
        command(here/'hazirla.py',code,work,'--yaw',opt.get('yaw',-90))
        # Yalnız bu çalıştırmanın özel geçici klasöründe açılan kopyalar.
        for name in ('ham.glb','iskelet-girdisi.glb'):(tmp/name).unlink(missing_ok=True)
        command(here/'isle.py',code,work,'--arac',tool)
        (tmp/'yuzey.glb').unlink()
        command(here/'hareket.py',code,work,'--hedef',tmp)
    return tmp/(code+'.glb')
def reproduce(code,tool,out=None):
    rol(code)
    record=meta(stamp(code))
    if out:
        insist(not out.exists() and not out.is_symlink() and out.suffix.lower()=='.glb','Kullanılmamış GLB yolu gerekli')
        out.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory(prefix='yeniden-',dir=out.parent if out else None) as folder:
        w=Path(folder)
        if tool is None:
            tool=w/'portre'
            subprocess.run(['g++','-std=c++17','-O3',str(U/'portre.cpp'),'-o',str(tool),'-ljpeg'],check=True)
        new=build(code,tool,w)
        test=validate(new)
        for name in ('height','triangles','joints','images'):
            insist(test[name]==record[name],'Farklı model niteliği '+name)
        for a,b in zip(test['clips'],record['clips'],strict=True):
            insist(all(a[k]==b[k] for k in ('name','keys','duration','speed')),'Klip verisi farklı')
        print('Üretilen',test['sha256'],'Kayıtlı',record['sha256'])
        if out:os.link(new,out)
        if test['sha256']!=record['sha256']:
            raise ValueError('Dosya özeti eşleşmedi. Kütüphane sürümünü ve derleyici seçeneklerini inceleyin.')
        print('Bire bir doğrulandı',code)
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('kod')
    p.add_argument('--arac',type=Path,help='Derlenmiş portre.cpp yolu')
    p.add_argument('--cikti',type=Path)
    a=p.parse_args();reproduce(a.kod,a.arac,a.cikti)
if __name__=='__main__':main()
