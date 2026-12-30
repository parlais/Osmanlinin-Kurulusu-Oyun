"""Kale dışındaki sokaklar ve arka mahalleler.

Dört ana hedefin, görevlilerin ve taşıtların yeri korunduktan sonra uygun
parsellere komşu yapı eklenir. Bölüm ve dönem başına arka sıra farklıdır.
"""
from math import cos, sin
from olculer import BOYUT


def sokaklar(a):
    c=a.b.kod
    d=a.b.duzen

    def parsel(rol,*liste):
        a.grup(rol,*liste,bosluk=1.85)

    def sira(rol,k,yerler,s=.90):
        for i,(x,z,aci) in enumerate(yerler):
            a.koy(rol,k,x,z,aci,s+(i%3-1)*.05,bosluk=1.35)

    if c=="karacahisar":
        sira("Üst mahalle","house",[(-24,-18,12),(-16,-19,5),(-8,-18,-9),(10,-24,1)])
        parsel("İç avlu",("well",-11,-14,3),("barn",-22,19,175),("cart",16,6,119))
    if c=="bilecik":
        parsel("Hisar nöbeti",("watchtower",-19,-19),("house",-10,-19),("tent",24,16,-175),
               ("tent",10,21,-165),("tent",-12,14,159),("fire",-17,11),("lantern",9,10))
    if c=="bursa-teslim":
        parsel("Hisar mahallesi",("house-bursa",6,-18),("house",25,-5,11),("well",8,-4),
               ("inn",-19,14,158,.88),("barn",-8,18,179),("stall",-22,6),
               ("stall",-17,6),("stall",-11,5),("porter",-18,3,-31))
        sira("Aşağı mahalle","house-bursa",[(22,9,-73),(22,18,-115),(12,19,169)])
    if c=="iznik-teslim":
        sira("Kapı içi","house-iznik",[(-24,-19,14),(-16,-23,5),(-8,-23,3),
             (9,-22,-10),(17,-22,-4),(25,-20,-12),(-22,-10,10),(-15,-10,4)])
        parsel("Göl pazarı",("market",-21,-8),("stall",-19,1),("stall",-13,1),
               ("cart",17,-4,98),("barrel",11,3),("basket",-12,3),("crate",-17,3))
    if c=="karesi":
        parsel("Körfez",("house",-23,-20,8),("house",-10,-20,14),("watchtower",25,-11,-11),
               ("warehouse",10,-19),("house",19,-20,-9),("fountain",-7,0,73),
               ("stall",-16,1,165),("stall",-10,1,-164),("wagon",7,-3,60))
    if c=="gelibolu":
        parsel("Eski mahalle",("house-izmit",-26,-20,10),("house-izmit",-17,-21,7),
               ("house-izmit",-9,-21),("warehouse",11,-20),("watchtower",26,-12,-20),
               ("house",23,-21),("well",15,0),("barrel",18,0))
    if c=="cimpe":
        parsel("Kale içi",("house",-21,-18),("house",-13,-17,9),("house",10,-17,-9),
               ("well",-7,-16),("barn",14,-18),("watchtower",23,-19))
        for i in range(4):a.koy("İkmal tarlası","wheat",12+i*3.3,19,0,.98)
    if c=="edirne":
        parsel("Meriç dükkânları",("forge",7,-18),("bakery",24,-10,1,.84),
               ("warehouse",-22,19,180,.8),("house",25,20,171,.88),
               ("stall",12,-7,175),("stall",18,-7,180),
               ("horse",6,15,77),("trough",10,16,-10),("cart",18,12,49))
    if c=="bogaz-kontrol":
        parsel("Gözcü evleri",("house-izmit",-22,-10,5),("house-izmit",9,-10,-8),
               ("house-izmit",23,-19,-9),("tent",-23,-20,7,.86),("boat",16,15,-147))
    if c=="bogaz-trafigi":
        parsel("Kıyı görevlileri",("warehouse",-9,-12,4),("house-izmit",-22,-18),
               ("house-izmit",21,-16,-18),("house-izmit",10,-21,-7),("stall",-13,0),
               ("horse",-16,-3,91),("cart",-18,1,-70),("cart",17,0,115))
    if c=="selanik":
        parsel("Liman mahallesi",("house-izmit",-24,-20,13),("house-izmit",25,-19,-5),
               ("house-izmit",10,-10,-3),("house-izmit",25,-10,-7),("well",20,0),
               ("stall",10,1,-169),("barrel",13,2),("cart",-5,-7,176))
    if c=="mora":
        parsel("Son geçit",("house-izmit",25,-20),("warehouse",24,-9,-6,.82),
               ("house",-11,-18),("house",-8,-9,13),("camp",-20,-10),
               ("well",9,1),("stall",17,0),("cart",11,3,91),("wagon",3,-11))
    if c=="trabzon":
        sira("Yamaç evleri","house-izmit",[(-25,-16,14),(-9,-10,8),(25,-10,-11),
             (-17,-21,4),(15,-22,-2),(25,-19,-12)],.86)
        parsel("Liman işleri",("stall",11,0,175),("stall",17,1,181),("trough",23,0),
               ("horse",23,-3,-67),("wagon",-25,-4,-83))
    if c in {"ege-ticaret","kefe","istanbul-iase"}:
        sira("Tüccar haneleri","house-izmit",[(-26,-9,19),(-26,-20,8),(-18,-21,11),
             (-10,-20,-1),(8,-19,4),(25,-21,-4)],.85)
        if c=="istanbul-iase":
            parsel("Fırın sırası",("bakery",15,-20),("stall",-23,1,176),("stall",-18,1,-179))
        if c=="kefe":
            parsel("Gümrük avlusu",("tower",23,-21),("tower",-25,-21),
                   ("tent",6,-20,6,.87),("watchtower",26,-9,-18))
    if c=="halic":
        # Cenova kulesinin bitişiğindeki kısa savunma hattı, kızak yolunu açık bırakır.
        a.koy("Galata suru","wall",18.5,-13,0,1,bosluk=0,pay=0)
        a.koy("Galata suru","tower",24.5,-13,0,1,bosluk=0,pay=0)
        parsel("Gemi mahallesi",("warehouse",-14,-13),("warehouse",-24,-13),
               ("camp",-10,-21),("tent",-20,-22,3,.81),("house-izmit",8,-21),
               ("house-izmit",16,-21,7),("house-izmit",24,-21,1),
               ("house-izmit",18,-7,3,.79),("house-izmit",10,-7,5,.78),
               ("ox",-17,-7),("ox",-14,-7),("cart",-22,-7,83),("fire",10,2))
    if c=="rumeli-hisari":
        parsel("Taş ocağı",("house",-10,-20),("tent",23,-20,-7),("camp",-27,-20,1,.75),
               ("well",18,0),("horse",-10,-3,51),("timber",12,1,90),("timber",12,3,90),
               ("ox",6,-2,17),("ox",8,-2,6),("boat",13,17,-22))
    if d=="tersane":
        sira("Gemi ustalarının evleri","house-izmit",[(-25,-21,12),(-25,-12,8),(-12,-22,2),
             (10,-21,3),(18,-21,-2),(26,-20,-6)],.86)
        parsel("Tersane malları",("barn",23,-13,-8),("cart",-24,-4,106),
               ("cart",16,-2,-121),("stall",23,-5,0),("barrel",20,-2),("barrel",21,-2))
    if d=="nehir-kale":
        parsel("Nehir garnizonu",("house",-24,-21,5),("house",-15,-21),("house",-7,-21,8),
               ("house",8,-21,-4),("house",17,-22),("house",25,-21,-5))
        if c in {"budin","estergon","kili-akkirman"}:
            parsel("Aşağı hisar",("bakery",23,-9,-14),("warehouse",-20,-8),("cart",-24,1,83),
                   ("stall",22,2,175),("barrel",24,4))
    if c in {"bursa-onarim","bursa-imar","ortak-defter","bursa-culus"}:
        sira("Bursa konutları","house-bursa",[(-26,-21,12),(-16,-22,5),(-7,-21,-2),
             (8,-21,6),(17,-21,-5),(26,-21,-6),(-25,17,165),(-16,17,175),(-8,18,189),(26,17,-177)])
        if c=="bursa-onarim":
            parsel("Mahalle işleri",("well",25,7),("forge",24,18,-178),("anvil",22,14),
                   ("cart",7,-4,110),("porter",13,10,142))
        if c=="bursa-imar":
            parsel("Vakıf dükkânları",("stall",-24,5,164),("stall",-19,5,175),("loom",8,-13,8),
                   ("well",24,6),("horse",18,3,128),("cloth",-18,6))
    if c in {"edirne-ulak","edirne-1451","edirne-ulufe","edirne-devir","selim-devir","selim-culus"}:
        sira("Kapı mahallesi","house-bursa",[(-25,-20,7),(24,-20,-8),(-24,15,174),
             (-18,17,170),(24,17,-172),(-10,-11,4),(12,-11,-4)],.88)
        if c in {"edirne-devir","selim-devir","edirne-1451"}:
            parsel("Divan hizmetleri",("school",14,17,173,.91),("stable",-23,15,167,.90),
                   ("stall",18,1,183),("stall",23,0,167),("basket",17,2),("cloth",22,2))
        if c in {"edirne-ulufe","selim-culus"}:
            parsel("Nizamiye",("well",17,4),("trough",-22,5),("horse",-19,3,-6),("horse",-23,2,-10))
    if c in {"kutahya","kanuni-divan","bursa-culus"}:
        for j in (-1,1):
            a.koy("Saray kanadı","wall",13.3*j,-21,0,1,bosluk=0,pay=0)
            a.koy("Saray kanadı","tower",19.3*j,-21,0,1,bosluk=0,pay=0)
        parsel("Kapı haneleri",("house-bursa",26,-21),("house-bursa",-26,-21),
               ("house-bursa",25,13,176),("house-bursa",-25,13,183),("well",-22,1))
        if c=="kutahya":parsel("Konaklar",("house-bursa",10,-13),("house-bursa",18,-13))
    if c in {"venedik-barisi","kanuni-mirasi","bati-elcileri","amasya","rodos-elciler"}:
        sira("Elçilik konakları","house-bursa",[(-25,-20,10),(-18,-22,6),(-9,-22,1),
             (9,-22,8),(16,-22,0),(24,-19,-11),(26,15,173),(-25,17,-178)],.85)
        parsel("Ulaklar",("stall",22,1,1),("horse",24,-4,27),("horse",20,-4,-21),
               ("cart",-22,4,93),("barrel",-25,3))
    if c in {"suleymaniye","suleymaniye-temel","istanbul-deprem"}:
        sira("İstanbul evleri","house-izmit",[(-26,-22,15),(-16,-23,3),(-8,-22,4),
             (8,-22,3),(14,-22,-4),(25,-21,-8),(-25,-9,23),(26,18,179)],.82)
        parsel("Esnaf köşesi",("stall",19,7,181),("stall",24,7,180),
               ("cart",24,2,98),("porter",24,4,3),("basket",22,8),("sacks",17,8))
    if c in {"iznik-teslim","edirne","karesi","selanik","mora","trabzon","kefe",
             "bursa-onarim","bursa-imar","kanuni-mirasi","suleymaniye","bursa-teslim"}:
        # Sadece sokağa bakan ve önü açık dükkânlara tezgâh malzemesi ekle.
        for p in list(a.s["placements"]):
            if p["asset"] not in {"stall","market","bakery","warehouse","inn"}:
                continue
            boy=BOYUT[p["asset"]][1]*p["scale"]/2+.72
            x=p["x"]+boy*sin(p["yaw"])
            z=p["z"]+boy*cos(p["yaw"])
            k={"stall":"basket","bakery":"sacks","warehouse":"barrel","market":"cloth","inn":"amphora"}[p["asset"]]
            a.koy("Dükkân önü",k,x,z,a.rng.uniform(-25,25),.9,bosluk=.9)
