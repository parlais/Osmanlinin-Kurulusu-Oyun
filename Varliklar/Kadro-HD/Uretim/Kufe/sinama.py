"""Küfeyi okumadan, görünür ve gizli iki gerçek üçgen kesişimini doğrula."""
from temel import np,kontrol
from olc import temas
from gorus import izle,motor,ACILAR

def test(ortulu):
    # Yatay ve dikey iki üçgen 80 mm boyunca kesişiyor. Dışlarına
    # yerleştirilen kapalı küpü uzaklaştırınca aynı çizgi yeniden görünür.
    tri=np.array([[-.1,-.1,0],[.1,-.1,0],[0,.1,0],
                  [0,-.05,-.08],[0,-.05,.08],[0,.05,.02]],float)
    cube=np.array([[.25*s,.25*t,.25*u] for s in (-1,1) for t in (-1,1) for u in (-1,1)])
    if not ortulu:cube+=[2.293,3.31,2.043]
    edges=[]
    for bit in (1,2,4):
        u,v=[b for b in (1,2,4) if b!=bit]
        for k in (0,bit):edges.extend([[k,k+u,k+u+v],[k,k+u+v,k+v]])
    p=np.ascontiguousarray(np.vstack([tri,cube]),np.float64)
    p[3:6,1]-=2.
    f=np.ascontiguousarray(np.vstack([[[0,1,2],[3,4,5]],np.array(edges)+6]),np.int32)
    ids=np.zeros((len(p),4),np.int32)
    ids[3:6,0]=1
    w=np.zeros((len(p),4),np.float64)
    w[:,0]=1.
    role=np.ones(len(f),np.int32)
    role[1]=6
    mat=np.tile(np.eye(4)[:3],(1,2,1,1))
    mat[0,1,1,3]=2.
    def check(lib,bak,tek=False):
        handle=lib.start(len(p),len(f),p.ctypes.data,f.ctypes.data,role.ctypes.data)
        out=np.zeros((1,12,12,11),np.float64)
        try:
            if bak:return out,izle(lib,handle,1,ids,w,mat,out,tek)
            lib.scan(handle,1,2,ids.ctypes.data,w.ctypes.data,mat.ctypes.data,out.ctypes.data)
            return out
        finally:lib.finish(handle)
    ref=check(temas.engine(),False)
    b,lens=check(motor(),True)
    kontrol(np.max(abs(b[...,:7]-ref[...,:7]))<1.e-9,'Kesit ve görünüm motorları ayrıştı.')
    curve=b[0,6,1,0]
    kontrol(abs(curve-.08)<1.e-9 and b[0,6,1,1]==1,'Gerçek kesişim kayboldu.')
    if ortulu:kontrol(lens.sum()==0,'Kapalı küp içindeki kesişim görünmemeli.')
    else:
        kontrol(np.allclose(lens[0,6,1],curve),'Açık kesişim bütün açılardan görünmeli.')
        _,tek=check(motor(),True,True)
        def goren(angle):return tek[0,6,1,ACILAR.index((angle,0))]>0
        kontrol(goren(-30) and not goren(30) and not goren(-150),'Tek taraflı yüz yönleri uyuşmuyor.')
    return float(curve)*1000

def sinama():
    return dict(yon=len(ACILAR),acikMm=round(test(False),6),gizliMm=round(test(True),6),
                tekTarafKontrol=True)

if __name__=='__main__':
    r=sinama()
    print(f"{r['yon']} yön denetlendi. Açıkta {r['acikMm']:.2f} mm görünür. Kapalı küpte {r['gizliMm']:.2f} mm gizli.")
