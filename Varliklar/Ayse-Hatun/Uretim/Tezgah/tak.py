"""K31 • eldeki eşyayı veya keseyi hareketli bir GLB'ye ayrı bir dal olarak tak."""
from argparse import ArgumentParser
from copy import deepcopy
from hashlib import sha256
from pathlib import Path
from functools import lru_cache
import json
import re
import sys

# Depo kökünden veya Varliklar altındaki bir araç klasöründen çalışır.
for base in [Path.cwd(), *Path(__file__).resolve().parents]:
    tools = base/'Varliklar/Hareket'
    if (tools/'veri.py').is_file():
        sys.path.insert(0, str(base/'Varliklar/Ayse-Hatun/Uretim'))
        sys.path.insert(0, str(tools))
        break
from veri import Data, glb, np, Rotation


def check(ok, why):
    if not ok:
        raise ValueError(why)


def vector(value):
    v = np.array(value, dtype=float)
    check(v.shape == (3,) and np.isfinite(v).all(), 'Üç sonlu sayı gerekli.')
    return v


@lru_cache(maxsize=2)
def normalize(label):
    """Kaynağı +Y yukarı ve +Z ön yönlü olarak bellekte hazırla."""
    from yuzey import HERE, read_surface, clean, tangents, Builder
    names={'kese':(.285,"Ayşe'nin kesesi"),'kumas':(.47,'Dokuma')}
    check(label in names,'Bilinmeyen Studio eşyası')
    h,title=names[label]
    src=HERE.parent/'Studio'/(label+'.glb')
    raw=src.read_bytes()
    check(sha256(raw).hexdigest()==json.loads(src.with_suffix('.json').read_bytes())['sha256'],
          'Studio eşyasının özeti değişmiş. '+label)
    a=Data(raw)
    p,n,u,f=read_surface(a,h,-90.)
    p,n,u,f,_=clean(p,n,u,f)
    p,n,u,t,f,_=tangents(p,n,u,f)
    b=Builder(title)
    b.geometry(p,n,u,t,f)
    b.materials(a)
    return glb(b.doc,bytes(b.data))


def source(cfg,folder):
    if cfg.get('lining'):
        from astar import lining
        check(cfg.get('studio')=='kese','Astar yalnız K31 kesesine uyar.')
        return lining()
    if 'studio' in cfg:
        return normalize(cfg['studio'])
    return (folder/cfg['file']).read_bytes()


def points(prop):
    pose = prop.pose()[0]
    chunks = []
    for i in prop.order:
        if 'mesh' in prop.nodes[i]:
            for part in prop.doc['meshes'][prop.nodes[i]['mesh']]['primitives']:
                xyz = prop.acc(part['attributes']['POSITION'])
                chunks.append(xyz @ pose[i, :3, :3].T + pose[i, :3, 3])
    check(chunks, 'Aksesuarın etkin sahnesinde örgü yok.')
    return np.vstack(chunks)


def append_prop(doc, blob, prop, name):
    """Kaynak ağacı, UV, PBR dokuları ve ölçeği ile ekler."""
    src = deepcopy(prop.doc)
    check(not any(src.get(k) for k in ('animations','skins','cameras','extensions')),
          'Aksesuar tek ve durağan bir sahne olmalı.')
    check(len(src['scenes']) == 1, 'Aksesuar için bir sahne gerekli.')
    check(not any('uri' in im for im in src.get('images', [])), 'Dokuları GLB içine gömün.')
    valid = {'KHR_mesh_quantization','EXT_texture_webp','KHR_texture_basisu','KHR_texture_transform',
             'KHR_materials_unlit','KHR_materials_specular','KHR_materials_clearcoat','KHR_materials_ior'}
    for key in ('extensionsUsed', 'extensionsRequired'):
        for ext in src.get(key, []):
            check(ext in valid, 'Desteklenmeyen aksesuar uzantısı ' + ext)
            if ext not in doc.setdefault(key, []):
                doc[key].append(ext)
    fields = ('nodes','meshes','materials','textures','images','samplers','accessors','bufferViews')
    start = {key: len(doc.get(key, [])) for key in fields}
    for v in src['bufferViews']:
        check(v['buffer'] == 0, 'Tek veri bölümü bekleniyor.')
        v['byteOffset'] = v.get('byteOffset', 0) + len(blob)
    for v in src.get('accessors', []) + src.get('images', []):
        if 'bufferView' in v:
            v['bufferView'] += start['bufferViews']
        for k in ('indices', 'values'):
            if 'sparse' in v:
                v['sparse'][k]['bufferView'] += start['bufferViews']
    for texture in src.get('textures', []):
        if 'sampler' in texture:
            texture['sampler'] += start['samplers']
        for obj in [texture, *texture.get('extensions', {}).values()]:
            if 'source' in obj:
                obj['source'] += start['images']

    def remap(layer):
        for key, v in layer.items():
            if isinstance(v, dict) and key != 'extras':
                if key.endswith('Texture') and 'index' in v:
                    v['index'] += start['textures']
                else:
                    remap(v)
    for mat in src.get('materials', []):
        remap(mat)
    for mesh in src['meshes']:
        for p in mesh['primitives']:
            check('targets' not in p and 'extensions' not in p, 'Yalın örgü bekleniyor.')
            for k in p['attributes']:
                p['attributes'][k] += start['accessors']
            if 'indices' in p:
                p['indices'] += start['accessors']
            if 'material' in p:
                p['material'] += start['materials']
    for i, node in enumerate(src['nodes']):
        node['name'] = f'{name}__{i}'
        if 'mesh' in node:
            node['mesh'] += start['meshes']
        if 'children' in node:
            node['children'] = [n + start['nodes'] for n in node['children']]
    for key in fields:
        if src.get(key):
            doc.setdefault(key, []).extend(src[key])
    blob.extend(prop.buf)
    return [n + start['nodes'] for n in src['scenes'][0]['nodes']]


def nearest(vertices, index, p):
    """En yakın yüz ve o yüz üzerindeki bağıl konum."""
    tri = vertices[index]
    # En iyi köşe uzaklığından daha iyi olamayacak kutuları atla.
    margin = np.linalg.norm(vertices-p,axis=1).min()+1e-6
    ok = ((tri.min(1)<=p+margin) & (tri.max(1)>=p-margin)).all(1)
    face = index[ok]
    v = vertices[face]
    a,b,c = v.transpose(1,0,2)
    u,w = b-a, c-a
    dot = lambda a,b:np.einsum('ij,ij->i',a,b)
    uu,uw,ww,du,dw = dot(u,u), dot(u,w), dot(w,w), dot(p-a,u), dot(p-a,w)
    det = uu*ww-uw**2
    div = np.maximum(det,1e-25)
    r,s = (ww*du-uw*dw)/div,(uu*dw-uw*du)/div
    inside = (det>1e-25)&(r>=0)&(s>=0)&(r+s<=1)
    out = np.zeros((4,len(face),3))
    out[0] = np.column_stack((1-r-s,r,s))
    for i in range(3):
        j = (i+1)%3
        edge = v[:,j]-v[:,i]
        t = np.clip(dot(p-v[:,i],edge)/np.maximum(dot(edge,edge),1e-25),0,1)
        out[i+1,:,i], out[i+1,:,j] = 1-t,t
    e = np.linalg.norm(np.einsum('rfi,fij->rfj',out,v)-p,axis=2)
    e[0,~inside] = np.inf
    row,col = np.unravel_index(e.argmin(),e.shape)
    return face[col],out[row,col]


def track(doc, blob, body, idx, joint, seed):
    """Sert eşyayı bükmeden kayışını en yakın kumaş üçgenine bağla."""
    bind = body.pose()[0]
    vertices = body.positions(bind[None])[0]
    prim = body.doc['meshes'][0]['primitives'][0]
    faces = body.acc(prim['indices']).reshape(-1,3)
    tri, weights = nearest(vertices, faces, seed)
    mount = weights @ vertices[tri]
    off = np.linalg.inv(bind[joint,:3,:3]) @ (seed - mount)
    max_shift = 0.
    for base, clip in zip(body.doc['animations'], doc['animations']):
        times, channels = body.readclip(base)
        pose = body.pose(channels)
        inverse = np.linalg.inv(pose[:,joint])
        target = np.einsum('i,tij->tj',weights,body.positions(pose,tri))
        delta = np.einsum('tij,tj->ti',inverse[:,:3,:3],target) + inverse[:,:3,3] + off
        max_shift = max(max_shift, np.linalg.norm(delta-doc['nodes'][idx]['translation'], axis=1).max())
        clock = max((s['input'] for s in base['samplers']),key=lambda k:body.doc['accessors'][k]['count'])
        check(np.array_equal(body.acc(clock).ravel(), times), 'Klip saati değişmiş.')
        add_channel(doc, blob, clip, idx, 'translation', clock, delta)
    return dict(face=tri.tolist(), weights=weights.tolist(), gapMM=round(float(1000*np.linalg.norm(seed-mount)),3),
                maxShiftMM=round(float(max_shift*1000),3))


def add_channel(doc, blob, clip, idx, kind, clock, values):
    data = np.asarray(values,dtype='<f4')
    check(np.isfinite(data).all(), 'Kanalda geçersiz değer var.')
    doc['bufferViews'].append(dict(buffer=0,byteOffset=len(blob),byteLength=data.nbytes))
    blob.extend(data.tobytes())
    doc['accessors'].append(dict(bufferView=len(doc['bufferViews'])-1,componentType=5126,
                                 count=len(data),type='VEC'+str(data.shape[1])))
    clip['samplers'].append(dict(input=clock,output=len(doc['accessors'])-1,interpolation='LINEAR'))
    clip['channels'].append(dict(sampler=len(clip['samplers'])-1,target=dict(node=idx,path=kind)))



def attach(body, doc, blob, cfg, raw, fixed_parent=None):
    name, bone = cfg['name'], cfg['bone']
    check(re.fullmatch(r'[a-zA-Z][a-zA-Z0-9_]*', name), 'Geçersiz düğüm adı.')
    check(not any(n.get('name','').split('__')[0] == name for n in doc['nodes']), 'Düğüm adı yinelendi.')
    check(bone in body.keys and body.keys[bone] in body.joints, 'Bağlama kemiği bulunamadı.')
    joint = body.keys[bone] if fixed_parent is None else fixed_parent
    bind = body.pose()[0, joint] if fixed_parent is None else np.eye(4)
    basis = bind[:3, :3]
    check(np.allclose(basis.T @ basis, np.eye(3), atol=1e-5) and np.linalg.det(basis) > 0,
          'Karakteri metre ölçeğinde hazırlayın.')
    prop = Data(raw)
    orient = Rotation.from_euler('xyz', vector(cfg.get('orient', [0,0,0])), degrees=True)
    pos = orient.apply(points(prop))
    low, span = pos.min(0), np.ptp(pos, axis=0)
    measure = span['xyz'.index(cfg['axis'])]
    size = float(cfg['metres'])
    check(measure > 1e-9 and np.isfinite(size) and size > 0, 'Geçerli bir ölçü gerekli.')
    scale = size / measure
    pivot = low + span * vector(cfg['pivot'])
    anchor = vector(cfg['at'])
    rot = Rotation.from_euler('xyz', vector(cfg.get('angles', [0,0,0])), degrees=True)
    local = np.linalg.inv(bind)
    relative = Rotation.from_matrix(local[:3,:3]) * rot
    pin = (local[:3,:3] @ anchor + local[:3,3]).tolist()
    children = append_prop(doc, blob, prop, name)
    idx = len(doc['nodes'])
    doc['nodes'][joint].setdefault('children', []).append(idx)
    doc['nodes'].extend([
        dict(name=name, translation=pin, rotation=relative.as_quat().tolist(), children=[idx+1],
             extras=dict(detachable=True, parentJoint=bone, sourceSHA256=sha256(raw).hexdigest())),
        dict(name=name+'__pivot', children=children, scale=[scale]*3,
             translation=(-pivot*scale).tolist(), rotation=orient.as_quat().tolist())
    ])
    follow = track(doc, blob, body, idx, joint, anchor) if cfg.get('track') and fixed_parent is None else None
    return dict(name=name, bone=bone, index=idx, attachment=anchor.tolist(), track=follow,
                dimensions=(span*scale).round(5).tolist(), sha256=sha256(raw).hexdigest())


def build(body, items):
    doc, blob = deepcopy(body.doc), bytearray(body.buf)
    report = [attach(body, doc, blob, cfg, raw) for cfg, raw in items]
    check(report and doc.get('animations'), 'Bir iskeletli hareket ve en az bir eşya gerekli.')
    data = glb(doc, bytes(blob))
    result = Data(data)
    check(result.doc['skins'] == body.doc['skins']
          and result.buf[:len(body.buf)] == body.buf, 'Gövde veya hareket değişti.')
    for item in report:
        ix = item['index']
        check(result.parents[ix] == body.keys[item['bone']], 'Eşya kemiği hatalı.')
        check(np.linalg.norm(result.pose()[0,ix,:3,3] - item['attachment']) < 1e-6, 'Bağlama yeri hatalı.')
    times = 0
    for base, clip in zip(body.doc['animations'],result.doc['animations']):
        for k in ('samplers','channels'):
            check(base[k] == clip[k][:len(base[k])], 'Gövde kanalı değişti.')
        t, channels = result.readclip(clip)
        times += len(t)
        p = result.pose(channels)
        check(np.allclose(p[:, :len(body.nodes)], body.pose(body.readclip(base)[1]), atol=1e-8), 'İskelet değişti.')
        for item in report:
            idx = item['index']
            rel = np.linalg.inv(p[:, result.parents[idx]]) @ p[:, idx]
            check(np.isfinite(rel).all() and np.max(np.abs(rel[:,:3,:3] - rel[0,:3,:3])) < 1e-6,
                  'Bağlantı yönü oynadı.')
            if item['track']:
                tr = item['track']
                points = body.positions(p, np.array(tr['face']))
                surface = np.einsum('i,tij->tj',tr['weights'],points)
                gap = np.linalg.norm(p[:,idx,:3,3]-surface,axis=1)
                check(np.max(np.abs(gap*1000-tr['gapMM'])) < .002, 'Kayışın yüzey bağı değişti.')
            else:
                check(np.max(np.abs(rel-rel[0])) < 1e-6, 'Bağlantı oynadı.')
    return data, dict(accessories=report, clips=[c['name'] for c in doc['animations']], samples=times,
                      sha256=sha256(data).hexdigest(), bytes=len(data))


def main():
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('govde', type=Path)
    cli.add_argument('ayar', type=Path, help='Aksesuar ayarlarını içeren JSON dizisi.')
    cli.add_argument('--yalniz', action='append', help='Yalnızca seçilen düğüm. Yinelenebilir.')
    cli.add_argument('--cikti', type=Path, help='Yeni GLB. Verilmezse yalnızca sınar.')
    args = cli.parse_args()
    config = json.loads(args.ayar.read_bytes())
    chosen = set(args.yalniz or [x['name'] for x in config])
    pairs = [(x, source(x,args.ayar.parent)) for x in config if x['name'] in chosen]
    check({x['name'] for x,_ in pairs} == chosen, 'Bilinmeyen eşya.')
    data, report = build(Data(args.govde), pairs)
    if args.cikti:
        with args.cikti.open('xb') as f:
            f.write(data)
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError, IndexError) as exc:
        sys.exit('Aksesuar montajı tamamlanamadı. ' + str(exc))
