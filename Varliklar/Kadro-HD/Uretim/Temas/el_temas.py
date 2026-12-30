"""İki elde gerçek yüzey kesişimlerini ölç. Kaynak GLB ve hareketler korunur.

python3 -B el_temas.py K29
python3 -B el_temas.py K29 --eski kaynak.glb --yeni aday.glb --cikti rapor.json
python3 -B el_temas.py --hepsi --cikti eller.json
Python'dan d bir veri.Data örneği, arrays = (p,n,t,u,f,j,w) veya (p,f,j,w).
  a = Tarama(d, arrays)
  once = a.denetle()
  sonra = a.denetle(j, w)
Yalnız bağ ağırlıkları değişiyorsa aynı Tarama nesnesini kullanın. Geometri
değişirse aynı iskeletle yeni Tarama(d, arrays) oluşturun. Uzunluklar mm.
"""
from pathlib import Path
import argparse,ctypes as ct,hashlib,json,os,sys,tempfile
from functools import lru_cache
if __name__=='__main__':
    os.nice(max(0,8-os.nice(0)))
    if hasattr(os,'sched_getaffinity'):
        os.sched_setaffinity(0,{min(os.sched_getaffinity(0))})
    for key in ('OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','OMP_NUM_THREADS','NUMEXPR_NUM_THREADS'):
        os.environ[key]='1'
    sys.dont_write_bytecode=True
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.optimize import linear_sum_assignment
P=Path(__file__).resolve().parent
V=P.parents[2]
T=V/'Kadro-HD/Uretim/Temas'
for directory in (V/'Hareket',T):
    if str(directory) not in sys.path:sys.path.append(str(directory))
from veri import Data
NAMES=('Hand','Thumb','Index','Mid','Ring','Pinky')
PAIRS=tuple((a,b) for i,a in enumerate(NAMES) for b in NAMES[i:])

def model_path(k):
    return V/('Ayse-Hatun/GLB/Ayse-Hatun.glb' if k=='K31' else f'Kadro-HD/{k}/{k}.glb')

@lru_cache(maxsize=1)
def motor():
    from derleyici import library
    lib=library(P/'el_temas.cpp',T)
    i,ptr=ct.c_int,ct.c_void_p
    lib.inspect_hand.argtypes=[i,i]+[ptr]*5+[i,i,ptr,ptr]
    lib.inspect_hand.restype=None
    return lib

def components(d,arrays=None):
    if arrays is None:
        f=d.acc(d.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
        return d.attr('POSITION'),f,d.attr('JOINTS_0'),d.attr('WEIGHTS_0')
    if len(arrays)==7:
        p,n,t,u,f,j,w=arrays
        return p,f,j,w
    if len(arrays)==4:return arrays
    raise ValueError('p,n,t,u,f,j,w veya p,f,j,w dizileri gerekli')

def unit(x):
    return x/np.maximum(np.linalg.norm(x,axis=-1,keepdims=True),1.e-10)

def crop(p,f,wrist,knots,side):
    root=knots[:,0]
    ends=knots[:,2]
    axis=unit(ends[1:].mean(0)-wrist)
    across=root[1]-root[-1]+ends[1]-ends[-1]
    lateral=unit(across-axis*np.dot(axis,across))
    normal=np.cross(lateral,axis)*(1 if side=='R' else -1)
    initial=np.flatnonzero((np.abs(p-wrist)<[.25,.295,.195]).all(1))
    x,y,z=((p[initial]-wrist)@np.array([lateral,axis,normal]).T).T
    local=initial[(y>-.012)&(y<.27)&(abs(x)<.129)&(abs(z)<.115)]
    # UV ve normal dikişleri yalnız anatomik seçimin topolojisinde birleştir.
    welded,orig,index=np.unique(np.rint(p[local]*100000).astype(np.int32),axis=0,
                                return_index=True,return_inverse=True)
    index=index.ravel()
    inv=np.full(len(p),-1,np.int32);inv[local]=index
    sub=inv[f]
    pick=np.flatnonzero(np.all(sub>=0,axis=1))
    q=sub[pick]
    g=coo_matrix((np.ones(q.size,'b'),(q.ravel(),q[:,(1,2,0)].ravel())),
                 shape=(len(orig),len(orig)))
    _,labels=connected_components(g,directed=False)
    v=p[local[orig]]
    center=np.argmin(np.linalg.norm(v-ends[2],axis=1))
    hit=(labels[q[:,0]]==labels[center])
    if hit.sum()<100:raise ValueError(side+' el yüzeyi eksik')
    q=q[hit]
    # Hatalı kemik ağırlıkları, anatomik parmak etiketini etkilemez.
    # Uçlar bileğe göre boyuna yerel maksimumlar. Son boğum uzantısına ata.
    level=(v-wrist)@axis
    alive=np.zeros(len(v),bool);alive[q]=True
    a=q.ravel();b=q[:,(1,2,0)].ravel()
    alive[np.where(level[a]<level[b],a,b)]=False
    peak=np.flatnonzero(alive&(level>.055))
    extrap=ends+.92*(ends-knots[:,1])
    fallback=np.argmin(np.linalg.norm(v[np.unique(q)][None,:,:]-extrap[:,None,:],axis=2),axis=1)
    tip=v[np.unique(q)[fallback]].copy()
    if len(peak):
        cost=np.linalg.norm(extrap[:,None,:]-v[peak],axis=2)
        ids,neighbors=linear_sum_assignment(cost)
        valid=cost[ids,neighbors]<.042
        tip[ids[valid]]=v[peak[neighbors[valid]]]
    tips=np.round(tip*1000.,1)
    fid=pick[hit]
    vertices,tri=np.unique(f[fid],return_inverse=True)
    tri=np.ascontiguousarray(tri.reshape(-1,3),np.int32)
    coords=np.ascontiguousarray(p[vertices],np.float64)
    return vertices,coords,tri,tips

def classify(p,tri,knots,tips):
    # Elden parmağa geçişi boğum merkezleriyle belirle. Her üçgen tek
    # bölgeye aittir. 32 mm uç çevresi bunun yanında ayrı ölçülür.
    mid=p[tri].mean(1)
    dist=[]
    flag=np.zeros(len(tri),np.int32)
    for i,(bone,tip) in enumerate(zip(knots,tips)):
        pts=np.vstack([bone,tip*.001])
        pts[0]+=(.48 if i==0 else .08)*(bone[1]-bone[0])
        near=np.full(len(mid),np.inf)
        for a,b in zip(pts[:-1],pts[1:]):
            ab=b-a;q=mid-a
            t=np.clip((q@ab)/max(1.e-14,ab@ab),0.,1.)
            d=q-t[:,None]*ab
            near=np.minimum(near,np.einsum('ij,ij->i',d,d))
        near[(mid-pts[0])@unit(pts[1]-pts[0])<-.002]=np.inf
        dist.append(near)
        hit=np.linalg.norm(p*1000.-tip,axis=1)<32.
        flag|=hit[tri].any(1).astype(np.int32)<<(3+i)
    limits=np.array([.026,.022,.022,.022,.021])**2
    dist=np.array(dist).T
    dist[dist>limits]=np.inf
    role=dist.argmin(1)+1
    role[~np.isfinite(dist.min(1))]=0
    flag|=role.astype(np.int32)
    return flag

class Hand:
    def __init__(self,d,p,f,rest,side):
        bone=lambda name:rest[d.keys[side+'_'+name],:3,3]
        marks=np.array([[bone(name+str(i)) for i in (1,2,3)] for name in NAMES[1:]])
        self.ids,self.p,self.f,self.tips=crop(p,f,bone('Hand'),marks,side)
        self.flags=classify(self.p,self.f,marks,self.tips)
        self.side=side
    def scan(self,j,w,mats,lib):
        a=np.ascontiguousarray(j[self.ids],np.int32)
        b=np.ascontiguousarray(w[self.ids],np.float64)
        if (a.shape!=(len(self.p),4) or b.shape!=a.shape or a.min()<0 or a.max()>=mats.shape[1]
            or not np.isfinite(b).all() or b.min()<0 or abs(b.sum(1)-1).max()>1.e-4):
            raise ValueError(self.side+' elin kemik verisi geçersiz')
        out=np.zeros((len(mats),33,11),np.float64)
        ptr=lambda x:x.ctypes.data
        lib.inspect_hand(len(self.p),len(self.f),ptr(self.p),ptr(self.f),ptr(self.flags),
                         ptr(a),ptr(b),mats.shape[1],len(mats),ptr(mats),ptr(out))
        return out

def summarize(values,times,keys,detail=True):
    ids=np.flatnonzero(values[:,0]>0)
    if not len(ids):return None
    k=int(np.argmax(values[:,1]))
    result=dict(kare=len(ids),tepeKare=int(keys[k]),tepeSn=round(float(times[k]),4),
                tepeMm=round(float(values[k,1]),5),
                bagUzakligiMm=round(float(values[:,2].max()),4),
                uzakKare=int(np.count_nonzero(values[:,10])),
                konumMm=values[k,4:10].round(2).tolist())
    if detail:
        ix=np.flatnonzero(np.diff(ids)!=1)+1
        result['aralik']=[[int(keys[q[0]]),int(keys[q[-1]])] for q in np.split(ids,ix)]
    return result

def stats(out,times,keys,detail):
    def section(offset,names):
        rows={}
        for i,name in enumerate(names):
            v=summarize(out[:,offset+i],times,keys,detail)
            if v:rows[name]=v
        return rows
    return dict(anahtar=len(times),temasliKare=int(np.count_nonzero(out[:,32,0])),
                uzakKare=int(np.count_nonzero(out[:,32,10])),
                tepeMm=round(float(out[:,32,1].max()),5),
                cift=section(0,('-'.join(pair) for pair in PAIRS)),
                uc32=section(21,NAMES[1:]),bolge=section(26,NAMES))

class Tarama:
    """Aynı HD yüzeyindeki farklı ağırlık adaylarını tekrarlı ölç."""
    def __init__(self,d,arrays=None):
        self.d=d
        p,f,self.j,self.w=components(d,arrays)
        p=np.asarray(p,np.float64)
        f=np.asarray(f,np.int32)
        if (p.ndim!=2 or p.shape[1]!=3 or f.ndim!=2 or f.shape[1]!=3 or
            f.min()<0 or f.max()>=len(p) or not np.isfinite(p).all()):
            raise ValueError('Konum veya üçgen dizisi geçersiz')
        rest=d.pose()[0]
        self.hands={s:Hand(d,p,f,rest,s) for s in 'RL'}
        self.clips={}
        self.motor=motor()
    def motion(self,name):
        if name not in self.clips:
            if name=='bind':
                t=np.array([0.])
                m=self.d.matrices(self.d.pose())
            else:
                clip=next((c for c in self.d.doc['animations'] if c['name']==name),None)
                if not clip:raise ValueError('Bilinmeyen klip '+name)
                t,channels=self.d.readclip(clip)
                m=self.d.matrices(self.d.pose(channels))
            if m.shape!=(len(t),len(self.d.joints),3,4) or not np.isfinite(m).all():
                raise ValueError('Hareket matrisi geçersiz')
            self.clips[name]=(t,np.ascontiguousarray(m,np.float64))
        return self.clips[name]
    def denetle(self,j=None,w=None,*,eller='RL',klipler=None,adim=1,ayrinti=True):
        if (j is None)!=(w is None):raise ValueError('Hem j hem w gerekli')
        if j is None:j,w=self.j,self.w
        if int(adim)!=adim or adim<1:raise ValueError('Adım pozitif tam sayı olmalı')
        if klipler is None:klipler=['bind']+[c['name'] for c in self.d.doc['animations']]
        results={}
        for s in eller:
            hand=self.hands[s]
            row=results[s]=dict(ucMm=dict(zip(NAMES[1:],hand.tips.tolist())),
                                 ucgen=len(hand.f),klip={})
            for name in klipler:
                t,m=self.motion(name)
                keys=np.arange(len(t))[::adim]
                mats=m if adim==1 else np.ascontiguousarray(m[keys])
                out=hand.scan(j,w,mats,self.motor)
                row['klip'][name]=stats(out,t[keys],keys,ayrinti)
        return results

def denetle(d,arrays=None,**kwargs):
    return Tarama(d,arrays).denetle(**kwargs)

def target(base,k):
    if base is None:return model_path(k)
    if base.is_file():return base
    label='Ayse-Hatun.glb' if k=='K31' else k+'.glb'
    for f in [base/k/label,base/label,base/(k+'.glb'),base/k/(k+'.glb')]:
        if f.is_file():return f
    raise ValueError(str(base)+' içinde '+k+' bulunamadı')

def run(file,**opts):
    raw=file.read_bytes()
    d=Data(raw)
    return dict(sha256=hashlib.sha256(raw).hexdigest(),**denetle(d,**opts))

def summary(source):
    return ' '.join(s+' '+','.join(
        f"{name}={v['temasliKare']}/{v['anahtar']}" for name,v in source[s]['klip'].items())
        for s in ('R','L') if s in source)

def save(path,result):
    if path.suffix.lower()!='.json':raise ValueError('Çıktı JSON olmalı')
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f:
        f.write((json.dumps(result,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n').encode())
    os.replace(f.name,path)

def main():
    ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('kod',nargs='*')
    ap.add_argument('--hepsi',action='store_true')
    ap.add_argument('--eski',type=Path,help='Eski GLB veya kök dizin. Varsayılan depodaki HD gövde.')
    ap.add_argument('--yeni',type=Path,help='Yeni GLB veya kök dizin')
    ap.add_argument('--cikti',type=Path,help='Atomik yazılan JSON raporu')
    ap.add_argument('--adim',type=int,default=1,help='Anahtar adımı. Varsayılan tüm kareler.')
    ap.add_argument('--el',choices=['R','L','RL'],default='RL')
    ap.add_argument('--klip',nargs='+')
    ap.add_argument('--kisa',action='store_true',help='Anahtar aralıklarını atla')
    args=ap.parse_args()
    codes=[f'K{i:02d}' for i in range(1,43)]
    if bool(args.kod)==args.hepsi:ap.error('K01…K42 veya --hepsi gerekli')
    keys=codes if args.hepsi else args.kod
    if any(k not in codes for k in keys):ap.error('K01…K42 gerekli')
    if len(keys)>1 and any(f and f.is_file() for f in [args.eski,args.yeni]):
        ap.error('Birden çok kişi için kök dizin gerekli')
    opts=dict(adim=args.adim,eller=args.el,klipler=args.klip,ayrinti=not args.kisa)
    result=dict(adim=args.adim,kadro={})
    for k in keys:
        row=result['kadro'][k]={}
        for label,root in [('eski',args.eski),('yeni',args.yeni)]:
            if label=='yeni' and not root:continue
            file=target(root,k)
            if args.hepsi and not file.is_file():continue
            row[label]=run(file,**opts)
            print(k,label,summary(row[label]),flush=True)
        if args.cikti:save(args.cikti,result)
    if not args.cikti:print(json.dumps(result,ensure_ascii=False,allow_nan=False))

if __name__=='__main__':main()
