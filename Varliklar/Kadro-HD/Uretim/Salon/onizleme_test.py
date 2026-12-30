"""Seçilen modelin yükleme sınırını, çevrimdışı açılışı ve toparlanmayı denetle."""
from pathlib import Path
from contextlib import nullcontext
from argparse import ArgumentParser
import shutil,re
from sina import serve, sync_playwright
from etkilesim import player

def test(page,offline=False,code='K31',blocked=False):
    with (nullcontext(page.as_uri()) if offline else serve(page)) as url, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
        tab=browser.new_page(viewport={'width':390,'height':830},reduced_motion='reduce')
        tab.set_default_timeout(125000)
        seen=[];errors=[]
        tab.on('pageerror',lambda e:errors.append(str(e)[:175]))
        tab.on('request',lambda r:seen.append(r.url) if '/Onizleme/' in r.url else None)
        if blocked:
            assert not offline
            tab.route(re.compile(r'/Onizleme/K\d\d-[a-f0-9]{64}\.js$'),lambda req:req.abort(),times=1)
        tab.goto(url)
        tab.wait_for_selector('#card-'+code)
        assert not seen,seen
        m=tab.evaluate("code=>JSON.parse(document.querySelector('#index').textContent).find(x=>x.code===code)",code)
        att=tab.locator('#'+code+'-yeni').text_content().startswith('@')
        if blocked:
            assert att
            tab.locator('#card-'+code).click()
            tab.wait_for_selector('#issue',state='visible')
            assert 'Onizleme' in tab.locator('#issue').inner_text()
            tab.locator('#back').click()
            first=list(seen)
            seen.clear()
        tab.locator('#card-'+code).click()
        fr=player(tab)
        got=fr.evaluate('window.ayse.state().models[1].tri')
        assert got==m['mini'],(got,m['mini'])
        if att:
            # Geçiş başarısız olduğunda eski model hâlâ yükleniyor veya önbellekte olabilir.
            # İkinci deneme eksik kalan dosyayı tekrar istemeli.
            wanted='/'+code+'-'+m['new']['sha']+'.js'
            if blocked:
                assert sum(x.endswith(wanted) for x in first)==1,first
                both=set(first+seen)
                assert len(both)==2,both
            else:
                both=seen
                assert len(seen)==2,seen
            assert any(x.endswith('/Once/'+m['id']+'.js') for x in both)
            assert sum(x.endswith(wanted) for x in seen)==1,seen
        else:assert not seen
        assert not errors,errors
        print('Dosya' if offline else 'HTTP',code,got,'model isteği',len(seen),'eksik dosya denemesi',blocked,flush=True)
        browser.close()

if __name__=='__main__':
    p=ArgumentParser(description=__doc__)
    p.add_argument('page',type=Path)
    p.add_argument('--kod',default='K31')
    p.add_argument('--dosya',action='store_true')
    p.add_argument('--eksik',action='store_true')
    a=p.parse_args()
    test(a.page.resolve(),a.dosya,a.kod,a.eksik)
