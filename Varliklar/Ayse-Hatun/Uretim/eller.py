"""Üçgenleri düzeltilen elleri HD ve yoğun ağda tek tanımdan kur.

İşaret yalnız yenilenmiş HD modelin extras alanında bulunur. Kaynaktaki
ham GLB ve dört klip sabit kalır. Aynı düzeltme iki kez uygulanamaz.
"""
from copy import deepcopy
import numpy as np
from yuzey import Data, glb, pad
from veri import mesh

def geometry(d):
    prim = d.doc['meshes'][0]['primitives'][0]
    return (d.attr('POSITION'), d.attr('NORMAL'), d.attr('TANGENT'),
            d.attr('TEXCOORD_0'), d.acc(prim['indices']).reshape(-1,3),
            d.attr('JOINTS_0'), d.attr('WEIGHTS_0'))


def write_geometry(d, arrays, code):
    # Animasyon, iskelet ve dokuları bayt düzeyinde koru.
    doc = deepcopy(d.doc)
    doc.setdefault('extras', {})['handRevision'] = code
    prim = doc['meshes'][0]['primitives'][0]
    data = {}
    for attr, values in zip(('POSITION','NORMAL','TANGENT','TEXCOORD_0','indices',
                             'JOINTS_0','WEIGHTS_0'),arrays, strict=True):
        key = prim['indices'] if attr=='indices' else prim['attributes'][attr]
        a = doc['accessors'][key]
        view = a['bufferView']
        v = doc['bufferViews'][view]
        assert view not in data and 'byteStride' not in v and not a.get('byteOffset',0)
        assert v['byteLength']==d.acc(key).nbytes
        blob = np.ascontiguousarray(values,dtype=d.acc(key).dtype).tobytes()
        data[view] = blob
        a['count'] = values.size if attr=='indices' else len(values)
        if 'min' in a or 'max' in a:
            a.update(min=values.min(0).tolist(),max=values.max(0).tolist())
    output = bytearray()
    for i,v in enumerate(doc['bufferViews']):
        blob=data[i] if i in data else d.block(i).tobytes()
        v.update(byteOffset=len(output),byteLength=len(blob))
        output.extend(pad(blob))
    return glb(doc,bytes(output))



def change(code, arrays, names=None):
    if code=='K05':
        from el_ciftci import repair
        return repair(*arrays)
    if code in ('K31','K33'):
        from el_parmak import duzelt
        from ince_ayar import agirlari
        p,n,t,u,f,j,w=duzelt(code,*arrays)
        j,w=agirlari(code,p,j,w)
        return p,n,t,u,f,j,w
    if code=='K11':
        from k11_parmak import duzelt
        return duzelt(code,*arrays)
    if code=='K21':
        from k21_bileklik import duzelt
        return duzelt(code,*arrays)
    if code in ('K28','K30'):
        from k28_parmak import duzelt
        return duzelt(code,*arrays)
    if code == 'K36':
        from bilek import replace_hand
        return replace_hand(*arrays, joint_names=names)
    raise ValueError('Tanımsız el düzenlemesi ' + code)


def model(source, code, compress=True):
    d=Data(source)
    info=d.doc.get('extras',{})
    if info.get('handRevision') or info.get('sheet', 'K31')!=code:
        raise ValueError('El düzeltmesine uygun olmayan model')
    values=geometry(d)
    result=change(code,values,[d.nodes[j]['name'] for j in d.joints])
    p,n,t,u,f,j,w=result
    if len(p)!=len(w) or len(w)!=len(j) or f.min()<0 or f.max()>=len(p):
        raise ValueError('El yüzeyinin boyutları')
    if (not all(np.isfinite(a).all() for a in result) or
        not np.allclose(w.sum(1),1,atol=1e-6) or w.min()<0 or j.max()>=len(d.joints)):
        raise ValueError('El ağırlıkları veya köşeleri')
    raw=write_geometry(d,result,code)
    return (mesh(raw,True) if compress else raw),len(f)


def detail(code,p,n,u,f):
    p,n,_,u,f,_,_=change(code,(p,n,None,u,f,None,None))
    return p,n,u,f
