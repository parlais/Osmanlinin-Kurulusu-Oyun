"""K30. Sağ gözün UV adasını aynı atlasın boş bölümüne aç.

Daralan eski adada aynı renk örneği birden çok göz kapağı ve göz bebeği
noktasına düşüyordu. Yalnız o adanın koordinatlarını değiştir. Taralı
alanın 8K renkte ve karşılık gelen iki 4K haritada boş olmasını denetle.
"""
import io, struct, subprocess
from pathlib import Path
import numpy as np
from PIL import Image


def ac(p, u, f, h):
    if abs(h-1.76)>.00005:
        raise ValueError("Beklenmeyen göz yüksekliği")
    x=400.+p[:,0]*(4000./h)
    y=4000.-p[:,1]*(4000./h)
    U,V=(u*8192).T
    sec=((U>=3954)&(U<=4070)&(V>=7804)&(V<=8026)&
         (x>=250)&(x<=329)&(y>=426)&(y<=471)&(p[:,2]>.092))
    aralik=743 if len(f)>1000000 else 60
    if int(sec.sum())!=aralik:
        raise ValueError(('Göz UV sayısı',sec.sum(),aralik))
    # Yüzeyin geri kalanında bu bölgeyle çakışan bir üçgen olmasın.
    for parca in np.array_split(f,32):
        durum=sec[parca]
        if np.any(durum.any(1)!=durum.all(1)):
            raise ValueError('UV adasının dışında bağlantı var')
        yatay=U[parca]
        aday=(yatay.min(1)<5528)&(yatay.max(1)>5224)
        dikey=V[parca[aday]]
        if np.any((dikey.min(1)<816)&(dikey.max(1)>624)):
            raise ValueError('Göz için ayrılan bölge boş değil')
    yeni=u.copy()
    yeni[sec,0]=(5376.+(x[sec]-289.)*3.)/8192.
    yeni[sec,1]=(720.+(y[sec]-449.)*3.)/8192.
    return yeni,sec


def teget(t,n,sec):
    # Yerel U sağa, V aşağıya. Yeni adada mikro normal nötr.
    out=t.copy()
    a=n[sec]
    tx=np.array([1.,0.,0.])-a*a[:,0,None]
    norm=np.linalg.norm(tx,axis=1)
    if norm.min()<1e-5:
        raise ValueError('Tanımsız göz teğeti')
    out[sec,:3]=tx/norm[:,None]
    out[sec,3]=-1.
    return out


def aktar(once,sonra,f,sec,jpeg,arac,kanal):
    # Renk tabanını ve pürüzlülüğü özgün adadan al. Portre daha sonra
    # diğer yüz bölgeleriyle birlikte yeni adanın renk tabanına işlenir.
    boy=8192 if kanal=='renk' else 4096
    al=f[sec[f[:,0]]]
    v,tri=np.unique(al.ravel(),return_inverse=True)
    uv=once[v]*boy
    a,b=np.floor(uv.min(0)).astype(int)-4
    c,d=np.ceil(uv.max(0)).astype(int)+4
    if kanal=='normal':
        parca=Image.new('RGB',(4,4),(128,128,255))
        eski=np.full_like(uv,1.5)
    else:
        with Image.open(io.BytesIO(jpeg)) as kaynak:
            if kaynak.size!=(boy,boy) or kaynak.mode!='RGB':
                raise ValueError('Beklenmeyen UV kaynağı')
            parca=kaynak.crop((int(a),int(b),int(c),int(d)))
        eski=uv-[a,b]
    vals=np.column_stack((sonra[v]*boy,np.zeros((len(v),3)),eski)).astype('<f4')
    ham=struct.pack('<IIIII',len(v),len(al),*parca.size,len(jpeg))
    ham+=jpeg+parca.tobytes()+vals.tobytes()+tri.astype('<u4').tobytes()
    sonuc=subprocess.run([str(Path(arac).resolve()),'--goz-'+kanal],input=ham,
                         stdout=subprocess.PIPE,check=True).stdout
    if not sonuc.startswith(b'\xff\xd8') or not sonuc.endswith(b'\xff\xd9'):
        raise ValueError('Göz kaplaması yazılamadı')
    return sonuc
