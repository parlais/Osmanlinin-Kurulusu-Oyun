"""K31 türevlerinin GLB, doku, kumaş dikişi ve temas sınamalarını toplar."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import subprocess
import sys

from tak import Data, check, np, normalize, source
from kesisim import faces, summary
from yakinlik import check_pair, self_pairs
from sergi import arm_mask
from temas import probe

HERE=Path(__file__).resolve().parent


def textures(data):
    return [sha256(data.block(im['bufferView'])).hexdigest() for im in data.doc['images']]


def sewn(data,slot):
    """Üst üste yazılmış UV noktalarını 0,1 mikrometre duyarlılıkla birleştir."""
    prim=data.doc['meshes'][slot]['primitives'][0]
    p=data.acc(prim['attributes']['POSITION']).astype(float)
    f=data.acc(prim['indices']).reshape(-1,3)
    _,weld=np.unique(p.round(7),axis=0,return_inverse=True)
    f=weld.reshape(-1)[f]
    directed=np.column_stack((f.ravel(),np.roll(f,1,axis=1).ravel()))
    edges,ids,counts=np.unique(np.sort(directed,axis=1),axis=0,return_inverse=True,return_counts=True)
    balance=np.bincount(ids.reshape(-1),weights=np.sign(directed[:,1]-directed[:,0]))
    return dict(edges=len(edges),unpaired=int((counts!=2).sum()),unbalanced=int((balance!=0).sum()))


def exported(body,tableau):
    script,recipe=('sergi.py','sergi.json') if tableau else ('tak.py','hareket.json')
    with TemporaryDirectory() as tmp:
        dest=Path(tmp)/'Ayse.glb'
        args=[sys.executable,'-B',str(HERE/script),str(body),str(HERE/recipe),'--cikti',str(dest)]
        info=json.loads(subprocess.check_output(args))
        raw=dest.read_bytes()
        check(len(raw)==info['bytes'] and sha256(raw).hexdigest()==info['sha256'],'Eksik çıktı.')
    validation=subprocess.run(['node',str(HERE/'dogrula.cjs')],input=raw,stdout=subprocess.PIPE)
    check(validation.returncode==0,'GLB geçersiz. '+validation.stdout.decode())
    info['validator']=json.loads(validation.stdout)
    data=Data(raw)
    info['triangles']=[len(data.acc(m['primitives'][0]['indices']))//3 for m in data.doc['meshes']]
    info['joint_count']=len(data.joints)
    return data,info


def tests(file,every_key):
    original=Data(file)
    initial=sha256(file.read_bytes()).hexdigest()
    props={key:normalize(key) for key in ('kese','kumas')}
    out={'body_sha256':initial,'normalized_sha256':{k:sha256(v).hexdigest() for k,v in props.items()}}
    image_sets=[textures(original),*(textures(Data(raw)) for raw in props.values())]
    for tableau in (True,False):
        data,info=exported(file,tableau)
        expected=sum(image_sets[:3 if tableau else 2],[])
        check(textures(data)==expected,'Özgün kaplamalar değişmiş.')
        info['textures_preserved']=len(expected)
        body,purse=faces(data,0),faces(data,1)
        p,idx=purse
        local=data.acc(data.doc['meshes'][1]['primitives'][0]['attributes']['POSITION'])
        h=local[:,1]
        lower=(p,idx[h[idx].min(1)<h.min()+np.ptp(h)*.75])
        pairs={'body_lower_purse':check_pair(body,lower,.003)}
        check(not pairs['body_lower_purse']['pairs'],'Torbada girişme var.')
        if tableau:
            cloth=faces(data,2)
            for side in ('R','L'):
                key=side+'_arm_self'
                selected=arm_mask(original,side,hand=True,sleeve=True)
                pairs[key]=self_pairs(*body,original.attr('POSITION'),selected)
                check(not pairs[key]['pairs'],'Kol yüzlerinde girişme bulundu. '+key+' '+str(pairs[key]))
            seams=sewn(data,2)
            check(not seams['unpaired'] and not seams['unbalanced'],'Dokuma kenarında açıklık var.')
            pairs.update(body_whole_purse=check_pair(body,purse,.001),
                         body_cloth=check_pair(body,cloth,.002,locate=True),
                         purse_cloth=check_pair(purse,cloth,.002))
            spacing=pairs['body_cloth']['minimum_mm']
            check(spacing is not None and 0.<spacing<.2,'Kumaş kolun üstüne oturmadı.')
            check(not pairs['purse_cloth']['pairs'],'Kumaş keseye değdi.')
            out['sergi']=dict(**info,pairs=pairs,cloth_edges=seams,intervals=summary(data,.001))
        else:
            check(data.buf[:len(original.buf)]==original.buf and data.joints==original.joints,
                  'Hareketli gövde değişmiş.')
            out['hareket']=dict(**info,bind_pairs=pairs,body_binary_preserved=True)
            if every_key:
                item,=json.loads((HERE/'hareket.json').read_bytes())
                result=probe(original,item,source(item,HERE),steps=100000,step=.0015,key=.75)
                for clip in result['clips'].values():
                    check(clip['samples']==clip['keys'] and not clip['depth_mm'] and not clip['max_slide_mm'],
                          'Hareketli kesede kayma veya girişme bulundu.')
                out['hareket']['intervals']=result
    check(sha256(file.read_bytes()).hexdigest()==initial,'Ana GLB değişmiş.')
    return out


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('body',type=Path)
    parser.add_argument('--tum',action='store_true',help='Bütün hareket anahtarlarını da ölç.')
    args=parser.parse_args()
    print(json.dumps(tests(args.body,args.tum),ensure_ascii=False,allow_nan=False,indent=2))
