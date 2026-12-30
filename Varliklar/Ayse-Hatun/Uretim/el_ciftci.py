"""K05'in iki elindeki fazladan tepeyi orta ve yüzük arasındaki oluğa kat.

HD ve yoğun model aynı dünya eksenlerinde ve metre cinsinden olmalı.
İşlem yalnız K05'in ilk geometrisine bir kez uygulanır. Yüzlerin sırası,
köşelerin sayısı ve iskelet ağırlıkları değişmez. Sol orta tırnak dikişi
yalnızca mevcut doku adacığında düzeltilir. Doku dosyasına erişim gerekmez.
"""
import numpy as np


def smooth(x, a, b):
    u=np.clip((x-a)/(b-a),0.,1.)
    return u*u*(3.-2.*u)


def hat(x, a, b):
    return 1.-smooth(abs(x),a,b)


def shape(v):
    x,y,z=v.T
    # Beden ölçülerine göre 162 cm boy ve milimetre cinsinden hesaplanır.
    # Önce fazlalığı içeri al, dört uzun parmağı boy sırasına getir.
    offset=10.7*smooth(z,37.,45.)*(1.-smooth(z,50.,65.2))-3.6*hat(z-65.,3.,10.)+1.8*hat(z-79.,5.5,13.)
    offset+=.65*hat(z-59.,0.,4.25)
    y=y+offset*(1.-smooth(y,703.,755.))
    # İki ana hattın arasındaki tepeyi ince, içeri çekilmiş bir kıvrıma dönüştür.
    q=z-(52.4-6.2*smooth(y,718.,780.))
    strength=1.-smooth(y,748.,797.)
    axis=np.array([-28.,-20.,-12.,-7.,0.,6.,10.,14.,21.,30.,38.])
    profile=np.array([0.,3.3,5.,1.8,-3.7,-8.6,-7.,-5.,-3.2,-1.,0.])
    shift=sum(w*np.interp(q+i,axis,profile) for i,w in [(-2.,.1),(-1.,.2),(0.,.4),(1.,.2),(2.,.1)])
    z=z+strength*shift
    z=z-.067*(q+.4)*hat(q,5.,9.)*hat(y-712.,7.,22.)
    mid=494.+3.*smooth(y,712.,743.)
    x=x+strength*.50*hat(q,0.,11.)*(mid-x)
    x=x-2.4*hat(q-1.,0.,9.)*hat(y-710.,4.,19.)
    return np.column_stack((x,y,z))


def unit(a):
    return a/np.maximum(1.e-14,np.linalg.norm(a,axis=1,keepdims=True))


def nail(pos,p,n,t,uv,tri,ids,signs,before,factor,report=None):
    # Sol orta parmağın kendi atlasında iki kez katlanan UV bölgesini
    # tırnak yönüne yatır. Her iki çözünürlükte de aynı kaplama kullanılır.
    xx=before[:,0]
    uu,vv=uv[ids].astype(float).T*8192.
    _,y,z=(p[ids]*signs*factor).T
    shift=.94*hat(uu-387.,17.,46.)*hat(vv-1342.,24.,57.)*smooth(xx,496.,502.)
    active=(signs[:,0]>0)&(shift>.0001)
    patch=ids[active]
    if not len(patch):
        raise ValueError('K05 sol orta tırnağının doku adacığı bulunamadı.')
    moved=np.zeros(len(p),bool)
    moved[patch]=True
    sub=tri[moved[tri].any(1)]
    use,back=np.unique(sub,return_inverse=True)
    faces=back.reshape(-1,3)
    _,first,bound=np.unique(np.column_stack((pos[use],uv[use])),axis=0,return_index=True,return_inverse=True)
    bound=bound.reshape(-1)
    sample=use[first]
    f=bound[faces]
    orig=uv[sample].astype(float)*8192.
    target=orig.copy()
    target_u=382.-2.30*(z-60.)+.16*(y-702.)
    target_v=1357.-3.36*(y-702.)+.43*(z-60.)-.032*np.minimum((z-60.)**2,110.)
    target[bound[np.searchsorted(use,patch)]]+=np.column_stack((
        shift*(target_u-uu),shift*(target_v-vv)))[active]
    def signed(arr):
        a,b,c=arr[f].transpose(1,0,2)
        d,e=(b-a).T
        g,h=(c-a).T
        return d*h-e*g
    before=signed(orig)
    free=moved[sample]
    area=np.maximum(.008,abs(before)*.08)
    sx,sy,sz=(pos[sample[f]].mean(1)*factor).T
    central=(sx>495.)&(sy<722.)&(sy>698.)&(sz>50.)&(sz<73.)
    expected=np.where((before>0)&~central,1.,-1.)
    for _ in range(140):
        actual=signed(target)
        bad=np.flatnonzero(actual*expected<area)
        if not len(bad):
            break
        sel=f[bad]
        edge=target[np.roll(sel,-1,axis=1)]-target[np.roll(sel,1,axis=1)]
        gradient=np.stack((edge[:,:,1],-edge[:,:,0]),axis=2)*free[sel,None]
        regular=np.maximum(.0001,(gradient**2).sum((1,2)))
        deviation=(area[bad]*expected[bad]-actual[bad])/regular
        delta=np.zeros_like(target)
        np.add.at(delta,sel,gradient*deviation[:,None,None])
        target+=.7*delta
    # Dış sınırda eş UV noktalarından doğan kaynaktaki sıfır alanlı yüzleri
    # açmak yönlerini bozuyorsa yalnız o bölümü önceki konumunda bırak.
    target=target.astype(uv.dtype).astype(float)
    for _ in range(len(patch)+1):
        bad=(signed(target)>0)&(before<=0)
        if not bad.any():
            break
        target[f[bad]]=orig[f[bad]]
    after=signed(target)
    uv=uv.copy()
    uv[use]=target[bound]/8192.
    if report is not None:
        report.update(uv_vertices=int(np.sum(np.any(target[bound]!=orig[bound],axis=1))),
                      uv_folds_before=int(np.sum(before>0)),uv_folds_after=int(np.sum(after>0)),
                      uv_zero_before=int(np.sum(before==0)),uv_zero_after=int(np.sum(after==0)))
    if t is not None:
        # Tırnak yüzeyindeki yeni dış yönü normal haritasına taşı.
        normal=n[patch].astype(float)
        dorsal=np.array([0.,0.,-1.])
        direct=unit(dorsal-(normal@dorsal)[:,None]*normal)
        fade=np.clip(shift[active]*1.35,0.,1.)
        t[patch,:3]=unit(t[patch,:3]*(1.-fade[:,None])+direct*fade[:,None])
        if np.any(after>=0):
            raise ValueError('K05 tırnak adacığında yönü çözülemeyen HD yüzü kaldı.')
        t[patch,3]=-1.
    return uv


def relax(pos,p,n,source_n,ids,tri,factor):
    # Ortalama komşu uzaklığına göre iki ağda da aynı genişlikte yumuşat.
    changed=np.zeros(len(p),bool)
    changed[ids]=True
    faces=tri[changed[tri].any(1)]
    use,inverse=np.unique(faces,return_inverse=True)
    faces=inverse.reshape(-1,3)
    _,first,labels=np.unique(pos[use],axis=0,return_index=True,return_inverse=True)
    labels=labels.reshape(-1)
    f=labels[faces]
    v=p[use[first]].astype(float)*factor
    before=pos[use[first]].astype(float)*factor
    edges=np.concatenate((f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]))
    uv=np.unique(np.concatenate((edges,edges[:,::-1])),axis=0)
    a,b=uv.T
    lengths=np.linalg.norm(before[a]-before[b],axis=1)
    weight=1./np.maximum(.3,lengths)
    neighbors=np.bincount(a,weight,minlength=len(v))
    amplitude=np.linalg.norm(v-before,axis=1)
    local=smooth(amplitude,.01,1.5)
    # Yumuşatmanın genişliğini yerel kenar uzunluklarına göre sınırla.
    rate=np.clip(5./np.maximum(np.bincount(a,lengths*weight,minlength=len(v))/neighbors,.3)**2,.35,3.)
    rate+=.42*hat(v[:,2]-60.,5.,13.)*hat(v[:,1]-699.,3.,12.)
    origin=v.copy()
    for i in range(5):
        mean=np.column_stack([np.bincount(a,v[b,k]*weight,minlength=len(v))/neighbors for k in range(3)])
        v+=np.clip(rate*.54-i*.12,0.,.48)[:,None]*local[:,None]*(mean-v)
        v+=.06*(origin-v)
    ii=np.searchsorted(use,ids)
    p[ids]=v[labels[ii]]/factor
    # UV sınırları boyunca aynı konumlarda aynı aydınlatma kalmalı.
    a,b,c=v[f].transpose(1,0,2)
    face_norm=unit(np.cross(b-a,c-a))
    acc=np.zeros_like(v)
    for k in range(3):
        edge0=unit(v[f[:,k-1]]-v[f[:,k]])
        edge1=unit(v[f[:,(k+1)%3]]-v[f[:,k]])
        angle=np.arccos(np.clip((edge0*edge1).sum(1),-1.,1.))
        np.add.at(acc,f[:,k],face_norm*angle[:,None])
    direction=n[use[first]].astype(float)
    influence=local[:,None]*.82
    combined=(1.-influence)*direction+influence*unit(acc)
    normals=unit(combined)
    active=changed[use[first]]
    # Dar olukta yalnız yeni doğan ters aydınlatmaları düzelt.
    # Kaynağın ters sarımlı ince üçgenlerini çevre yüzeylere yansıtma.
    a,b,c=before[f].transpose(1,0,2)
    previous=(np.cross(b-a,c-a)*source_n[use[faces]].mean(1)).sum(1)
    for _ in range(9):
        dot=(face_norm*normals[f].mean(1)).sum(1)
        bad=np.flatnonzero((dot<.01)&(previous>=0))
        if not len(bad):
            break
        target=f[bad].reshape(-1)
        votes=np.zeros_like(v)
        np.add.at(votes,target,np.repeat(face_norm[bad]*(.025-dot[bad,None]),3,axis=0))
        chosen=np.unique(target[active[target]])
        normals[chosen]=unit(normals[chosen]+votes[chosen])
    return normals[labels[ii]]


def repair(pos,normals,tangent,uv,tri,j=None,w=None,*,report=None):
    """eller.change işlevine verilen yedili diziyi aynı düzende döndür."""
    height=float(np.ptp(pos[:,1]))
    if not 1.61<height<1.63:
        raise ValueError('K05 için 162 cm beden gerekiyor')
    factor=1620./height
    mask=((np.abs(pos[:,0])>380./factor)&(pos[:,1]<810./factor)
          &(pos[:,1]>665./factor)&(pos[:,2]>8./factor)&(pos[:,2]<99./factor))
    ids=np.flatnonzero(mask)
    signs=np.ones((len(ids),3),float)
    signs[:,0]=np.sign(pos[ids,0])
    before=pos[ids]*signs*factor
    after=shape(before)
    change=np.any(abs(after-before)>1.e-6,axis=1)
    ids,signs,before,after=(a[change] for a in (ids,signs,before,after))
    if not len(ids):
        raise ValueError('K05 avucu bulunamadı.')
    p=pos.copy()
    p[ids]=after*signs/factor
    # Normale ters devrik matris, teğete doğrudan türev uygulanır.
    eps=.03
    jac=np.stack([(shape(before+e)-shape(before-e))/(2.*eps) for e in np.eye(3)*eps],-1)
    det=np.linalg.det(jac)
    if det.min()<=0:
        raise ValueError('K05 parmak dönüşümü ters döndü.')
    n=normals.copy()
    transformed=unit(np.linalg.solve(jac.transpose(0,2,1),(normals[ids]*signs)[:,:,None])[:,:,0])
    n[ids]=transformed*signs
    n[ids]=relax(pos,p,n,normals,ids,tri,factor)
    transformed=n[ids]*signs
    t=None
    if tangent is not None:
        t=tangent.copy()
        direct=np.einsum('nij,nj->ni',jac,t[ids,:3]*signs)
        t[ids,:3]=unit(direct-transformed*np.sum(direct*transformed,axis=1,keepdims=True))*signs
    uv=nail(pos,p,n,t,uv,tri,ids,signs,before,factor,report)
    if report is not None:
        report.update(vertices=len(p),faces=len(tri),changed=len(ids),min_det=float(np.min(det)),
                      max_motion_mm=float(np.max(np.linalg.norm(p[ids]*signs*factor-before,axis=1))))
    return p,n,t,uv,tri,j,w


def surface(p,n,u,f,**options):
    """tam.clean ile tam.apply_weights arasındaki konumsal yüzey dönüşümü."""
    p,n,_,u,f,_,_=repair(p,n,None,u,f,**options)
    return p,n,u,f
