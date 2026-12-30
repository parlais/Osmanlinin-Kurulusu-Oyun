"""Yerel rehberin görünüm, tarihî kayıt, karakter ve dosya bağlantılarını denetle."""
import sys,json,argparse
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
from sina import serve,sync_playwright,shutil
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('rehber',type=Path)
    ap.add_argument('ornek',type=Path)
    ap.add_argument('--tam',action='store_true')
    args=ap.parse_args()
    dest=args.ornek.resolve()
    dest.mkdir(exist_ok=True,parents=True)
    with serve(args.rehber.resolve()) as url,sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
        page=b.new_page(viewport={'width':1440,'height':992},reduced_motion='reduce')
        issues=[]
        page.on('pageerror',lambda err:issues.append(str(err)))
        page.on('request',lambda e:issues.append(e.url[:150]) if e.url.startswith(('http:','https:')) and e.url!=url else None)
        page.set_default_timeout(30000)
        page.goto(url)
        def settle():
            page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))')
            assert not issues,issues
        settle()
        assert page.locator('body').get_attribute('data-ready')=='yes'
        assert page.locator('#city').input_value()=='bursa'
        assert page.locator('#year').input_value()=='1326'
        def shot(code):page.screenshot(path=dest/(code+'.jpg'),quality=93)
        shot('Bursa')
        def width(w,code=''):
            page.set_viewport_size(dict(width=w,height=880))
            settle()
            if code:shot(code)
            size=page.evaluate('''()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth,
              [...document.querySelectorAll('section,article,.bar,#cast a,.routeItem,select,.primary,.file,button:not(.quickLink)')].filter(e=>{let r=e.getBoundingClientRect();return r.width&&(r.left<-.5||r.right>innerWidth+.5)}).map(e=>e.id||e.className)]''')
            assert size[0]==size[1] and not size[2],(w,size)
        for v in (1350,1120,1000,900,811,808,752,640,512,496,495,430,390,360,320):
            width(v,'Dar' if v==390 else '')
        print('16 ekran genişliği geçti',flush=True)
        width(1370)
        page.locator('#allMap').click();settle();shot('Genel')
        page.locator('#toCity').click();settle()
        page.locator('#map canvas').focus();page.keyboard.press('+');settle()
        page.keyboard.press('ArrowLeft');settle()
        page.keyboard.press('Home');settle()
        for text,expected in [('Ayse','Yerlesim.html#K31'),('2.06','Görev 2.06'),('Suleymaniye','Süleymaniye'),('Istanbul','İstanbul')]:
            q=page.locator('#query')
            q.fill(text)
            found=page.locator('#results [role=option]')
            assert found.count()>0,text
            if not expected.startswith('Yerlesim'):
                assert expected in found.first.inner_text(),(text,found.first.inner_text())
            q.press('Escape')
        page.locator('#query').fill('Istanbul')
        page.locator('#query').press('ArrowDown');page.locator('#query').press('Enter')
        assert page.locator('#city').input_value()=='istanbul'
        for year,present,missing in [('1453','zincir','atmeydani'),('1453.5','atmeydani','zincir'),('1550','suleyman-insa','suleyman'),('1557','suleyman','suleyman-insa')]:
            page.select_option('#year',year)
            opts=page.eval_on_selector('#stop','e=>Array.from(e.options,o=>o.value)')
            assert present in opts and missing not in opts,(year,present,missing,opts)
            page.select_option('#stop',present)
            href=page.locator('#spotLink').get_attribute('href')
            assert 'spot='+present+'&gaze=1' in href,href
        print('İstanbul 1453, 1453.5, 1550, 1557 geçti.',flush=True)
        page.select_option('#city','ankara')
        page.select_option('#year','1402i')
        assert 'inset=1' in page.locator('#cityLink').get_attribute('href')
        assert 'inset' in page.locator('#cityFile').get_attribute('href') or 'ankara' in page.locator('#cityFile').get_attribute('href')
        assert not issues,issues
        if args.tam:full(page)
        print('Rehber testi tamamlandı',flush=True)
        b.close()
def full(page):
    check=page.evaluate("""()=>{
      const data=JSON.parse(document.getElementById('info').textContent);
      const e=id=>document.getElementById(id);
      const select=(id,value)=>{e(id).value=value;e(id).dispatchEvent(new Event('change'))};
      let views=0,links=0,people=0,scenes=new Set(),files=new Set(),direct=0;
      for(const c of data.atlas.cities){
         select('city',c.id);
         for(const v of c.views){
            select('year',v.year+(v.inset?'i':''));
            if(e('cityLink').getAttribute('href')!==v.url||e('cityFile').getAttribute('href')!==v.file)throw Error(c.id+' '+v.year);
            views++;files.add(v.file);
            for(const [key,url] of Object.entries(v.links)){
               select('stop',key);
               if(e('spotLink').getAttribute('href')!==url||e('stopNote').textContent!==c.places[key].note)throw Error(url);
               links++;
            }
         }
         for(const a of e('scene').options){
            select('scene',a.value);
            const s=data.scenes[a.value];
            if(e('mission').querySelector('a').getAttribute('href')!=='Sehirler.html#s='+s.id)throw Error(s.id);
            if(!scenes.has(s.id)){
              if(s.oynanir)direct++;
              for(const [code,ids] of Object.entries(s.actors)){
                const ref='Kadro-HD/Kadro.html#'+code+'/place/'+s.id+'/'+ids[0];
                if(![...e('cast').querySelectorAll('a')].some(q=>q.getAttribute('href')===ref))throw Error(ref);
                people+=ids.length;
              }
            }
            scenes.add(s.id);files.add(s.file);
         }
      }
      let chapters=0;
      for(const p of data.periods){
         select('period',p.id);
         chapters+=e('chapters').children.length;
         files.add(e('periodFile').getAttribute('href'))
      }
      return [views,links,scenes.size,people,files.size,direct,chapters];
    }""")
    assert check==[190,1998,120,624,321,10,120],check
    print('Maket, durak bağlantısı, sahne, kişi konumu, GLB, ana oyun bağlantısı ve görev',check,flush=True)
if __name__=='__main__':main()
