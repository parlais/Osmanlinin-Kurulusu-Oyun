"""Tek HTML'nin resimlerini ve 3B verilerini ham kaynaklarla karşılaştır."""
from build import assets, index, parse, texture, normalmap
import json, hashlib, base64
import mmap,io
from PIL import Image
from collections import Counter
def get(raw,key):
    a=raw.find('id="{}"'.format(key).encode())
    assert a>=0,key
    a=raw.find(b'>',a)+1
    b=raw.find(b'</script>',a)
    return raw[a:b]
def part(doc,raw,index):
    v=doc['bufferViews'][index]
    p=v.get('byteOffset',0)
    return raw[p:p+v['byteLength']]
def dim(data):
    with Image.open(io.BytesIO(data)) as pic:return pic.size
def sha(b):return hashlib.sha256(b).hexdigest()
with open('Cizim-ve-Model.html','rb') as f:
    raw=mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ)
    cat=json.loads(get(raw,'catalog'))
    assert len(cat)==41
    assert cat[0]['id']=='ayse'
    assert len({r['code'] for r in cat})==41
    assert {r['id'] for r in cat}=={k for k,v in index.items() if v['input'].startswith('Kadro/')}
    assert not any(r['id']=='ali' for r in cat)
    colors=Counter();normals=Counter();small=[]
    for row in cat:
        key=row['id'];inp=index[key]
        png=base64.b64decode(get(raw,'png-'+key),validate=True)
        assert png==(assets/inp['input']).read_bytes()
        assert sha(png)==row['imageSha']==inp['input_sha256']
        assert row['artSize']==list(dim(png))
        source=(assets/inp['output']).read_bytes()
        assert sha(source)==row['meshSha']
        d,g=parse(source)
        v,b=parse(base64.b64decode(get(raw,'glb-'+key),validate=True))
        for prop in ('meshes','materials','textures','accessors','nodes','scenes','samplers','scene'):
            assert d.get(prop)==v.get(prop),(key,prop)
        assert not any('uri' in entry for entry in v['buffers']+v['images'])
        assert not v.get('skins') and not v.get('animations')
        mat=d['materials'][0]
        ic=mat['pbrMetallicRoughness']['baseColorTexture']['index']
        c=texture(v,b,ic)
        assert c==texture(d,g,ic) and sha(c)==row['colorSha']
        assert dim(c)==(2048,2048)
        colors[dim(c)]+=1
        ni=mat['normalTexture']['index'];ns=dim(texture(v,b,ni));normals[ns]+=1
        assert normalmap(row)==(texture(v,b,ni),row['normal'])
        if ns[0]<1024:small.append(key)
        idx=d['images'][d['textures'][ni]['source']]['bufferView']
        for j in range(len(d['bufferViews'])):
            if j!=idx:assert part(d,g,j)==part(v,b,j),(key,j)
    print('Verified',len(cat),'original PNG, static geometry, all textures except normal byte for byte')
    print('Colors',colors,'Auxiliary normal',normals,'smaller',small)
    print('Total',len(raw),'SHA256',sha(raw))
