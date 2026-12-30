"""K31'in çift katlı kumaşını ve kesenin kenarlarını mevcut UV üzerinde tamamla."""
from functools import lru_cache
from tak import Data, np, glb, check, normalize
from yuzey import Builder, unit, tangents

def close_loop(planar):
    """Sıralı basit kesiti kendi yönünde küçük üçgenlere ayır."""
    ids=list(range(len(planar)))
    def area(a,b):
        return a[...,0]*b[...,1]-a[...,1]*b[...,0]
    sign=np.sign(area(planar,np.roll(planar,-1,axis=0)).sum())
    result=[]
    while len(ids)>3:
        best=None
        for i in range(len(ids)):
            triple=[ids[i-1],ids[i],ids[(i+1)%len(ids)]]
            pts=planar[triple]
            edges=np.roll(pts,-1,axis=0)-pts
            normal=sign*area(edges[0],edges[1])
            if normal<1.e-15:continue
            inside=(sign*area(edges[None],planar[ids,None]-pts[None])>=-1.e-14).all(1)
            if inside.sum()>3:continue
            score=normal/np.square(edges).sum()
            if not best or score>best[0]:best=score,i,triple
        check(best,'Kumaş kesitinde açık eğri.')
        result.append(best[2]);ids.pop(best[1])
    result.append(ids)
    return np.asarray(result,dtype=np.int32)

def separate(p,n,t,uv,f):
    """Şalın saçaklarını kolun altında birbirine bağlayan dar köprüyü aç."""
    plane=-.016
    z=p[f,2]-plane
    lower=p[f,1].max(1)<0
    cut=(z.min(1)<0)&(z.max(1)>0)&lower
    check(90<=int(cut.sum())<=130,'Beklenen kumaş kesiti bulunamadı.')
    # İki saçağın arasında kalan yapay çıkıntı tek taraftan bağlı.
    # Pozitif taraftaki doğal boşlukta kesilen yüz bulunmamalı.
    check(not np.any(lower & (p[f,2].min(1)<.021) & (p[f,2].max(1)>.021)),
          'İç katın sınırı değişti.')
    keep=f[~(lower & (z.max(1)>0) & (p[f,2].min(1)<.021))].tolist()
    base=np.column_stack([p,n,t,uv])
    rows=[]
    intersections={}
    boundary=[]
    def split(i,j):
        edge=tuple(sorted((i,j)))
        if edge in intersections:return intersections[edge]
        w=(plane-p[i,2])/(p[j,2]-p[i,2])
        v=base[i]*(1.-w)+base[j]*w
        v[2]=plane
        v[3:6]=unit(v[3:6])
        v[6:9]=unit(v[6:9]-np.dot(v[3:6],v[6:9])*v[3:6])
        v[9]=1. if v[9]>=0 else -1.
        k=len(base)+len(rows)
        intersections[edge]=k
        rows.append(v)
        return k
    for face in f[cut]:
        poly=[]
        for i,j in zip(face,np.roll(face,-1)):
            if p[i,2]<plane:poly.append(int(i))
            if (p[i,2]-plane)*(p[j,2]-plane)<0:poly.append(split(i,j))
        for k in range(1,len(poly)-1):keep.append([poly[0],poly[k],poly[k+1]])
        for i,j in zip(poly,poly[1:]+poly[:1]):
            if min(i,j)>=len(base):boundary.append((j,i))
    # Doku dikişlerinde aynı konumun birden çok UV'si olabilir.
    key=lambda i:tuple(rows[i-len(base)][:2].round(8))
    follow={key(i):(i,key(j)) for i,j in boundary}
    check(len(follow)==len(boundary),'Kumaş kesiti çatallanıyor.')
    start=cursor=next(iter(follow))
    loop=[]
    while cursor in follow:
        j,cursor=follow.pop(cursor)
        loop.append(rows[j-len(base)])
    check(cursor==start and not follow,'Birden fazla kumaş kesiti bulundu.')
    cap=np.array(loop)
    cap[:,3:6]=[0.,0.,1.]
    cap[:,6:10]=[1.,0.,0.,1.]
    # Düz sarı dokuma, aynı Tripo kaplamasındaki iç yüzün UV alanı.
    cap[:,10:]=[.60083,.50708]+(cap[:,:2]-[-.04,-.085])*.84
    keep.extend((close_loop(cap[:,:2])+len(base)+len(rows)).tolist())
    rows.extend(cap)
    used,indices=np.unique(np.asarray(keep,'u4'),return_inverse=True)
    v=np.vstack([base,rows])[used]
    return v[:,:3],v[:,3:6],v[:,6:10],v[:,10:12],indices.reshape(-1,3).astype('u4')

@lru_cache(maxsize=1)
def lining():
    """Kesedeki iki deri yüz arasına kıvrımlı bir yan körük yerleştir."""
    d=Data(normalize('kese'))
    p,n,t,uv=(d.attr(k) for k in ('POSITION','NORMAL','TANGENT','TEXCOORD_0'))
    f=d.acc(d.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
    # Eski derinin kenarına gömülen kapalı kesitler. Birim mm.
    profile=np.array([
        [54.,19,3], [55,32,8], [58,43,14], [64,52,19], [73,60,22],
        [88,66,23], [106,67,23], [122,66,23], [141,63,22],
        [158,60,21], [176,57,20], [189,53,18], [195,40,13], [198,27,10],
        [200,16,5]],float)
    ring=72
    theta=np.arange(ring)*(2*np.pi/ring)
    power=lambda val:np.sign(val)*np.abs(val)**.36
    pts=[];faces=[]
    for i,(y,w,r) in enumerate(profile):
        offset=i*ring
        x=w*power(np.cos(theta))
        z=r*power(np.sin(theta))-.8+1.5*(x/w)**2
        pts.extend(np.column_stack((x,np.full(ring,y),z)))
        if i:
            for j in range(ring):
                a,b=offset+j,offset+(j+1)%ring
                faces.extend([[a-ring,a,b],[a-ring,b,b-ring]])
    for j in range(1,ring-1):
        faces.extend([[0,j,j+1],[offset,offset+j+1,offset+j]])
    xyz=np.array(pts)*.001
    # Derinin düz arka yüzünden aynı malzemeyi kullan.
    src=np.array([.58862,.50903])+(xyz[:,[2,1]]-[0,.123]) * [.84,.69]
    tri=np.array(faces,'u4')
    a,b,c=xyz[tri].transpose(1,0,2)
    cross=np.cross(b-a,c-a)
    normals=np.zeros_like(xyz)
    for j in range(3):np.add.at(normals,tri[:,j],cross)
    v,w,u,k,r,_=tangents(xyz.astype('f4'),unit(normals).astype('f4'),src.astype('f4'),tri)
    out=Builder("Ayşe'nin kesesi")
    out.geometry(np.vstack([p,v]),np.vstack([n,w]),np.vstack([uv,u]),np.vstack([t,k]),np.vstack([f,r+len(p)]))
    out.materials(d)
    return glb(out.doc,bytes(out.data))
