"""Beylikten Cihana teslimlerini Git LFS dosyalarından doğrulayarak aç."""
import argparse
from contextlib import ExitStack
from hashlib import sha256
import json
import os
from pathlib import Path, PurePosixPath, PureWindowsPath
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile

from Aktarim.zipler import kur as zip_kur

ROOT = Path(__file__).resolve().parent
DATA = ROOT/'Aktarim'
POINTER = b'version https://git-lfs.github.com/spec/v1\n'


def check(ok, message):
    if not ok:
        raise ValueError(str(message))


def child(base, name):
    win = PureWindowsPath(name)
    p = PurePosixPath(name)
    check(p.parts and not win.drive and not win.is_absolute() and not p.is_absolute()
          and all(x.casefold().rstrip(' ') not in {'..','.git','.git.'} for x in p.parts)
          and name == p.as_posix() and '\\' not in name
          and ':' not in name and '\x00' not in name, f'Geçersiz yol {name!r}')
    target = base
    for part in p.parts:
        target = target/part
        check(not target.is_symlink(),f'Sembolik bağlantı atlanamaz {target}')
    check(target.resolve().is_relative_to(base.resolve()), name)
    return target


def digest(path):
    h = sha256()
    with path.open('rb') as src:
        for b in iter(lambda:src.read(1024*1024), b''):
            h.update(b)
    return h.hexdigest()


def validate(path,size,h):
    check(path.is_file() and path.stat().st_size==size, f'Boyut uyuşmuyor veya eksik {path}')
    check(digest(path)==h, f'SHA-256 uyuşmuyor {path}')


def load(base):
    path = base/'dizin.json'
    check(path.is_file(), 'Aktarim/dizin.json eksik. Git deposunun güncel sürümünü alın.')
    doc = json.loads(path.read_bytes())
    check(doc.get('surum')==1, 'Bu dizin sürümü desteklenmiyor.')
    check(not any(n.casefold() in {'.git','..'} for n in doc['dosyalar']), 'Geçersiz ad')
    check(len(set(k.casefold() for k in doc['dosyalar']))==len(doc['dosyalar']), 'Çakışan dosya adı')
    return doc


def hashes(doc,name):
    row = doc['dosyalar'][name]
    if name in doc['arsivler']:
        z = doc['arsivler'][name]
        check(row[1:]==[z['boyut'],z['sha256']],name)
        return (m['sha256'] for m in z['uyeler'])
    return (row[2],)


def plan(doc,names,base):
    inputs = {}
    packets = set()
    for h in {x for n in names for x in hashes(doc,n)}:
        size,source = doc['icerik'][h]
        if isinstance(source,str):
            check(source.startswith(('Kaynak/','Varliklar/')),source)
            inputs[child(ROOT,source)] = (size,h)
            continue
        for index in source:
            check(type(index) is int and 0<=index<len(doc['bloklar']), 'Geçersiz blok')
            packets.add(doc['bloklar'][index][0])
    for part in sorted(packets):
        check(type(part) is int and 0<=part<len(doc['paketler']), 'Geçersiz paket')
        name,hashval,n = doc['paketler'][part]
        check(re.fullmatch(r'[a-z]+-\d{3,}\.zip',name),name)
        inputs[child(base,'Paketler/'+name)] = (n,hashval)
    return inputs


def pull(inputs,offline):
    missing = []
    for path,(size,h) in inputs.items():
        if path.is_file() and path.stat().st_size==size:
            continue
        if path.is_file():
            with path.open('rb') as f:
                pointer = f.read(256)
            check(pointer.startswith(POINTER) and f'oid sha256:{h}\n'.encode() in pointer,
                  f'Yerel dosya farklı, değiştirilmedi {path}')
        if not path.is_relative_to(ROOT) or offline:
            raise ValueError(f'Girdi eksik {path}. Git LFS ile indirin.')
        rel = path.relative_to(ROOT).as_posix()
        check(not any(c in rel for c in ',!*?[]'), rel)
        missing.append(rel)
    if missing:
        # Bir çalışma ağacındaki silinmiş veya değiştirilmiş kaynaklar korunur.
        print(f'{len(missing)} eksik dosya Git LFS ile alınıyor.',flush=True)
        subprocess.run(['git','lfs','version'],cwd=ROOT,check=True)
        for start in range(0,len(missing),60):
            batch = ','.join(missing[start:start+60])
            subprocess.run(['git','lfs','pull','--include='+batch,'--exclude='],cwd=ROOT,check=True)
    for path,(size,h) in inputs.items():
        validate(path,size,h)


class Reader:
    def __init__(self,base,doc,stack):
        self.base,self.doc,self.stack = base,doc,stack
        self.opened = {}

    def part(self,i):
        packet,h,n = self.doc['bloklar'][i]
        check(0<n<=8*1024**2, 'Geçersiz parça boyutu')
        if packet not in self.opened:
            path = self.base/'Paketler'/self.doc['paketler'][packet][0]
            self.opened[packet] = self.stack.enter_context(zipfile.ZipFile(path))
        z = self.opened[packet]
        item = z.getinfo(h)
        check(item.file_size==n, 'Beklenmeyen parça boyutu')
        b = z.read(item)
        check(sha256(b).hexdigest()==h, 'Parça doğrulanamadı '+h)
        return b

    def content(self,h):
        size,src = self.doc['icerik'][h]
        if isinstance(src,str):
            data = child(ROOT,src).read_bytes()
        else:
            data = b''.join(self.part(i) for i in src)
        check(len(data)==size and sha256(data).hexdigest()==h, 'İçerik doğrulanamadı '+h)
        return data

    def write(self,name,out):
        _,size,h = self.doc['dosyalar'][name]
        if name in self.doc['arsivler']:
            zip_kur(self.doc['arsivler'][name], self.content, out)
        else:
            data = self.content(h)
            check(len(data)==size, name)
            check(out.write(data)==size, name)


class Sink:
    def __init__(self):
        self.h = sha256()
        self.total = 0

    def write(self,b):
        self.h.update(b)
        self.total += len(b)
        return len(b)


def install(path,reader,name,n,h):
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile('wb',dir=path.parent,delete=False,suffix='.part') as f:
        temp = Path(f.name)
    try:
        with temp.open('wb') as f:
            reader.write(name,f)
        validate(temp,n,h)
        # 'link' var olan bir hedefi sessizce değiştirmez.
        try:
            os.link(temp,path)
        except FileExistsError:
            validate(path,n,h)
        except OSError:
            # Bazı Windows veya harici disk dosya sistemlerinde bağlantı yoktur.
            with temp.open('rb') as src, path.open('xb') as dst:
                try:
                    shutil.copyfileobj(src,dst)
                except BaseException:
                    dst.close()
                    path.unlink(missing_ok=True)
                    raise
            validate(path,n,h)
    finally:
        temp.unlink(missing_ok=True)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    task = cli.add_mutually_exclusive_group()
    task.add_argument('--kur',action='store_true',help='Eksik teslimleri kur, farklı yerel dosyaları koru.')
    task.add_argument('--kontrol',action='store_true',help='Kurulmuş dosyaları ağsız sınar.')
    task.add_argument('--sina',action='store_true',help='Paketleri dosya yazmadan baştan kurup karşılaştır.')
    cli.add_argument('--grup',nargs='+',choices=['harita','temel','kadro','arsiv'],help='Varsayılan tüm gruplar.')
    cli.add_argument('--dosya',nargs='+',help='Yalnız dizindeki tam göreli adlar.')
    cli.add_argument('--hedef',type=Path,default=ROOT/'Teslim')
    cli.add_argument('--cevrimdisi',action='store_true',help='Git LFS indirmesi yapma.')
    cli.add_argument('--kaynak',type=Path,default=DATA,help='Sınanacak paket ve dizin konumu.')
    args = cli.parse_args()
    base,out = args.kaynak.resolve(),args.hedef.resolve()
    doc = load(base)
    rows = doc['dosyalar']
    selected = set(args.dosya or rows)
    check(selected<=rows.keys(),f'Tanınmayan teslim dosyası {sorted(selected-rows.keys())[:2]}')
    names = sorted(n for n in selected if not args.grup or rows[n][0] in args.grup)
    check(names,'Seçilen grupta dosya yok.')
    for group in doc['asamalar']:
        group_names = [n for n in names if rows[n][0]==group]
        if group_names:
            print(f'{group:8}  {len(group_names):4} dosya  {sum(rows[n][1] for n in group_names)/2**30:.3f} GiB')
    if not (args.kur or args.sina or args.kontrol):
        print('Açmak için python3 aktar.py --kur kullanın. Seçenekler için --help.')
        return
    todo=[]
    if not args.sina:
        check(out!=ROOT and not out.is_relative_to(ROOT/'.git') and not out.is_relative_to(DATA),
              'Teslim için ayrı bir dizin seçin.')
    for name in names:
        if args.sina:
            todo.append(name)
            continue
        path = child(out,name)
        _,n,h = rows[name]
        if args.kontrol or path.exists():
            validate(path,n,h)
        else:
            todo.append(name)
    if todo:
        if args.kur:
            out.mkdir(exist_ok=True,parents=True)
            need = sum(rows[name][1] for name in todo)
            check(shutil.disk_usage(out).free>=need,f'Çıktılar için en az {need/2**30:.2f} GiB boş yer gerekli.')
        inputs = plan(doc,todo,base)
        print('Kaynaklar doğrulanıyor.',flush=True)
        pull(inputs,args.cevrimdisi)
        with ExitStack() as stack:
            reader = Reader(base,doc,stack)
            for i,name in enumerate(todo,1):
                _,n,h = rows[name]
                if args.sina:
                    sink = Sink()
                    reader.write(name,sink)
                    check(sink.total==n and sink.h.hexdigest()==h,name)
                else:
                    install(child(out,name),reader,name,n,h)
                if i%50==0 or name in doc['arsivler'] or i==len(todo):
                    print(f'{i}/{len(todo)} {name}',flush=True)
    print('SHA-256 doğrulandı',len(names),'dosya',sum(rows[n][1] for n in names),'bayt')


if __name__=='__main__':
    try:
        main()
    except (ValueError,KeyError,IndexError,zipfile.BadZipFile,OSError,subprocess.CalledProcessError) as exc:
        sys.exit('Aktarım durdu. '+str(exc))
