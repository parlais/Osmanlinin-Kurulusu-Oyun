"""Kapalı ön yüzün örgüsünü özgün küfenin arka yüzeyinden yansıt."""
from scipy.ndimage import distance_transform_edt,map_coordinates
from temel import ATLAS,birim,np,kontrol
from kes import KAPAK

def oruntu(ag,pay=12):
    # Arka yüzün gerçek kabartı, normal ve örgü desenini +Z kapağa yansıt.
    # Orijinal doku adaları ve köşeler bu işlemde yer değiştirmez.
    x0,y0,x1,y1=KAPAK
    w,h=x1-x0+2*pay,y1-y0+2*pay
    p=ag.p
    cap=p[abs(p[:,2]-p[:,2].max())<1.e-7]
    lo,hi=cap.min(0),cap.max(0)
    xy=(p[:,:2]-lo[:2])/(hi[:2]-lo[:2])
    xy=xy*[x1-x0,-(y1-y0)]+[pay,h-pay]
    depth=np.full((h,w),np.inf)
    face=np.full((h,w),-1,np.int32)
    weights=np.zeros((h,w,3))
    for index,tri in enumerate(ag.f):
        pts=xy[tri]
        ax,ay=np.maximum(np.floor(pts.min(0)).astype(int),0)
        bx,by=np.minimum(np.ceil(pts.max(0)).astype(int),[w,h])
        if ax>=bx or ay>=by:continue
        v,u=np.mgrid[ay:by,ax:bx]+.5
        a,b,c=pts;d,e=b-a,c-a
        det=d[0]*e[1]-d[1]*e[0]
        if abs(det)<1.e-10:continue
        u-=a[0];v-=a[1]
        s=(e[1]*u-e[0]*v)/det
        t=(d[0]*v-d[1]*u)/det
        ww=np.stack([1-s-t,s,t],axis=2)
        z=ww@p[tri,2]
        part=np.s_[ay:by,ax:bx]
        update=(np.min(ww,axis=2)>=-1.e-9)&(z<depth[part])
        depth[part][update]=z[update]
        weights[part][update]=ww[update]
        face[part][update]=index
    proper=face>=0
    kontrol(proper.sum()>.78*w*h,'Yansıtma yüzeyi eksik.')
    near=distance_transform_edt(~proper,return_distances=False,return_indices=True)
    f=ag.f[face[proper]]
    interp=lambda v:np.einsum('ki,kij->kj',weights[proper],v[f])
    uv=interp(ag.u)*ATLAS-.5
    n=birim(interp(ag.n))
    tan=interp(ag.t)
    tangent=birim(tan[:,:3]-n*np.sum(tan[:,:3]*n,axis=1)[:,None])
    bitangent=np.cross(n,tangent)*np.sign(tan[:,3,None])
    def oku(img,kind):
        raw=np.column_stack([map_coordinates(img[:,:,k],uv[:,::-1].T,order=1,mode='grid-wrap',
                                              output=np.float32) for k in range(3)])
        if kind==2:
            vec=raw/127.5-1.
            world=tangent*vec[:,0,None]+bitangent*vec[:,1,None]+n*vec[:,2,None]
            world*=[1.,-1.,-1.]
            world[:,2]=np.maximum(.45,world[:,2])
            raw=127.5*(birim(world)+1.)
        out=np.zeros((h,w,3),np.uint8)
        out[proper]=np.clip(np.round(raw),0,255).astype(np.uint8)
        return out[near[0],near[1]]
    return oku
