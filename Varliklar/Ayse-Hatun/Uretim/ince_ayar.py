"""Deneysel, eski yüzük-orta birleşimini izleyen dar hareket desteği."""
import numpy as np

def dagit(pos,joints,weights,ctr,ic,dis,sigma=None):
    near=np.flatnonzero((abs(pos[:,0]-ctr[0]*.001)<dis*.001)&
                       (abs(pos[:,1]-ctr[1]*.001)<dis*.001)&
                       (abs(pos[:,2]-ctr[2]*.001)<dis*.001))
    r=np.linalg.norm(pos[near].astype(float)*1000.-ctr,axis=1)
    use=near[r<dis]
    if len(use)<4:return joints,weights
    r=r[r<dis]
    b,ix=np.unique(joints[use],return_inverse=True)
    dense=np.zeros((len(use),len(b)))
    np.add.at(dense,(np.repeat(np.arange(len(use)),4),ix.ravel()),weights[use].ravel())
    target=np.average(dense,axis=0,weights=np.exp(-.5*(r/(sigma or ic*.8))**2))
    t=np.clip((dis-r)/(dis-ic),0.,1.)
    mixed=dense+(target-dense)*(t*t*(3.-2.*t))[:,None]
    order=np.argsort(-mixed,axis=1,kind='stable')[:,:4]
    w=np.take_along_axis(mixed,order,axis=1)
    k=b[order]
    k[w<1.e-7]=0;w[w<1.e-7]=0.
    joint=joints.copy();weight=weights.copy()
    joint[use]=k;weight[use]=w/w.sum(1,keepdims=True)
    return joint,weight

def agirlari(kod,pos,joints,weights):
    """Her iki elde yüzük ve orta parmak kıvrımının geçişini yumuşat.
    K31 sol ulnar kıvrımını da içerir. Yalnız HD çıktısına bir kez uygula.
    """
    if kod not in ('K31','K33') or joints is None:return joints,weights
    j,w=joints,weights
    if kod=='K31':
        for ctr in ((453.34,731.37,25.23),(457.55,727.55,10.47)):
            j,w=dagit(pos,j,w,ctr,2.35,6.4,1.8)
    for s in (-1,1):
        if kod=='K31':
            j,w=dagit(pos,j,w,[s*455.2,702.,42.1],6.4,15.8 if s<0 else 13.5)
            if s<0:j,w=dagit(pos,j,w,[s*453.5,729.8,39.4],2.5,6.)
        elif kod=='K33':
            j,w=dagit(pos,j,w,[s*441.5,675.6,40.],5.6,13.5)
    return j,w
