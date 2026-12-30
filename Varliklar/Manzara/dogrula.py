"""Pafta sırasını, PNG bütünlüğünü ve 120 bölüm bağlantısını denetler."""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import sys
import zlib

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SIRA = ("TOP LEFT", "TOP RIGHT", "MIDDLE LEFT", "MIDDLE RIGHT", "BOTTOM LEFT", "BOTTOM RIGHT")


def kontrol(kosul,mesaj):
    if not kosul:
        raise ValueError(mesaj)


def png_yokla(path):
    # Sadece dosyanın üstverisini ve blok bütünlüğünü oku.
    ham = path.read_bytes()
    kontrol(ham[:8]==b"\x89PNG\r\n\x1a\n",f"{path.name} PNG imzası bozuk.")
    cursor = 8
    veri = 0
    boyut = None
    son = False
    while cursor+12<=len(ham):
        n,kind = struct.unpack_from(">I4s",ham,cursor)
        kontrol(n<=len(ham)-cursor-12,f"{path.name} blok uzunluğu geçersiz.")
        crc = struct.unpack_from(">I",ham,cursor+8+n)[0]
        kontrol(zlib.crc32(ham[cursor+4:cursor+8+n])==crc,f"{path.name} blok sağlaması geçersiz.")
        if kind==b"IHDR":
            kontrol(cursor==8 and n==13,f"{path.name} başlık sırası geçersiz.")
            boyut = struct.unpack_from(">II",ham,cursor+8)
        if kind==b"IDAT":
            veri += n
        if kind==b"IEND":
            son = n==0 and cursor+12==len(ham)
            break
        cursor += n+12
    kontrol(boyut and son and veri>0,f"{path.name} eksik PNG bloğu.")
    w,h = boyut
    kontrol(w>=1000 and h>=900 and 1.12<w/h<1.3,f"{path.name} beklenmedik pafta boyutu. {w} × {h}")
    return {"size":[w,h],"bytes":len(ham),"sha256":hashlib.sha256(ham).hexdigest()}


def eslestir(kismi):
    plan = json.loads((HERE.parent/"Plan/plan.json").read_text(encoding="utf8"))
    sahneler = json.loads((HERE.parent/"Plan/yerlesim.json").read_text(encoding="utf8"))["scenes"]
    hedef = plan["missions"]
    kontrol(len(hedef)==120 and len({m["scene"] for m in hedef})==120,"120 ayrı sahne bekleniyor.")
    paftalar = []
    resimler = []
    ozetler = set()
    for j in range(20):
        isim = f"S{j+1:02d}"
        yol = HERE/"Referanslar"/(isim+".png")
        istem = HERE/"Istemler"/(isim+".txt")
        satirlar = istem.read_text(encoding="utf8").splitlines()
        gorevler = [s.split(": ",1)[0] for s in satirlar if s.startswith(SIRA)]
        kontrol(tuple(gorevler)==SIRA,f"{isim} isteminde altı konum eksik ya da sırası hatalı.")
        ana_yol = yol.relative_to(ROOT).as_posix()
        sayfa = {"id":isim,"path":ana_yol,"prompt":istem.relative_to(ROOT).as_posix()}
        if yol.is_file():
            detay = png_yokla(yol)
            kontrol(detay["sha256"] not in ozetler,f"{isim} başka bir paftanın kopyası.")
            ozetler.add(detay["sha256"])
            sayfa.update(detay)
        elif not kismi:
            raise ValueError(f"Pafta gelmedi. {isim}")
        paftalar.append(sayfa)
        for k in range(6):
            bolum = hedef[6*j+k]
            kod = bolum["scene"]
            alan = sahneler[kod]
            kontrol(bolum.get("landscape")=={"sheet":ana_yol,"slot":k+1},f"{kod} yanlış hücreye bağlı.")
            kontrol(alan["missions"]==[bolum["id"]],f"{kod} ve bölüm numarası farklı.")
            resimler.append({
                "mission":bolum["id"], "scene":kod, "title":bolum["name"], "place":bolum["area"],
                "time":alan["lighting"]["time"], "biome":alan["biome"],
                "sheet":isim, "slot":k+1, "column":k%2+1, "row":k//2+1
            })
    return {
        "version":1,"tool":"Codex görsel üretimi",
        "grid":{"columns":2,"rows":3,"firstSlot":1,"order":"row-major"},
        "sheets":paftalar,"scenes":resimler
    }


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--uret",action="store_true",help="Eşleme JSON dosyasını tekrar oluştur.")
    ap.add_argument("--kismi",action="store_true",help="Devam eden üretimde eksik PNG'lere izin ver.")
    args=ap.parse_args()
    try:
        katalog = eslestir(args.kismi)
        dosya = HERE/"eslestirme.json"
        if args.uret:
            icerik = json.dumps(katalog,ensure_ascii=False,indent=2)+"\n"
            if not dosya.exists() or dosya.read_text(encoding="utf8")!=icerik:
                dosya.write_text(icerik,encoding="utf8")
        elif not args.kismi:
            kontrol(json.loads(dosya.read_text(encoding="utf8"))==katalog,
                    "Paftalar ya da yerleşim güncellenmiş. Eşleme tablosunu incele.")
        tamam = [p for p in katalog["sheets"] if p.get("size")]
        print(f"{len(tamam)}/20 pafta, {6*len(tamam)}/120 çizim. 120 bölüm eşlemesi doğrulandı.")
    except (OSError,ValueError,KeyError) as e:
        sys.exit("Denetim başarısız. "+str(e))


if __name__=="__main__":
    main()
