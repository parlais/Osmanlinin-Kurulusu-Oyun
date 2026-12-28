import bpy,numpy as np,sys,time;from mathutils.bvhtree import BVHTree;from mathutils import Vector
from ortak import *;from glb import normals;from yaka import *
def tri(F):F=np.asarray(F);T=np.r_[F[:,[0,1,2]],F[:,[0,2,3]]];return T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
def bvh(v,t):return BVHTree.FromPolygons([Vector(x) for x in v],[list(map(int,a)) for a in t])
def ray(b,o,d,far=2.):
    h=b.ray_cast(Vector(o),Vector(d).normalized(),far);return h[3] if h[0] is not None else np.nan
def far(b,o,d,mx=.6):
    # en dış kesişim
    o=np.array(o);d=np.array(d)/np.linalg.norm(d);h=b.ray_cast(Vector(o+d*mx),Vector(-d),mx);return mx-h[3] if h[0] is not None else np.nan
def grid(P,uv,kapali=False):
    m,n=P.shape[:2];F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(m-1) for i in range(n-1)];return dict(v=P.reshape(-1,3),uv=uv.reshape(-1,2),t=tri(F))
def dis(p,c):
    # normaller merkezden dışa baksın
    n=normals(p['v'],p['t']);s=((p['v']-c)*n).sum(1)
    if np.median(s)<0:p['t']=p['t'][:,::-1];n=-n
    p['n']=n;return p
def fill(r):
    r=np.array(r);i=np.arange(len(r));k=np.isnan(r)
    if k.any():r[k]=np.interp(i[k],i[~k],r[~k])
    return r
def csmooth(r,n):
    for _ in range(n):r=(np.roll(r,1)+2*r+np.roll(r,-1))/4
    return r
OFF=np.array([0,.807,-.004]);YN=150
def halka(hb,s_,dr):
    # yakanın s_ yüksekliğindeki halkası; açı 0 arka, önde V açıklık
    out=[]
    for p in np.linspace(-np.pi,np.pi,YN):
        gap=(.0035+.017*max(s_,0)**1.6)/.068;f=np.pi-gap;a=np.pi-abs(p)*f/np.pi;a=float(np.copysign(a,p)) if p!=0 else np.pi;yy=float(ytop(a)-YH+YH*s_);c=np.array([0,yy,float(merkez(yy))]);d=np.array([np.sin(a),0,np.cos(a)]);out.append((c,d,far(hb,c,d,.115)))
    r=gaussian_filter(fill([o[2] for o in out]),3,mode='wrap');return np.array([o[0]+o[1]*(x+dr) for o,x in zip(out,r)])
def hepsi():
    from giyim_ad import TW,TH
    P=[];D=np.load('durus.npz');B=D['V'];bt=bvh(B,D['T']);U=np.load('ust.npz');E=np.load('etek.npz');uv_=np.load('ustuv.npz')['v'];uf=U['f'];ut=tri(uf);et=tri(E['f'])
    # --- üst: terzi kalıbı UV
    un=normals(uv_,ut);fv_=np.load('ustuv.npz')['uv'].reshape(-1,2);key=np.c_[uf.ravel(),np.round(fv_*20000).astype('i8')];_,i,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);F=inv.reshape(-1,4)
    P.append(dict(name='kaftan_ust',v=uv_[uf.ravel()[i]],n=un[uf.ravel()[i]],uv=fv_[i],t=tri(F),mat=6))
    # --- etek: altı parça, kumaş boyunca ölçülen desen
    NU,NV=int(E['NU']),int(E['NV']);ev=E['v'].reshape(NV+1,NU,3);en=normals(E['v'],et)
    if np.median((E['v'][:,0]*en[:,0]+(E['v'][:,2]-.02)*en[:,2]))<0:en=-en;et=et[:,::-1]
    en=en.reshape(NV+1,NU,3);wr=lambda a:np.concatenate([a,a[:,:1]],1);ev2=wr(ev);en2=wr(en);ln=np.concatenate([np.zeros((NV+1,1)),np.cumsum(np.linalg.norm(np.diff(ev2,axis=1),axis=2),1)],1);dn=np.concatenate([np.zeros((1,NU+1)),np.cumsum(np.linalg.norm(np.diff(ev2,axis=0),axis=2),0)],0);dn=np.repeat(dn.mean(1)[:,None],NU+1,1)
    on=int(np.argmax(ev[NV//2,:,2]-np.abs(ev[NV//2,:,0])*3));GN=6;st=NU//GN
    for g_ in range(GN):
        lo=on-st//2+g_*st;ix=np.arange(lo,lo+st+1)%NU;Q_=ev[:,ix];n_=en[:,ix];L_=np.concatenate([np.zeros((NV+1,1)),np.cumsum(np.linalg.norm(np.diff(Q_,axis=1),axis=2),1)],1);L_=L_-L_[:,[st//2]];sg=np.sign(np.sum((Q_[NV//2,-1]-Q_[NV//2,0])*np.cross([0,1,0],n_[NV//2,st//2])));g=grid(Q_,np.stack([L_*sg/TW,(dn[:,ix]-1.06)/TH],-1));g['n']=n_.reshape(-1,3);nn=normals(g['v'],g['t'])
        if np.median((nn*g['n']).sum(1))<0:g['t']=g['t'][:,::-1]
        P.append(dict(name='kaftan_etek',mat=6,**g))
    allv=np.r_[uv_,E['v']];allt=np.r_[ut,et+len(uv_)];ab_=bvh(allv,allt);gv_=bvh(allv,np.r_[tri(uf[~np.isin(U['fs'],[11,12,20,21])]),et+len(uv_)]);ub=bvh(uv_,ut)
    # --- kemer
    n=160;ph=np.linspace(0,2*np.pi,n,endpoint=False);ks=np.linspace(1.014,1.086,9);R=np.nanmax(np.array([[far(gv_,(0,y,.034),(np.sin(p),0,np.cos(p)),.24) for p in ph] for y in ks]),0);R=csmooth(fill(R),6)+.0045
    prof=[(-.036,-.004),(-.0365,0),(-.034,.0022),(-.018,.0036),(0,.004),(.018,.0036),(.034,.0022),(.0365,0),(.036,-.004)];R2=np.r_[R,R[:1]];p2=np.r_[ph,2*np.pi]
    pts=np.array([[((r+dr)*np.sin(p),1.050+dy,.034+(r+dr)*np.cos(p)) for r,p in zip(R2,p2)] for dy,dr in prof]);arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts[4],axis=0),axis=1))];arc=arc/arc[-1]*round(arc[-1]/(.073*4))
    P.append(dict(name='kemer',mat=8,**dis(grid(pts,np.stack([np.tile(arc,(9,1)),np.tile(np.array([1,.995,.96,.75,.5,.25,.04,.005,0])[:,None],(1,len(arc)))],-1)),np.array([0,1.05,.034]))))
    # --- toka: sekiz kollu rozet
    zf=.034+R[0]+.0035;nr,na=40,128;rr=np.linspace(0,1,nr);aa=np.linspace(0,2*np.pi,na+1);RR,AA=np.meshgrid(rr,aa,indexing='ij')
    pet=np.abs(np.cos(4*AA));h=.0045*np.sqrt(np.clip(1-RR**2,0,1))+.0022*np.exp(-((RR-.86)/.055)**2)+.0012*np.exp(-((RR-.70)/.03)**2)+.0024*np.clip(pet**1.5-np.abs(RR-.42)*2.3,0,1)+.0045*np.sqrt(np.clip(1-(RR/.17)**2,0,1))+.0010*np.clip(np.cos(36*AA),0,1)*np.exp(-((RR-.78)/.03)**2)
    X=RR*np.sin(AA)*.037;Y=RR*np.cos(AA)*.043;Zc=np.interp(np.abs(X),[0,.04],[0,-.0045]);tk=np.stack([X,1.050+Y,zf+Zc+h-.001],-1);P.append(dict(name='toka',mat=9,**dis(grid(tk,np.stack([RR,AA],-1)),np.array([0,1.05,0.]))))
    k=np.stack([np.sin(aa)*.037,1.05+np.cos(aa)*.043,np.full(na+1,zf-.001)+np.interp(np.abs(np.sin(aa)*.037),[0,.04],[0,-.0045])],-1);k2=k-[0,0,.006];P.append(dict(name='toka_kenar',mat=9,**dis(grid(np.stack([k,k2]),np.zeros((2,na+1,2))),np.array([0,1.05,.0]))))
    # --- ön sırma şeritler
    yb=ytop(0.)-YH+.002;Y=np.r_[np.linspace(yb,1.086,72),np.linspace(1.084,1.016,6),np.linspace(1.014,E['v'][:,1].min()+.004,150)]
    for s in(1,-1):
        cols=np.array([.0030,.0036,.0125,.0214,.0220])*s;Z=np.array([[ (lambda t:1-t)(ray(ab_,(x,y,1.),(0,0,-1))) for x in cols] for y in Y]);Z=np.stack([fill(Z[:,i]) for i in range(5)],1);Z=gaussian_filter(Z,(1.2,0),mode='nearest');Z=np.maximum(Z,gaussian_filter(Z,(0,1.),mode='nearest'))
        L=np.r_[0,np.cumsum(np.hypot(np.diff(Y),np.diff(Z[:,2])))];pts=np.stack([np.tile(cols,(len(Y),1)),np.tile(Y[:,None],(1,5)),Z+np.array([-.001,.0024,.0030,.0024,-.001])],-1)
        P.append(dict(name='sirma',mat=7,**dis(grid(pts,np.stack([np.tile(L[:,None]/(.0184*4),(1,5)),np.tile(np.array([0,.01,.5,.99,1]),(len(Y),1))],-1)),np.array([0,1.,-1.]))))
    # --- baş ve boyun
    hd=np.load('yuz1.npz');HV=hd['V']+OFF;hb=bvh(HV,hd['T'])
    # --- yaka
    n=YN
    yk=lambda s_,dr:halka(hb,s_,dr)
    prof=[(-.03,.0115),(.02,.0150),(.22,.0116),(.5,.0098),(.75,.0092),(.97,.0090),(1.0,.0078),(.97,.0060),(.3,.0055)];pts=np.array([yk(a,b) for a,b in prof]);arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts[3],axis=0),axis=1))];vv=np.array([1,.985,.75,.5,.25,.02,0,.01,.03])
    P.append(dict(name='yaka',mat=7,**dis(grid(pts,np.stack([np.tile(arc/(YH*4),(9,1)),np.tile(vv[:,None],(1,n))],-1)),np.array([0,1.43,.018]))))
    zc=1-ray(ab_,(0,yb-.008,1.),(0,0,-1));a=np.linspace(0,np.pi,13);b=np.linspace(0,2*np.pi,21);Aa,Bb=np.meshgrid(a,b,indexing='ij');dm=np.stack([np.sin(Aa)*np.cos(Bb),np.cos(Aa),np.sin(Aa)*np.sin(Bb)],-1)*.0062+[0,yb-.008,zc+.006];P.append(dict(name='dugme',mat=9,**dis(grid(dm,np.zeros(dm.shape[:2]+(2,))),dm.mean((0,1)))))
    # --- manşet
    for s in(1,-1):
        k=(uv_[:,0]*s>.2);lo=uv_[k&(uv_[:,1]<.885)].mean(0);hi=uv_[k&(uv_[:,1]>.95)&(uv_[:,1]<1.0)].mean(0);ax=lo-hi;ax/=np.linalg.norm(ax);w=uv_[k];tmax=np.percentile((w-hi)@ax,99);e1=np.array([s,0,0.]);e1-=ax*(e1@ax);e1/=np.linalg.norm(e1);e2=np.cross(ax,e1);n=72;ph=np.linspace(0,2*np.pi,n,endpoint=False);ts=np.linspace(tmax-.046,tmax-.004,6)
        R=np.array([fill([far(ub,hi+ax*t,e1*np.cos(p)+e2*np.sin(p),.075) for p in ph]) for t in ts]);R=csmooth(np.nanmax(R,0),3);prof=[(-.001,-.003),(0,.002),(.1,.0034),(.9,.0034),(1,.002),(1.0,-.004),(.7,-.0055)];pp=np.r_[ph,2*np.pi];R2=np.r_[R,R[:1]]
        pts=np.array([[hi+ax*(ts[0]+(ts[-1]+.004-ts[0])*a)+(e1*np.cos(p)+e2*np.sin(p))*(r+d) for p,r in zip(pp,R2)] for a,d in prof]);arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts[2],axis=0),axis=1))];arc=arc/arc[-1]*max(1,round(arc[-1]/(.046*4)))
        P.append(dict(name='manset',mat=7,**dis(grid(pts,np.stack([np.tile(arc,(7,1)),np.tile(np.array([0,.01,.1,.9,.99,1,1])[:,None],(1,n+1))],-1)),pts.mean((0,1)))))
    # --- eller
    fs=D['fs'];ls,lt,lv=D['ls'],D['lt'],D['lv'];ef=[]
    for i in np.nonzero(np.isin(fs,[9,10,11,12])|(fs>=64))[0]:
        p=lv[ls[i]:ls[i]+lt[i]]
        if fs[i] in(11,12) and B[p][:,1].mean()>.905:continue
        ef.append(p if len(p)==4 else np.r_[p,p[-1]])
    ef=np.array(ef);u,inv=np.unique(ef,return_inverse=True);ev_=B[u];t=tri(inv.reshape(-1,4));nn=normals(ev_,t);skin=np.load('skin.npy');from scipy.spatial import cKDTree;kd=cKDTree(ev_);_,ix=kd.query(ev_,24);cv=((ev_[ix].mean(1)-ev_)*nn).sum(1);cv=np.clip(cv/.0009,-1.5,1.5)
    tip=sm(.80,.72,ev_[:,1]);c=skin*np.array([.80,.74,.70])*np.exp(-.30*np.clip(cv,0,2)+.05*np.clip(-cv,0,2))[:,None];c=c*(1-tip[:,None]*.35)+c*np.array([1.12,.86,.82])*tip[:,None]*.35;P.append(dict(name='eller',mat=12,v=ev_,n=nn,c=np.clip(c,0,1),t=t))
    # --- şalvar ve çizme
    rng=np.random.default_rng(9)
    for s in(1,-1):
        def bacak(y,n=64):
            k=(np.abs(B[:,1]-y)<.008)&(B[:,0]*s>0)&(np.abs(B[:,0])<.26)&(y<.7);q=B[k];c=(q.max(0)+q.min(0))/2;c[1]=y;return c,(q.max(0)-q.min(0))[[0,2]]/2
        ys=np.r_[np.linspace(.40,.352,4),np.linspace(.345,.236,16)];pp=np.linspace(0,2*np.pi,97);f1=rng.uniform(0,6.28,4);pts=[]
        for y in ys:
            c,r=bacak(y);bul=np.interp(y,[.236,.243,.262,.30,.36,.52],[.006,.013,.031,.034,.022,.012]);pl=1+(.035*np.sin(11*pp+f1[0]+y*9)+.022*np.sin(19*pp+f1[1]-y*14)+.02*np.sin(5*pp+f1[2]))*np.interp(y,[.236,.27,.36],[1.3,1.,.6]);pts.append(np.c_[c[0]+(r[0]*.92+bul)*np.sin(pp)*pl,np.full(97,y)-.004*np.sin(7*pp+f1[3])*np.interp(y,[.236,.30],[0,1]),c[2]+(r[1]*.92+bul)*np.cos(pp)*pl])
        pts=np.array(pts);P.append(dict(name='salvar',mat=10,**dis(grid(pts,np.stack([np.tile(pp/6.283*6,(len(ys),1)),np.tile(-ys[:,None]/.07,(1,97))],-1)),pts.mean((0,1)))))
        ob=onbellek(B,D,s);P.append(ob);sole=taban(ob['v'],s);P.append(sole)
    return P,OFF
def onbellek(B,D,s):
    import os
    f=f'cizme{s}.npz'
    if not os.path.exists(f) or os.path.getmtime(f)<os.path.getmtime('durus.npz'):o=cizme(B,D,s);np.savez(f,**{k:o[k] for k in('v','n','t','c','uv')})
    z=np.load(f);return dict(name='cizme',mat=11,**{k:z[k] for k in z.files})
def cizme(B,D,s):
    fs=D['fs'];f=[]
    for i in range(len(fs)):
        p=D['lv'][D['ls'][i]:D['ls'][i]+D['lt'][i]]
        if B[p][:,0].mean()*s>0 and B[p][:,1].max()<.30 :f.append([int(a) for a in p])
    u,inv=np.unique(np.concatenate(f),return_inverse=True);o=0;nf=[]
    for p in f:nf.append(inv[o:o+len(p)].tolist());o+=len(p)
    bpy.ops.wm.read_factory_settings(use_empty=True);v=B[u];me=bpy.data.meshes.new('c')
    # üst açıklığı kapat
    from collections import Counter
    e=Counter(tuple(sorted((p[i],p[(i+1)%len(p)]))) for p in nf for i in range(len(p)));bd=[k for k,c in e.items() if c==1];c=len(v);vv=np.r_[v,[v[np.unique(bd)].mean(0)]];me.from_pydata(vv.tolist(),[],nf+[[a,b,c] for a,b in bd]);ob=bpy.data.objects.new('c',me);bpy.context.scene.collection.objects.link(ob)
    import bmesh
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me)
    def add(t,**k):
        m=ob.modifiers.new(t,t)
        for a,b in k.items():setattr(m,a,b)
    add('REMESH',mode='VOXEL',voxel_size=.0062);add('DISPLACE',strength=.013,mid_level=0);add('REMESH',mode='VOXEL',voxel_size=.0062);add('SMOOTH',factor=.5,iterations=16);add('REMESH',mode='VOXEL',voxel_size=.0056);add('SMOOTH',factor=.5,iterations=4)
    dg=bpy.context.evaluated_depsgraph_get();m=ob.evaluated_get(dg).to_mesh();m.calc_loop_triangles();q=np.array([a.co[:] for a in m.vertices]);t=np.array([a.vertices[:] for a in m.loop_triangles]);q[:,1]=np.where(q[:,1]<.002,.002+(q[:,1]-.002)*.05,q[:,1])
    k=q[t].mean(1)[:,1]<.252;t=t[k];u,inv=np.unique(t,return_inverse=True);q=q[u];t=inv.reshape(-1,3);n=normals(q,t)
    cz=np.interp(q[:,1],[0,.08,.25],[-.01,-.055,-.05]);cx=q[(q[:,1]>.15)][:,0].mean();ph=np.arctan2(q[:,0]-cx,q[:,2]-cz);w=np.exp(-((q[:,1]-.115)/.045)**2);wr=np.sin(q[:,1]*2*np.pi/.027+1.3*np.sin(ph*2+s)+.8*np.sin(ph*3+1))+.5*np.sin(q[:,1]*2*np.pi/.041+2*np.sin(ph+2));up=sm(.15,.24,q[:,1]);h=.0030*w*wr+.0012*up*np.sin(ph*4+q[:,1]*40)
    q=q+n*h[:,None];n=normals(q,t);q[:,1]=np.maximum(q[:,1],.0015);col=lin(np.array([.265,.175,.135]))*np.exp(.18*np.clip(wr*w,-1.5,1.5)-.35*sm(.03,.0,q[:,1])-.10*np.random.default_rng(1).normal(size=len(q))*.3)[:,None];uv=np.c_[ph/6.283*4,-q[:,1]/.08];return dict(name='cizme',mat=11,v=q,n=n,t=t,c=np.clip(col,0,1),uv=uv)
def taban(q,s):
    k=q[q[:,1]<.02];from scipy.spatial import ConvexHull;h=k[ConvexHull(k[:,[0,2]]).vertices];c=h.mean(0);o=[]
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[h,h[:1]],axis=0)[:,[0,2]],axis=1))];tt=np.linspace(0,d[-1],81);x=np.interp(tt,d,np.r_[h[:,0],h[0,0]]);z=np.interp(tt,d,np.r_[h[:,2],h[0,2]])
    # hafif bel girintisi
    e=(z-z.min())/(z.max()-z.min());x=c[0]+(x-c[0])*(1-.12*np.exp(-((e-.42)/.13)**2));rows=[]
    for y,g in((.006,.96),(.005,1.03),(-.010,1.03),(-.012,1.0),(-.012,.0)):rows.append(np.c_[c[0]+(x-c[0])*g,np.full(81,y),c[2]+(z-c[2])*(1+(g-1)*.5 if g>0 else 0)])
    P=np.array(rows);return dict(name='taban',mat=13,**dis(grid(P,np.zeros((5,81,2))),np.array([c[0],-.002,c[2]])))

if __name__=='__main__':
    # python parca.py yaka  |  python parca.py 1  |  python parca.py -1
    if sys.argv[1]=='yaka':
        hd=np.load('yuz1.npz');np.save('yaka_alt.npy',halka(bvh(hd['V']+OFF,hd['T']),.10,.0085))
    else:D=np.load('durus.npz');onbellek(D['V'],D,int(sys.argv[1]))
