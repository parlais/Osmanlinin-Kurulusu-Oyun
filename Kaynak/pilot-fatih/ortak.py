import numpy as np;from PIL import Image;from scipy.ndimage import map_coordinates,gaussian_filter
S=.0636/258;EY=.7667;CX=559.;CYp=686.;SP_=.0002625
ym=np.array([455,646,798,840,895,914,935,965,1113.]);mm_=np.array([.8175,.7667,.7263,.7142,.6991,.6948,.688,.679,.645])
def m2p(q):
    q=np.asarray(q,'f8');r=np.interp(-q,-mm_,ym);r=np.where(q>mm_[0],ym[0]-(q-mm_[0])/SP_,r);return np.where(q<mm_[-1],ym[-1]+(mm_[-1]-q)/SP_,r)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
def load(f):return lin(np.asarray(Image.open(f).convert('RGB')).astype('f8')/255)
def samp(im,x,y,o=1):return np.stack([map_coordinates(im[...,k] if im.ndim==3 else im,[y,x],order=o,mode='nearest') for k in range(im.shape[2] if im.ndim==3 else 1)],-1)
fpx=lambda p:(p[...,0]/S+CX,CYp-(p[...,1]-EY)/S)
spx=lambda p:(858+(p[...,2]-.1328)/SP_,m2p(p[...,1]))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def raster(uvt,N,attrs):
    """uvt: (T,3,2); attrs: (T,3,K) -> (N,N,K), maske"""
    out=np.zeros((N,N,attrs.shape[2]),'f4');mk=np.zeros((N,N),bool);q=np.c_[uvt[...,0:1],1-uvt[...,1:2]].reshape(-1,3,2) if 0 else np.stack([uvt[...,0]*N-.5,(1-uvt[...,1])*N-.5],-1)
    for a,at in zip(q,attrs):
        x0,y0=np.floor(a.min(0)).astype(int);x1,y1=np.ceil(a.max(0)).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,N-1);y1=min(y1,N-1)
        if x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(d)<1e-12:continue
        u=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(Y-a[2,1]))/d;v=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(Y-a[2,1]))/d;w=1-u-v
        k=(u>=-.02)&(v>=-.02)&(w>=-.02)
        if k.any():out[Y[k],X[k]]=u[k][:,None]*at[0]+v[k][:,None]*at[1]+w[k][:,None]*at[2];mk[Y[k],X[k]]=True
    return out,mk
def dilate(im,mk,n=12):
    from scipy.ndimage import distance_transform_edt as edt
    i=edt(~mk,return_distances=False,return_indices=True);return im[i[0],i[1]]
def unweld(v,n,t,tl,uv,extra=()):
    key=np.c_[t.ravel(),np.round(uv[tl.ravel()]*65536).astype('i8')];u,i,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=t.ravel()[i];return v[vi],n[vi],uv[tl.ravel()[i]],inv.reshape(-1,3)
