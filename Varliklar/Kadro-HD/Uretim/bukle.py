"""Yüzün gerisindeki saç ve boyun bölgelerini 3B konuma göre düzelt."""
import struct, subprocess
from pathlib import Path
import numpy as np

def adapt(profile,p,norm_uv,tri,texture,tool,height):
    if profile not in ('K14','K34','K40','N40'):
        raise ValueError('Saç ve boyun ayarı bulunmuyor')
    coords=p*(4000./height)
    coords[:,0]+=400.
    coords[:,1]=4000.-coords[:,1]
    x,y,z=coords.T
    if profile=='K14':
        mask=(abs(x-400)>142)&(abs(x-400)<250)&(y>460)&(y<635)&(z>13)&(z<160)
    elif profile=='K34':
        mask=(x>597)&(x<690)&(z>-81)&(z<115)&(y>358)&(y<493)
    else:
        locks=(abs(x-400)>132)&(abs(x-400)<238)&(y>412)&(y<537)&(z>-117)&(z<22)
        seam=(x>345)&(x<445)&(y>550)&(y<891)&(z>14)&(z<241)
        mask=seam if profile=='N40' else locks
    faces=tri[mask[tri].any(1)]
    ix,idx=np.unique(faces.ravel(),return_inverse=True)
    shape=np.zeros((len(ix),7),dtype='<f4')
    shape[:,:2]=norm_uv[ix]*(4096 if profile=='N40' else 8192)
    shape[:,2:5]=coords[ix]
    blob=struct.pack('<IIIII',len(ix),len(faces),1,1,len(texture))+texture+bytes(3)+shape.tobytes()+idx.astype('<u4').tobytes()
    option='--boyun40' if profile=='N40' else '--bukle'+profile[1:]
    result=subprocess.run([str(Path(tool).resolve()),option],input=blob,stdout=subprocess.PIPE,check=True).stdout
    if not result.startswith(b'\xff\xd8') or not result.endswith(b'\xff\xd9'):
        raise ValueError('Kaplama çıktısı JPEG değil')
    return result
