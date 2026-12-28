# Tarama başını Fatih 1453 çizimine oturtur (metre; +y yukarı, +z ön)
import numpy as np,json;from PIL import Image;from scipy.interpolate import RBFInterpolator;from scipy.ndimage import median_filter
from glb import write,normals
d=np.load('taban.npz');L=json.load(open('lm.json'));A=np.array(L[0]);B=np.array(L[1])
S=.0636/258;EY=.7667;CX=559.;CYp=686.
def W(n):v=d['bas|'+n+'|v'].astype('f8');return np.c_[v[:,0]-1.4627,v[:,2],-v[:,1]]
H=W('head_animation_realistic');T=d['bas|head_animation_realistic|t']
# taramadaki noktaların derinliği: önden ilk kesişim
bx=(B[:,0]-500)*.0003;by=.735-(B[:,1]-500)*.0003
def hit(px,py):
    a,b,c=H[T[:,0]],H[T[:,1]],H[T[:,2]];out=np.full(len(px),np.nan)
    den=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1])
    for i,(x,y) in enumerate(zip(px,py)):
        with np.errstate(all='ignore'):
            u=((b[:,1]-c[:,1])*(x-c[:,0])+(c[:,0]-b[:,0])*(y-c[:,1]))/den;v=((c[:,1]-a[:,1])*(x-c[:,0])+(a[:,0]-c[:,0])*(y-c[:,1]))/den
        k=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)
        if k.any():z=(u*a[:,2]+v*b[:,2]+(1-u-v)*c[:,2])[k];out[i]=z.max()
    return out
bz=hit(bx,by)
tx=(A[:,0]-CX)*S;ty=EY-(A[:,1]-CYp)*S
ok=~np.isnan(bz);ok[468:]=False
# profil siluetleri
im=np.asarray(Image.open('yan.png').convert('RGB')).astype('f4');bg=im[600:1100,1080:1120].reshape(-1,3).mean(0);m=np.abs(im-bg).sum(2)>42
sil=np.array([np.nonzero(r)[0].max() if r.any() else 0 for r in m]).astype('f4');sil=median_filter(sil,5)
print('profil silueti',[(y,int(sil[y])) for y in range(300,1160,40)])
np.save('sil.npy',sil)
hz=lambda y:np.array([H[(abs(H[:,0])<.004)&(abs(H[:,1]-q)<.0022)][:,2].max() for q in np.atleast_1d(y)])
print('göz px yan: kornea aranıyor');
mid=[10,151,9,8,168,6,197,195,5,4,1,19,94,2,164,0,11,12,13,14,15,16,17,18,200,199,175,152]
print([(i,round(tx[i],4),round(ty[i],4),round(by[i],4),round(bz[i],4)) for i in mid])
# --- hedef derinlikler
SP_=.0002625
ym=np.array([455,646,798,840,895,914,935,965,1113.]);mm_=np.array([.8175,.7667,.7263,.7142,.6991,.6948,.688,.679,.645])
p2m=lambda y:np.interp(y,ym,mm_);m2p=lambda q:np.interp(-np.asarray(q),-mm_,ym)
sil[895-60:895+13]-=np.interp(np.arange(835,908),[835,850,895,907],[4,14,16,8]) # bıyık kalınlığı
sil[950:985]-=8;sil[985:1113]-=9
from scipy.ndimage import gaussian_filter1d
sil2=gaussian_filter1d(sil,3)
def zt(q):return .1328+(np.interp(m2p(q),np.arange(len(sil2)),sil2)-858)*SP_
zmB=lambda q:np.interp(q,sorted(by[i] for i in mid),[z for _,z in sorted((by[i],bz[i]) for i in mid)])
mids=[151,9,8,168,6,197,195,5,4,1,2,0,13,17,18,200,199]
Y=np.array([ty[i] for i in mids]);DZ=np.array([zt(ty[i])-bz[i] for i in mids]);print('orta hat dz mm',[(i,round(v*1000,1)) for i,v in zip(mids,DZ)])
o=np.argsort(Y);dzm=lambda q:np.interp(q,np.r_[.63,Y[o],.84],np.r_[DZ[o][0]*.8,DZ[o],DZ[o][-1]*.5])
wd=lambda q:np.interp(q,[.645,.68,.695,.715,.735,.755,.767,.778,.79,.82],[.04,.03,.028,.02,.016,.0125,.014,.034,.045,.055])
P=[];Q=[]
for i in range(468):
    if not ok[i] or abs(bx[i])>.0665:continue
    w=np.exp(-(tx[i]/wd(ty[i]))**2);P.append((bx[i],by[i],bz[i]));Q.append((tx[i],ty[i],bz[i]+dzm(ty[i])*w+(-.0018*np.exp(-((abs(tx[i])-.032)/.014)**2-((ty[i]-.7667)/.010)**2))))
P=np.array(P);Q=np.array(Q)
rng=np.random.default_rng(3)
def pick(k,n):i=np.nonzero(k)[0];return H[rng.choice(i,min(n,len(i)),replace=False)]
ear=(abs(H[:,0])>.0705)&(H[:,1]>.695)&(H[:,1]<.775)&(H[:,2]<.05);E=pick(ear,60);Eq=E.copy();Eq[:,1]+=.001;Eq[:,0]=np.sign(Eq[:,0])*(.0690+(np.abs(Eq[:,0])-.0705)*.50)
top=pick((H[:,1]>.835),40);back=pick((H[:,2]<-.02)&(H[:,1]>.60),60);neck=pick((H[:,1]<.62),60)
P=np.r_[P,E,top,back,neck];Q=np.r_[Q,Eq,top*[.97,1,1],back*[.97,1,1],neck]
R=RBFInterpolator(P,Q-P,kernel='thin_plate_spline',smoothing=2e-7,neighbors=None)
V=H+R(H)
eyes=[]
for s in 'LR':
    e=W('head_animation_realistic.sclera.'+s);c=(e.min(0)+e.max(0))/2;c[2]=e[:,2].min()+.012;c2=c+R(c[None]+[0,0,.012])[0];eyes.append(c2)
eyes=np.array(eyes)
iris=np.array([[tx[468],ty[468]],[tx[473],ty[473]]]);print('iris hedef',iris,'küre',eyes)
eyes[0,:2]=[max(iris[:,0]),iris[np.argmax(iris[:,0]),1]];eyes[1,:2]=[min(iris[:,0]),iris[np.argmin(iris[:,0]),1]]
for c in eyes:c[2]-=.0021;c[1]+=.0011
r0=.0142
for c in eyes:
    D=V-c;r=np.linalg.norm(D,axis=1);k=(r<r0+.0004)&(D[:,2]>0);V[k]=c+D[k]*((r0+.0004)/r[k])[:,None]
np.savez('yuz1.npz',V=V,T=T,uv=d['bas|head_animation_realistic|uv'],tl=d['bas|head_animation_realistic|tl'],eyes=eyes,r0=r0,ls=d['bas|head_animation_realistic|ls'],lt=d['bas|head_animation_realistic|lt'],lv=d['bas|head_animation_realistic|lv'],fs=d['bas|head_animation_realistic|fs'])
def ball(c,r):
    u=np.linspace(0,2*np.pi,49);w=np.linspace(0,np.pi,33);U,WW=np.meshgrid(u,w);v=np.c_[(np.sin(WW)*np.cos(U)).ravel(),(np.sin(WW)*np.sin(U)).ravel(),np.cos(WW).ravel()]*r+c
    t=[];n=49
    for a in range(32):
        for b in range(48):i=a*n+b;t+=[(i,i+n,i+1),(i+1,i+n,i+n+1)]
    return v,np.array(t)
M=lambda c,r:dict(pbrMetallicRoughness=dict(baseColorFactor=c+[1],metallicFactor=0,roughnessFactor=r),doubleSided=True)
parts=[dict(name='bas',v=V,t=T,mat=0)]
for i,c in enumerate(eyes):v,t=ball(c,r0);parts.append(dict(name=f'goz{i}',v=v,t=t,mat=1));v,t=ball(c+[0,0,.0078],.0058);parts.append(dict(name=f'iris{i}',v=v,t=t,mat=2))
write('yuz1.glb',parts,[M([.72,.5,.4],.55),M([.9,.88,.85],.2),M([.05,.025,.012],.2)])
