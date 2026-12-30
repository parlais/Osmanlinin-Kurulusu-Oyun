"""Düzlem geçişi, sonlu çizgi, dikiş, iç taraf ve döngü süresi için küçük testler."""
from rapor import np, windows, ROLES
from temas import engine

def trial(p,f,roles,offsets,indices=()):
    lib=engine()
    p=np.ascontiguousarray(p,np.float64)
    f=np.ascontiguousarray(f,np.int32)
    roles=np.ascontiguousarray(roles,np.int32)
    joints=np.zeros((len(p),4),np.int32)
    joints[3:,0]=1
    weights=np.zeros_like(joints,dtype=np.float64)
    weights[:,0]=1.
    mats=np.tile(np.eye(4,dtype=np.float64)[:3],(len(offsets),2,1,1))
    mats[:,1,:,3]=offsets
    result=np.empty((len(offsets),len(ROLES),len(ROLES),11),np.float64)
    ids=np.ascontiguousarray(indices,np.int32)
    probe=np.empty((len(ids),10),np.float64)
    ptr=lib.start(len(p),len(f),p.ctypes.data,f.ctypes.data,roles.ctypes.data)
    try:
        lib.scan(ptr,len(offsets),2,joints.ctypes.data,weights.ctypes.data,mats.ctypes.data,
                 result.ctypes.data)
        if len(ids):
            lib.depth(ptr,joints.ctypes.data,weights.ctypes.data,mats.ctypes.data,0,len(ids),
                      ids.ctypes.data,probe.ctypes.data)
    finally:
        lib.finish(ptr)
    assert np.isfinite(result).all() and np.isfinite(probe).all()
    return result,probe

def cuts():
    # z=0 düzlemindeki gövde ve x=0 düzlemine taşınacak el.
    body=np.array([[-.1,-.1,0.],[.1,-.1,0.],[0.,.1,0.]])
    arm=np.array([[0.,-.05,-.1],[0.,-.05,.1],[0.,.15,0.]])
    f=[[0,1,2],[3,4,5]]
    def total(a,shift,moves,faces=f):
        points=np.vstack([body,a+[shift,0,0]])
        result,_=trial(points,faces,[1,4],moves)
        return result[:,4,1]
    row=total(arm,.3,[[0,0,0],[-.3,0,0],[-.3,.15,0],[-.3,.15001,0],[-.3,0,.1]])
    np.testing.assert_allclose(row[:,0],[0,.15,0,0,0],atol=1e-9)
    np.testing.assert_allclose(row[1,4:7],[0,.025,0],atol=1e-9)
    np.testing.assert_allclose(total(arm,.3,[[-.3,0,0]],[f[0][::-1],f[1][::-1]])[0,0],.15,atol=1e-9)
    # 10 mm içindeki malzeme komşuluğu yalnız 'yerel' sayacına gitmeli.
    np.testing.assert_allclose(total(arm,.01,[[-.01,0,0]])[0,:3],[0,0,.15],atol=1e-9)
    assert total(body,.3,[[-.3,0,0]])[0,0]==0 # eş düzlemler
    assert total(body,.3,[[-.3,0,.000001]])[0,0]==0 # 0,001 mm açıklık

def cube():
    # Dışa dönük 20 cm'lik küp, 25 mm içeride ve dışarıda iki sonda.
    p=np.array([[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
                [-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],
                [.75,.12,-.11],[1.25,.12,-.11]])*.1
    f=[[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[2,3,7],[2,7,6],
       [0,4,7],[0,7,3],[1,2,6],[1,6,5]]
    _,v=trial(p,f,[1]*len(f),[[0,0,0]],[8,9])
    np.testing.assert_allclose(v[:,0],[.025,.025],atol=1e-9)
    np.testing.assert_allclose(v[:,1],[1,-1],atol=1e-9)
    np.testing.assert_array_equal(v[:,2],[5,0])

def duration():
    t=np.arange(7)/10
    case=windows(t,np.array([1,1,0,1,0,1,1],bool))
    assert case['enUzunSn']==.2 and case['toplamSn']==.2
    case=windows(t,np.ones(len(t),bool))
    assert case['enUzunSn']==.6 and case['toplamSn']==.6
    case=windows(t,np.zeros(len(t),bool))
    assert case['enUzunSn']==0 and case['toplamSn']==0

if __name__=='__main__':
    cuts()
    cube()
    duration()
    print('Geçiş, yakınlık, tek nokta, yerel kat, ters sıra, ışın ve döngü sınamaları geçti.')
