"""Ayrı tarayıcı profiliyle taht devri, eski kayıt, 2.06 ve atlası sına.
Python Playwright ve Chromium gerekir. --webgl ile WebGL 2 yolunu dene.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
GAME='/Kaynak/oyun3d/Sogut-ve-Bursa.html'

class Silent(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def test(browser,url,webgl):
    p=browser.new_page(viewport={'width':1180,'height':800},locale='tr-TR')
    p.set_default_timeout(65000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r: errors.append(str(r.status)+' '+r.url[:185]) if r.status>=400 and not r.url.endswith('/favicon.ico') else None)
    js=p.evaluate
    def reload():
        p.reload()
        ready()
    def ready():
        if webgl:
            p.wait_for_function("typeof walk3==='object'&&!!walk3")
            p.locator('#land3d[data-cargo="ready"]').wait_for(state='attached')
        else:
            p.wait_for_function("document.getElementById('modeMark')?.textContent.includes('2B')")
            assert p.locator('#cargoBar').is_hidden()
    def fits():
        assert js("document.documentElement.scrollWidth<=innerWidth+1"),js('[document.documentElement.scrollWidth,innerWidth]')
    def wait_game(turns):
        js("n=>{for(let i=0;i<n;i++)tick(1)}",turns)
    def visit(mode,caption,stock=False,card=None):
        if card:
            button=p.locator(f'.inScene [data-piece-id="{card}"]')
            label=button.inner_text()
            assert button.locator('img').evaluate("im=>!!im.naturalWidth")
            button.click()
            assert 'target='+card in p.locator('#cityFrame').get_attribute('src')
        elif stock=='menu':
            p.locator('#cargoMenu').select_option(mode)
            assert p.locator('#cargoMenu').input_value()==''
            assert '#a='+mode in p.locator('#cityFrame').get_attribute('src')
        elif stock:
            p.locator(f'#cargoBar [data-stock="{mode}"]').click()
        else:
            js("mode=>openCities(mode)",mode)
        frame=p.frame_locator('#cityFrame')
        frame.locator('body[data-ready=yes]').wait_for(timeout=140000)
        assert caption in frame.locator('#title').inner_text(),frame.locator('#title').inner_text()
        if card:
            assert label==frame.locator('#focusTag').inner_text()
            assert frame.locator('#focusTag').is_visible()
        assert not frame.locator('#error').is_visible()
        start=js('JSON.stringify(S)')
        frame.locator('#game').click()
        p.locator('#citiesDialog').wait_for(state='hidden')
        assert js('JSON.stringify([S.orhan.orders,S.gold,S.food])')==js('raw=>{const s=JSON.parse(raw);return JSON.stringify([s.orhan.orders,s.gold,s.food])}',start)
        p.locator('#cityFrame').wait_for(state='detached')
    p.goto(url+GAME)
    ready()
    assert not js('quick || S.pass || S.done || S.era!==1')
    if webgl:
        stop=p.locator('#lens [data-action="caravan"]')
        assert stop.is_enabled() and p.locator('#cargoBar').is_hidden()
        stop.click()
        assert stop.get_attribute('aria-pressed')=='true'
        assert p.locator('#cargoBar button').all_inner_texts()==['At','Deve','Öküz','Araba','Koyun']
        p.set_viewport_size({'width':320,'height':690})
        fits()
        assert p.locator('#cargoMenu optgroup option').count()==12
        assert js("""[...document.querySelectorAll('#cargoBar button,#cargoMenu')].every(b=>{
          const r=b.getBoundingClientRect()
          return r.width>=42 && r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight
        })""")
        visit('camel','Deve',stock=True)
        visit('trough','Yalak',stock='menu')
        visit('porter','Hamal',stock='menu')
        stop.click()
        assert p.locator('#cargoBar').is_hidden() and stop.get_attribute('aria-pressed')=='false'
    for w in (320,360,405,760,1130):
        p.set_viewport_size({'width':w,'height':758})
        fits()
        assert js("""[...document.querySelectorAll('.inScene button')].every(b=>
          b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth+1)""")
    assert p.locator('.inScene button').count()==3
    visit('scene','Söğüt',card='ali')
    js("build('market',0);build('drill',1);build('barn',2)")
    wait_game(16)
    js("train('horse');train('horse');train('horse');runAction('pass')")
    assert js("S.trip===1&&S.troops.length===5")
    wait_game(9)
    assert js("S.pass&&currentStudy('osman')===2")
    js("runAction('camp')")
    wait_game(7)
    js("runAction('wagon')")
    wait_game(8)
    assert js('S.camp&&S.sent')
    inherit=js('JSON.stringify([S.gold,S.food,S.troops,S.plots,S.xp])')
    js("runAction('hand')")
    assert js("modalMode==='hand'&&S.era===2&&reigning()==='orhan'")
    assert inherit==js('JSON.stringify([S.gold,S.food,S.troops,S.plots,S.xp])')
    js("closeModal();runAction('fort')")
    wait_game(9)
    assert js('S.done&&S.siege===1')
    js("closeModal();save()")
    # Önceki sürümün v3 kaydında Orhan ve ikinci görevli alanları bulunmaz.
    old=js("(()=>{const a=JSON.parse(localStorage.getItem(key));delete a.orhan;delete a.field;return a})()")
    js("a=>{window.removeEventListener('pagehide',save);localStorage.setItem(key,JSON.stringify(a))}",old)
    reload()
    assert js("S.done&&S.era===2&&S.orhan.orders.length===0&&S.field===''")
    assert js("S.plots")==old['plots']
    print('Söğüt, Dimbos, taht, Bursa ve eski v3 kayıt doğrulandı.',flush=True)
    js("upgrade(0);upgrade(0);order(0,'grain');save();changeSlot()")
    assert js("quick&&S.orhan.orders.length===0&&lvl('market')===3")
    js("order(0,'buy');order(1,'trade');order(2,'bazaar');changeSlot()")
    assert js("!quick&&S.orhan.orders.join(',')==='grain'&&S.orhan.bazaar===0")
    js("changeSlot()")
    reload()
    assert js("quick&&S.orhan.orders.join(',')==='buy,trade,bazaar'&&S.orhan.bazaar===1")
    js('startMarket();tradeTip();sellTrade()')
    assert js("S.orhan.days===1")
    js("closeModal();switchTo('campaign')")
    for i,id in enumerate(['carts','leather','ridge','deploy','reserve','watch','north','even','escort','tax','school','farm','books','stock','ferry','porters','gates','dock'],3):
        wait_game(16)
        if i==6:
            assert p.locator('[data-choice=deploy]').is_disabled()
            for k in (1,3):
                p.locator('#line-'+str(k)).click()
        if i in (5,9,14,17,20):
            p.set_viewport_size({'width':320 if i%2==0 else 390,'height':736})
            fits()
        btn=p.locator('[data-choice="'+id+'"]')
        assert btn.count()==1 and btn.is_enabled(),(id,p.locator('#infoPane').inner_text()[:460])
        btn.click()
        if js("!!S.orhan.march"):
            if i==3:
                wait_game(1)
                js("save()")
                reload()
                assert js("S.orhan.march?.id==='carts'&&S.orhan.march.elapsed>=1")
            wait_game(6)
        assert js('S.orhan.orders.length')==i+1,(id,js('S.log'))
    assert js("S.orhan.school&&S.orhan.dock&&currentStudy('orhan')===1")
    js("closeModal();switchTo('campaign');plot('bursa')")
    wait_game(18)
    js("investment('expand');investment('loom');weave('silk');weave('wool');save()")
    assert js("S.orhan.cloth.length===2&&S.orhan.loom&&S.orhan.bazaar===2")
    reload()
    assert js("S.orhan.orders.length===21&&S.orhan.days===1&&S.orhan.dock")
    assert js("JSON.parse(localStorage.getItem(slotKeys[0])).orhan.orders.length===1")
    print('İki ayrı yuva, 21 emir, yürüyüş kaydı, dokuma, medrese, iskele ve çarşı doğrulandı.',flush=True)
    p.set_viewport_size({'width':375,'height':756})
    fits()
    for city,caption,who in [('bursa','Bursa','eleni'),('iznik','İznik','student'),('izmit','İzmit','yusuf')]:
        js("k=>plot(k)",city)
        assert p.locator('.inScene button').count()==3
        visit('scene',caption,card=who)
    visit('scene','İzmit',card='suleyman-pasa')
    visit('history','İzmit')
    visit('region','Sefer haritaları')
    visit('scene','İzmit')
    p.goto(url+'/Kaynak/plan/Beylikten-Cihana.html')
    for n in range(11):
        js('i=>renderEra(i)',n)
        assert p.locator('details.mission').count()*3==p.locator('.visit a').count()
        fits()
    link=p.locator('.visit a').last.get_attribute('href')
    assert '10.18' in link and 'bak=sefer' in link
    with p.expect_popup() as popup:
        p.locator('#unfold').click()
        p.locator('.visit a').last.click()
    popup.value.locator('body[data-ready=yes]').wait_for(timeout=140000)
    assert popup.value.locator('#title').inner_text()=='Sefer haritaları'
    popup.value.close()
    assert not errors,errors
    print('Atlas, beş sahne kartı, üç dönüş bağlantısı, 320–1130 piksel ve bölüm planı doğrulandı.',flush=True)
    p.close()

if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--webgl',action='store_true')
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Silent,directory=str(ROOT))) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),args=['--enable-unsafe-swiftshader' if args.webgl else '--disable-webgl'])
            test(browser,'http://127.0.0.1:'+str(server.server_port),args.webgl)
            browser.close()
        server.shutdown()
