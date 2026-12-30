"""K31 / K33 oyun gövdelerinde avuç ve parmak uçlarını anatomik biçimde onar."""
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from el_ortak import (unit,triangle_edges,region,laplacian,normals,tangent,sparse_weights,
                      dense_weights,clip_surface,assemble,Cut)

# Sıfır çizgisinin yerel yönü ve mm cinsinden konumu. Boyuna eğriler mm.
YAMA={
 'K33':[
    ((432,-4),(-.67,-.74),14,.10,
     [(590,24),(635,16),(654,14.8),(665,13),(677,9),(692,9),(705,12),(720,22),(749,48)]),
    ((454.8,26),(.755,-.656),13,.18,
     [(590,27),(630,14.5),(640,11.7),(646,8.8),(663,6),(685,3),(693,4),(710,14),(730,30),(755,60)])],
 'K31':[
    ((455,17),(-.40,-.9165),12,.15,
     [(650,25),(690,14),(706,10.2),(714,9.0),(720,6.5),(739,8),(753,13),(768,21),(791,39)]),
    ((465,35),(1.,0.),10,.15,[(655,22),(679,7),(686,3),(691,3.4),(694,2.15),(697,2.2),(706,3),
                              (722,5.6),(733,8.),(743,14),(768,30)])]
}

class Web(Cut):
    """Asıl serçeyi tutup onunla yüzük parmağı arasındaki dalı al."""
    def __init__(self,kod,params,s):
        super().__init__(params,s)
        self.W=self.U
        self.U=np.array([0.,-1.,0.])
        if kod=='K33':
            vals=[(590,-19,22),(640,-18,18),(654,-17,16),(664,-16.1,14.5),
                  (670,-15.3,13.3),(676,-14.8,12.38),(681,-14.45,10.7),(690,-14.2,7.5),
                  (697,-13.3,4),(701,-10,-1),(704,-6,-6),(711,2,-14)]
        else:
            vals=[(650,-8.7,14.),(691,-8.65,11.),(706,-8.63,10.5),(713,-8.62,9.5),
                  (717,-8.6,9.4),(722,-8.5,8.),(729,-8.2,7.),(734,-6.2,3.7),
                  (738,-.8,-.8),(743,5.,-6.)]
        self.curve=PchipInterpolator(np.asarray(vals)[:,0],np.asarray(vals)[:,1:])
    def xy(self,q):
        return np.column_stack(((q-self.C)@self.V,(q-self.C)@self.W))
    def dist(self,q):
        delta=q-self.C
        v=delta@self.V
        u=delta@self.W
        lo,hi=self.curve(np.clip(q[:,1],self.curve.x[0],self.curve.x[-1])).T
        return np.minimum(np.minimum(u-lo,hi-u),29.-abs(v))

# 8192 × 8192 özgün atlasın aynı eldeki tırnaksız cilt parçaları.
# Her satır bir UV adasının mm başına iki yerel vektörünü ve başlangıcını taşır.
UVLER={
    'K31_L0': [[1.93282, -4.01433], [-1.84118, -1.43633], [1197.91953, 362.98135]],
    'K31_L1': [[1.3204, -2.78447], [-3.80872, -2.97068], [2939.79047, 234.28321]],
    'K31_R0': [[2.95266, -0.27184], [-0.6378, -2.22502], [8032.38516, 2557.89294]],
    'K31_R1': [[4.22121, 1.54163], [-1.2522, 3.56281], [160.63804, 5516.33928]],
    'K33_L0': [[0.89282, -2.09275], [-2.7747, -0.76959], [1195.25, 88.6]],
    'K33_L1': [[-0.72176, -3.2553], [3.45104, 0.03489], [324.6505, 7193.31709]],
    'K33_R0': [[-3.9578, 0.9383], [-0.3736, -2.38862], [6747.52, 940.48]],
    'K33_R1': [[0.34232, -3.50178], [2.65962, 0.68722], [4100.31021, 107.54937]],
}

def cap(kod,s,number,cut,rim,links,base_n,base_j,base_w,dense):
    """Poisson eğriliği ile yumuşak avuç yüzeyi, harmonik kemik ağırlıkları."""
    from scipy.sparse.linalg import splu
    r=len(rim)
    step=(.487 if kod=='K33' else .535) if dense else 2.40
    xy,f=region(cut.xy(rim),links,step)
    L,mass=laplacian(xy,f)
    w=-L[r:,:r]
    solve=splu(L[r:,r:].tocsc()).solve
    curvature=.103-.070*ease((xy[r:,1]-656.)/33.) if kod=='K33' else .105
    if isinstance(cut,Web):curvature=-.013
    u=solve(w@((rim-cut.C)@cut.U)+mass[r:]*curvature)
    p=cut.C+xy[r:,0,None]*cut.V+xy[r:,1,None]*cut.W+u[:,None]*cut.U
    p=np.vstack([rim,p])
    a,b,c=p[f].transpose(1,0,2)
    if np.mean(np.cross(b-a,c-a)@cut.U)<0:f=f[:,[0,2,1]]
    n=normals(p,f)
    n[:r]=unit(base_n*.55+n[:r]*.45)
    A=np.asarray(UVLER[kod+('_L' if s>0 else '_R')+str(number)])
    offset=0 if number==0 else (680 if kod=='K33' else 712)
    uv=((xy-[0,offset])@A[:2]+A[2])/8192
    # Teğetleri UV kaplamasının iki boyutlu gradyanından türet.
    dU,dV=A[:2].T@np.array([cut.V,cut.W])
    t=unit(np.cross(dV,n))
    t*=np.where(t@dU<0,-1.,1.)[:,None]
    t=tangent(n,np.column_stack([t,np.cross(n,t)@dV]))
    j=weights=None
    if base_j is not None:
        data,bones=dense_weights(base_j,base_w)
        ji,wi=sparse_weights(solve(w@data),bones,base_j.dtype)
        j=np.vstack([base_j,ji]);weights=np.vstack([base_w,wi])
    return (p,n,t,uv,j,weights),f


def clip(kod,s,number,cut,arrays,faces,local,dense):
    return clip_surface(kod,s,number,cut,arrays,faces,local,dense,cap=cap,
                        min_dist=.00048 if dense else .0025)

def ease(v):
    t=np.clip(v,0.,1.)
    return t*t*(3.-2.*t)

def soften(p,n,t,f,edges):
    """Kesim çevresindeki birkaç milimetrede örtük ortalama eğrilik akışı.

    UV ile ayrılan noktalar tek fiziksel yüzey olarak taşınır. Dışarıdaki
    köşeler sabittir. Normal ve teğetler sadece etkilenen çevrede yenilenir.
    """
    from scipy.sparse import diags
    from scipy.sparse.linalg import splu
    tree=cKDTree(np.vstack(edges).astype(float)*1000)
    keep=(abs(p[:,0])>.35)&(p[:,1]>.61)&(p[:,1]<.77)&(abs(p[:,2])<.09)
    r=np.full(len(p),np.inf)
    r[keep]=tree.query(p[keep].astype(float)*1000,distance_upper_bound=10)[0]
    tris=f[(r[f].min(1)<10)]
    active,idx=np.unique(tris,return_inverse=True)
    verts,orig,inv=np.unique(p[active],axis=0,return_index=True,return_inverse=True)
    inv=inv.ravel()
    tri=inv[idx.reshape(-1,3)]
    q=verts.astype(float)*1000
    weight=ease((9.-r[active[orig]])/6.)
    free=weight>.0001
    a,b,c=q[tri].transpose(1,0,2)
    area=np.linalg.norm(np.cross(b-a,c-a),axis=1)
    i,j,k=(np.roll(tri,-a,axis=1).ravel() for a in range(3))
    cot=np.einsum('ij,ij->i',q[i]-q[k],q[j]-q[k])*.5/np.repeat(np.maximum(area,1.e-10),3)
    off=coo_matrix((cot,(i,j)),shape=(len(q),len(q))).tocsr()
    off+=off.T
    mass=np.bincount(tri.ravel(),np.repeat(area/6.,3),len(q))
    lap=diags(off.sum(1).A1)-off
    damping=mass[free]/(4.4*weight[free])
    solve=splu((lap[free][:,free]+diags(damping)).tocsc()).solve
    q[free]=solve(q[free]*damping[:,None]-lap[free][:,~free]@q[~free])
    # Kesintiden sonra birbirine çok yaklaşan köşeleri yüzeyde dağıt.
    # Bu adım üçgen köşesinin tersine dönmesine yol açan ince kıvrımları alır.
    from scipy.sparse import csr_matrix
    mask=ease((5.2-r[active[orig]])/3.)
    graph=csr_matrix((np.ones(len(i)),(i,j)),shape=(len(q),len(q)))
    graph=graph+graph.T
    avg=diags(1./np.maximum(1.,graph.sum(1).A1))@graph
    for _ in range(16 if np.median(area)<.9 else 10):
        q+=.44*mask[:,None]*(avg@q-q)
    use=active[free[inv]]
    blend=weight[inv[free[inv]],None]
    p[use]=q[inv[free[inv]]]*.001
    smooth=normals(q,tri)
    n[use]=unit(blend*smooth[inv[free[inv]]]+(1.-blend)*n[use])
    if t is not None:t[use]=tangent(n[use],t[use])

def relax(kod,s,p,n,t):
    """Parmakların arasındaki boşluğu, serçe kemiği içeride kalacak ölçüde al."""
    cut=Cut(YAMA[kod][0],s)
    ix=np.flatnonzero((p[:,0]*s>.372)&(p[:,1]<.773)&(abs(p[:,2])<.09))
    q=p[ix].astype(float)*1000.
    def motion(q):
        u=(q-cut.C)@cut.U
        v=(q-cut.C)@cut.V
        y=q[:,1]
        if kod=='K33':
            pinky=-(7.45*ease((716.-y)/55.)+3.1*ease((662.-y)/25.))*ease((u+1.)/27.)
            ring=(8.65*ease((708.-y)/61.)+2.85*ease((647.-y)/30.))*ease((-u-2.)/30.)
            return (pinky+ring)*ease((v+26.)/13.)*ease((32.-v)/15.)
        pinky=-3.6*ease((u+1.)/13.)*ease((767.-y)/43.)
        ring=2.25*ease((-u-1.)/12.)*ease((756.-y)/44.)
        return (pinky+ring)*ease((v+15.)/10.)*ease((20.-v)/8.)
    dist=motion(q)
    active=dist!=0
    ix=ix[active]
    q=q[active]
    grad=np.column_stack([(motion(q+e)-motion(q-e))/.002 for e in np.eye(3)*.001])
    det=1.+grad@cut.U
    if det.min()<.4:raise ValueError('Yerel parmak dönüşümü katlandı')
    p[ix]=(q+dist[active,None]*cut.U)*.001
    # Jakobenin ters devriği ile normali güncelle. Teğet doğrudan taşınır.
    n[ix]=unit(n[ix]-grad*((n[ix]@cut.U)/det)[:,None])
    if t is not None:
        t[ix,:3]+=cut.U*(grad*t[ix,:3]).sum(1)[:,None]
        t[ix]=tangent(n[ix],t[ix])

def fingertip(p,n,t,f):
    """K31 sol orta parmağın özgün HD sadeleştirmesindeki minik iç kıvrım."""
    center=np.array([445.52,671.67,51.36])
    ix=np.flatnonzero((p[:,0]>.429)&(p[:,0]<.461)&(p[:,1]<.688)&(abs(p[:,2]-.05136)<.017))
    region=np.zeros(len(p),bool)
    region[ix]=np.linalg.norm(p[ix].astype(float)*1000.-center,axis=1)<6.
    tri=f[region[f].any(1)]
    take,idx=np.unique(tri,return_inverse=True)
    q,inv=np.unique(p[take],axis=0,return_inverse=True)
    inv=inv.ravel()
    tri=inv[idx.reshape(-1,3)]
    q=q.astype(float)*1000.
    blend=ease((6.-np.linalg.norm(q-center,axis=1))/3.)
    a,b=triangle_edges(tri).T
    graph=coo_matrix((np.ones(len(a)),(a,b)),shape=(len(q),len(q))).tocsr()
    graph+=graph.T
    degree=graph.sum(1).A1
    for _ in range(3):q+=.58*blend[:,None]*(graph@q/degree[:,None]-q)
    mask=blend[inv]>0
    use=take[mask]
    rev=inv[mask]
    p[use]=q[rev]*.001
    n[use]=unit(n[use]*(1-blend[rev,None])+normals(q,tri)[rev]*blend[rev,None])
    if t is not None:t[use]=tangent(n[use],t[use])

def duzelt(kod,pos,norm,tangent,uv,faces,joints=None,weights=None,*,sides='RL',rapor=None):
    """Metre, bind pozu, Y yukarı, +Z ön. Sıra her iki yönde p,n,t,u,f,j,w.
    tangent=None ise teğetler çağıran tarafından sonradan üretilebilir.
    joints,weights birlikte atlanabilir. Rapor için boş bir liste geçin.
    """
    if kod not in YAMA:raise ValueError('Bu kalıp yalnız K31 ve K33 için hazırlandı')
    if (joints is None)!=(weights is None):raise ValueError('Eksik kemik verisi')
    if sides not in ('R','L','RL','LR'):raise ValueError('R, L veya RL gerekli')
    p,n,t,u,f,j,w=pos,norm,tangent,uv,faces,joints,weights
    arrays=p,n,t,u,j,w
    masks=np.zeros(len(f),bool)
    plus=[]
    new=[]
    amount=0
    report=[]
    edges=[]
    for side in sides:
        s=1 if side=='L' else -1
        mask=(p[:,0]*s>.337)&(p[:,1]>.59)&(p[:,1]<.80)&(abs(p[:,2])<.135)
        local=np.flatnonzero(mask)
        ix=np.flatnonzero(mask[f].all(1))
        dense=len(ix)>44000
        if not len(ix):raise ValueError(f'{kod} {side} el bulunamadı')
        for i,params in enumerate(YAMA[kod]):
            cut=Cut(params,s) if i else Web(kod,params,s)
            data,tri,touched,stat,edge=clip(kod,s,i,cut,arrays,f[ix],local,dense)
            edges.append(edge)
            if masks[ix[touched]].any():raise ValueError('Kesim alanları çakıştı')
            masks[ix[touched]]=True
            tri[tri>=len(p)]+=amount
            amount+=len(data[0])
            plus.append(data);new.append(tri);report.append(stat)
    p,n,t,u,f,j,w=assemble(arrays,f,masks,plus,new,amount)
    soften(p,n,t,f,edges)
    for side in sides:relax(kod,1 if side=='L' else -1,p,n,t)
    if kod=='K31' and 'L' in sides and not dense:fingertip(p,n,t,f)
    if rapor is not None:rapor.extend(report)
    return p,n,t,u,f,j,w
