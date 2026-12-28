import numpy as np,os,sys,time;import parca,kur;from kur import png,mats;from glb import write;from ortak import *;from scipy.ndimage import gaussian_filter;from desen import kaydet,nrm
t0=time.time();rng=np.random.default_rng(6);N=512
a=gaussian_filter(rng.normal(size=(N,N)),(2.5,.7),mode='wrap')+gaussian_filter(rng.normal(size=(N,N)),(.7,2.5),mode='wrap');kaydet('kumasn.png',nrm(a/a.std()*.00005,.07/N),False)
a=gaussian_filter(rng.normal(size=(N,N)),3.2,mode='wrap');a/=a.std();b=gaussian_filter(rng.normal(size=(N,N)),1.2,mode='wrap');b/=b.std();kaydet('derikn.png',nrm(np.abs(a)*.00007+b*.00001,.08/N),False)
P,OFF=parca.hepsi();H=kur.parts()
for p in H:
    if p['name']=='bas':
        c=p['v'][p['t']].mean(1);r=np.hypot(c[:,0],c[:,2]-.02);k=(c[:,1]>.625)|((c[:,1]>.57)&(r<.075));p['t']=p['t'][k]
    p['v']=p['v']+OFF
A=H+P
for p in A:p['v']=p['v']+np.array([0,.012,0])
S_=lambda c,r:dict(KHR_materials_sheen=dict(sheenColorFactor=c,sheenRoughnessFactor=r))
tx=lambda a,b,c,**k:dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=a),metallicRoughnessTexture=dict(index=c),metallicFactor=.62,roughnessFactor=1),normalTexture=dict(index=b),doubleSided=True,**k)
M=mats()+[dict(name='damask',**tx(5,6,7,extensions=S_([.07,.015,.02],.5))),dict(name='sirma',**tx(8,9,10)),dict(name='kemer',**tx(11,12,13)),dict(name='altin',pbrMetallicRoughness=dict(baseColorFactor=[.62,.38,.12,1],metallicFactor=.95,roughnessFactor=.36),doubleSided=True),
 dict(name='salvar',pbrMetallicRoughness=dict(baseColorFactor=[.022,.017,.016,1],metallicFactor=0,roughnessFactor=.9),normalTexture=dict(index=14),doubleSided=True,extensions=S_([.06,.05,.05],.5)),dict(name='cizme',pbrMetallicRoughness=dict(baseColorFactor=[.50,.47,.47,1],metallicFactor=0,roughnessFactor=.6),normalTexture=dict(index=15),doubleSided=True),
 dict(name='el',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=.6),doubleSided=True,extensions=dict(KHR_materials_specular=dict(specularFactor=.55))),dict(name='kosele',pbrMetallicRoughness=dict(baseColorFactor=[.02,.013,.01,1],metallicFactor=0,roughnessFactor=.7),doubleSided=True)]
I=kur.images()+[png(f+'.png',88) for f in('damask','damaskn','damasko','serit','seritn','serito','kemer','kemern','kemero','kumasn','derikn')]
write('fatih.glb',A,M,I);print(os.path.getsize('fatih.glb')/1e6,'MB',sum(len(p['t']) for p in A),'üçgen',round(time.time()-t0,1))
