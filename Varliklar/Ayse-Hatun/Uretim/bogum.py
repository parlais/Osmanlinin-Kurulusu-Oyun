"""Studio eklem eğrilerini, modelin kendi el düzlemine göre düzelt."""
from scipy.spatial.transform import Rotation
import numpy as np

DIGITS=('Index','Mid','Ring','Pinky')

def unit(v):
    size=np.linalg.norm(v)
    if not np.isfinite(size) or size<1.e-7:raise ValueError('Avuç ekseni belirlenemedi')
    return v/size

def bend(d,channels,settings,name):
    """MCP eklemlerinden geçen eksende bük. Bilek pozları ve klip uzunluğu sabit."""
    rest=d.pose()[0]
    out=channels.copy()
    thumbs={}
    for side in 'RL':
        parts=settings.get(side,{})
        if not parts:continue
        conf={**parts.get('all',{}),**parts.get(name,{})}
        if not conf:continue
        if conf.get('thumb'):thumbs[side]=conf['thumb']
        def point(label):return rest[d.keys[side+'_'+label],:3,3]
        axis=unit(point('Index1')-point('Pinky1'))
        if conf.get('axis')=='tip':axis=unit(point('Index3')-point('Pinky3'))
        sign=1. if side=='R' else -1.
        scale=float(conf.get('scale',1.))
        spread=float(conf.get('step',0.))
        mix=float(conf.get('mix',.5))
        extra=conf.get('angles',[0.]*4)
        if not (.1<=scale<=1.4 and -3<=spread<=9 and 0<=mix<=1 and
                len(extra)==4 and all(abs(float(v))<=15 for v in extra)):
            raise ValueError('Parmak hareketi sınırı')
        for k,part in enumerate(DIGITS):
            direction=unit(point(part+'3')-point(part+'1'))
            normal=unit(np.cross(direction,axis))
            tangent=unit(np.cross(normal,direction))
            flex=tangent if conf.get('axis')=='own' else axis
            for number in (1,2,3):
                ix=d.keys[side+'_'+part+str(number)]
                key=ix,'rotation'
                parent=Rotation.from_matrix(rest[d.parents[ix],:3,:3])
                base=Rotation.from_matrix(rest[ix,:3,:3])
                diff=(parent*Rotation.from_quat(out[key])*base.inv()).as_rotvec()
                curve=sign*(diff@tangent)
                if number>1:
                    # Uç eklemlerde yana kaçan hareketi aynı yöndeki
                    # bükülmeye kat, tek tek boğumların zamanlamasını koru.
                    curve=(1.-mix)*curve+mix*(diff@normal)
                v=(sign*scale*curve)[:,None]*flex
                if number==1:v+=np.radians((1.5-k)*spread+float(extra[k]))*normal
                q=(parent.inv()*Rotation.from_rotvec(v)*base).as_quat()
                q[(out[key]*q).sum(1)<0]*=-1.
                out[key]=q
    if thumbs:
        from bas_eklem import duzelt
        out=duzelt(d,out,thumbs)
    return out

def apply(raw,settings):
    """Yalnız yerel el dönüşlerini değiştir. Tam ve hafif ağlar HD kliplerini devralır."""
    from veri import Data,glb,mesh
    if not settings:return raw
    n=int.from_bytes(raw[12:16],'little')
    encoded=b'EXT_meshopt_compression' in raw[20:20+n]
    d=Data(raw)
    d.buf=memoryview(bytearray(d.buf))
    if set(settings)-{'R','L'}:raise ValueError('El yönü hatalı')
    for side,cfg in settings.items():
        if set(cfg)-{'all'}-{clip['name'] for clip in d.doc['animations']}:raise ValueError('Klip kodu')
    touched=0
    for clip in d.doc['animations']:
        t,ch=d.readclip(clip)
        updated=bend(d,ch,settings,clip['name'])
        for track in clip['channels']:
            key=track['target']['node'],track['target']['path']
            if updated[key] is ch[key]:continue
            name=d.nodes[key[0]]['name']
            if not name[2:].startswith(DIGITS+('Thumb',)) or key[1]!='rotation':
                raise ValueError('El dışına taşan işlem '+name)
            sampler=clip['samplers'][track['sampler']]
            q=d.acc(sampler['output'])
            angles=updated[key]
            if len(q)==1:
                if np.max(abs(angles-angles[0]))>1.e-6:raise ValueError('Tek anahtarlı parmak eğrisi '+name)
                angles=angles[:1]
            elif not np.array_equal(t,d.acc(sampler['input'])[:,0]):raise ValueError('Parmak zamanları')
            if angles.shape!=q.shape or q.dtype!=np.float32 or not np.isfinite(angles).all():
                raise ValueError('Eklemin dönüş kanalı '+name)
            if (len(q)>1 and (np.min(np.sum(angles[1:]*angles[:-1],axis=1))<0 or
                             abs(angles[0]@angles[-1])<1.-1.e-6)):
                raise ValueError('Eklem sıçraması veya döngü '+name)
            q[:]=angles
            touched+=1
    if not touched:raise ValueError('Parmak ayarı uygulanmadı')
    data=glb(d.doc,d.buf.tobytes())
    return mesh(data,True) if encoded else data
