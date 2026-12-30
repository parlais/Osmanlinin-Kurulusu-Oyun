"""Kamera yönlerinden görülebilen kesitlerin uzunluklarını ölç."""
import ctypes as ct
from functools import lru_cache
import subprocess, tempfile
from temel import HERE,Path,V,np,kontrol

T=V/'Kadro-HD/Uretim/Temas'
ACILAR=[(y,p) for p in (0,16,32) for y in range(-150,181,30)]
def yonler():
    y,p=np.deg2rad(ACILAR).T
    dirs=np.column_stack([np.sin(y)*np.cos(p),np.sin(p),np.cos(y)*np.cos(p)])
    dirs[np.abs(dirs)<1.e-12]=1.e-12
    return np.ascontiguousarray(dirs,np.float64)

@lru_cache(maxsize=1)
def motor():
    with tempfile.TemporaryDirectory() as folder:
        dest=Path(folder)/'gorus.so'
        subprocess.run(['g++','-std=c++17','-O3','-march=native','-fPIC','-shared',
                        '-I',str(T),str(HERE/'gorus.cpp'),'-o',str(dest)],check=True)
        lib=ct.CDLL(str(dest))
    ptr=ct.c_void_p
    lib.start.argtypes=[ct.c_int,ct.c_int]+[ptr]*3
    lib.start.restype=ptr
    lib.finish.argtypes=[ptr]
    lib.finish.restype=None
    lib.bak.argtypes=[ptr,ct.c_int,ct.c_int]+[ptr]*4+[ct.c_int,ptr,ptr,ct.c_int]
    lib.bak.restype=None
    return lib

def izle(lib,handle,count,ids,weights,mat,b,tek_taraf=False):
    d=yonler()
    lens=np.zeros((len(b),12,12,len(d)),np.float64)
    lib.bak(handle,len(b),2*count,ids.ctypes.data,weights.ctypes.data,
            mat.ctypes.data,b.ctypes.data,len(d),d.ctypes.data,lens.ctypes.data,int(tek_taraf))
    kontrol(np.all(lens<=b[:,:,:,0,None]+1.e-8),'Görünür kesit toplam kesitten fazla.')
    return lens

def rapor(time,visible,total):
    # Her açıda piksel boyutundan bağımsız tek bir uzunluk ölçüsü.
    ix,cam=np.unravel_index(visible.argmax(),visible.shape)
    any_seen=bool(np.any(visible>0.))
    counts=(visible>0).any(1)
    worst=int(np.argmax(total))
    return dict(gorunenAnahtar=int(counts.sum()),zirveMm=round(float(visible[ix,cam])*1000,4),
                zirveSn=round(float(time[ix]),5) if any_seen else None,
                yonDerece=ACILAR[cam] if any_seen else None,
                kesitZirveSn=round(float(time[worst]),5),kesitZirveMm=round(float(total[worst])*1000,3),
                acilar=[list(ACILAR[i])+[round(float(value)*1000,4),
                                        round(float(time[np.argmax(visible[:,i])]),5)]
                        for i,value in enumerate(visible.max(0)) if value>0.])
