import numpy as np;from beden import V,T,ls,lt,lv,d,K;from ortak import sm;from glb import write
def rotz(P,c,a):ca,sa=np.cos(a),np.sin(a);q=P-c;return np.c_[q[:,0]*ca-q[:,1]*sa,q[:,0]*sa+q[:,1]*ca,q[:,2]]+c
fs=d[K+'fs'];W=np.zeros(len(V))
P=V.copy()
for s in(1,-1):
    c=np.array([s*.172,1.372,-.012]);ax=np.array([s*.23,-.57,.0]);ax/=np.linalg.norm(ax)
    q=V-c;t=q@ax;side=V[:,0]*s;w=sm(-.045,.075,t+ (side-.17)*.9)*sm(.135,.165,side)*(V[:,1]>.7)
    # kolun gövdeden ayrıldığı yerin altında ağırlık tam
    low=(V[:,1]<1.23)&(side>np.interp(V[:,1],[.75,.95,1.1,1.23],[.30,.24,.20,.183]))&(V[:,1]>.7);w=np.where(low,1,w);w=np.where((V[:,1]<1.23)&~low,0,w)
    R=rotz(P,c,-s*np.radians(12.5));P=P*(1-w[:,None])+R*w[:,None];W=np.maximum(W,w*(side>0))
    h=np.array([s*.09,.90,0]);wl=sm(.88,.70,V[:,1])*(side>0)*(1-w);R=rotz(P,h,-s*np.radians(3.4));P=P*(1-wl[:,None])+R*wl[:,None]
# ince beden: çizimdeki omuz ve kol eni
ls_,lt_,lv_=ls,lt,lv
for s in(1,-1):
    a0=np.array([s*.185,1.36,-.012]);k=(W>0)*(V[:,0]*s>0) if 0 else (np.isin(np.arange(len(V)),np.unique(np.concatenate([lv[ls[i]:ls[i]+lt[i]] for i in np.nonzero(np.isin(fs,[11,12,20,21]))[0]])))&(V[:,0]*s>0))
    w0=P[k&(P[:,1]<.92)].mean(0);ax=w0-a0;L=np.linalg.norm(ax);ax/=L;q=P-a0;t=q@ax;r=q-t[:,None]*ax;g=.14*sm(.02,.12,t)*sm(L+.06,L-.04,t)*k;P=P-r*g[:,None]
# parmaklar: yan yana ve hafif kıvrık
def don(p,c,ax,a):ax=ax/np.linalg.norm(ax);q=p-c;return c+q*np.cos(a)[:,None]+np.cross(ax,q)*np.sin(a)[:,None]+ax*(q@ax)[:,None]*(1-np.cos(a))[:,None]
vs=lambda f:np.unique(np.concatenate([lv[ls[i]:ls[i]+lt[i]] for i in np.nonzero(np.isin(fs,f))[0]]))
for s,F_,Th,pal in((1,[(64,65,66,67),(68,69,70,71),(72,73,74,75),(76,77,78,79)],(80,81,82,83),10 if (V[vs([10])][:,0].mean()>0) else 9),(-1,[(100,101,102,103),(96,97,98,99),(92,93,94,95),(88,89,90,91)],(84,85,86,87),9 if (V[vs([9])][:,0].mean()<0) else 10)):
    ps=P[vs([pal])];bas=[];uc=[]
    for f in F_:g=vs(f[:1]);t_=P[vs(f[3:])].mean(0);g_=P[g];d_=np.linalg.norm(g_-t_,axis=1);bas.append(g_[d_>np.percentile(d_,75)].mean(0));uc.append(t_)
    bas=np.array(bas);uc=np.array(uc);dr=uc-bas;dr/=np.linalg.norm(dr,axis=1,keepdims=True);m=dr.mean(0);m/=np.linalg.norm(m);yan=bas[-1]-bas[0];yan-=m*(yan@m);yan/=np.linalg.norm(yan);n_=np.cross(m,yan) # avuç normali
    if n_[0]*s>0:n_=-n_   # avuç içi gövdeye bakar
    for i,f in enumerate(F_):
        g=vs(f);c=bas[i];q=P[g]-c;t=q@dr[i];w=sm(-.004,.014,t);tgt=m+yan*(i-1.5)*.012;tgt/=np.linalg.norm(tgt);ax=np.cross(dr[i],tgt);a=np.arcsin(np.clip(np.linalg.norm(ax),0,1));P[g]=don(P[g],c,ax,w*a) if a>1e-4 else P[g]
        kax=np.cross(tgt,n_);L=np.linalg.norm(uc[i]-c)
        for fr,an in((0.02,.13+.05*(3-i)),(.42,.24+.05*(3-i)),(.72,.15)):
            q=P[g]-c;t=q@tgt;cc=c+tgt*L*fr if fr<.1 else P[g][np.argsort(np.abs(np.linalg.norm(P[g]-c,axis=1)-L*fr))[:24]].mean(0);d_=np.linalg.norm(P[g]-c,axis=1);w=sm(L*fr-.010,L*fr+.012,d_);P[g]=don(P[g],cc,kax,w*an)
    g=vs(Th);t_=P[vs(Th[3:])].mean(0);d_=np.linalg.norm(P[g]-t_,axis=1);c=P[g][d_>np.percentile(d_,80)].mean(0);dt=t_-c;L=np.linalg.norm(dt);dt/=L;tg=dt*.62+m*.62;tg/=np.linalg.norm(tg);ax=np.cross(dt,tg);a=np.arcsin(np.linalg.norm(ax));w=sm(-.006,.02,(P[g]-c)@dt);P[g]=don(P[g],c,ax,w*a)
kol=np.isin(np.arange(len(V)),np.unique(np.concatenate([lv[ls[i]:ls[i]+lt[i]] for i in np.nonzero(np.isin(fs,[9,10,11,12,20,21])|(fs>=64))[0]])));P[:,0]*=1-.085*sm(.66,.90,P[:,1])*sm(1.30,1.16,P[:,1])*~kol  # çizimdeki ince bel
P[:,0]*=1-.075*sm(1.47,1.41,P[:,1])
P[:,1]-=P[:,1].min()
np.savez('durus.npz',V=P,T=T,ls=ls,lt=lt,lv=lv,fs=fs,W=W,V0=V)
if __name__=='__main__':
    for f in np.unique(fs):
        k=np.nonzero(fs==f)[0];vi=np.concatenate([lv[ls[i]:ls[i]+lt[i]] for i in k[:4000]]);print(f,len(k),V[vi].min(0).round(2),V[vi].max(0).round(2))
    write('durus.glb',[dict(name='b',v=P,t=T)])
