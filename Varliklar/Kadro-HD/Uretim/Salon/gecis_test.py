"""Yerleşim, yüz, hareket ve indirilen dosyaları aynı tarayıcı oturumunda sına."""
from sina import *
from etkilesim import player
from contextlib import nullcontext

def test(root,disk,code):
    file=root.resolve()/'Yerlesim.html'
    where=nullcontext(file.as_uri()) if disk else serve(file)
    with where as url,sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
        tab=b.new_page(viewport={'width':1280,'height':812},reduced_motion='reduce')
        errors=[]
        tab.set_default_timeout(120000)
        tab.on('pageerror',lambda e:errors.append(str(e)[:160]))
        tab.on('response',lambda r:errors.append(str(r.status)+' '+r.url[:80]) if r.status>=400 else None)
        tab.goto(url+'#'+code)
        tab.wait_for_selector('#face',state='visible')
        title=tab.locator('#who').inner_text()
        tab.locator('#face').click()
        tab.wait_for_selector('#showPlace',state='visible')
        assert tab.locator('#name').inner_text()==title and tab.url.endswith('#'+code+'/face')
        tab.locator('#showDrawing').click()
        tab.wait_for_selector('#hd')
        assert tab.locator('#name').inner_text()==title and tab.url.endswith('Cizimler.html#'+code)
        tab.locator('#hd').click()
        tab.wait_for_selector('#showPlace',state='visible')
        assert tab.url.endswith('#'+code+'/face')
        tab.locator('#showPlace').click()
        tab.wait_for_selector('#locations')
        assert tab.locator('#who').inner_text()==title
        tab.locator('#move').click()
        fr=player(tab)
        assert tab.url.endswith('#'+code+'/move')
        assert fr.evaluate('window.ayse.state().models[1].tri')>25000
        tab.locator('[data-view=face]').click()
        tab.locator('#local').set_input_files(dict(name='gecersiz.glb',mimeType='model/gltf-binary',buffer=b'?'))
        tab.wait_for_selector('#issue')
        assert code+'.glb' in tab.locator('#issue').inner_text()
        tab.locator('#back').click()
        assert tab.url.endswith('Kadro.html')
        with tab.expect_download() as event:
            tab.locator('.more a[download]').first.click()
        assert event.value.path().read_bytes()==(root/'Olcumler.csv').read_bytes()
        assert tab.locator('#movie').get_attribute('href')=='Kadro.mp4' and (root/'Kadro.mp4').stat().st_size>500000
        tab.locator('#allPlaces').click()
        tab.wait_for_selector('#locations')
        assert tab.locator('#who').inner_text()=='Ayşe Hatun'
        assert not errors,errors
        print('Dosya' if disk else 'Yerel HTTP',code,title,'gidiş dönüş başarılı',flush=True)
        b.close()
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('dizin',type=Path)
    ap.add_argument('--dosya',action='store_true')
    ap.add_argument('--kod',default='K31')
    a=ap.parse_args();test(a.dizin,a.dosya,a.kod)
