# Bedeni doğal duruşa getirir: kollar iner, ayaklar yere basar
import numpy as np;from glb import write,normals;from ortak import sm
d=np.load('taban.npz');K='beden|body_male_realistic|'
v=d[K+'v'].astype('f8');V=np.c_[v[:,0]+2.264,v[:,2],-v[:,1]];T=d[K+'t'];ls,lt,lv=d[K+'ls'],d[K+'lt'],d[K+'lv']
def arm(V):
    # kol ekseni: el merkezine doğru
    h=V[(V[:,0]>.36)].mean(0);return h
if __name__=='__main__':
    print('el',arm(V))
    for y in (1.45,1.42,1.40,1.36,1.32,1.28,1.2,1.1,1.05,1.0,.95,.9,.8,.6,.45,.3,.2,.1,.03):
        k=np.abs(V[:,1]-y)<.006;q=V[k];t=q[np.abs(q[:,0])<.19];a=q[q[:,0]>.19];print(y,'gövde x',t[:,0].min().round(3),t[:,0].max().round(3),'z',t[:,2].min().round(3),t[:,2].max().round(3),'kol',(a.min(0).round(3),a.max(0).round(3)) if len(a) else '')
    for x in (.17,.2,.24,.28,.32,.36,.40):
        k=np.abs(V[:,0]-x)<.004;q=V[k&(V[:,1]>.8)];print('x',x,q.min(0).round(3),q.max(0).round(3))
    write('beden0.glb',[dict(name='b',v=V,t=T)])
