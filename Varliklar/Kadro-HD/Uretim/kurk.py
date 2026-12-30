"""Kürk adacıklarını özgün üçgenlerin kendi kaplama koordinatlarına bağla."""
from pathlib import Path
import struct,subprocess
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from yuzey import clean,HERE


def choose(p,n,u,tri,goal,code='K14'):
    meshopt=HERE.parents[2]/'Kaynak'/'oyun3d'/'node_modules'/'meshoptimizer'/'index.js'
    assert meshopt.is_file(),meshopt
    cmd=['node',str(Path(__file__).with_suffix('.mjs')),str(meshopt),code]
    buf=struct.pack('<III',len(p),len(tri),goal)
    buf+=b''.join(np.ascontiguousarray(v,dtype='<f4').tobytes() for v in (p,n,u))
    buf+=np.ascontiguousarray(tri,dtype='<u4').tobytes()
    raw=subprocess.run(cmd,input=buf,stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(raw,'<u4').reshape(-1,3)


def geometry(pos):
    vec=np.cross(pos[:,1]-pos[:,0],pos[:,2]-pos[:,0])
    area=np.linalg.norm(vec,axis=1)
    return pos.mean(1),vec/np.maximum(1.e-15,area[:,None]),area


def chart(n,f):
    a,b=f.ravel(),np.roll(f,1,axis=1).ravel()
    g=coo_matrix((np.ones(len(a),'u1'),(a,b)),shape=(n,n))
    return connected_components(g,directed=False)[1]


def edges(v):
    return np.linalg.norm(v-np.roll(v,1,axis=1),axis=2)


def uv_area(v):
    a,b,c=v.transpose(1,0,2)
    x,y=(b-a).T
    z,w=(c-a).T
    return x*w-y*z


def orient(p,n,f):
    # Dikiş kaldırılınca astara bakan bir kıl normalinin dış kaplamaya
    # taşınmasını engelle. Yalnız belirgin biçimde karşıt normalleri döndür.
    _,directions,area=geometry(p[f])
    a,b,c=f.T
    accumulated=np.zeros_like(n)
    for first,second,third in ((a,b,c),(b,c,a),(c,a,b)):
        x,y=p[second]-p[first],p[third]-p[first]
        angle=np.arctan2(area,(x*y).sum(1))
        np.add.at(accumulated,first,directions*(angle*np.sqrt(area))[:,None])
    summed=accumulated/np.maximum(1.e-14,np.linalg.norm(accumulated,axis=1,keepdims=True))
    cos=np.sum(summed*n,axis=1)
    blend=np.clip((.42-cos)/.69,0.,1.)[:,None]
    target=n*(1.-blend)+summed*blend
    lengths=np.linalg.norm(target,axis=1,keepdims=True)
    good=(lengths[:,0]>.1)&(blend[:,0]>0)
    n=n.copy()
    n[good]=target[good]/lengths[good]
    print('Normal düzeltmesi',int(good.sum()))
    return n


def repair(p,n,u,tri,sel,report=None,*,rounded=False):
    if rounded:
        u=(np.rint(u*32768.)/32768.).astype("f4")
    # Birden fazla adacık taşıyan bir üçgen atlasta yanlış parçaları çeker.
    which=chart(len(p),tri)
    source=which[sel]
    crossing=np.any(source[:,:1]!=source,axis=1)
    distance=edges(p[sel])
    span=edges(u[sel])
    long=np.any(span>.004+2.2*distance,axis=1)
    damage=crossing|long
    if rounded:
        damage|=uv_area(u[sel])==0
    bad=np.flatnonzero(damage)
    print('UV',len(bad),'ayrı',int(crossing.sum()),'uzun',int(long.sum()),
          'önce',np.percentile(span.max(1),[90,95,98,99,100]).round(5))
    h=np.ptp(p[:,1])
    src=p[tri]
    c,normals,area=geometry(src)
    support=~np.any(edges(u[tri])>.004+2.2*edges(src),axis=1)
    support&=(area>1.e-8)
    support&=uv_area(u[tri])<-1.e-10
    keep=np.flatnonzero(support)
    tree=cKDTree(c[keep])
    output=p[sel[bad]]
    center,axis,size=geometry(output)
    dist,idx=tree.query(center,k=28)
    refs=keep[idx]
    align=np.einsum('ij,ikj->ik',axis,normals[refs])
    scale=np.maximum(.002,np.sqrt(size[:,None]))
    chart_matches=np.sum(which[tri[refs,0]][:,:,None]==source[bad,None,:],axis=2)
    score=dist/scale+.28*(1.-align)+.08*abs(np.log(np.maximum(1.e-14,area[refs])/np.maximum(1.e-14,size[:,None])))-.09*chart_matches
    ref=refs[np.arange(len(bad)),score.argmin(1)]
    donor=tri[ref]
    # Aynı yönde üç döndürmeden uzayda en yakın örneği seç.
    choices=np.stack([np.roll(donor,i,axis=1) for i in range(3)],axis=1)
    cost=np.sum((p[choices]-output[:,None])**2,axis=(2,3))
    nearest=choices[np.arange(len(bad)),cost.argmin(1)]
    old=sel[bad]
    assign=np.where((which[old]==which[nearest]),old,nearest)
    wrong=np.any(edges(u[assign])>.004+2.2*distance[bad],axis=1)
    wrong|=uv_area(u[assign])>=-1.e-10
    assign[wrong]=nearest[wrong]
    # Sadece gerektiğinde köşe ayır, konum ve tüm eklem etkilerini koru.
    moved=old!=assign
    pairs,links=np.unique(np.column_stack((old[moved],assign[moved])),axis=0,return_inverse=True)
    old_ids=pairs[:,0]
    mesh=sel.copy()
    rep=mesh[bad]
    rep[moved]=len(p)+links.reshape(-1)
    mesh[bad]=rep
    indices=np.r_[np.arange(len(p)),old_ids]
    uv=np.concatenate((u,u[pairs[:,1]]))
    uv=(np.rint(uv*32768.)/32768.).astype('f4')
    p,n,u,f,used=clean(p[indices],n[indices],uv,mesh)
    n=orient(p,n,f)
    print('Sonra',len(p),len(f),'adacık',len(old_ids),'UV',
          np.percentile(edges(u[f]).max(1),[90,95,98,99,100]).round(5))
    if report is not None:
        report.update(affected=len(bad),vertices=len(p),triangles=len(f),copies=len(old_ids))
    return p,n,u,f,indices[used]


def reduce(p,n,u,tri,goal=46000,report=None,*,code='K14'):
    return repair(p,n,u,tri,choose(p,n,u,tri,goal,code),report,rounded=code in ("K20","K28"))
