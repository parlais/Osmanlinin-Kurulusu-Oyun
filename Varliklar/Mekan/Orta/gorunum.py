"""Ankara’da tarihî yapıları geçici Chromium oturumunda iki açıdan inceler."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
SAYFA="""<!doctype html><meta charset="utf-8"><title>Ankara mimari denetimi</title>
<style>html,body{padding:0;margin:0;background:#f2e5c7;color:#442e20;font:17px Georgia,serif}
label{position:absolute;text-align:center;width:500px;height:28px}canvas{display:block}</style>"""
SAHNE="""async ([s,arka,doku])=>{
 const T=await import('/Kaynak/oyun3d/node_modules/three/build/three.module.js');
 const {siteIds,siteNames,createSite,useArchitectureAtlas}=await import('./modeller.mjs');
 const texture=doku?await new T.TextureLoader().loadAsync('../Referans/Doku.png'):null;
 if(texture){texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4}
 useArchitectureAtlas(texture);
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 const unit=500;
 renderer.setSize(3*unit,2*unit);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.setScissorTest(true);renderer.setClearColor(0xf2e5c7);
 document.body.appendChild(renderer.domElement);
 const list=siteIds.slice((s-1)*6,s*6);
 for(const [i,id] of list.entries()){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,120);
  const root=createSite(T,id);
  const box=new T.Box3().setFromObject(root), center=box.getCenter(new T.Vector3());
  scene.add(root);
  const offset=id==='ankara-akkopru'?new T.Vector3(arka?-41:41,13,arka?-14:14):new T.Vector3(arka?-18:19,arka?15:21,arka?-34:34);
  camera.position.copy(center).add(offset);camera.lookAt(center);camera.updateMatrixWorld();
  const ext=new T.Box3(),v=new T.Vector3();
  for(const o of root.children){
   const pos=o.geometry.attributes.position;
   for(let i=0;i<pos.count;i++)ext.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(camera.matrixWorldInverse));
  }
  const mid=ext.getCenter(new T.Vector3()),size=ext.getSize(new T.Vector3());
  const r=Math.max(size.x,size.y)*.584;
  camera.left=mid.x-r;camera.right=mid.x+r;camera.top=mid.y+r*.949;camera.bottom=mid.y-r*1.051;
  camera.updateProjectionMatrix();
  const hemi=new T.HemisphereLight(0xfff9ec,0xe5c8a9,1.69);
  const sun=new T.DirectionalLight(0xffeed2,2.27);
  sun.position.set(arka?10:-12,18,arka?-13:14);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:70});
  sun.shadow.normalBias=.029;sun.shadow.bias=-.0002;
  const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.17}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.01;floor.receiveShadow=true;
  scene.add(hemi,sun,floor);
  const x=(i%3)*unit,y=(1-Math.floor(i/3))*unit;
  renderer.setViewport(x,y,unit,unit);renderer.setScissor(x,y,unit,unit);
  renderer.render(scene,camera);
  const label=document.createElement('label');
  label.style.top=((Math.floor(i/3)+1)*unit-26)+'px';label.style.left=x+'px';
  label.textContent=siteNames[id];document.body.append(label);
 }
 if(renderer.getContext().getError()!==0)throw Error("WebGL hatası");
 return list;
}"""

class Sunucu(SimpleHTTPRequestHandler):
    def log_message(self,*_):
        pass
    def do_GET(self):
        if self.path.endswith('/_denetim.html'):
            self.send_response(200)
            self.send_header('Content-type','text/html; charset=utf-8')
            self.end_headers()
            self.wfile.write(SAYFA.encode())
        else:
            super().do_GET()

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('sayfa',nargs='*',type=int,help='A paftası numarası')
    parser.add_argument('--duz',action='store_true',help='Atlas dokusuz görünüm')
    parser.add_argument('--arka',action='store_true',help='Arka cepheleri göster')
    args=parser.parse_args()
    pages=args.sayfa or list(range(1,1+len(list((HERE/'Referanslar').glob('A??.png')))))
    out=HERE/'__pycache__'
    out.mkdir(exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Sunucu,directory=str(ROOT))) as srv:
        Thread(target=srv.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{srv.server_port}/Varliklar/Mekan/Orta/_denetim.html'
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
            try:
                page=browser.new_page(viewport={'width':1500,'height':1000})
                errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                for n in pages:
                    page.goto(url)
                    ids=page.evaluate(SAHNE,[n,args.arka,not args.duz])
                    assert len(ids)==6 and not errors,(ids,errors)
                    target=out/f"A{n:02d}-{'arka' if args.arka else 'on'}{'-duz' if args.duz else ''}.png"
                    page.screenshot(path=target)
                    print(target.name,'·',', '.join(ids))
            finally:
                browser.close()
                srv.shutdown()

if __name__=="__main__":
    main()
