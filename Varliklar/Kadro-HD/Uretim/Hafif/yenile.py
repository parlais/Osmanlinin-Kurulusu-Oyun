"""Son teslimi tek komutla ölç. Görsel ve sayıları yalnız ayrı rapor dizinine yaz."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

HERE=Path(__file__).resolve().parent
ROOT=next((d for d in (HERE,*HERE.parents) if (d/'Varliklar/Kadro-HD/Uretim/cep.py').is_file()),Path.cwd())

CODES=tuple('K%02d'%n for n in range(1,43))


def run(*args):
    subprocess.run([sys.executable,'-Bu',*map(str,args)],check=True)


def validate_report(folder):
    folder=folder.resolve()
    stamp=json.loads((folder/'Kayit.json').read_text(encoding='utf-8'))
    codes=stamp['kodlar']
    if stamp['islem']!='hafif-denetimi' or not codes or not set(codes).issubset(CODES):
        raise ValueError('Geçersiz rapor kaydı')
    required={'Kiyas.html','Beni-oku.md','Olcumler.csv','Rapor.md','Onceki.json'}
    required.update('Olcum/'+code+'.'+ext for code in codes for ext in ('json','jpg'))
    if not required.issubset(stamp['dosyalar']):
        raise ValueError('Rapor kaydı eksik')
    for relative,expected in stamp['dosyalar'].items():
        f=(folder/relative).resolve()
        if folder not in f.parents or hashlib.sha256(f.read_bytes()).hexdigest()!=expected:
            raise ValueError('Rapor dosyası farklı '+relative)
    print('Doğrulandı',len(codes),'karakter',len(stamp['dosyalar']),'dosya')


def check_input(opt):
    if not (opt.oyun/'Varliklar/Kadro-HD/Uretim/cep.py').is_file():
        raise ValueError('--oyun için proje kökü gerekli')
    if opt.eklem:
        sources=[]
        for code in opt.kod:
            folder=opt.onbellek/code
            sources.extend([opt.eklem/code/(code+'.glb'),folder/'cep.json'])
            sources.append(folder/'cep.glb' if (folder/'cep.glb').is_file() else opt.teslim/'Kadro.html')
    else:
        sources=[opt.teslim/'Kadro.html',opt.teslim/'dizin.json']
        sources.extend(opt.teslim/'Modeller'/(code+'.glb') for code in opt.kod)
    missing=[str(p) for p in sources if not p.is_file()]
    if missing:raise ValueError('Eksik girdi\n'+'\n'.join(missing))
    if not opt.eklem:
        book=json.loads((opt.teslim/'dizin.json').read_text(encoding='utf-8'))['kadro']
        ids=[item['kod'] for item in book]
        bad=[code for code in opt.kod if ids.count(code)!=1]
        if bad:raise ValueError('dizin.json içinde eksik veya tekrarlı kod '+', '.join(bad))
    for root in (opt.oyun,opt.teslim,opt.eklem,opt.onbellek):
        if root and root.resolve()==opt.cikti.resolve():
            raise ValueError('--cikti ayrı bir rapor dizini olmalı')
    out=opt.cikti
    signature=out/'Kayit.json'
    if out.exists() and any(out.iterdir()):
        if not signature.is_file():raise ValueError('Boş bir --cikti dizini verin')
        record=json.loads(signature.read_text(encoding='utf-8'))
        if record.get('islem')!='hafif-denetimi' or record.get('kodlar')!=opt.kod:
            raise ValueError('Farklı karakter grubu için ayrı --cikti dizini verin')
    if (out/'Olcum').is_symlink():raise ValueError('Raporun ölçüm dizini bağlantı olamaz')
    return {p:(p.stat().st_ino,p.stat().st_size,p.stat().st_mtime_ns) for p in sources}


def publish(opt,stage):
    # Tamamlanmamış taramayı önceki hazır sonuçlarla karıştırma.
    # Yalnız araçla oluşturulan raporların kendi dosyalarını değiştir.
    out=opt.cikti
    (out/'Olcum').mkdir(parents=True,exist_ok=True)
    files=sorted(f for f in stage.rglob('*') if f.is_file())
    info=dict(islem='hafif-denetimi',kodlar=opt.kod,kaynak='eklem' if opt.eklem else 'teslim',
              dosyalar={p.relative_to(stage).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in files})
    stamp=stage/'Kayit.json'
    stamp.write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    for p in files+[stamp]:
        os.replace(p,out/p.relative_to(stage))
    validate_report(out)


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--oyun',type=Path,default=ROOT)
    cli.add_argument('--teslim',type=Path,default=ROOT/'Teslim/Kadro-HD')
    cli.add_argument('--eklem',type=Path,help='Güncel Kxx/Kxx.glb içeren çalışma dizini')
    cli.add_argument('--onbellek',type=Path,help='Kxx/cep.json ve Kxx/cep.glb içeren çalışma dizini')
    cli.add_argument('--cikti',type=Path,help='Yalnız rapor için kullanılacak dizin')
    cli.add_argument('--kontrol',type=Path,help='Mevcut raporu oyun dosyalarına ihtiyaç duymadan doğrula.')
    cli.add_argument('--kod',nargs='+',choices=CODES,default=CODES)
    opt=cli.parse_args()
    if opt.kontrol:
        try:validate_report(opt.kontrol)
        except (OSError,ValueError,KeyError) as exc:raise SystemExit(str(exc)) from None
        return
    opt.kod=sorted(set(opt.kod))
    if bool(opt.eklem)!=bool(opt.onbellek):cli.error('--eklem ve --onbellek birlikte gerekli')
    if not opt.cikti:
        folder='42-Kisi' if len(opt.kod)==len(CODES) else '-'.join(opt.kod)
        opt.cikti=HERE/'Ciktilar'/('Eklem' if opt.eklem else 'Teslim')/folder
    os.environ.update(OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='1',MKL_NUM_THREADS='1',NUMEXPR_NUM_THREADS='1',PYTHONDONTWRITEBYTECODE='1')
    if hasattr(os,'nice'):os.nice(max(0,12-os.nice(0)))
    try:
        snapshot=check_input(opt)
        opt.cikti.parent.mkdir(parents=True,exist_ok=True)
        with tempfile.TemporaryDirectory(dir=opt.cikti.parent,prefix='.hafif-') as tmp:
            stage=Path(tmp)
            sub=stage/'Olcum'
            select=['--sayfa',opt.teslim/'Kadro.html']
            select+=(['--hd-kok',opt.eklem,'--onbellek',opt.onbellek] if opt.eklem else ['--paketteki'])
            run(HERE/'denetle.py','--oyun',opt.oyun,*select,'--cikti',sub,'--kod',*opt.kod,'--resim',*opt.kod)
            verify=[] if opt.eklem else ['--dizin',opt.teslim/'dizin.json','--kesin']
            run(HERE/'rapor.py','--olcum',sub,'--cikti',stage,*verify,'--kod',*opt.kod)
            if snapshot!=check_input(opt):raise ValueError('Ölçüm sırasında kaynaklar değişti, bu deneme yayımlanmadı')
            for code in opt.kod:
                if not (sub/(code+'.jpg')).is_file():raise ValueError('Görsel eksik '+code)
            for name in ('Beni-oku.md','Onceki.json','denetle.py','kiyas.py','rapor.py','yenile.py','test_olcum.py'):
                shutil.copyfile(HERE/name,stage/name)
            publish(opt,stage)
        print('Tamamlandı',len(opt.kod),'karakter',opt.cikti.resolve()/'Kiyas.html')
    except (ValueError,OSError,subprocess.CalledProcessError) as exc:
        raise SystemExit(str(exc)) from None


if __name__=='__main__':main()
