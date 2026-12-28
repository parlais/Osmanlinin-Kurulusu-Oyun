import numpy as np,io,sys;from ortak import *;from glb import write,normals;from PIL import Image
d=np.load('yuz1.npz');V,T=d['V'],d['T'];n=normals(V,T);eyes,r0=d['eyes'],float(d['r0'])
def png(f,q=92,fmt='JPEG'):
    b=io.BytesIO();Image.open(f).convert('RGB').save(b,fmt,quality=q);return ('image/jpeg',b.getvalue())
# göz dokusu
N=512;yy,xx=np.mgrid[0:N,0:N];X=(xx+.5)/N*2-1;Y=1-(yy+.5)/N*2;r=np.hypot(X,Y);th=np.arctan2(Y,X);rng=np.random.default_rng(2)
R=r*r0;ri=.0062;f=sum(np.sin(th*k+rng.random()*6.28)*rng.uniform(.3,1) for k in rng.integers(18,90,26))/5
scl=lin(np.array([.52,.465,.435]));irs=lin(np.array([.225,.155,.100]));dk=lin(np.array([.085,.05,.035]));t=np.clip((R-.0021)/(ri-.0021),0,1)
ir=irs*(1+.35*f[...,None]*(1-t[...,None]))*(1.35-.55*t[...,None]);ir=ir*(1-sm(.72,1,t)[...,None])+dk*sm(.72,1,t)[...,None];ir=ir*(sm(.0019,.0024,R)[...,None])+.0015
v_=sm(.35,.85,np.abs(X))[...,None];sc=scl*(1-v_*.35)+lin(np.array([.62,.36,.30]))*v_*.35
e=sc*sm(ri-.0003,ri+.0004,R)[...,None]+ir*(1-sm(ri-.0003,ri+.0004,R))[...,None]
e=e*(1-.85*sm(.04,.34,Y))[...,None]*(1-.30*sm(-.25,-.5,Y))[...,None]*(1-.62*sm(.42,.86,np.abs(X)))[...,None]
Image.fromarray((np.clip(srgb(np.clip(e,0,1)),0,1)*255).astype('u1')).save('goz.png')
def ball(c,r):
    u=np.linspace(0,2*np.pi,41);w=np.linspace(0,np.pi*.62,25);U,WW=np.meshgrid(u,w);nr=np.c_[(np.sin(WW)*np.cos(U)).ravel(),(np.sin(WW)*np.sin(U)).ravel(),np.cos(WW).ravel()]
    k=1+.055*np.exp(-(WW.ravel()/.42)**4);t=[]
    for a in range(24):
        for b in range(40):i=a*41+b;t+=[(i,i+41,i+1),(i+1,i+41,i+42)]
    q=np.sin(np.minimum(WW,np.pi/2)).ravel();uv=np.c_[.5+.5*q*np.cos(U).ravel(),.5-.5*q*np.sin(U).ravel()];return nr*r+c,nr,uv,np.array(t)
def mats():
    return [dict(name='deri',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.62),normalTexture=dict(index=1,scale=.8),doubleSided=True,extensions=dict(KHR_materials_specular=dict(specularFactor=.55))),
     dict(name='goz',pbrMetallicRoughness=dict(baseColorTexture=dict(index=2),metallicFactor=0,roughnessFactor=.08)),
     dict(name='tel',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=.8),doubleSided=True,extensions=dict(KHR_materials_specular=dict(specularFactor=.25))),
     dict(name='bukle',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=.6),doubleSided=True,extensions=dict(KHR_materials_specular=dict(specularFactor=.4))),
     dict(name='tulbent',pbrMetallicRoughness=dict(baseColorTexture=dict(index=3),metallicFactor=0,roughnessFactor=.92),normalTexture=dict(index=4),doubleSided=True,extensions=dict(KHR_materials_specular=dict(specularFactor=.4))),
     dict(name='kece',pbrMetallicRoughness=dict(baseColorFactor=[.135,.008,.011,1],metallicFactor=0,roughnessFactor=.95),doubleSided=True,extensions=dict(KHR_materials_sheen=dict(sheenColorFactor=[.35,.05,.06],sheenRoughnessFactor=.5)))]
def parts():
    a,b,c,t=unweld(V,n,T,d['tl'],d['uv'].astype('f8'));c=np.c_[c[:,0],1-c[:,1]];P=[dict(name='bas',v=a,n=b,uv=c,t=t,mat=0)]
    for i,c_ in enumerate(eyes):v,nr,uv,t=ball(c_,r0);P.append(dict(name=f'goz{i}',v=v,n=nr,uv=uv,t=t,mat=1))
    s=np.load('sac.npz');P.append(dict(name='tel_golgesiz',v=s['a_v'],n=s['a_n'],c=s['a_c'],t=s['a_t'],mat=2));P.append(dict(name='bukle',v=s['b_v'],n=s['b_n'],c=s['b_c'],t=s['b_t'],mat=3))
    import sarik;q=np.load('sarik.npz');P.append(dict(name='sarik',v=q['v'],n=q['n'],uv=q['uv'],tan=q['tan'],t=q['t'],mat=4));k=sarik.borek();P.append(dict(name='borek',mat=5,**k));return P
images=lambda:[png('deri.png',93),png('derin.png',93),png('goz.png',93),png('sarikr.png',90),png('sarikn.png',92)]
if __name__=='__main__':write('kafa.glb',parts(),mats(),images());import os;print(os.path.getsize('kafa.glb')/1e6,'MB')
