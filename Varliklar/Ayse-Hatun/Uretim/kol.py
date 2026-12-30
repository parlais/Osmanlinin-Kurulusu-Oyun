"""Kol ve gövde kesişimlerini izlenen yüzey konumlarıyla azalt."""
from yuzey import np, Rotation
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from veri import skin
from scipy.spatial import cKDTree
from bagla import quat

def samples(a):
    key=np.array([s.startswith(('L_','R_')) and s[2:].startswith(('Hand','Forearm','Thumb','Index','Mid','Pinky','Ring','Upperarm')) for s in a.names])
    influence=np.sum(key[a.j]*a.w,axis=1)
    h=a.height
    x,y,z=(a.pos/h).T
    def subset(mask,voxel):
        indices=np.where(mask)[0]
        _,q=np.unique(np.rint(a.pos[indices]/voxel),axis=0,return_index=True)
        return indices[q]
    return [subset((influence<.015)&(sign*x>.055)&(y>.257)&(y<.744),.009)
          for sign in (-1,1)]+[subset((influence>.92)&(sign*x>.143)&(y<.607),.0065) for sign in (-1,1)]
def widen(a,verbose=True):
    selections=samples(a)
    if any(len(q)<10 for q in selections):return
    base=np.cumsum([0]+list(map(len,selections)))
    indices=np.concatenate(selections)
    gap=a.conf.get('clearance',.013)
    for name,(t,ch,_) in a.motion.items():
        pose=a.arm.pose(ch)
        # Kahramanın sağından ve solundan giysinin dış duvarını ölç.
        ix=np.unique(np.r_[np.arange(0,len(t)-1,2),len(t)-2])
        add=np.zeros((2,len(t)-1));peak=[]
        for first in range(0,len(ix),36):
            ii=ix[first:first+36]
            points=a.positions(pose[ii],indices)
            for q,k in enumerate(ii):
                for side,sign in enumerate((-1,1)):
                    shoulder=pose[k,a.arm.keys[('R_' if side==0 else 'L_')+'Upperarm'],:3,3]
                    wrist=pose[k,a.arm.keys[('R_' if side==0 else 'L_')+'Hand'],:3,3]
                    if wrist[1]>shoulder[1]-.235:continue
                    torso=points[q,base[side]:base[side+1]]
                    palm=points[q,base[side+2]:base[side+3]]
                    # Gövdeye bakan, kol içindeki noktaları kullan.
                    palm=palm[palm[:,1]<shoulder[1]-.23]
                    if not len(palm):continue
                    low,high=torso[:,1:].min(0),torso[:,1:].max(0)
                    palm=palm[((palm[:,1:]>low-.018)&(palm[:,1:]<high+.018)).all(1)]
                    if not len(palm):continue
                    dist,near=cKDTree(torso[:,1:]).query(palm[:,1:],k=3,distance_upper_bound=.018)
                    hand,c=np.nonzero(np.isfinite(dist))
                    if not len(hand):continue
                    dx=sign*(palm[hand,0]-torso[near[hand,c],0])
                    estimate=(gap-dx-.32*dist[hand,c])/np.maximum(.21,shoulder[1]-palm[hand,1])
                    add[side,k]=np.clip(np.percentile(estimate,99.2)*a.conf.get('margin',.78),0,.211)
        for side,sign in enumerate((-1,1)):
            arm=a.arm.keys['R_Upperarm' if side==0 else 'L_Upperarm']
            parent=pose[:,a.arm.parents[arm],:3,:3]
            wave=np.interp(t[:-1],t[ix],add[side,ix],period=t[-1])
            wave=gaussian_filter1d(maximum_filter1d(wave,9,mode='wrap'),2.42,mode='wrap')
            peak.append(round(float(np.degrees(wave.max())),2))
            if wave.max()<.002:continue
            post=Rotation.from_euler('z',sign*np.r_[wave,wave[0]][:,None]).as_matrix()
            ch[arm,'rotation']=quat(Rotation.from_matrix(parent.transpose(0,2,1)@post@pose[:,arm,:3,:3]).as_quat())
        if verbose:print('Önkol ve giysi için ek açıklık',name,peak,flush=True)

def arm_space(raw,options):
    """Ölçülen anahtarlarda üst kolu ve gerekirse önkolu dünya Z ekseninde aç.

    Dönüş değişikliği iskelet üzerindedir. Yüzey, ağırlıklar, renk, doku,
    basışlar ve kliplerin zaman örnekleri önceki haliyle alınır.
    """
    if not options:return raw
    from veri import Data,glb,mesh
    n=int.from_bytes(raw[12:16],'little')
    encoded=b'EXT_meshopt_compression' in raw[20:20+n]
    d=Data(raw)
    d.buf=memoryview(bytearray(d.buf))
    if set(options)-{a['name'] for a in d.doc['animations']}:raise ValueError('Olmayan hareket')
    count=0
    for clip in d.doc['animations']:
        settings=options.get(clip['name'],{})
        if not settings:continue
        targets=('L','R','L_forearm','R_forearm','L_wrist','R_wrist')
        if set(settings)-set(targets):raise ValueError('Omuz, önkol veya bilek tarafı')
        t,ch=d.readclip(clip)
        pose=d.pose(ch)
        for key in targets:
            if key not in settings:continue
            side=key[0]
            wrist=key.endswith('_wrist')
            forearm=key.endswith('_forearm')
            angle=np.asarray(settings[key],dtype=np.float64)
            if angle.ndim==0:angle=np.full(t.shape,float(angle))
            if angle.shape!=t.shape or not np.isfinite(angle).all() or abs(angle[0]-angle[-1])>1e-5:
                raise ValueError('Omuz ölçümü, örnek sayısı veya döngü '+clip['name'])
            if np.max(abs(angle))>25:raise ValueError('Omuz ayarının elle incelenmesi gerekiyor.')
            if np.max(abs(angle))<1.e-7:continue
            if wrist or forearm:
                # Her eklem önce uygulanan düzeltmeleri izler.
                pose=d.pose(ch)
            j=d.keys[side+('_Hand' if wrist else '_Forearm' if forearm else '_Upperarm')]
            tracks=[c for c in clip['channels'] if c['target']==dict(node=j,path='rotation')]
            if len(tracks)!=1:raise ValueError('Üst kol kanalı')
            sampler=clip['samplers'][tracks[0]['sampler']]
            if not np.array_equal(t,d.acc(sampler['input'])[:,0]):raise ValueError('Üst kol zamanları')
            q=d.acc(sampler['output'])
            if q.shape!=(len(t),4) or q.dtype!=np.float32:raise ValueError('Dönüş kanalı türü')
            parent=pose[:,d.parents[j],:3,:3]
            sign=1. if (side=='L' or wrist) else -1.
            rot=Rotation.from_euler(('y' if wrist else 'z'),sign*angle[:,None],degrees=True).as_matrix()
            corrected=quat(Rotation.from_matrix(parent.transpose(0,2,1)@rot@pose[:,j,:3,:3]).as_quat())
            corrected*=(np.sum(corrected*q,axis=1)<0)[:,None]*(-2)+1
            if np.min(np.sum(corrected[1:]*corrected[:-1],axis=1))<0:
                raise ValueError('Kol dönüşünde sıçrama')
            used=angle!=0
            q[used]=corrected[used]
            ch[j,'rotation']=q.astype(float)
            count+=int(used.sum())
    if not count:return raw
    out=glb(d.doc,d.buf.tobytes())
    result=mesh(out,True) if encoded else out
    check=Data(result)
    for key in ('POSITION','WEIGHTS_0','JOINTS_0','NORMAL','TANGENT','TEXCOORD_0'):
        if not np.array_equal(check.attr(key),d.attr(key)):raise ValueError('Hareket ağındaki değişim '+key)
    for im in d.doc['images']:
        if check.block(im['bufferView'])!=d.block(im['bufferView']):raise ValueError('Malzeme değişti')
    return result
