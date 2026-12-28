# Sarık: başın çevresinde dönen kumaş şeritlerinin birleşik yükseklik haritası
import numpy as np;from ortak import *;from scipy.ndimage import gaussian_filter,map_coordinates
tilt=np.radians(23);EH=np.array([0,np.cos(tilt),-np.sin(tilt)]);EW=np.array([0,np.sin(tilt),np.cos(tilt)]);EX=np.array([1.,0,0]);O=np.array([-.004,.82,.035])
AX,AH,AW,PW=.124,.088,.129,2.35;TM=np.radians(137)
def cekirdek(D):
    """D: (x,h,w) birim yön -> yarıçap"""
    x,h,w=D[...,0],D[...,1],D[...,2];R=np.full(x.shape,.1)
    for _ in range(12):
        ww=w*R;hc=.001+.112*ww;ah=np.where(h*R>hc,.0755*(1-.05*ww/AW),AH*(1-.07*ww/AW));f=(np.abs(x*R/AX)**PW+np.abs((h*R-hc)/ah)**PW+np.abs(ww/AW)**PW)**(1/PW);R=R/np.maximum(f,1e-3)
    return R
def yap(NU=2048,NV=1024,MU=224,MV=112,seed=4,cream=(.87,.80,.69)):
    rng=np.random.default_rng(seed)
    def grid(nu,nv):
        ph=np.linspace(0,2*np.pi,nu,endpoint=True);th=np.linspace(.0,TM,nv);PH,TH=np.meshgrid(ph,th);return PH,TH,np.stack([np.sin(TH)*np.sin(PH),np.cos(TH),np.sin(TH)*np.cos(PH)],-1)
    PH,TH,D=grid(NU,NV);R=cekirdek(D)
    pt=D*R[...,None]/np.array([AX,AH,AW]);u=pt/np.linalg.norm(pt,axis=-1,keepdims=True) # küreye açılmış konum
    ns=[gaussian_filter(rng.normal(size=(512,1024)),(a,b),mode='wrap') for a,b in((7,75),(13,100),(26,130),(1.0,26))];ns=[n/n.std() for n in ns]
    def gur(i,al,s):return map_coordinates(ns[i],[(s*256+256)%512,(al/(2*np.pi)*1024)%1024],order=1,mode='wrap')
    # (yana yatış°, öne yatış°, konum, yarı en, kat) — sonrakiler üstte
    B=[(4,-8,-.62,.30,0),(-6,6,-.40,.30,0),(8,0,.40,.36,0),(-30,-6,.52,.27,1),(34,4,.55,.25,1),(-38,8,.12,.27,2),(22,-10,-.34,.23,2),(-52,2,.30,.23,3),(-24,-6,-.20,.22,3),(30,6,.24,.25,4),(46,-4,.05,.25,5),(38,2,-.26,.22,5.6)]
    H=np.full(R.shape,-1e-2);AL=np.zeros(R.shape);SS=np.zeros(R.shape);ID=np.zeros(R.shape,int)
    for i,(rl,pi_,c,hw,kat) in enumerate(B):
        a,b=np.radians(rl),np.radians(pi_);m=np.array([np.sin(a)*np.cos(b),np.cos(a)*np.cos(b),np.sin(b)]);e1=np.cross(m,[0,0,1.]);e1/=np.linalg.norm(e1);e2=np.cross(m,e1)
        al=np.arctan2(u@e1,u@e2)+i*1.7;wob=.045*np.sin(al*2+i)+.03*np.sin(al*3+2*i);hwv=hw*(1+.16*np.sin(al*1+i*2.1)+.08*np.sin(3*al+i));s=(u@m-c-wob)/hwv
        ins=np.abs(s)<1;prof=np.sqrt(np.clip(1-np.abs(s)**2.6,0,1))
        # boyuna kıvrımlar: keskin dip, yuvarlak sırt
        so=s+i*3.1;f0=gur(1,al,so*.45);f1=gur(0,al*1.0+1,so*.45);f2=gur(2,al,so*.5)
        kv=np.abs(np.sin((s*(.95+.2*(i%3))+.42*gur(2,al+2,so*.12)+.10*f0+i*.37)*np.pi));pl=-.0030*np.exp(-kv*4.2)+.0011*f2+.00095*f0+.00050*f1
        h=.0027*kat+.0050*prof+pl*np.clip(prof*1.8,0,1)-.0045;h=np.where(ins,h,-1);k=h>H;H=np.where(k,h,H);AL=np.where(k,al,AL);SS=np.where(k,s,SS);ID=np.where(k,i,ID)
    H=np.maximum(H,-.004)
    dip=sm(np.radians(40),np.radians(22),TH);H=H-dip*.030-.004*sm(np.radians(112),np.radians(135),TH)
    # hafif yumuşatma: kumaşın kalınlığı
    Hs=gaussian_filter(H,1.4,mode=('nearest','wrap'))
    ip=lambda q:q[...,0:1]*EX+q[...,1:2]*EH+q[...,2:3]*EW+O
    # ince doku: dokuma ve iplik
    fib=gaussian_filter(rng.normal(size=R.shape),(1.0,.6),mode='wrap');fib/=fib.std();st=map_coordinates(ns[3],[((SS+ID*1.3)*900)%512,(AL/(2*np.pi)*3072)%1024],order=1,mode='wrap')
    hf=Hs+.00007*fib+.00010*st
    Ph=ip(D*(R+hf)[...,None]);du=np.gradient(Ph,axis=1);dv=np.gradient(Ph,axis=0);du[:, [0,-1]]=((Ph[:,1]-Ph[:,-2])/2)[:,None];nh=np.cross(dv,du);nh/=np.linalg.norm(nh,axis=-1,keepdims=True)+1e-12
    # kaba ağ
    iu=np.linspace(0,NU-1,MU+1);iv=np.linspace(0,NV-1,MV+1);IU,IV=np.meshgrid(iu,iv);sg=NU/MU*.42;Hl=gaussian_filter(Hs,(NV/MV*.42,sg),mode=('nearest','wrap'))
    g=lambda f:map_coordinates(f,[IV,IU],order=1,mode='nearest');_,_,Dl=grid(MU+1,MV+1);Pl=ip(Dl*(cekirdek(Dl)+g(Hl))[...,None]);Pl[:,-1]=Pl[:,0]
    dU=np.gradient(Pl,axis=1);dV=np.gradient(Pl,axis=0);dU[:,0]=dU[:,-1]=(Pl[:,1]-Pl[:,-2])/2;nl=np.cross(dV,dU);nl[0]=EH;nl/=np.linalg.norm(nl,axis=-1,keepdims=True)+1e-12
    # kaba ağın teğet uzayında normal haritası
    U=np.arange(NU)/(NU-1)*MU;Vv=np.arange(NV)/(NV-1)*MV;VV,UU=np.meshgrid(Vv,U,indexing='ij');bl=lambda f:np.stack([map_coordinates(f[...,k],[VV,UU],order=1,mode='nearest') for k in range(3)],-1)
    N0=bl(nl);N0/=np.linalg.norm(N0,axis=-1,keepdims=True);Tg=bl(dU);Tg-=N0*(Tg*N0).sum(-1,keepdims=True);Tg/=np.linalg.norm(Tg,axis=-1,keepdims=True)+1e-12;Bt=-bl(dV);Bt-=N0*(Bt*N0).sum(-1,keepdims=True)+Tg*(Bt*Tg).sum(-1,keepdims=True);Bt/=np.linalg.norm(Bt,axis=-1,keepdims=True)+1e-12
    nm=np.stack([(nh*Tg).sum(-1),(nh*Bt).sum(-1),(nh*N0).sum(-1)],-1);nm[...,2]=np.clip(nm[...,2],.15,1);nm/=np.linalg.norm(nm,axis=-1,keepdims=True)
    ao=np.zeros(R.shape)
    for sg_,w_,k_ in((5,.45,900),(14,.35,420),(34,.2,230)):ao+=w_*np.clip((gaussian_filter(Hs,(sg_,sg_),mode=('nearest','wrap'))-Hs)*k_,0,1.2)
    ao=np.exp(-1.25*ao);cr=lin(np.array(cream));wm=lin(np.array([.60,.45,.31]))
    col=cr*(1+.035*st[...,None]+.030*fib[...,None])*(1+.05*gaussian_filter(rng.normal(size=R.shape),40,mode='wrap')[...,None]*40)
    a=ao[...,None];col=col*a+wm*(1-a)*a*.55
    t=[];n=MU+1
    for v in range(MV):
        for q in range(MU):i=v*n+q;t+=[(i,i+n,i+1),(i+1,i+n,i+n+1)]
    uv=np.c_[(IU/(NU-1)).ravel(),(IV/(NV-1)).ravel()]
    return dict(v=Pl.reshape(-1,3),n=nl.reshape(-1,3),uv=uv,t=np.array(t),tan=np.c_[(dU/(np.linalg.norm(dU,axis=-1,keepdims=True)+1e-12)).reshape(-1,3),np.ones(Pl.size//3)]),col,nm
def borek(renk=(.40,.075,.09)):
    n=48;m=20;ph=np.linspace(0,2*np.pi,n+1);v=[];uv=[]
    for j in range(m+1):
        a=j/m*np.pi*.56;r=.064*np.sin(a);h=.050+.0655*np.cos(a)**.9 if a<np.pi/2 else .050-.03*(a-np.pi/2)
        for p in ph:
            q=1+.012*np.sin(6*p);v.append(EX*r*np.sin(p)*q+EH*h+EW*(r*np.cos(p)*q+.014)+O);uv.append((p/np.pi*2,a))
    t=[]
    for j in range(m):
        for k in range(n):i=j*(n+1)+k;t+=[(i,i+n+1,i+1),(i+1,i+n+1,i+n+2)]
    return dict(v=np.array(v),uv=np.array(uv),t=np.array(t))
if __name__=='__main__':
    m,col,nm=yap();np.savez('sarik.npz',**m);Image.fromarray((np.clip(srgb(np.clip(col,0,1)),0,1)*255).astype('u1')).save('sarikr.png');Image.fromarray(((nm*.5+.5)*255).astype('u1')).save('sarikn.png')
