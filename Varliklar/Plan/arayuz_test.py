"""İsteğe bağlı yerel tarayıcı denetimi. Python Playwright ve Chromium kullanır."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from shutil import which
from threading import Thread

from olculer import HERE, ROOT
from playwright.sync_api import sync_playwright


class Sessiz(SimpleHTTPRequestHandler):
    def log_message(self,*_):
        pass


def goruntu(sayfa,ad):
    if args.goruntu:
        hedef = HERE/"__pycache__"
        hedef.mkdir(exist_ok=True)
        sayfa.screenshot(path=hedef/(ad+".png"),full_page=True)


def test(tarayici,url,genislik,yukseklik):
    dar = genislik<=710
    sayfa = tarayici.new_page(viewport={"width":genislik,"height":yukseklik},has_touch=dar)
    hatalar = []
    sayfa.on("pageerror",lambda e:hatalar.append(str(e)))
    sayfa.set_default_timeout(4000)
    sayfa.goto(url)
    assert not hatalar,hatalar
    assert sayfa.locator("#title").inner_text()=="Söğüt"
    assert sayfa.locator("#items button").count()==120
    assert sayfa.locator("#tasks button").count()==4
    assert sayfa.locator("#marks [data-task]").count()==4
    assert sayfa.evaluate("document.documentElement.scrollWidth<=innerWidth")
    if (ROOT/"Varliklar/Manzara/Referanslar/S01.png").exists():
        sayfa.locator("#painting").click()
        assert sayfa.locator("#panorama").is_visible()
        assert sayfa.locator("#panSheet").get_attribute("href").endswith("/S01.png")
        goruntu(sayfa,"manzara-"+str(genislik))
        sayfa.locator("#panClose").click()
    goruntu(sayfa,"sogut-"+str(genislik))
    sayfa.locator('#marks [data-task="2"]').click()
    assert "Çiftçi" in sayfa.locator("#selection").inner_text()
    if (ROOT/"Varliklar/GLB/Cesit/farmer-tripo.glb").exists():
        indir=sayfa.locator('#selection a[download][href$="farmer-tripo.glb"]')
        assert indir.inner_text()=="Çiftçi · Tripo"
        assert sayfa.locator('#selection a[download][href$="Tripo/Model/farmer.glb"]').count()==1
    sayfa.locator('#legend [data-layer="kadro"]').click()
    assert sayfa.locator('#symbols [data-id="sogut-farmer-1"]').count()==0
    sayfa.locator('#tasks [data-task="2"]').click()
    assert sayfa.locator('#symbols [data-id="sogut-farmer-1"]').count()==1
    sayfa.locator('#more').click()
    assert sayfa.locator('#map').get_attribute('viewBox')!="-32 -26 64 52"
    sayfa.locator('#fit').click()
    assert sayfa.locator('#map').get_attribute('viewBox')=="-32 -26 64 52"
    def menu():
        if genislik<=960:
            sayfa.locator("#menuButton").click()
    menu()
    sayfa.locator("#search").fill("izmit")
    sayfa.locator('#items [data-scene="17"]').click()
    assert sayfa.locator("#title").inner_text()=="İzmit"
    assert sayfa.locator("#tour").get_attribute("href")=="../Sehirler.html#s=izmit"
    assert "Harita" in sayfa.locator("#eraHelp").inner_text()
    sayfa.locator('#tasks [data-task="3"]').click()
    assert sayfa.locator("#locate").get_attribute("href")=="../Sehirler.html#s=izmit&focus=izmit-dock-1"
    assert sayfa.locator("#inspect").get_attribute("href")=="../Sehirler.html#a=dock"
    goruntu(sayfa,"izmit-"+str(genislik))
    menu()
    sayfa.locator("#resetFilters").click()
    sayfa.locator("#filter").select_option("F")
    assert sayfa.locator("#items button").count()==3
    sayfa.locator("#items button").first.click()
    assert sayfa.locator("#portraitArea").is_hidden()
    menu()
    sayfa.locator("#tabAsset").click()
    assert sayfa.locator("#items button").count()==190
    sayfa.locator("#search").fill("mimar sinan")
    sayfa.locator('#items [data-asset="mimar-sinan"]').click()
    assert sayfa.locator("#title").inner_text()=="Süleymaniye"
    sayfa.locator('#selection [data-art="0"]').click()
    sayfa.wait_for_function('document.getElementById("plate").naturalWidth>0')
    sayfa.locator('#artClose').click()
    sayfa.locator('#where').select_option(index=1)
    assert "10.15" in sayfa.locator("#missionCode").inner_text()
    sayfa.locator('#openPortrait').click()
    assert "3B onay bekliyor" in sayfa.locator("#selection").inner_text()
    sayfa.goto(url+"#preveze")
    sayfa.wait_for_function('document.getElementById("title").textContent.includes("Preveze")')
    goruntu(sayfa,"preveze-"+str(genislik))
    assert not hatalar,hatalar
    print(genislik,"px görünümünde sahneler, arama, filtreler, katmanlar, görevler ve paftalar geçti.")
    if args.tumu:
        sonuc=sayfa.evaluate("""()=>{
          const sorun=[];
          for(let i=0;i<M.length;i++){
            openScene(i);
            if($('symbols').children.length!==scene.placements.length||
               $('marks').querySelectorAll('[data-task]').length!==4||
               document.documentElement.scrollWidth>innerWidth) sorun.push('sahne '+mission.id);
            for(const t of mission.tasks){
              selectItem(t.placementId);
              if(asset.id!==t.asset) sorun.push('görev '+t.id);
              if(asset.model){
                const loc=new URLSearchParams($('locate').hash.slice(1));
                const show=new URLSearchParams($('inspect').hash.slice(1));
                if(loc.get('s')!==mission.scene||loc.get('focus')!==t.placementId||show.get('a')!==t.asset)
                  sorun.push('3B bağlantı '+t.id);
              }
            }
          }
          for(const k in A){
             selectAsset(k);
             if(asset.id!==k||document.documentElement.scrollWidth>innerWidth)sorun.push('varlık '+k)
          }
          return sorun
        }""")
        assert not hatalar+sonuc,hatalar+sonuc
        print(genislik,"px görünümünde 120 sahne, 480 görev ve 190 varlığın tamamı açıldı.")
        resimler = ROOT/"Varliklar/Manzara/Referanslar"
        if all((resimler/f"S{n:02d}.png").is_file() for n in range(1,21)):
            sayfa.evaluate("""async()=>{
              const hucreler = new Set();
              for(let i=0;i<M.length;i++){
                openScene(i);
                const {slot,sheet}=mission.landscape, key=sheet+':'+slot;
                const button=$('painting'), view=$('view');
                for(let t=0;t<300 && button.hidden;t++)await new Promise(resolve=>setTimeout(resolve,10));
                if(button.hidden || !$('panSheet').href.endsWith(sheet) ||
                   !button.style.backgroundImage.includes(sheet) ||
                   button.style.backgroundImage!==view.style.backgroundImage ||
                   button.style.backgroundPosition!==view.style.backgroundPosition ||
                   $('panTour').href!==$('tour').href)
                  throw Error('Açılamayan manzara '+key);
                hucreler.add(sheet+':'+button.style.backgroundPosition);
              }
              if(hucreler.size!==120)throw Error('Tekrarlanan manzara hücresi');
            }""")
            assert not hatalar,hatalar
            print(genislik,"px görünümünde 20 paftada 120 ayrı manzara açıldı.")
    sayfa.close()


def baglantilar(tarayici,url):
    """Yerleşimden giden gerçek bağlantıları bağımsız 3B pakette aç."""
    atlas=tarayici.new_page(viewport={"width":1152,"height":780})
    gez=tarayici.new_page(viewport={"width":680,"height":520})
    errors=[]
    for page in [atlas,gez]:
        page.set_default_timeout(90000)
        page.on("pageerror",lambda e:errors.append(str(e)))
    atlas.goto(url)
    # Aynı görevden özgün varlığa ve dönem uyarlamasına ayrı ayrı gidilir.
    def goster(href,kip,selector):
        if gez.url=="about:blank":
            gez.goto(href)
        else:
            gez.evaluate("""h=>new Promise(done=>{
                addEventListener('hashchange',()=>done(),{once:true});
                location.href=h;
            })""",href)
        gez.wait_for_function("""([h,m])=>location.href===h&&
            document.body.dataset.mode===m&&['yes','error'].includes(document.body.dataset.ready)""",
            arg=[href,kip])
        assert not errors,errors
        assert gez.locator("#error").is_hidden(),gez.locator("#error").inner_text()
        assert gez.locator(selector).count(),(href,selector,gez.locator("#peek").inner_text())
    yerler=[
        ("izmit","dock-1","izmit-wharf"),
        ("bursa-abluka","gate-1","bursa-hisar"),
        ("bursa-teslim","gate-1","bursa-hisar"),
        ("iznik","school-1","iznik-first"),
        ("iznik","imaret-1","bakery"),
        ("edirne","edirne-bridge-1","bridge"),
        ("bursa-onarim","bazaar-1","bursa-bedesten"),
        ("suleymaniye","aqueduct-1","valens"),
        ("halic","slipway-2","halic-haul"),
        ("suleymaniye-temel","tent-1","suleymaniye-site"),
        ("viyana","vienna-house-3","stephansdom"),
        ("belgrad-1521","watchtower-1","nebojsa"),
        ("istanbul-iase","house-iznik-1","hagia-fatih"),
        ("selim-culus","house-izmit-1","hagia-kanuni"),
    ]
    for sehir,yuva,yeni in yerler:
        kimlik=sehir+"-"+yuva
        atlas.goto(url+"#"+sehir+"/"+kimlik)
        atlas.wait_for_function("(id)=>document.querySelector('#selection .id')?.textContent===id",arg=kimlik)
        sahne=atlas.locator("#locate").evaluate("a=>a.href")
        eski=atlas.locator("#inspect").evaluate("a=>a.href")
        onceki=yuva.rsplit("-",1)[0]
        assert eski.endswith("#a="+onceki)
        assert sahne.endswith("#s="+sehir+"&focus="+kimlik)
        goster(sahne,"s",'#peek [data-focus="'+kimlik+'"]')
        assert gez.locator('#peek [data-model]').get_attribute("data-model")==yeni
        if sehir in ("izmit","bursa-abluka","iznik","edirne","suleymaniye"):
            goster(eski,"a",'#contents [data-file="'+onceki+'"]')
            if sehir=="suleymaniye":
                # İlk iki parça Valens, üçüncü parça genel kemer. Modelin kendi
                # dizini üçüncüye, eski görev bağlantısı ilk parçaya gider.
                if gez.locator("#detail").is_hidden():
                    gez.locator("#openInfo").click()
                gez.locator("#where").select_option(sehir)
                gez.locator('#contents [data-locate="aqueduct"]').click()
                gez.wait_for_function("""()=>document.body.dataset.mode==='s'&&
                    document.body.dataset.ready==='yes'""")
                assert gez.evaluate("""()=>{
                  const q=new URLSearchParams(location.hash.slice(1));
                  return q.get('s')==='suleymaniye'&&q.get('target')==='aqueduct'&&q.get('exact')==='1';
                }"""),gez.url
                assert gez.locator("#peek [data-focus]").get_attribute("data-focus")=="suleymaniye-aqueduct-3"
                assert gez.locator("#peek [data-model]").get_attribute("data-model")=="aqueduct"
            hedef=sahne.split("&focus=")[0]+"&target="+onceki
            goster(hedef,"s",'#peek [data-focus="'+kimlik+'"]')
            assert gez.locator('#peek [data-model]').get_attribute("data-model")==yeni
        if sehir in ("izmit","istanbul-iase"):
            gez.locator('[data-tab="h"]').click()
            gez.wait_for_function("()=>document.body.dataset.mode==='h'&&document.body.dataset.ready==='yes'")
            assert ("#h=izmit&y=1337" if sehir=="izmit" else "#h=istanbul&y=1453.5") in gez.url
        print(kimlik,"→",yeni,flush=True)
    assert not errors,errors
    gez.close()
    atlas.close()
    print("3B odak, özgün model, eski hedef ve tarihî harita bağlantıları doğrulandı.")


if __name__=="__main__":
    ap=ArgumentParser(description=__doc__)
    ap.add_argument("--goruntu",action="store_true",help="Geçici test görüntüsü kaydet.")
    ap.add_argument("--tumu",action="store_true",help="Her sahne, görev ve varlığı tarayıcıda ayrı seç.")
    ap.add_argument("--uc-boyut",action="store_true",help="Hazır Sehirler.html paketinde dönem modeline geçişi denetle.")
    args=ap.parse_args()
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Sessiz,directory=str(ROOT))) as http:
        Thread(target=http.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{http.server_port}/Varliklar/Plan/Yerlesim.html"
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=which("chromium"),headless=True,args=["--enable-unsafe-swiftshader"] if args.uc_boyut else [])
            try:
                test(browser,url,1440,950)
                test(browser,url,390,844)
                if args.uc_boyut:
                    baglantilar(browser,url)
            finally:
                browser.close()
                http.shutdown()
