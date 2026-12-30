"""İki üçgen yüzey arasındaki mesafeyi kutu süzgeci ve kenar testleriyle bulur."""
from scipy.spatial import cKDTree
from tak import np


def dot(a,b):
    return np.einsum('...i,...i->...',a,b)


def compare(a,b):
    """Eşlenmiş üçgen çiftlerinin en küçük mesafesi. Konumlar metredir."""
    best=np.full(len(a),np.inf)
    for src,dest in ((a,b),(b,a)):
        # Nokta yüzün üstüne izdüşüyorsa düzlem uzaklığı, kenar yüzü
        # deliyorsa sıfır uzaklık. Kenar dışına düşenler aşağıda işlenir.
        normal=np.cross(dest[:,1]-dest[:,0],dest[:,2]-dest[:,0])
        length=np.linalg.norm(normal,axis=1)
        normal=normal/np.maximum(length[:,None],1.e-16)
        axes=np.cross(normal[:,None,:],np.roll(dest,-1,axis=1)-dest)
        def inside(p):
            return (length>1.e-16)&np.all(dot(axes,p[:,None]-dest)>=-1.e-14,axis=1)
        for i in range(3):
            p=src[:,i]
            d=dot(normal,p-dest[:,0])
            np.minimum(best,d*d,out=best,where=inside(p))
            edge=src[:,i-1]-p
            den=dot(normal,edge)
            s=np.divide(-d,den,where=np.abs(den)>1.e-16,out=np.zeros_like(d))
            hits=(s>=0)&(s<=1)&(np.abs(den)>1.e-16)&inside(p+edge*s[:,None])
            best[hits]=0
    for i in range(3):
        p=a[:,i]
        u=a[:,i-1]-p
        uu=np.maximum(dot(u,u),1.e-25)
        for j in range(3):
            q=b[:,j]
            v=b[:,j-1]-q
            vv=np.maximum(dot(v,v),1.e-25)
            r=p-q
            uv,ur,vr=dot(u,v),dot(u,r),dot(v,r)
            det=uu*vv-uv*uv
            # İçteki serbest adayı ve dört sınırdaki yakın uçları karşılaştır.
            s=(uv*vr-vv*ur)/np.maximum(det,1.e-32)
            t=(uu*vr-uv*ur)/np.maximum(det,1.e-32)
            delta=r+u*s[:,None]-v*t[:,None]
            eligible=(det>1.e-12*uu*vv)&(s>=0)&(s<=1)&(t>=0)&(t<=1)
            np.minimum(best,dot(delta,delta),where=eligible,out=best)
            d1=r-v*np.clip(vr/vv,0,1)[:,None]
            d2=r+u*np.clip(-ur/uu,0,1)[:,None]
            best=np.minimum(best,np.minimum(dot(d1,d1),dot(d2,d2)))
    return np.sqrt(best)


def check_pair(first,second,tolerance=.003,locate=False):
    """En fazla tolerance kadar aralığı olan yüzlerin tümünü hesaba al."""
    def bounds(parts):
        p,idx=parts
        tri=p[idx]
        lo,hi=tri.min(1),tri.max(1)
        return tri,(hi+lo)*.5,(hi-lo)*.5
    a,u,ru=bounds(first)
    b,v,rv=bounds(second)
    tree=cKDTree(u)
    scale=ru.max()+tolerance+1.e-9
    min_dist=float('inf')
    location=None
    hits=0
    for start in range(0,len(v),8000):
        q=slice(start,start+8000)
        candidates=tree.query_ball_point(v[q],scale+rv[q].max(1),p=np.inf)
        n=np.fromiter(map(len,candidates),dtype='i4')
        if not np.any(n):continue
        x=np.concatenate(candidates).astype('i4')
        y=np.repeat(np.arange(len(n))+start,n)
        close=np.all(np.abs(u[x]-v[y])<=ru[x]+rv[y]+tolerance,axis=1)
        if not np.any(close):continue
        d=compare(a[x[close]],b[y[close]])
        hits+=int((d<1.e-8).sum())
        if d.min()<min_dist:
            min_dist=float(d.min())
            if locate:
                i=int(x[close][d.argmin()])
                location=(1000*a[i].mean(0)).round(2).tolist()
    result=dict(margin_mm=round(1000*tolerance,5),pairs=hits,
                minimum_mm=round(min_dist*1000,5) if min_dist<=tolerance else None)
    if locate and min_dist<=tolerance:
        result['nearest_face_center_mm']=location
    return result


def self_pairs(points,indices,reference,selected):
    """Seçilen yüzlerin komşu olmayan tüm gövde yüzleriyle kesişimini denetle."""
    faces=indices[selected]
    tri=points[indices]
    low,high=tri.min(1),tri.max(1)
    center=(high+low)*.5
    radius=(high-low)*.5
    _,weld=np.unique(reference.astype(float).round(7),axis=0,return_inverse=True)
    ids=weld.reshape(-1)[indices]
    tree=cKDTree(center)
    seeds=np.flatnonzero(selected)
    tested=hits=0
    limit=radius.max()+1.e-8
    for k in range(0,len(seeds),512):
        batch=seeds[k:k+512]
        matches=tree.query_ball_point(center[batch],radius[batch].max(1)+limit,p=np.inf)
        i=np.repeat(batch,np.fromiter(map(len,matches),dtype='i4'))
        j=np.concatenate(matches)
        near=((i<j)|~selected[j])&np.all(np.abs(center[i]-center[j])<=radius[i]+radius[j]+1.e-8,axis=1)
        i,j=i[near],j[near]
        # Aynı konumda farklı UV değerleri taşıyan ortak köşeler komşudur.
        adjacent=np.any(ids[i,:,None]==ids[j,None,:],axis=(1,2))
        i,j=i[~adjacent],j[~adjacent]
        if not len(i):continue
        tested+=len(i)
        hits+=int(np.sum(compare(tri[i],tri[j])<1.e-8))
    return dict(faces=len(faces),box_pairs=tested,pairs=hits)
