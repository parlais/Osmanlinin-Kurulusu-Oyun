"""Teslimin kopyasız, kayıpsız ve seçilebilir Git LFS paketlerini üretir.

Özgün Teslim dizinine ve Git durumuna yazmaz. Paketleri yeni, boş bir dizinde
sırasıyla harita, temel, arsiv, kadro aşamalarında kurar. Yalnızca yayımlayan
kişinin buna ihtiyacı var. Tüketici aracı depo kökündeki aktar.py dosyasıdır.
"""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED, ZIP_STORED
import argparse
import json
import os
import struct

ROOT = Path(__file__).resolve().parents[1]
GROUPS = ('harita','temel','arsiv','kadro')
MAXIMUM = 8 * 1024**2
PART = 40 * 1024**2


def hashfile(path):
    h = sha256()
    with path.open('rb') as src:
        for buf in iter(lambda:src.read(1024*1024), b''):
            h.update(buf)
    return h.hexdigest()


def group(p):
    if p.suffix == '.zip':
        return 'arsiv'
    if p.parts[0] in ('Sahneler','Maketler','Seferler','Sogut-2K.glb'):
        return 'harita'
    if p.parts[0] in ('Kadro-HD','Ayse-Hatun','Gezi.html','SHA256SUMS.txt','Dosyalar.html'):
        return 'kadro'
    return 'temel'


def pieces(buf):
    """Aynı ağın tekrarlanan glTF tamponlarını bul. Özgün hizalama korunur."""
    ends = {0,len(buf)}
    if buf[:4] == b'glTF':
        size,version,length,first,kind = struct.unpack_from('<4s4I',buf,0)
        if version!=2 or length!=len(buf) or kind!=0x4e4f534a:
            raise ValueError('GLB başlığı geçersiz')
        doc = json.loads(buf[20:20+first])
        base = 28+first
        for view in doc.get('bufferViews',[]):
            if view.get('buffer',0) or view['byteLength']<2048:
                continue
            off = base+view.get('byteOffset',0)
            end = off+view['byteLength']
            if not 0<=off<=end<=len(buf):
                raise ValueError('GLB tamponu dosyanın dışına taşmış')
            ends.update((off,end))
    data = memoryview(buf)
    start = 0
    for end in sorted(ends):
        for offset in range(start,end,MAXIMUM):
            yield data[offset:min(offset+MAXIMUM,end)]
        start = end


def binaries(base):
    """Yalnızca Git LFS nesnelerine başvur, değişebilen kaynak metinlerini göm."""
    from subprocess import check_output
    rows = check_output(['git','ls-files','-c','-o','--exclude-standard','-z'],cwd=ROOT)
    attrs = check_output(['git','check-attr','-z','--stdin','filter'],cwd=ROOT,input=rows)
    paths = set()
    for name,attr,val in zip(*[iter(attrs.split(b'\0')[:-1])]*3):
        if val==b'lfs' and name.startswith((b'Varliklar/', b'Kaynak/')):
            paths.add(os.fsdecode(name))
    sources = {}
    for name in sorted(paths):
        if name.startswith(('Varliklar/Kadro-HD/','Varliklar/Ayse-Hatun/')) != (base=='kadro'):
            continue
        p = ROOT/name
        if p.is_symlink() or not p.is_file():
            raise ValueError(name)
        with p.open('rb') as f:
            if f.read(42).startswith(b'version https://git-lfs.github.com'):
                raise ValueError('Önce Git LFS dosyasını al '+name)
        sources.setdefault(hashfile(p),(name,p.stat().st_size))
    return sources


class Blocks:
    def __init__(self,out,data,group_name,sources):
        self.out = out
        self.data = data
        self.sources = sources
        self.name = group_name
        self.count = 0
        self.zip = None
        self.by_hash = {r[1]:i for i,r in enumerate(data['bloklar'])}

    def open(self):
        self.count += 1
        self.p = self.out/'Paketler'/f'{self.name}-{self.count:03d}.zip'
        # Bir önceki yarım derleme varsa yeni ve boş bir dizin kullan.
        self.zip = ZipFile(self.p,'x',compression=ZIP_DEFLATED,compresslevel=5)

    def close(self):
        if self.zip is None:
            return
        self.zip.close()
        self.zip = None
        record = [self.p.name,hashfile(self.p),self.p.stat().st_size]
        self.data['paketler'].append(record)
        print(record[0],record[2],record[1][:12],flush=True)

    def block(self,buf):
        h = sha256(buf).hexdigest()
        if h in self.by_hash:
            return self.by_hash[h]
        if self.zip and self.zip.fp.tell()+len(buf)>PART:
            self.close()
        if not self.zip:
            self.open()
        i = len(self.by_hash)
        self.by_hash[h] = i
        start = bytes(buf[:8])
        compressed = start.startswith((b'\x89PNG',b'\xff\xd8\xff',b'\x28\xb5\x2f\xfd',b'RIFF')) or b'ftyp' in start
        info = ZipInfo(h)
        info.external_attr = 0o100644<<16
        self.zip.writestr(info,buf,compress_type=ZIP_STORED if compressed else ZIP_DEFLATED,compresslevel=5)
        self.data['bloklar'].append([len(self.data['paketler']),h,len(buf)])
        return i

    def add(self,buf):
        h = sha256(buf).hexdigest()
        obj = self.data['icerik']
        if h in obj:
            if obj[h][0]!=len(buf):
                raise ValueError('Özet ve boyut çelişiyor')
            return h
        if h in self.sources:
            path,expected = self.sources[h]
            if expected!=len(buf):
                raise ValueError(path)
            obj[h] = [len(buf),path]
        else:
            obj[h] = [len(buf),[self.block(part) for part in pieces(buf)]]
        return h


def run(root,out,phase):
    if root==out or root in out.parents or out in root.parents:
        raise ValueError('Girdi ve çıktı ayrı dizinlerde olmalı.')
    if not (root/'Kadro-HD').is_dir() or not (root/'Sahneler').is_dir():
        raise ValueError('Teslim kök dizini bekleniyor.')
    index = out/'dizin.json'
    doc = (json.loads(index.read_bytes()) if index.exists() else
           dict(surum=1,asamalar=[],dosyalar={},icerik={},bloklar=[],paketler=[],arsivler={}))
    if list(GROUPS[:GROUPS.index(phase)])!=doc['asamalar']:
        raise ValueError('Her aşama bir kez ve sırayla çalışmalı.')
    (out/'Paketler').mkdir(parents=True,exist_ok=True)
    files = sorted((p.relative_to(root) for p in root.rglob('*') if p.is_file()))
    if any((root/p).is_symlink() for p in files):
        raise ValueError('Teslimde sembolik bağlantı var.')
    active = [p for p in files if group(p)==phase]
    if not active:
        raise ValueError(phase)
    print('Girdi',phase,len(active),flush=True)
    sources = binaries(phase) if phase!='harita' else {}
    store = Blocks(out,doc,phase,sources)
    for n,p in enumerate(active):
        src = root/p
        key = p.as_posix()
        if key in doc['dosyalar']:
            raise ValueError(key)
        if phase=='arsiv':
            from zipler import tarif
            recipe = tarif(src,store.add)
            doc['arsivler'][key] = recipe
            digest = hashfile(src)
        else:
            digest = store.add(src.read_bytes())
        doc['dosyalar'][key] = [phase,src.stat().st_size,digest]
        if (n+1)%50==0 or phase=='arsiv':
            print(phase,n+1,key,flush=True)
    store.close()
    doc['asamalar'].append(phase)
    if phase=='kadro' and set(p.as_posix() for p in files)!=set(doc['dosyalar']):
        raise ValueError('Teslim kapsamı değişti')
    tmp = index.with_suffix('.yeni')
    tmp.write_text(json.dumps(doc,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
    tmp.replace(index)
    print(phase,len(doc['dosyalar']),len(doc['bloklar']),len(doc['paketler']),sum(v[2] for v in doc['paketler']),flush=True)


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('teslim',type=Path)
    ap.add_argument('hedef',type=Path)
    ap.add_argument('asama',choices=GROUPS)
    a=ap.parse_args()
    run(a.teslim.resolve(),a.hedef.resolve(),a.asama)
