"""Kliplerdeki gerçek uzamaya göre komşu köşelerin kemik etkilerini düzenle."""
from veri import np
from scipy.sparse import csr_matrix


def support(w):
    """GLB'deki dört bağlantı sınırına izdüşüm yap."""
    ids = np.argpartition(-w,3,axis=1)[:,:4]
    a = np.arange(len(w))[:,None]
    v = w[a,ids]
    out = np.zeros_like(w)
    out[a,ids] = v/np.maximum(v.sum(1,keepdims=True),1e-12)
    return out


def relax(a,w,points,indices,steps=18):
    # Dikişlerin tekilleştirildiği ağda aynı kenarı yalnız bir kez hesapla.
    f = indices[a.faces]
    e = np.column_stack((f.ravel(),np.roll(f,1,axis=1).ravel()))
    i,j = np.unique(np.sort(e,axis=1),axis=0).T
    base = np.linalg.norm(points[i]-points[j],axis=1)
    # Kumaşın normal katlanması serbest. Kemer, parmak ve giysi birleşiminde
    # küçük üçgenleri metrelerce uzatan farklı kemik etkileri sınırlandırılır.
    limit = np.minimum(base*1.57+.007,base+.041).astype('f')
    selected = np.where(w.max(axis=0)>.0001)[0]
    samples = []
    for name,(t,ch,_) in a.motion.items():
        count = 9 if name=='run' else 7
        idx = np.linspace(0,len(t)-2,count,dtype=int)
        pose = a.arm.pose({k:v[idx] for k,v in ch.items()})
        joints = np.array(a.arm.joints)[selected]
        samples.append((pose[:,joints]@a.inverse[selected])[:,:,:3,:])
    basis = np.concatenate(samples,axis=0)
    homo = np.column_stack((points,np.ones(len(points))))
    pred = np.einsum('fkij,nj->nkfi',basis,homo,optimize=True).astype('f')
    pred = np.ascontiguousarray(pred.reshape(len(points),len(selected),-1))
    weights = w[:,selected].astype('f')
    # Her yinelemede yalnız çok uzayan kenarlara komşu noktaları taşı.
    # Sabit noktalara hafif öncelik vererek çizmelerin tabanını koru.
    floor = np.clip((points[:,1]-.032)/.052,0,1).astype('f')
    for _ in range(steps):
        p = np.einsum('nk,nks->ns',support(weights),pred).reshape(len(points),-1,3)
        delta = (p[i]-p[j]).reshape(-1,3)
        maxlen = np.sqrt(np.einsum('ij,ij->i',delta,delta).reshape(len(i),-1).max(1))
        load = np.clip((maxlen-limit)/np.maximum(limit,.012),0,1)
        mask = load>.007
        if not mask.any():
            break
        pair = csr_matrix((load[mask],(i[mask],j[mask])),shape=(len(w),len(w)))
        pair = pair+pair.T
        force = pair.sum(1).A1
        change = pair@weights - weights*force[:,None]
        weights += change*(floor*.52/np.maximum(force,1.0))[:,None]
    out = np.zeros_like(w)
    out[:,selected] = refine(weights,pred,(i,j),base,points)
    return out


def refine(weights,pred,edges,base,points,steps=56):
    # Dört kemik ayrıldıktan sonra birkaç yüzde birlik fark bile hızlı
    # dönüşlerde dikişte görülebilir. Ölçülen hatayı ağırlık düzlemine yansıt.
    a,b = edges
    n = len(points)
    rows = np.arange(n)[:,None]
    fringe = csr_matrix((1/np.maximum(base,.008),(a,b)),shape=(n,n))
    fringe = fringe + fringe.T
    adj = fringe@weights
    joint = np.argsort(-(weights+.0002*adj),axis=1,kind='stable')[:,:4]
    enabled = adj[rows,joint]+weights[rows,joint]>1e-7
    coeff = weights[rows,joint].copy()
    coeff /= coeff.sum(1,keepdims=True)
    basis = pred[rows,joint].reshape(n,4,-1,3)
    amt = np.clip((points[:,1]-.014)/.083,.28,1).astype('f')
    bound = (base+np.minimum(.027,.52*base+.005)).astype('f')
    for _ in range(steps):
        xyz = np.einsum('ik,ikfc->ifc',coeff,basis)
        d = xyz[a]-xyz[b]
        dist = np.sqrt(np.einsum('ijk,ijk->ij',d,d))
        key = dist.argmax(1)
        length = dist[np.arange(len(a)),key]
        gap = length-bound
        mask = gap>.00025
        if not mask.any():
            break
        i,j,k = a[mask],b[mask],key[mask]
        normal = d[mask,k]/length[mask,None]
        def gradient(iv,sign):
            matrix = basis[iv,:,k]
            g = np.einsum('ij,ikj->ik',normal,matrix)
            allowed = enabled[iv]
            for _ in range(2):
                g -= ((g*allowed).sum(1)/np.maximum(1,allowed.sum(1)))[:,None]
                allowed &= (coeff[iv]>.0001)|(sign*g<0)
            g -= ((g*allowed).sum(1)/np.maximum(1,allowed.sum(1)))[:,None]
            return g*allowed
        u,v = gradient(i,1),gradient(j,-1)
        inv = (u*u).sum(1)*amt[i]+(v*v).sum(1)*amt[j]
        scale = gap[mask]/(inv+.0002)
        corr = np.zeros_like(coeff)
        np.add.at(corr,i,-u*scale[:,None])
        np.add.at(corr,j,v*scale[:,None])
        force = np.maximum(1,np.bincount(np.r_[i,j],minlength=n))
        updates = corr*(amt*.86/force)[:,None]
        coeff += np.clip(updates,-.083,.083)
        coeff = np.maximum(coeff,0)
        coeff /= coeff.sum(1,keepdims=True)
    out = np.zeros_like(weights)
    out[rows,joint] = coeff
    return out
