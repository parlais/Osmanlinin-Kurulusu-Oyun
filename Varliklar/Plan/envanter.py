"""Dosya varlığı ile onayı, oyun kaynağıyla tasarım planını birbirinden ayırır."""
from collections import Counter
from functools import lru_cache
import json
import re
import struct

from bolumler import BOLUMLER
from olculer import (
    AD, BEDEN, BIRLIK, BOYUT, CEVRE, DONEM, EKLER, ESYA, FIGUR,
    KADRO, KISILER, MEKAN, ROOT, TEKNE, YAPILAR, TARIHI
)
from sahneler import katman

DURAKLAR = ("sogut", "dimbos", "bursa", "pelekanon", "iznik", "izmit")
DONEMLER = [d[0] for d in DONEM]
SALTANAT = [d for d in DONEM if d[0] != "F"]
YAPI = dict(zip(MEKAN, YAPILAR))
GOREVLI = dict(zip(KISILER, KADRO, strict=True))
PAFTA = {
    "mekan": "Varliklar/Mekan/Referans/M{:02d}.png",
    "kadro": "Varliklar/Kadro/Referanslar/Kadro-{:02d}.png",
    "esya": "Varliklar/Esya/Referanslar/E{:02d}.png",
    "hanedan": "Varliklar/Hanedan/Referanslar/H{:02d}.png",
}
KAYNAK = {
    "mekan": "Varliklar/Mekan/modeller.mjs",
    "kadro": "Varliklar/Kadro/modeller.mjs",
    "esya": "Varliklar/Esya/modeller.mjs",
    "hanedan": "Kaynak/oyun3d/vakit.js"
}


def donem_araligi(ifade):
    ilk, *kalan = ifade.split("–")
    return DONEMLER[DONEMLER.index(ilk):DONEMLER.index(kalan[-1] if kalan else ilk)+1]


def dosya(yol):
    return (ROOT/yol).is_file() and (ROOT/yol).stat().st_size > 0


@lru_cache(maxsize=None)
def pafta_olc(yol):
    """Yalnız varlığı doğrulanan PNG'ler çalışmaya dahil edilir."""
    with (ROOT/yol).open("rb") as f:
        d = f.read(24)
    if d[:8] != b"\x89PNG\r\n\x1a\n" or d[12:16] != b"IHDR" or (ROOT/yol).stat().st_size < 45:
        raise ValueError(f"Geçersiz PNG. {yol}")
    w,h = struct.unpack(">II",d[16:24])
    if not w or not h:
        raise ValueError(f"Pafta ölçüsü sıfır. {yol}")
    return [w,h]


@lru_cache(maxsize=None)
def glb_olc(yol):
    """GLB üstverisinden dosya ve temel ağ ölçülerini al. Katman tekrarlarını çoğaltma."""
    path = ROOT/yol
    boyut = path.stat().st_size
    with path.open("rb") as f:
        magic, version, size, length, kind = struct.unpack("<4sIII4s",f.read(20))
        if magic != b"glTF" or version != 2 or size != boyut or kind != b"JSON" or length > size-20:
            raise ValueError(f"GLB başlığı geçersiz. {yol}")
        g = json.loads(f.read(length))
        if size < length+28:
            raise ValueError(f"Model ikili ağ içermiyor. {yol}")
        uzunluk, tur = struct.unpack("<I4s",f.read(8))
        if not uzunluk or uzunluk+length+28 != size or tur != b"BIN\0":
            raise ValueError(f"GLB ikili bölümü geçersiz. {yol}")
    yuz = 0
    ilkel = 0
    for mesh in g["meshes"]:
        for p in mesh["primitives"]:
            n = g["accessors"][p.get("indices",p["attributes"]["POSITION"])]["count"]
            tip = p.get("mode",4)
            if tip == 4:
                yuz += n//3
            elif tip in (5,6):
                yuz += max(0,n-2)
            ilkel += 1
    if not yuz or not g.get("nodes"):
        raise ValueError(f"Model yüz veya düğüm içermiyor. {yol}")
    return {"bytes":boyut, "meshTriangles":yuz, "primitives":ilkel,
            "meshes":len(g["meshes"]), "materials":len(g.get("materials",[])),
            "images":len(g.get("images",[]))}


def butce(k):
    """Sanat hedefleri. Çalışma dosyaları için zorunlu bir biçim sınırı getirmez."""
    if k in MEKAN:
        yuz, mb = (15000,2) if k in ("inn","school","mosque","shipyard","fort","bazaar","suleymaniye","hagia-sophia","rumeli-fort") else (8500,2)
    elif k in BEDEN:
        yuz, mb = (6000,1.5) if k in FIGUR else (12000,2)
    elif k=="horse":
        yuz, mb = 12000,6
    elif k in CEVRE or max(BOYUT[k])<1.8:
        yuz, mb = 8000,2
    else:
        yuz, mb = 18000,2
    return {"meshTriangles":yuz, "bytes":int(mb*1048576)}


STUDIO = json.loads((ROOT/"Varliklar/Tripo/olcekler.json").read_text(encoding="utf8"))
TEKIL = json.loads((ROOT/"Varliklar/Tripo/sira.json").read_text(encoding="utf8"))


def paftalar(k):
    """Pafta sırası soldan sağa, birden fazla sıra varsa üstten aşağıya."""
    if k in MEKAN:
        kategori = "mekan"
        sayfa,konum = divmod(list(MEKAN).index(k),6)
    elif k in BEDEN:
        kategori = "kadro"
        sayfa,konum = divmod(list(BEDEN).index(k),6)
    else:
        kategori = "esya"
        if k in EKLER:
            sayfa,konum = divmod(list(EKLER).index(k),6)
            sayfa += 6
        elif list(ESYA).index(k) >= 24:
            sayfa,konum = 4,list(ESYA).index(k)-24
        else:
            sayfa,konum = divmod(list(ESYA).index(k),6)
    yollar = [PAFTA[kategori].format(sayfa+1)]
    if k == "tent":
        yollar.append(PAFTA["mekan"].format(9))
    if k in TEKIL:
        kod = TEKIL[k]
        klasor = "Kadro/Tekil" if kategori=="kadro" else "Esya/Referanslar"
        kaynak = f"Varliklar/{klasor}/{kod}.png"
        if k in STUDIO or k == "horse" or dosya(kaynak):
            yollar.append(kaynak)
    return kategori,konum+1,yollar


def grup(k):
    if k in YAPI:
        return "yapı"
    if k in TARIHI:
        return "kente özel yapı"
    if k in MEKAN:
        return "yerleşim"
    if k in GOREVLI:
        return "görevli"
    if k in BIRLIK:
        return "birlik"
    if k in FIGUR:
        return "halk"
    if k in CEVRE:
        return "çevre"
    if k in TEKNE:
        return "tekne"
    if k in {"ox","camel","sheep"}:
        return "hayvan"
    if k in {"shield","spear","bow","bombard","cannon","cannonballs","mantlet","ladder","siege-tower"}:
        return "askerî donanım"
    return "eşya"


def ortak(k,ad,kategori,sira,yollar,oncelik,donemler):
    gercek = [y for y in yollar if dosya(y) and pafta_olc(y)]
    hedef = f"Varliklar/GLB/{k}.glb" if kategori!="hanedan" else None
    cikti = hedef if hedef and dosya(hedef) else None
    kaynak = KAYNAK[kategori]
    veri = {
        "id":k, "name":ad, "category":kategori, "priority":oncelik, "periods":donemler,
        "dimensions":list(BOYUT[k]) if k in BOYUT else None,
        "expectedReferences":yollar, "references":gercek, "slot":sira,
        "source":kaynak if dosya(kaynak) else None,
        "targetModel":hedef, "model":cikti,
        "status":"onay-bekliyor" if kategori=="hanedan" else
                 "model" if cikti else "cizim" if gercek else "plan",
        "budget":butce(k) if hedef else None
    }
    if cikti:
        veri["measurement"] = glb_olc(cikti)
    # İndirilen ham Tripo modelleri, paket için hazırlanan GLB'den ayrı tutulur.
    ham = f"Varliklar/Tripo/Model/{k}.glb"
    if hedef and dosya(ham):
        veri["tripoSource"] = {"path":ham, "measurement":glb_olc(ham),
                               "budget":{"meshTriangles":35000, "bytes":1048576} if k=="ali" else
                               {"meshTriangles":12000,"bytes":8*1048576}}
    return veri


def varliklar(sahneler):
    for k in BOYUT:
        kategori,sira,yollar = paftalar(k)
        yerler = [b for b in BOLUMLER if any(p["asset"]==k for p in sahneler[b.kod]["placements"])]
        donemler = list(dict.fromkeys(b.donem for b in yerler))
        oncelik = "P2" if k in BEDEN else "P0" if any(b.kod in DURAKLAR for b in yerler) else "P1"
        veri = ortak(k,AD[k],kategori,sira,yollar,oncelik,donemler)
        veri.update({"layer":katman(k),"group":grup(k),"scenes":[b.kod for b in yerler]})
        if k in TARIHI:
            veri["landmark"] = sorted(TARIHI[k])
        if k in YAPI:
            _,tur,ilk,kosul,etki,dal,sinir,oyun = YAPI[k]
            veri["building"] = {"type":tur, "unlockPeriod":ilk,"requires":kosul,
                                "effect":etki,"branches":dal,"next":sinir,"miniGame":oyun}
            veri["upgrades"] = []
            for seviye in (2,3):
                hedef = f"Varliklar/GLB/Gelisim/{k}-{seviye}.glb"
                gelisim = {"level":seviye,"targetModel":hedef,"model":hedef if dosya(hedef) else None}
                if gelisim["model"]:
                    gelisim["measurement"] = glb_olc(hedef)
                veri["upgrades"].append(gelisim)
        if k=="ali" or k in STUDIO:
            yedek = f"Varliklar/GLB/Cesit/{k}-tripo.glb"
            veri["alternative"] = {"origin":"Tripo","targetModel":yedek,
                                   "model":yedek if dosya(yedek) else None}
            if veri["alternative"]["model"]:
                veri["alternative"]["measurement"] = glb_olc(yedek)
        if k in GOREVLI:
            _,aralik,rol,etki,oyku,kaynak = GOREVLI[k]
            veri["character"] = {"available":donem_araligi(aralik),"role":rol,
                                 "effect":etki,"story":oyku,"source":kaynak}
        yield veri


def hanedan():
    """Oyunun portre değişim çizelgesini kaynaktan oku. Eski çizimler yeni üretimi etkilemez."""
    metin = (ROOT/KAYNAK["hanedan"]).read_text(encoding="utf8").split("const chronology={",1)[1].split("};",1)[0]
    eski = json.loads((ROOT/"Kaynak/oyun3d/cizimler.json").read_text(encoding="utf8"))
    tumu = []
    esleme = {}
    gruplar = re.findall(r"^\s*(\w+):\[(.*?)^ \]",metin,flags=re.M|re.S)
    for n,(kimlik,grup_veri) in enumerate(gruplar,1):
        donem,ad,*_ = SALTANAT[n-1]
        row = re.findall(r"\['([^']+)','([^']+)','([^']+)'(?:,(\d+))?\]",grup_veri)
        onceki = f"Gorsel-Referanslar/{eski[kimlik+'-yas']['base']}.webp"
        for i,(tarih,kapsam,bas,age) in enumerate(row,1):
            k = kimlik+"@"+tarih[:4]
            kod = bas.split(".")[0]
            veri = ortak(k,ad+" · "+tarih,"hanedan",i,[PAFTA["hanedan"].format(n)],"P3",[kod])
            veri["portrait"] = {
                "ruler":kimlik, "reignPeriod":donem, "label":tarih, "context":kapsam,
                "fromMission":bas, "age":int(age) if age else None, "views":["front","profile"],
                "legacyReference":onceki if dosya(onceki) else None, "approval":False
            }
            esleme[bas] = k
            tumu.append(veri)
    aktif = None
    gorev = {}
    for b in BOLUMLER:
        aktif = None if b.donem=="F" else esleme.get(b.no,aktif)
        gorev[b.no]=aktif
    return tumu,gorev


def baglar():
    """Kaynakta 900 × 750 olan temsili harita ve bölge anahtarlarını koru."""
    kaynak = (ROOT/"Kaynak/oyun.html").read_text(encoding="utf8")
    satir = kaynak.split("const plots=",1)[1].split(";",1)[0]
    arsalar = json.loads(satir.split(",home=",1)[0])
    noktalar = dict((k,json.loads(v)) for k,v in re.findall(r"(\w+)=(\[\d+,\d+\])",satir))
    bolge = (ROOT/"Kaynak/oyun3d/orhan.js").read_text(encoding="utf8")
    durak = dict(re.findall(r"\['(2\.\d+)','[^']+','(\w+)',\d+\]",bolge))
    return {
        "strategyMap":{
            "source":"Kaynak/oyun.html","units":"px","size":[900,750],"plots":arsalar,
            "plotAssets":list(MEKAN)[:5],"nodes":noktalar,
            "nodeScenes":{"home":"sogut","muster":"sogut","pass":"dimbos",
                          "siege":"bursa-abluka","fort":"bursa-teslim"}
        },
        "orhan":{"source":"Kaynak/oyun3d/orhan.js","regions":durak}
    }


def plan(yerlesim):
    sahneler = yerlesim["scenes"]
    cizim,hukumdar = hanedan()
    tumu = list(varliklar(sahneler))+cizim
    gorevler = []
    for index,b in enumerate(BOLUMLER):
        sahne = sahneler[b.kod]
        noktalar = sahne["placements"]
        isler = []
        for i,(ad,k) in enumerate(b.gorevler,1):
            hedef = next(p for p in noktalar if p["asset"]==k)
            isler.append({"id":f"{b.no}.{i}", "name":ad, "asset":k, "placementId":hedef["id"]})
        gorevler.append({
            "id":b.no, "name":b.ad, "period":b.donem, "scene":b.kod,
            "area":b.yer, "theme":b.tip, "layout":b.duzen, "focusId":sahne["focusId"],
            "portrait":hukumdar[b.no], "tasks":isler,
            "landscape":{"sheet":f"Varliklar/Manzara/Referanslar/S{index//6+1:02d}.png","slot":index%6+1}
        })
    pafta = {p for v in tumu for p in v["references"]}
    ortak_gorseller = sorted("Varliklar/"+s for s in (
        "Mekan/Referans/Doku.png", "Esya/Referanslar/Doku.png", "Esya/Referanslar/Marmara.png",
        "Esya/Referanslar/Yaprak.png", "Arazi/Referans/A01.png",
        "Arazi/Referans/Su.png", "Arazi/Referans/Doku.png") if dosya("Varliklar/"+s))
    return {
        "version":1, "layoutFile":"Varliklar/Plan/yerlesim.json",
        "sources":["Kaynak/plan/"+s+".txt" for s in ("donemler","bolumler","yapilar","kadro")],
        "periods":[{"id":kod,"name":ad,"dates":tarih,"goal":amac,"characters":kadro,"feature":fikir,
                    "sources":kaynaklar} for kod,ad,tarih,amac,kadro,fikir,*kaynaklar in DONEM],
        "mapLinks":baglar(),
        "production":{
            "priorities":{"P0":"Altı ana durakta kullanılan mekân ve nesneler",
                          "P1":"Diğer mekânlar ve nesneler",
                          "P2":"Kadro ve birimler",
                          "P3":"Hanedan paftaları, 3B için kullanıcı onayı bekleniyor"},
            "sharedArt":ortak_gorseller,
            "referenceSize":{p:pafta_olc(p) for p in sorted(pafta.union(ortak_gorseller))},
            "terrainSource":"Varliklar/Arazi/arazi.mjs" if dosya("Varliklar/Arazi/arazi.mjs") else None,
            "states":dict(Counter(v["status"] for v in tumu)),
            "models":{
                "base":sum(bool(v["model"]) for v in tumu),
                "upgrades":sum(bool(x["model"]) for v in tumu for x in v.get("upgrades",[])),
                "alternatives":sum(bool(v.get("alternative",{}).get("model")) for v in tumu),
                "tripoSources":sum("tripoSource" in v for v in tumu)
            },
            "layers":dict(Counter(p["layer"] for s in sahneler.values() for p in s["placements"]))
        },
        "assets":tumu, "missions":gorevler
    }
