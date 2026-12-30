"""İskeletli HD karakterlerde gerçek yüzey kesişimlerini tara. Modeli değiştirmez."""
import os,sys
for key in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','NUMEXPR_NUM_THREADS','MKL_NUM_THREADS','VECLIB_MAXIMUM_THREADS'):
    os.environ[key]='1'
sys.dont_write_bytecode=True

from pathlib import Path
import argparse, ctypes as ct, hashlib, json, subprocess, tempfile
from functools import lru_cache
import numpy as np

HERE=Path(__file__).resolve().parent
ROLES=['bas','govde','bel','etek','L_el','L_onkol','L_dirsek','L_ustkol','R_el','R_onkol','R_dirsek','R_ustkol']
CODES=[f'K{i:02d}' for i in range(1,43)]

def find_repo(repo=None):
    for p in ([Path(repo).resolve()] if repo else [Path.cwd(), *HERE.parents]):
        if (p/'Varliklar/Hareket/veri.py').is_file():
            sys.path.insert(0,str(p/'Varliklar/Hareket'))
            return p/'Varliklar'
    raise ValueError('Oyun deposunu --repo ile belirtin')

def model_path(v,code):
    return v/'Ayse-Hatun/GLB/Ayse-Hatun.glb' if code=='K31' else v/'Kadro-HD'/code/(code+'.glb')

@lru_cache(maxsize=1)
def engine():
    from derleyici import library
    lib=library(HERE/'kesit.cpp')
    ptr=ct.c_void_p
    lib.start.argtypes=[ct.c_int,ct.c_int]+[ptr]*3
    lib.start.restype=ptr
    lib.finish.argtypes=[ptr]
    lib.finish.restype=None
    lib.scan.argtypes=[ptr,ct.c_int,ct.c_int]+[ptr]*4
    lib.scan.restype=None
    lib.details.argtypes=lib.scan.argtypes+[ptr]*2
    lib.details.restype=None
    lib.depth.argtypes=[ptr]*4+[ct.c_int,ct.c_int]+[ptr]*2
    lib.depth.restype=None
    return lib

def roles(d,p,f,j,w):
    # Gruplar anahtarlarla değişmez. Parmak eklemlerinin bağımsız sürülmesi gerekmez.
    rest=d.pose()[0]
    names=[d.nodes[q]['name'] for q in d.joints]
    def at(tag):
        return rest[d.keys[tag],:3,3]
    tag=np.ones(len(names),np.int32)
    for k,n in enumerate(names):
        if n.startswith(('Head','Facial','R_Eye','L_Eye')):tag[k]=0
        if n in ('Waist','Hip','Pelvis'):tag[k]=2
        if n.startswith('Etek') or n[2:].startswith(('Thigh','Knee','Calf','Foot','Toe')):tag[k]=3
        for side,offset in [('L_',4),('R_',8)]:
            if not n.startswith(side):continue
            if n[2:].startswith(('Hand','Thumb','Mid','Index','Ring','Pinky')):tag[k]=offset
            elif n[2:].startswith(('Forearm','Upperarm','Elbow')):tag[k]=offset+1
    mass=np.zeros((len(p),len(ROLES)),np.float32)
    for k in range(4):
        np.add.at(mass,(np.arange(len(p)),tag[j[:,k]]),w[:,k])
    group=mass.argmax(1).astype(np.int32)
    for side,offset in [('L_',4),('R_',8)]:
        wrist,elbow,upper=(at(side+n) for n in ('Hand','Forearm','Upperarm'))
        axis=wrist-upper
        u=((p-elbow)@axis)/(axis@axis)
        arm=(mass[:,offset]+mass[:,offset+1])>.5
        hand=arm & ((mass[:,offset]>.45)|(u>(wrist-elbow)@axis/(axis@axis)+.025))
        group[arm]=np.where(u[arm]<-.16,offset+3,np.where(u[arm]>.16,offset+1,offset+2))
        group[hand]=offset
    a,b,c=group[f].T
    face=np.where(a==b,a,np.where(b==c,b,np.where(a==c,a,np.minimum(a,np.minimum(b,c)))))
    return group,face

class Detector:
    def __init__(self,d):
        self.d=d
        meshes=d.doc['meshes']
        if len(meshes)!=1 or len(meshes[0]['primitives'])!=1 or len(d.doc['skins'])!=1:
            raise ValueError('Tek iskelet, tek üçgen ağ ve tek yüzey bekleniyor')
        prim=meshes[0]['primitives'][0]
        if prim.get('mode',4)!=4 or 'JOINTS_1' in prim['attributes'] or 'targets' in prim:
            raise ValueError('Yalnız 4 ağırlıklı üçgen ağ destekleniyor')
        self.p=p=np.ascontiguousarray(d.attr('POSITION'),np.float64)
        self.f=f=np.ascontiguousarray(d.acc(prim['indices']).reshape(-1,3),np.int32)
        self.j=j=np.ascontiguousarray(d.attr('JOINTS_0'),np.int32)
        self.w=w=np.ascontiguousarray(d.attr('WEIGHTS_0'),np.float64)
        if (p.shape!=(len(p),3) or j.shape!=(len(p),4) or w.shape!=j.shape or f.min()<0 or
            f.max()>=len(p) or j.min()<0 or j.max()>=len(d.joints) or not np.isfinite(p).all() or
            not np.isfinite(w).all() or w.min()<0 or np.max(abs(w.sum(1)-1))>1e-4):
            raise ValueError('Model dizileri veya ağırlıkları geçersiz')
        self.g,self.r=roles(d,p,f,j,w)
        tri=p[f]
        area=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)*.5
        self.areas=np.bincount(f.reshape(-1),np.repeat(area/3,3),minlength=len(p))
        self.r=np.ascontiguousarray(self.r,np.int32)
        self.lib=engine()
        self.handle=self.lib.start(len(p),len(f),p.ctypes.data,f.ctypes.data,self.r.ctypes.data)

    def __enter__(self):return self
    def __exit__(self,*args):
        self.lib.finish(self.handle)
        self.handle=None

    def depth(self,m,ids,target=0):
        m=np.ascontiguousarray(m,np.float64)
        ids=np.ascontiguousarray(ids,np.int32)
        if (not self.handle or m.shape!=(len(self.d.joints),3,4) or not np.isfinite(m).all() or
            target not in (0,1) or ids.ndim!=1 or ids.min()<0 or ids.max()>=len(self.p)):
            raise ValueError('Geçersiz bölge veya dönüşüm')
        out=np.empty((len(ids),10),np.float64)
        self.lib.depth(self.handle,self.j.ctypes.data,self.w.ctypes.data,m.ctypes.data,
                       target,len(ids),ids.ctypes.data,out.ctypes.data)
        return out

    def _matrices(self,m):
        m=np.ascontiguousarray(m,np.float64)
        if m.shape!=(len(m),len(self.d.joints),3,4) or not np.isfinite(m).all() or not self.handle:
            raise ValueError('Geçersiz iskelet dönüşümleri')
        return m

    def scan(self,m):
        m=self._matrices(m)
        out=np.empty((len(m),len(ROLES),len(ROLES),11),np.float64)
        self.lib.scan(self.handle,len(m),len(self.d.joints),self.j.ctypes.data,self.w.ctypes.data,
                      m.ctypes.data,out.ctypes.data)
        return out

    def details(self,m):
        m=self._matrices(m)
        out=np.empty((len(m),len(ROLES),len(ROLES),11),np.float64)
        ends=np.zeros((len(m),4,3,2),np.float64)
        bind=self.d.pose()[0]
        guides=[]
        for side in ('L_','R_'):
            w,e,u=(bind[self.d.keys[side+q],:3,3] for q in ('Hand','Forearm','Upperarm'))
            guides.extend([w,(w-e)/np.linalg.norm(w-e),e,(w-u)/np.linalg.norm(w-u)])
        g=np.ascontiguousarray(guides,np.float64)
        self.lib.details(self.handle,len(m),len(self.d.joints),self.j.ctypes.data,self.w.ctypes.data,
                         m.ctypes.data,out.ctypes.data,g.ctypes.data,ends.ctypes.data)
        return out,ends

def selected(t,step):
    return np.unique(np.r_[np.arange(0,len(t),step,dtype=int),len(t)-1])
