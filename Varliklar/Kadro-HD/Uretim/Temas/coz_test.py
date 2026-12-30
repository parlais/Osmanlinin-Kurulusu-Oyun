#!/usr/bin/env python3
"""Kısıtlar, döngü dikişi, eksen işaretleri ve ara kareler için birim sınamaları."""
import unittest,sys,tempfile
from types import SimpleNamespace
from pathlib import Path
from unittest.mock import patch
import coz

TEMAS=Path(__file__).resolve().parent
if '--temas' in sys.argv:
    where=sys.argv.index('--temas')
    TEMAS=Path(sys.argv[where+1]).resolve()
    del sys.argv[where:where+2]
from coz import np, Rotation, hand_cuts, smooth, between, reconstruct, speeds

class Skeleton:
    keys={'L_Upperarm':1,'R_Upperarm':2}
    parents={1:0,2:0}
    def pose(self,ch):
        n=len(ch[0,'rotation'])
        p=np.tile(np.eye(4),(n,5,1,1))
        for i in range(3):p[:,i,:3,:3]=Rotation.from_quat(ch[i,'rotation']).as_matrix()
        p[:,0,:3,3]=[.1,1.,.23]
        for i,sign in ((1,1),(2,-1)):
            p[:,i,:3,3]=[.2*sign,.4,0]
            p[:,i]=p[:,0]@p[:,i]
            p[:,i+2,1,3]=-.48
            p[:,i+2]=p[:,i]@p[:,i+2]
        return p

class Tests(unittest.TestCase):
    def test_axis(self):
        d=Skeleton()
        angle=np.array([0.,4.,7.,5.,3.,1.,0.])
        ch={(i,'rotation'):Rotation.from_euler('x',(angle*(i+1))[:,None],degrees=True).as_quat() for i in range(3)}
        p=d.pose(ch)
        deg=np.c_[angle,angle*.6]
        result,world=reconstruct(d,ch,p,deg)
        self.assertIs(result[0,'rotation'],ch[0,'rotation'])
        for j,sign in ((0,1),(1,-1)):
            m=Rotation.from_euler('z',deg[:,j,None]*sign,degrees=True)
            root=p[:,1+j,:3,3]
            tip=p[:,3+j,:3,3]
            np.testing.assert_allclose(root,world[:,1+j,:3,3],atol=1e-7)
            np.testing.assert_allclose(root+m.apply(tip-root),world[:,3+j,:3,3],atol=1e-7)
        np.testing.assert_allclose(world[0],world[-1],atol=1e-7)

    def test_zero(self):
        np.testing.assert_array_equal(smooth(np.zeros(123),30,1.),np.zeros(123))

    def test_kkt(self):
        # Kısıtlı en küçük karelerde serbest noktalarda gradyan sıfır olmalı.
        low=np.zeros(161)
        low[[0,-1,4,19,66,108,115]]=[3,4,1,3,5,1,1]
        x=smooth(low,30,1)
        self.assertEqual(x[0],x[-1])
        self.assertGreaterEqual((x-low).min(),0.)
        y=x[:-1]
        grad=y.copy()
        for weight in (4**2,3**4,2.8**6):
            y=2*y-np.roll(y,-1)-np.roll(y,1)
            grad+=weight*y
        self.assertGreaterEqual(grad.min(),-1e-7)
        low[0]=max(low[0],low[-1])
        self.assertLess(np.max(abs(grad*(x[:-1]-low[:-1]))),1.e-6)
        self.assertLess(speeds(x,30)[0],22)
        ring=np.roll(low[:-1],37)
        v=smooth(np.r_[ring,ring[0]],30,1)
        np.testing.assert_allclose(v[:-1],np.roll(x[:-1],37),atol=1.e-6)

    def test_order(self):
        cut=np.zeros((7,12,12,11))
        cut[3,4,2,0]=.01
        cut[4,8,2,0]=.02
        cut[4,8,3,0]=.03
        cut[0,4,0,0]=.08
        cut[1,5,3,0]=.1
        answer=np.zeros((7,2));answer[3,0]=10;answer[4,1]=50
        np.testing.assert_allclose(hand_cuts(cut),answer)
        self.assertAlmostEqual(hand_cuts(cut,1)[1,0],100)

    def test_short_arc(self):
        r=Rotation.from_euler('z',np.array([[0.],[10.],[20.]]),degrees=True).as_quat()
        r[1]*=-1
        out=between({(0,'rotation'):r,(1,'translation'):np.array([[0,0,0],[2,0,0],[4,0,0]])})
        np.testing.assert_allclose(np.degrees(Rotation.from_quat(out[0,'rotation']).as_rotvec()[:,2]),[5.,15.],atol=1e-6)
        np.testing.assert_allclose(out[1,'translation'][:,0],[1.,3.])
    @unittest.skipUnless(TEMAS,'C++ denetimi için --temas klasörü gerekiyor')
    def test_predictor(self):
        # Her omuzun iskelesi ve her zamanın yüksekliği farklı. Giysi üçgenleri
        # gövde ile omuz arasında paylaşılan ağırlıklardan oluşur.
        sys.path.insert(0,str(TEMAS))
        import temas
        class Arm:
            nodes=[{}, {}, {}]
            keys={'L_Upperarm':1,'R_Upperarm':2}
            joints=[0,1,2]
            def matrices(self,p):
                transform=p[:,:,:3,:].copy()
                for i,sign in ((1,1),(2,-1)):
                    shift=[-.35*sign,0,0]
                    origin=transform[:,i,:,3]
                    origin+=np.einsum('nij,nj->ni',transform[:,i,:,:3],shift-origin)
                return transform
        a=object.__new__(temas.Detector)
        a.d=Arm()
        a.p=np.array([[.19,.05,-.23],[.19,.05,.23],[.19,.99,0],
                      [.475,.38,0],[.525,.38,0],[.50,.48,0]])
        a.p=np.vstack((a.p,a.p*[-1.,1.,1.]))
        a.f=np.arange(12,dtype=np.int32).reshape(-1,3)
        a.r=np.array([1,4,2,8],np.int32)
        a.w=np.tile([[.92,.08,0,0]]*3+[[0.,1.,0,0]]*3,(2,1))
        a.j=np.zeros((12,4),np.int32)
        a.j[:6,1]=1;a.j[6:,1]=2
        a.lib=temas.engine()
        a.handle=a.lib.start(len(a.p),len(a.f),a.p.ctypes.data,a.f.ctypes.data,a.r.ctypes.data)
        pose=np.tile(np.eye(4),(5,3,1,1))
        pose[:,1,0,3]=.17;pose[:,2,0,3]=-.18
        pose[:,1,1,3]=[.83,1.01,1.05,1.13,.97]
        pose[:,2,1,3]=[1.09,.9,1.12,1.05,.86]
        marker=SimpleNamespace(anatomical=lambda a,i:([3 if i==4 else 9],[]),
                               stratified=lambda a,ids,n:np.repeat(ids,n))
        def test(x):
            p=pose.copy()
            for j,sign in ((0,1),(1,-1)):
                p[:,j+1,:3,:3]=Rotation.from_euler('z',x[:,j,None]*sign,degrees=True).as_matrix()
            return hand_cuts(coz.observe(a,p))
        with a,patch.dict(sys.modules,{'rapor':marker}):
            initial=coz.observe(a,pose)
            self.assertTrue(np.all(hand_cuts(initial)>0))
            bound=coz.estimate(coz.build(TEMAS),a,pose,initial)
            self.assertTrue(np.all((bound>1)&(bound<10)),str(bound))
            self.assertTrue(np.all(test(bound+.003)==0),str(bound))
            self.assertTrue(np.all(test(bound-.02)>0),str(bound))

if __name__=='__main__':
    tempfile.tempdir=str(Path.cwd())
    unittest.main()
