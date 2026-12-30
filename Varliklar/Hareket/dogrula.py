"""Studio makbuzları, GLB, sahne ve katalog bağlarını ağsız doğrula."""
import argparse
from base64 import b64decode
from hashlib import sha256
import json
from pathlib import Path
import re
import struct
import sys

HERE = Path(__file__).resolve().parent
ART = HERE.parent
ROOT = ART.parent


def read(path):
    return json.loads(path.read_bytes())


def check(test, message):
    if not test:
        raise ValueError(message)


def glb(data):
    head = struct.unpack_from('<4sIII4s',data)
    check(head[:3]==(b'glTF',2,len(data)) and head[4]==b'JSON','GLB 2.0 başlığı')
    n = head[3]
    doc = json.loads(data[20:20+n])
    check(struct.unpack_from('<I4s',data,20+n)==(len(data)-n-28,b'BIN\0'),'İkili bölüm')
    check(all('uri' not in item for item in doc['images']+doc['buffers']),'Bağımsız GLB gerekli')
    return doc,memoryview(data)[28+n:]


def block(payload,view):
    doc,data = payload
    item = doc['bufferViews'][view]
    pos = item.get('byteOffset',0)
    check(item['buffer']==0 and pos+item['byteLength']<=len(data),'Blok sınırı')
    return data[pos:pos+item['byteLength']]


def color(payload):
    doc = payload[0]
    tex = doc['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']
    img = doc['images'][doc['textures'][tex]['source']]
    raw = block(payload,img['bufferView'])
    check(bytes(raw[:2])==b'\xff\xd8','Renk dokusu JPEG bekleniyor')
    pos = 2
    while pos<len(raw) and raw[pos]==255:
        marker,size = struct.unpack_from('>BH',raw,pos+1)
        if marker in (0xc0,0xc1,0xc2):
            h,w = struct.unpack_from('>HH',raw,pos+5)
            check(w==h,'Kare renk atlası bekleniyor')
            return sha256(raw).digest(),w
        pos += 2+size
    raise ValueError('Renk dokusunun çözünürlüğü okunamadı')


def package(key):
    tag = (HERE/'Paket'/(key+'.js')).read_bytes()
    start = ('window.bcHareket("'+key+'","').encode()
    check(tag.startswith(start) and tag.endswith(b'");\n'),'Paket sarmalayıcısı')
    return b64decode(tag[len(start):-4],validate=True)


def verify(key,actor,catalog,used,partial):
    check(re.fullmatch(r'[a-z][a-z0-9-]*',key) and key==actor['id'],'Kadro kimliği')
    check(catalog['category']=='kadro' and actor['name']==catalog['name'],'Kadro dışı kişi')
    path = HERE/'Studio'/(key+'.glb')
    task = read(path.with_suffix('.is.json'))
    receipt = read(path.with_suffix('.json'))
    original = read(ART/'Tripo/Model'/(key+'.json'))
    check(task['source']==original['source_model_id'],'Studio ana modeli')
    check(task['id']==key==receipt['asset'] and receipt['source_model_id']==task['model'],'İskeletli model')
    check(receipt['task_id']==task['task'] and receipt['export_id']==task['export'],'Dışa aktarım bağı')
    for identity in [task[k] for k in ('source','model','rig','task','export')]+[q['task'] for q in task['clips']]:
        check(re.fullmatch(r'[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}',identity)
              and identity not in used,'İş ya da model kimliği tekrar ediyor')
        used.add(identity)
    raw = path.read_bytes()
    check(sha256(raw).hexdigest()==receipt['sha256']==task['sha256'] and len(raw)==receipt['bytes'],'Ham dosya')
    raw_doc = glb(raw)[0]
    names = [q['id'] for q in actor['clips']]
    check(len(names)==len(set(names))==4 and names[:3]==['idle','walk','run'],'Klip kümesi')
    check(names==[q['name'] for q in task['clips']]==[q['name'] for q in raw_doc['animations']],'Studio klipleri')
    if 'fittedFrom' in actor:
        source = actor['fittedFrom']
        people = read(HERE/'dizin.json')
        check(source in people and source!=key and 'fittedFrom' not in people[source],'Kılavuz iskelet')
        check(names==[q['id'] for q in people[source]['clips']],'Kılavuz klipleri')
        donor = read(HERE/'Studio'/(source+'.is.json'))
        check(names==[q['name'] for q in donor['clips']],'Kılavuz Studio hareketleri')
    check(all(q['duration']>0 and q['name'] and q['speed']>=0 for q in actor['clips']),'Klip etiketi')
    full = HERE/'GLB'/(key+'.glb')
    canonical = glb((ART/'GLB/Cesit'/(key+'-tripo.glb')).read_bytes())
    expected = color(canonical)
    check(actor['colorSize']==expected[1],'Renk çözünürlüğü')
    skeleton = None
    for small,buffer in ((False,full.read_bytes()),(True,package(key))):
        payload = glb(buffer)
        check(sha256(buffer).hexdigest()==actor['packageSha256' if small else 'sha256'],'Model özeti')
        doc = payload[0]
        check(('EXT_meshopt_compression' in doc.get('extensionsRequired',[]))==small,'Sıkıştırma türü')
        check(len(doc['skins'])==len(doc['meshes'])==1 and len(doc['images'])==3,'Tek ağ, tek iskelet ve PBR')
        check(color(payload)==expected,'Kaynak renk dokusu değişmiş')
        bones = doc['skins'][0]['joints']
        bone_names = [doc['nodes'][i]['name'] for i in bones]
        check(len(bones)==len(set(bone_names))==actor['joints']==78,'İskelet')
        check({'Head','L_Eye','R_Eye','L_Foot','R_Foot','Hip','BoneRoot'}<=set(bone_names),'Ana eklem')
        check(skeleton is None or skeleton==bone_names,'Paket eklemleri')
        skeleton = bone_names
        part = doc['meshes'][0]['primitives'][0]
        check(doc['accessors'][part['indices']]['count']==3*actor['triangles'],'Üçgen sayısı')
        check({'JOINTS_0','WEIGHTS_0','TANGENT','TEXCOORD_0'}<=part['attributes'].keys(),'Yüzey bağlantısı')
        check([c['name'] for c in doc['animations']]==names,'Klip sırası')
        for c,label in zip(doc['animations'],actor['clips']):
            tracks = {(e['target']['node'],e['target']['path']) for e in c['channels']}
            check(len(tracks)==len(c['channels']) and all(i in bones for i,_ in tracks),'Klip hedefi')
            check((bones[bone_names.index('Hip')],'translation') in tracks,'Kalça izi')
            dt = max(doc['accessors'][s['input']]['max'][0] for s in c['samplers'])
            check(abs(dt-label['duration'])<1e-5 and c['extras']['inPlace'],'Klip süresi veya kök hareketi')
            check(c['extras']['sourceSpeedMps']==label['speed'] and
                  c['extras']['strideSpeedMps']==label['pace'] and label['pace']>=0,'Hareket hızı')
        if not small:
            times = []
            for c in doc['animations']:
                for s in c['samplers']:
                    ini,vals = [doc['accessors'][s[k]] for k in ('input','output')]
                    check(ini['count']==vals['count'] and vals['componentType']==5126,'Anahtar sayısı')
                    if ini['bufferView'] not in times:
                        x = [v for v, in struct.iter_unpack('<f',block(payload,ini['bufferView']))]
                        check(x[0]==0 and all(i<j for i,j in zip(x,x[1:])),'Zaman sırası')
                        times.append(ini['bufferView'])
                    cols = 4 if vals['type']=='VEC4' else 3
                    vec = block(payload,vals['bufferView'])
                    x,y = [struct.unpack_from('<'+'f'*cols,vec,off) for off in (0,len(vec)-4*cols)]
                    gap = sum((a-b)**2 for a,b in zip(x,y))
                    if cols==4:
                        gap = min(gap,sum((a+b)**2 for a,b in zip(x,y)))
                    check(gap<1e-7,'Klip kapanış pozu')
    if not partial:
        meta = catalog['motion']
        check(meta.get('fittedFrom')==actor.get('fittedFrom'),'Katalog iskelet kaynağı')
        check(meta['clips']==actor['clips'] and meta['joints']==actor['joints'],'Katalog ile klipler farklı')
        check(meta['url']=='Varliklar/Hareketler.html#'+key and ROOT/meta['path']==full and ROOT/meta['studio']==path,
              'Katalog dosya yolu')
    return len(names)


def run(partial=False):
    roster = read(HERE/'dizin.json')
    index = read(ART/'Plan/katalog.json')['collection']
    actors = {a['id']:a for a in index if a['category']=='kadro'}
    check(len(actors)==42 and roster and roster.keys()<=actors.keys(),'Kadro kapsamı')
    if not partial:
        check(actors.keys()==roster.keys() and {a['id'] for a in index if 'motion' in a}==roster.keys(),'Eksik hareket')
        for folder,pattern in [('GLB','*.glb'),('Studio','*.glb'),('Paket','*.js')]:
            check({p.stem for p in (HERE/folder).glob(pattern)}==roster.keys(),'Dosya kapsamı '+folder)
        page = (ART/'Hareketler.html').read_text('utf-8')
        check('data-mode="yerel"' in page and '<!--MODELS-->' not in page,'Yerel hareket atölyesi')
        check('Varliklar/Hareketler.html' in (ROOT/'index.html').read_text('utf-8'),'Ana sayfa')
    used = set()
    count = 0
    for key,entry in roster.items():
        try:
            count += verify(key,entry,actors[key],used,partial)
        except (KeyError,ValueError,IndexError,StopIteration,struct.error,OSError) as err:
            raise ValueError(f'{key} · {err}') from err
    print(f'{len(roster)} iskelet, {count} klip, Studio makbuzları ve özgün renk dokuları doğrulandı.')


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--kismi',action='store_true',help='Üretim sırasında yalnız derlenmiş kişileri denetle')
    try:
        run(cli.parse_args().kismi)
    except (KeyError,OSError,ValueError) as err:
        sys.exit(f'Hareket denetimi başarısız. {err}')
