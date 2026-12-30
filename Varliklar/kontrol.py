"""Derlenmiş atlas, ana dizin ve indirilebilir dosyalar için çevrimdışı tutarlılık denetimi."""
import base64
import csv
import hashlib
import json
from pathlib import Path
import re
import struct
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def check(ok, what):
    if not ok:
        raise ValueError(str(what))


def sha(data):
    return hashlib.sha256(data).hexdigest()


def checked(data, record, name):
    check(len(data) == record["bytes"], f"Dosya boyutu uyuşmuyor. {name}")
    check(sha(data) == record["sha256"], f"SHA-256 uyuşmuyor. {name}")


def main():
    text = (HERE / "Plan/katalog.json").read_text(encoding="utf8").strip()
    book = json.loads(text)
    cast = [r["motion"] for r in book["collection"] if "motion" in r]
    clips = sum(len(row["clips"]) for row in cast)
    check(len(cast)==42 and clips==168, "Katalogda hareketli kişi veya klip eksik.")
    template = (HERE / "Atolye/baslangic.tpl").read_text(encoding="utf8")
    template = (template.replace("{{kent}}", str(len(book["maps"])))
                .replace("{{oyuncu}}", str(len(cast)))
                .replace("{{klip}}", str(clips))
                .replace("{{kesit}}", str(sum(len(m["years"]) for m in book["maps"])))
                .replace("{{pafta}}", str(len(book["sheets"])))
                .replace("{{glb}}", str(sum(len(r["files"]) for r in book["collection"])))
                .replace("{{model}}", str(sum(bool(r["files"]) for r in book["collection"]))))
    home = (ROOT / "index.html").read_text(encoding="utf8")
    check(template.replace("/* KATALOG */", text.replace("<", r"\u003c")) == home,
          "Açılış sayfasını yeniden derleyin.")
    check(len(book["scenes"]) == 120 and len(book["periods"]) == 11, "Bölüm veya dönem eksik.")
    check(len(book["maps"]) == 71 and sum(len(m["years"]) for m in book["maps"]) == 188,
          "Yer veya tarih kesiti eksik.")
    IDs = {r["id"]: r for r in book["collection"]}
    royal = [r for r in IDs.values() if r.get("portrait")]
    check(len(IDs) == len(book["collection"]) == 616 and len(royal) == 32, "Varlık sayıları.")
    for r in royal:
        check(r["portrait"]["approval"] is False and not r["files"], r["id"])
    for m in book["maps"]:
        raw = json.loads((HERE / ("Tarih/Sehirler/" + m["id"] + ".json")).read_text(encoding="utf8"))
        check([(e["year"], e["label"]) for e in raw["epochs"]] == [(r[0], r[1]) for r in m["years"]], m["name"])
        check(len(raw["places"]) == len(m["places"]), m["name"])
        for p, spot in zip(raw["places"], m["places"], strict=True):
            visible = [y for y, *_ in m["years"]
                       if (p.get("from") is None or y >= p["from"]) and (p.get("to") is None or y < p["to"])]
            check(visible == spot["years"] and p["name"] == spot["name"] and p["id"] == spot["id"]
                  and p.get("model") == spot["model"], m["name"] + " · " + p["name"])
    files = {r["path"]: r for item in IDs.values() for r in item["files"]}
    actual = {p.relative_to(ROOT).as_posix() for p in (HERE / "GLB").rglob("*.glb")}
    profiller = json.loads((HERE/"Tripo/olcekler.json").read_text(encoding="utf8"))
    check(len(files) == 629 + len(profiller) and set(files) == actual, "Katalog ve GLB dizini uyuşmuyor.")
    for name, r in files.items():
        data = (ROOT / name).read_bytes()
        checked(data, r, name)
        check(struct.unpack_from("<4sII", data) == (b"glTF", 2, len(data)), name)
    with (HERE / "Plan/katalog.csv").open(encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.DictReader(handle))
    check(len(rows) == len(files) + len(royal), "CSV satır sayısı.")
    check({r["Model"]: r["SHA-256"] for r in rows if r["Model"]} ==
          {k: v["sha256"] for k, v in files.items()}, "CSV dosya listesi.")
    sheets = {p["path"].removeprefix("Varliklar/"): p for p in book["sheets"]}
    tekil = json.loads((HERE/"Tripo/sira.json").read_text(encoding="utf8"))
    kaynaklar = {("Kadro/Tekil/" if k.startswith("K") else "Esya/Referanslar/")+k+".png"
                 for k in tekil.values()}
    gerekli = {k for k in kaynaklar if (HERE/k).is_file()}
    check(gerekli <= sheets.keys() and len(sheets) == 137+len(gerekli), "Çizim sayısı.")
    check(all(ref.removeprefix("Varliklar/") in sheets for r in IDs.values() for ref in r["refs"]),
          "Eksik çizim kaynağı.")
    page = (HERE / "Sehirler.html").read_bytes()
    check(b'id="mapTerrain"' in page and b'<!-- VERI -->' not in page, "Şehir paketini yeniden derleyin.")
    pattern = rb'data-bag="([^"]+)" data-source="([^"]+)">([^<]*)</script>'
    seen = set()
    for m in re.finditer(pattern, page):
        name, source = m[1].decode(), m[2].decode()
        check(name not in seen, name)
        seen.add(name)
        packed = base64.b64decode(m[3], validate=True)
        raw = (HERE / name).read_bytes()
        if name.endswith(".glb"):
            check(source == "studio" and packed == raw, name)
            receipt = json.loads((HERE / name).with_suffix(".json").read_text(encoding="utf8"))
            checked(raw, receipt, name)
        else:
            checked(raw, sheets[name], name)
            full = name.startswith(("Kadro/Referanslar/", "Tarih/Referanslar/")) or Path(name).stem in {"Doku", "Su", "Yaprak", "Marmara"}
            quality = b"-544px-82" if not full else b"-94" if "Kadro/" in name else b"-91" if "Doku" in name or "Marmara" in name else b"-85"
            check(source == sha(raw + quality), f"Doku kaynağı güncellendi. {name}")
            check(packed[:4] == b"RIFF" and packed[8:12] == b"WEBP"
                  and struct.unpack_from("<I", packed, 4)[0] + 8 == len(packed), name)
    check(seen == set(sheets) | {"Tripo/Model/horse.glb", "Tripo/Model/ali.glb"}, "Gömülü dosyalar.")
    for key in profiller:
        raw = (HERE / "Tripo/Model" / (key + ".glb")).read_bytes()
        receipt = json.loads((HERE / "Tripo/Model" / (key + ".json")).read_text(encoding="utf8"))
        checked(raw, receipt, key)
        payload = (HERE / "Tripo/Paket" / (key + ".js")).read_bytes()
        tag, data = payload.split(b"\n",1)
        packed = base64.b64decode(data.split(b'"')[1],validate=True)
        check(tag == f"// {sha(raw)}-512-jpeg444-q3 {sha(packed)}".encode(), key)
        check(data == b'document.currentScript.model64="' + base64.b64encode(packed) + b'";\n', key)
        check(struct.unpack_from("<4sII", packed) == (b"glTF",2,len(packed)) and len(packed)<len(raw), key)
    print(f"{len(IDs)} katalog kaydı, {len(files)} GLB ve {len(sheets)} pafta doğrulandı.")
    print("71 yer, 188 kesit, 11 sefer haritası ve 32 hükümdar görünümü. Yeni hükümdar 3B üretimi onay bekliyor.")


if __name__ == "__main__":
    try:
        main()
    except (KeyError, OSError, ValueError, struct.error) as error:
        sys.exit(f"Varlık denetimi başarısız. {error}")
