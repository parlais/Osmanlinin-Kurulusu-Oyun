#!/usr/bin/env python3
"""Salon'un üretilen dağıtımını sınar. Ağ yalnızca yerel HTML ve arşiv GLB'si içindir."""

import argparse
import contextlib
import hashlib
import http.server
import json
from pathlib import Path
import re
import shutil
import struct
import threading
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


@contextlib.contextmanager
def sun(file):
    class Local(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            path = urlsplit(self.path).path
            if path == '/':
                source = file
            elif re.fullmatch(r'/(?:Hareket/)?GLB/[a-z0-9-]+\.glb|/Hareket/Paket/[a-z0-9-]+\.js', path):
                source = file.parent / path[1:]
            else:
                return self.send_error(404)
            if not source.is_file():
                return self.send_error(404)
            self.send_response(200)
            self.send_header('Content-Type', {'.html':'text/html; charset=utf-8', '.glb':'model/gltf-binary',
                                              '.js':'application/javascript; charset=utf-8'}[source.suffix.lower()])
            self.send_header('Content-Length', str(source.stat().st_size))
            self.end_headers()
            with source.open('rb') as stream:
                shutil.copyfileobj(stream, self.wfile)

        def log_message(self, *_):
            pass

    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), Local) as server:
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/'
        finally:
            server.shutdown()
            worker.join()


def ready(page, key=''):
    page.wait_for_function('''key => !document.querySelector('#error').hidden ||
       (document.querySelector('#loading').hidden && !document.querySelector('#play').disabled &&
       (!key || location.hash.startsWith('#'+key+'/')))''', arg=key)
    assert not page.is_visible('#error'), (key, page.text_content('#error'))
    page.evaluate('() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')


def glb(raw):
    magic, ver, size, n, tag = struct.unpack_from('<4sIII4s', raw)
    assert (magic, ver, size, tag) == (b'glTF', 2, len(raw), b'JSON')
    return json.loads(raw[20:20+n])


def download(page, file, key):
    link = page.locator('#download')
    mode = page.get_attribute('body','data-mode')
    archive, local = mode=='arsiv', mode=='yerel'
    if archive:
        page.context.set_offline(False)
    with page.expect_download() as event:
        link.click()
    item = event.value
    raw = item.path().read_bytes()
    if archive or local:
        assert item.suggested_filename == key+'.glb'
        folder = 'Hareket/GLB/' if local else './GLB/'
        assert link.get_attribute('href') == folder + key + '.glb'
        assert raw == (file.parent / folder / (key+'.glb')).read_bytes()
        if archive:
            page.context.set_offline(True)
    else:
        assert item.suggested_filename == key+'-hareket.glb'
    doc = glb(raw)
    assert ('EXT_meshopt_compression' in doc.get('extensionsRequired', [])) != (archive or local)
    assert len(doc['skins'][0]['joints']) == int(page.text_content('#jointCount').split()[0])
    clips = page.locator('#selector option').evaluate_all('items => items.map(item => item.value)')
    assert clips == [clip['name'] for clip in doc['animations']]
    assert all(x['channels'] for x in doc['animations'])
    item.delete()
    print(f'{mode} · {item.suggested_filename} · {len(raw):,} bayt', flush=True)


def changed(page, selector='#studio'):
    return hashlib.sha256(page.locator(selector).screenshot()).digest()


def controls(page):
    before = changed(page)
    page.click('#face')
    page.wait_for_selector('#face[aria-pressed=true]')
    assert page.url.endswith('/yuz') and changed(page) != before
    if page.text_content('#atlas'):
        assert page.is_visible('#atlas') and 'Tüm modelde' in page.text_content('#atlas')
    page.keyboard.press('y')
    page.wait_for_selector('#face[aria-pressed=false]')
    assert not page.url.endswith('/yuz') and page.is_hidden('#atlas')
    page.click('#bones')
    assert page.is_visible('#joints') and changed(page) != before
    page.focus('#time')
    page.keyboard.press('ArrowRight')
    page.wait_for_function("()=>Number(document.querySelector('#time').value)>0")
    page.keyboard.press('ArrowLeft')
    assert page.input_value('#time') == '0'
    page.click('#side')
    page.wait_for_selector('#side[aria-pressed=true]')
    side = changed(page)
    box = page.locator('#view').bounding_box()
    x, y = box['x'] + box['width']*.5, box['y'] + box['height']*.5
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x+52, y+26, steps=5)
    page.mouse.up()
    page.wait_for_selector('#side[aria-pressed=false]')
    assert changed(page) != side
    page.click('#front')
    page.wait_for_selector('#front[aria-pressed=true]')
    near = changed(page)
    page.click('#near')
    assert changed(page) != near
    page.click('#back')
    page.wait_for_selector('#back[aria-pressed=true]')
    page.click('#reset')
    page.click('#bones')
    page.click('#expand')
    assert page.is_hidden('.mast') and page.is_visible('#play')
    page.keyboard.press('Escape')
    assert page.is_visible('.mast')
    page.click('#help')
    assert page.is_visible('#info') and page.text_content('#renderInfo')
    page.keyboard.press('Escape')
    assert not page.is_visible('#info')
    page.click('#play')
    page.wait_for_function("() => +document.querySelector('#time').value>.05")
    page.click('#play')
    page.click('#rewind')
    assert page.input_value('#time') == '0'
    page.select_option('#rate', '2')
    page.click('#repeat')
    page.eval_on_selector('#time', "t=>{t.value=t.max*.98;t.dispatchEvent(new Event('input'))}")
    page.click('#play')
    page.wait_for_function("() => Math.abs(document.querySelector('#time').value-document.querySelector('#time').max)<.00001")
    page.wait_for_selector('#play[aria-label=Oynat]')
    page.click('#repeat')
    page.click('#play')
    page.wait_for_function("() => +document.querySelector('#time').value<+document.querySelector('#time').max*.8")
    page.click('#play')
    page.click('#rewind')
    page.select_option('#rate','1')


def layout(page):
    page.fill('#q', 'zzzz')
    assert page.is_visible('#empty')
    page.click('#clear')
    assert page.is_hidden('#empty')
    if page.locator('[data-id=ayse]').count():
        if page.locator('[data-id=davud]').count():
            page.fill('#q', 'KAYSERI')
            assert page.locator('.character:visible').get_attribute('data-id')=='davud'
        page.fill('#q', 'AYSE')
        assert page.locator('.character:visible').count() == 1
        page.press('#q','Enter')
        ready(page, 'ayse')
        page.fill('#q','')
    for w, h in [(1024, 720), (900, 600), (820, 1024), (667, 375), (568, 320), (390, 760), (320, 568)]:
        page.set_viewport_size(dict(width=w, height=h))
        ready(page)
        clipped = page.evaluate('''() => [...document.querySelectorAll(
           'main button:enabled, main a, #time, main select, #name, #studio, .mast button'
        )].filter(el=>{
         if(!el.offsetWidth) return false;
         const box=el.getBoundingClientRect();
         return box.bottom>innerHeight+1 || box.top<0 || box.left<0 || box.right>innerWidth+1 ||
          el.id==='studio' && box.height<110 || el.id==='time' && box.width<45;
        }).map(el=>[el.id||el.className,el.getBoundingClientRect()])''')
        assert not clipped, (w,h,clipped)
    assert page.is_visible('#selector') and not page.is_visible('#clips')
    page.tap('#face')
    page.wait_for_selector('#face[aria-pressed=true]')
    page.tap('#browse')
    assert page.is_visible('#shelf') and page.get_attribute('main','inert') is not None
    page.locator('.character').first.tap()
    ready(page)
    assert not page.is_visible('#shelf')
    assert page.url.endswith('/yuz')
    page.tap('#face')
    page.wait_for_selector('#face[aria-pressed=false]')
    page.select_option('#selector', index=1)
    ready(page)
    assert page.url.endswith('/'+page.input_value('#selector'))
    page.set_viewport_size(dict(width=1220, height=740))
    ready(page)
    assert page.is_visible('#shelf') and page.is_hidden('#browse')


def data_race(page, keys):
    # Gecikmiş bir ağ çözümü, son seçilen iskeleti değiştirmemeli.
    rapid = [*keys[:3],keys[-1]]
    page.evaluate('''ids=>{
      for (const id of ids) document.querySelector('[data-id="'+id+'"]').click()
    }''',rapid)
    ready(page, rapid[-1])
    assert page.url.split('#')[-1].split('/')[0] == rapid[-1]


# Aynı gerçek klibi iki zamanda örnekle. Görüntü veya çizgiler sabitse sayaç
# ilerlese bile sınama başarısız olmalı.
SAMPLE = """async withImage => {
 const scene=document.querySelector('#view'), overlay=document.querySelector('#joints');
 const thumb=document.createElement('canvas');thumb.width=211;thumb.height=245;
 const ctx=thumb.getContext('2d'),bar=document.querySelector('#time');
 const state=[];
 function pixels(c) {
  const {width:w,height:h}=c;
  const a=c.getContext('2d').getImageData(0,0,w,h).data;
  let count=0,hash=0,top=h,bottom=0,center=0;
  for(let i=0;i<a.length;i+=12) {
   if (!a[i+3])continue;
   const y=Math.floor(i/(4*w));
   if (y>h*.36 && y<h*.64 && Math.abs(i/4%w-w*.5)<h*.044) center++;
   top=Math.min(top,y);bottom=Math.max(bottom,y);
   count++; hash=Math.imul(hash^i^a[i]^a[i+1]<<8^a[i+2]<<16,16777619);
  }
  return {count,hash,top,bottom,h,center}
 }
 const wait=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
 for(const button of document.querySelectorAll('[data-clip]')) {
  button.click();await wait();
  const start=pixels(scene),boneStart=pixels(overlay);
  bar.value=bar.max*.38;bar.dispatchEvent(new Event('input'));
  await wait();
  const later=pixels(scene),boneEnd=pixels(overlay);
  const row={name:button.innerText,clip:button.dataset.clip,start,later,boneStart,boneEnd};
  if(withImage) {
   const w=scene.height*thumb.width/thumb.height;
   ctx.clearRect(0,0,thumb.width,thumb.height);
   ctx.drawImage(scene,(scene.width-w)/2,0,w,scene.height,0,0,thumb.width,thumb.height);
   row.img=thumb.toDataURL('image/webp',.91)
  }
  state.push(row)
 }
 return state;
}"""


def each(browser, page, keys, out, face):
    page.set_viewport_size(dict(width=700,height=520))
    if face:
        page.click('#face')
        page.wait_for_selector('#face[aria-pressed=true]')
    if not page.is_visible('#joints'):
        page.click('#bones')
    if out:
        out.mkdir(parents=True, exist_ok=True)
    count = 0
    for batch in range(0, len(keys), 5):
        selected = keys[batch:batch+5]
        pictures = []
        for key in selected:
            page.eval_on_selector(f'[data-id="{key}"]','el=>el.click()')
            ready(page,key)
            rows = page.evaluate(SAMPLE, bool(out))
            assert rows, key
            title = page.text_content('#name')
            pictures.append([])
            for row in rows:
                context = key, row['clip']
                for start, end in [('start','later'),('boneStart','boneEnd')]:
                    a, b = row[start], row[end]
                    assert min(a['count'],b['count'])>15 and a['hash']!=b['hash'], (context,start,a,b)
                    if start=='start':
                        for frame in [a,b]:
                            if face:
                                # Sırttaki sepet kadrajdan taşabilir. Yakın planda
                                # merkezdeki yüz bölgesinin doluluğuna bak.
                                assert frame['center']>frame['h']**2*.002, (context,frame)
                            else:
                                assert frame['top']>0 and frame['bottom']<frame['h']-1, (context,frame)
                if out:
                    pictures[-1].append([title+' · '+row['name'], row['img']])
                count += 1
        if out:
            sheet=browser.new_page(viewport={'width':211*len(selected),'height':274*max(map(len,pictures))})
            sheet.set_content('<meta charset=utf-8><style>body{margin:0;display:flex;background:#f3eddf;'
                              'font:12px/14px sans-serif;color:#16463d;text-align:center}'
                              'figure{width:211px;margin:0}figcaption{height:29px}img{display:block}</style>')
            sheet.evaluate("""async cols=>{
             const ready=[];
             for(const col of cols) {
              const node=document.createElement('div');document.body.append(node);
              for(const [label,uri] of col) {
               const figure=document.createElement('figure'),caption=document.createElement('figcaption');
               caption.textContent=label;
               const img=new Image();img.src=uri;
               ready.push(img.decode());
               figure.append(caption,img);node.append(figure);
              }
             } await Promise.all(ready)
            }""", pictures)
            prefix='Yuzler' if face else 'Pozlar'
            sheet.screenshot(path=out/f'{prefix}-{batch+1:02d}.png')
            sheet.close()
        print(f'{batch+len(selected)}/{len(keys)} karakter · {count} hareket',flush=True)


def run(args):
    mode = 'webgl' if args.webgl else 'cpu'
    opts = ['--enable-unsafe-swiftshader','--use-angle=swiftshader'] if args.webgl else ['--disable-webgl']
    with sun(args.html) as url, sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=shutil.which('chromium'), args=opts)
        page=browser.new_page(viewport={'width':1220,'height':740}, reduced_motion='reduce', has_touch=True)
        page.set_default_timeout(45000)
        errors=[]
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('console', lambda msg: errors.append(msg.text[:200]) if msg.type=='error' else None)
        page.on('request', lambda req: errors.append(req.url[:180])
                if not req.url.startswith((url,'blob:','data:')) else None)
        page.goto(url)
        local = page.get_attribute('body','data-mode')=='yerel'
        if not local:
            page.context.set_offline(True)
        ready(page)
        assert page.get_attribute('body','data-renderer') == mode
        keys=page.locator('.character').evaluate_all('items=>items.map(b=>b.dataset.id)')
        tags=page.locator('[data-motion]').evaluate_all('items=>items.map(b=>b.dataset.motion)')
        assert len(set(keys))==len(keys)
        if local:
            assert not tags
            for key in keys:
                assert (args.html.parent / 'Hareket' / 'Paket' / (key+'.js')).is_file()
                assert (args.html.parent / 'Hareket' / 'GLB' / (key+'.glb')).is_file()
        else:
            assert sorted(keys)==sorted(tags)
        assert page.get_attribute('#play','aria-label') == 'Oynat'
        key=page.url.split('#')[-1].split('/')[0]
        download(page, args.html, key)
        controls(page)
        print('Denetimler doğrulandı.', flush=True)
        layout(page)
        print('Mobil ekranlar doğrulandı.', flush=True)
        data_race(page, keys)
        if args.hepsi or args.kareler:
            each(browser,page,keys,args.kareler,args.yuz)
        browser.close()
        assert not errors, errors
        print(f'{mode} · {len(keys)} karakter · indirme, kamera, iskelet, oynatma, arama ve 7 ekran boyutu geçti.')


if __name__ == '__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('html',type=Path)
    cli.add_argument('--webgl',action='store_true',help='Canvas yerine WebGL 2 yolunu sına.')
    cli.add_argument('--hepsi',action='store_true',help='Canvas ile her klipte iki ayrı gerçek poz doğrula.')
    cli.add_argument('--yuz',action='store_true',help='Tüm kare denetimlerini yüz yakın planıyla uygula.')
    cli.add_argument('--kareler',type=Path,help='Tüm kliplerden karşılaştırma görüntüleri yaz.')
    args=cli.parse_args()
    if args.yuz:
        args.hepsi=True
    if args.webgl and (args.hepsi or args.kareler):
        cli.error('Toplu kare karşılaştırması Canvas 2B yolunu kullanır.')
    if not args.html.is_file():
        cli.error('Derlenmiş HTML gerekli.')
    run(args)
