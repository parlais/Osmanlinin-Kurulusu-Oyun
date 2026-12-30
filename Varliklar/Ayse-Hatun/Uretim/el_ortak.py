"""HD ve tam yoğunluktaki el yama ve dikiş işlemlerinin ortak geometrisi."""
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial import Delaunay,cKDTree
from scipy.sparse import coo_matrix

def unit(v):
    return v/np.maximum(1.e-14,np.linalg.norm(v,axis=-1,keepdims=True))

def inside(edges,points):
    """Tek halkalı eğrinin içindeki noktaları ışın sayısının tekliğiyle seç."""
    a,b=edges.transpose(1,0,2)
    x,y=a.T
    dx,dy=(b-a).T
    slope=dx/np.where(dy==0,1,dy)
    keep=np.empty(len(points),bool)
    step=max(40,400000//len(a))
    for start in range(0,len(points),step):
        end=start+step
        u,v=points[start:end].T[:,:,None]
        m=((y>v)!=(b[:,1]>v))&(u<x+slope*(v-y))
        keep[start:end]=np.count_nonzero(m,axis=1)%2==1
    return keep

def triangle_edges(f):
    return np.stack([f,np.roll(f,-1,axis=1)],axis=2).reshape(-1,2)

def region(rim,links,h):
    """Sınırı değiştirmeden eşkenar örnekle ve Delaunay ile üçgenle."""
    contour=rim[links]
    low=rim.min(0)
    x,y=np.ptp(rim,axis=0)
    gy,gx=np.mgrid[0:y:h*.866025403784,0:x:h]
    gx[1::2]+=.5*h
    grid=np.column_stack((gx.ravel(),gy.ravel()))+low
    grid=grid[inside(contour,grid)]
    a,b=contour.transpose(1,0,2)
    wanted=np.sort(links,axis=1)
    for factor in [1.,1.3,1.7,2.1]:
        radius=np.linalg.norm(a-b,axis=1)*.50005*factor
        rr=np.maximum(radius,h*.57)
        exclude=cKDTree(grid).query_ball_point((a+b)*.5,rr)
        good=np.ones(len(grid),bool)
        for ix in exclude:good[ix]=False
        xy=np.vstack([rim,grid[good]])
        tri=Delaunay(xy)
        f=tri.simplices
        # Sınır kenarlarının tümünü kurtarmadan bir kapak üretmeyelim.
        k=len(xy)
        valid=triangle_edges(f)
        sid=np.sort(valid[np.max(valid,axis=1)<len(rim)],axis=1)
        matches=np.isin(wanted[:,0]*k+wanted[:,1],sid[:,0]*k+sid[:,1])
        if not np.all(matches):continue
        f=f[inside(contour,xy[f].mean(1))]
        edges,n=np.unique(np.sort(triangle_edges(f),axis=1),axis=0,return_counts=True)
        if n.max()==2 and np.array_equal(edges[n==1],np.unique(wanted,axis=0)):
            return xy,f
    raise ValueError('Kapak sınırları uyuşmuyor, ağ ve ölçek denetlenmeli.')

def laplacian(xy,f):
    """Kotanjant ağırlıklı Laplace matrisi ile parametre alanı kütlesi."""
    a,b,c=xy[f].transpose(1,0,2)
    x,y=(b-a).T
    z,t=(c-a).T
    area=np.abs(x*t-y*z)
    if np.min(area)<1.e-10:raise ValueError('Kapakta dejenere üçgen')
    i,j,k=(np.roll(f,-q,axis=1).ravel() for q in range(3))
    cot=np.einsum('ij,ij->i',xy[i]-xy[k],xy[j]-xy[k])*.5/np.repeat(area,3)
    off=coo_matrix((cot,(i,j)),shape=(len(xy),len(xy))).tocsr()
    off+=off.T
    from scipy.sparse import diags
    return diags(off.sum(1).A1)-off,np.bincount(f.ravel(),np.repeat(area/6.,3),len(xy))

def normals(p,f):
    n=np.zeros_like(p,dtype=float)
    a,b,c=p[f].transpose(1,0,2)
    area=np.cross(b-a,c-a)
    for k in range(3):np.add.at(n,f[:,k],area)
    return unit(n)

def tangent(n,t):
    v=t[:,:3]-n*(n*t[:,:3]).sum(1)[:,None]
    bad=np.linalg.norm(v,axis=1)<1.e-6
    if np.any(bad):v[bad]=np.cross(np.eye(3)[np.abs(n[bad]).argmin(1)],n[bad])
    return np.column_stack([unit(v),np.where(t[:,3]<0,-1.,1.)])

def sparse_weights(table,bones,jtype):
    order=np.argsort(-table,axis=1,kind='stable')[:,:4]
    w=np.maximum(np.take_along_axis(table,order,axis=1),0.)
    j=bones[order]
    j[w<1.e-7]=0
    w[w<1.e-7]=0.
    if w.shape[1]<4:
        pad=((0,0),(0,4-w.shape[1]))
        w=np.pad(w,pad);j=np.pad(j,pad)
    return j.astype(jtype),w/w.sum(1,keepdims=True)

def dense_weights(j,w):
    bones,ix=np.unique(j,return_inverse=True)
    table=np.zeros((len(j),len(bones)))
    np.add.at(table,(np.repeat(np.arange(len(j)),4),ix.ravel()),w.ravel())
    return table,bones

class Cut:
    def __init__(self,params,s,offset=0.):
        center,direction,self.width,self.bend,yy=params
        c=np.array([*center],float)
        a,b=unit(np.array(direction,float))
        self.C=np.array([s*c[0],0.,c[1]])
        self.U=np.array([s*a,0.,b])
        self.V=np.array([-s*b,0.,a])
        self.W=np.array([0.,1.,0.])
        y,u=zip(*yy)
        self.Y=PchipInterpolator(y,np.asarray(u)+offset,extrapolate=False)
        self.lo,self.hi=yy[0][0],yy[-1][0]
    def xy(self,q):
        return np.column_stack(((q-self.C)@self.V,q[:,1]))
    def height(self,v,y):
        return self.Y(np.clip(y,self.lo,self.hi))+self.bend*np.maximum(np.abs(v)-self.width,0.)**2
    def dist(self,q):
        delta=q-self.C
        d=delta@self.U-self.height(delta@self.V,q[:,1])
        d[(q[:,1]<self.lo)|(q[:,1]>self.hi)]=-100.
        return d

def clip_surface(kod,s,number,cut,arrays,faces,local,dense,*,cap,min_dist=0.):
    # Karma üçgenler kendi UV adalarının içinde bölünür.
    p,n,t,u,j,w=arrays
    d=np.full(len(p),-100.,float)
    d[local]=cut.dist(p[local].astype(float)*1000)
    # Sınırın kaynak tepeye neredeyse çakıştığı yerlerde mikroskobik yüz bırakma.
    if min_dist:
        d[local]=np.copysign(np.maximum(np.abs(d[local]),min_dist),d[local])
    out=d>0
    cross=out[faces]
    full=cross.all(1)
    mixed=faces[cross.any(1)&~full]
    if len(mixed)<30 or not np.any(full):
        raise ValueError(f'{kod} {s:+d}/{number}: beklenen ek parmak bulunamadı')
    edges=[]
    ids={}
    clipped=[]
    boundary=[]
    for tri in mixed.tolist():
        poly=[]
        a=tri[-1]
        for b in tri:
            if out[a]!=out[b]:
                ij=(a,b) if not out[a] else (b,a)
                if ij not in ids:
                    ids[ij]=len(p)+len(edges)
                    edges.append(ij)
                poly.append(ids[ij])
            if not out[b]:poly.append(b)
            a=b
        for a,b in zip(poly,poly[1:]+poly[:1]):
            if a>=len(p) and b>=len(p):boundary.append((b-len(p),a-len(p)))
        clipped.append(poly[:3])
        if len(poly)==4:clipped.append([poly[0],poly[2],poly[3]])
    a,b=np.asarray(edges).T
    alpha=(d[a]/(d[a]-d[b]))[:,None]
    def lerp(x):return (1-alpha)*x[a]+alpha*x[b]
    q=lerp(p).astype(p.dtype)
    nq=unit(lerp(n))
    tq=None if t is None else tangent(nq,lerp(t))
    uq=lerp(u)
    jq=wq=None
    if j is not None:
        table,bones=dense_weights(np.vstack([j[a],j[b]]),np.vstack([w[a],w[b]]))
        wa,wb=np.split(table,2)
        jq,wq=sparse_weights((1-alpha)*wa+alpha*wb,bones,j.dtype)
    # Eş konumdaki UV dikişlerini topolojik sınır için kaynakla.
    edge,orig,where=np.unique(q,axis=0,return_index=True,return_inverse=True)
    where=where.ravel()
    links=where[np.asarray(boundary)]
    if len(edge)!=len(links) or (np.bincount(links.ravel())!=2).any():
        raise ValueError('Kesim eğrisi açık ya da çatal')
    if not np.array_equal(np.sort(links[:,0]),np.sort(links[:,1])):
        raise ValueError('Kaynağın yüz yönleri tutarsız')
    block,fc=cap(kod,s,number,cut,edge.astype(float)*1000.,links,nq[orig],
                 None if jq is None else jq[orig],None if wq is None else wq[orig],dense)
    pp,nn,tt,uu,jj,ww=block
    # Dikişte hem fiziksel konum hem normal, kemik ve ağırlık birebir aynı.
    nq=nn[where]
    if t is not None:tq=tangent(nq,tq)
    if j is not None:jq,wq=jj[where],ww[where]
    rim=(q,nq,tq,uq,jq,wq)
    patch=(pp*.001,nn,tt,uu,jj,ww)
    added=tuple(None if x is None else np.vstack((a,b)).astype(x.dtype) for x,a,b in zip(arrays,rim,patch))
    # Sınır ve örtünün yönü, alanı ve açık kenarı doğrudan denetlenir.
    e=triangle_edges(fc)
    side=e[np.all(e<len(edge),axis=1)]
    keys={tuple(ij) for ij in side.tolist()}
    if any((a,b) not in keys for a,b in links.tolist()):
        raise ValueError('Kapak yüzleri ters')
    emitted=np.vstack([np.asarray(clipped),fc+len(p)+len(q)]).astype(faces.dtype)
    temp=np.vstack([p,added[0]])
    v=temp[emitted].astype(float)*1000.
    area=np.linalg.norm(np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]),axis=1)*.5
    if np.min(area)<1.e-9:raise ValueError('Kapakta dejenere yüz')
    result=dict(yan='L' if s>0 else 'R',no=number+1,kaldirilan=int(full.sum()),
                kesilen=int(len(mixed)),yeni=len(emitted),kenar=len(edge),
                kapak=len(fc),alan_mm2=round(float(area[-len(fc):].sum()),3),
                en_kucuk_mm2=round(float(area.min()),9))
    return added,emitted,cross.any(1),result,edge

def assemble(arrays,f,masks,plus,new,amount):
    p,n,t,u,j,w=arrays
    f=np.vstack([f[~masks],*new])
    used=np.zeros(len(p)+amount,dtype=bool)
    used[f]=True
    idx=np.cumsum(used,dtype=f.dtype)-1
    f=idx[f]
    p,n,t,u,j,w=tuple(None if a is None else np.vstack([a[used[:len(a)]],*[v[k] for v in plus]])
                      for k,a in enumerate(arrays))
    if not np.all(used[len(arrays[0]):]):raise ValueError('Kullanılmayan kapak noktası')
    return p,n,t,u,f,j,w
