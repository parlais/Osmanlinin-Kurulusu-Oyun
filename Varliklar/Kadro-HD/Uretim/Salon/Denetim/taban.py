"""HD sürümlerinde boy, ayakkabı, kemik yönü ve istenirse klipteki taban kotu."""
from pathlib import Path
from hashlib import sha256
import sys, json, math
import numpy as np
from scipy.sparse import csr_matrix


def check(value,label):
    if not value:raise ValueError(label)

def heading(v):
    return round(math.degrees(math.atan2(-v[2],v[0])),4)

def measure(v,role,motion=False):
    if str(v/'Hareket') not in sys.path:sys.path.insert(0,str(v/'Hareket'))
    from veri import Data
    code=role['code']
    path=v/'Ayse-Hatun/GLB/Ayse-Hatun.glb' if code=='K31' else v/'Kadro-HD'/code/(code+'.glb')
    a=Data(path)
    bind=a.pose()
    xyz=a.positions(bind)[0]
    joints=a.attr('JOINTS_0')
    weights=a.attr('WEIGHTS_0')
    names=np.array([a.nodes[j]['name'] for j in a.joints])
    major=names[joints[np.arange(len(xyz)),weights.argmax(1)]]
    limbs=['Upperarm','Thigh','Eye']
    direction={k:heading(bind[0,a.keys['L_'+k],:3,3]-bind[0,a.keys['R_'+k],:3,3]) for k in limbs}
    feet=[]
    for side in ('L_','R_'):
        mask=np.isin(major,[side+'Foot',side+'ToeBase'])&(xyz[:,1]<.14)
        ids=np.flatnonzero(mask)
        check(len(ids)>50,code+' ayak etkisi')
        feet.append(ids)
    soles=[xyz[q] for q in feet]
    low=xyz.min(0);high=xyz.max(0)
    clips=a.doc['animations']
    check([k['name'] for k in clips]==role['clips'],code+' klipler')
    result=dict(boy=round(float(high[1]-low[1]),6),boy_hedef=role['height'],
        yatay_yaricap=round(float(np.max(np.linalg.norm(xyz[:,[0,2]],axis=1))),6),
        yatay_mm=((high+low)[[0,2]]*500).round(3).tolist(),
        taban_mm=round(float(low[1]*1000),4),ayak_mm=[round(float(p[:,1].min()*1000),4) for p in soles],
        yon_derece=direction,eklem=len(a.joints),sha256=sha256(path.read_bytes()).hexdigest())
    if motion:
        # Taban örneklerinin y bileşenini her anahtarda tam deri ağırlıklarıyla hesapla.
        # Sütun 4*j+k, j eklem matrisinin Y satırındaki k bileşenidir.
        use=np.concatenate(feet)
        pos=np.column_stack((a.attr('POSITION')[use],np.ones(len(use))))
        vals=weights[use,:,None]*pos[:,None,:]
        idx=4*joints[use].astype('i4')[:,:,None]+np.arange(4)
        sparse=csr_matrix((vals.ravel(),idx.ravel(),np.arange(0,vals.size+1,16)),
                          shape=(len(use),4*len(a.joints)))
        sparse.eliminate_zeros()
        result['klip']={}
        for clip in clips:
            times,channels=a.readclip(clip)
            pose=a.pose(channels)
            mats=a.matrices(pose)
            y=(sparse @ mats[:,:,1].reshape(len(pose),-1).T)*1000
            nearest=y.min(0)
            left=y[:len(feet[0])].min(0)
            right=y[len(feet[0]):].min(0)
            check(np.allclose(nearest,np.minimum(left,right)),'Ayak matrisi')
            check(np.allclose(y[:,0],a.positions(pose[:1],use)[0,:,1]*1000,atol=1.e-5),'Ten ağırlığı')
            result['klip'][clip['name']]=dict(anahtar=len(times),
                en_alt_mm=round(float(nearest.min()),3),
                en_yuksek_alt_mm=round(float(nearest.max()),3),
                iki_ayak_havada_6mm=int(np.sum(nearest>6)),
                zemin_alti_6mm=int(np.sum(nearest< -6)))
    return result,soles

if __name__=='__main__':
    V=Path(sys.argv[1])/'Varliklar'
    for p in json.loads((V/'Kadro-HD/kadro.json').read_bytes()):
        if p['code']=='K31' or (V/'Kadro-HD'/p['code']/'denetim.json').is_file():
            result,_=measure(V,p,True)
            print(p['code'],json.dumps(result),flush=True)
