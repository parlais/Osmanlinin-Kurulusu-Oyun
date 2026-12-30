"""Tek dosyalı atölyeyi yan dosyaların olmadığı bir dizinde aç ve sına."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from oyun_test import Quiet, embedded


def run(page, url, model, scene, city):
    page.set_default_timeout(120000)
    issues = []
    page.on("pageerror", lambda e: issues.append(str(e)))
    page.on("request", lambda req: issues.append(req.url[:120]) if
            not req.url.startswith(("data:", "blob:")) and req.url.split("#")[0] != url else None)
    for query in ["a="+model, "r="+model, "s="+scene, "h="+city]:
        if page.url == "about:blank":
            page.goto(url+"#"+query)
        else:
            page.evaluate("""k => new Promise(ok=>{
                 addEventListener("hashchange",()=>ok(),{once:true});location.hash=k
             })""", query)
        page.wait_for_function("()=>['yes','error'].includes(document.body.dataset.ready)")
        assert page.locator("body").get_attribute("data-ready") == "yes", page.locator("#error").inner_text()
        assert page.locator('a[href="Plan/Yerlesim.html"], #game').count()==0
        if query.startswith('a='):
            page.locator('#searchList').click()
            assert page.locator('#drawer').is_visible()
            assert page.locator('#find').evaluate('x=>document.activeElement===x')
            page.locator('#closeList').click()
        with page.expect_download() as d:
            page.locator("#save").click()
        result = d.value
        data = result.path().read_bytes()
        if query.startswith("r="):
            assert result.suggested_filename.endswith(".webp") and data[8:12] == b"WEBP"
            assert page.locator("#plate").evaluate("e=>e.naturalWidth>544")
        else:
            assert result.suggested_filename.endswith(".glb")
            textures, info = embedded(data)
            if query.startswith("a="):
                assert result.suggested_filename==model+"-tripo.glb" and len(textures)==3
                assert info["triangles"]>0
        print(query, result.suggested_filename, len(data), flush=True)
        result.delete()
        assert not issues, issues


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("file", type=Path)
    cli.add_argument("--webgl", action="store_true")
    cli.add_argument("--model", default="ayse")
    cli.add_argument("--sahne", default="sogut")
    cli.add_argument("--kent", default="iznik&y=1331&maket=1&semt=1")
    opt = cli.parse_args()
    with TemporaryDirectory() as folder:
        Path(folder,"tek.html").symlink_to(opt.file.resolve(strict=True))
        with ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=folder)) as http:
            Thread(target=http.serve_forever,daemon=True).start()
            with sync_playwright() as driver:
                flag = "--enable-unsafe-swiftshader" if opt.webgl else "--disable-webgl"
                browser = driver.chromium.launch(executable_path=which("chromium"),args=[flag])
                try:
                    run(browser.new_page(locale="tr-TR",viewport={"width":1240,"height":790}),
                        f"http://127.0.0.1:{http.server_port}/tek.html",opt.model,opt.sahne,opt.kent)
                finally:
                    browser.close()
                    http.shutdown()
