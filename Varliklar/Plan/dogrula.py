"""Yerleşimleri, 480 hedefi ve teslim edilen varlıkları aşama bazında denetle."""
import argparse
from collections import Counter
import json
from math import ceil, cos, dist, isfinite, sin
import re
import sys

from alan import YUZ_BEDEL
from bolumler import BOLUMLER
from duzen import yerlesim
from envanter import (DONEMLER, DURAKLAR, GOREVLI, YAPI, dosya, donem_araligi, plan)
from geometri import icinde, kenar, kesisir, uzaklik
from olculer import BEDEN, BOYUT, ESYA, HERE, KISILER, MEKAN, ROOT, TEKNE, KAPI, KOPRU, TARIHI
from sahneler import catismalar, katman, sinir
from uret import denetci, sahne_metni

ASAMA = {
    "mekan":{"mekan"}, "esya":{"esya"}, "mekan-esya":{"mekan","esya"},
    "kadro":{"mekan","esya","kadro"}, "hanedan":{"mekan","esya","kadro","hanedan"}
}


def kontrol(kosul, mesaj):
    if not kosul:
        raise ValueError(mesaj)


def oku(ad):
    return json.loads((HERE/ad).read_text(encoding="utf8"))


def dis_kaynaklar(siki):
    """Kaynakta bulunan ölçü ve kimlikleri yerleşim sözleşmesiyle karşılaştır."""
    for kaynak,liste in (("Mekan/modeller.mjs",MEKAN),("Esya/olculer.mjs",ESYA)):
        yol = "Varliklar/"+kaynak
        if not dosya(yol):
            continue
        metin = (ROOT/yol).read_text(encoding="utf8")
        satirlar = re.findall(r"""['"]?([a-z][a-z0-9-]*)['"]?\s*:\s*\[\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\]""",metin)
        alan = {k:(float(w),float(d)) for k,w,d in satirlar}
        for k in liste:
            kategori = "mekan" if k in MEKAN else "esya"
            if k in alan or kategori in siki:
                kontrol(k in alan and alan[k]==BOYUT[k], f"{kaynak} ölçüsüyle eşleşmiyor. {k}")
    yol = "Varliklar/Kadro/kadro.mjs"
    if dosya(yol):
        satirlar = re.findall(r"""^\s*\[['"]([a-z][a-z0-9-]*)['"],['"][^'"]+['"],[0-9.]+,""",
                             (ROOT/yol).read_text(encoding="utf8"),flags=re.M)
        kontrol(satirlar==list(BEDEN),"Kadro paftalarının sırası ve kimlikleri uyuşmuyor.")


def yollar(s,kod):
    sular = s["water"]
    for poly in sular:
        kontrol(len(poly)>=3 and all(abs(x)<=32 and abs(z)<=26 for x,z in poly),f"{kod} su sınırı hatalı.")
        for a,b in kenar(poly):
            kontrol(all(not kesisir(a,b,c,d) for c,d in kenar(poly)),f"{kod} su çizgisi kendi üzerine dönüyor.")
    kontrol(len(s["roads"])==len(s["roadWidths"])>0,f"{kod} yol genişlikleri uyuşmuyor.")
    kaplama = [sinir(p) for p in s["placements"] if p["asset"] in KOPRU|{"dock"}]
    for road,w in zip(s["roads"],s["roadWidths"]):
        kontrol(len(road)>1 and 0<w<=8 and all(abs(x)<=32 and abs(z)<=26 for x,z in road),
                f"{kod} yol ya da yol genişliği hatalı.")
        if not sular:
            continue
        for a,b in zip(road,road[1:]):
            n = ceil(dist(a,b)*3)
            for j in range(n+1):
                q = [x+(y-x)*j/max(1,n) for x,y in zip(a,b)]
                for poly in sular:
                    if icinde(q,poly) and min(uzaklik(q,u,v) for u,v in kenar(poly))>.01:
                        kontrol(any(icinde(q,r) for r in kaplama),f"{kod} yol açık suda kalıyor. {q}")


def gecis(p,rect,s):
    ad = p["id"]
    nokta = (p["x"],p["z"])
    k = p["asset"]
    if k in KOPRU|{"dock"}:
        suda = [any(icinde(a,poly) for poly in s["water"]) for a in rect]
        kontrol(any(icinde(nokta,poly) for poly in s["water"]),f"{ad} sudan kopuk.")
        kontrol(suda==([False,False,True,True] if k=="dock" else [False]*4),
                f"{ad} karşı kıyıya bağlanmıyor veya yanlış yönde.")
    if k in KOPRU|KAPI:
        mesafe = min(uzaklik(nokta,a,b) for yol in s["roads"] for a,b in zip(yol,yol[1:]))
        kontrol(mesafe<=1.0,f"{ad} yol ekseninden {mesafe:.2f} m uzakta.")


def yukseklik(p,rect,noktalar):
    ad = p["id"]
    if "support" not in p:
        y = -.05 if p["asset"] in TEKNE or p["asset"]=="chain" else 0
        kontrol(p.get("y",0)==y,f"{ad} taban yüksekliği beklenen {y} m ile uyuşmuyor.")
        return
    destek = noktalar[p["support"]]
    k = destek["asset"]
    kontrol(k in YUZ_BEDEL and "support" not in destek,f"{ad} desteği uygun değil.")
    kontrol(abs(p["y"]-YUZ_BEDEL[k]*destek["scale"])<.001,f"{ad} destek üstünde durmuyor.")
    c,t = cos(destek["yaw"]),sin(destek["yaw"])
    w,d = [v*destek["scale"] for v in BOYUT[k]]
    for x,z in rect:
        x -= destek["x"]
        z -= destek["z"]
        kontrol(abs(x*c-z*t)<w/2+.002 and abs(x*t+z*c)<d/2+.002,f"{ad} destekten taşıyor.")


def sahne(b,s,misyon):
    kod = b.kod
    kontrol(s["size"]==[64,52] and s["missions"]==[b.no],f"{kod} bölüm veya boyut uyuşmuyor.")
    kontrol(s["name"]==b.yer and s["title"]==b.ad and s["description"]==b.notu,f"{kod} metinleri eskimiş.")
    kontrol(s["biome"]==b.ortu and s["lighting"]["time"]==b.zaman,f"{kod} iklim/ışık uyuşmuyor.")
    yollar(s,kod)
    noktalar = {p["id"]:p for p in s["placements"]}
    kontrol(len(noktalar)==len(s["placements"]),f"{kod} konum kimliği yineleniyor.")
    odak = noktalar[s["focusId"]]
    kontrol(odak["asset"]==b.odak and [odak["x"],odak["z"]]==s["focus"],f"{kod} odak geçersiz.")
    isler = misyon["tasks"]
    kontrol(len(isler)==4 and misyon["scene"]==kod and misyon["id"]==b.no,f"{kod} iş sayısı uyuşmuyor.")
    for is_,(ad,k) in zip(isler,b.gorevler,strict=True):
        kontrol(is_["name"]==ad and is_["asset"]==k and noktalar[is_["placementId"]]["asset"]==k,
                f"{kod} görev yanlış konuma bağlı. {ad}")
    gorulen = Counter(p["asset"] for p in noktalar.values())
    kontrol(set(b.varliklar)<=set(gorulen),f"{kod} gerekli kimlikler eksik. {set(b.varliklar)-set(gorulen)}")
    for k in gorulen:
        kontrol(k in BOYUT,f"{kod} bilinmeyen varlık. {k}")
        if k in GOREVLI:
            kontrol(gorulen[k]==1 and b.donem in donem_araligi(GOREVLI[k][1]),
                    f"{kod} yanlış dönemde veya iki kez kullanılan kişi. {k}")
        if k in TARIHI:
            kontrol(kod in TARIHI[k],f"{kod} alanı için tasarlanmayan odak yapısı. {k}")
        if k in YAPI:
            kontrol(DONEMLER.index(b.donem)>=DONEMLER.index(YAPI[k][2]),f"{kod} erken açılan yapı. {k}")
    kutular = []
    for ad,p in noktalar.items():
        kontrol(ad.startswith(kod+"-"+p["asset"]+"-") and p["layer"]==katman(p["asset"]) and p["group"],
                f"{ad} kimlik veya katman tutarsız.")
        kontrol(0<p["scale"]<=2 and all(isfinite(p[k]) for k in ("x","z","yaw","scale")),
                f"{ad} dönüşüm geçersiz.")
        rect = sinir(p)
        hata = list(catismalar(s,p,kutular))
        kontrol(not hata, f"{ad} çakışma. {', '.join(hata)}")
        gecis(p,rect,s)
        yukseklik(p,rect,noktalar)
        kutular.append((p,rect))
    kaynak = [p["id"] for p in noktalar.values() if p["asset"] in ("lantern","fire")]
    kontrol([l["source"] for l in s["lights"]]==kaynak and kaynak,f"{kod} ışık kaynağı eksik.")
    for l in s["lights"]:
        p = noktalar[l["source"]]
        kontrol([p["x"],p["z"]]==[l["x"],l["z"]] and l["intensity"]>0 and l["range"]>0,
                f"{p['id']} ışık konumu tutarsız.")


def asama_denetle(varlik,asama,yalniz_cizim):
    hedef = [v for v in varlik if v["category"] in ASAMA[asama]]
    eksik = {y for v in hedef for y in v["expectedReferences"] if y not in v["references"]}
    if not yalniz_cizim:
        eksik.update(v["targetModel"] for v in hedef if v["category"]!="hanedan" and not v["model"])
        eksik.update(u["targetModel"] for v in hedef for u in v.get("upgrades",[]) if not u["model"])
        eksik.update(v["alternative"]["targetModel"] for v in hedef if "alternative" in v and not v["alternative"]["model"])
    if eksik:
        liste = ", ".join(sorted(eksik)[:8])
        kontrol(False,f"{asama} aşamasında {len(eksik)} eksik dosya var. {liste}")
    print(asama,"aşaması tamam. Denetlenen kayıt sayısı",len(hedef))


def dogrula(veri,p,args):
    sahneler = veri["scenes"]
    varlik = p["assets"]
    portre = [v for v in varlik if v["category"]=="hanedan"]
    kontrol(len(p["periods"])==11 and [x["id"] for x in p["periods"]]==DONEMLER,
            "Dönem listesi veya Fetret geçişi eksik.")
    kontrol(len(BOLUMLER)==len(sahneler)==len(p["missions"])==120 and set(sahneler)=={b.kod for b in BOLUMLER},
            "Bölüm ve sahne sayıları 120 olmalı.")
    kontrol(tuple(sahneler)[:6]==DURAKLAR,"Altı ana durağın sırası değişti.")
    kontrol(len({v["id"] for v in varlik})==len(varlik)==190 and len(portre)==32,
            "Envanterde 158 yerleştirme anahtarı ve 32 portre olmalı.")
    kontrol(len(KISILER)==36 and len(MEKAN)==48 and len(ESYA)==68 and len(BEDEN)==42 and len(YAPI)==18,
            "Mekân, birim ve kadro adetlerini denetle.")
    for v in varlik:
        if v["id"] in TARIHI:
            kontrol(set(v["scenes"])==TARIHI[v["id"]],f"{v['id']} için eksik veya yanlış sahne.")
    for v in portre:
        kontrol(v["status"]=="onay-bekliyor" and not v["model"] and v["portrait"]["approval"] is False,
                "Hanedan için onaysız model kaydı var.")
    kontrol({m["portrait"] for m in p["missions"]}=={x["id"] for x in portre}|{None},
            "Bir veya daha fazla hükümdar görünümü dönemsiz.")
    for i,m in enumerate(p["missions"]):
        beklenen = {"sheet":f"Varliklar/Manzara/Referanslar/S{i//6+1:02d}.png","slot":i%6+1}
        kontrol(m.get("landscape")==beklenen,f"{m['id']} manzara hücresi yanlış.")
        kontrol((m["period"]=="F")== (m["portrait"] is None),f"Fetret eşlemesi hatalı. {m['id']}")
        if m["id"] in ("6.08","6.09","6.10"):
            hedef = "murad2@1446" if m["id"]=="6.10" else "fatih@1444"
            kontrol(m["portrait"]==hedef,"İlk saltanat veya ikinci tahta dönüş hatalı.")
    kontrol({p["asset"] for s in sahneler.values() for p in s["placements"]}==set(BOYUT),
            "Envanterde sahnesi eksik bir varlık veya izinsiz portre kullanımı var.")
    nokta = [p["id"] for s in sahneler.values() for p in s["placements"]]
    kontrol(len(set(nokta))==len(nokta),"Sahneler arası konum kimlikleri benzersiz olmalı.")
    dis_kaynaklar(ASAMA[args.asama] if args.asama and not args.yalniz_cizim else set())
    for b,m in zip(BOLUMLER,p["missions"],strict=True):
        sahne(b,sahneler[b.kod],m)
    guncel = plan(veri)
    kontrol(p==guncel,"Envanter dosyalarla eşleşmiyor. python3 Varliklar/Plan/uret.py --envanter çalıştır.")
    if args.yeniden:
        kontrol(sahne_metni(yerlesim())==sahne_metni(veri),"Şablonla yerleşim ayrıştı. uret.py çalıştır.")
    if (HERE/"denetci.tpl").is_file():
        kontrol((HERE/"Yerlesim.html").read_text(encoding="utf8")==denetci(p,veri),
                "Yerleşim denetçisi güncel değil. uret.py --envanter çalıştır.")
    modeller = [v for v in varlik if v["model"]]
    sayi = sum(len(s["lights"]) for s in sahneler.values())
    print(f"120 bölüm, 480 hedef, {len(nokta)} konum ve {sayi} ışık doğrulandı.")
    print(f"18 yükseltilebilir yapı, 12 kente özel yapı, 36 görevli, 6 birim/halk tipi, 32 onay bekleyen hanedan görünümü.")
    sayac = p["production"]["models"]
    print(f"{sayac['base']} temel model, {sayac['upgrades']} gelişim, {sayac['alternatives']} seçenek ve {sayac['tripoSources']} ham Tripo dosyası.")
    asan = [v["id"] for v in modeller if any(
        v["measurement"][k]>v["budget"][k] for k in ("meshTriangles","bytes"))]
    if asan:
        print(f"Bilgi amaçlı bütçe aşımı ({len(asan)} model).",", ".join(asan))
    if args.asama:
        asama_denetle(varlik,args.asama,args.yalniz_cizim)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--asama",choices=list(ASAMA),help="Aşamanın bütün referans ve paket modellerini ara.")
    ap.add_argument("--yalniz-cizim",action="store_true",help="Aşama için yalnızca referansları zorunlu tut.")
    ap.add_argument("--yeniden",action="store_true",help="Kaynaklardan yeniden kur, bütün koordinatları karşılaştır.")
    args = ap.parse_args()
    if args.yalniz_cizim and not args.asama:
        ap.error("--yalniz-cizim için --asama seçilmeli.")
    try:
        dogrula(oku("yerlesim.json"),oku("plan.json"),args)
    except (OSError,ValueError,KeyError,IndexError,TypeError) as e:
        sys.exit("Denetim başarısız. "+str(e))


if __name__=="__main__":
    main()
