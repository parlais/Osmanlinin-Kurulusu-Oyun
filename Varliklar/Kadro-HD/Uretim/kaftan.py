"""İdrîs ve Barbaros için etek önünü ayaktan ayırıp yerel kenar uzamasını sınırla."""
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components,dijkstra
from k20_kenar import ORNEK,duzelt as kenar_duzelt


def _ease(x):
    q=np.clip(x,0.,1.)
    return q*q*(3.-2.*q)


def bolge(code,p,f,h):
    # Alt bölgede UV dikişlerinin aynı konumdaki köşelerini birleştir.
    ids=np.flatnonzero(p[:,1]<h*(.16 if code=='K27' else .26))
    pts,back=np.unique(p[ids],axis=0,return_inverse=True)
    back=back.ravel()
    num=np.full(len(p),-1,np.int32)
    num[ids]=back
    tri=num[f]
    tri=tri[tri.min(1)>=0]
    edges=np.stack((tri.ravel(),np.roll(tri,-1,axis=1).ravel()),axis=1)
    edges=np.unique(np.sort(edges,axis=1),axis=0)
    lengths=np.linalg.norm(pts[edges[:,0]]-pts[edges[:,1]],axis=1)
    graph=csr_matrix((lengths,(edges[:,0],edges[:,1])),shape=(len(pts),)*2)
    x,y,z=(pts/h).T
    if code=='K27':
        # Sarı iç etek ve çizmeler bu yükseklikte ayrı yüzeyler.
        _,labels=connected_components(graph,directed=False)
        boot=np.isin(labels,np.unique(labels[y<.04]))
        front=z+.085*np.maximum(abs(x)-.035,0.)
        alpha=(~boot)*_ease((.144-y)/.025)*.92*_ease((front-.058)/.052)
    elif code=='K28':
        # Kürklü kaftan paçayla birleşiyor. Mesafeyi yüzey üzerinden ölç.
        distance=dijkstra(graph,directed=False,indices=np.flatnonzero(y<.11),min_only=True)/h
        alpha=_ease((distance-.041)/.092)*_ease((.204-y)/.032)*.85*_ease((z-.018)/.057)
    else:
        raise ValueError('Yalnız K27 ve K28 desteklenir.')
    selected=np.flatnonzero(alpha[back]>1.e-6)
    return ids[selected],alpha[back[selected]]


def duzelt(code,pos,faces,names,h,j,w,matrices):
    p=np.asarray(pos,dtype=np.float32).astype(float)
    f=np.asarray(faces).reshape(-1,3)
    names=list(names)
    ids,mix=bolge(code,p,f,h)
    if not len(ids):
        raise ValueError('Ön etek yüzeyleri bulunamadı.')
    x,y=(p[ids,:2]/h).T
    left=np.clip(.5+x/.29,0.,1.)
    a=np.clip((y-.107)/.056,0.,1.)
    b=np.clip((y-.163)/.059,0.,1.)
    # etek.py'deki halkaların yüksekliğini ve sağ-sol karışımını koru.
    tags=[names.index('Etek'+n) for n in ('6R','6L','5R','5L','4R','4L')]
    cloud=np.stack(((1.-left)*(1.-a),left*(1.-a),(1.-left)*(a-b),left*(a-b),(1.-left)*b,left*b),axis=1)
    weights=np.zeros((len(ids),len(names)))
    np.add.at(weights,(np.arange(len(ids))[:,None],j[ids]),w[ids]*(1.-mix[:,None]))
    weights[:,tags]+=cloud*mix[:,None]
    top=np.argsort(-weights,axis=1,kind='stable')[:,:4]
    val=np.take_along_axis(weights,top,axis=1)
    val/=val.sum(1,keepdims=True)
    jj=j.copy()
    ww=w.copy()
    jj[ids]=np.where(val>0,top,0)
    ww[ids]=val
    # Kullanılmayan sütunlar ile kalan eklemler sabit kalır.
    ww=kenar_duzelt(p,f,jj,ww,h,matrices,profil=code)
    return jj,ww


def uygula(actor,clips):
    code={'idris-hd':'K27','barbaros-hd':'K28'}[actor.key]
    mats=[]
    for name,indices in ORNEK:
        times,channels,_=clips[name]
        if len(times)!={'run':39,'walk':71,'idle':461}[name]:
            raise ValueError('Örnek kliplerin anahtar dizisi değişmiş.')
        pose=actor.arm.pose(channels)[indices]
        mats.append((pose[:,actor.arm.joints]@actor.inverse)[:,:,:3,:])
    actor.j,actor.w=duzelt(code,actor.pos,actor.faces,actor.names,actor.height,
                           actor.j,actor.w,np.concatenate(mats))
