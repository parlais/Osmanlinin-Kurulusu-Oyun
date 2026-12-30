"""Dokumanın Tripo katını sağ önkolun kesitine göre açar. UV ve malzemeleri korur."""
from tak import Data, Rotation, np, glb, check, vector
from yuzey import Builder, unit


def frame(axis):
    e=unit(axis)
    k=unit(np.cross(e,[0.,1.,0.]))
    j=np.cross(k,e)
    frame=np.column_stack((e,j,k))
    check(abs(np.linalg.det(frame)-1)<1.e-6,'Kolun ekseni uygun değil.')
    return frame


def smooth(x):
    t=np.clip(x,0.,1.)
    return t*t*(3.-2.*t)


def fit(raw,cfg,elbow,wrist):
    settings=cfg['fit']
    step=frame(wrist-elbow)
    tilt=Rotation.from_euler('y',settings.get('weave',36.),degrees=True).as_matrix()
    offset=vector(settings.get('axis',[0,.35855,-.02246]))
    size=vector(settings.get('size',[.83,.87,.84]))
    inner,top,outer=vector(settings.get('open',[.031,.014,.033]))
    side,bias=vector([*settings.get('fall',[.012,-.008]),0])[:2]
    def shape(src):
        p=src.copy()
        if settings.get('separate',True):
            y,z=p[:,1],p[:,2]
            taper=smooth((-y-.016)/.031)*smooth((y+.205)/.073)
            p[:,2]+=sign*.035*taper*np.square(np.maximum(0,1-sign*z/.086))
        p*=size
        x,y,z=p.T
        # Kolun altına inildikçe esnemeyi kademeli olarak bırak.
        support=smooth((y+.164)/.141)
        drop=smooth((-y-.023)/.188)
        dz=np.tanh(z/.0135)*(.5*(inner+outer)+.5*(outer-inner)*np.tanh(z/.006))
        dy=top*np.tanh(y/.022)*np.exp(-np.square(z/.044))
        p[:,2]+=dz*support+side*drop
        p[:,1]+=dy*support
        p[:,0]+=bias*drop
        if 'shape' in settings:
            thin,gather,dip=vector(settings['shape'])
            p[:,2]*=1.-thin*smooth((np.abs(p[:,2])-.048)/.073)-gather*smooth((-y-.028)/.116)
            p[:,1]-=dip*smooth((y+.128)/.124)*smooth((np.abs(p[:,2])-.036)/.085)
        if 'fold' in settings:
            edge,fall=map(float,settings['fold'])
            p[:,2]-=edge*smooth(-p[:,2]/.039)*smooth(-x/.035)*smooth((-y-.048)/.044)*smooth((y+.164)/.047)
            p[:,2]+=fall*smooth(p[:,2]/.047)*smooth((-y-.058)/.146)
        if settings.get('hem'):
            # İç dikişin alt kenarını pervazın altına doğru hafifçe kıvır.
            rim=smooth((src[:,2]+.044)/.028)*smooth(-src[:,2]/.010)
            p[:,1]+=float(settings['hem'])*rim*smooth((-y-.043)/.037)*smooth((y+.156)/.052)
        return p

    a=Data(raw)
    pts=a.attr('POSITION').astype(float)@tilt.T-offset
    n=a.attr('NORMAL').astype(float)@tilt.T
    t=a.attr('TANGENT').astype(float)
    t[:,:3]=t[:,:3]@tilt.T
    uv=a.attr('TEXCOORD_0')
    f=a.acc(a.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
    if settings.get('separate',True):
        from astar import separate
        pts,n,t,uv,f=separate(pts,n,t,uv,f)
    sign=np.sign(pts[:,2]).copy()
    xyz=shape(pts)
    # Teğetler J ile, normaller ters devriğiyle dönüştürülür.
    eps=.00001
    jac=np.stack([(shape(pts+step)-shape(pts-step))/(2*eps) for step in eps*np.eye(3)],axis=2)
    elasticity=np.linalg.det(jac)
    check(elasticity.min()>.03,'Kumaş katında ters dönen bir yüz bulundu.')
    n=unit(np.einsum('bij,bi->bj',np.linalg.inv(jac),n))
    t[:,:3]=unit(np.einsum('bij,bj->bi',jac,t[:,:3]))
    b=Builder('Dokuma')
    b.geometry(xyz,n,uv,t,f)
    b.materials(a)
    lo,span=xyz.min(0),np.ptp(xyz,axis=0)
    at=elbow+(wrist-elbow)*settings.get('along',.64)+step@vector(settings.get('offset',[0.,.0,-.009]))
    cfg.update(at=at.tolist(),angles=Rotation.from_matrix(step).as_euler('xyz',degrees=True).tolist(),
               axis='y',metres=float(span[1]),pivot=(-lo/span).tolist())
    return glb(b.doc,bytes(b.data))
