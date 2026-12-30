"""Bilekten sağlam eli yansıt. Bağ pozunda L tarafı +X, yukarı yön +Y.

Girdi ve çıktı: p, normal, tangent (veya None), uv, faces, j, w.
Tüm girdiler salt okunur. İskeletin indis sırasındaki adları joint_names ile ver.
Yoğun yüzeyde j, w ve tangent olmadan, tam.apply_weights öncesinde de uygulanır.
Varsayılan kesit K36 içindir. İlk düzeltmede HD kopyasına replace_hand uygula.
Ham yoğun ağ her açıldığında clean sonrasında ve apply_weights öncesinde
surface kullan. Aynı gövdeye iki defa uygulama.
"""
import numpy as np


def unit(x):
    return x / np.maximum(1e-18, np.linalg.norm(x, axis=-1, keepdims=True))


def cross2(x, y):
    return x[..., 0] * y[..., 1] - x[..., 1] * y[..., 0]


def angles(p, origin):
    d = p[..., [0, 2]] - origin
    return np.arctan2(d[..., 1], d[..., 0]) % (2*np.pi)


class Slice:
    def __init__(self, pos, local_tri, y, donor):
        self.donor = donor
        f = local_tri[:, ::-1] if donor else local_tri
        keep = pos[f, 1] < y if donor else pos[f, 1] > y
        mixed = keep.any(1) & ~keep.all(1)
        f, keep = f[mixed], keep[mixed]
        if not len(f):
            raise ValueError('Bilek halkası bulunamadı.')
        # İlk iki köşe tutulan ve kesilen tarafta olacak biçimde döndür.
        start = (keep & ~np.roll(keep, -1, axis=1)).argmax(1)
        a, b, c = f[np.arange(len(f))[:, None], (start[:, None]+np.arange(3)) % 3].T
        two = keep.sum(1) == 2
        self.vertices = np.column_stack((a, np.where(two, c, a)))
        edges = np.stack([np.column_stack((a,b)), np.column_stack(
            (np.where(two,b,c), np.where(two,c,a)))], axis=1)
        self.e = np.sort(edges, axis=-1)
        yz = pos[self.e, 1].astype(float)
        self.t = (y-yz[...,0])/(yz[...,1]-yz[...,0])
        if not ((self.t>0) & (self.t<1)).all():
            raise ValueError('Kesit doğrudan bir yüzey köşesinden geçiyor.')
        self.p = self.endpoint(pos)
        self.p[...,1] = y
        if donor:
            self.p[...,0] *= -1

    def endpoint(self, attr):
        aa = attr[self.e[...,0]].astype(float)
        return aa + (attr[self.e[...,1]]-aa)*self.t[...,None]

    def orient(self, center):
        self.center = center
        self.angle = np.round(angles(self.p, center), 11)
        unique, idx = np.unique(self.angle, return_inverse=True)
        ii, jj = idx.reshape(-1,2).T
        m = len(ii)
        if len(unique)!=m or m<8 or not (np.bincount(ii)==1).all() or not (np.bincount(jj)==1).all():
            raise ValueError('Kesit tek kapalı halka değil.')
        if ((jj-ii)%m==1).all():
            self.direction = 1
            lower = ii
        elif ((ii-jj)%m==1).all():
            self.direction = -1
            lower = jj
        else:
            raise ValueError('Halka bilek merkezine göre tek değerli değil.')
        self.unique, self.lookup = unique, np.argsort(lower)

    def sample(self, theta, seg=None):
        if seg is None:
            seg = self.lookup[np.searchsorted(self.unique,theta,side='right')-1]
        direction = np.column_stack((np.cos(theta), np.sin(theta)))
        a, b = self.p[seg,0][:,[0,2]], self.p[seg,1][:,[0,2]]
        t = (cross2(self.center-a, direction) / cross2(b-a, direction)).clip(0.,1.)
        t[self.angle[seg,0]==theta] = 0.
        t[self.angle[seg,1]==theta] = 1.
        factors = np.column_stack((1.-t,t))
        coeff = (factors[...,None]*np.stack((1.-self.t[seg],self.t[seg]),axis=-1)).reshape(-1,4)
        xyz = np.einsum('ij,ijk->ik', factors, self.p[seg])
        return xyz, self.e[seg].reshape(-1,4), coeff

    def bridge(self, theta, vertex_map, offset):
        # Her kesit kendi yüzünün UV'sini korur. Her iki kenarın eşit
        # konum ve ağırlık kullandığı ortak halka T bağlantılarını engeller.
        start, end = np.searchsorted(theta, self.angle).T
        ids, seg, faces, seam = [], [], [], {}
        for i, (s, e) in enumerate(zip(start, end)):
            d = self.direction
            steps = (d*(e-s)) % len(theta)
            ring = (s+d*np.arange(steps+1)) % len(theta)
            loop = []
            for j,q in enumerate(ring):
                key = (q, *self.e[i,int(j>0)]) if j in (0,steps) else (q,)
                if key not in seam:
                    seam[key] = offset+len(ids)
                    ids.append(q)
                    seg.append(i)
                loop.append(seam[key])
            a,b = vertex_map[self.vertices[i]]
            if min(a,b)<0:
                raise ValueError('Geçersiz bilek köşesi.')
            k = 0
            if a!=b:
                # Kalan dörtgenin iki kısa kenarı arasında böl.
                k = steps//2
                faces.append((loop[k], b, a))
            for j in range(steps):
                faces.append((loop[j],loop[j+1],a if j<k else b))
        return np.array(ids), self.sample(theta[ids],np.array(seg)), np.array(faces)


def cuts(p,f,side,gate,y,h):
    # Sadece iki bilek çevresinde dar bir şerit. Yoğun modelde de tarama sınırlı.
    band = (np.abs(p[:,1]-y)<h*.012) & (np.abs(p[:,0])>gate)
    local = f[band[f].any(1)]
    local_x = p[local,0]*side
    rings = [local[(local_x>gate).all(1)],local[(local_x < -gate).all(1)]]
    last = None
    for dy in (0.,.0005,-.0006,.0012,-.0013,.0019,-.0019,.0028,-.0029,.0041,-.0043):
        plane = y + dy*h
        try:
            pairs = [Slice(p, ring, plane, bool(i)) for i,ring in enumerate(rings)]
            merged = np.concatenate([s.p[:,0][:,[0,2]] for s in pairs])
            center = (merged.min(0)+merged.max(0))*.5
            for s in pairs:
                s.orient(center)
            theta = np.unique(np.concatenate([s.unique for s in pairs]))
            if np.diff(np.r_[theta,theta[0]+2*np.pi]).min()<4.e-6:
                raise ValueError('İki bilek kenarı birbirine çok yakın.')
            if pairs[0].direction == pairs[1].direction:
                raise ValueError('Karşılıklı bilek kenarları ters yönde olmalı.')
            return plane, center, theta, pairs
        except ValueError as exc:
            last = exc
    raise last


def symmetric(names, source):
    dest = 'R' if source=='L' else 'L'
    names = list(names)
    result = np.arange(len(names),dtype=np.int32)
    for i,name in enumerate(names):
        if name.startswith(source+'_'):
            mirror = dest+name[1:]
            if mirror not in names:
                raise ValueError('Karşı eklem bulunamadı: '+name)
            result[i] = names.index(mirror)
    return result


def condensed(influence):
    ids = np.argsort(-influence,axis=1,kind='stable')[:,:4]
    weights = np.take_along_axis(influence,ids,axis=1)
    ids[weights<1e-15] = 0
    weights /= weights.sum(1,keepdims=True)
    return ids, weights


def project_tangent(t,n):
    xyz = t[:,:3]
    xyz = xyz-n*np.sum(n*xyz,axis=1,keepdims=True)
    bad = np.linalg.norm(xyz,axis=1)<1e-8
    if bad.any():
        xyz[bad] = np.cross(n[bad], np.eye(3)[np.abs(n[bad]).argmin(1)])
    return np.column_stack((unit(xyz), np.where(t[:,3]<0.,-1.,1.)))


def replace_hand(pos, normals, tangent, uv, tri, j=None, w=None, *, joint_names=None,
                 source='L', cut=.5261, width=.014, gate=.173, low=.32, report=None):
    """Sağlam eli yansıt ve mevcut bileğe dik. Ölçüler karakter boyu oranıdır."""
    if source not in ('L','R') or not (0<width<.06):
        raise ValueError('Geçersiz el veya geçiş genişliği.')
    rigged = j is not None
    if rigged != (w is not None) or (rigged and joint_names is None):
        raise ValueError('Eklem numaraları, ağırlıklar ve adlar bir arada gerekli.')
    if rigged:
        mirror = symmetric(joint_names,source)
    side = -1 if source=='L' else 1
    h = float(np.ptp(pos[:,1]))
    foot = float(pos[:,1].min())
    y,center,theta,pairs = cuts(pos, tri, side, gate*h, foot+cut*h, h)
    mask = (pos[:,1]<y) & (pos[:,1]>foot+low*h)
    dst = mask & (pos[:,0]*side>gate*h)
    src = mask & (pos[:,0]*side< -gate*h)
    deleted = dst[tri].any(1)
    copied = src[tri].all(1)
    for m,ring in zip((dst,src),pairs):
        flags = m[tri]
        if int(np.sum(flags.any(1)&~flags.all(1))) != len(ring.e):
            raise ValueError('Seçim bilek dışında bir yüzeyi kesiyor.')
        del flags
    body = np.flatnonzero(~dst)
    donor = np.flatnonzero(src)
    ids = np.r_[body,donor]
    orig = np.full(len(pos),-1,np.int32)
    back = orig.copy()
    orig[body]=np.arange(len(body))
    back[donor]=np.arange(len(donor))+len(body)
    fs = [orig[tri[~deleted]],back[tri[copied,::-1]]]
    first = len(body)
    p,n,u = pos[ids],normals[ids],uv[ids]
    p[first:,0]*=-1
    n[first:,0]*=-1
    if tangent is not None:
        t = tangent[ids]
        t[first:,0]*=-1
        t[first:,3]*=-1
    if rigged:
        J,W = j[ids],w[ids]
        J[first:]=mirror[J[first:]]

    def interpolated(sample, attr):
        _,index,coeff = sample
        return np.einsum('ij,ijk->ik',coeff,attr[index])

    def edge_values(angles_of_points):
        samples = [ring.sample(angles_of_points) for ring in pairs]
        locations = [s[0] for s in samples]
        norms = [interpolated(s,normals) for s in samples]
        norms[1][:,0]*=-1
        influences = []
        if rigged:
            for i,(_,index,coeff) in enumerate(samples):
                weight = np.zeros((len(index),len(joint_names)))
                joints = j[index]
                if i:
                    joints=mirror[joints]
                np.add.at(weight,(np.arange(len(index))[:,None,None],joints),w[index]*coeff[...,None])
                influences.append(weight)
        return locations,norms,influences

    loc,ns,iw = edge_values(theta)
    seam = (loc[0]+loc[1])*.5
    seam[:,1]=y
    sn = unit(ns[0]+ns[1])
    if rigged:
        sj,sw=condensed((iw[0]+iw[1])*.5)
    delta = np.linalg.norm(loc[0]-loc[1],axis=1)
    if delta.max()>.015*h:
        raise ValueError('Bilek kesitlerinin şekilleri fazla farklı.')
    # İki kesiti ortak ortalamaya kademeli getir. Asıl sağlam ele dokunma.
    near = np.flatnonzero((np.abs(p[:,1]-y)<width*h) & (p[:,0]*side>gate*h))
    for idx in np.array_split(near,max(1,(len(near)+4095)//4096)):
        if not len(idx):
            continue
        l,v,ww = edge_values(angles(p[idx],center))
        amount = (1.-np.abs(p[idx,1].astype(float)-y)/(width*h)).clip(0.,1.)
        amount = (.5*amount**2*(3.-2.*amount))[:,None]
        inside = (idx>=first)[:,None]
        p[idx] += np.where(inside,amount,-amount)*(l[0]-l[1])
        n[idx] = unit(n[idx]*(1.-amount)+np.where(inside,v[0],v[1])*amount)
        if tangent is not None:
            t[idx]=project_tangent(t[idx],n[idx])
        if rigged:
            mix = np.where(inside,ww[0],ww[1])*amount
            np.add.at(mix,(np.arange(len(idx))[:,None],J[idx]),W[idx]*(1.-amount))
            J[idx],W[idx]=condensed(mix)

    attrs = [[p],[n],[t] if tangent is not None else [],[u],[J] if rigged else [],[W] if rigged else []]
    offset = len(ids)
    for i,ring in enumerate(pairs):
        ring_ids, sample, new_f = ring.bridge(theta, (orig,back)[i], offset)
        fs.append(new_f)
        offset += len(ring_ids)
        attrs[0].append(seam[ring_ids])
        attrs[1].append(sn[ring_ids])
        attrs[3].append(interpolated(sample,uv))
        if tangent is not None:
            tangent_edge=interpolated(sample,tangent)
            if i:
                tangent_edge[:,0]*=-1
                tangent_edge[:,3]*=-1
            attrs[2].append(project_tangent(tangent_edge,sn[ring_ids]))
        if rigged:
            attrs[4].append(sj[ring_ids])
            attrs[5].append(sw[ring_ids])
    result = [np.concatenate(xs,dtype=xs[0].dtype,casting='unsafe') if xs else None for xs in attrs]
    faces = np.concatenate(fs,dtype=tri.dtype,casting='unsafe')
    if len(result[0])-1>np.iinfo(tri.dtype).max:
        faces=np.concatenate(fs,dtype=np.uint32,casting='unsafe')
    if report is not None:
        report.update(height=h, cut_y=y, half_width=width*h, seam_points=len(theta), seam_vertices=offset-len(ids),
                      transition_vertices=len(near), max_shift_mm=float(delta.max()*500),
                      removed_faces=int(deleted.sum()), copied_faces=int(copied.sum()),
                      new_faces=len(faces), old_faces=len(tri), new_vertices=offset)
    return (*result[:4],faces,*result[4:])


def surface(pos, normals, uv, tri, **settings):
    """tam.create içinde clean sonrası, apply_weights öncesi yoğun yüzeyi düzelt."""
    p,n,_,u,f,_,_ = replace_hand(pos, normals, None, uv, tri, **settings)
    return p,n,u,f
