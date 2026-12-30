"""Yerel karakter önizlemeleri. JavaScript çalıştırmadan kaynak ve özet denetimi."""
import base64, gzip, hashlib, os, re, tempfile
from pathlib import Path
from kaynak import insist, sha

def signature(js):
    return b'sha256-'+base64.b64encode(hashlib.sha256(js).digest())

def new_name(code, digest):
    insist(re.fullmatch(r'K[0-9]{2}',code) and re.fullmatch(r'[0-9a-f]{64}',digest),'Önizleme kodu veya dosya özeti')
    return 'Onizleme/'+code+'-'+digest+'.js'

def wrapper(code):
    return b'window.bcOnizleme("'+code.encode('ascii')+b'","', b'");\n'

def publish(page, role, old_source, old, new):
    """Önceden kullanılan dosyalar sabit kalır. Yeni gövde için içerik özeti adın parçasıdır."""
    key,slug=role['code'],role['id']
    insist(re.fullmatch('[a-z0-9-]+',slug),'Oyundaki kişi kodu')
    before='Onizleme/Once/'+slug+'.js'
    after=new_name(key,sha(new))
    a,b=page.parent/before,page.parent/after
    a.parent.mkdir(parents=True,exist_ok=True)
    raw=old_source.read_bytes()
    insist(raw==b'window.bcHareket("'+slug.encode('ascii')+b'","'+base64.b64encode(old)+b'");\n','Eski model kaydında beklenmeyen veri')
    if not a.exists():os.link(old_source,a)
    insist(not a.is_symlink() and a.read_bytes()==raw,'Eski model önizlemesi farklı')
    left,right=wrapper(key)
    if b.exists():
        # Daha önce kurulan bölümün yeniden sıkıştırılması gerekmiyor.
        insist(not b.is_symlink() and b.stat().st_size<=2*len(new)+4096,'Önizleme yolu veya boyutu')
        body=b.read_bytes()
        decoded=unpack(body,key)
        import io
        with gzip.GzipFile(fileobj=io.BytesIO(decoded)) as src:
            insist(src.read(len(new)+1)==new,'Mevcut önizlemede farklı içerik')
    else:
        body=left+base64.b64encode(gzip.compress(new,compresslevel=5,mtime=0))+right
        with tempfile.NamedTemporaryFile(dir=b.parent,delete=False) as f:
            tmp=Path(f.name)
            f.write(body)
        try:
            os.link(tmp,b)
        finally:
            tmp.unlink(missing_ok=True)
    return {'eski':b'@'+before.encode('ascii')+b'|'+signature(raw),
            'yeni':b'@'+after.encode('ascii')+b'|'+signature(body)}

def unpack(body,code):
    left,right=wrapper(code)
    insist(body.startswith(left) and body.endswith(right),'Önizleme paketi geçersiz')
    return base64.b64decode(body[len(left):-len(right)],validate=True)

def read_page_entry(page,entry,code,expected):
    if not entry.startswith(b'@'):
        return base64.b64decode(entry,validate=True)
    filename=new_name(code,expected['sha256'])
    name,_,digest=entry.partition(b'|')
    insist(name==b'@'+filename.encode('ascii'),'Önizleme konumu geçersiz '+code)
    p=Path(page).parent/filename
    insist(not p.is_symlink() and p.stat().st_size<=2*expected['bytes']+4096,'Önizleme boyutu')
    body=p.read_bytes()
    insist(signature(body)==digest,'Önizleme dosya özeti farklı '+code)
    return unpack(body,code)
