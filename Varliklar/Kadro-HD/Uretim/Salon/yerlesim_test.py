"""Konum sayfasının arama, yön, bağlantı ve sahne etkileşimlerini denetle."""
from sina import *
from collections import Counter
def test(file,out,all_rows):
    out.mkdir(parents=True,exist_ok=True)
    records=json.loads((file.parent/'Yerlesim.json').read_bytes())
    with serve(file.resolve()) as url,sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
        page=b.new_page(viewport={'width':1410,'height':920},reduced_motion='reduce')
        errs=[]
        page.on('pageerror',lambda e:errs.append(str(e)[:140]))
        page.goto(url+'#K31');page.wait_for_selector('#item-K31')
        assert not errs,errs
        assert page.locator('#list button').count()==42
        assert page.locator('#who').inner_text()=='Ayşe Hatun'
        assert page.locator('#map g[role=button]').count()>1
        page.screenshot(path=out/'ilk.jpg',quality=93)
        place=page.locator('#locations').input_value()
        page.locator('#next').click();assert page.locator('#locations').input_value()!=place
        page.locator('#prev').click();assert page.locator('#locations').input_value()==place
        check_search(page,'findPerson','item')
        page.locator('#findPerson').fill('Ayse pazar');page.locator('#findPerson').press('Enter')
        assert page.locator('#locations').input_value()=='sogut-pazari'
        page.locator('#findPerson').fill('ogut')
        assert page.locator('#item-K31').is_visible()
        page.locator('#findPerson').fill('1331')
        assert page.locator('#list button:visible').count()>0
        page.locator('#findPerson').fill('Dokumaci')
        assert page.locator('#list button:visible').count()==1
        page.locator('#findPerson').press('Enter')
        assert page.locator('#who').inner_text()=='Eleni Usta'
        page.screenshot(path=out/'eleni.jpg',quality=93)
        page.locator('#findPerson').fill('Sogut')
        assert page.locator('#item-K31').is_visible()
        page.locator('#findPerson').fill('zz001')
        page.locator('#clear').click()
        page.locator('#item-K01').click()
        assert page.locator('#locations option').count()==91
        for size in [(320,650),(360,740),(430,900),(640,400),(820,900),(905,745),(1080,780),(1150,760),(1350,810),(1920,1080)]:
            w,h=size
            page.set_viewport_size({'width':w,'height':h})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),size
            if w in (320,905,1150,1350):page.screenshot(path=out/('m-'+str(w)+'.jpg'),quality=90,full_page=True)
        page.set_viewport_size({'width':1340,'height':840})
        for k in records['hd']:
            page.locator('#item-'+k).click()
            assert page.locator('#move').is_visible()
            assert page.locator('#move').get_attribute('href')=='Kadro.html#'+k+'/move'
            assert page.locator('#face').get_attribute('href')=='Kadro.html#'+k+'/face'
            page.evaluate("document.querySelector('#portrait img').decode()")
        page.locator('#item-K11').click();view=page.locator('#locations').input_value()
        page.locator('#others button').first.click()
        assert page.locator('#locations').input_value()==view
        if all_rows:
            layout=records['yerlesim'];counts=Counter(r['sahne'] for r in layout)
            data=[dict(**q,n=counts[q['sahne']]) for q in layout]
            page.evaluate("""rows=>{
                for(const v of rows){
                    history.replaceState(null,'','#'+v.kod+'/'+v.sahne+'/'+v.konum);
                    dispatchEvent(new HashChangeEvent('hashchange'));
                    const label=document.getElementById('tag').textContent;
                    if(!label.startsWith(v.kod)||document.getElementById('locations').value!==v.sahne ||
                       document.getElementById('copy').value!==v.konum ||
                       [...document.querySelectorAll('#near li span')].map(t=>t.textContent).join('|')!==v.yakin.map(t=>t.ad).join('|') ||
                       document.querySelectorAll('#map [role="button"]').length!==v.n)
                       throw Error('Konum '+v.konum+' mevcuda uymuyor');
                }
             }""",data)
            print(len(data),'seçim ve',len(counts),'sahne denetlendi',flush=True)
        assert not errs,errs
        print('Kadro, kullanıcı girişi, görünüm ve bağlantılar başarılı',flush=True)
        b.close()
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('file',type=Path);ap.add_argument('out',type=Path);ap.add_argument('--tumu',action='store_true')
    opt=ap.parse_args();test(opt.file,opt.out,opt.tumu)
