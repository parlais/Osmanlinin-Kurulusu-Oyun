"""İki sürüm, yedi çizim, gömülü indirme, HD açma ve toplu ZIP işlevlerini sına."""
from sina import *
from tempfile import TemporaryDirectory
from zipfile import ZipFile
def inspect_zip(p):
    with ZipFile(p) as z:
        assert z.testzip() is None
        data=json.loads(z.read('Kadro.json'))
        assert len(data)+2==len(z.namelist())
        for row in data:
            raw=z.read(row['dosya'])
            assert row['sha256']==hashlib.sha256(raw).hexdigest()
            n=int.from_bytes(raw[12:16],'little')
            doc=json.loads(raw[20:20+n])
            assert len(doc['animations'])==4
            assert row['hareketler']==[c['name'] for c in doc['animations']]
            assert row['eklem']==len(doc['skins'][0]['joints'])
    print(len(data),'hafif GLB ve ZIP denetlendi',flush=True)
    return len(data)
def player(tab):
    tab.wait_for_selector('#screen iframe')
    sub=tab.locator('#screen iframe').element_handle().content_frame()
    sub.wait_for_function("document.body.dataset.ready==='yes'")
    return sub
def go(a):
    target=a.file.resolve()
    out=a.out.resolve();out.mkdir(exist_ok=True,parents=True)
    with serve(target) as url,sync_playwright() as pw,TemporaryDirectory() as tmp:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),
                args=['--disable-webgl'] if a.cpu else ['--enable-unsafe-swiftshader'])
        tab=browser.new_page(viewport={'width':1350,'height':864},reduced_motion='reduce',accept_downloads=True)
        tab.set_default_timeout(90000)
        errors=[]
        tab.on('pageerror',lambda e:errors.append(str(e)[:192]))
        tab.on('console',lambda m:print('Tarayıcı',m.text[:180],flush=True) if m.type=='error' else None)
        tab.goto(url)
        assert not errors,errors
        assert tab.locator('#allPlaces').get_attribute('href')=='Yerlesim.html'
        assert tab.locator('#allTasks').get_attribute('href')=='Uretim.html'
        assert tab.locator('#movie').get_attribute('href')=='Kadro.mp4'
        info=tab.evaluate("JSON.parse(document.getElementById('index').textContent)")
        if not a.skip_zip:
            with tab.expect_download(timeout=180000) as event:tab.locator('#pack').click()
            archive=event.value.path()
            assert inspect_zip(archive)==len(info)
            event.value.delete()
        check_search(tab,'q','card')
        tab.locator('#q').fill('q00000');tab.locator('#clear').click()
        assert tab.locator('.card:visible').count()==len(info)
        keys=a.ids or [i['code'] for i in info]
        for number,k in enumerate(keys):
            desc=next(i for i in info if i['code']==k)
            tab.locator('#card-'+k).click()
            fr=player(tab)
            stat=fr.evaluate('window.ayse.state()')
            assert stat['models'][1]['tri']==desc['mini']
            fr.evaluate('''()=>{for(const c of document.querySelectorAll('[data-clip]'))c.click()}''')
            fr.locator('[data-face="1"]').click()
            fr.locator('[data-angle="-45"]').click()
            fr.locator('#bones').click()
            fr.locator('#play').click();fr.wait_for_timeout(190);fr.locator('#play').click()
            if number<2:
                with tab.expect_download() as event:fr.locator('#download1').click()
                assert hashlib.sha256(event.value.path().read_bytes()).hexdigest()==desc['new']['sha']
                event.value.delete()
            tab.locator('[data-view=face]').click()
            assert tab.locator('#showPlace').get_attribute('href')=='Yerlesim.html#'+k
            tab.evaluate('async()=>Promise.all([...document.querySelectorAll("#photos img, #artwork img")].map(im=>{im.loading="eager";return im.decode()}))')
            assert tab.locator('#artwork button').count()==7
            assert tab.locator('#slide tr').count()==tab.locator('#geo tr').count()==4
            value=tab.evaluate("document.querySelector('#photos figure:last-child img').src")
            tab.locator('#raw').click()
            tab.evaluate("document.querySelector('#photos figure:last-child img').decode()")
            assert tab.evaluate("document.querySelector('#photos figure:last-child img').src")!=value
            assert tab.locator('#raw').get_attribute('aria-pressed')=='true'
            if number==0:
                tab.screenshot(path=out/'ilk-doku.jpg',quality=94)
            tab.locator('#enhanced').click()
            tab.evaluate("document.querySelector('#photos figure:last-child img').decode()")
            assert tab.evaluate("document.querySelector('#photos figure:last-child img').src")==value
            if number==0:
                tab.screenshot(path=out/'yuz.jpg',quality=94)
                tab.locator('#measures').scroll_into_view_if_needed()
                tab.screenshot(path=out/'olcum.jpg',quality=92)
                tab.locator('#artwork button').first.click()
                tab.locator('#after').click();tab.wait_for_selector('#print')
                tab.evaluate('document.getElementById("print").decode()')
                tab.screenshot(path=out/'cizim.jpg',quality=90)
                with tab.expect_download() as event:tab.locator('#png').click()
                assert (target.parent/'Cizimler'/k/'Sol.png').read_bytes()==event.value.path().read_bytes()
                event.value.delete()
                tab.locator('#exit').click()
                with tab.expect_download() as event:tab.locator('#high').click()
                raw=event.value.path()
                assert hashlib.sha256(raw.read_bytes()).hexdigest()==desc['full']['sha']
                event.value.delete()
                tab.locator('#local').set_input_files(target.parent/'Modeller'/(k+'.glb'))
                fr=player(tab)
                assert fr.evaluate('window.ayse.state().models[1].tri')==desc['tri']
                fr.locator('[data-face="1"]').click()
                fr.wait_for_timeout(200)
                tab.screenshot(path=out/'hareket-HD.jpg',quality=94)
                tab.locator('[data-view=face]').click()
                tab.locator('#later').click()
                assert tab.locator('#who').inner_text()!=desc['name']
                tab.locator('#earlier').click()
                assert tab.locator('#who').inner_text()==desc['name']
            tab.locator('#back').click()
            assert not errors,errors
            print(k,'OK',flush=True)
        browser.close()
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('out',type=Path)
    p.add_argument('--cpu',action='store_true');p.add_argument('--skip-zip',action='store_true');p.add_argument('--ids',nargs='+')
    go(p.parse_args())
