"""Studio'dan gelen GLB'leri sakla ve SHA-256 denetimiyle bire bir geri aç.

Kullanım: python kaynak.py K33 --ac /tmp/bellek
K33/K33.glb ve K33/Studio/kaynak.zst birlikte asıl kaynağı oluşturur.
Bu komutlar Studio'ya bağlanmaz, dosya yüklemez ve kredi harcamaz.
"""
import argparse, hashlib, json, struct, sys, subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
try:
    import zstandard as zst
except ImportError:
    from compression import zstd as zst
ROOT=Path(__file__).resolve().parents[1]
def sha(data):return hashlib.sha256(data).hexdigest()
def meta(path):return json.loads(path.read_text('utf-8'))
def insist(test,msg):
    if not test:raise ValueError(msg)
def u32(s,i=0):
    return struct.unpack_from('<I',s,i)[0]
def pictures(b):
    insist(b[:4]==b'glTF' and len(b)==u32(b,8),'GLB')
    size=u32(b,12)
    doc=json.loads(b[20:20+size])
    for item in doc['images']:
        v=doc['bufferViews'][item['bufferView']]
        insist(not v['buffer'],'Eksik görsel')
        start=28+size+v.get('byteOffset',0)
        yield start,b[start:start+v['byteLength']]
def encode(x):return struct.pack('<I',len(x))+x
def split(x):
    n=x.index(b'\xff\xda')+2
    n+=int.from_bytes(x[n:n+2],'big')
    insist(x[-2:]==b'\xff\xd9','JPEG sonu')
    return x[:n],x[n:-2].replace(b'\xff\x00',b'\xff')
def delta(src,dst,tool):
    _,a=split(src)
    header,b=split(dst)
    cmd=[str(Path(tool).resolve())]
    raw=subprocess.run(cmd,input=encode(a)+encode(b),stdout=subprocess.PIPE,check=True).stdout
    return encode(header)+raw
def read_delta(src,patch):
    _,a=split(src)
    i=u32(patch)+4;out=bytearray()
    while i<len(patch):
        k,n=struct.unpack_from('<II',patch,i);i+=8
        if k==0xffffffff:
            out+=patch[i:i+n];i+=n
        else:
            pos,shift=divmod(k,8)
            insist(pos+n+int(shift>0)<=len(a),'Geçersiz aralık')
            if shift:
                v=int.from_bytes(a[pos:pos+n+1],'big')
                out+=((v >> (8-shift)) & ((1<<(8*n))-1)).to_bytes(n,'big')
            else:out+=a[pos:pos+n]
        insist(len(out)<100_000_000,'Boyut sınırı')
    insist(i==len(patch),'Eksik kayıt')
    return patch[4:4+u32(patch)]+out.replace(b'\xff',b'\xff\0')+b'\xff\xd9'

def verify(folder,master,proxy):
    studio=folder/'Studio'
    a=meta(studio/'ham.json')
    b=meta(studio/'girdi.is.json')['inputs']['model']
    insist(sha(master)==a['sha256'] and sha(proxy)==b['sha256'],'Kaynak özeti uyuşmadı')
    return master,proxy
def packed(folder,tool,level=16,*,originals=None):
    stage=folder/'Studio'
    if originals is None:
        originals=(stage/'ham.glb').read_bytes(),(stage/'iskelet-girdisi.glb').read_bytes()
    master,proxy=verify(folder,*originals)
    body=(folder/(folder.name+'.glb')).read_bytes()
    insist(sha(body)==meta(folder/'denetim.json')['sha256'],'Ana modelin denetimi güncel olmalı')
    base=list(pictures(body))
    b=bytearray(master);links=[];parts=bytearray()
    for i,(start,data) in enumerate(pictures(master)):
        ref=base[i][1]
        change=b'' if data==ref else delta(ref,data,tool)
        if change:insist(read_delta(ref,change)==data,'Doku özeti uyuşmadı')
        links.append([start,len(data),sha(ref),len(change)])
        b[start:start+len(data)]=bytes(len(data));parts+=change
    head=json.dumps(dict(v=1,links=links,proxy=len(proxy))).encode()
    blob=encode(head)+parts+proxy+b
    if hasattr(zst,'ZstdCompressor'):
        return zst.ZstdCompressor(level=level,write_checksum=True).compress(blob)
    return zst.compress(blob,level=level)
def unpacked(folder,pkg=None):
    stage=folder/'Studio'
    if pkg is None:pkg=(stage/'kaynak.zst').read_bytes()
    if hasattr(zst,'ZstdDecompressor'):
        n=zst.frame_content_size(pkg)
        insist(0<n<120_000_000,'Boyut sınırı')
    payload=zst.decompress(pkg)
    i=u32(payload)+4
    head=json.loads(payload[4:i])
    insist(head['v']==1,'Sürüm')
    body=(folder/(folder.name+'.glb')).read_bytes()
    links=head['links']
    base=list(pictures(body))
    insist(len(base)==len(links),'Doku sayısı')
    fill=[]
    for (_,src),(start,n,digest,m) in zip(base,links):
        insist(sha(src)==digest,'Ana modelin dokusu değişmiş')
        x=read_delta(src,payload[i:i+m]) if m else src
        insist(len(x)==n,'Doku uzunluğu')
        fill.append((start,x));i+=m
    proxy=payload[i:i+head['proxy']];i+=len(proxy)
    master=bytearray(payload[i:])
    for start,x in fill:master[start:start+len(x)]=x
    return verify(folder,bytes(master),proxy)
def path_for(folder):
    stage=folder/'Studio'
    p=stage/'ham.glb'
    if p.is_file():
        insist(sha(p.read_bytes())==meta(stage/'ham.json')['sha256'],'Kaynak özeti')
        return p
    return unpacked(folder)[0]
def save(folder,where,only=False):
    where.mkdir(parents=True,exist_ok=True)
    for name,b in zip(('ham.glb','iskelet-girdisi.glb'),unpacked(folder)):
        p=where/name
        if not only:
            if p.exists():
                insist(p.read_bytes()==b,'Hedefte farklı dosya mevcut')
            else:
                with p.open('xb') as dest:dest.write(b)
                insist(p.read_bytes()==b,'Yazma denetimi')
        print(folder.name,name,len(b),sha(b))
def package(folder,out,tool,level=16):
    b=packed(folder,tool,level)
    check=unpacked(folder,b)
    out.parent.mkdir(parents=True,exist_ok=True)
    if out.exists() and out.read_bytes()!=b:
        raise ValueError('Hedefte farklı paket var')
    if not out.exists():
        with out.open('xb') as f:f.write(b)
    insist(unpacked(folder,out.read_bytes())==check,'Yazma denetimi')
    print(folder.name,'Orijinal bayt',sum(map(len,check)),'paket',len(b),'kayıpsız doğrulandı')
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('code')
    mode=ap.add_mutually_exclusive_group(required=True)
    mode.add_argument('--ac',type=Path)
    mode.add_argument('--paket',type=Path)
    mode.add_argument('--dene',action='store_true')
    ap.add_argument('--arac',type=Path)
    ap.add_argument('--seviye',type=int,default=16)
    a=ap.parse_args()
    folder=ROOT/a.code
    insist(folder.parent==ROOT and (folder/'Studio').is_dir(),'Karakter dosyası')
    if a.paket:
        with TemporaryDirectory() as d:
            tool=a.arac or Path(d)/'ortak'
            if not a.arac:subprocess.run(['g++','-std=c++17','-O3',str(Path(__file__).with_name('ortak.cpp')),'-o',str(tool)],check=True)
            package(folder,a.paket,tool,a.seviye)
    else:save(folder,a.ac or folder,a.dene)
if __name__=='__main__':main()
