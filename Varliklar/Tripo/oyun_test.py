"""Yerel Studio dosyalarını modelde ve görev sahnesinde yeniden açıp PBR'ı karşılaştır."""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from struct import unpack_from
from threading import Thread
from playwright.sync_api import sync_playwright
from aktar import check_glb

DIR = Path(__file__).resolve().parent
ART = DIR.parent


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def embedded(data):
    metrics = check_glb(data)
    n = unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20:20+n])
    result = {}
    for m in doc["materials"]:
        pbr = m.get("pbrMetallicRoughness", {})
        if not m.get("name", "").startswith("tripo_"):
            continue
        for channel, source in [("renk",pbr["baseColorTexture"]),("yüzey",pbr["metallicRoughnessTexture"]),("normal",m["normalTexture"])]:
            image = doc["images"][doc["textures"][source["index"]]["source"]]
            view = doc["bufferViews"][image["bufferView"]]
            start = 28 + n + view.get("byteOffset", 0)
            result[(m["name"], channel)] = sha256(data[start:start+view["byteLength"]]).hexdigest()
    return result, metrics


def run(page, url, folder, selected):
    page.set_default_timeout(120000)
    issues = []
    page.on("pageerror", lambda e:issues.append(str(e)))
    page.on("response", lambda r:issues.append(r.url) if r.status >= 400 else None)
    def ready():
        page.wait_for_function("()=>['yes','error'].includes(document.body.dataset.ready)")
        assert page.locator("body").get_attribute("data-ready") == "yes", page.locator("#error").inner_text()
        assert not issues, issues

    def select(key):
        if page.url == "about:blank":
            page.goto(url+"#"+key)
        else:
            page.evaluate("""k=>new Promise(done=>{
                addEventListener("hashchange",()=>done(),{once:true});location.hash=k
            })""",key)
        ready()

    def download(name):
        with page.expect_download() as d:
            page.locator("#save").click()
        result = d.value
        assert result.suggested_filename == name, result.suggested_filename
        data = result.path().read_bytes()
        result.delete()
        return embedded(data)

    scenes = {r["id"]: r["scenes"] for r in json.loads((ART/"Plan/katalog.json").read_text())["collection"]}
    profiles = json.loads((DIR/"olcekler.json").read_text())
    preferred = dict(camel="sina",ox="yenisehir",wagon="sogut",sheep="yaylak",guard="karacahisar",
                     porter="sogut-pazari",archer="bilecik",sailor="izmit",farmer="bursa",student="iznik")
    for k in selected or profiles:
        assert k in profiles and scenes[k], k
        scene = preferred.get(k,scenes[k][0])
        select("a="+k)
        original, raw = embedded((DIR/"Model"/(k+".glb")).read_bytes())
        assert len(original)==3 and raw["triangles"] <= 12000
        variant = k+"-tripo.glb"
        saved, meta = embedded((ART/"GLB/Cesit"/variant).read_bytes())
        effective = raw["triangles"]+profiles[k].get("extraTriangles", 0)
        assert original == saved and effective==meta["triangles"]
        assert page.locator('#contents [data-variant="tripo"]').get_attribute('aria-pressed')=="true"
        if folder:
            page.screenshot(path=folder/f"{k}.png")
        viewer, metrics = download(variant)
        assert viewer == original and metrics["triangles"] == effective
        page.locator('#contents [data-variant="local"]').click()
        page.wait_for_function("()=>location.hash.includes('variant=local')")
        ready()
        assert page.locator('#contents [data-variant="local"]').get_attribute('aria-pressed')=="true"
        local, _ = download(k+".glb")
        assert not local, k
        select("s="+scene)
        if folder:
            page.screenshot(path=folder/f"{scene}.png")
        combined, _ = download("sahne-"+scene+".glb")
        payload = (DIR/"Paket"/(k+".js")).read_bytes()
        small, sizes = embedded(b64decode(payload.split(b'"')[1],validate=True))
        assert sizes["triangles"] == raw["triangles"] and sizes["bytes"] < raw["bytes"]
        assert original.keys() == small.keys() and small.items() <= combined.items(), (scene,k,list(combined))
        print(f"{k} · {scene} · {effective} üçgen, üç özgün doku, üç küçük doku, yerel seçenek ve sahne geçti.", flush=True)
    assert not issues, issues


if __name__ == "__main__":
    cli=ArgumentParser(description=__doc__)
    cli.add_argument("--webgl",action="store_true")
    cli.add_argument("--sec",nargs="+",help="Yalnız verilen model kimliklerini sına.")
    cli.add_argument("--cikti",type=Path)
    opt=cli.parse_args()
    if opt.cikti:
        opt.cikti.mkdir(exist_ok=True,parents=True)
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ART))) as http:
        Thread(target=http.serve_forever,daemon=True).start()
        with sync_playwright() as driver:
            flag="--enable-unsafe-swiftshader" if opt.webgl else "--disable-webgl"
            b=driver.chromium.launch(executable_path=which("chromium"),args=[flag])
            try:
                run(b.new_page(locale="tr-TR",viewport={"width":1240,"height":790}),
                    f"http://127.0.0.1:{http.server_port}/Sehirler.html",opt.cikti,opt.sec)
            finally:
                b.close()
                http.shutdown()
