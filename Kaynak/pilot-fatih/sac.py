# Sakal, bıyık, kaş, kirpik ve bukleler: gerçek tel geometrisi
import numpy as np;from ortak import *;from glb import normals
def teller(seed=5):
    rng=np.random.default_rng(seed);d=np.load('yuz1.npz');V,T=d['V'],d['T'];n=normals(V,T);eyes=d['eyes'];r0=float(d['r0']);skin=np.load('skin.npy');lum=lambda c:c@[.2126,.7152,.0722]
    F=load('on.png');G=load('yan.png')
    a=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)/2;cen=V[T].mean(1);reg=(cen[:,2]>.0)&(cen[:,1]>.635)&(cen[:,1]<.80);a=a*reg
    def dagit(M):
        i=rng.choice(len(T),M,p=a/a.sum());u=np.sqrt(rng.random(M));v=rng.random(M);w=np.stack([1-u,u*(1-v),u*v],1);return np.einsum('ij,ijk->ik',w,V[T[i]]),np.einsum('ij,ijk->ik',w,n[T[i]])
    p,nn=dagit(150000);nn/=np.linalg.norm(nn,axis=1,keepdims=True);x,y,z=p.T;ax=np.abs(x);sg=np.sign(x)
    wf=np.maximum(sm(.40,.72,nn[:,2])*sm(.0705,.062,ax),sm(.052,.044,ax)*sm(-.2,.1,nn[:,2]));cf=samp(F,*fpx(p));cg=samp(G,*spx(p));c=cf*wf[:,None]+cg*(1-wf[:,None]);dk=1-np.clip(lum(c)/lum(skin),0,1)
    under=(y<.660)&(nn[:,1]<-.35)&(z>.062)&(ax<.056);dk=np.where(under,np.maximum(dk,.75*sm(.056,.044,ax)*sm(.060,.080,z)),dk)
    lips=((x/.0235)**2+((y-.6935)/.0088)**2<1)&(z>.12)
    out=[]
    def ekle(k,len_,dirn,lift,w,curl=.0,col=None,segs=3):
        i=np.nonzero(k)[0];
        if not len(i):return
        q=p[i];N=nn[i];D=np.broadcast_to(dirn[i] if len(dirn)==len(p) else dirn,q.shape).astype('f8');D=D+rng.normal(size=q.shape)*.16;D-=N*(D*N).sum(1,keepdims=True);D/=np.linalg.norm(D,axis=1,keepdims=True)+1e-9
        L=len_*rng.uniform(.65,1.25,len(i));li=(lift*rng.uniform(.6,1.4,len(i)))[:,None];cc=c[i]*.55+lin(np.array([.12,.085,.065]))*.6 if col is None else np.broadcast_to(col,q.shape)
        out.append(dict(p=q+N*-.0004,d=D*np.cos(li)+N*np.sin(li),n=N,L=L,w=np.full(len(i),w)*rng.uniform(.75,1.25,len(i)),c=np.clip(cc*rng.uniform(.7,1.35,(len(i),1)),0,1),g=np.full(len(i),curl),s=segs,droop=N))
    r=rng.random(len(p));dirb=np.stack([-.10*sg*sm(.03,.07,ax)+.05*sg,-np.ones_like(x),.30*sm(.0,.05,ax)+.12],1);dirb[under]=np.stack([.15*sg,-.25*np.ones_like(x),np.ones_like(x)],1)[under]
    bearda=(y<.752)&~((y>.701)&(ax<.046))&~lips&((ax>.027)|(y<.688))&(z>.035)&((y<.7185)|(ax>.056))&(y>.64)
    neckcut=(y>.636+.10*np.clip(.075-z,0,1)*1.6)
    k=bearda&neckcut&(r<np.clip((dk-.22)*1.5,0,1)*.26);chin=np.clip(sm(.045,.015,ax)*sm(.685,.655,y),0,1);ekle(k,(.0062+.0045*chin)[k],dirb,.32,.00026)
    must=(y>.6975)&(y<.7185)&(ax<.041)&(z>.115)&~lips;dirm=np.stack([sg*(.45+.5*sm(.0,.02,ax)),-.75+.25*sm(0,.03,ax),.1+0*x],1)
    k=must&(r<np.clip((dk-.30)*1.9,0,1)*.62);ekle(k,(.0072+0*x)[k],dirm,.30,.00026)
    brow=(y>.7745)&(y<.7985)&(ax>.006)&(ax<.062)&(z>.09);t=np.clip((ax-.009)/.045,0,1);dirw=np.stack([sg*(.45+.6*sm(0,.4,t)),.95-1.35*sm(0,.75,t),0*x],1)
    k=brow&(r<np.clip((dk-.55)*2.6,0,1)*.85);ekle(k,(.0058-.0010*t)[k],dirw,.09,.00021)
    # kirpikler: göz küresini saran kapak kenarı
    B=load('on.png')
    for ci,cc in enumerate(eyes):
        # üst kapak kenarı: küreye en yakın ve bakışa açık deri noktaları
        for ust in (True,False):
            xs=np.linspace(-.0142,.0142,150 if ust else 90)+rng.normal(size=150 if ust else 90)*.0001
            D=V-cc;r_=np.linalg.norm(D,axis=1);k=(r_<r0+.0016)&(D[:,2]>.004)&((D[:,1]>.0005) if ust else (D[:,1]<-.0005));Q=V[k]
            if len(Q)<8:continue
            ys=[]
            for q_ in xs:
                m=np.abs(Q[:,0]-cc[0]-q_)<.0013
                ys.append((Q[m][:,1].min() if ust else Q[m][:,1].max()) if m.any() else np.nan)
            ys=np.array(ys);g=~np.isnan(ys)
            if g.sum()<8:continue
            pf=np.polyfit(xs[g],ys[g],4);yy=np.polyval(pf,xs);zz=cc[2]+np.sqrt(np.clip((r0+.0006)**2-xs**2-(yy-cc[1])**2,1e-8,None));g=g&(np.abs(xs)<.0134)
            q=np.c_[cc[0]+xs,yy,zz][g];dd=np.c_[xs[g]*38,np.full(g.sum(),.55 if ust else -.55),np.full(g.sum(),1.)];dd/=np.linalg.norm(dd,axis=1,keepdims=True);m=len(q)
            out.append(dict(p=q,d=dd,n=np.tile([0,.3,1.],(m,1)),L=(.0062 if ust else .0034)*rng.uniform(.7,1.2,m),w=np.full(m,.00022 if ust else .00014),c=np.tile(lin(np.array([.05,.035,.03])),(m,1)),g=np.zeros(m),s=3,droop=np.tile([0,-.9 if ust else .7,0],(m,1))))
    return out,rng,V,T,n
def serit(gr,rng):
    """tel demetlerini tek üçgen ağına çevirir"""
    P=[];N=[];C=[];I=[];o=0
    for g in gr:
        s=g['s'];m=len(g['p']);side=np.cross(g['d'],g['n']+rng.normal(size=g['n'].shape)*.7);side/=np.linalg.norm(side,axis=1,keepdims=True)+1e-9
        pts=[g['p']+g['d']*(g['L']*t)[:,None]-g['droop']*(g['L']*.28*t*t)[:,None] for t in np.linspace(0,1,s+1)]
        vs=[]
        for j,q in enumerate(pts):
            w=(g['w']*(1-(j/s)**2*.85)/2)[:,None]
            if j==s:vs+=[q]
            else:vs+=[q-side*w,q+side*w]
        k=len(vs);P.append(np.stack(vs,1).reshape(-1,3));N.append(np.repeat(g['n'],k,0));C.append(np.repeat(g['c'],k,0))
        t=[]
        for j in range(s-1):a=2*j;t+=[(a,a+1,a+2),(a+2,a+1,a+3)]
        a=2*(s-1);t+=[(a,a+1,a+2)];I.append((np.arange(m)[:,None,None]*k+np.array(t)[None]).reshape(-1,3)+o);o+=m*k
    N=np.concatenate(N);return dict(v=np.concatenate(P),n=N/np.linalg.norm(N,axis=1,keepdims=True),c=np.concatenate(C),t=np.concatenate(I))
def bukleler(rng,V):
    """sarığın altından çıkan kıvırcık tutamlar: şakak, kulak önü ve ense"""
    P=[];N=[];C=[];I=[];o=0;M=0
    def tutam(kok,yon,dis,boy,r,tur,kal,tel):
        nonlocal o,M
        yon=yon/np.linalg.norm(yon);a=np.cross(yon,dis);a/=np.linalg.norm(a);b=np.cross(yon,a);S_=11;ph0=rng.random()*6.28;sg=rng.choice([-1,1])
        for _ in range(tel):
            off=(a*rng.normal()+b*rng.normal())*kal;ph=ph0+rng.normal()*.22;t=np.linspace(0,1,S_);rr=r*(.35+.9*t)*rng.uniform(.75,1.2);L=boy*rng.uniform(.75,1.1)
            q=kok+off*(1-.4*t[:,None])+yon*(L*t)[:,None]+(a*np.cos(ph+sg*tur*6.28*t)[:,None]+b*np.sin(ph+sg*tur*6.28*t)[:,None])*rr[:,None]+dis*(.004*np.sin(t*3.0))[:,None]
            tn=np.gradient(q,axis=0);tn/=np.linalg.norm(tn,axis=1,keepdims=True);s=np.cross(tn,dis+rng.normal(size=3)*.5);s/=np.linalg.norm(s,axis=1,keepdims=True)+1e-9;w=.00030*(1-.75*t**3)[:,None]
            v=np.stack([q-s*w,q+s*w],1).reshape(-1,3);nr=np.cross(s,tn);nr*=np.sign((nr@dis))[:,None]+1e-6;nr=nr*.6+dis;nr/=np.linalg.norm(nr,axis=1,keepdims=True)
            P.append(v);N.append(np.repeat(nr,2,0));C.append(np.tile(lin(np.array([.15,.10,.075]))*rng.uniform(.55,1.7),(len(v),1)));j=np.arange(S_-1)*2;I.append(np.r_[np.c_[j,j+1,j+2],np.c_[j+2,j+1,j+3]]+o);o+=len(v);M+=1
    from scipy.spatial import cKDTree
    kd=cKDTree(V)
    def yuzey(y,z,s):
        k=(np.abs(V[:,1]-y)<.004)&(np.abs(V[:,2]-z)<.005)&(V[:,0]*s>.03);return V[k][np.argmax(V[k][:,0]*s)] if k.any() else np.array([s*.07,y,z])
    for s in (-1,1):
        # şakak ve kulak önü
        for i in range(34):
            z=rng.uniform(.040,.064);y=np.interp(z,[.0,.03,.065],[.752,.764,.780])-rng.uniform(0,.030)*sm(.066,.045,z);k=yuzey(y,z,s);k[0]=s*min(abs(k[0]),.0735);dis=np.array([s,.05,.25]);dis/=np.linalg.norm(dis);tutam(k+dis*.001,np.array([s*.10,-1,rng.normal()*.35-.05]),dis,rng.uniform(.016,.027),.0022,rng.uniform(.8,1.3),.0014,18)
        # sarığın kenarından taşan yan bukleler (çizimdeki gibi kulağın önünü örter)
        for i in range(64):
            z=rng.uniform(.012,.050);y=np.interp(z,[.0,.03,.065],[.752,.764,.780])-rng.uniform(-.006,.026);k=yuzey(y,z,s);k[0]=s*np.clip(abs(k[0]),.066,.0745);dis=np.array([s,.05,.12]);dis/=np.linalg.norm(dis);tutam(k+dis*rng.uniform(.001,.0075),np.array([s*.02,-1,rng.normal()*.30-.10]),dis,rng.uniform(.018,.030),.0036,rng.uniform(.8,1.4),.0017,18)
        # kulak arkası: boyna yaslanan kısa bukleler
        for i in range(60):
            z=rng.uniform(-.052,-.012);y=rng.uniform(.700,.752);kk=(np.abs(V[:,1]-y)<.004)&(np.abs(V[:,2]-z)<.005)&(V[:,0]*s>.03)&(np.abs(V[:,0])<.0705)
            if not kk.any():continue
            k=V[kk][np.argmax(V[kk][:,0]*s)];dis=np.array([s,.0,-.45]);dis/=np.linalg.norm(dis);tutam(k+dis*rng.uniform(.001,.006),np.array([-s*.22,-1,rng.normal()*.25]),dis,rng.uniform(.014,.024),.0030,rng.uniform(.8,1.4),.0015,20)
    for i in range(150):
        th=rng.uniform(-1.25,1.25);y=rng.uniform(.690,.748);cx=.075*np.sin(th);k_=(np.abs(V[:,1]-y)<.005)&(np.abs(V[:,0]-cx)<.006)&(V[:,2]<.02);
        if not k_.any():continue
        k=V[k_][np.argmin(V[k_][:,2])];dis=np.array([np.sin(th),0,-np.cos(th)]);tutam(k+dis*rng.uniform(.001,.009),np.array([rng.normal()*.3,-1,.10]),dis,rng.uniform(.016,.028),.0034,rng.uniform(.8,1.5),.0016,18)
    N_=np.concatenate(N);return dict(v=np.concatenate(P),n=N_,c=np.concatenate(C),t=np.concatenate(I)),M
if __name__=='__main__':
    g,rng,V,T,n=teller();a=serit(g,rng);b,M=bukleler(rng,V);np.savez('sac.npz',**{'a_'+k:v for k,v in a.items()},**{'b_'+k:v for k,v in b.items()});print('tel',[len(x['p']) for x in g],'üçgen',len(a['t']),'bukle',M,'üçgen',len(b['t']))
