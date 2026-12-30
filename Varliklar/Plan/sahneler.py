"""Oyunun ilk altı dioraması. Koordinatlar tasarım ölçüleridir.

Listelerdeki son iki sayı, isteğe bağlı derece ve ölçektir.
Dışa aktarılan yaw, Three.js Y ekseninde radyan cinsindendir.
"""
from collections import Counter
from math import hypot, radians
from random import Random

from geometri import ayrik, su_kontrolu, taban, yol_acik
from olculer import BEDEN, BOYUT, CEVRE, MEKAN, TEKNE, KAPI, KOPRU

GECIS = KAPI | KOPRU | {"dock"}
YARICAP = {k: hypot(w,d)/2 for k,(w,d) in BOYUT.items()}


def sinir(p):
    return taban(p, BOYUT[p["asset"]])


def catismalar(sahne, p, diger, pay=0.0):
    key = p["asset"]
    rect = sinir(p)
    if any(abs(x) > 32.00001 or abs(z) > 26.00001 for x,z in rect):
        yield "sınır"
    if key not in KOPRU and key!="dock" and not su_kontrolu(rect, sahne["water"], key in TEKNE or key=="chain"):
        yield "kıyı"
    if (key in MEKAN or key in CEVRE) and key not in GECIS:
        for j, (road, w) in enumerate(zip(sahne["roads"], sahne["roadWidths"]), 1):
            if not yol_acik(rect, road, w):
                yield "yol " + str(j)
    r = YARICAP[key] * p["scale"] + pay
    for q, poly in diger:
        if hypot(q["x"] - p["x"], q["z"] - p["z"]) > r + q["scale"] * YARICAP[q["asset"]]:
            continue
        if p.get("support") == q["id"] or q.get("support") == p["id"]:
            continue
        if not ayrik(rect, poly, pay):
            yield q["id"]


def katman(k):
    if k in MEKAN:
        return "mekan"
    if k in BEDEN:
        return "kadro"
    return "cevre" if k in CEVRE else "esya"


class Alan:
    def __init__(self, kod, ad, bolumler, fikir, roads, water=None):
        self.kod = kod
        self.s = {
            "name": ad, "size": [64, 52], "missions": bolumler.split(), "description": fikir,
            "water": water or [], "roads": [r[1:] for r in roads], "roadWidths": [r[0] for r in roads],
            "placements": [], "lights": []
        }
        self.count = Counter()
        self.boxes = []
        self.rng = Random(18206 + sum((i+1)*ord(c) for i,c in enumerate(kod)))

    def ekip(self, rol, *liste):
        for args in liste:
            self.ekle(rol, *args)

    def ekle(self, rol, asset, x, z, aci=0, s=1, otomatik=False, pay=.21, destek=None):
        p = {
            "id": f"{self.kod}-{asset}-{self.count[asset]+1}", "asset": asset,
            "x": round(x, 3), "z": round(z, 3), "yaw": round(radians(aci), 8),
            "scale": round(s, 3), "layer": katman(asset), "group": rol
        }
        if asset in TEKNE or asset == "chain":
            p["y"] = -.05
        if destek:
            p["support"],p["y"] = destek
        if otomatik and any(catismalar(self.s, p, self.boxes, pay)):
            return False
        self.s["placements"].append(p)
        self.count[asset] += 1
        self.boxes.append((p, sinir(p)))
        if asset in ("lantern","fire"):
            ates = asset == "fire"
            self.s["lights"].append({
                "source":p["id"], "x":p["x"], "y":1.05 if ates else 1.65, "z":p["z"],
                "color":"#ff993e" if ates else "#ffcf8c", "intensity":9 if ates else 5,
                "range":6.0 if ates else 5.0
            })
        return True

    def koru(self, rol, turler, n, x1=-31.8, z1=-25.8, x2=31.8, z2=25.8, alt=.78, ust=1.13):
        # Yalnız doğal örtü saçılır. İskele, köprü, yol ve insan yerleri sabittir.
        turler = turler.split()
        for _ in range(n):
            key = self.rng.choice(turler)
            for _ in range(90):
                x = self.rng.uniform(x1,x2)
                z = self.rng.uniform(z1,z2)
                if self.ekle(rol,key,x,z,self.rng.uniform(-180,180),self.rng.uniform(alt,ust),True):
                    break


def sogut():
    a = Alan("sogut", "Söğüt", "1.01 1.04",
        "Otağın önündeki meydandan geç. Köprünün güneyinde tahıl sıraları, kuzeyde tezgâh ve talim alanı var.",
        [(3.6,(-1,-26),(0,-8),(0,0),(0,12),(0,19),(2,26)),
         (3.2,(-32,1),(-13,0),(0,0),(12,0),(32,2)),
         (2.4,(-32,17.8),(-16,17),(0,19),(16,17),(32,18))],
        [[(-32,11),(-24,10),(-14,10),(-6,9.5),(6,9.5),(16,11),(26,9),(32,10),
          (32,14),(26,13),(16,15), (6,14.5),(-6,14.5),(-14,13),(-24,14),(-32,15)]])
    a.ekip("Oba",("town",-8,-7),("tent",-24,-18,16),("house",-14,-19,-9),
           ("tent",-6,-20,7,.85),("stable",-23,-7,5),("flag",-13.7,-5,10),
           ("mihal",-5.5,-1.87,-44),("horse",-17,-5,-18),("hay",-20,-3.2),
           ("haystack",-28,-12),("fire",-15,-12),("rug",-8.4,-2.35),
           ("lantern",-4.6,-2.95))
    a.ekip("Emek ve talim",("market",8,-7),("barn",8,-18,4),("forge",22,-6,-5),
           ("drill",23,-17,-10),("ayse",9.5,-2.6,-73),("basket",8.4,-2.1),
           ("ali",20,-1.9,67),("anvil",21.4,-1.6,-6),("selma",8,-13.8,39),
           ("sacks",6,-14),("sacks",10,-13.8,12),("archer",22,-11.3,110),
           ("bow",23.6,-11.4),("shield",19,-11.1),("spear",20,-11.3))
    a.ekip("Kervan yolu",("inn",-16,5.75,180,.68),("sinan",-9.9,4.3,70),
           ("wagon",-6.8,4.6,90),("well",5.3,5.45),("amphora",7.6,5.2),
           ("bridge",0,12),("mill",20,6.8,180,.75),("lantern",2.9,7.1))
    a.ekip("Harman",("farmer",-5,20,-110),("cart",-7.7,19.5,85),
           ("haystack",27,22),("house",7,22.3,175,.9))
    for x in (-27,-23.8,-20.6,-17.4,-14.2,-11,13,16.2,19.4,22.6):
        for z in (20.7,23.9):
            a.ekle("Harman","wheat",x,z,0,.99)
    a.koru("Meşelik","oak oak pine",10,-31,-25,31,-10)
    a.koru("Dere boyu","rock bush bush",18)
    return a.s


def dimbos():
    a = Alan("dimbos", "Dimbos", "1.10",
        "Dar boğazda yol iki kayanın arasından geçer. Kamp yolun batısında, yedekler güneyde bekler.",
        [(3.3,(-5,-26),(0,-16),(0,-5),(2,5),(5,11),(12,26)),
         (2.2,(-32,-2),(-12,-1),(0,-1),(14,-3),(32,-1))])
    a.ekip("Geçit",("pass",0,-9),("wall",-9,-9),("wall",9,-9),("tower",-15,-9),
           ("tower",15,-9),("flag",-4,-5.5,20),("flag",4,-5.5,-20),
           ("watchtower",23,-14,-25),("guard",-2.5,-4.1,20),("guard",2.5,-4.1,-20))
    a.ekip("Uç beyleri",("camp",-12,8,10),("tent",-21.2,7,14,.92),("tent",-16,18,127,.8),
           ("akca",-6.6,3.5,48),("konur",-4,6,-119),("rug",-5.65,8.85,9),("bench",-6.1,11,30),
           ("fire",-7,14),("lantern",-16,3.4),("shield",-17.8,12),("spear",-18.6,12),
           ("horse",-22,13.7,32),("horse",-24,14,-8),("horse",-26,14,-8))
    a.ekip("Yedekler",("wagon",12,9,3),("sacks",14,9),("crate",14.1,10.5,-18),("barrel",16,10.5),
           ("porter",10,9,74),("guard",6,3,179),("archer",9,2,-154),("archer",11.4,2.2,-154),
           ("archer",13.8,2.4,-154),("flag",16,2,-32))
    for side in (-1,1):
        for i in range(5):
            a.ekle("Dik yamaç","rock",side*(18.7+2.84*i),-9+.35*i,i*11,1.08 if i%2 else .77)
    a.koru("Yamaç","rock pine pine",23,-31,-25,31,-10,.9,1.5)
    a.koru("Seyrek çamlık","pine rock",16,17,0,31.5,25.7)
    a.koru("Çalı", "bush rock",25)
    return a.s


def bursa():
    a = Alan("bursa", "Bursa", "1.12 2.01 2.02",
        "Hisardan inen ana yol çarşıda ikiye ayrılır. Fırın ve dokumacılar çeşmenin çevresinde buluşur.",
        [(3.8,(0,-26),(0,-5),(0,0)),(3.4,(-32,0),(0,0),(32,0)),
         (2.4,(0,0),(-4,5),(-4,9),(0,14),(0,26)),
         (2.4,(0,0),(4,5),(4,9),(0,14)),
         (2.8,(-32,14),(-15,13),(0,14),(22,14),(32,13))])
    a.ekip("Hisar",("gate",0,-23.5),("tower",-23,-23.5),("tower",23,-23.5),
           ("wall",-9,-23.5),("wall",-17,-23.5),("wall",9,-23.5),("wall",17,-23.5),
           ("guard",3.5,-20.25,-19),("flag",-4,-20.5,15),("flag",5.8,-21.5))
    a.ekip("İaşe",("imaret",-21.7,-7.3),("bakery",17,-7,-4),("bursa-citadel",-20.6,-16,0,.91),
           ("house-bursa",-7.6,-17,-3),("bath",21,-17,4,.91),("house-bursa",26.5,-7,-7,.94),
           ("nilufer",-22.4,-2.28,-37),("basket",-20.9,-2.7),("sacks",17,-3.5),
           ("mosque",9.8,-17,0,.91),("cypress",3.7,-15),("cypress",15.6,-12))
    a.ekip("Esnaf",("bazaar",-8.1,-7.7),("loom",8.3,-7.2),("loom-frame",8,-3),
           ("eleni",10.4,-2.9,-80),("cloth",5.8,-2.7,-9),("stall",-10,5.8,155),
           ("stall",-15,6,175),("stall",11,5.9,-155),("rug",-8,9,-23),
           ("porter",-8.2,-2,16),("barrel",-5,-2.3),("basket",-10,-2.1),
           ("crate",-11.7,-2.2,25),("cart",15,8,-20),("farmer",-16,3.5,20))
    a.ekip("Çeşme meydanı",("fountain",0,6.9,180),("bench",8,9,135),
           ("amphora",-1.4,4.6),("amphora",1.4,4.6),("lantern",0,4.9),
           ("lantern",-14,-2.8),("lantern",14,-2.9))
    a.ekip("Mahalle",("inn",-23,6.8,90,.80),("house-bursa",24,7,-66,.91),
           ("house",-26,20,166),("house-bursa",-15,20,181),("house",-6,20,176),
           ("house-bursa",10,20,-167),("house",19,20,176),("house-bursa",27,20,163,.85))
    a.koru("Avlular","cypress cypress bush",24)
    return a.s


def pelekanon():
    a = Alan("pelekanon", "Pelekanon", "2.03",
        "Kıyı yolunu tutan atlıları ve sırtlardaki okçuları ayrı hatlarda incele. Yükler iki hat arasında kalır.",
        [(3.6,(-32,5),(-18,4),(-4,6),(9,4),(22,6),(32,6)),
         (2.3,(-4,6),(-2,-3),(0,-12),(4,-26))],
        [[(-32,18),(-26,15.7),(-17,16.7),(-10,15.2),(2,17),(14,16),(24,16.6),(32,15),
          (32,26),(-32,26)]])
    a.ekip("Gözetleme",("watchtower",-25,-14,17),("tent",19,-12,-20),
           ("camp",-11,-15,8),("fire",-11,-9.3),("flag",-5.7,-11),("flag",15,-7.2),
           ("shield",-8,-10),("spear",-7,-10.1),("lantern",24,-10))
    a.ekip("İkmal",("wagon",11,.3,-74),("porter",7,0,83),("crate",14.3,0),
           ("sacks",15,1.4),("barrel",15.9,-.45),("rope",13.8,1.6))
    for i, x in enumerate((-22,-19,-16,-13,-10,-7,3,6,9,12)):
        a.ekle("Yamaç hattı","archer",x,-4.7-(i%2)*1.4,-12 if x>0 else 14)
    for i, x in enumerate((-22,-16,-10,4,10,16)):
        a.ekle("Kıyı hattı","horse",x,10.7,87)
        a.ekle("Kıyı hattı","guard",x+1.4,12.5,178)
    a.ekip("Kıyı",("boat",-14,21,83,.94),("boat",21,21.3,98),
           ("flag",-1,10,-10),("flag",20,10,-17))
    a.koru("Sırtlar","rock rock pine",31,-31.4,-25.7,31.4,-13,.82,1.45)
    a.koru("Kıyı bitkileri","rock bush",19,-31.2,-10,31,16)
    return a.s


def iznik():
    a = Alan("iznik", "İznik", "2.04 2.05",
        "Doğu kapısından göl kıyısına inen yol ders avlusunun önünden geçer. Serviler kıyı ve avlu arasındadır.",
        [(3.3,(-21,1),(-8,1),(3,1),(28,1),(32,1)),
         (2.8,(1,-26),(1,-9),(1,1),(3,10),(1,26)),
         (2.0,(-17,-26),(-17,1),(-18,16),(-16,26))],
        [[(-32,-26),(-22,-26),(-23,-16),(-21,-3),(-21,2),(-22,10),(-22,18),(-24,26),(-32,26)]])
    a.ekip("Doğu kapısı",("iznik-gate",27,1,-90),("wall",27,-8,-90),("wall",27,10,-90),
           ("wall",27,-16,-90),("wall",27,18,-90),("tower",27,-22),("tower",27,24),
           ("guard",23.4,-2.4,-105),("guard",23.4,4.3,-48),("flag",24,-5,-90))
    a.ekip("Ders avlusu",("school",-8.5,-11.3),("davud",-8,-4.65,18),
           ("student",-11.3,-2.3,123),("student",-9.3,-2,142),("student",-6.7,-2,-142),
           ("student",-4.5,-2.3,-117),("rug",-9.6,-4.1,0,.66),
           ("bench",-13.8,-4.6,89),("lantern",-3.1,-5),("cypress",-13.8,-19),("cypress",-3,-19))
    a.ekle("Ders avlusu","books",-13.8,-4.6,89,.85,destek=("iznik-bench-1",.49))
    a.ekip("Mahalle",("mosque",9.4,-13.8,-6),("house-iznik",19.5,-13.1,8),
           ("house-iznik",19,-20,4),("house-iznik",-8.3,-21,-6),
           ("house-iznik",18,17,176),("house-iznik",11,18.6,179),("imaret",-9,17,-175),
           ("fountain",9.3,7.3,-81),("amphora",7.2,7.6),("lantern",7,5.8),
           ("stall",18,6.4,179),("crate",19.8,4.2),("barrel",21,4.3),("porter",17,4.2,65))
    a.ekip("Göl kıyısı",("boat",-26.7,7.4,-20),("boat",-27,-6,5),("rope",-19.6,2),
           ("farmer",-19.6,4,-52),("sacks",-19.8,5.7),("cart",-12,6,52),("well",-5,6.5))
    for z in (-21,-15,-8,10,15,20):
        a.ekle("Göl kıyısı","cypress",-19.95,z,0,.82)
    a.koru("Bahçeler","oak bush cypress",18,-15,-25,23,25)
    return a.s


def izmit():
    a = Alan("izmit", "İzmit", "2.06",
        "Kara yolunun güney ucunda iskele, iki yanında yük depoları var. Tekne pruvaları rıhtıma dönük.",
        [(3.7,(0,-26),(0,-9),(0,0),(0,11)),
         (2.9,(-32,-1),(-12,-1),(0,0),(10,-1),(32,-1)),
         (2.1,(-32,8),(-16,8.5),(-3,8.5),(0,11),(4,8.2),(21,8),(32,7))],
        [[(-32,12),(-24,11.6),(-12,10.5),(-7,11),(7,11),(18,11.6),
          (24,10.5),(32,11.7),(32,26),(-32,26)]])
    a.ekip("Hisar",("gate",0,-23),("wall",-9,-23),("wall",9,-23),("wall",17,-23),
           ("tower",23,-23),("tower",-15,-23),("watchtower",26,-12,-21),
           ("flag",-4,-19.5,0),("guard",3.3,-18.6,-17),("suleyman-pasa",-3.1,-16,60),
           ("horse",-5.8,-16,18),("flag",23,-7,-16))
    a.ekip("Çarşı yolu",("house-izmit",-23,-18,11),("house-izmit",-12,-15,-12),
           ("izmit-castle",12,-15,0,.99),
           ("inn",-23,-7,0,.86),("market",-9,-6,0,.91),("house-izmit",17,-6,-6),
           ("well",7,-6),("lantern",9,-4),("basket",-11,-2.8))
    a.ekip("Depolar",("warehouse",-14,3.7),("warehouse",15,3.5),
           ("stall",24,3.5,172),("cart",-24.5,3.2,95),("porter",-21.5,3.7,-84),
           ("sacks",-9,4.2),("barrel",-9,2.6),("barrel",-8,2.5),
           ("crate",9.7,3),("crate",9.6,4.2),("cloth",8,3.7),("amphora",9.6,5.2),
           ("lantern",-9.6,6.5),("lantern",10.6,6.5))
    a.ekip("Liman",("dock",0,15.8),("boat",-6,16.5,178),("boat",6.5,16.6,-176),
           ("boat",-23,18,157),("boat",22,20.3,-122),("anchor",6,9.7,-14),
           ("rope",-4,9.6,66),("yusuf",-3.8,6.6,33),("sailor",4.4,6.1,-75),
           ("porter",-5.7,4.6,84),("wagon",4.2,3.25,-3,.92))
    a.koru("Yamaç evleri","oak pine cypress",15,-31,-25,31,-5,.73,1)
    a.koru("Kıyı","rock bush",15)
    return a.s


def yerlesimler():
    return {
        "version": 1,
        "units":"m",
        "axes":{"x":"doğu", "y":"yukarı", "z":"güney", "origin":"taban merkezi", "yaw":"rad", "front":"+z"},
        "scenes":{fn.__name__:fn() for fn in [sogut, dimbos, bursa, pelekanon, iznik, izmit]}
    }
