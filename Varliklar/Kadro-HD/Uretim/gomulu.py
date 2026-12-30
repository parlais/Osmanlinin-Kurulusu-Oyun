"""Tek dosyalık veya bölümlü galeriden modeli belleğe al. JavaScript çalıştırılmaz.

Paketlenmiş hafif modellerin geçici bir ikinci kopyasını tutmak gerekmez.
Dosyayı doğrularken ve yeni sayfa derlerken aynı SHA-256 kaydı kullanılır.
"""
from pathlib import Path
import gzip,io,mmap,re
from onizleme import read_page_entry
from kaynak import sha,insist

def model(page,code,expected):
    insist(re.fullmatch(r'K[0-9]{2}',code),'Karakter kodu gerekli')
    size=expected['bytes']
    insist(0<size<=80_000_000,'Hafif model boyut sınırı')
    tag=b'<script type="application/octet-stream" id="'+code.encode('ascii')+b'-yeni">'
    with Path(page).open('rb') as source,mmap.mmap(source.fileno(),0,access=mmap.ACCESS_READ) as html:
        start=html.find(tag)
        insist(start>=0,'Önizleme gömülü değil '+code)
        start+=len(tag)
        end=html.find(b'</script>',start,start+2*size+4096)
        insist(end>start,'Eksik veri '+code)
        data=read_page_entry(page,html[start:end],code,expected)
    with gzip.GzipFile(fileobj=io.BytesIO(data)) as compressed:
        glb=compressed.read(size+1)
    insist(len(glb)==size and glb[:4]==b'glTF' and sha(glb)==expected['sha256'],'Önizleme özeti uyuşmuyor '+code)
    return glb

def preview(folder,code,expected,page=None):
    path=Path(folder)/'cep.glb'
    if not path.exists() and page:
        return model(page,code,expected)
    raw=path.read_bytes()
    insist(len(raw)==expected['bytes'] and sha(raw)==expected['sha256'],'Hafif önbellek uyuşmuyor '+code)
    return raw
