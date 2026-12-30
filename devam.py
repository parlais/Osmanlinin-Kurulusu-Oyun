"""Yeni bir CLI oturumunda depoyu denetle veya eksik yerel gereksinimleri kur.

Varsayılan işlem salt okunur. --hazirla yalnız Git LFS kaynaklarını ve oyun
bağımlılıklarını tamamlar, ücretli üretim başlatmaz ve oyun dosyalarını derlemez.
"""
from pathlib import Path
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
GAME = ROOT/'Kaynak/oyun3d'
PACKS = 'Aktarim/Paketler/'
SKETCHES = 'Aktarim/Eskizler/'
PREF = b'version https://git-lfs.github.com/spec/v1\n'


def run(*cmd, cwd=ROOT, capture=False, input=None):
    return subprocess.run(cmd,cwd=cwd,check=True,input=input,
                          stdout=subprocess.PIPE if capture else None).stdout


def git(*args, **kw):
    return run('git',*args,capture=True,**kw)


def entries():
    """HEAD içindeki gerçek LFS özetlerini Git LFS kurulu olmasa bile oku."""
    small = {}
    for line in git('ls-tree','-rlz','HEAD').split(b'\0'):
        if not line:
            continue
        fields,raw = line.split(b'\t',1)
        mode,kind,oid,n = fields.split()
        if kind!=b'blob' or not 118<=int(n)<=180:
            continue
        small.setdefault(oid,[]).append(os.fsdecode(raw))
    if not small:
        return
    chunks = git('cat-file','--batch',input=b'\n'.join(small)+b'\n')
    pos = 0
    for oid,names in small.items():
        end = chunks.index(b'\n',pos)
        h,kind,n = chunks[pos:end].split()
        if h!=oid or kind!=b'blob':
            raise ValueError('Git nesne listesi değişti.')
        body = chunks[end+1:end+1+int(n)]
        pos = end+2+int(n)
        if not body.startswith(PREF):
            continue
        match = re.fullmatch(rb'oid sha256:([a-f0-9]{64})\nsize ([0-9]+)\n',body[len(PREF):])
        if not match:
            raise ValueError('Tanınmayan LFS kaydı '+names[0])
        for name in names:
            yield (name,int(match[2]),match[1].decode('ascii'))


def has_lfs():
    return subprocess.run(['git','lfs','version'],cwd=ROOT,stdout=subprocess.DEVNULL,
                          stderr=subprocess.DEVNULL).returncode==0


def verify(items,deep):
    empty = []
    wrong = []
    for name,n,h in items:
        f = ROOT/name
        if f.is_symlink():
            wrong.append(name)
        elif not f.is_file():
            empty.append(name)
        elif f.stat().st_size!=n:
            with f.open('rb') as g:
                (empty if g.read(len(PREF))==PREF else wrong).append(name)
        elif deep:
            sha = hashlib.sha256()
            with f.open('rb') as g:
                for buf in iter(lambda:g.read(1024*1024),b''):
                    sha.update(buf)
            if sha.hexdigest()!=h:
                wrong.append(name)
    return empty,wrong


def verify_origins(sketches):
    """Her önceki çizimi ilgili açı ve sürümle eşleştir."""
    matched={name:h for name,_,h in sketches if not name.startswith(SKETCHES+'Diger/')}
    people=set()
    for record in sorted((ROOT/'Varliklar/Kadro-HD').glob('K[0-9][0-9]/istemler.json')):
        code=record.parent.name
        for view,node in json.loads(record.read_bytes()).items():
            history=[]
            while 'origin' in node:
                node=node['origin']
                history.append(node['sha256'])
            for i,h in enumerate(reversed(history),1):
                name=f'{SKETCHES}{code}/{view}-{i:02}.png'
                if matched.pop(name,None)!=h:
                    raise ValueError('Üretim kaydıyla eşleşmeyen çizim '+name)
                people.add(code)
    if matched:
        raise ValueError('Üretim kaydı eksik '+next(iter(matched)))
    print(f'{len(people)} karakterin çizim geçmişi doğrulandı.')


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--hazirla',action='store_true',help='Eksik kaynakları Git LFS ile al, gerekirse npm ci çalıştır, ardından denetle.')
    ap.add_argument('--kontrol',action='store_true',help='Kaynaklardaki LFS içeriklerini ve hazır oyunu çevrimdışı doğrula.')
    ap.add_argument('--eskizler',action='store_true',help='İlk çizimleri ve alternatifleri de seç. İndirmek için --hazirla ile kullan.')
    a=ap.parse_args()
    version=git('rev-parse','--short=12','HEAD').decode().strip()
    branch=git('branch','--show-current').decode().strip() or 'sabit commit'
    print(f'Beylikten Cihana · {branch} · {version}',flush=True)
    print('Önce AGENTS.md ve DEVAM.md dosyalarını okuyun.')
    items=list(entries())
    mandatory=[v for v in items if not v[0].startswith((PACKS,SKETCHES))]
    packs=[v for v in items if v[0].startswith(PACKS)]
    sketches=[v for v in items if v[0].startswith(SKETCHES)]
    print(f'Kaynaklar {len(mandatory)} LFS dosyası, {sum(v[1] for v in mandatory)/2**30:.2f} GiB')
    print(f'Teslim {len(packs)} ek paket, {sum(v[1] for v in packs)/2**30:.2f} GiB')
    print(f'İsteğe bağlı eskizler {len(sketches)} çizim, {sum(v[1] for v in sketches)/2**20:.2f} MiB')
    if not mandatory:
        raise ValueError('Bu commit paketlenmiş oyun kaynaklarını içermiyor. Dalı ve sürümü kontrol edin.')
    selected=mandatory+sketches if a.eskizler else mandatory
    prepare='python3 devam.py --hazirla'+(' --eskizler' if a.eskizler else '')
    missing,changed=verify(selected,a.kontrol or a.hazirla)
    if changed:
        print('Yerel farklar korunuyor.',len(changed),*changed[:4],sep='\n')
    if a.hazirla:
        if not has_lfs():
            raise ValueError('Git LFS kurun ve komutu tekrarlayın. https://git-lfs.com/')
        config=subprocess.run(['git','config','--get','filter.lfs.process'],cwd=ROOT,stdout=subprocess.DEVNULL)
        if config.returncode:
            run('git','lfs','install','--local')
        if missing:
            # Özel teslim paketleri aktar.py ile isteğe bağlı alınır.
            if changed:
                raise ValueError('Önce yerel farkları gözden geçirin. İndirme başlamadı.')
            paths='Varliklar/**,Kaynak/**'+(','+SKETCHES+'**' if a.eskizler else '')
            run('git','lfs','pull','--include='+paths,'--exclude=')
            missing,changed=verify(selected,True)
    if missing:
        print(f'Eksik veya indirilmemiş {len(missing)} kaynak',*missing[:4],sep='\n')
        print('Git LFS kuruluysa '+prepare+' çalıştırın.')
    if missing or changed:
        return 2
    node,npm=shutil.which('node'),shutil.which('npm')
    need=any(not (GAME/'node_modules'/name/'package.json').exists() for name in ['esbuild','three','meshoptimizer'])
    if need and a.hazirla:
        if not (node and npm):
            raise ValueError('Node.js 22 veya 24 ve npm gerekiyor.')
        run(npm,'ci','--no-audit','--no-fund',cwd=GAME)
        need=False
    if need:
        print('Kaynaklardan derleme için npm ci --prefix Kaynak/oyun3d çalıştırın.')
    if a.kontrol or a.hazirla:
        if a.eskizler:
            verify_origins(sketches)
        print('LFS kaynakları SHA-256 ile doğrulandı. Hazır oyun sınanıyor.',flush=True)
        run(sys.executable,'-B','derle.py','--kontrol')
    print('Oyun için index.html dosyasını açın. Ek teslimler için python3 aktar.py çalıştırın.')
    return 0


if __name__=='__main__':
    try:
        sys.exit(main())
    except (ValueError,OSError,subprocess.CalledProcessError) as exc:
        sys.exit('Kurulum denetlenemedi. '+str(exc))
