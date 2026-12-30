"""Kara yolları, kışlak, ova ve kuşatma yerleşimleri."""
from alan import Bolge
from math import sin


def yol(b):
    d=b.duzen
    f=1 if int(b.no[-1])%2 else -1
    x=-3*f
    yollar=[(3.6,(x,-26),(x,-10),(-2*f,-4),(2*f,5),(3*f,13),(10*f,26)),
            (2.4,(-32,5),(-16,8),(0,4),(13,5),(32,2))]
    if b.kod=="turnadag":
        yollar.append((2.6,(-32,-14),(-15,-5),(0,4)))
    a=Bolge(b,yollar)
    g=a.grup
    dag=d in ("gecit","kar","suru","izci","menzil")
    if dag:
        if "pass" in a.istek:
            g("Geçit nöbeti",("pass",x,-17),("guard",x+3,-13,-35),("flag",x-4,-13,18))
        if "gate" in a.istek:
            g("Şehir eşiği",("gate",x,-4),("tower",x-7,-4),("tower",x+7,-4))
        if "watchtower" in a.istek:
            g("İleri gözetleme",("watchtower",20*f,-13,-12*f))
        for j in (-1,1):
            for i in range(5):
                a.koy("Kayalık sırt","boulder",x+j*(7.6+i*4.4),-18.1+sin(i)*1.8,23*i,.82+.23*(i%2))
    if b.kod=="hamid":
        g("Geçitte bekleyenler",("cart",x,-11,-5),("cart",x,-7,-8),("guard",x-3,-11,39),
          ("chest",x+2,-9,11),("oak",16,-5,14))
    if b.kod=="karaman-sinir":
        g("Hana dönüş",("cart",-12,1,-63),("cart",-7,3,-62),("cart",-1,6,-57))
    if b.kod=="cukurova":
        g("Ayrılan katarlar",("wagon",x,-8,172),("wagon",x+5,-9,16),("ox",x,-12,154),
          ("ox",x+6,-5,13),("horse",x+8,-7,159))
    if b.kod=="turnadag":
        g("İkinci geçit",("pass",-15,-5,61),("tent",9,-7,16),("tent",18,-7,-26),
          ("idris",10,-2,64),("horse",14,-1,-48),("guard",8,-4,27))
    if b.kod=="irakeyn":
        g("Mola yeri",("well",-16,-4),("waterskin",-14,-3),("trough",-17,-2),("sacks",-13,-6))
        for i in range(5):a.koy("Geçit kervanı","camel",12+3*i,-6+i*3,-152)
    if b.kod=="sivas-amasya":
        g("Menzil kolları",("cart",-9,2,85),("cart",-16,2,88),("wagon",8,-2,165),
          ("wagon",9,-8,-178),("lantern",-10,-3),("lantern",-15,2))
    if b.kod=="yenisehir-haber":
        g("Menzil pazarı",("market",-18,-3),("house-bursa",-23,-12,25),("stall",-24,2),
          ("cart",-9,0,76),("horse",4,-9,153),("horse",-3,8,-31),("guard",-11,-2,8))
    if d=="suru":
        g("Kışlak",("tent",-15,-4,11),("tent",-24,-8,24,.83),("trough",-11,3),
          ("haystack",-19,3),("hay",-15,1),("farmer",10,7,-112),("fire",-18,-.2))
        for i in range(12):
            a.koy("Sürü","sheep",6+2.2*(i%4),-8+3.5*(i//4)+a.rng.uniform(-.7,.7),a.rng.randint(145,205))
        for i in range(9):
            a.koy("Sürü","sheep",-23+2.5*(i%3),14+3*(i//3),130+a.rng.randint(0,35))
    if d=="kar":
        g("Kışlak",("tent",-9,15,112),("tent",-19,16,147),("fire",-12,9.5),
          ("cart",-6,9,54),("hay",-8,9),("haystack",-18,10),("horse",11,13.1,55),
          ("horse",13,11,55),("sacks",15,15),("flag",-5,13))
        a.koru("Orman şeridi","snow-pine",9,-30,-23,30,-14)
        if b.kod=="dogu-kisi":
            g("Kar konvoyu",("barn",15,-8),("wagon",11,-3,93),("wagon",17,-3,89),
              ("wagon",23,-3,88),("sacks",13,-5),("sacks",16,-5),("sacks",19,-5))
        elif b.kod=="balkan-kisi":
            g("Dönüş işaretleri",("turahan",-4,6,38),("lantern",-1,-10),("lantern",1,-6),
              ("lantern",2,-2),("lantern",5,1),("lantern",7,4))
    if d in ("gecit","izci","menzil"):
        if "inn" in a.istek:g("Han",("inn",-17,-4,11))
        g("İleri karakol",("horse",-2,2,-23),("horse",-3.8,3,-24),("guard",4,3,-70),
          ("camp",16,15,-147),("fire",14,10),("sacks",18,10),("tent",26,12,-132),
          ("spear",10.4,11),("shield",11,15),("wagon",4,9,23),("saddle",19,20))
        if d=="izci":
            a.yolcular([(-13,-4,90),(-15,-3,108),(-17,-2,99)],"archer","Keşif kolu")
    if d in ("yerlesim","sigina","multeci"):
        g("Yol kenarı",("barn",-20,-10,-6),("house",-10,-8,3),("tent",11,-7,-29),
          ("wagon",3,6,31),("sacks",-18,-4),("basket",-13,-4),
          ("trough",13,-1),("well",-12,14),("farmer",-9,14,-60))
        if d=="yerlesim":
            g("Yeni mahalle",("inn",20,15,167),("house",22,-10,-8),("house",-22,16,159),
              ("cart",17,6,74),("timber",-28,12,85),("ox",13,11))
        else:
            for i in range(3):
                g("Geçici barınak",("tent",-23+i*11,20,153+i*11,.84),("amphora",-23+i*11,16))
            g("İaşe alanı",("fire",16,12),("sacks",13,10),("porter",19,10,-90),("guard",9,2,-90))
        if b.kod=="amasya-yolu":
            g("Beylik katarı",("bayezid-pasa",-7,-2,51),("cart",-16,3,110),("horse",-11,1,91),
              ("flag",-8,0),("cart",-22,1,103),("horse",-19,0,85))
        elif b.kod=="sahkulu":
            a.yolcular([(19,-5,138),(21,-3,147),(23,-1,146),(25,1,116)],"horse","Devriye")
            g("Tahıl payı",("sacks",-15,11),("sacks",-18,12),("sacks",-21,12),("farmer",-19,10,16))
    if d in ("kervan","vaha"):
        g("Kuyubaşı",("well",-10,-4),("trough",-11,-1),("tent",-19,-6,19),("fire",-15,-1),
          ("waterskin",-8,-2),("barrel",-7,-4),("amphora",-8.7,-6),("sacks",-6,-3))
        for i in range(5):
            a.koy("Yük kervanı","camel",2+i*3,5+i*3.7,-145)
        if d=="vaha":
            a.koru("Hurma kümesi","palm",6,-26,-19,-12,-8)
            a.koru("Kum sırtı","dune",6,5,-24,29,-7)
        else:
            g("Menzil",("camp",17,-10,-21),("ox",10,-7),("ox",12,-7),("haystack",17,-5))
    a.yapilar([(-14,-7,0),(14,-7,-18),(-20,15,164),(17,16,-165),(-25,-8,25)])
    a.insanlar([(-6,1,75),(6,0,-57),(15,7,-170),(-10,8,99)])
    a.esya((-6,4,6),(-9,5,-8))
    a.arka((-6,-1,7),(6,3,-9),(9,11,30),(-13,10,0),(20,5,6),(-19,4,0))
    return a.tamamla()


def hisar(b):
    d=b.duzen
    kanal=b.kod=="zigetvar"
    su=[[(-32,-8),(-14,-8),(0,-8),(11,-7.6),(32,-8),
         (32,-3.4),(12,-4),(0,-3.6),(-14,-4.2),(-32,-3.2)]] if kanal else []
    a=Bolge(b,[(3.5,(0,-26),(0,-10),(0,1),(3,12),(1,26)),
            (2.6,(-32,0),(-11,1),(0,1),(15,1),(32,3))],su)
    g=a.grup
    z={"viyana":-10.5,"istanbul-1422":-14.5,"bursa-abluka":-11.5}.get(
        b.kod,-13 if kanal or d in ("abluka","top-hatti","cekilme") else -9.5)
    if kanal:a.ekle("Kanal","bridge",0,-5.8)
    # Simetrik duvar modülleri birbirine bitişir. Yola hizalanmış kapı açıktır.
    gecit="theodosian-gate" if b.kod in ("istanbul-1422","istanbul-1453") else "gate"
    a.ekle("Kale önü",gecit,0,z)
    for j in (-1,1):
        for dx in (9,17):a.ekle("Kale önü","wall",j*dx,z)
        a.ekle("Kale önü","tower",23*j,z)
        a.ekle("Kale önü","flag",4*j,z+2.8)
        g("Burç muhafızları",("archer",20*j if j>0 and gecit=="theodosian-gate" else 13*j,z-2.5,5*j),("guard",5*j,z+3.3,-18*j))
    if b.kod in ("bursa-abluka","bursa-teslim"):
        g("İç hisar",("bursa-citadel",-12,-19),("house-bursa",-24,-19,6),("house-bursa",22,-18,5))
    if gecit=="theodosian-gate":
        g("Kentin içi",("hagia-sophia",12,-20.5,0,.94),("house-iznik",-23,-21),
          ("house-iznik",24,-21,1),("cypress",4.4,-19))
    if "fort" in a.istek:
        g("İç kale",("fort",-10,-19,0,.92))
    if "watchtower" in a.istek:g("Kule",("watchtower",23,-19,4))
    if d in ("abluka","top-hatti","cekilme"):
        g("Karargâh",("camp",-19,17,105),("tent",-21,7,88),("fire",-14,11),
          ("sacks",-15,5),("wagon",-10,16,178),("horse",-8,20,135),("lantern",-18,11))
        if b.kod=="viyana":
            for x in (-26,-18,-10,9,17,25):
                g("Viyana evleri",("vienna-house",x,-19,-4 if x<0 else 6,.93))
        else:
            g("Şehir içi",("house-iznik",-8,-20,9),("house",-16,-21),("house-bursa",9,-20))
        if d=="abluka":
            g("Gece gözetimi",("watchtower",23,10,-135),("tent",15,15,180),("cart",17,8,22),
              ("flag",10,13),("horse",7,13,169))
            if b.kod=="bursa-abluka":
                a.yolcular([(8+i*3,5,178) for i in range(5)],"archer","Gözcüler")
                g("Tahıl katarı",("wagon",-5,1,180),("wagon",-5,7,181),
                  ("sacks",-9,2),("sacks",-9,4),("sacks",-9,6),("porter",-9,8,-7))
            else:
                for i in range(4):
                    g("Merdiven kolu",("ladder",6+3*i,-4,31),("guard",6+3*i,-1,28),
                      ("shield",6+3*i,1,28),("archer",9+3*i,3,21))
        if d=="top-hatti":
            if b.kod=="istanbul-1453":
                g("Hücum hattı",("siege-tower",-12,-5,5),("ladder",7,-9,178),
                  ("bombard",11,10,163),("cannonballs",13,9),("cannonballs",9,11),
                  ("cannon",19,10,189),("cannon",23,10,188))
            else:
                g("Hücum hattı",("cannon",10,9,158),("cannon",16,10,176),
                  ("cannon",21,10,187),("cannonballs",13,9),("timber",18,16,85))
            for i in range(5):
                g("Topçu kalkanları",("mantlet",8+3.3*i,5.4+.28*i,174),("guard",10+3*i,14.5,176))
        if d=="cekilme":
            g("Topların çekilmesi",("cannon",14,10,21),("horse",11,11,13),("wagon",11,17,28),
              ("mantlet",15,4,178),("mantlet",19,5,178),("guard",18,10,84))
            if b.kod=="viyana":
                a.yolcular([(7,8+i*4,9) for i in range(4)],"horse","Yedek atlar")
                g("Boşaltılan siperler",("wagon",17,17,-41),("wagon",22,14,-44),
                  ("tent",24,6,-146),("fire",18,3),("cart",6,1,14))
            else:
                a.yolcular([(-8-i*4,-1,-53) for i in range(4)],"horse","Yedek atlar")
                g("Tuna kalkanları",("shield",-9,2),("shield",-12,2),("cannon",19,8,29),
                  ("mantlet",10,-6,14),("mantlet",17,-6,14))
    else:
        if d=="teslim":
            g("İaşe hattı",("bakery",-9,-4.2,0,.93),("imaret",13,9,-159),("house-bursa",15,-18),
              ("basket",-6,0),("cart",-4,1,0),("wagon",-6,8,166),("sacks",8,3),
              ("sacks",9.9,3),("sacks",11.8,3),("porter",13.3,3,43),("farmer",-9,1,128))
        if d=="uc-kale":
            g("Yardım kampı",("camp",-13,11,27),("tent",-22,13,52),("flag",-7,10),
              ("cart",8,6,-12),("sacks",11,5),("horse",13,10,142),("horse",11,11,148))
        if d in ("sur","burc"):
            g("Köy evleri",("house",10,-18),("house",17,-19),("house",-21,12,154),
              ("town",15,13,185),("stall",-10,6,167),("basket",-8,5),("lantern",-12,5))
        g("Batı yolu",("guard",-10,0,71),("wagon",-15,0,90),("horse",5,2,127))
    a.yapilar([(-14,11,146),(16,15,177),(-14,-18,12),(26,17,-149)])
    a.insanlar([(-6,5,32),(11,6,-12),(0,0,11),(-18,3,-9)])
    a.esya((-5,5,14),(9,4,-19))
    a.arka((-7,3,-12),(7,-1,-8),(12,12,7),(-12,9,65),(23,6,20),(-19,-2,-50))
    return a.tamamla()


def ova(b):
    d=b.duzen
    r=(int(b.no[-2:])%5)-2
    yollar=[(3.4,(-32,9),(-12,9+r),(0,7),(17,10-r),(32,9)),
            (2.2,(0,-26),(1,-7),(0,7),(3,16),(1,26))]
    if b.kod=="ridaniye":
        yollar.append((2.4,(32,-10),(24,-10),(16,-10),(11,-5),(0,7)))
    a=Bolge(b,yollar)
    g=a.grup
    if "watchtower" in a.istek:g("Gözetleme",("watchtower",21,-18,-20))
    if "pass" in a.istek:g("Boğaz",("pass",0,-20),("rock",6,-20),("rock",-6,-20))
    if d=="hasat":
        g("Harman",("barn",16,-14),("camp",-17,-17,27),("cart",-9,7,71),
          ("farmer",9,6,-72),("haystack",11,2),("hay",11,4),("wagon",14,5,-55),
          ("ox",16,1,-30),("sacks",15,-3.5),("sacks",17,-3),("mill",24,17,185))
        for i in range(8):
            for j in range(4):a.koy("Arpa ve buğday","wheat",-28+3.24*i,-7+3.24*j,0,.98,bosluk=0)
        for i in range(5):
            for j in range(3):a.koy("Yeni hasat","wheat",-26+3.4*i,14+3.3*j,0,.95,bosluk=0)
    elif d=="susuzluk":
        g("Kuyu nöbeti",("well",-7,1),("trough",-10,2),("tent",-18,-4,36),
          ("camp",-12,-16,7),("waterskin",-5,-1),("amphora",-5,1),
          ("horse",-11,5,175),("guard",-3,1,-45),("flag",-3,5,27))
        for i in range(6):g("Su kuyruğu",("horse",6+2.7*i,2,15),("saddle",6+2.7*i,4.1))
        a.koru("Kurak düzlük","boulder rock",12,-29,12,26,23)
    elif d=="dagilma":
        g("Kurtarılan evrak",("tent",-16,16,125),("zehra",-10,10,83),
          ("chest",-9,11),("cart",-6,13,37),("fire",-17,10))
        a.esya((-10,8,14))
        for i in range(8):
            g("Dağılan hat",("guard",a.rng.uniform(-24,24),a.rng.uniform(-15,3),a.rng.uniform(0,125)),
              ("shield",a.rng.uniform(-20,20),a.rng.uniform(-2,5),a.rng.uniform(-80,80)),
              ("horse",a.rng.uniform(4,25),a.rng.uniform(-8,21),a.rng.uniform(0,132)))
    else:
        g("Ordugâh",("camp",-16,17,163),("tent",17,18,-156),("fire",-10,12),
          ("flag",-.8,3),("wagon",21,11,-57),("sacks",16,12))
        if d=="topcu":
            if b.kod=="mercidabik":
                mevzi=[(-8,-7,169),(8,-7,192)]
                g("Erzak hattı",("cart",-14,3,100),("wagon",-20,2,94),("wagon",12,5,-111),
                  ("sacks",18,1),("sacks",20,1),("hadim-sinan",-5,3,54))
                for f in (-1,1):a.yolcular([(f*(12+i*4),-3,169+11*f) for i in range(4)],"horse","Kanat koruması")
            elif b.kod=="ridaniye":
                mevzi=[(-16,-4,142),(-9,-7,155),(-2,-9,173),(6,-9,184)]
                a.koru("Kum sırtı","dune",8,-27,-25,25,-17)
                g("Doğu kolu",("gate",24,-10,88),("hadim-sinan",9,3,113),
                  ("horse",16,-2,137),("horse",19,-4,136),("horse",22,-6,135))
                a.koru("Palmiye kümesi","palm",5,11,-24,26,-15)
            else:
                mevzi=[(-16+8*i,-5,165+7*i) for i in range(5)]
                for x in (-23,23):a.yolcular([(x,0,152),(x+2,0,159)],"horse","Kanat birliği")
            for x,z,aci in mevzi:
                g("Topçu mevzisi",("cannon",x,z,aci),("mantlet",x,z-4,aci),
                  ("cannonballs",x+2.5,z+1),("guard",x,z+5,aci))
        elif b.kod=="konya":
            for i in range(6):
                g("Yem sırası",("horse",6+i*3,-7,16),("hay",6+i*3,-4),
                  ("trough",6+i*3,-3),("wheat",-7-i*3.7,-5,6))
            g("İdare çadırı",("guard",-16,10,27),("stable",17,-16),("chest",-11,8))
            a.esya((-14,9,4))
        else:
            # Her muharebede birlikler gözcünün baktığı yönde ayrı bir formasyon alır.
            for f in (-1,1):
                for i in range(5):
                    x=f*(5+3.8*i)
                    if b.kod=="otlukbeli":
                        g("Dar merkez",("guard",f*(3+2.6*i),-12+2.7*i,160+f*16),
                          ("horse",f*(6+2.8*i),-5+2.2*i,164+f*12))
                    elif b.kod=="bafeus":
                        g("Kıyı kolu",("horse",x,-8+1.4*i,184+f*24),
                          ("archer",x,1+.52*i,181+f*9))
                    elif d=="birlesme":
                        g("Birleşen kollar",("horse",x,-1-1.5*i,-56*f),
                          ("guard",x,4+1.2*i,-104*f))
                    else:
                        z = i*1.05 if d=="kanat" else sin(i)*1.5
                        k="horse" if d=="suv" else "archer"
                        g("Kanat birliği",(k,x,-6+z,179+f*17),("guard",x,1+z,172+f*15))
                g("Yedek birlik",("horse",7*f,12,169),("horse",10*f,13,174),
                  ("flag",12*f,7,21),("shield",7*f,4))
            if b.donem=="6":
                g("Siperler",*[("mantlet",i*4,-11,180) for i in range(-3,4)])
                a.yolcular([(-13+3*i,6,168) for i in range(9)],"archer","Yedek okçular")
            if d=="birlesme":
                a.yolcular([(x,7,90 if x<0 else -90) for x in (-23,-19,18,22)],"horse","Haber kolu")
            if b.kod=="otlukbeli":
                g("Geçit desteği",("cannon",-16,-8,163),("cannon",-20,-8,162),
                  ("cannonballs",-16,-5),("cannonballs",-20,-5))
                a.masa(-15,9,-8,("map","books"))
                g("İstanbul'dan bilim görevi",("ali-kuscu",-14,11,-165))
    a.yapilar([(-15,-17,16),(14,-17,0),(-18,17,169),(11,17,-171)])
    a.insanlar([(-5,6,74),(4,7,-94),(-4,10,117),(9,5,69)])
    a.esya((-6,8,1),(7,7,4))
    a.arka((-5,4,-12),(7,3,14),(-13,10,0),(15,11,4),(-18,-2,60))
    return a.tamamla()
