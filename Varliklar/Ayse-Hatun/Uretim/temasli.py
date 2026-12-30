"""Sabitlenmiş klipte temas anlarını ve döngüde kalça hızının sürekliliğini dengele."""
import numpy as np
from scipy.sparse import diags,eye
from scipy.sparse.linalg import spsolve

def soles(p,inds,w,names):
    h=np.ptp(p[:,1])
    out=[]
    for s in ('L','R'):
        active=np.array([n.startswith(s+'_') and n[2:].startswith(('Toe','Foot','Calf')) for n in names])
        mask=(active[inds]*w).sum(1)>.60
        out.append(np.flatnonzero(mask & (p[:,1]<.062*h+p[:,1].min())))
    return out
def solve(t,feet,pace,run=False):
    # Tabanın havada olduğu aralıklar, koşudaki iki basış arasında eğriyi
    # yumuşatmak içindir. Zeminde sağ ve sol ayak ayrı değerlendirilir.
    n=len(t)-1
    dt=np.diff(t).astype('f8')
    v=[];confidence=[]
    for f in feet:
        mid=np.maximum(f[1:,:,1],f[:-1,:,1])
        closest=mid.min(1)
        support=np.exp(-np.maximum(0,closest-.001)/.004)
        support[closest>.016]=0.
        a=np.exp(-(mid-closest[:,None])/.0045)
        a/=a.sum(1,keepdims=True)
        v.append(np.einsum('fr,frk->fk',a,np.diff(f,axis=0))[:,[0,2]])
        confidence.append(support)
    v=np.array(v);confidence=np.array(confidence)
    D=diags([np.full(n,-1.),np.ones(n-1),np.ones(1)],[0,1,1-n],shape=(n,n),format="csc")
    curvature=D@D
    jerk=curvature@D
    c=confidence.sum(0)
    regularizer=curvature.T@curvature*(.135 if run else .38)+jerk.T@jerk*.019+eye(n)*.0025
    A=D.T@diags(c)@D+regularizer
    # Yürüme klibinin içe aktarılan hızına küçük bir düzeltme tanı.
    # Hareketsiz kliplere ileri hız ekleme.
    corrected=pace
    vector=np.einsum('st,stk->tk',confidence,v)
    rhs=D.T@(-vector)
    if pace>.25:
        col=D.T@(c*dt)
        weight=.018*np.dot(dt*dt,c)
        u=spsolve(A,np.column_stack([rhs,col]))
        den=np.dot(dt*dt,c)+weight-np.dot(col,u[:,2])
        val=(-np.dot(dt,vector[:,1])+pace*weight-np.dot(col,u[:,1]))/max(den,1e-9)
        corrected=round(float(np.clip(val,pace*.965,pace*1.035)),4)
    rhs[:,1]-=D.T@(c*dt)*corrected
    correction=spsolve(A.tocsc(),rhs)
    curve=correction*np.minimum(1,(.026 if run else .024)/max(1.e-7,np.linalg.norm(correction,axis=1).max()))
    # Yeni düzeltme bir karede kalçayı bağımsız sıçratamaz.
    step=(D@curve)
    acc=(D@step)
    limit=min(1,.013/max(1.e-8,np.linalg.norm(step,axis=1).max()),.006/max(1.e-8,np.linalg.norm(acc,axis=1).max()))
    curve*=limit
    value=np.column_stack((curve[:,0],np.zeros(n),curve[:,1]))
    return np.vstack((value,value[:1])),corrected

def apply(a,name,t,ch,speed):
    if name not in a.conf.get('plant_extra',[]) and (speed<.25 or name not in ('walk','run','greet_01')):return speed
    pose=a.arm.pose(ch)
    index=soles(a.pos,a.j,a.w,a.names)
    if any(len(mask)<10 for mask in index):return speed
    feet=[a.positions(pose,mask) for mask in index]
    move,corrected=solve(t,feet,speed,name=='run')
    if not np.isfinite(move).all():raise ValueError('Temas verisi')
    shift=np.einsum('fji,fj->fi',pose[:,a.base,:3,:3],move)
    ch[a.hip,'translation']+=shift
    print('Ek taban dengelemesi',name,round(np.linalg.norm(move,axis=1).max()*1000,2),'mm',flush=True)
    return corrected

def test(path):
    from yuzey import Data
    from olc import support
    d=Data(path)
    masks=soles(d.attr('POSITION'),d.attr('JOINTS_0'),d.attr('WEIGHTS_0'),[d.nodes[i]['name'] for i in d.joints])
    for c in d.doc['animations']:
        t,ch=d.readclip(c)
        pose=d.pose(ch)
        speed=c['extras']['strideSpeedMps']
        feet=[d.positions(pose,idx) for idx in masks]
        move,new=solve(t,feet,speed,c['name']=='run')
        def assess(vx,add):
            result=[]
            for f in feet:
                stat,item=support(f+add,t,vx)
                if item:result.append(item)
            time,delta=[np.concatenate(i) for i in zip(*result)]
            slide=np.linalg.norm(delta/time[:,None]+[0,vx],axis=1)*100
            return np.round([np.median(slide),np.average(slide,weights=time),np.percentile(slide,95)],2)
        print(path.stem,c['name'],speed,'>',new,'cm/sn',assess(speed,0),assess(new,move[:,None,:]),
              'en çok düzeltme',np.round(np.linalg.norm(move,axis=1).max()*1000,2),'mm',flush=True)
if __name__=='__main__':
    import sys
    from pathlib import Path
    for path in sys.argv[1:]:test(Path(path))

def level_soles(raw):
    """Tabanın örnekleme arasında kalan köşelerini dünya Y ekseninde düzelt."""
    from veri import Data,glb,mesh
    n=int.from_bytes(raw[12:16],'little')
    encoded=b'EXT_meshopt_compression' in raw[20:20+n]
    d=Data(raw)
    d.buf=memoryview(bytearray(d.buf))
    hip=d.keys['Hip']
    parent=d.parents[hip]
    p=d.attr('POSITION')
    subset=np.flatnonzero(p[:,1]<p[:,1].min()+.15*np.ptp(p[:,1]))
    count=0
    for clip in d.doc['animations']:
        t,ch=d.readclip(clip)
        pose=d.pose(ch)
        # Yerden kesilen bir adımı aşağı çekme. Yalnızca zemin altında
        # kalan anahtarları kaldır. Birinci ve son anahtar eşit kalsın.
        y=np.concatenate([d.positions(pose[i:i+20],subset)[:,:,1].min(1) for i in range(0,len(t),20)])
        shift=np.maximum(0,-y)
        shift[shift<.00002]=0.
        if not shift.any():continue
        if shift.max()>.003:raise ValueError('Taban konumunu elle inceleyin '+clip['name'])
        shift[0]=shift[-1]=max(shift[0],shift[-1])
        # Komşular çok az yükselerek düzeltilmiş örneğe yaklaşır.
        band=shift[:-1]
        soft=np.maximum.reduce([band,.38*np.roll(band,-1),.38*np.roll(band,1),.07*np.roll(band,-2),.07*np.roll(band,2)])
        shift=np.r_[soft,soft[0]]
        tracks=[c for c in clip['channels'] if c['target']==dict(node=hip,path='translation')]
        if len(tracks)!=1:raise ValueError('Kalça konum anahtarı')
        sampler=clip['samplers'][tracks[0]['sampler']]
        if not np.array_equal(t,d.acc(sampler['input'])[:,0]):raise ValueError('Kalça zamanları')
        a=d.acc(sampler['output'])
        if a.shape!=(len(t),3) or a.dtype!=np.float32:raise ValueError('Kalça veri türü')
        dy=np.zeros((len(t),3))
        dy[:,1]=shift
        a[:]+=np.linalg.solve(pose[:,parent,:3,:3],dy[:,:,None])[:,:,0]
        count+=int((shift>0).sum())
        print('Taban taraması',clip['name'],int((y<-.00002).sum()),'anahtar, en büyük yükseltme',round(shift.max()*1000,4),'mm',flush=True)
    if not count:return raw
    fixed=glb(d.doc,d.buf.tobytes())
    return mesh(fixed,True) if encoded else fixed
