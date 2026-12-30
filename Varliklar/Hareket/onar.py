"""Ayakkabıya bitişen mızrağı ayır, iki açıklığı kendi kenarlarıyla kapat."""
from veri import np


def repair(a):
    if a.key!='guard':
        return
    # K01 için mızrak ucundaki ince bağlantı. Yüz seçiminde UV kopyaları
    # aynı noktadır. Kapaklarda yüzey UV'leri, normal ve teğet korunur.
    if len(a.faces)!=11490:
        raise ValueError('K01 değişmiş, mızrak bağlantısını yeniden denetle.')
    x,y,z = a.pos.T
    shaft = (np.hypot(x+.269,z-(.151+.028*y))<.024)&(y<.066)
    mask = shaft[a.faces].any(1)
    cut = a.faces[mask]
    _,index = np.unique(a.pos.round(5),axis=0,return_inverse=True)
    index = index.ravel()
    edges = np.column_stack((cut.ravel(),np.roll(cut,-1,axis=1).ravel()))
    _,first,count = np.unique(np.sort(index[edges],axis=1),axis=0,return_index=True,return_counts=True)
    boundary = edges[first[count==1]]
    cap = []
    for top in (False,True):
        ring = boundary[(y[boundary[:,0]]>.069)==top]
        if len(ring)!=(10 if top else 15) or set(index[ring[:,0]])!=set(index[ring[:,1]]):
            raise ValueError('Mızrak kapak halkaları değişmiş')
        ids = ring[:,0]
        pt = a.pos[ids].mean(0)
        if top:
            pt[1] = .073
        else:
            pt[0] = -.261
        # Kapak merkezi aynı dokunun üstünde kalır. UV dikişlerini aşmak
        # yerine her üçgen için kendi kenarından bir renk örneği al.
        for l,r in ring:
            cap.append([l,r,len(a.pos)])
            a.pos = np.vstack([a.pos,pt])
            vec = np.cross(a.pos[r]-a.pos[l],pt-a.pos[l])
            vec /= np.linalg.norm(vec)
            a.norm = np.vstack([a.norm,vec])
            tangent = a.pos[r]-a.pos[l]
            a.tangent = np.vstack([a.tangent,np.r_[tangent/np.linalg.norm(tangent),1.]])
            a.uv = np.vstack([a.uv,.51*a.uv[l]+.49*a.uv[r]])
            a.j = np.vstack([a.j,a.j[l]])
            a.w = np.vstack([a.w,a.w[l]])
    f = np.vstack([a.faces[~mask],cap])
    kept,lookup = np.unique(f,return_inverse=True)
    a.faces = lookup.reshape(-1,3)
    for field in ('pos','norm','tangent','uv','j','w'):
        setattr(a,field,getattr(a,field)[kept])
