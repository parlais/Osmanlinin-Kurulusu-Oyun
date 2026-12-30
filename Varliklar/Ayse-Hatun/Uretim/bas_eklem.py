"""Başparmağın yönünü ve eksenel burulmasını elin bağ pozunda düzenle."""
import numpy as np
from scipy.spatial.transform import Rotation as R


def unit(a):
    size=np.linalg.norm(a)
    if size<1.e-8:raise ValueError('Belirsiz el ekseni')
    return a/size


def axes(d,s,rest=None):
    """Bağ uzayında distal, radyal ve avuç yönlerinden iki dönme ekseni."""
    if rest is None:rest=d.pose()[0]
    def point(n):
        return rest[d.keys[s+'_'+n],:3,3]
    distal=unit(np.mean([point(n+'3')-point(n+'1') for n in ('Index','Mid','Ring','Pinky')],axis=0))
    row=point('Index1')-point('Pinky1')
    radial=unit(row-distal*np.dot(distal,row))
    axis=unit(np.cross(distal,radial))
    palm=axis*(1. if s=='L' else -1.)
    thumb=unit(point('Thumb3')-point('Thumb1'))
    oppose=unit(np.cross(thumb,palm))
    return axis,oppose


def duzelt(d,ch,ayar):
    """Yalnız ayarda belirtilen tarafın Thumb1..3 dönüşlerini değiştir."""
    if not ayar:return ch
    out=ch.copy()
    rest=d.pose()[0]
    for side,p in ayar.items():
        if side not in ('L','R'):raise ValueError('Başparmak tarafı')
        names=['Hand','Thumb1','Thumb2','Thumb3']
        ids=[d.keys[side+'_'+k] for k in names]
        if any(d.parents[b]!=a for a,b in zip(ids,ids[1:])):
            raise ValueError('Başparmak zinciri')
        wrist=rest[ids[0],:3,:3]
        axis,oppose=axes(d,side,rest)
        blend=np.deg2rad(p.get('yon',48.))
        vertical=unit(wrist.T@(axis*np.cos(blend)+oppose*np.sin(blend)))
        theta=np.broadcast_to(np.asarray(p.get('aci',0.),float),(len(ch[ids[1],'rotation']),))
        if not np.isfinite(theta).all() or abs(theta).max()>25:raise ValueError('Başparmak dönüşü')
        open_angle=R.from_rotvec(theta[:,None]*np.pi/180.*vertical)
        prev=R.identity()
        old=R.identity()
        for i,node in enumerate(ids[1:],1):
            key=node,'rotation'
            source=ch[key]
            old=old*R.from_quat(source)
            new=old
            scale=p.get('burgu',1.)
            if isinstance(scale,(tuple,list)):scale=scale[i-1]
            if not 0<=scale<=1:raise ValueError('Başparmak burulma oranı')
            if i>1 and p.get('burgu',1.)==1.:
                prev=new
                continue
            if scale!=1.:
                # Burgu yalnız kemiğin boyuna yönünü izler. Başparmak eklemlerinin
                # küresel yerleri sabit kalır. Son eklemde komşu boğumu kullan.
                n=min(i,2)
                line=unit(wrist.T@(rest[ids[n+1],:3,3]-rest[ids[n],:3,3]))
                home=R.from_matrix(wrist.T@rest[node,:3,:3])
                delta=old*home.inv()
                quat=delta.as_quat(canonical=True)
                twist=2.*np.arctan2(quat[:,:3]@line,quat[:,3])
                change=twist*(scale-1.)
                new=delta*R.from_rotvec(change[:,None]*line)*home
            q=((open_angle if i==1 else prev.inv())*new).as_quat()
            prev=new
            q[np.sum(q*source,axis=1)<0]*=-1.
            out[key]=q
    return out
