"""K28 ve K30'un gerçek başparmaklarını koruyup sırttaki kopyaları kaldır."""
import numpy as np
from el_ortak import (unit,region,laplacian,normals,tangent,sparse_weights,
                      dense_weights,clip_surface,assemble,Cut as BaseCut)

from scipy.interpolate import PchipInterpolator

class Cut(BaseCut):
    """Yükseklik, derinlik ve enine eğim ile işaret parmağı kökünü izle."""
    def __init__(self,s):
        super().__init__(((478.58,92.35),(.47,.8827),19.,.125,[(786,0),(910,0)]),s)
    slopes=np.array([
        (786,14,.2),(808,8,.32),(817,4.8,.38),(823,2.3,.38),
        (828,-.45,.4),(832,-2.1,.48),(836,-4.5,.54),(840,-6.9,.7),
        (844,-9.2,.78),(849,-9.,.84),(855,-7.5,.73),(862,-4.8,.54),
        (870,-3.,.32),(882,-2.,.12),(889,.1,0),(910,4.,0)])
    inter=PchipInterpolator(slopes[:,0],slopes[:,1:])
    def dist(self,q):
        v=(q-self.C)@self.V
        u=(q-self.C)@self.U
        y=q[:,1]
        a,b=self.inter(np.clip(y,self.lo,self.hi)).T
        d=u-a+v*b-self.bend*np.maximum(0.,np.abs(v)-self.width)**2
        d[(y<self.lo)|(y>self.hi)]=-100.
        return d

class Cut30(Cut):
    """Sol el için sağ elin aynalanmış yatay kesitlerinden türetilen şekil."""
    slopes=np.array([
        (708,11,0),(730,7,0),(755,4,0),(764,2.8,0),
        (770,1.9,.02),(774,.3,.03),(780,.15,.06),(787,.45,.16),
        (793,.4,.2),(799,.1,.21),(808,-.75,.13),(815,-3.2,.08),
        (826,-5.3,.1),(836,-6.6,.08),(842,-5.6,.08),(850,-1.,.02),(860,6,0)])
    inter=PchipInterpolator(slopes[:,0],slopes[:,1:]-[1.8,0.])
    def __init__(self,s=1):
        BaseCut.__init__(self,((434.,92.),(.3,.95394),22.,.12,[(708,0),(860,0)]),s)

# Her elin kendi özgün doku adasından, dikiş çevresinin ten tonlarına en yakın
# kesintisiz deri bölgesini örnekle. 8192 piksellik ana atlasın ölçeğinde.
ATLAS={
    ('K30',1):(1544.00178,-2.38115,.47679,1727.46395,.47747,2.3778),
    ('K28',-1):(7776.15255,-.65843,2.1532,5544.53775,2.88382,.49162),
    ('K28',1):(7852.93779,2.57655,-.76183,3694.66363,-.95049,-2.06513)
}

def cap(kod,s,number,cut,rim,links,base_n,base_j,base_w,dense):
    from scipy.sparse.linalg import splu
    from scipy.sparse import diags
    r=len(rim)
    U,V=cut.U,cut.V
    tilt=.47 if kod=='K28' else .14
    cut.U=unit(U+tilt*V)
    cut.V=unit(V-tilt*U)
    xy,f=region(cut.xy(rim),links,.76 if dense else 2.95)
    L,mass=laplacian(xy,f)
    rhs=-L[r:,:r]
    solve=splu(L[r:,r:].tocsc()).solve
    # İşaret parmağı kökündeki hafif dışbükeyliği bileğe doğru azalt.
    curvature=.019+.009*np.clip((870.-xy[r:,1])/31.,0.,1.)
    if kod=='K30':curvature=.011+.028*np.clip((821.-xy[r:,1])/26.,0.,1.)
    h=solve(rhs@((rim-cut.C)@cut.U)+mass[r:]*curvature)
    p=cut.C+xy[r:,0,None]*cut.V+xy[r:,1,None]*cut.W+h[:,None]*cut.U
    p=np.vstack([rim,p])
    a,b,c=p[f].transpose(1,0,2)
    if np.mean(np.cross(b-a,c-a)@cut.U)<0:f=f[:,[0,2,1]]
    n=normals(p,f)
    smooth=splu((L[r:,r:]+diags(mass[r:]/36.)).tocsc()).solve
    n[r:]=unit(n[r:]+smooth(rhs@(unit(base_n)-n[:r])))
    n[:r]=unit(base_n)
    a,b,c,d,e,g=ATLAS[kod,s]
    origin=860. if kod=='K28' else 807.
    x,y=xy.T
    uv=np.column_stack((a+b*x+c*(y-origin),d+e*x+g*(y-origin)))/8192
    du=b*cut.V+c*cut.W
    dv=e*cut.V+g*cut.W
    t=unit(np.cross(dv,n))
    t*=np.where(t@du<0,-1.,1.)[:,None]
    t=tangent(n,np.column_stack([t,np.cross(n,t)@dv]))
    j=w=None
    if base_j is not None:
        data,bones=dense_weights(base_j,base_w)
        ji,wi=sparse_weights(solve(rhs@data),bones,base_j.dtype)
        j=np.vstack([base_j,ji])
        w=np.vstack([base_w,wi])
    return (p,n,t,uv,j,w),f

def skin(a):
    """Korunan başparmakta işaret ve orta parmak kemiklerinin etkisini kaldır."""
    p,n,t,u,f,j,w=a
    if j is None:return a
    def ease(x):
        x=np.clip(x,0.,1.)
        return x*x*(3.-2*x)
    r0=19.
    fade=.75
    for s,joints in [(-1,(60,67,68,69)),(1,(36,49,50,51))]:
        ids=np.flatnonzero((p[:,0]*s>.39)&(p[:,0]*s<.51)&(p[:,1]>.77)&(p[:,1]<.91)&(p[:,2]>-.025)&(p[:,2]<.106))
        x,y,z=(p[ids].astype(float)*1000).T
        x*=s
        xx=x-434.-.292*(y-798.)
        zz=z-54.+.135*(y-798.)
        rad=np.hypot(xx,zz)
        v=y+.235*xx-.11*zz
        r1=30.+14.*ease((y-827.)/27.) if s<0 else 44.
        damp=ease((r1-rad)/(r1-r0))*ease((898-y)/38.)
        ids0=damp>0
        ids=ids[ids0];v=v[ids0]
        damp=damp[ids0,None]
        t3=ease((856.-v)/44.)
        t2=ease((887.-v)/40.)
        t1=ease((917.-v)/40.)
        share=np.column_stack([1.-fade*t1,fade*(t1-t2),fade*(t2-t3),fade*t3])
        planes=np.zeros((len(ids),int(j.max())+1))
        np.add.at(planes,(np.arange(len(ids))[:,None],j[ids]),w[ids]*(1-damp))
        planes[:,joints]+=share*damp
        j[ids],w[ids]=sparse_weights(planes,np.arange(planes.shape[1]),j.dtype)
    return p,n,t,u,f,j,w

def duzelt(kod,pos,norm,tan,uv,faces,joints=None,weights=None,*,rapor=None):
    """HD ve tam yoğunluk için metre cinsinden bağ pozu. Sıra p,n,t,u,f,j,w."""
    if kod not in ('K28','K30'):raise ValueError('Bu kalıp yalnız K28 ve K30 için hazırlandı')
    if (joints is None)!=(weights is None):raise ValueError('Eksik kemik verisi')
    p,n,t,u,f,j,w=pos,norm,tan,uv,faces,joints,weights
    arrays=p,n,t,u,j,w
    masks=np.zeros(len(f),bool)
    plus=[]
    new=[]
    amount=0
    report=[]
    for s in ((-1,1) if kod=='K28' else (1,)):
        if kod=='K28':
            mask=(p[:,0]*s>.398)&(p[:,1]>.704)&(p[:,1]<.964)&(p[:,2]>-.063)&(p[:,2]<.176)
            cut=Cut(s)
            tip=np.array([s*488.,806.,122.])
        else:
            mask=(p[:,0]>.36)&(p[:,1]>.676)&(p[:,1]<.896)&(p[:,2]>-.039)&(p[:,2]<.17)
            cut=Cut30(s)
            tip=np.array([448.,731.,115.])
        local=np.flatnonzero(mask)
        ix=np.flatnonzero(mask[f].all(1))
        if not len(ix):raise ValueError(kod+' el bulunamadı')
        if np.min(np.linalg.norm(p[local].astype(float)*1000-tip,axis=1))>6:
            raise ValueError(kod+' sırt başparmağı bulunamadı')
        dense=len(ix)>44000
        data,tri,touched,stat,_=clip_surface(kod,s,0,cut,arrays,f[ix],local,dense,cap=cap,
                                             min_dist=.014 if dense else .045)
        masks[ix[touched]]=True
        tri[tri>=len(p)]+=amount
        amount+=len(data[0])
        plus.append(data)
        new.append(tri)
        report.append(stat)
    out=assemble(arrays,f,masks,plus,new,amount)
    if rapor is not None:rapor.extend(report)
    return skin(out) if kod=='K28' else out
