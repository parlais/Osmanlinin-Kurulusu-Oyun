"""Makette bileşene yaklaşma, paylaşım, dar ekran, katman ve metre kontrolü."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
import json
from math import isclose
from pathlib import Path
from shutil import which
from struct import unpack
from threading import Thread
from playwright.sync_api import sync_playwright
from arayuz_test import Sessiz, ROOT


def check_meters(path):
    with open(path, "rb") as f:
        magic, version, size, length, tag = unpack("<4sIIII", f.read(20))
        assert (magic, version, size, tag) == (b"glTF", 2, Path(path).stat().st_size, 0x4E4F534A)
        data = json.loads(f.read(length))
    units = next(o for o in data["nodes"] if "unitMeters" in o.get("extras", {}))
    assert units["extras"]["unitMeters"] == 1
    scale = units["matrix"][0]
    assert units["matrix"][5] == scale == units["matrix"][10]
    assert units["extras"]["axes"] == "X east, Y up, Z south"
    places = {n["extras"]["id"]: n for n in data["nodes"] if "id" in n.get("extras", {})}
    for place in ("rumeli", "kemer", "hipodrom", "kadirga"):
        assert isclose(places[place]["matrix"][0] * scale, 1, rel_tol=1e-5)
    castle = places["rumeli"]["extras"]
    a, b = castle["bounds"]
    assert 248 < b[2] - a[2] < 253 and 122 < b[0] - a[0] < 130
    assert [v["height"] for v in castle["parts"][:3]] == [28, 22, 21]
    assert len(places["kemer"]["extras"]["parts"]) == 2
    assert 74 < places["hipodrom"]["extras"]["meters"] < 75
    harbor = places["kadirga"]["extras"]
    assert harbor["method"] == "estimate"
    assert harbor["guardTowers"] == 0 and harbor["slipways"] == 10
    assert sum(len(pair["slips"]) for pair in harbor["parts"]) == 10
    print("GLB · metre, dünya eksenleri, hisar, kemer hatları, meydan ve liman doğrulandı.", flush=True)


def run(page, url, output):
    problems = []
    page.on("pageerror", lambda e: problems.append(str(e)))
    page.on("response", lambda res: res.status >= 400 and problems.append(res.url))
    page.set_default_timeout(125000)

    def ready():
        page.wait_for_function("()=>['yes','error'].includes(document.body.dataset.ready)")
        assert page.locator("body").get_attribute("data-ready") == "yes", page.locator("#error").inner_text()
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
        assert not problems, problems

    def start(key):
        if page.url == "about:blank":
            page.goto(url + "#" + key)
        else:
            page.evaluate("""k=>new Promise(done=>{
                if(location.hash==='#'+k)return done();
                addEventListener('hashchange',()=>done(),{once:true});location.hash=k
            })""",key)
        ready()
        assert page.locator("#saveText").text_content() == "Maket GLB"

    def shot(name):
        if output:
            page.wait_for_timeout(300)
            page.screenshot(path=output / (name+".png"))

    for key, n in (("rumeli", 4), ("hipodrom", 3), ("kemer", 3), ("kadirga", 4)):
        start("h=istanbul&y=1453&maket=1&spot="+key+"&gaze=1")
        buttons = page.locator("#contents [data-part]")
        assert buttons.count() == n
        for j in range(n):
            text = buttons.nth(j).text_content()
            buttons.nth(j).click()
            page.wait_for_function("n=>location.hash.endsWith('&detay='+n)", arg=j+1)
            assert buttons.nth(j).get_attribute("aria-pressed") == "true"
            tag = page.locator('#pins [data-place="'+key+'"] span').last
            page.wait_for_function("(x)=>document.querySelector('#pins [aria-current=true] span:last-child').textContent===x",arg=text)
            assert tag.text_content() == text
            shot(key+str(j+1))
        page.locator(".mapParts [data-gaze]").click()
        assert "detay=" not in page.url
        print(key, n, "ayrıntı ve bütüne dönüş.", flush=True)
    with page.expect_download() as dl:
        page.locator("#save").click()
    assert dl.value.suggested_filename == "maket-istanbul-1453.glb"
    check_meters(dl.value.path())
    page.set_viewport_size({"width":360,"height":720})
    start("h=istanbul&y=1557&spot=atmeydani&maket=1&detay=2")
    for _ in range(2):
        ready()
        assert page.locator('#contents [data-part="2"]').get_attribute("aria-pressed")=="true"
        assert page.locator("#detail").is_hidden()
        shot("atmeydani-360")
        if _ == 0:
            page.reload()
    page.locator("#openInfo").click()
    page.locator('#contents [data-part="1"]').click()
    assert page.locator("#detail").is_hidden()
    assert "detay=1" in page.url
    start("h=sivas&y=1398&maket=1&semt=1&spot=cifte&gaze=1")
    page.locator("#openInfo").click()
    page.locator('#contents [data-wide="cifte"]').click()
    page.wait_for_function("()=>location.hash.endsWith('&cevre=1')")
    assert page.locator("#detail").is_hidden()
    page.reload()
    ready()
    assert "cevre=1" in page.url
    page.locator("#openInfo").click()
    page.locator('#contents [data-gaze="cifte"]').filter(has_text="Yapıya dön").click()
    page.wait_for_function("()=>!location.hash.includes('cevre=1')")
    start("h=bursa&y=1421&maket=1&semt=1&spot=ulu&gaze=1")
    page.locator("#openInfo").click()
    page.locator("#contents [data-homes]").click()
    page.wait_for_function("()=>!location.hash.includes('semt=1')")
    ready()
    assert "spot=ulu" in page.url
    page.locator("#mapTerrain").click()
    page.wait_for_function("()=>!location.hash.includes('maket=1')")
    ready()
    assert "spot=ulu" in page.url
    assert page.locator("#saveText").text_content() == "Harita GLB"
    print("360 px · ayrıntı, yenileme ve iki katman değişimi.", flush=True)
    await_tour(page, start, ready, shot)


def await_tour(page, start, ready, shot):
    """İlk, son ve seçilmiş durak. Dar ve geniş ekranda aynı rotayı paylaş."""
    start("h=iznik&y=1331&tur=iznik-kapilar&maket=1")
    page.wait_for_selector("#walk")
    assert page.locator("#rail").is_hidden()
    assert page.locator("#walkBack").is_disabled()
    for i, key in enumerate(("istanbul", "lefke", "yenisehir", "gol")):
        if i:
            page.locator("#walkNext").click()
        page.wait_for_function("part => location.hash.includes(part)", arg="spot="+key)
        assert page.locator("#walkIndex").inner_text().endswith(str(i+1)+" / 4")
        assert page.locator("#walk").evaluate("node=>node.scrollWidth<=node.clientWidth")
        assert "tur=iznik-kapilar" in page.url
    assert page.locator("#walkNext").is_disabled()
    shot("gezi-telefon")
    page.locator("#walkPlace").click()
    assert page.locator("#detail").is_visible()
    page.locator(".tourStops summary").click()
    page.locator('[data-waypoint="lefke"]').click()
    assert "spot=lefke" in page.url
    assert page.locator("#detail").is_hidden()
    page.set_viewport_size({"width":1366,"height":856})
    page.reload()
    ready()
    assert "spot=lefke" in page.url and "tur=iznik-kapilar" in page.url
    assert page.locator("#walkBack").is_enabled() and page.locator("#walkNext").is_enabled()
    page.locator("#walkBack").click()
    assert "spot=istanbul" in page.url
    shot("gezi-kapi")
    page.locator("#walkClose").click()
    assert page.locator("#rail").is_visible() and "tur=" not in page.url
    assert page.locator("#walk").is_hidden()
    page.locator(".tourStart").first.click()
    assert "tur=" in page.url and page.locator("#walk").is_visible()
    page.locator("#contents [data-measure]").click()
    assert "from=" in page.url and "tur=" not in page.url
    assert page.locator("#rail").is_visible()
    ready()
    print("Gezi · dört kapı, dokunma, geri dönüş, bağlantı ve ölçüm doğrulandı.", flush=True)


if __name__ == "__main__":
    options=ArgumentParser()
    options.add_argument("--webgl",action="store_true")
    options.add_argument("--cikti",type=Path)
    args=options.parse_args()
    if args.cikti:
        args.cikti.mkdir(exist_ok=True,parents=True)
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Sessiz,directory=str(ROOT))) as http:
        Thread(target=http.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            flags=["--enable-unsafe-swiftshader"] if args.webgl else ["--disable-webgl"]
            browser=pw.chromium.launch(executable_path=which("chromium"),args=flags)
            try:
                run(browser.new_page(locale="tr-TR",viewport={"width":1366,"height":856}),
                    f"http://127.0.0.1:{http.server_port}/Varliklar/Sehirler.html",args.cikti)
            finally:
                browser.close()
                http.shutdown()
