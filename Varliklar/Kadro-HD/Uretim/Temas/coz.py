#!/usr/bin/env python3
"""HD GLB omuzlarına eklenecek derece eğrilerini hesaplar, GLB'ye yazmaz."""
from pathlib import Path
import argparse, ctypes as ct, hashlib, json, os, subprocess, sys, tempfile, time
for key in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS','NUMEXPR_NUM_THREADS'):
    os.environ[key]='1'
sys.dont_write_bytecode=True
HERE=Path(__file__).resolve().parent

import numpy as np
from scipy.linalg import circulant
from scipy.optimize import nnls
from scipy.spatial.transform import Rotation

SIDES=('L','R')
HANDS=(4,8)
SEARCH_LIMIT=20.
# Ellerin belde durduğu beklemelerde avuçlar kemerden ayrılmamalı.
WAIST={'K39':(2.5,8.5),'K40':(2.5,3.)}

def build(path):
    from derleyici import library
    lib=library(HERE/'arama.cpp',path)
    p=ct.c_void_p
    lib.estimate.argtypes=[ct.c_int]*2+[p]*3+[ct.c_int]*2+[p]*7+[ct.c_int,ct.c_double,p]
    lib.estimate.restype=None
    return lib

def hand_cuts(cut,offset=0):
    return cut[:,:,:,0][:,[4+offset,8+offset],1:4].sum(2)*1000

def observe(a,pose):
    return a.scan(a.d.matrices(pose))

def estimate(lib,a,pose,cut):
    active=np.ascontiguousarray((hand_cuts(cut)>0)|(hand_cuts(cut,1)>10),np.int32)
    need=np.zeros(active.shape)
    if not active.any():return need
    import rapor
    vertex=[]
    for i in HANDS:
        ids=rapor.anatomical(a,i)[0]
        if not len(ids):raise ValueError('El köşesi bulunamadı')
        vertex.append(rapor.stratified(a,ids,12))
    samples=np.ascontiguousarray(vertex,np.int32)
    pivots=np.ascontiguousarray(pose[:,:,:3,3][:,[a.d.keys[s+'_Upperarm'] for s in SIDES]],np.float64)
    if pivots.shape!=(len(pose),2,3) or active.shape!=(len(pose),2):raise ValueError('Omuz ve anahtar dizilimi')
    mats=np.ascontiguousarray(a.d.matrices(pose),np.float64)
    branches=np.zeros((2,len(a.d.joints)),np.int32)
    for j,s in enumerate(SIDES):
        branch=[a.d.keys[s+'_Upperarm']]
        for node in branch:branch.extend(a.d.nodes[node].get('children',[]))
        branches[j]=np.isin(a.d.joints,branch)
    lib.estimate(len(a.p),len(a.f),a.p.ctypes.data,a.f.ctypes.data,a.r.ctypes.data,len(pose),len(a.d.joints),
                 a.j.ctypes.data,a.w.ctypes.data,mats.ctypes.data,pivots.ctypes.data,active.ctypes.data,
                 samples.ctypes.data,branches.ctypes.data,samples.shape[1],SEARCH_LIMIT,need.ctypes.data)
    return need

def reconstruct(d,channels,pose,degrees):
    # Yalnız yerel Upperarm kanallarına yaz. Diğer yerel kanallara dokunma.
    ch=channels.copy()
    for j,s in enumerate(SIDES):
        if not np.any(degrees[:,j]):continue
        arm=d.keys[s+'_Upperarm']
        par=pose[:,d.parents[arm],:3,:3]
        z=Rotation.from_euler('z',degrees[:,j,None]*(1 if j==0 else -1),degrees=True).as_matrix()
        local=par.transpose(0,2,1)@z@pose[:,arm,:3,:3]
        q=channels[arm,'rotation'].copy()
        fixed=Rotation.from_matrix(local).as_quat()
        fixed*=np.where(np.sum(fixed*q,axis=1)<0,-1.,1.)[:,None]
        used=degrees[:,j]!=0
        q[used]=fixed[used].astype('<f4')
        ch[arm,'rotation']=q
    return ch,d.pose(ch)

def trajectory(d,pose,s,angle=None):
    arm=pose[:,d.keys[s+'_Upperarm'],:3,3]
    hand=pose[:,d.keys[s+'_Hand'],:3,3]
    v=hand-arm
    if angle is not None:
        v=Rotation.from_euler('z',angle[:,None]*(1 if s=='L' else -1),degrees=True).apply(v)
    return np.array([np.linalg.norm(np.diff(z,axis=0),axis=1).sum() for z in (v,arm+v)])

def speeds(x,hz):
    # Bir döngüde tekrarlı son anahtarı tek kere say.
    y=x[:-1]
    result=[]
    for _ in range(3):
        y=(np.roll(y,-1)-y)*hz
        result.append(float(np.max(abs(y))))
    return result

def smooth(lower,hz,scale):
    # Periyodik kısıtlı en küçük kareler. Açı, hız, ivme ve ivme değişimi için
    # karesel ceza. Kareköklü matrisin her sütunu bir öncekinin kaydırması.
    lo=lower[:-1].copy()
    lo[0]=max(lower[0],lower[-1])
    n=len(lo)
    if not np.any(lo):return np.zeros(n+1)
    freq=4*np.sin(np.pi*np.fft.rfftfreq(n))**2
    q=freq*(hz*scale/30)**2
    weights=1+4**2*q+3**4*q*q+2.8**6*q*q*q
    a=circulant(np.fft.irfft(np.sqrt(weights),n))
    extra,_=nnls(a,-a@lo,maxiter=max(10*n,1000))
    x=lo+extra
    return np.r_[x,x[0]]

def envelope(d,pose,t,side,need,cap):
    wave0=trajectory(d,pose,side)
    hz=1/np.median(np.diff(t))
    for factor in (1.,1.2,1.5,1.9,2.4,3.,4.,5.,6.):
        # Hız ve ivme sınırlarına ulaşana dek eğriyi genişlet.
        wave=smooth(need,hz,factor)
        wave=np.round(np.minimum(cap,wave),5)
        ratio=trajectory(d,pose,side,wave)/np.maximum(1e-12,wave0)
        vel,acc,jerk=speeds(wave,hz)
        if vel<22 and acc<155 and jerk<2200 and np.all((ratio>.88)|(wave0<.02)):return wave
    # Hiçbir eğri eşikleri geçemiyorsa tüm hareketi sabit bir açıklıkla koru.
    return np.full_like(need,round(float(min(need.max(),cap)),5))

def refine(a,channels,pose,deg,fail,cap):
    # İki omuz bir aradayken oluşan kesitleri tam ağ üzerinde daralt.
    ix=np.flatnonzero(fail.any(1))
    lo=deg[ix].copy()
    hi=np.minimum(cap,lo+.25)
    def test(x):
        _,p=reconstruct(a.d,{k:v[ix] for k,v in channels.items()},pose[ix],x)
        return hand_cuts(observe(a,p))>0
    bad=fail[ix]
    while bad.any():
        touched=test(hi)
        bad=bad&touched&(hi<cap)
        lo[bad]=hi[bad]
        hi=np.where(bad,np.minimum(cap,hi+1),hi)
    for _ in range(6):
        mid=(lo+hi)*.5
        touched=test(mid)
        lo=np.where(touched,mid,lo)
        hi=np.where(touched,hi,mid)
    return ix,np.minimum(cap,hi+.1)

def between(ch):
    # glTF LINEAR dönmelerinde orta değer normalize edilmiş kısa yay toplamıdır.
    out={}
    for k,x in ch.items():
        if k[1]=='rotation':
            x=x/np.linalg.norm(x,axis=1,keepdims=True)
            v=x[:-1]+np.where(((x[:-1]*x[1:]).sum(1)<0)[:,None],-x[1:],x[1:])
            out[k]=v/np.linalg.norm(v,axis=1,keepdims=True)
        else:
            out[k]=.5*(x[:-1]+x[1:])
    return out

def solve(a,lib,code,name,t,ch,pose,base,ara=True):
    bound=estimate(lib,a,pose,base)
    if np.any(bound<0):print(code,name,'Arama sınırı aşıldı',np.sum(bound<0,axis=0),flush=True)
    bound=np.where(bound<0,SEARCH_LIMIT,bound)
    cap=np.array(WAIST[code] if code in WAIST and name=='wait' else (SEARCH_LIMIT,SEARCH_LIMIT))
    lower=np.minimum(cap,np.where(bound>0,bound+.10,0))
    for turn in range(8):
        deg=np.column_stack([envelope(a.d,pose,t,s,lower[:,j],cap[j]) for j,s in enumerate(SIDES)])
        out,edited=reconstruct(a.d,ch,pose,deg)
        final=observe(a,edited) if np.any(deg) else base
        fail=(hand_cuts(final)>0)&(deg<cap-1e-4)
        half=None
        if fail.any():
            print(code,name,'Anahtar denetimi',turn+1,fail.sum(0),flush=True)
            ix,up=refine(a,ch,pose,deg,fail,cap)
            lower[ix]=np.where(fail[ix],np.maximum(lower[ix],up),lower[ix])
            continue
        if ara:
            c=between(out)
            mid=a.d.pose(c)
            half=hand_cuts(observe(a,mid))
            avg=.5*(deg[1:]+deg[:-1])
            bad=(half>0)&(avg<cap-1e-4)
            if bad.any():
                print(code,name,'Ara anahtar denetimi',turn+1,bad.sum(0),flush=True)
                ix,bump=refine(a,c,mid,np.zeros_like(avg),bad,cap)
                # Aynı değişimi iki gerçek anahtara taşı. Özgün zamanları koru.
                for k in (ix,ix+1):
                    up=np.minimum(cap,deg[k]+bump)
                    lower[k]=np.where(bad[ix],np.maximum(lower[k],up),lower[k])
                continue
        break
    else:
        raise ValueError(code+' '+name+' çözüm yinelenmesine rağmen artık kesit var')
    if np.any(deg[0]!=deg[-1]) or not np.isfinite(deg).all():
        raise ValueError('Geçersiz omuz eğrisi')
    if not (code in WAIST and name=='wait'):
        if np.any(hand_cuts(final)>0) or (half is not None and np.any(half>0)):
            print(code,name,'İnceleme gerekiyor, üst sınırda kesit kaldı',file=sys.stderr,flush=True)
    return deg,edited,final,bound,half

def validate_clip(d,clip,t,pose,ara):
    if len(t)<3 or not np.isfinite(t).all() or not np.all(np.diff(t)>0):
        raise ValueError('En az üç sıralı zaman gerekli')
    if not np.allclose(np.diff(t),np.median(np.diff(t)),atol=1.e-5,rtol=1.e-3):
        raise ValueError('Anahtarlar eşit zaman aralıklarında olmalı')
    if not np.isfinite(pose).all() or np.max(abs(pose[0]-pose[-1]))>1.e-4:
        raise ValueError('Kapanmayan hareket '+clip['name'])
    if ara and any(s.get('interpolation','LINEAR')!='LINEAR' for s in clip['samplers']):
        raise ValueError('Ara kareler için LINEAR örnekleme gerekli')
    for side in SIDES:
        arm=d.keys[side+'_Upperarm']
        q=pose[:,d.parents[arm],:3,:3]
        if not np.allclose(q.transpose(0,2,1)@q,np.eye(3),atol=1.e-5):
            raise ValueError('Omuz üstünde birim ölçek gerekiyor')
        tracks=[c for c in clip['channels'] if c['target']==dict(node=arm,path='rotation')]
        if len(tracks)!=1:raise ValueError('Her omuzda bir dönüş kanalı gerekli')
        sampler=clip['samplers'][tracks[0]['sampler']]
        if not np.array_equal(t,d.acc(sampler['input'])[:,0]):
            raise ValueError('Omuz dönüşü için bütün anahtarlar gerekli')

def output(path,value):
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(value,separators=(',',':'),allow_nan=False,ensure_ascii=False)+'\n')
    tmp.replace(path)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--repo',type=Path,default=Path.cwd())
    p.add_argument('--temas',type=Path,default=HERE)
    p.add_argument('--out',type=Path,default=Path.cwd())
    p.add_argument('--kod',nargs='+',default=['K31','K06','K38'])
    p.add_argument('--dosya',type=Path,help='Tek bir kod için kaynak animasyonlu HD GLB')
    p.add_argument('--bilek',type=Path,help='Aynı GLB için kusak.py --dene ile ölçülen bekleme pozu')
    p.add_argument('--anahtarla-sinirla',action='store_true',help='Sadece özgün zamanlarda tara, ara kareleri atla')
    args=p.parse_args()
    if (args.dosya or args.bilek) and len(args.kod)!=1:
        p.error('--dosya ve --bilek yalnız tek kodla çalışır')
    if any(len(code)!=3 or code[0]!='K' or not code[1:].isdecimal() for code in args.kod):
        p.error('K01 biçiminde kod gerekli')
    args.out.mkdir(parents=True,exist_ok=True)
    tempfile.tempdir=str(args.out.resolve())
    sys.path.insert(0,str(args.temas.resolve()))
    import temas
    v=temas.find_repo(args.repo)
    from veri import Data
    lib=build(args.temas)
    for code in args.kod:
        start=time.time()
        raw=(args.dosya or temas.model_path(v,code)).read_bytes()
        sha=hashlib.sha256(raw).hexdigest()
        print(code,'Kaynak',sha,flush=True)
        angles={}
        diagnostics={'kod':code,'sha256':sha,'klipler':{}}
        d=Data(raw)
        names=[clip['name'] for clip in d.doc.get('animations',[])]
        if not names or len(names)!=len(set(names)):raise ValueError('Benzersiz adlı animasyonlar gerekiyor')
        if args.bilek:
            trial=json.loads(args.bilek.read_bytes())
            if ('wait' not in names or trial.get('klip','wait')!='wait' or
                trial.get('sha256')!=sha or trial.get('kod')!=code):
                raise ValueError('Bilek ölçümü bu karaktere veya bekleme klibine ait değil')
            fitted=trial['ekDerece']
            if set(fitted)!={'L','R','L_wrist','R_wrist'} or not all(
                np.isfinite(x) and abs(x)<=25 for x in fitted.values()):
                raise ValueError('Omuz ve bilek açısı geçersiz')
        with temas.Detector(d) as a:
            for clip in d.doc['animations']:
                name=clip['name']
                t,ch=d.readclip(clip)
                pose=d.pose(ch)
                validate_clip(d,clip,t,pose,not args.anahtarla_sinirla)
                # Bu klipte eller kuşakta tutulur. Bağımsız kol açıklığı
                # aramak yerine iki bileği de içeren ölçümü kullan.
                if args.bilek and name=='wait':
                    angles[name]=fitted
                    diagnostics['klipler'][name]=dict(anahtar=len(t),kusak=trial)
                    print(code,name,'Ölçülmüş bekleme pozu',fitted,flush=True)
                    continue
                base=observe(a,pose)
                deg,edited,final,bound,half=solve(a,lib,code,name,t,ch,pose,base,not args.anahtarla_sinirla)
                angles[name]={s:deg[:,j].tolist() for j,s in enumerate(SIDES)}
                diagnostics['klipler'][name]=report(a,t,pose,base,deg,edited,final,bound)
                if half is not None:
                    diagnostics['klipler'][name]['ara']={'kare':len(half),'kesit':(half>0).sum(0).tolist()}
                print(code,name,len(t),'el',(hand_cuts(base)>0).sum(0),'→',(hand_cuts(final)>0).sum(0),'derece',deg.max(0),'sn',round(time.time()-start,1),flush=True)
                if np.any(bound):
                    for j,s in enumerate(SIDES):
                        print(s,diagnostics['klipler'][name]['taraf'][s],flush=True)
        output(args.out/(code+'.rapor.json'),diagnostics)
        output(args.out/(code+'.json'),angles)

def report(a,t,pose,base,deg,edited,final,bound):
    row={'anahtar':len(t),'sure':round(float(t[-1]-t[0]),4),'taraf':{}}
    for j,s in enumerate(SIDES):
        hz=1/np.median(np.diff(t))
        def counts(cut):
            return [(hand_cuts(cut,i)[:,j]>0).sum().item() for i in range(3)]
        motion=trajectory(a.d,edited,s)/np.maximum(1.e-12,trajectory(a.d,pose,s))
        row['taraf'][s]=dict(once=counts(base),sonra=counts(final),
            ustSinir=round(float(bound[:,j].max()),3),
            derece=np.round([deg[:,j].min(),deg[:,j].mean(),deg[:,j].max()],4).tolist(),
            hiz=np.round(speeds(deg[:,j],hz),2).tolist(),
            izYuzde=np.round(motion*100,1).tolist())
    return row

if __name__=='__main__':main()
