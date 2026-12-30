"""Çizim defterinin her sayfasını, seçimini ve büyütülmüş PNG görünümünü doğrula."""
from sina import *
def test(path,out):
    file=path.resolve()/'Cizimler.html'
    out.mkdir(exist_ok=True,parents=True)
    specs=json.loads((path/'Cizimler.json').read_bytes())
    with serve(file) as url,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
        tab=browser.new_page(viewport={'width':1400,'height':1050},reduced_motion='reduce')
        tab.set_default_timeout(55000)
        errors=[]
        tab.on('pageerror',lambda e:errors.append(str(e)[:120]))
        tab.on('response',lambda r:errors.append(str(r.status)+' '+r.url[:120]) if r.status>=400 else None)
        tab.goto(url+'#K31')
        def wait():
            return tab.evaluate("""async()=>{let pics=[...document.querySelectorAll('section img')];
                await Promise.all(pics.map(p=>p.decode()));
                return pics.map(p=>[p.getAttribute('src'),p.naturalWidth,p.naturalHeight])}""")
        def check(code):
            view=wait()
            assert len(view)==7 and tab.url.endswith('#'+code),code
            assert {f[0] for f in view}=={q['dosya'] for q in specs[code].values()}
            for src,w,h in view:
                row=specs[code][Path(src).stem]
                assert [w,h]==[row['genislik'],row['yukseklik']]
            assert tab.locator('#site').get_attribute('href')=='Yerlesim.html#'+code
            if tab.locator('#hd').is_visible():
                assert tab.locator('#hd').get_attribute('href')=='Kadro.html#'+code+'/face'
                assert (path/'Modeller'/(code+'.glb')).is_file()
        check('K31')
        def onscreen(k):
            tab.wait_for_function("""key=>{
              const a=document.querySelector('#list').getBoundingClientRect();
              const b=document.getElementById('entry-'+key).getBoundingClientRect();
              return b.top>=a.top-2&&b.bottom<=a.bottom+2&&b.left>=a.left-2&&b.right<=a.right+2;
            }""",arg=k,timeout=2500)
        onscreen('K31')
        tab.screenshot(path=out/'ayse.jpg',full_page=True,quality=94)
        check_search(tab,'query','entry')
        tab.locator('#query').fill('yusuf');tab.locator('#query').press('Enter')
        check('K36')
        tab.locator('#query').fill('az001')
        tab.locator('#clear').click()
        tab.locator('[data-tab=body]').click()
        assert tab.locator('section:visible button').count()==4
        tab.locator('#body button').first.click()
        tab.keyboard.press('ArrowLeft')
        assert tab.locator('#image').get_attribute('src').endswith('/Sag.png')
        tab.evaluate("document.querySelector('#image').decode()")
        tab.locator('#zoom').click()
        assert tab.evaluate("document.querySelector('#image').width===document.querySelector('#image').naturalWidth")
        with tab.expect_download() as ev:tab.locator('#save').click()
        assert hashlib.sha256(ev.value.path().read_bytes()).hexdigest()==specs['K36']['Sag']['sha256']
        tab.keyboard.press('Escape')
        tab.locator('[data-tab=face]').click()
        assert tab.locator('section:visible button').count()==3
        tab.locator('#face button').last.click()
        tab.locator('#go-right').click()
        assert tab.locator('#image').get_attribute('src').endswith('/Yuz.png')
        tab.locator('#back').click();tab.locator('[data-tab=all]').click()
        for w,h in [(320,700),(375,730),(540,822),(618,800),(740,472),(890,720),(905,834),(1030,760),(1200,805),(1670,1060)]:
            tab.set_viewport_size({'width':w,'height':h})
            onscreen('K36')
            assert tab.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),w
            if w in (320,905,1200):tab.screenshot(path=out/f'boy-{w}.jpg',full_page=True,quality=90)
        for k in specs:
            tab.locator('#entry-'+k).click();check(k)
        print(len(specs),'kişi ve',7*len(specs),'çizim denetlendi',flush=True)
        assert not errors,errors
        browser.close()
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('dir',type=Path);ap.add_argument('out',type=Path)
    a=ap.parse_args();test(a.dir,a.out)
