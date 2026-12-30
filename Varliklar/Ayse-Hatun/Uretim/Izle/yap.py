"""İki hareketli GLB dosyasından bağımsız, çevrimdışı Ayşe Hatun oynatıcısı yap."""
from argparse import ArgumentParser
from pathlib import Path
import base64
import hashlib
import json
import math
import os
import struct
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
ROLES = ('eski','yeni')
CLIPS = ('idle','walk','run','greet_01')
BLOCK = 3 * 256 * 1024

def safe_json(data):
    return json.dumps(data, ensure_ascii=False, separators=(',',':'), allow_nan=False).replace('<',r'\u003c').replace('>',r'\u003e')


def describe(path, side, options):
    if not isinstance(options,dict):
        raise ValueError(f'{side} ayarları bir JSON nesnesi olmalı.')
    if not path.is_file():
        raise ValueError(f'Dosya bulunamadı. {path}')
    with path.open('rb') as src:
        magic, version, size, count, tag = struct.unpack('<4sIII4s',src.read(20))
        if (magic, version, tag) != (b'glTF',2,b'JSON') or size != path.stat().st_size:
            raise ValueError(f'{side} dosyası GLB 2 değil veya boyutu hatalı.')
        record = json.loads(src.read(count))
        n, mark = struct.unpack('<I4s',src.read(8))
        if mark != b'BIN\0' or src.tell()+n != size:
            raise ValueError(f'{side} dosyasında gömülü ikili veri yok.')
        src.seek(0)
        hasher = hashlib.sha256()
        for buf in iter(lambda:src.read(BLOCK),b''): hasher.update(buf)
    if not record.get('skins') or not record.get('meshes'):
        raise ValueError(f'{side} modeli iskeletli değil.')
    if not record.get('images') or any('uri' in part and not part['uri'].startswith('data:') for k in ('buffers','images') for part in record.get(k,[])):
        raise ValueError(f'{side} dokuları veya yüzeyleri dosyaya gömülmemiş.')
    exceptions = set(record.get('extensionsRequired',[])) & {'KHR_draco_mesh_compression','KHR_texture_basisu'}
    if exceptions:
        raise ValueError('Bu derleyici Draco veya KTX2 çözmez. Açılmış GLB verin.')
    options = dict(options)
    unknown = set(options)-{'title','height','eye','head','center','clips','note','eyeOffset'}
    if unknown:raise ValueError('Tanınmayan meta alanı '+str(unknown))
    names = [clip.get('name','') for clip in record.get('animations',[])]
    aliases = options.pop('clips',{})
    if not isinstance(aliases,dict) or set(aliases)-set(CLIPS):
        raise ValueError('Klip adlarını idle, walk, run ve greet_01 anahtarlarıyla eşleyin.')
    clips = {k:aliases.get(k,k) for k in CLIPS}
    if any(not isinstance(c,str) or names.count(c)!=1 for c in clips.values()) or len(set(clips.values()))!=4:
        raise ValueError(f'{side} modeli dört benzersiz klibe sahip olmalı. Mevcut adlar {names}.')
    for key in ('eye','center','eyeOffset'):
        if key in options:
            vec=options[key]
            if not isinstance(vec,list) or len(vec)!=3 or any(type(x) not in (float,int) or not math.isfinite(x) for x in vec):
                raise ValueError(f'{side} için {key} üç sayılı bir dizi olmalı.')
    for key in ('title','note','head'):
        if key in options and not isinstance(options[key],str):
            raise ValueError(f'{side} için {key} metin olmalı.')
    height = options.get('height',1.67)
    if type(height) not in (int,float) or not 0.2 < height < 5:
        raise ValueError(f'{side} için metre cinsinden height gerekli.')
    return {
        'title':'İlk model' if side=='eski' else 'Yeni model',
        'height':1.67, 'head':'Head','note':'',
        **options,
        'sha':hasher.hexdigest(),'size':size,'clips':clips,
        'file':'Ayse-Hatun-'+('Ilk' if side=='eski' else 'Yeni')+'.glb',
        'model':side
    }


def bundle(project):
    modules = project/'Kaynak/oyun3d/node_modules'
    binary = modules/'.bin/esbuild'
    if not binary.is_file():
        raise ValueError(f'{binary} bulunamadı. Oyun projesindeki npm bağımlılıklarını kurun.')
    cpu = project/'Varliklar/Hareket/Salon/yazilim.mjs'
    if not cpu.is_file():
        raise ValueError(f'{cpu} bulunamadı.')
    args = [
        str(binary), str(HERE/'izle.mjs'),'--bundle','--minify','--log-level=warning',
        '--charset=utf8','--target=es2020','--platform=browser','--format=iife',
        '--legal-comments=inline','--alias:ayse-yazilim='+str(cpu),
        '--alias:ayse-coz='+str(modules/'meshoptimizer/meshopt_decoder.mjs'),
        '--alias:ayse-cizgi='+str(cpu.with_name('cizgi.mjs')),
    ]
    code = subprocess.run(args, check=True, stdout=subprocess.PIPE, cwd=HERE,
                          env={**os.environ, 'NODE_PATH':str(modules)}).stdout
    if b'</script' in code.lower():
        raise ValueError('Beklenmeyen betik kapanışı.')
    license_text = '\n'.join((modules/name).read_text() for name in ('three/LICENSE','meshoptimizer/LICENSE.md'))
    return code, license_text.encode('utf-8')


def make(paths, target, meta, project, preview=False):
    paths = {s:paths[s].resolve() for s in ROLES}
    if target.resolve() in paths.values() or target.suffix.lower() not in ('.html','.htm'):
        raise ValueError('Çıktı için bir HTML yolu gerekli.')
    if not isinstance(meta,dict) or set(meta)-set(ROLES):
        raise ValueError("Meta için 'eski' ve 'yeni' bölümlerini kullanın.")
    docs = {k:describe(p,k,meta.get(k,{})) for k,p in paths.items()}
    same = docs['eski']['sha']==docs['yeni']['sha']
    if not preview and same:
        raise ValueError('İki GLB özdeş. Yalnız deneme kipinde aynı model karşılaştırılabilir.')
    if preview:
        docs['eski']['title']='Deneme A'
        docs['yeni']['title']='Deneme B'
    code, license_text = bundle(project)
    page = (HERE/'sayfa.html').read_text(encoding='utf-8')
    page = page.replace('@@CSS@@',(HERE/'izle.css').read_text(encoding='utf-8'))
    page = page.replace('@@STATUS@@','ARAYÜZ SINAMASI' if preview else 'K31 · TÜCCAR')
    header, footer = page.split('@@DATA@@')
    header = header.replace('@@META@@',safe_json(docs))
    footer = footer.encode('utf-8').replace(b'@@LIBS@@',license_text).replace(b'@@JS@@',code)
    target.parent.mkdir(parents=True,exist_ok=True)
    tmp=None
    try:
        with tempfile.NamedTemporaryFile('wb',dir=target.parent,delete=False) as dst:
            tmp=Path(dst.name)
            dst.write(header.encode('utf-8'))
            for k,path in paths.items():
                h=hashlib.sha256()
                with path.open('rb') as f:
                    for block in iter(lambda:f.read(BLOCK),b''):
                        h.update(block)
                        dst.write(b'<script type="application/octet-stream" data-glb="'+k.encode()+b'">')
                        dst.write(base64.b64encode(block))
                        dst.write(b'</script>\n')
                if h.hexdigest()!=docs[k]['sha']:
                    raise ValueError('Kaynak derleme sırasında değişti. '+k)
            dst.write(footer)
        tmp.replace(target)
    finally:
        if tmp and tmp.exists():
            tmp.unlink()
    print(f'{target} · {target.stat().st_size:,} bayt'.replace(',','.'))
    for key in ROLES: print(key, docs[key]['sha'])


def main():
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('--proje',type=Path,default=ROOT,help='Beylikten Cihana proje kökü')
    cli.add_argument('--eski',type=Path,help='Eski iskeletli GLB, varsayılan projedeki ayse.glb')
    cli.add_argument('--yeni',type=Path,required=True,help='Yeni iskeletli GLB')
    cli.add_argument('--cikti',type=Path,required=True,help='Tek HTML çıktı dosyası')
    cli.add_argument('--meta',type=Path,help='Ek ayarlar için JSON dosyası')
    cli.add_argument('--deneme',action='store_true',help='Özdeş dosyalarla arayüz sınaması')
    args=cli.parse_args()
    project=args.proje.resolve()
    paths={'eski':args.eski or project/'Varliklar/Hareket/GLB/ayse.glb','yeni':args.yeni}
    meta=json.loads(args.meta.read_text('utf-8-sig')) if args.meta else {}
    make(paths,args.cikti,meta,project,args.deneme)


if __name__=='__main__':
    try:
        main()
    except (OSError,ValueError,struct.error,KeyError) as exc:
        raise SystemExit(str(exc))
