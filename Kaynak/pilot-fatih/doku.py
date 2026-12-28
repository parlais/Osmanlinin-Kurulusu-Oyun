import numpy as np;from ortak import *;from glb import normals
import time;t0=time.time()
d=np.load('yuz1.npz');V,T,uv,tl=d['V'],d['T'],d['uv'].astype('f8'),d['tl'];n=normals(V,T);N=2048
A,mk=raster(uv[tl],N,np.concatenate([V[T],n[T]],2));P=A[...,:3].astype('f8');Nn=A[...,3:].astype('f8');Nn/=np.linalg.norm(Nn,axis=2,keepdims=True)+1e-9;print('raster',time.time()-t0,mk.mean())
F=load('on.png');G=load('yan.png');q=P[mk];nn=Nn[mk]
fx,fy=fpx(q);gx,gy=spx(q);cf=samp(F,fx,fy);cg=samp(G,gx,gy)
lum=lambda c:c@[.2126,.7152,.0722]
# ışığı ayıkla: deri piksellerinde normalin ikinci derece işlevi
def fit(c,k,ax):
    B=np.c_[np.ones(len(nn)),nn[:,0],nn[:,1],nn[:,2],nn[:,1]**2,nn[:,0]**2,nn[:,1]*nn[:,2]];y=np.log(np.clip(c,1e-4,None));out=np.zeros_like(c)
    for _ in range(4):
        co=np.linalg.lstsq(B[k],lum(np.exp(y))[k] if 0 else y[k],rcond=None)[0];r=y[k]-B[k]@co;kk=(np.abs(r[:,0])<2*np.std(r[:,0]));i=np.nonzero(k)[0][~kk];k=k.copy();k[i]=False
    return B@co,co
skf=(q[:,1]>.69)&(q[:,1]<.80)&(np.abs(q[:,0])<.058)&(nn[:,2]>.35)&(lum(cf)>.12)
skg=(q[:,1]>.70)&(q[:,1]<.79)&(q[:,2]>.045)&(np.abs(nn[:,0])>.45)&(lum(cg)>.12)
Lf,cof=fit(cf,skf,2);Lg,cog=fit(cg,skg,0)
ref=np.median(Lf[skf],0);refg=np.median(Lg[skg],0);print('deri',srgb(np.exp(ref)),srgb(np.exp(refg)))
g=.72;clampL=lambda x:np.clip(x,-.55,.35)
af=cf*np.exp(-g*clampL(Lf-ref));ag=cg*np.exp(-g*clampL(Lg-refg))*np.exp((ref-refg))
wf=sm(.40,.72,nn[:,2])*sm(.0705,.062,np.abs(q[:,0]));wf=np.maximum(wf,sm(.052,.044,np.abs(q[:,0]))*sm(-.2,.1,nn[:,2]))
# profilde sarık/gri zemin/yaka olan yerler
rimz=np.array([-.10,-.0060,.0125,.0467,.0782,.1310,.160]);rimy=np.array([.735,.7508,.7588,.7709,.7840,.8092,.8175]);rim=np.interp(q[:,2],rimz,rimy)
sat=cg.max(1)/(cg.min(1)+1e-4);L_=lum(cg)
okg=(q[:,1]<rim-.004)&(q[:,1]>.668-.45*np.clip(q[:,2]+.02,0,.075))
okf=(q[:,1]<np.interp(np.abs(q[:,0]),[0,.03,.05,.062,.075],[.812,.810,.800,.788,.768]))&(q[:,1]>.633+np.clip(np.abs(q[:,0])-.02,0,1)*.35)
skin=np.exp(ref);hair=lin(np.array([.115,.085,.07]))
Wf=wf*okf;Wg=(1-wf)*okg*sm(.05,.3,np.abs(nn[:,0])+.35*np.clip(nn[:,2],0,1));Wb=np.clip(1-Wf-Wg,0,1)*.999+.001
scalp=sm(-.004,.004,q[:,1]-np.where(q[:,2]>.045,rim-.002,np.interp(q[:,2],[-.1,.0,.02,.045],[.690,.700,.752,.762])))
base=skin*(1-scalp[:,None])+hair*scalp[:,None]
ch=sm(.115,.10,q[:,1]*0+np.abs(q[:,1]-.60)*1)*0
under=sm(.662,.650,q[:,1])*sm(.074,.090,q[:,2])*sm(.058,.040,np.abs(q[:,0]))*sm(.625,.640,q[:,1]);base=base*(1-.86*under[:,None])+hair*1.3*.86*under[:,None]
c=(af*Wf[:,None]+ag*Wg[:,None]+base*Wb[:,None])/(Wf+Wg+Wb)[:,None]
# göz içi: kapak kenarı, derinin göz küresine bakan yüzü
im=np.zeros((N,N,3));im[mk]=np.clip(c,0,1)
hm=np.zeros((N,N));hm[mk]=1-np.clip(lum(c)/lum(skin),0,1);np.save('koyuluk.npy',hm.astype('f4'))
im=dilate(im,mk)
l=lum(im);hp=np.log(np.clip(gaussian_filter(l,.8),1e-3,None))-np.log(np.clip(gaussian_filter(l,9),1e-3,None));rng=np.random.default_rng(1)
po=gaussian_filter(rng.normal(size=(N,N)),1.3);po/=po.std();po2=gaussian_filter(rng.normal(size=(N,N)),4);po2/=po2.std()
im*=np.exp(.028*po+.03*po2)[...,None]
# metre/teksel
e=np.linalg.norm(V[T[:,1]]-V[T[:,0]],axis=1).sum()/np.linalg.norm((uv[tl[:,1]]-uv[tl[:,0]])*N,axis=1).sum();print('m/teksel',e)
h=.00016*np.clip(hp,-.6,.4)+.000022*po;gx=np.gradient(h,axis=1)/e;gy=np.gradient(h,axis=0)/e
nm=np.stack([-gx,gy,np.ones_like(h)],-1);nm/=np.linalg.norm(nm,axis=2,keepdims=True)
Image.fromarray((np.clip(srgb(im),0,1)*255).astype('u1')).save('deri.png');Image.fromarray(((nm*.5+.5)*255).astype('u1')).save('derin.png')
Image.fromarray((np.clip(srgb(im),0,1)*255).astype('u1')).resize((900,900)).save('deri-k.png');np.save('skin.npy',skin);print(time.time()-t0)
