"""K21 sol bilekliğindeki şeridin avuç üstüne uzanan ten renkli kısmını al."""
import numpy as np
from scipy.interpolate import PchipInterpolator
from el_ortak import (unit,region,laplacian,normals,tangent,sparse_weights,
                      dense_weights,clip_surface,assemble)

class Cut:
    """Sol avuç içinin yerel boyuna eğrisi ve manşet sınırı, mm."""
    C=np.array([461.55,0.,-.90])
    U=unit(np.array([-.66,0.,-.75]))
    V=np.array([-U[2],0.,U[0]])
    W=np.array([0.,1.,0.])
    # Yükseklik, dış yüzey seviyesi, enine eğim ve eksen kayması.
    marks=np.array([
        [810,-9.0,0,0],[845,-8.0,-.1,0],[854,-6.2,-.31,0],
        [860,-5.5,-.34,0],[863,-5.0,-.33,0],[866,-4.3,-.26,0],
        [870,-3.5,-.18,0],[875,-3.0,-.11,0],[880,-3.1,-.04,0],
        [884,-3.7,.02,.5],[888,-4.9,.11,1.0],[892,-6.4,.21,1.8],
        [896,-9.2,.32,2.7],[898,-10.1,.32,3.5],[899,-9.7,.36,3.5],
        [900,-7.1,.35,3.5],[901,-4.7,.30,3.5],[902,-3.0,.29,3.5],
        [904,2.,.28,3.5],[910,8.,.20,4.5]])
    tilt=PchipInterpolator(marks[:,0],marks[:,1:])
    def __init__(self,dense=False):
        if not dense:
            # Sadeleştirilmiş zırh kenarındaki daha uzun üçgenler.
            m=self.marks.copy()
            m[:,0]+=1.2*np.clip((m[:,0]-896.)/4.,0.,1.)
            self.tilt=PchipInterpolator(m[:,0],m[:,1:])
    def xy(self,q):
        return np.column_stack(((q-self.C)@self.V,q[:,1]))
    def dist(self,q):
        y=q[:,1]
        c=q-self.C
        c[:,0]+=.232*(y-860)
        u,v=c@self.U,c@self.V
        h,m,a=self.tilt(np.clip(y,810.,910.)).T
        d=u-h-m*v-.52*np.maximum(0.,np.abs(v-a)-5.7)**2
        d[(y<810.)|(y>910.)]=-100.
        return d

def cap(kod,s,number,cut,rim,links,base_n,base_j,base_w,dense):
    """Korunan deriden türetilen yüzey ve harmonik iskelet ağırlıkları."""
    from scipy.sparse.linalg import splu
    from scipy.sparse import diags
    r=len(rim)
    if not dense:
        # Zırhın altındaki yanal girintinin gölgelemediği izdüşüm.
        u,v=cut.U,cut.V
        cut.V=unit(v-.30*u)
        cut.U=unit(u+.30*v)
    xy,f=region(cut.xy(rim),links,.58 if dense else 1.95)
    L,mass=laplacian(xy,f)
    rhs=-L[r:,:r]
    solve=splu(L[r:,r:].tocsc()).solve
    u=solve(rhs@((rim-cut.C)@cut.U)+mass[r:]*.055)
    p=cut.C+xy[r:,0,None]*cut.V+xy[r:,1,None]*cut.W+u[:,None]*cut.U
    p=np.vstack([rim,p])
    a,b,c=p[f].transpose(1,0,2)
    if np.mean(np.cross(b-a,c-a)@cut.U)<0:f=f[:,[0,2,1]]
    n=normals(p,f)
    smooth=splu((L[r:,r:]+diags(mass[r:]/16.)).tocsc()).solve
    n[r:]=unit(n[r:]+smooth(rhs@(unit(base_n)-n[:r])))
    n[:r]=unit(base_n)
    uv,t=atlas(xy,n,cut,dense)
    j=weights=None
    if base_j is not None:
        data,bones=dense_weights(base_j,base_w)
        ji,wi=sparse_weights(solve(rhs@data),bones,base_j.dtype)
        j=np.vstack([base_j,ji])
        weights=np.vstack([base_w,wi])
    return (p,n,t,uv,j,weights),f

def atlas(xy,n,cut,dense):
    """Manşet ve avuç kenarıyla uyumlu, aynı elin mevcut 8192 px atlası."""
    if dense:
        a,b,c,d,e,f=430.256,-.06189,-3.86523,4405.489,-1.27949,1.53359
    else:
        a,b,c,d,e,f=429.808,-.7625,-4.,4407.856,-.82538,2.16961
    x,y=xy.T
    x=x+.1*(y-860.)
    y=y-880.
    uv=np.column_stack((a+b*x+c*y,d+e*x+f*y))/8192
    # Tüm üçgenler için tek doğrusal dönüşüm. Doku adası tersine dönmez.
    du=b*cut.V+(c+.1*b)*cut.W
    dv=e*cut.V+(f+.1*e)*cut.W
    t=unit(np.cross(dv,n))
    t*=np.where(t@du<0,-1.,1.)[:,None]
    return uv,tangent(n,np.column_stack([t,np.cross(n,t)@dv]))

def soften(out,rim,dense):
    """Yerel eğriliği yumuşat. UV adalarındaki ortak konumları birlikte taşı."""
    from scipy.spatial import cKDTree
    from scipy.sparse import coo_matrix,diags
    p,n,t,u,f,j,w=out
    x,y,z=p.T
    nearby=(x>.43)&(x<.49)&(y>.842)&(y<.92)&(abs(z)<.04)
    r=np.full(len(p),np.inf)
    r[nearby]=cKDTree(rim).query(p[nearby])[0]*1000
    tri=f[(r[f]<7.2).any(1)]
    ids,inv=np.unique(tri,return_inverse=True)
    v,orig,group=np.unique(p[ids],axis=0,return_index=True,return_inverse=True)
    group=group.ravel()
    tri=group[inv.reshape(-1,3)]
    q=v.astype(float)*1e3
    def ease(u):
        a=np.clip(u,0.,1.)
        return a*a*(3-2*a)
    mask=ease((7.-r[ids[orig]])/4.3)
    # UV dikişindeki eş konumlar birlikte hareket eder.
    a,b=tri.ravel(),tri[:,[1,2,0]].ravel()
    graph=coo_matrix((np.ones(len(a)),(a,b)),shape=(len(v),)*2).tocsr()
    graph=graph+graph.T
    average=diags(1./np.maximum(graph.sum(1).A1,1.))@graph
    gain=mask*ease((903.-q[:,1])/5.)
    for _ in range(12 if dense else 6):
        q+=.38*gain[:,None]*(average@q-q)
    smooth=normals(q,tri)
    use=mask[group]>0
    keep=ids[use]
    idx=group[use]
    blend=mask[idx,None]
    p[keep]=q[idx]*.001
    n[keep]=unit(n[keep]*(1-blend)+smooth[idx]*blend)
    if t is not None:t[keep]=tangent(n[keep],t[keep])

def duzelt(kod,pos,norm,tan,uv,faces,joints=None,weights=None,*,rapor=None):
    """Bağ pozu, metre, Y yukarı ve +Z ön. Dört parmak ve başparmak korunur."""
    if kod!='K21':raise ValueError('Bu kalıp yalnız K21 için hazırlandı')
    if (joints is None)!=(weights is None):raise ValueError('Eksik kemik verisi')
    p,n,t,u,f,j,w=pos,norm,tan,uv,faces,joints,weights
    arrays=p,n,t,u,j,w
    x,y,z=p.T
    region=(x>.403)&(x<.55)&(y>.77)&(y<.96)&(z>-.068)&(z<.09)
    local=np.flatnonzero(region)
    if not len(local):raise ValueError('K21 sol el bulunamadı')
    if np.min(np.linalg.norm(p[local].astype(float)*1000-[469,828,-1],axis=1))>6:
        raise ValueError('K21 hatalı şerit ucu bulunamadı')
    ix=np.flatnonzero(region[f].all(1))
    dense=len(ix)>20000
    data,tri,touched,stat,rim=clip_surface(kod,1,0,Cut(dense),arrays,f[ix],local,dense,cap=cap,
                                        min_dist=.00048 if dense else .0025)
    masks=np.zeros(len(f),bool)
    masks[ix[touched]]=True
    out=assemble(arrays,f,masks,[data],[tri],len(data[0]))
    soften(out,rim,dense)
    if rapor is not None:rapor.append(stat)
    return out
