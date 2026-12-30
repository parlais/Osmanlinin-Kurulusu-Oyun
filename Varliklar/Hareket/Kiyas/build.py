"""Kaynaklara yazmadan, gömülü PNG ve durağan Tripo karşılaştırma sayfası hazırla."""
from pathlib import Path
import json, struct, base64, hashlib, subprocess

here=Path(__file__).resolve().parent
root=here.parents[2]
assets=root/'Varliklar'
three=root/'Kaynak/oyun3d/node_modules'
index=json.loads((assets/'Tripo/uretim.json').read_text())
eyes=json.loads((here/'eyes.json').read_text())
rows=list(eyes.values())
rows.sort(key=lambda row:(int(row['code'][1:])<31,row['code']))
assert rows[0]['id']=='ayse' and len(rows)==41 and not any(r['id']=='ali' for r in rows)
assert {a['id'] for a in rows}=={k for k,v in index.items() if v['input'].startswith('Kadro/')}

def parse(data):
    sig,ver,size,n,typ=struct.unpack_from('<4sIII4s',data)
    assert (sig,ver,size,typ)==(b'glTF',2,len(data),b'JSON')
    return json.loads(data[20:20+n]),data[28+n:]

def texture(doc, raw, index):
    b=doc['bufferViews'][doc['images'][doc['textures'][index]['source']]['bufferView']]
    off=b.get('byteOffset',0)
    return raw[off:off+b['byteLength']]

def normalmap(row):
    # Yeni hareket kopyasında yardımcı yüzey haritası 1K. Daha önceki
    # durağan sahne kopyası, bu veri henüz yoksa da çalışır.
    k=row['id']
    p=assets/f'Hareket/Paket/{k}.js'
    if p.is_file():
        b=base64.b64decode(p.read_bytes().split(b'"')[3],validate=True)
        tag='1K'
    else:
        b=base64.b64decode((assets/f'Tripo/Paket/{k}.js').read_bytes().split(b'"')[1],validate=True)
        tag='512'
    d,g=parse(b)
    n=texture(d,g,d['materials'][0]['normalTexture']['index'])
    assert n[:2]==b'\xff\xd8'
    return n,tag

def prepare(row):
    path=assets/row['mesh']
    original=path.read_bytes()
    doc,payload=parse(original)
    assert not doc.get('animations') and not doc.get('skins') and len(doc['buffers'])==1
    mat=doc['materials'][0]
    source_color=texture(doc,payload,mat['pbrMetallicRoughness']['baseColorTexture']['index'])
    tex=doc['images'][doc['textures'][mat['normalTexture']['index']]['source']]
    repl,tag=normalmap(row)
    raw=bytearray()
    for i,view in enumerate(doc['bufferViews']):
        start=view.get('byteOffset',0)
        part=payload[start:start+view['byteLength']]
        if i==tex['bufferView']:
            part=repl
            tex['mimeType']='image/jpeg'
        view['byteOffset']=len(raw)
        view['byteLength']=len(part)
        raw.extend(part)
        raw.extend(b'\0'*(-len(raw)%4))
    doc['buffers'][0]['byteLength']=len(raw)
    text=json.dumps(doc,ensure_ascii=False,separators=(',',':')).encode()
    text+=b' '*(-len(text)%4)
    result=struct.pack('<4sIII4s',b'glTF',2,28+len(raw)+len(text),len(text),b'JSON')+text+struct.pack('<I4s',len(raw),b'BIN\0')+raw
    check,bank=parse(result)
    assert source_color==texture(check,bank,mat['pbrMetallicRoughness']['baseColorTexture']['index'])
    row['colorSha']=hashlib.sha256(source_color).hexdigest()
    row['meshSha']=hashlib.sha256(original).hexdigest()
    row['normal']=tag
    return result

def render():
    node="import es from '"+(three/'esbuild/lib/main.js').as_uri()+"';const res=await es.build({entryPoints:['main.js'],nodePaths:["+json.dumps(str(three))+"],bundle:true,write:false,format:'iife',target:'es2020',legalComments:'none',minify:true});process.stdout.write(res.outputFiles[0].text);"
    source=subprocess.check_output(['node','--input-type=module','-e',node],cwd=here).decode()
    tpl=(here/'page.html').read_text()
    tpl=tpl.replace('/*STYLE*/',(here/'style.css').read_text())
    tpl=tpl.replace('/*APP*/',source.replace('</script','<\\/script'))
    tpl=tpl.replace('<!--LICENSE-->','<!-- '+(three/'three/LICENSE').read_text()+' -->')
    head,foot=tpl.split('<!--DATA-->')
    target=Path.cwd()/'Cizim-ve-Model.html'
    with target.open('wb') as out:
        out.write(head.encode())
        for row in rows:
            key=row['id']
            inp=index[key]
            assert row['art']==inp['input'] and row['mesh']==inp['output']
            png=(assets/inp['input']).read_bytes()
            row['imageSha']=hashlib.sha256(png).hexdigest()
            assert row['imageSha']==inp['input_sha256']
            glb=prepare(row)
            for fmt,data in [('png',png),('glb',glb)]:
                out.write(f'<script type="application/octet-stream" id="{fmt}-{key}">'.encode())
                out.write(base64.b64encode(data))
                out.write(b'</script>\n')
        j=json.dumps(rows,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
        out.write(foot.replace('/*JSON*/',j).encode())
    print(target.name,len(rows),'eşleşme',target.stat().st_size,'bayt')
    print('Kaynak PNG, durağan geometri ve renk atlası saklandı. Yardımcı normal haritası',sum(r['normal']=='1K' for r in rows),'adet 1K')

if __name__=='__main__':render()
