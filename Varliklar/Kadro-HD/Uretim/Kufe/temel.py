"""Hamal küfesi için ortak 3B yardımcıları. Ölçü metre, +Y yukarı, +Z ön."""
import os
import sys
import argparse
from pathlib import Path
from dataclasses import dataclass
from hashlib import sha256

for key in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','NUMEXPR_NUM_THREADS'):
    os.environ[key]='1'
sys.dont_write_bytecode=True
HERE=Path(__file__).resolve().parent
def secenekler(parser):
    parser.add_argument('--repo',type=Path,help='Varliklar dizinini içeren oyun deposu.')
    parser.add_argument('--calisma',type=Path,help='Göreli dosya adlarının ve ara derlemelerin dizini.')
    return parser
ilk,_=secenekler(argparse.ArgumentParser(add_help=False,allow_abbrev=False)).parse_known_args()
if ilk.calisma:
    tmp=ilk.calisma.resolve()
    if not tmp.is_dir():raise SystemExit('Çalışma dizini bulunamadı.')
    os.environ['TMPDIR']=str(tmp)
for folder in ([ilk.repo.resolve()] if ilk.repo else [Path.cwd(),*HERE.parents]):
    if (folder/'Varliklar/Hareket/veri.py').is_file():
        V=folder/'Varliklar'
        break
else:
    raise SystemExit('Oyun deposunu --repo seçeneğiyle belirtin.')
U=V/'Ayse-Hatun/Uretim'
TEZGAH=U/'Tezgah'
sys.path[:0]=[str(HERE),str(V/'Hareket'),str(U),str(TEZGAH)]
from veri import Data, glb, mesh, np
from PIL import Image

KAYNAK=V/'GLB/Cesit/porter-tripo.glb'
YENI=V/'Kadro-HD/K02/K02.glb'
SHA='a885fae505d0fc90e0fc8c6a6156a71dd55b6b43fc2ff9fd8f12097782c9a244'
ETIKET='K02_Kufe'
KEMIK='Spine02'
ATLAS=2048

def kontrol(ok,text):
    if not ok:raise ValueError(text)

def norm(x):
    return np.linalg.norm(x,axis=-1)

def birim(x):
    d=norm(x)
    kontrol(np.all(d>1.e-12),'Sıfır uzunluklu yön.')
    return x/d[...,None]

def dizi(p,hangi=0):
    pr,=p.doc['meshes'][hangi]['primitives']
    get=lambda key:p.acc(pr['attributes'][key]).astype(float)
    f=p.acc(pr['indices']).reshape(-1,3).astype(np.int32)
    return get('POSITION'),f

@dataclass
class Ag:
    isim:str
    p:np.ndarray
    n:np.ndarray
    u:np.ndarray
    t:np.ndarray
    f:np.ndarray
    j:np.ndarray=None
    w:np.ndarray=None

    def dogrula(self):
        for a,m in [(self.p,3),(self.n,3),(self.u,2),(self.t,4)]:
            kontrol(a.shape==(len(self.p),m) and np.isfinite(a).all(),self.isim+' geçersiz köşeler.')
        kontrol(self.f.ndim==2 and self.f.shape[1]==3 and self.f.min()>=0 and
                self.f.max()<len(self.p),self.isim+' geçersiz yüzler.')
        kontrol(np.max(abs(norm(self.n)-1))<1e-5 and np.max(abs(norm(self.t[:,:3])-1))<1e-5
                and np.all(abs(self.t[:,3])==1),self.isim+' geçersiz yön.')
        kontrol(np.max(abs(np.einsum('ij,ij->i',self.n,self.t[:,:3])))<1.e-4,self.isim+' teğetleri dik değil.')
        a,b,c=self.p[self.f].transpose(1,0,2)
        kontrol(np.min(norm(np.cross(b-a,c-a)))>1.e-13,self.isim+' sıfır alanlı üçgen.')

    def sert(self,k):
        if k is not None:
            self.j=np.tile(np.array([k,0,0,0],np.int32),(len(self.p),1))
            self.w=np.tile(np.array([1.,0.,0.,0.]),(len(self.p),1))
        return self


def birlestir(parcalar):
    for m in parcalar:m.dogrula()
    def d(k):
        return np.vstack([getattr(m,k) for m in parcalar]) if getattr(parcalar[0],k) is not None else None
    ofset=np.cumsum([0]+[len(m.p) for m in parcalar[:-1]])
    f=np.vstack([m.f+i for m,i in zip(parcalar,ofset)]).astype(np.int32)
    return Ag(ETIKET,d('p'),d('n'),d('u'),d('t'),f,d('j'),d('w'))


def kenarlar(p,f):
    # GLB, UV sınırındaki iki köşeyi ayrı kaydeder. Birleştirirken yalnız konuma bak.
    _,rev=np.unique(np.round(p,7),axis=0,return_inverse=True)
    tri=rev.reshape(-1)[f]
    s,t=tri.ravel(),np.roll(tri,-1,axis=-1).ravel()
    edge,inv,count=np.unique(np.sort(np.column_stack([s,t]),axis=1),axis=0,
                             return_inverse=True,return_counts=True)
    diff=np.bincount(inv.reshape(-1),weights=np.sign(t-s))
    return dict(kenar=len(edge),acik=int((count==1).sum()),
                fazla=int((count>2).sum()),dengesiz=int((diff!=0).sum()))


def yuzey(isim,p,f,uv):
    # Köşeleri ortak yatay ve boyuna eğrilerin alan ağırlıklı ortalaması.
    a,b,c=p[f].transpose(1,0,2)
    u,v,w=uv[f].transpose(1,0,2)
    s,t=v-u,w-u
    area=s[:,0]*t[:,1]-s[:,1]*t[:,0]
    kontrol(np.min(abs(area))>1.e-14,isim+' UV alanı sıfır.')
    n=np.cross(b-a,c-a)
    tang=(t[:,1,None]*(b-a)-s[:,1,None]*(c-a))/area[:,None]
    tanb=(s[:,0,None]*(c-a)-t[:,0,None]*(b-a))/area[:,None]
    def topla(z):
        out=np.zeros_like(p)
        for k in range(3): np.add.at(out,f[:,k],z)
        return out
    tn=birim(topla(n));tg=topla(tang*norm(n)[:,None])
    tg=birim(tg-tn*(tn*tg).sum(1)[:,None])
    sig=np.where((np.cross(tn,tg)*topla(tanb)).sum(1)<0,-1.,1.)
    return Ag(isim,p,tn,uv,np.column_stack((tg,sig)),f)
