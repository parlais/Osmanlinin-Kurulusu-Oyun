"""K11 Dâvûd-i Kayserî'nin iskelete bağlı iç başparmağını koru, dış kopyasını yerel olarak al."""
import numpy as np
from el_ortak import (unit,region,laplacian,normals,tangent,sparse_weights,
                      dense_weights,clip_surface,assemble,Cut as BaseCut)

# Y yukarı ve +Z ön olan HD / tam yoğunluklu ortak bağ pozu, tüm parametreler mm.
# Sağ ve soldaki dış kopyalar farklı derinlikte, dikiş normal başparmağın köküne uzanmaz.
YAMA={
   -1:((470.,115.),(-.68,.7332),22.,.16,
       [(766,-1),(793,-4),(809,-6),(821,-8.9),(827,-10.4),(833,-10.1),
        (841,-8.6),(848,-6.6),(857,-3.4),(867,0),(878,3.7),(889,8.5),(903,13)]),
    1:((470.,82.),(-.68,.7332),22.,.16,
       [(766,-1),(793,-4),(810,-7.5),(821,-9.3),(829,-11.5),(834,-11),
        (842,-8.7),(848,-6.6),(857,-3.4),(867,0),(878,3.7),(889,8.5),(903,13)])
}

class Cut(BaseCut):
    def __init__(self,params,s):
        super().__init__(params,s,offset=.009 if s>0 else -.198)

# Her kapak için özgün atlasın aynı eldeki tırnaksız, dikişsiz deri alanı.
# Alanlar 8192 x 8192 referans pikselleri. Atlasın üç haritası aynen kalır.
ATLAS={('K11',-1):(3384,688,3528,768),('K11',1):(380,6280,524,6360)}

def cap(kod,s,number,cut,rim,links,base_n,base_j,base_w,dense):
    """Poisson eğriliği ile yumuşak avuç yüzeyi, harmonik kemik ağırlıkları."""
    from scipy.sparse.linalg import splu
    r=len(rim)
    step=.56 if dense else 2.40
    xy,f=region(cut.xy(rim),links,step)
    L,mass=laplacian(xy,f)
    w=-L[r:,:r]
    solve=splu(L[r:,r:].tocsc()).solve
    curvature=.031
    u=solve(w@((rim-cut.C)@cut.U)+mass[r:]*curvature)
    p=cut.C+xy[r:,0,None]*cut.V+u[:,None]*cut.U
    p[:,1]=xy[r:,1]
    p=np.vstack([rim,p])
    a,b,c=p[f].transpose(1,0,2)
    if np.mean(np.cross(b-a,c-a)@cut.U)<0:f=f[:,[0,2,1]]
    n=normals(p,f)
    # Eski avuç yüzeyi ile aydınlatma dikişi kalmaması için sınıra
    # yaklaşırken normal farkını kademeli olarak sıfırla.
    from scipy.sparse import diags
    shift=unit(base_n)-n[:r]
    smooth=splu((L[r:,r:]+diags(mass[r:]/81.)).tocsc()).solve
    n[r:]=unit(n[r:]+smooth(w@shift))
    n[:r]=unit(base_n)
    ax,ay,bx,by=ATLAS[kod,s]
    uv=(xy-xy.min(0))/np.ptp(xy,axis=0)
    uv=(np.array([ax,ay])+uv[:,::-1]*np.array([bx-ax,by-ay]))/8192
    # UV’nin U bileşeni +Y boyunca, V bileşeni kesit enine büyür.
    t=unit(np.cross(cut.V,n))
    t*=np.where(t[:,1]<0,-1.,1.)[:,None]
    t=tangent(n,np.column_stack([t,np.cross(n,t)@cut.V]))
    j=weights=None
    if base_j is not None:
        data,bones=dense_weights(base_j,base_w)
        ji,wi=sparse_weights(solve(w@data),bones,base_j.dtype)
        j=np.vstack([base_j,ji]);weights=np.vstack([base_w,wi])
    return (p,n,t,uv,j,weights),f


def clip(kod,s,number,cut,arrays,faces,local,dense):
    return clip_surface(kod,s,number,cut,arrays,faces,local,dense,cap=cap)[:4]

def duzelt(kod,pos,norm,tan,uv,faces,joints=None,weights=None,*,sides='RL',rapor=None):
    """Metre, bind pozu, Y yukarı, +Z ön. Sıra her iki yönde p,n,t,u,f,j,w.
    tan=None ise teğetler çağıran tarafından sonradan üretilebilir.
    joints,weights birlikte atlanabilir. Rapor için boş bir liste geçin.
    """
    if kod!='K11':raise ValueError('Bu kalıp yalnız K11 için hazırlandı')
    if (joints is None)!=(weights is None):raise ValueError('Eksik kemik verisi')
    if sides not in ('R','L','RL','LR'):raise ValueError('R, L veya RL gerekli')
    p,n,t,u,f,j,w=pos,norm,tan,uv,faces,joints,weights
    arrays=p,n,t,u,j,w
    masks=np.zeros(len(f),bool)
    plus=[]
    new=[]
    amount=0
    report=[]
    for side in sides:
        s=1 if side=='L' else -1
        mask=(p[:,0]*s>.41)&(p[:,1]>.72)&(p[:,1]<.935)&(p[:,2]>-.02)&(p[:,2]<.185)
        local=np.flatnonzero(mask)
        ix=np.flatnonzero(mask[f].all(1))
        dense=len(ix)>44000
        if not len(ix):raise ValueError(f'{kod} {side} el bulunamadı')
        # Aynı kesimi tekrar yürütme. Beklenen uç 6 mm yakınında olmalı.
        tip=np.array([-469.4,794.6,143.5] if s<0 else [473.2,791.3,105.2])
        if np.min(np.linalg.norm(p[local].astype(float)*1000-tip,axis=1))>6:
            raise ValueError(f'{kod} {side} dış kopya ucu bulunamadı')
        cut=Cut(YAMA[s],s)
        data,tri,touched,stat=clip(kod,s,0,cut,arrays,f[ix],local,dense)
        if masks[ix[touched]].any():raise ValueError('Kesim alanları çakıştı')
        masks[ix[touched]]=True
        tri[tri>=len(p)]+=amount
        amount+=len(data[0])
        plus.append(data);new.append(tri);report.append(stat)
    p,n,t,u,f,j,w=assemble(arrays,f,masks,plus,new,amount)
    if rapor is not None:rapor.extend(report)
    return p,n,t,u,f,j,w
