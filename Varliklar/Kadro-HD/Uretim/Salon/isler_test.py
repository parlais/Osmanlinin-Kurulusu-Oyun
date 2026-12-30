"""Teslimdeki iş durumlarını, tarih aralıklarını ve ekrandaki bağlantıları karşılaştır."""
from sina import Path,serve,sync_playwright,json,argparse,shutil,re

def test(dir,out,final=False):
    report=json.loads((dir/'Uretim.json').read_bytes())
    rows=report['kadro']
    placed=json.loads((dir/'dizin.json').read_bytes())['kadro']
    s=report['ozet']
    assert len(rows)==s['kisi']==42 and s['cizim']==294
    assert len(placed)==s['galeride']==sum(r['galeride'] for r in rows)
    assert {r['kod'] for r in placed}=={r['kod'] for r in rows if r['galeride']}
    assert s['incele']==0 and s['hareket']==sum(r['hareketSayisi'] for r in rows)
    if final:
        assert s['galeride']==s['anaHD']==s['glb']==s['iskelet']==42
        assert s['acikIslem']==s['bekleyen']==0 and s['hareket']==168
    periods={r['kod']:(r['baslangic'],r['bitis']) for r in rows if r['bitis']}
    assert periods
    for r in report['esZamanlilik']['araliklar']:
        a,b=r['baslangic'],r['bitis']
        assert a<b and sorted(k for k,(i,j) in periods.items() if i<=a and j>=b)==sorted(r['kodlar'])
    peak=max(sum(i<=start<j for i,j in periods.values()) for start,end in periods.values())
    assert peak==report['esZamanlilik']['enCok']
    out.mkdir(parents=True,exist_ok=True)
    with serve(dir/'Uretim.html') as url,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
        tab=browser.new_page(viewport={'width':1360,'height':890})
        tab.set_default_timeout(90000)
        errors=[]
        tab.on('pageerror',lambda e:errors.append(str(e)))
        tab.on('response',lambda r:errors.append(str(r.status)) if r.status>=400 else None)
        tab.goto(url)
        assert json.loads(tab.locator('#data').text_content())==report
        assert tab.locator('tr.row:visible').count()==42
        assert tab.locator('#how').inner_text()==str(peak)+' model'
        for w in (1360,1024,768,412,360):
            tab.set_viewport_size({'width':w,'height':870})
            assert tab.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            if w in (1360,412):tab.screenshot(path=out/f'isler-{w}.jpg',quality=90)
        tab.locator('#chart').press('Home')
        if tab.locator('#peak').is_visible():tab.locator('#peak').click()
        assert tab.locator('#how').inner_text()==str(peak)+' model'
        for i,count in [(1,s['aktifKisi']),(2,s['bekleyen']),(3,s['galeride']),(0,42)]:
            tab.locator('#filters button').nth(i).click()
            assert tab.locator('tr.row:visible').count()==count
        tab.locator('#q').fill('Ayşe')
        assert tab.locator('tr.row:visible').count()==1
        tab.locator('#K31 .person').click()
        assert tab.locator('#detay-K31').is_visible()
        tab.locator('#q').press('Escape')
        assert tab.locator('tr.row:visible').count()==42
        hrefs=tab.evaluate("Array.from(document.links,a=>a.getAttribute('href'))")
        for r in rows:
            k=r['kod']
            assert 'Cizimler.html#'+k in hrefs
            assert ('Kadro.html#'+k+'/face' in hrefs)==r['galeride']
        tab.locator('#K31 a[href*="Kadro.html"]').click()
        tab.wait_for_selector('#showPlace')
        assert tab.locator('#name').inner_text()=='Ayşe Hatun'
        tab.locator('#back').click()
        tab.locator('#allTasks').click()
        tab.wait_for_selector('#K31')
        assert not errors,errors
        print(len(rows),'kişi',s['galeride'],'galeri kaydı. Çizelge ve galeri geçişi doğrulandı')
        browser.close()

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('teslim',type=Path)
    p.add_argument('goruntuler',type=Path)
    p.add_argument('--son',action='store_true')
    a=p.parse_args()
    test(a.teslim.resolve(),a.goruntuler,a.son)
