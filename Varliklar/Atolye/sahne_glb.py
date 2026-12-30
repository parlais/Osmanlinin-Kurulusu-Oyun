"""Atölyenin GLB düğmesiyle bütün bir sahneyi, seferi veya arazi maketini al.

    python3 Varliklar/Atolye/sahne_glb.py maket /tmp/Maketler --semt --yer bursa iznik
    python3 Varliklar/Atolye/sahne_glb.py sefer /tmp/Seferler
    python3 Varliklar/Atolye/sahne_glb.py sahne /tmp/Sahneler --yer sogut bursa

Sehirler.html ve katalog.json aynı derlemeden gelmeli. --devam ile aynı
derlemeye ait doğrulanmış dosyaları atla. Birim denetimi yalnız maket içindir.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from hashlib import sha256
import json
from pathlib import Path
from shutil import which
from struct import unpack_from
import sys
from threading import Thread
from playwright.sync_api import sync_playwright

ART = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ART / 'Tripo'))
from aktar import check_glb


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def selection(catalog, kind, semt):
    if kind == "sahne":
        for job in catalog["scenes"]:
            key = job["scene"]
            yield key, job["id"] + " · " + job["name"], f"s={key}", "sahne-" + key
    elif kind == "sefer":
        for p in catalog["periods"]:
            y = p["year"]
            yield p["id"], p["name"], f"h=seferler&y={y}", f"harita-seferler-{y}"
    else:
        for city in catalog["maps"]:
            key = city["id"]
            for y, title, *_ in city["years"]:
                for close in ([False, True] if city.get("inset") else [False]):
                    params = f"h={key}&y={y}" + ("&inset=1" if close else "")
                    if kind == "maket":
                        params += "&maket=1" + ("&semt=1" if semt else "")
                    name = f"{kind}-{key}-{y}" + ("-ic" if close else "")
                    desc = f'{city["name"]} · {int(y)} · {title}' + (" · " + city["inset"] if close else "")
                    yield key, desc, params, name


def inspect(data, kind):
    report = check_glb(data)
    meta = json.loads(data[20:20+unpack_from("<I", data, 12)[0]])
    for mesh in meta["meshes"]:
        for part in mesh["primitives"]:
            index = part["attributes"].get("COLOR_0")
            if index is None:
                continue
            color = meta["accessors"][index]
            if color["componentType"] == 5126 and any(
                x < 0 or x > 1 for field in ("min", "max") for x in color.get(field, [])
            ):
                raise ValueError("GLB köşe renkleri 0 ve 1 arasında olmalı.")
    if kind == "maket":
        if not any(o.get("extras", {}).get("unitMeters") == 1 and
                   o["extras"].get("axes") == "X east, Y up, Z south" for o in meta["nodes"]):
            raise ValueError("Arazi maketinde metre ve yönler eksik.")
    return report


def write_record(path, data):
    tmp = path.with_suffix(path.suffix + ".part")
    tmp.write_bytes(data)
    tmp.replace(path)


def save(page, url, query, kind):
    if page.url == "about:blank":
        page.goto(url + "#" + query)
    else:
        page.evaluate("""k=>new Promise(done=>{
            if(location.hash==='#'+k)return done();
            addEventListener('hashchange',()=>done(),{once:true});location.hash=k
        })""", query)
    page.wait_for_function("()=>['yes','error'].includes(document.body.dataset.ready)")
    if page.locator("body").get_attribute("data-ready") != "yes":
        raise RuntimeError(page.locator("#error").inner_text())
    wanted = {"sahne":"Sahne", "sefer":"Harita", "harita":"Harita", "maket":"Maket"}[kind]
    if page.locator("#saveText").text_content() != wanted + " GLB":
        raise ValueError("Görünüm değişmedi. " + query)
    with page.expect_download(timeout=180000) as download:
        page.locator("#save").click()
    result = download.value
    data = result.path().read_bytes()
    result.delete()
    return result.suggested_filename, data


def export(browser, url, args):
    catalog = json.loads((ART / "Plan" / "katalog.json").read_text(encoding="utf8"))
    tasks = list(selection(catalog, args.tur, args.semt))
    if args.yer:
        missing = set(args.yer) - {t[0] for t in tasks}
        if missing:
            raise ValueError("Bilinmeyen yer veya dönem " + ", ".join(sorted(missing)))
        tasks = [t for t in tasks if t[0] in args.yer]
    folder = args.hedef
    folder.mkdir(parents=True, exist_ok=True)
    index = folder / (args.tur + "-dizin.json")
    digest = sha256((ART / "Sehirler.html").read_bytes()).hexdigest()
    items = {}
    if index.exists():
        old = json.loads(index.read_text(encoding="utf8"))
        if old["html"] != digest or old["semt"] != args.semt or not args.devam:
            raise ValueError("Hedefte dizin var. Aynı sürüm için --devam veya boş bir klasör kullanın.")
        items = {entry["query"]:entry for entry in old["items"]}
    page = None
    count = 0
    issues = []
    for i, (_, desc, query, stem) in enumerate(tasks, 1):
        if query in items:
            saved = folder / items[query]["file"]
            if saved.is_file() and items[query]["sha256"] == sha256(saved.read_bytes()).hexdigest():
                continue
        if count % 8 == 0:
            if page:
                page.close()
            page = browser.new_page(locale="tr-TR", viewport={"width":960,"height":620})
            page.set_default_timeout(180000)
            page.on("pageerror", lambda exc:issues.append(str(exc)))
            page.on("response", lambda r:issues.append(r.url) if r.status >= 400 else None)
        name, data = save(page, url, query, args.tur)
        if issues:
            raise RuntimeError(issues)
        if name != stem + ".glb" and not (args.semt and name == stem + "-semt.glb"):
            raise ValueError(f"{query} için {name} beklenmeyen çıktı.")
        report = inspect(data, args.tur)
        dest = folder / name
        if dest.exists() and dest.read_bytes() != data and query not in items:
            raise FileExistsError(name)
        write_record(dest, data)
        items[query] = dict(title=desc, query=query, file=name, **report)
        book = dict(html=digest, semt=args.semt, items=list(items.values()))
        write_record(index, (json.dumps(book, ensure_ascii=False, indent=2)+"\n").encode("utf8"))
        count += 1
        print(f"{i}/{len(tasks)} {name} {len(data)/1048576:.1f} MiB", flush=True)
    if args.tur == 'sahne':
        from konumlar import placement_csv
        write_record(folder/'sahne-konumlari.csv', placement_csv(folder, items.values(), catalog))
    print(f"{len(items)} kayıt doğrulandı, {count} dosya yazıldı.")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("tur", choices=["sahne","sefer","harita","maket"])
    parser.add_argument("hedef", type=Path)
    parser.add_argument("--yer", nargs="+", help="Yer kimlikleri veya sefer için dönem kodları")
    parser.add_argument("--semt",action="store_true",help="Varsa temsilî evleri ekle")
    parser.add_argument("--devam",action="store_true")
    opt = parser.parse_args()
    if opt.semt and opt.tur != "maket":
        parser.error("--semt için maket seçin.")
    with ThreadingHTTPServer(("127.0.0.1",0), partial(Quiet,directory=str(ART.parent))) as http:
        Thread(target=http.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=which("chromium"), args=["--disable-webgl"])
            try:
                export(b, f"http://127.0.0.1:{http.server_port}/Varliklar/Sehirler.html", opt)
            finally:
                b.close()
                http.shutdown()
