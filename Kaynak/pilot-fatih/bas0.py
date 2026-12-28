import numpy as np;from glb import write
d=np.load('taban.npz');P=[]
for n in ['head_animation_realistic','head_animation_realistic.sclera.L','head_animation_realistic.sclera.R','head_animation_realistic.iris.L','head_animation_realistic.iris.R']:
    v=d['bas|'+n+'|v'];w=np.c_[v[:,0]-1.4627,v[:,2],-v[:,1]];P.append(dict(name=n,v=w,t=d['bas|'+n+'|t'],mat=0 if 'head_animation_realistic'==n else 1 if 'sclera' in n else 2));print(n,w.min(0),w.max(0))
M=lambda c,r:dict(pbrMetallicRoughness=dict(baseColorFactor=c+[1],metallicFactor=0,roughnessFactor=r),doubleSided=True)
write('bas0.glb',P,[M([.72,.5,.4],.55),M([.9,.88,.85],.2),M([.12,.06,.03],.2)])
