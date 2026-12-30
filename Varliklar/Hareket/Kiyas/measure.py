"""İllüstrasyonun değişmeyen piksellerinden çerçeve ve göz hizası ölçümleri."""
from pathlib import Path
import sys, json, hashlib
from types import SimpleNamespace
from PIL import Image
import numpy as np
from build import assets as base
sys.path.insert(0,str(base/'Hareket'))
from veri import Data
from bakis import eyes

def measure():
    rows=json.loads((base/'Tripo/uretim.json').read_text())
    cast={p['id']:p for p in json.loads((base/'Plan/katalog.json').read_text())['collection'] if p['category']=='kadro'}
    result={}
    for key,row in rows.items():
        if not row['input'].startswith('Kadro/'):continue
        img=base/row['input']
        assert hashlib.sha256(img.read_bytes()).hexdigest()==row['input_sha256']
        art=np.asarray(Image.open(img))
        h,w=art.shape[:2]
        bg=[int(x) for x in np.median(art[:14],axis=(0,1))]
        mask=np.min(art,axis=2)<(146 if h>w else 172)
        y=np.where(mask.sum(1)>=6)[0];x=np.where(mask.sum(0)>=6)[0]
        bounds=[int(x[0]),int(y[0]),int(x[-1]+1),int(y[-1]+1)]
        mesh=Data(base/row['output'])
        idx=next(i for i,n in enumerate(mesh.nodes) if 'mesh' in n)
        M=mesh.pose()[0,idx]
        p=mesh.attr('POSITION')@M[:3,:3].T+M[:3,3]
        faces=mesh.acc(mesh.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
        a=SimpleNamespace(key=key,height=float(np.ptp(p[:,1])),pos=p,faces=faces)
        pair=eyes(a);center=pair.mean(0)
        modelEye=[round(v,6) for v in center]
        est=[round((x[0]+x[-1])/2+center[0]/a.height*(y[-1]-y[0])),round(y[0]+(1-center[1]/a.height)*(y[-1]-y[0]))]
        result[key]=dict(id=key,name=cast[key]['name'],code=img.stem,bg=bg,art=row['input'],mesh=row['output'],artSize=[w,h],bounds=bounds,
          sourceEye=est,modelEye=modelEye,height=round(a.height,5),faces=len(faces))
        print(img.stem,key, bounds,est,round(a.height,3))
    assert len(result)==41 and 'ali' not in result
    Path('measure.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))

if __name__=='__main__':measure()
