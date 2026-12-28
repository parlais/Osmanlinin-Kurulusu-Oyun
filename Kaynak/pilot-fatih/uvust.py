# kaftan üstü: yaka dibine oturt + terzi kalıbı gibi parçalı UV (ön sol, ön sağ, arka, kollar)
import bpy,numpy as np
from yaka import *
def otur(v,f):
    from collections import Counter
    f=np.asarray(f);e=np.sort(np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,3]],f[:,[3,0]]],1);u,c=np.unique(e,axis=0,return_counts=True);b=np.unique(u[c==1]);b=b[v[b,1]>1.33]
    h=np.load('yaka_alt.npy');ha=aci(h);hr=np.hypot(h[:,0],h[:,2]-merkez(h[:,1]));p=aci(v[b]);y=ytop(p)-YH*.99;r=np.interp(p,ha,hr,period=2*np.pi)+.0050
    d=np.zeros_like(v);d[b]=np.c_[np.sin(p)*r,y,np.cos(p)*r+merkez(y)]-v[b]
    q=v[b];dist=np.min(np.linalg.norm(v[:,None]-q[None],axis=2),1);ser=(dist<.07);ser[b]=False;n=len(v);deg=np.bincount(u.ravel(),minlength=n)
    for _ in range(160):
        a=np.zeros_like(d);np.add.at(a,u[:,0],d[u[:,1]]);np.add.at(a,u[:,1],d[u[:,0]]);a/=np.maximum(deg,1)[:,None];d[ser]=a[ser]
    v=v+d
    # göğüs altı kırığını gevşet: kumaş göğüsten kemere düz insin
    g=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
    from glb import normals
    F=np.asarray(f);nz=normals(v,np.r_[F[:,[0,1,2]],F[:,[0,2,3]]])[:,2]
    w=g(1.05,1.10,v[:,1])*g(1.35,1.28,v[:,1])*g(.175,.12,np.abs(v[:,0]))*(v[:,2]>.03);z0=v[:,2].copy();z=z0.copy()
    for _ in range(200):
        a=np.zeros(n);np.add.at(a,u[:,0],z[u[:,1]]);np.add.at(a,u[:,1],z[u[:,0]]);a/=np.maximum(deg,1);z=np.maximum(z+(a-z)*w*.7,z0-.0015*w)
    v=v.copy();v[:,2]=z
    return v
def ac(v,f,arm,TW,TH):
    f=np.asarray(f);cen=v[f].mean(1);lab=np.where(arm,np.where(cen[:,0]>0,3,4),np.where(cen[:,2]>np.interp(cen[:,1],[1.0,1.30,1.45],[.034,.012,-.012]),np.where(cen[:,0]>0,0,1),2))
    ang=np.zeros(len(f))
    for s,l in((1,3),(-1,4)):
        k=lab==l;w=cen[k&(cen[:,1]<.90)].mean(0);c=np.array([s*.185,1.36,-.012]);ax=w-c;ax/=np.linalg.norm(ax);e1=np.array([s,0,0.])-ax*ax[0]*s;e1/=np.linalg.norm(e1);e2=np.cross(ax,e1)*s;r=cen[k]-c;ang[k]=np.arctan2(r@e2,r@e1)
    bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('u');me.from_pydata(v.tolist(),[],[[int(a) for a in q] for q in f]);me.uv_layers.new(name='a');ob=bpy.data.objects.new('u',me);bpy.context.scene.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
    ef={}
    for i,q in enumerate(f):
        for a in range(4):ef.setdefault(tuple(sorted((int(q[a]),int(q[(a+1)%4])))),[]).append(i)
    for e in me.edges:
        g=ef.get(tuple(sorted(e.vertices)),[])
        if len(g)==2:
            a,b=g;e.use_seam=bool(lab[a]!=lab[b] or (lab[a]>=3 and abs(ang[a]-ang[b])>np.pi))
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.unwrap(method='MINIMUM_STRETCH',iterations=40,margin=.01);bpy.ops.object.mode_set(mode='OBJECT')
    q=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',q);q=q.reshape(-1,4,2);out=np.zeros_like(q)
    # adalar
    par=np.arange(len(f))
    def bul(a):
        while par[a]!=a:par[a]=par[par[a]];a=par[a]
        return a
    sm_={tuple(sorted(e.vertices)):e.use_seam for e in me.edges}
    for k,g in ef.items():
        if len(g)==2 and not sm_[k]:par[bul(g[0])]=bul(g[1])
    isl=np.array([bul(i) for i in range(len(f))]);bilgi=[]
    for l in np.unique(isl):
        k=np.nonzero(isl==l)[0];P=v[f[k]];Q=q[k];T=np.r_[P[:,[0,1,2]],P[:,[0,2,3]]];U=np.r_[Q[:,[0,1,2]],Q[:,[0,2,3]]];a=T[:,1]-T[:,0];b=T[:,2]-T[:,0];c=U[:,1]-U[:,0];d=U[:,2]-U[:,0];A3=np.linalg.norm(np.cross(a,b),axis=1)/2;det=c[:,0]*d[:,1]-c[:,1]*d[:,0];s=np.sqrt(A3.sum()/max(np.abs(det).sum()/2,1e-12))
        det=np.where(np.abs(det)<1e-14,1e-14,det);Pu=(a*d[:,1:]-b*c[:,1:])/det[:,None];Pv=(b*c[:,:1]-a*d[:,:1])/det[:,None]
        # yukarı yönün uv'deki karşılığı
        gy=np.c_[(Pu[:,1]),(Pv[:,1])];g_=(gy*A3[:,None]).sum(0);g_/=np.linalg.norm(g_);flip=np.sign(det.sum())
        R=np.array([[g_[1],-g_[0]],[-g_[0],-g_[1]]]) # u: yukarıya dik, v: aşağı
        W=Q@R.T*s
        # dışarıdan bakınca u sağa artsın
        n=np.cross(a,b);ln=lab[k[0]]
        yon=np.array([1,0,0.]) if ln in(0,1) else np.array([-1,0,0.]) if ln==2 else np.array([0,0,-1.]) if ln==3 else np.array([0,0,1.])
        X=P.reshape(-1,3)@yon;w=W.reshape(-1,2)
        if np.cov(X,w[:,0])[0,1]<0:w[:,0]*=-1
        x=P.reshape(-1,3)
        if ln in(0,1):m=np.abs(x[:,0])<.012;u0=np.median(w[m,0]) if m.sum()>3 else w[:,0].mean()
        elif ln==2:m=np.abs(x[:,0])<.02;u0=np.median(w[m,0]) if m.sum()>3 else w[:,0].mean()
        else:m=np.abs(np.repeat(ang[k],4))<.25;u0=np.median(w[m,0]) if m.sum()>3 else w[:,0].mean()
        v0=np.mean(w[:,1]+x[:,1]);out[k]=((w-[u0,v0])/[TW,TH]).reshape(-1,4,2);bilgi.append((int(ln),len(k),round(float(s),3)))
    print('adalar',sorted(bilgi,key=lambda a:-a[1])[:8]);return out
if __name__=='__main__':
    from giyim_ad import TW,TH
    U=np.load('ust.npz');v=otur(U['v'],U['f']);np.savez('ustuv.npz',v=v,uv=ac(v,U['f'],np.isin(U['fs'],[11,12,20,21]),TW,TH))
