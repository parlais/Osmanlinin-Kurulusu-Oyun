"""Yerel modellerden taşınabilir GLB üret, dosyayı yeniden açıp karşılaştır.

Oyun paketinin bağımlılıklarına ek olarak yalnız bu toplu üretim için Python
Playwright ve Chromium yeterli. Tarayıcı bu çalıştırmada ağdan içerik almaz.
"""
import argparse
from base64 import b64decode
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from threading import Thread
import sys

from playwright.sync_api import sync_playwright
HERE = Path(__file__).resolve().parent
ART = HERE.parent
ROOT = ART.parent
GAME = ROOT / 'Kaynak' / 'oyun3d'
sys.path.insert(0,str(ART/'Tripo'))
from aktar import check_glb

class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

DOCUMENT = """
<!DOCTYPE html><meta charset="utf-8"><base href="/Varliklar/">
<link rel="icon" href="data:,">
<script type="importmap">{"imports":{
  "three":"/Kaynak/oyun3d/node_modules/three/build/three.module.js",
  "three/addons/":"/Kaynak/oyun3d/node_modules/three/examples/jsm/"
}}</script>
<script type="module">
import {Depot,buildings,growing,sites,props,hasCadre} from './Atolye/depo.mjs';
import {periods} from './Mekan/evreler.mjs';
import {cargo,variants} from './Tripo/urunler.mjs';
import {exportGlb,checkGlb} from './Atolye/aktar.mjs';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
const depot=new Depot();
window.create=async ({id,level,alternative,limit,compact})=>{
 const job={studio:alternative};
 await depot.prepare([id],job);
 const obj=depot.make(id,level,alternative);
 const data=compact?await new GLTFExporter().parseAsync(obj,{binary:true,maxTextureSize:640}):await exportGlb(obj,limit);
 const metrics=await checkGlb(obj,data);
 const blob=new Blob([data],{type:'model/gltf-binary'}),reader=new FileReader();
 const base64=await new Promise((resolve,reject)=>{
  reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(blob)
 });
 return {metrics,base64}
};
window.lists={buildings:Array.from(buildings),sites:Array.from(sites),props:Array.from(props),growing,hasCadre,periods,cargo,variants};
</script>
"""

def export(browser, base, args):
    page=browser.new_page()
    failures=[]
    page.on('pageerror', lambda e:failures.append(str(e)))
    page.on('console', lambda msg:print(msg.type,msg.text[:220],flush=True) if msg.type in ('warning','error') else None)
    page.route(base+'/favicon.ico',lambda route:route.fulfill(status=204))
    page.goto(base+'/Varliklar/Atolye/')
    page.set_content(DOCUMENT)
    page.wait_for_function('!!window.lists',timeout=20000)
    libraries=page.evaluate('window.lists')
    buildings=tuple(libraries['buildings'])
    stuff=tuple(libraries['props'])
    sites=tuple(libraries['sites'])
    cast=tuple(a['id'] for a in json.loads((ART/'Plan'/'plan.json').read_text(encoding='utf8'))['assets']
               if a['category']=='kadro' and libraries['hasCadre'])
    groups={'mekan':buildings,'esya':stuff,'donem':sites,'kadro':cast,'hepsi':buildings+stuff+sites+cast}
    models=('horse',*libraries['cargo']) if args.oyun else args.ids or groups[args.grup]
    output=ART/'GLB'
    queries=[]
    for k in models:
        if args.oyun:
            queries.append((k,1,k!='horse',GAME/'Kervan'/f'{k}.glb'))
            continue
        if k not in groups['hepsi']:
            raise SystemExit('Üretici bulunamadı. '+k)
        if not args.ileri:
            queries.append((k,1,False,(output/'Donem' if k in sites else output)/(k+'.glb')))
        if not args.temel and k in libraries['growing']:
            for stage in [2,3]:
                queries.append((k,stage,False,output/'Gelisim'/f'{k}-{stage}.glb'))
        if not args.temel and k in libraries['periods']:
            for stage in range(2,len(libraries['periods'][k]['names'])+1):
                queries.append((k,stage,False,output/'Evre'/f'{k}-{stage}.glb'))
        if not args.temel and (k=='ali' or k in libraries['variants']):
            queries.append((k,1,True,output/'Cesit'/f'{k}-tripo.glb'))
    if not queries:
        raise RuntimeError('Seçilen grupta üretilecek model bulunamadı.')
    totals=[0,0,0]
    for i,(k,level,alt,path) in enumerate(queries,1):
        src=k=='horse' or alt
        key={'id':k,'level':level,'alternative':alt,'limit':2048 if src else 1024 if k in cast or k in buildings or k in sites else 768}
        key['compact']=args.oyun
        try:
            result=page.evaluate('key=>window.create(key)',key)
            raw=b64decode(result['base64'],validate=True)
            report=check_glb(raw)
            assert report['triangles']==round(result['metrics']['triangles'])
            if failures:
                raise RuntimeError(failures[-1])
            path.parent.mkdir(parents=True,exist_ok=True)
            if not path.exists() or raw!=path.read_bytes():
                tmp=path.with_suffix('.glb.tmp')
                tmp.write_bytes(raw)
                tmp.replace(path)
            totals[0]+=1
            totals[1]+=len(raw)
            totals[2]+=report['triangles']
            print(f"{i:3}/{len(queries)} {path.name}  {len(raw)} bayt  {report['triangles']} üçgen  {report['images']} doku",flush=True)
        except Exception:
            print('Tamamlanamayan model',path.name,file=sys.stderr)
            raise
    print(f"{totals[0]} GLB hazır. {totals[1]/1048576:.2f} MiB, {totals[2]} üçgen.")
    page.close()


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('ids',nargs='*',help='Seçili modeller. Örnek olarak basket market boat.')
    parser.add_argument('--grup',choices=['mekan','esya','donem','kadro','hepsi'],default='hepsi')
    group=parser.add_mutually_exclusive_group()
    group.add_argument('--temel',action='store_true',help='Yalnız ana modeller.')
    group.add_argument('--ileri',action='store_true',help='Yalnız ikinci ve üçüncü aşamalar ile ek çeşitler.')
    group.add_argument('--oyun',action='store_true',help='Ana harita için beş küçük kervan modeli.')
    args=parser.parse_args()
    if args.oyun and args.ids:
        parser.error('--oyun beş modelin tamamını üretir.')
    if not (GAME/'node_modules'/'three').exists():
        parser.error('Proje bağımlılıklarını önce derle.py ile kurun.')
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=str(ROOT))) as srv:
        thread=Thread(target=srv.serve_forever,daemon=True)
        thread.start()
        try:
            with sync_playwright() as driver:
                binary=which('chromium') or which('google-chrome')
                with driver.chromium.launch(executable_path=binary) as browser:
                    export(browser,'http://127.0.0.1:'+str(srv.server_port),args)
        finally:
            srv.shutdown()
            thread.join()

if __name__=='__main__':
    main()
