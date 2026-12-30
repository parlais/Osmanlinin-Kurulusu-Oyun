"""Yerel katalogdaki normalize GLB’leri tek dosyalı çevrimdışı bir model seçkisine dönüştürür."""
from __future__ import annotations
import sys, os, json, time, hashlib, base64, re, subprocess, shutil, argparse, tempfile
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import quote

ROOT=Path(__file__).resolve().parent

PILOT=('horse','stall','guard','ayse','fire','boat','spear','loom-frame')
LIMIT=30*1024*1024
CACHE=ROOT/'.cache'
def sha(data):return hashlib.sha256(data).hexdigest()
def js(value):return json.dumps(value,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
def read(file):return json.loads(file.read_text(encoding='utf-8'))
def atomic(file,data):
    file.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=file.parent,delete=False) as tmp:
        tmp.write(data)
    os.replace(tmp.name,file)
def warn(*msg):print('Uyarı ·',*msg,file=sys.stderr,flush=True)
def item_in_repo(repo,relative):
    p=(repo/relative).resolve()
    if not p.is_relative_to(repo) or not p.is_file():raise FileNotFoundError(relative)
    return p

def load_items(repo,pilot=False):
    data=read(repo/'Varliklar/Plan/katalog.json')
    production=read(repo/'Varliklar/Tripo/sira.json')
    scene_by_id={s['scene']:[s['id'],s['name'],s['area']] for s in data['scenes']}
    items=[];skipped=[]
    for entry in data['collection']:
        ident=entry['id']
        f=next((f for f in entry['files'] if f['label']=='Tripo'),None)
        if not f or (pilot and ident not in PILOT):continue
        if entry['category'] not in ('esya','kadro'):continue
        try:
            if not re.fullmatch(r'[a-z0-9-]+',ident):raise ValueError('kimlik hatalı')
            glb=item_in_repo(repo,f['path'])
            if glb.suffix!='.glb' or not glb.is_relative_to(repo/'Varliklar/GLB'):raise ValueError('normalize GLB yolu gerekli')
            refs=[r for r in entry['refs'] if re.fullmatch('[KE][0-9]{2,3}',Path(r).stem)]
            archive=ident=='ali' and not refs
            src=item_in_repo(repo,entry['refs'][0] if archive else refs[-1])
            code='Arşiv' if archive else src.stem
            if not archive and code!=production.get(ident,code):raise ValueError('tekil referans kodu uyuşmuyor')
            if glb.stat().st_size!=f['bytes'] or sha(glb.read_bytes())!=f['sha256']:raise ValueError('katalog ve GLB henüz eşleşmiyor')
            if not all(s in scene_by_id for s in entry['scenes']):raise ValueError('eksik sahne bilgisi')
            items.append(dict(id=ident,name=entry['name'],code=code,person=entry['category']=='kadro',archive=archive,
                scenes=entry['scenes'],ref=src.name,glb=glb.name,triangles=f['triangles'],sha=f['sha256'],
                source=src,file=glb))
        except (OSError,KeyError,IndexError,ValueError) as err:
            warn(ident,err);skipped.append(ident)
    items.sort(key=lambda item:(item['archive'],item['person'],item['code']))
    if not items:raise ValueError('Doğrulanmış Tripo modeli bulunamadı')
    if pilot and len(items)!=len(PILOT):raise ValueError('Örnekler eksik')
    return items,scene_by_id,skipped

@contextmanager
def server(routes):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*a):pass
        def do_GET(self):
            p=routes.get(self.path)
            if p is None:return self.send_error(404)
            data=p.read_bytes()
            self.send_response(200)
            self.send_header('Content-Type',{'.glb':'model/gltf-binary','.js':'text/javascript','.html':'text/html; charset=utf-8'}[p.suffix])
            self.send_header('Content-Length',str(len(data)))
            self.send_header('Cache-Control','no-store')
            self.end_headers();self.wfile.write(data)
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as http:
        th=Thread(target=http.serve_forever,args=(.06,),daemon=True);th.start()
        try:yield 'http://127.0.0.1:'+str(http.server_port)
        finally:http.shutdown();th.join()

@contextmanager
def chromium(gl=False):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        flags=['--disable-background-networking','--renderer-process-limit=1','--disable-dev-shm-usage']
        flags+=['--enable-unsafe-swiftshader','--use-angle=swiftshader'] if gl else ['--disable-webgl']
        b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags,headless=True)
        try:yield b
        finally:b.close()

def compress(file,size,quality):
    # Teknik WebP kopyası. Kaynak ve en-boy oranı korunur.
    data=subprocess.check_output(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-threads','1',
        '-i',str(file),'-filter_threads','1','-vf',f'scale={size}:{size}:force_original_aspect_ratio=decrease:flags=lanczos',
        '-frames:v','1','-an','-vcodec','libwebp','-quality',str(quality),'-compression_level','5','-f','webp','pipe:1'])
    if data[:4]!=b'RIFF' or data[8:12]!=b'WEBP':raise ValueError(str(file))
    return data
def reference(item):
    source=item['source']
    tag=sha(source.read_bytes())[:20]
    cache=CACHE/'kaynak'/(tag+'-720-82.webp')
    if not cache.exists():atomic(cache,compress(source,720,82))
    item['src']=cache

def render(items,repo):
    three=repo/'Kaynak/oyun3d/node_modules/three'
    routes={'/':ROOT/'render.html'}
    for part in ('build/three.module.min.js','examples/jsm/loaders/GLTFLoader.js','examples/jsm/utils/BufferGeometryUtils.js','examples/jsm/environments/RoomEnvironment.js'):
        routes['/three/'+part]=three/part
    ver=sha(b''.join(p.read_bytes() for p in routes.values()))[:12]
    pending=[]
    for item in items:
        cache=CACHE/(item['id']+'-'+item['sha'][:16]+'-'+ver)
        item['gallery']=cache
        files=[cache/(str(i)+'.webp') for i in range(10)]
        meta=cache/'olcu.json'
        if meta.exists() and all(f.exists() for f in files):
            prev=read(meta)
            if prev['sha']==item['sha'] and prev['triangles']==item['triangles'] and all(sha(f.read_bytes())==d for f,d in zip(files,prev['digests'],strict=True)):
                item['dimensions']=prev['dimensions']
                continue
        pending.append(item)
        routes['/model/'+item['id']]=item['file']
    print(f'{len(items)} kayıt · {len(items)-len(pending)} önbellekte · {len(pending)} işlenecek',flush=True)
    if pending:
        errors=[]
        with server(routes) as url,chromium(True) as browser:
            page=browser.new_page(locale='tr-TR',viewport={'width':800,'height':800})
            page.set_default_timeout(90000)
            page.on('pageerror',lambda err:errors.append(str(err)))
            page.on('console',lambda m:warn(m.text[:180]) if m.type=='error' else None)
            page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
            page.goto(url+'/')
            if errors:raise RuntimeError(errors)
            page.wait_for_function("()=>typeof window.render==='function'")
            for k,item in enumerate(pending):
                then=time.perf_counter()
                params={a:item[a] for a in ('id','person','triangles')}
                data=page.evaluate('async p=>window.render(p)',params)
                if errors:raise RuntimeError(errors)
                pics=[base64.b64decode(x,validate=True) for x in data.pop('frames')]
                if len(pics)!=10 or not all(f[8:12]==b'WEBP' for f in pics) or len(set(pics))<7:raise ValueError('Önizleme dizisi hatalı '+item['id'])
                for i,pic in enumerate(pics):atomic(item['gallery']/(str(i)+'.webp'),pic)
                item['dimensions']=data['dimensions']
                data.update(sha=item['sha'],digests=[sha(pic) for pic in pics])
                atomic(item['gallery']/'olcu.json',js(data).encode())
                reference(item)
                print(f"{k+1:3}/{len(pending)} {item['code']:>5} {item['name']:<25} {sum(map(len,pics))//1024:>3} + {item['src'].stat().st_size//1024:>3} KiB · {time.perf_counter()-then:.1f} sn",flush=True)
    for item in items:
        if 'src' not in item:reference(item)


def package_gallery(source,kind,paths=None,*,catalog=None,outer=None):
    """Var olan seçkiden paket için HTML baytları döndürür. Diske yazmaz.

    source bir dosya yolu veya HTML baytlarıdır. 'models' için paths verilirse
    kimlikten ZIP içindeki Karakterler/… veya Nesneler/… yoluna eşlenir.
    'project' gerçek Tripo yollarını Plan/katalog.json dosyasından okur.
    'standalone' bağlantıları kaldırır. Önizlemeler yeniden işlenmez.
    """
    if kind not in ('standalone','models','project'):
        raise ValueError('Seçki türü standalone, models veya project olmalı')
    raw=source if isinstance(source,bytes) else Path(source).read_bytes()
    start=b'<script id="catalog" type="application/json">'
    pos=raw.index(start)+len(start)
    data=json.loads(raw[pos:raw.index(b'</script>',pos)])
    previous=data.pop('bundle',None)
    if outer is not None:
        if not set(outer)<={m['id'] for m in data['models']} or any(
            k not in data['places'] for rows in outer.values() for k in rows
        ):
            raise ValueError('Çevre yerleşimleri seçki ile uyuşmuyor')
        data['outer']=outer
    if kind=='project':data.pop('outer',None)
    if kind=='standalone' and previous is None and outer is None:return raw
    if kind=='project' and paths is None:
        datafile=Path(catalog) if catalog else ROOT.parents[1]/'Plan/katalog.json'
        paths={m['id']:f['path'] for m in read(datafile)['collection']
               for f in m['files'] if f['label']=='Tripo'}
    if kind!='standalone':
        links={}
        for m in data['models']:
            ident=m['id']
            if not re.fullmatch(r'[a-z0-9-]+',ident) or ident in links:
                raise ValueError('Geçersiz veya yinelenen model kimliği '+ident)
            category='Karakterler' if m['person'] else 'Nesneler'
            path=str(paths[ident]) if paths is not None else category+'/'+m['glb']
            path=path.replace('\\','/')
            if kind=='project':
                if not path.startswith('Varliklar/GLB/') or path.split('/')[-1]!=m['glb']:
                    raise ValueError('Seçkiyle uyuşmayan proje yolu '+path)
                path=path.removeprefix('Varliklar/')
            elif not path.startswith(category+'/'):
                raise ValueError('Yanlış model klasörü '+path)
            if (not path.endswith('.glb') or any(s in ('','.','..') for s in path.split('/'))
                or re.search(r'[:\x00-\x1f]',path)):
                raise ValueError('Geçersiz yerel GLB yolu '+path)
            links[ident]=('../' if kind=='project' else '')+quote(path,safe='/')
        if len(set(links.values()))!=len(links):
            raise ValueError('Birden fazla model aynı GLB dosyasına bağlı')
        data['bundle']={'kind':kind,'links':links}
    template=(ROOT/'galeri.html').read_text(encoding='utf-8')
    if template.count('__MODELS_DATA__')!=1:raise ValueError('Seçki şablonu geçersiz')
    result=template.replace('__MODELS_DATA__',js(data)).encode()
    if len(result)>=LIMIT:raise ValueError('Paket seçkisi 30 MiB sınırını aştı')
    return result

def write_gallery(items,scenes,target):
    source=(ROOT/'galeri.html').read_text(encoding='utf-8')
    assert source.count('__MODELS_DATA__')==1
    keys=('name','id','code','person','archive','ref','glb','scenes','dimensions','triangles')
    data=[{k:entry[k] for k in keys} for entry in items]
    places={key:scenes[key] for key in sorted({key for i in items for key in i['scenes']})}
    picture={(i,n):it['gallery']/(str(n)+'.webp') if n<10 else it['src'] for i,it in enumerate(items) for n in range(11)}
    actual=picture.copy()
    payload={'models':data,'places':places}
    def length(p):return (p.stat().st_size+2)//3*4
    estimated=len(source.encode())+len(js(payload).encode())+len(items)*90+sum(map(length,actual.values()))
    # Tek dosyanın boyutu sınırı aşarsa en ağır yan açılardan başla.
    # 45 derece ile Codex kaynağını diğer yönlerden daha yüksek çözünürlükte tut.
    for channels,side,q in (([0,2,3,4,5,6,7,8,9],452,74),([10],580,76),([0,2,3,4,5,6,7,8,9],360,70),([1,10],512,74),([0,2,3,4,5,6,7,8,9],310,63)):
        if estimated < LIMIT-32768:break
        keys_order=sorted((k for k in actual if k[1] in channels),key=lambda k:length(actual[k]),reverse=True)
        print('Boyut denetimi · ikincil önizlemeler',side,'px',flush=True)
        for k in keys_order:
            if estimated < LIMIT-32768:break
            file=picture[k]
            dis=sha(file.read_bytes())[:20]
            small=CACHE/'ek'/(dis+f'-{side}-{q}.webp')
            if not small.exists():atomic(small,compress(file,side,q))
            saving=length(actual[k])-length(small)
            if saving>0:estimated-=saving;actual[k]=small
    def b64(p):return base64.b64encode(p.read_bytes()).decode('ascii')
    for i,s in enumerate(data):
        s.update(images=[b64(actual[(i,p)]) for p in range(10)],draw=b64(actual[(i,10)]))
    file=source.replace('__MODELS_DATA__',js(payload)).encode()
    if len(file)>=LIMIT:raise ValueError('30 MiB aşıldı, önceki teslim korunuyor')
    atomic(target,file)
    print(f"{target} · {len(items)} model, {len(items)*10} açı, {len(places)} sahne · {len(file)/1048576:.2f} MiB",flush=True)

def test(target,items):
    CACHE.mkdir(exist_ok=True)
    errors=[]
    with server({'/':target}) as url,chromium() as browser:
        page=browser.new_page(locale='tr-TR',viewport={'width':1350,'height':850})
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r:errors.append('Beklenmeyen istek '+r.url[:100]) if r.url.split('#')[0]!=url+'/' and not r.url.startswith('data:') else None)
        page.route('**/*',lambda r:r.continue_() if r.request.url.split('#')[0]==url+'/' else r.abort())
        page.set_default_timeout(15000)
        page.goto(url+'/')
        if errors:raise RuntimeError(errors)
        page.context.set_offline(True)
        assert page.locator('.card').count()==len(items)
        assert page.locator('#angles button').count()==10
        def shot(name):
            page.evaluate('''async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images).filter(i=>i.getBoundingClientRect().width>0&&i.getBoundingClientRect().bottom>0&&i.getBoundingClientRect().top<innerHeight+10).map(i=>i.decode()));return true}''')
            assert page.evaluate('''()=>document.documentElement.scrollWidth<=innerWidth && document.querySelector('.viewer').scrollWidth<=document.querySelector('.viewer').clientWidth+1'''),name
            assert page.evaluate('''()=>Array.from(document.querySelectorAll(".card")).every(c=>!c.offsetWidth||c.scrollHeight<=c.clientHeight+1)'''),name
            page.screenshot(path=CACHE/(name+'.png'))
        shot('masaustu')
        page.locator('[data-group="person"]').click()
        assert page.locator('.card:visible').count()==sum(i['person'] for i in items)
        page.locator('#q').fill('ayse')
        assert page.locator('#code').inner_text()=='K31'
        page.locator('#q').fill('sogut')
        assert page.evaluate('''()=>filtered.length>0 && filtered.every(m=>m.scenes.some(id=>normalized([id,...places[id]].join(' ')).includes('sogut')))''')
        page.locator('#q').fill('XYZ987')
        assert page.locator('#empty').is_visible()
        page.locator('#reset').click()
        page.locator('.card[data-id="stall"]').click()
        page.locator('[data-mode="compare"]').click()
        assert page.locator('#drawing').is_visible() and page.locator('#picture').is_visible()
        shot('karsilastir')
        page.locator('#scenes').click()
        assert page.locator('#sceneList li').count()==len(next(i for i in items if i['id']=='stall')['scenes'])
        page.keyboard.press('Escape')
        page.locator('[data-mode="source"]').click()
        assert page.locator('#refDetails').is_visible() and not page.locator('#turn').is_visible()
        page.locator('[data-mode="model"]').click()
        for n in range(10):
            page.locator(f'[data-angle="{n}"]').click()
            assert page.evaluate('async()=>{await document.getElementById("picture").decode();return document.getElementById("picture").naturalWidth>280}')
        page.keyboard.press('ArrowRight')
        assert page.locator('[data-angle="0"]').get_attribute('aria-pressed')=='true'
        page.keyboard.press('ArrowRight')
        for w,h,key in [(390,844,'telefon'),(667,375,'yatay'),(320,568,'dar')]:
            page.set_viewport_size({'width':w,'height':h})
            page.locator('#mobile').click()
            assert page.locator('#shelf').is_visible()
            if key=='telefon':shot('liste')
            page.locator('.card[data-id="guard"]').click()
            assert page.locator('#code').inner_text()=='K01' and not page.locator('#shelf').is_visible()
            shot(key)
            page.locator('#expand').click()
            assert page.locator('.viewer.large').is_visible()
            page.keyboard.press('Escape')
            assert not page.locator('.viewer.large').count()
        for w,h in [(360,640),(568,320),(768,1024),(844,390),(1024,768),(1440,900)]:
            page.set_viewport_size({'width':w,'height':h})
            assert page.evaluate('''()=>{
              for(const mode of ['source','compare','model']){
                setMode(mode);
                const v=$('viewer'),pane=$('view').getBoundingClientRect(),m=$('picture').getBoundingClientRect();
                if(v.clientWidth<v.scrollWidth-1||v.clientHeight<v.scrollHeight-1||document.documentElement.scrollWidth>innerWidth)return false;
                if(m.width&&(m.width>pane.width+1||m.height>pane.height+1||m.top<pane.top-1))return false;
              }
              return true
            }'''),(w,h)
        assert not errors,errors
        decoded=page.evaluate('''async()=>{let count=0;for(const m of models)for(const s of [...m.images,m.draw]){const im=new Image();im.src=image(s);await im.decode();if(im.naturalWidth<200||im.naturalHeight<200)throw Error(m.id);count++}return count}''')
        assert decoded==11*len(items)
        assert not errors,errors
        print(f'Doğrulandı · {decoded} gömülü görsel. On ekran düzeni, arama, grup, sahneler, açı, kaynak, karşılaştırma ve geniş görünüm.',flush=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo',type=Path,default=ROOT.parents[2])
    parser.add_argument('--pilot',action='store_true',help='Sekiz temsili modelle ön deneme yap')
    parser.add_argument('--cache-only',action='store_true',help='Yeni modellerin görünümlerini önbelleğe al')
    parser.add_argument('--paket',choices=('models','project'),help='Mevcut seçkiyi bağlantılı bir paket kopyasına dönüştür')
    parser.add_argument('--cikti',type=Path,help='Paket dizinindeki Secim.html dosyasının yolu')
    parser.add_argument('--strict',action='store_true',help='Uyuşmayan katalog satırı varsa dur')
    parser.add_argument('--test',action='store_true',help='Tek dosyayı telefon ve masaüstünde doğrula')
    args=parser.parse_args()
    repo=args.repo.resolve()
    if args.paket or args.cikti:
        if not (args.paket and args.cikti) or args.pilot or args.cache_only or args.test or args.strict:
            parser.error('--paket ve --cikti birlikte kullanılır. Önce bağımsız seçkiyi derleyip denetle.')
        source=repo/'Varliklar/Tripo/Secim.html'
        if args.cikti.resolve()==source.resolve():
            parser.error('Paket kopyası için bağımsız seçkiden ayrı bir yol belirt.')
        atomic(args.cikti,package_gallery(source,args.paket,catalog=repo/'Varliklar/Plan/katalog.json'))
        print(args.cikti)
        return
    items,scenes,skipped=load_items(repo,args.pilot)
    if args.strict and skipped:raise ValueError(skipped)
    render(items,repo)
    if not args.cache_only:
        target=CACHE/'Deneme.html' if args.pilot else ROOT.parent/'Secim.html'
        write_gallery(items,scenes,target)
        if args.test:test(target,items)
if __name__=='__main__':main()
