"""Hürrem Sultan. Arkadaki duvağın baş ve omuz arasındaki katlanmasını yumuşat."""
import numpy as np


def _ease(x):
    q=np.clip(x,0.,1.)
    return q*q*(3.-2.*q)


def duzelt(pos,j,w,names,h):
    """Duvak ve üzerine işlenmiş örgünün arka orta bölümünü birlikte taşı."""
    if not 1.70<h<1.72 or j.shape!=w.shape or j.shape!=(len(pos),4):
        raise ValueError('K29 HD boyu veya iskeleti hatalı.')
    x,y,z=(np.asarray(pos,dtype=np.float32).astype(float)/h).T
    # Başlığın üstü, yüz, duvak altı ve omuzların dış tarafı korunsun.
    alpha=.84*_ease((-z-.018)/.033)*_ease((.078-abs(x))/.026)*_ease((y-.675)/.059)*_ease((.924-y)/.035)
    ids=np.flatnonzero(alpha>1.e-6)
    q=alpha[ids,None]
    # Sırttan başa geniş geçiş. Yan kenarda özgün omuz etkileri geri gelir.
    head=_ease((y[ids]-.756)/.137)
    upper=_ease((y[ids]-.665)/.088)
    cloth=np.stack((head,(1.-head)*upper,(1.-head)*(1.-upper)),axis=1)
    names=list(names)
    tags=[names.index(b) for b in ('Head','Spine02','Spine01')]
    mass=np.zeros((len(ids),len(names)))
    np.add.at(mass,(np.arange(len(ids))[:,None],j[ids]),w[ids]*(1.-q))
    mass[:,tags]+=cloth*q
    top=np.argsort(-mass,axis=1,kind='stable')[:,:4]
    value=np.take_along_axis(mass,top,axis=1)
    value/=value.sum(1,keepdims=True)
    jj=j.copy();ww=w.copy()
    jj[ids]=np.where(value>0,top,0)
    ww[ids]=value
    if not np.isfinite(ww).all() or np.max(abs(ww.sum(1)-1.))>1.e-5:
        raise ValueError('K29 ağırlık toplamı hatalı.')
    return jj,ww


def uygula(actor):
    if actor.key!='hurrem-hd':
        raise ValueError('Duvak yalnız K29 için ayarlandı.')
    actor.j,actor.w=duzelt(actor.pos,actor.j,actor.w,actor.names,actor.height)
