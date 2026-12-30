"""Başlangıç sayfasını, dönem seçimlerini ve gerçek indirmeleri denetle."""
from functools import partial
import json
from hashlib import sha256
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from urllib.parse import urlsplit, parse_qs

from playwright.sync_api import sync_playwright

from arayuz_test import Sessiz, ROOT


def denetle(page, url):
    tablo = json.loads((Path(__file__).parent/'katalog.json').read_text(encoding='utf8'))
    tripo = len(json.loads((Path(__file__).parents[1]/'Tripo/olcekler.json').read_text(encoding='utf8'))) + 2
    groups = {k: sum(a["category"]==k and any(m["label"]=="Tripo" for m in a["files"])
                     for a in tablo["collection"]) for k in ("esya","kadro")}
    assert sum(groups.values())==tripo
    sorun = []
    page.on("pageerror", lambda e: sorun.append(str(e)))
    page.on("response", lambda res: res.status >= 400 and sorun.append(res.url))
    page.goto(url)
    page.wait_for_selector("#features a")
    for w in (1350, 760, 360, 320):
        page.set_viewport_size({"width": w, "height": 710})
        for tab in ("oyun", "sehirler", "dosyalar"):
            page.locator('.tabs a[href="#'+tab+'"]').click()
            page.wait_for_selector('.tabs a[aria-current="true"][href="#'+tab+'"]')
            assert page.evaluate("document.documentElement.scrollWidth") == w, (w, tab)
            if tab == "sehirler":
                assert page.locator("#places .card").count() == 71
                assert page.locator('#places [data-link="walk"][href*="tur=ilk"]').count() == 71
                assert page.locator("#places option").count() == 188
                assert page.locator("#era option").count() == 11
                page.locator("#era").select_option("1520")
                assert page.locator("#openEra").get_attribute("href").endswith("#h=seferler&y=1520")
                for term, city, y, spot in (
                    ("Suleymaniye Camii", "istanbul", "1557", "suleyman"),
                    ("İSTANBUL Süleymaniye 1550", "istanbul", "1550", "suleyman-insa"),
                    ("bursa 1421 ulu cami", "bursa", "1421", "ulu"),
                ):
                    page.locator("#lookup").fill(term)
                    assert page.locator("#places .card").count() == 1, term
                    route = page.locator('#places [data-link="maket"]').get_attribute("href")
                    args = parse_qs(urlsplit(route).fragment)
                    for key, value in (("h",city),("y",y),("spot",spot),("maket","1"),("gaze","1")):
                        assert args.get(key) == [value], (term, args)
                page.locator("#lookup").fill("1453 Süleymaniye")
                assert page.locator("#places .card").count() == 0
                page.locator("#lookup").fill("İstanbul")
                page.locator("#places select").first.select_option(index=4)
                assert "1453.5" in page.locator('#places [data-link="maket"]').first.get_attribute("href")
                page.locator("#lookup").fill("")
            elif tab == "dosyalar":
                for k, n in groups.items():
                    page.evaluate("k=>location.hash='tripo-'+k", k)
                    page.wait_for_function("k=>document.querySelector('#kind').value==='tripo-'+k",arg=k)
                    assert page.locator("#found").inner_text().startswith(f"{n} /")
                    assert page.locator(".sheet").count()==min(n,16)
                    assert page.evaluate("document.documentElement.scrollWidth")==w
                    assert page.locator(".sheet .icon").first.evaluate("e=>e.style.backgroundSize")=="contain"
                    page.locator(".sheet").first.click()
                    link = page.locator('#entry a[href*="Tripo/Secim.html#"]')
                    assert link.count() == 1
                    target = link.get_attribute("href").split("#")[1]
                    assert target in {a["id"] for a in tablo["collection"] if a["category"] == k}
                    if k == "kadro":
                        assert page.locator('#entry a[href*="Hareketler.html#"]').count() == 2
                        assert page.locator(f'#entry a[download][href="Varliklar/Hareket/GLB/{target}.glb"]').count() == 1
                        assert page.locator(f'#entry a[download][href="Varliklar/Hareket/Studio/{target}.glb"]').count() == 1
                    assert page.evaluate("document.querySelector('dialog').scrollWidth <= document.querySelector('dialog').clientWidth")
                    page.keyboard.press("Escape")
                for kind, count in (("tripo", tripo), ("hanedan", 32), ("sheets", len(tablo['sheets'])), ("donem", 426), ("", 616)):
                    page.locator("#kind").select_option(kind)
                    found = page.locator("#found").inner_text()
                    assert int(found.split(" / ")[0]) == count, found
                    if kind == "hanedan":
                        page.locator(".sheet").first.click()
                        assert not page.locator('#entry a[href$=".glb"]').count()
                        assert not page.locator('#entry a[href*="Hareketler.html"]').count()
                        page.keyboard.press("Escape")
                page.locator("#next").click()
                assert page.locator("#count").inner_text().startswith("2 /")
                page.locator("#prev").click()
                page.locator("#find").fill("Ulu Cami")
                page.locator(".sheet").first.click()
                assert page.locator("#recordName").inner_text()=="Bursa Ulu Cami"
                assert page.evaluate("document.querySelector('dialog').scrollWidth <= document.querySelector('dialog').clientWidth")
                if w == 360:
                    for ext in ("glb", "png"):
                        target=page.locator(f'#entry a[download][href$=".{ext}"]').first
                        expected = ROOT / target.get_attribute("href")
                        with page.expect_download() as dl:
                            target.click()
                        result=dl.value
                        assert result.suggested_filename == expected.name
                        assert sha256(Path(result.path()).read_bytes()).digest() == sha256(expected.read_bytes()).digest()
                        print(expected.name, "indirildi ve doğrulandı.")
                page.locator("dialog").evaluate("d=>d.scrollTop=d.scrollHeight")
                page.locator("#close").click()
                page.locator("#find").fill("")
        print(w, "px · dönemler, arama, sekmeler ve filtreler tamam.", flush=True)
    assert not sorun, sorun


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1",0), partial(Sessiz,directory=str(ROOT))) as http:
        Thread(target=http.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=which("chromium"), args=["--disable-webgl"])
            try:
                denetle(browser.new_page(locale="tr-TR"),f"http://127.0.0.1:{http.server_port}/index.html")
            finally:
                browser.close()
                http.shutdown()
