"""HD alt etek dikişi. actor.convert() sonrasında bir kez uygula."""
import numpy as np

ORNEK=(('run',[0,4,6,8,10,14,16,19,23,25,27,29,33,35]),
       ('walk',[7,15,19,30,42,49,55,64]),('idle',[0,291]))


def duzelt(pos,faces,j,w,h,matrices,*,profil='K20'):
    """Özgün eklem dizisini aynen tutar. Yalnız WEIGHTS_0 kopyası döner."""
    x=np.asarray(pos,dtype=np.float32).astype(float)
    faces=np.asarray(faces).reshape(-1,3)
    M=np.asarray(matrices,dtype=float)
    alt,ust,calis_alt,calis_ust,limit,boy={
        'K20':(.064,.153,.073,.140,.025,1.84),
        'K27':(.064,.153,.073,.140,.024,1.84),
        'K28':(.101,.210,.110,.196,.024,1.88),
    }[profil]
    if j.shape!=w.shape or j.shape!=(len(x),4) or not boy-.01<h<boy+.01:
        raise ValueError('Dört etkili HD geometrisi ve doğru boy gerekli.')
    if M.shape!=(24,92,3,4) or not np.isfinite(M).all():
        raise ValueError('24 seçili poz ve 92 kemik bekleniyor.')
    # UV kopyaları aynı noktayı temsil eder. Aynı ağırlıkları almaları gerekir.
    ids=np.flatnonzero((x[:,1]>alt*h)&(x[:,1]<ust*h))
    p,idx,rev=np.unique(x[ids],axis=0,return_index=True,return_inverse=True)
    rev=rev.ravel();idx=ids[idx]
    tr=np.full(len(x),-1,np.int32);tr[ids]=rev
    a=tr[faces]
    a=a[a.min(1)>=0]
    e=np.unique(np.sort(np.stack([a.ravel(),np.roll(a,-1,axis=1).ravel()],axis=1),axis=1),axis=0)
    l=np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1)
    J=j[idx];W=w[idx].astype(float)
    # Her köşeyi özgün kemiklerinin dördüyle ayrı ayrı taşı.
    b=M.transpose(1,0,2,3)
    Q=np.einsum('ikfjd,id->ikfj',b[J],np.c_[p,np.ones(len(p))])
    active=(p[:,1]>calis_alt*h)&(p[:,1]<calis_ust*h)
    strength=.26
    steps=120
    momentum=.54
    low=np.maximum(0.,W-strength)
    high=np.minimum(1.,W+strength)
    avail=(W>1.e-6)&active[:,None]
    v=W.copy();target=l+limit
    scope=np.arange(len(e));velocity=np.zeros_like(v)
    positions=np.einsum('ik,ikfj->ifj',v,Q)
    # Her kenar için en uzun olduğu pozu seç. Hareket boyunca tek dağılım kullan.
    for _step in range(steps):
        x,y=e[scope].T
        d=positions[x]-positions[y]
        d2=np.einsum('ijk,ijk->ij',d,d)
        t=np.argmax(d2,axis=1)
        length=np.sqrt(d2[np.arange(len(t)),t])
        err=length-target[scope]
        ok=np.flatnonzero(err>.0001)
        if not len(ok):break
        ij=e[scope[ok]];directions=d[ok,t[ok]]/length[ok,None]
        G=np.einsum('ijkd,id->ijk',Q[ij,:,t[ok,None],:],directions)
        G[:,1]*=-1
        # İki uçtaki ağırlık toplamını koruyan, sınırı aşmayan yönü bul.
        hit=avail[ij].copy()
        V=v[ij];lo=low[ij];hi=high[ij]
        for _ in range(4):
            gradient=hit*(G-(G*hit).sum(2,keepdims=True)/np.maximum(1,hit.sum(2,keepdims=True)))
            bad=((gradient>0)&(V<=lo+1.e-5))|((gradient<0)&(V>=hi-1.e-5))
            if not np.any(bad):break
            hit&=~bad
        weight=(gradient*gradient).sum((1,2))
        delta=-gradient*(err[ok]/(weight+.0002))[:,None,None]
        update=np.zeros_like(v)
        np.add.at(update,ij.ravel(),delta.reshape(-1,4))
        count=np.bincount(ij.ravel(),minlength=len(v))
        use=np.flatnonzero(count)
        move=update[use]/np.maximum(1,count[use,None])**.7
        velocity[use]=momentum*velocity[use]+.87*move
        q=v[use]+velocity[use]
        for _ in range(4):
            q=np.clip(q,low[use],high[use])
            residual=1.-q.sum(1,keepdims=True)
            mask=avail[use]&np.where(residual>0,q<high[use]-1.e-8,q>low[use]+1.e-8)
            q+=mask*residual/np.maximum(1,mask.sum(1,keepdims=True))
        v[use]=np.maximum(0,q)
        v[use]/=v[use].sum(1,keepdims=True)
        positions[use]=np.einsum('ik,ikfj->ifj',v[use],Q[use])
        # Sonraki turda yalnız bu değişikliklerin etkilediği kenarlar gerekir.
        scope=np.flatnonzero((count[e[:,0]]>0)|(count[e[:,1]]>0))
    out=w.copy()
    changed=np.flatnonzero(np.any(v[rev]!=W[rev],axis=1))
    out[ids[changed]]=v[rev[changed]]
    if not np.all(np.isfinite(out)) or out.min()<0 or np.max(abs(out.sum(1)-1.))>1.e-5:
        raise ValueError('Alt etek ağırlık toplamı hatalı.')
    return out


def uygula(actor,clips):
    """HD üretiminde klip anahtarlarına veya eklem adlarına dokunma."""
    if actor.key in ('idris-hd','barbaros-hd'):
        from kaftan import uygula as etek
        return etek(actor,clips)
    if actor.key=='hurrem-hd':
        from k29_duvak import uygula as duvak
        return duvak(actor)
    if actor.key!='candarli-halil-hd':
        raise ValueError('Bu kişi için giysi profili yok.')
    poses=[]
    for name,indices in ORNEK:
        times,channels,_=clips[name]
        if len(times)!={'run':39,'walk':71,'idle':461}[name]:
            raise ValueError('K20 anahtar dizisi değişmiş.')
        pose=actor.arm.pose(channels)[indices]
        poses.append((pose[:,actor.arm.joints]@actor.inverse)[:,:,:3,:])
    actor.w=duzelt(actor.pos,actor.faces,actor.j,actor.w,actor.height,np.concatenate(poses))
