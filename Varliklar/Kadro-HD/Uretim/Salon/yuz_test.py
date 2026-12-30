"""Galerideki dört görünüşü, grup ve ad süzgeçlerini, dar ekranı ve geri dönüşü doğrula."""
from sina import serve, Path, sync_playwright, argparse, shutil

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('sayfa',type=Path)
    parser.add_argument('--ornek',type=Path)
    arg=parser.parse_args()
    if arg.ornek:arg.ornek.mkdir(exist_ok=True,parents=True)
    with serve(arg.sayfa.resolve()) as url,sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
        page=b.new_page(viewport={'width':1520,'height':930},reduced_motion='reduce')
        page.set_default_timeout(90000)
        errors=[];external=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.on('request',lambda r:external.append(r.url) if r.url.startswith(('http:','https:')) and not r.url.startswith(url.rsplit('/',1)[0]+'/') else None)
        page.goto(url+'#yuzler')
        page.locator('#cards.lineup .lineupStrip').first.wait_for()
        count=page.locator('#cards button.card').count()
        assert page.locator('#cards .lineupStrip img').count()==count*4
        assert page.locator('#cards .photo:visible').count()==0
        sizes=[1520,1140,1120,981,911,900,768,701,560,549,548,430,390,350,320]
        for w in sizes:
            page.set_viewport_size(dict(width=w,height=890))
            ok=page.evaluate("""()=>{
                let ww=document.documentElement.clientWidth, box=document.querySelector('.lineupStrip'),t=box.querySelectorAll('img');
                const rows=new Set([...t].map(v=>v.getBoundingClientRect().top));
                return document.documentElement.scrollWidth<=ww+1&&rows.size===(ww<=548?2:1)
                    &&document.getElementById('groups').scrollWidth<=document.getElementById('groups').clientWidth+1
                    &&[...document.querySelectorAll('.lineupStrip>span>span, #compareAll')].every(v=>v.scrollWidth<=v.clientWidth+1)
                    &&[...document.querySelectorAll('#cards button')].every(v=>v.getBoundingClientRect().right<=ww+.5)
            }""")
            assert ok,w
            if arg.ornek and w in (1520,390):
                page.evaluate("""()=>Promise.all([...document.querySelectorAll('.lineupStrip img')].filter(i=>i.getBoundingClientRect().top<innerHeight+30).map(i=>i.decode()))""")
                page.evaluate('()=>new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(f))))')
                page.screenshot(path=arg.ornek/('Yuzler-'+str(w)+'.jpg'),quality=93)
        page.set_viewport_size(dict(width=1320,height=878))
        print('Ekran genişlikleri geçti',len(sizes),flush=True)
        page.evaluate("""()=>Promise.all([...document.querySelectorAll('.lineupStrip img')].map(e=>{e.loading='eager';return e.decode()}))""")
        assert page.evaluate("""()=>[...document.querySelectorAll('#cards button')].every(b=>{
          const id=b.dataset.actor;
          return [...b.querySelectorAll('.lineupStrip img')].every((v,i)=>{
            const key=['kaynak','eski','studio','yeni'][i];
            return v.naturalWidth>0&&v.src.split(',')[1]===document.getElementById(id+'-resim-'+key).textContent;
          })
        })""")
        first=page.locator('#cards button').first
        print('Görseller eşleşti',count*4,flush=True)
        code=first.get_attribute('data-actor')
        page.locator('#groups button').last.click()
        assert 0<page.locator('#cards button:visible').count()<=count
        page.locator('#groups button').first.click()
        print('Grup süzgeci geçti',flush=True)
        page.locator('#q').fill(code)
        assert page.locator('#cards button:visible').count()==1
        page.locator('#q').press('Enter')
        assert page.locator('#faces').is_visible(),(page.url,errors,page.locator('#detail').get_attribute('open'))
        print('Kart açıldı',page.url.split('#')[-1],flush=True)
        assert page.url.endswith('#'+code+'/face')
        page.keyboard.press('Escape')
        assert page.url.endswith('#yuzler')
        assert page.locator('#cards button:visible').count()==1
        page.locator('#q').fill('')
        page.locator('#compareAll').click()
        assert page.locator('#cards .photo:visible').count()==count
        assert page.locator('#cards .lineupStrip').count()==0
        assert page.url==url,page.url
        print('İlk görünüme dönüldü',flush=True)
        page.locator('#compareAll').click()
        page.locator('#cards button').last.click()
        assert page.locator('#faces').is_visible(),(page.url,errors)
        assert page.url.endswith('/face')
        page.locator('#back').click()
        assert page.url.endswith('#yuzler')
        assert not errors and not external,(errors,external)
        print(count,'kişi',count*4,'görünüş',len(sizes),'genişlik, süzme ve geri dönüş doğrulandı')
        b.close()
if __name__=='__main__':main()
