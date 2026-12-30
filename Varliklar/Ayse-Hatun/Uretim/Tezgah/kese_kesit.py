"""K31 hareketli keseyi, son GLB içindeki iskelet ve kesenin gerçek yüzleriyle tara."""
from argparse import ArgumentParser
from hashlib import sha256
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import json
import sys

HERE=Path(__file__).resolve().parent
for base in [Path.cwd(),*HERE.parents]:
    if (base/'Varliklar/Hareket/veri.py').is_file():
        ASSETS=base/'Varliklar'
        sys.path.insert(0,str(ASSETS/'Hareket'))
        break
else:
    raise SystemExit("Oyun kökünde veya Varliklar altında çalıştırın.")
from veri import Data, np


def check(test,text):
    if not test:raise ValueError(text)


def detector(folder):
    # Bu klasörde de temas.py var. Kadro-HD motorunu açıkça dosya yoluyla yükle.
    src=folder/'temas.py'
    check(src.is_file() and (folder/'kesit.cpp').is_file(),'Kadro-HD Temas klasörünü --motor ile belirtin.')
    spec=spec_from_file_location('kadro_temasi',src)
    module=module_from_spec(spec)
    spec.loader.exec_module(module)
    check(module.ROLES==['bas','govde','bel','etek','L_el','L_onkol','L_dirsek',
                         'L_ustkol','R_el','R_onkol','R_dirsek','R_ustkol'],
          'Kadro bölgeleri değişmiş.')
    return module


def inspect(file,folder):
    raw=file.read_bytes()
    d=Data(raw)
    mod=detector(folder)
    # Dışarıdan yüklenen kesit motoru kendi yanındaki derleyici.py'yi kullanır.
    previous=sys.path.copy()
    try:
        sys.path.insert(0,str(folder.resolve()))
        lib=mod.engine()
    finally:
        sys.path[:]=previous
    check(len(d.doc['meshes'])==2 and len(d.doc['skins'])==1,'K31 keseli GLB gerekli.')
    names=[c['name'] for c in d.doc['animations']]
    check(sorted(names)==['greet_01','idle','run','walk'],'K31 hareketleri eksik veya değişmiş.')
    def mesh(i):
        q,=d.doc['meshes'][i]['primitives']
        check(q.get('mode',4)==4 and 'JOINTS_1' not in q['attributes'] and
              'targets' not in q,'Yalnız dört ağırlıklı üçgen ağ destekleniyor.')
        vertices=np.ascontiguousarray(d.acc(q['attributes']['POSITION']),np.float64)
        faces=np.ascontiguousarray(d.acc(q['indices']).reshape(-1,3),np.int32)
        check(vertices.shape[1]==3 and np.isfinite(vertices).all() and faces.min()>=0 and
              faces.max()<len(vertices),'Geçersiz yüzey.')
        return vertices,faces
    p0,f0=mesh(0)
    p1,f1=mesh(1)
    joint=np.ascontiguousarray(d.attr('JOINTS_0'),np.int32)
    weight=np.ascontiguousarray(d.attr('WEIGHTS_0'),np.float64)
    check(joint.shape==(len(p0),4) and weight.shape==joint.shape and joint.min()>=0
          and joint.max()<len(d.joints) and np.isfinite(weight).all() and weight.min()>=0
          and np.max(abs(weight.sum(1)-1))<1e-4,'Geçersiz iskelet.')
    _,rf=mod.roles(d,p0,f0,joint,weight)
    # Hedef 1 gövde, 2 sol kol, 3 sağ kol. Kaynak 4 torba, 5 kayış.
    arm=np.where(rf<4,1,np.where(rf<8,2,3))
    cutoff=p1[:,1].min()+.75*np.ptp(p1[:,1])
    bottom=p1[f1,1].min(1)<cutoff
    groups=np.ascontiguousarray(np.r_[arm,np.where(bottom,4,5)],np.int32)
    check(np.all(np.bincount(groups,minlength=6)[1:6]>0),'Bölge eksik.')
    # İki ağda ortak dikiş yok. Yerel kıvrım filtresini etkisiz kılmak
    # için eşyanın yerel orijini taşınır, dünya matrisinde geri alınır.
    delta=np.array([0.,-2.,0.])
    check((p1+delta)[:,1].max()<p0[:,1].min()-.1,'Yerel örgü ölçüsü değişmiş.')
    pts=np.ascontiguousarray(np.vstack([p0,p1+delta]),np.float64)
    faces=np.ascontiguousarray(np.vstack([f0,f1+len(p0)]),np.int32)
    ids=np.ascontiguousarray(np.vstack([joint,np.tile([len(d.joints),0,0,0],(len(p1),1))]),np.int32)
    w=np.ascontiguousarray(np.vstack([weight,np.tile([1.,0.,0.,0.],(len(p1),1))]),np.float64)
    node,=[k for k,x in enumerate(d.nodes) if x.get('mesh')==1]
    check(d.parents[d.keys['K31_Kese']]==d.keys['Waist'] and
          d.parents[d.parents[node]]==d.keys['K31_Kese'] and 'skin' not in d.nodes[node],
          'Kese veya kayış bağlantısı değişmiş.')
    h=lib.start(len(pts),len(faces),pts.ctypes.data,faces.ctypes.data,groups.ctypes.data)
    out={}
    try:
        for clip in [None]+d.doc['animations']:
            if clip is None:
                name='bind';t=np.array([0]);pose=d.pose()
            else:
                name=clip['name'];t,c=d.readclip(clip);pose=d.pose(c)
                all_t=np.unique(np.concatenate([d.acc(s['input'])[:,0] for s in clip['samplers']]))
                check(np.array_equal(t,all_t),'Farklı zamanlı kanallar var. Tüm anahtarlar okunamadı.')
                check((d.keys['K31_Kese'],'translation') in c,'Kese kanalı eksik.')
            m=d.matrices(pose)
            pp=pose[:,node,:3,:].copy()
            pp[:,:,3]-=pp[:,:,:3]@delta
            m=np.ascontiguousarray(np.concatenate([m,pp[:,None]],axis=1),np.float64)
            check(np.isfinite(m).all() and m.shape==(len(t),len(d.joints)+1,3,4),'Geçersiz dönüşüm.')
            b=np.zeros((len(t),12,12,11),np.float64)
            lib.scan(h,len(t),len(d.joints)+1,ids.ctypes.data,w.ctypes.data,m.ctypes.data,b.ctypes.data)
            check(not np.any(b[:,:,:,2]),'Yerel kıvrım filtresi etkin kaldı.')
            low=b[:,4,1:4,1].sum(1)
            arms=b[:,4:6,2:4,1].sum((1,2))
            strap=b[:,5,1,1]
            out[name]=dict(keys=len(t),bagMaxPairs=int(low.max()),armMaxPairs=int(arms.max()),
                           strapTorsoKeys=int((strap>0).sum()),
                           reviewSeconds=np.round(t[(low>0)|(arms>0)|(strap==0)],5).tolist())
    finally:lib.finish(h)
    return dict(sha256=sha256(raw).hexdigest(),clips=out)


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('glb',type=Path)
    parser.add_argument('--motor',type=Path,default=ASSETS/'Kadro-HD/Uretim/Temas')
    args=parser.parse_args()
    report=inspect(args.glb,args.motor)
    print(json.dumps(report,indent=2,allow_nan=False))
    if any(c['reviewSeconds'] for c in report['clips'].values()):sys.exit(1)
