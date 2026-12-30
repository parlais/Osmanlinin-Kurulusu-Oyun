"""Tezgâh pozunda üç yönden örnekleme ile eşya ve gövde kesişimlerini ölç."""
from argparse import ArgumentParser
from pathlib import Path
from tak import Data, np, check, source
from temas import intervals
from sergi import build
import json

def faces(data,slot,pose=None):
    mat=data.pose()[0] if pose is None else pose
    node=next(i for i,v in enumerate(data.nodes) if v.get('mesh')==slot)
    m=data.doc['meshes'][slot]['primitives'][0]
    if 'JOINTS_0' in m['attributes']:
        p=data.positions(mat[None])[0]
    else:
        p=data.acc(m['attributes']['POSITION']) @ mat[node,:3,:3].T+mat[node,:3,3]
    return p,data.acc(m['indices']).reshape(-1,3)

def crop(obj,lo,hi):
    points,indices=obj
    bits=np.array([1,4,16],np.int32)
    labels=((points<lo)*bits+(points>hi)*bits*2).sum(1)
    return points[indices[(labels[indices[:,0]]&labels[indices[:,1]]&labels[indices[:,2]])==0]]

def overlap(fixed,prop,axis=2,step=.002):
    p,f=prop
    m=[(axis+1)%3,(axis+2)%3,axis]
    low,high=p.min(0),p.max(0)
    origin=low[m]+step*.375
    nx,ny=np.ceil((high[m]-origin)[:2]/step).astype(int)
    lo=low.copy();hi=high.copy();lo[axis]=-1.e6;hi[axis]=1.e6
    a,al,ah,odd1=intervals(crop(fixed,lo,hi)[:,:,m],origin,step,nx,ny)
    b,bl,bh,odd2=intervals(p[f][:,:,m],origin,step,nx,ny)
    lens=np.bincount(a,minlength=nx*ny)
    starts=lens.cumsum()-lens
    matched=lens[b]
    j=np.repeat(np.arange(len(b)),matched)
    i=starts[b[j]]+np.arange(len(j))-(matched.cumsum()-matched)[j]
    thickness=np.maximum(0,np.minimum(ah[i],bh[j])-np.maximum(al[i],bl[j]))
    gap=np.minimum(ah[i]-bl[j],bh[j]-al[i])
    location=None
    if thickness.sum()>0:
        l=thickness.argmax()
        z=(min(ah[i[l]],bh[j[l]])+max(al[i[l]],bl[j[l]]))*.5
        uv=origin[:2]+np.array([a[i[l]]%nx,a[i[l]]//nx])*step
        location=(np.r_[uv,z][np.argsort(m)]*1e3).round(2).tolist()
    return dict(axis='XYZ'[axis],volume_cm3=round(float(thickness.sum()*step*step*1.e6),4),
                max_mm=round(float(thickness.max(initial=0)*1e3),3),max_at_mm=location,
                gap_mm=round(float(-gap.max(initial=-2)*1.e3),3) if len(gap) else None,
                bad_body=odd1,bad_prop=odd2,rays=int(nx*ny))

def summary(data,step=.002):
    body,bag,cloth=[faces(data,n) for n in range(3)]
    result={}
    for a,b,label in [(body,bag,'kese'),(body,cloth,'kumas'),(cloth,bag,'birlikte')]:
        rows=[overlap(a,b,n,step) for n in range(3)]
        result[label]=dict(step_mm=step*1000,median_cm3=float(np.median([v['volume_cm3'] for v in rows])),samples=rows)
    return result

if __name__=='__main__':
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('file',type=Path)
    ap.add_argument('--ayar',type=Path)
    ap.add_argument('--mm',type=float,default=2.)
    args=ap.parse_args()
    check(.5<=args.mm<=10,'Örnekleme aralığı 0,5 ile 10 mm olmalı.')
    if args.ayar:
        raw,info=build(Data(args.file),json.loads(args.ayar.read_bytes()),args.ayar.parent)
        d=Data(raw)
    else:
        d=Data(args.file)
    print(json.dumps(summary(d,args.mm*.001),indent=2,ensure_ascii=False))
