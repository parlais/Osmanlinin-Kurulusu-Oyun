"""Pazar, divan, kâtip avluları ve yapı şantiyeleri için dönem düzenleri."""
from math import sin
from alan import Bolge


def mahalle(b):
    """Köy meydanı tek yönde büyür. Yenişehir'de otağ ve dükkânlar karşılıklıdır."""
    oba=b.duzen=="oba"
    koy=b.kod=="sogut-pazari"
    x=-1 if koy else 3
    a=Bolge(b,[(4.4,(x,-26),(x,-10),(0,0),(0,10),(x,26)),
               (3.1,(-32,0),(-17,-1),(0,0),(17,0),(32,-1)),
               (2.1,(-32,13),(-17,14),(0,12),(18,13),(32,15))])
    g=a.grup
    if oba:
        g("Yönetim otağı",("town",-12,-10,5),("tent",-22,-13,10),("rug",-12,-5),
          ("flag",-6,-9),("archer",-7,-5,-15),("fire",-18,-6),("horse",-20,-4,56))
        g("Demir işi",("forge",-12,7,172),("anvil",-12,3),("ali",-10,3,-78),("shield",-14,2),
          ("spear",-15,2),("saddle",-13,1),("cart",-18,3,38))
        g("Yeni merkez",("barn",12,-17),("house",20,-18),("house",25,-9,-11),
          ("market",12,-8,-5),("house",-11,-20),("well",18,6),
          ("basket",8,-4),("amphora",18,3),("selma",6,-13,66),("ayse",12,-4,-53))
        g("Talim yolu",("drill",-12,20,178),("stable",10,19,178),("ox",12,14,162),
          ("haystack",16,18),("horse",6,14,158),("sacks",6,-17),("porter",10,-12,-68))
    elif koy:
        g("Kervan sokağı",("inn",15,-12,-12),("horse",9,-5,-64),("wagon",4,1,23),
          ("wagon",5,9,32),("cart",-7,1,73),("sinan",7,-1,-47),("mihal",1,-5,23),
          ("guard",-1,3,-34),("archer",-1,-10,9))
        g("Pazar meydanı",("market",-14,-10,7),("house",-24,-8,11),("house",-10,-19,7),
          ("house",-21,-20,7),("stall",-12,-4),("stall",-17,-4),("stall",-22,-3),
          ("ayse",-12,-1,98),("basket",-16,-2),("farmer",-19,-1,170),("stall",13,4,-175),
          ("stall",18,4,-175),("stall",23,4,-175),("porter",18,1,-160),("cloth",16,2))
        g("Hane işleri",("well",-10,6),("trough",-14,6),("barrel",-16,6),("sheep",-18,6,4),
          ("tent",-18,20,180),("tent",14,20,157),("sacks",18,12),("haystack",24,20))
    else:
        g("Rumeli mahallesi",("market",17,-9),("barn",16,-17),("mill",-20,-17),("house",-10,-17),
          ("house",-17,-8),("house",-25,-9,13),("house",-9,-7),("fountain",-14,6),
          ("bakery",-22,7,180),("house",24,-16),("house",25,-8))
        g("Tahıl tüccarları",("farmer",12,-3,-53),("sacks",15,-5),("sacks",17,-5),("sacks",19,-5),
          ("wagon",7,-6,166),("wagon",7,-13,169),("ox",4,2,-9),("ox",6,2,-9),
          ("guard",5,7,112),("cart",-7,3,-34),("basket",-4,4),("farmer",-21,3,-40))
        for i in range(5):
            for j in range(2):a.koy("Başak sırası","wheat",-25+4*i,18+4*j,1,1.04)
        g("Mahalle ocağı",("imaret",16,20,177),("amphora",19,15),("basket",17,15),("porter",13,14,183))
        a.esya((10,-3,1))
    a.yapilar([(-20,19,170),(14,19,170),(21,-17,-5)])
    a.insanlar([(-6,-2,52),(10,-3,-90),(-12,4,12)])
    a.arka((-5,3,2),(8,1,12),(-13,3,-7),(16,3,-8),(8,9,10),(-17,11,-5))
    return a.tamamla()


def meydan(b):
    d=b.duzen
    c=b.kod
    f=-1 if c in {"iki-merkez","kutahya","kosova-divan","anadolu-gorusme","selim-culus",
                  "bursa-culus","venedik-barisi","bati-elcileri","kanuni-mirasi"} else 1
    k=(sum(ord(x) for x in b.kod)%5)-2
    yol=[(3.4,(0,-26),(0,-12),(0,-4),(f,3),(2*f,13),(-2*f,26)),
         (2.4,(-32,4+k),(-15,6+k),(f,3),(16,4-k),(32,7-k))]
    if d in ("arsiv","saray","ulufe"):
        yol.append((1.8,(-32,-7),(-12,-6),(0,-5),(12,-7),(32,-6)))
    a=Bolge(b,yol)
    g=a.grup
    if d=="karargah":
        if c=="edirne-1451":
            g("Divan avlusu",("gate",0,-20),("wall",-9.3,-20),("wall",9.3,-20),("tower",-15.6,-20),
              ("tower",15.6,-20),("tower",24,-12,3),("house-bursa",-22,-13),
              ("flag",-5,-17),("flag",5,-17),("guard",-4,-14),("guard",4,-14))
            g("İstanbul hazırlığı",("zaganos",-6,-6,-44),("candarli-halil",-12,-5,71),
              ("bench",-8,-8),("bench",-8,-3,180),("chest",-13,-6),
              ("horse",11,-6,-18),("horse",14,-6,-31),("horse",17,-6,-26),
              ("wagon",8,2,17),("camp",-16,15,156),("tent",17,16,-155))
            a.esya((-9,-5,0))
        else:
            g("Komuta çadırları",("camp",-11,-14,13),("tent",-22,-14,15),("tent",10,-14,-11),
              ("tent",21,-14,-12),("fire",-14,-7),("fire",14,-7),("flag",-6,-10),("flag",6,-10))
            g("Ordu bürosu",("chest",-13,-4),("rug",-9,-7),("guard",-5,-3,9),("guard",5,-3,-22))
            if c=="iki-yaka":
                g("Haber merkezleri",("lala-sahin",-12,-2,76),("horse",10,-5,52),("horse",13,-4,48),
                  ("horse",16,-5,66),("horse",19,-4,44),("stable",17,15,176),("watchtower",-19,17,125))
                a.masa(12,0,-5,("scroll","seal"))
            else:
                g("Elçi heyeti",("evrenos",-6,-1,-34),("candarli-ali",-12,-1,98),
                  ("wagon",8,-3,166),("wagon",14,-3,167),("cart",20,-2,134),("sacks",11,-4),
                  ("sacks",11,-2),("sacks",17,-4),("porter",10,2,-156),("horse",-6,11,-50))
                for i in range(3):a.koy("Çıkış kolu","tent",-20+i*11,17,168,.95)
            a.esya((-9,-3,7))
    if d=="devir":
        if c=="kosova-divan":
            g("Yeni otağ",("camp",-11,-15,14),("tent",11,-14,-22),("flag",-5,-8),("flag",5,-8),
              ("evrenos",-9,-5,42),("timurtas",-5,-5,-61),("guard",-14,-3,86),("fire",12,-6))
            g("Doğu kolu",("cart",-8,9,75),("wagon",-14,8,84),("sacks",-18,6))
            a.yolcular([(12+5*i,4+k*.2,86) for i in range(4)],"horse","Doğuya giden atlar")
            a.esya((-7,-3,5))
        elif c=="manisa-haberi":
            g("Doğu kapısı",("gate",24,5,90),("wall",24,-4.3,90),("wall",24,14.3,90),
              ("tower",24,-10.6),("tower",24,20.6),("house-bursa",-21,-12),("inn",-12,-12),
              ("house",14,-13),("house",5,-14),("stable",-14,16,155),
              ("candarli-halil",7,0,14),("chest",10,2),("guard",16,2,-36))
            a.yolcular([(7,-6,98),(11,-5,93),(16,-4,80),(18,0,69)],"horse","Hazır ulaklar")
            a.esya((7,2,-5))
        else:
            g("Taht yolu",("gate",0,-19),("wall",-9.3,-19),("wall",9.3,-19),
              ("tower",-15.6,-19),("tower",15.6,-19),("house-iznik",-22,-11),
              ("house-bursa",22,-11),("fountain",15,-9),("house-bursa",-11,18,166),
              ("horse",10,-5,121),("flag",-4,-16),("flag",4,-16),("guard",-3,-11,54))
            if c=="edirne-devir":
                g("Taht devri",("rug",-9,-7),("candarli-halil",-7,-6,-21),
                  ("bench",-11,-6),("bench",-9,-2),("guard",-13,-5,36),("guard",-4,-3,7))
                a.masa(-9,-4,2,("scroll","seal"))
                a.esya((7,-4,-6))
            elif c=="edirne-ulak":
                g("Haber nöbeti",("stable",17,16,171),("saddle",9,9),("trough",14,10),
                  ("guard",9,-2,-128),("flag",11,-1),("camp",-14,-8,8))
                a.yolcular([(-8,-2,182),(-11,-2,177),(-14,-2,180),(7,5,41),(5,8,44),(9,9,45)],"horse","İki haber kolu")
                a.esya((-6,2,13))
            else:
                g("Merkez kuvveti",("chest",-10,-5),("shield",8,-7),("shield",11,-7),
                  ("tent",18,16,163),("flag",-3,-5),("flag",3,-5))
                for j in (-1,1):a.yolcular([(j*(5+3*i),-2,17*j) for i in range(6)])
                a.esya((-6,-5,6))
    if d=="elci":
        g("Kabul alanı",("town",11*f,-14,-10*f),("tent",-11*f,-14,10*f),("flag",6*f,-9),
          ("guard",10*f,-6,-29*f),("guard",-7*f,-7,22*f),("bench",-8*f,-4),("bench",-8*f,.5),
          ("rug",-13*f,-1),("chest",18*f,-3),("guard",20*f,-3,-55*f),("cart",14*f,2,124*f))
        if c=="anadolu-haber":
            a.ekip("Gözetimli avlu",("wall",23,-9,90),("tower",23,-15))
            g("Gözetimli avlu",("house",16,-21),
              ("inn",-16,17,157),("horse",9,2,49),("horse",7,3,50),("saddle",12,0))
        elif c=="anadolu-gorusme":
            g("İki heyet",("ester",-6*f,-4,52*f),("horse",15*f,9,55),("horse",18*f,9,52),
              ("horse",-12*f,7,-60),("horse",-16*f,7,-64),("fountain",16*f,17),
              ("tent",13*f,15,-160),("tent",-11*f,16,161))
        elif c=="rodos-elciler":
            g("Ada haberleri",("warehouse",18,16,179),("anchor",12,12,15),("rope",14,12),
              ("sailor",11,9,168),("barrel",16,12),("house-izmit",-22,-8,16),
              ("house-izmit",-12,16,175),("olive",22,-12),("olive",-24,14))
        elif c=="bati-elcileri":
            g("Elçilik giderleri",("house-bursa",20,-12),("house-izmit",24,16,178),("house-bursa",-20,15,159),
              ("library",13,16,176),("chest",21,-2),("chest",18,-3),("chest",-19,0),
              ("guard",17,-1),("guard",-17,-1),("porter",-20,3),("porter",17,4,-144))
            a.masa(17,1,-12,("ledger","seal"))
        else:
            g("Ulak avlusu",("stable",12,17,178),("inn",-17,18,172),("house",22,-12),
              ("tent",-22,-12,14),("fountain",-11,10),("horse",-4,6,113),
              ("horse",8,11,151),("horse",12,11,155),("horse",16,11,146))
        a.esya((-8*f,-2,0),(8*f,-2,0))
    if d=="saray":
        g("Avlu yolu",("gate",0,-21),("tower",-7.3,-21),("tower",7.3,-21),
          ("fountain",14*f,-12),("cypress",10*f,-12),("cypress",18*f,-12),
          ("guard",-4,-16,24),("guard",4,-16,-17),("flag",-3,-18),("flag",3,-18))
        if c=="kutahya":
            g("Çeyiz alayı",("inn",-17,16,187),("stable",17,17,175),("house",23,-13),
              ("house-iznik",-23,-14),("wagon",-17,7,80),("horse",16,9,141),
              ("horse",19,9,145),("horse",22,9,139),("cart",10,6,79))
            for i in range(3):
                g("Hediye sırası",("rug",-9-i*4,-1),("chest",-9-i*4,1),
                  ("cloth",-9-i*4,-3),("porter",-9-i*4,3,170))
            a.esya((8,-1,-6),(12,-1,6))
        elif c=="bursa-culus":
            for i in range(3):g("Bursa evleri",("house-bursa",10+i*8,-13,1),("house-bursa",-10-i*8,17,174))
            g("Cülus avlusu",("green-imaret",14,15,177),("rug",-10,0),("candarli-halil",-8,-2,45),("horse",-13,-3,111),
              ("chest",10,1),("chest",13,1),("chest",16,1),("guard",11,-2,21),("guard",15,-2,-16))
            a.esya((-6,-1,7))
        else:
            g("Merkez avlu",("library",-17,-15),("school",-16,16,175),("mosque",17,17,168),
              ("house-bursa",25,-14),("porter",15,6,-107),("cart",19,6,-86))
            for i in range(4):g("Rapor sandıkları",("chest",8+i*2,8),("crate",8+i*2,10))
            for i,t in enumerate([("map","ledger"),("scroll","seal"),("books","ledger")]):
                a.masa(-8-i*5,0,i*2,t)
                g("Divan görevleri",("bench",-8-i*5,-2),("guard",4+i*4,-2,17))
    if d=="arsiv":
        if c=="kahire":
            a.ekle("Kale yolu","gate",0,-23)
            for yon in (-1,1):
                a.ekip("Kuzey suru",("wall",9*yon,-23),("wall",17*yon,-23),("tower",23*yon,-23))
            g("Defterhane",("mosque",-12,-15),("fountain",-21,-1),("inn",13,-15,0,.9),
              ("cairo-house",-23,-15,7),("cairo-house",24,-15,-5),("cairo-house",-25,16,168),
              ("cairo-house",-16,16,176),("cairo-house",-8,17,-164),
              ("market",18,17,177),("warehouse",26,17,175,.88),("well",10,17),
              ("camel",-10,8,117),("camel",-14,8,113),("piri-reis",10,0,-73))
            g("Han önü",("stall",-11,-2,0),("stall",-16,-2,0),("cloth",-11,0,8),
              ("basket",-16,0),("amphora",-14,0),("porter",-17,1,85),("guard",4,-18,23),
              ("cart",23,8,79),("flag",-4,-20),("flag",4,-20))
            for i in range(5):
                g("Liman malları",("crate",13+2*i,0),("sacks",13+2*i,2),("barrel",13+2*i,-2))
            g("Kervan ocağı",("trough",-19,9,10),("hay",-22,8),("camel",-23,6,75),
              ("waterskin",-18,8),("saddle",-21,9),("fire",-26,9),("porter",-15,4,117))
            a.koru("Hurma avlusu","palm",6,7,7,28,24,.78,1.06)
            a.koru("Batı bahçesi","palm",7,-30,-20,-23,20,.72,1.09)
            a.esya((7,0,6),(11,-3,6))
        elif c=="iki-merkez":
            for j in (-1,1):
                g("İki merkez",("camp",12*j,-14,-15*j),("horse",6*j,-5,-21*j),
                  ("fire",17*j,-8),("chest",11*j,2),("sacks",14*j,-1),("cart",22*j,-1,-48*j),
                  ("tent",19*j,16,-168*j),("house-bursa",23*j,-14),("flag",7*j,-14))
            g("Ulak hattı",("haci-ivaz",-9,-4,6),("zehra",9,-4,-12),("guard",0,1,-174))
            a.masa(-9,-1,6,("scroll","seal"))
            a.masa(9,-1,-6,("ledger","map"))
        elif c=="ortak-defter":
            g("İki defter",("library",-12,-15),("school",14,-15),("imaret",-16,17,165),
              ("house-bursa",16,17,165),("zehra",-7,0,-53),("bayezid-pasa",7,0,54),
              ("student",-13,-2,30),("student",13,-3,-47),("guard",4,-12,-26))
            a.masa(-10,0,5,("ledger","scroll"))
            a.masa(10,0,-5,("ledger","scroll"))
            a.masa(-11,-7,4,("seal","books"))
        else:
            g("Kayıt avlusu",("library",-12,-15),("house-bursa",-22,-15),("school",14,-15),
              ("fountain",9,-1),("bench",-8,-3),("bench",-13,-3),("bench",-18,-3),
              ("student",-7,2,148),("student",-11,2,145),("student",-15,2,-156))
            if c=="venedik-barisi":
                g("Deniz şartları",("anchor",18,0,136),("sailor",16,1,-88),("chest",-21,1),
                  ("warehouse",19,15,162),("house-izmit",-19,15,166),("flag",-4,-3))
                a.masa(-8,-1,3,("seal","map"))
                a.masa(-15,-1,-4,("ledger","books"))
            else:
                g("Kapanış avlusu",("suleymaniye",-15,18,178),("flag",-4,-7),("flag",4,-7),
                  ("imaret",15,17,176),("cypress",7,15),("cypress",-7,15),
                  ("cypress",-22,10),("cypress",22,10),("guard",-6,6,-12),("guard",6,6,17))
                for i,t in enumerate([("books","ledger"),("scroll","seal"),("books","map")]):
                    a.masa(-8-5*i,-1,1,t)
    if d=="ulufe":
        g("Kapı meydanı",("gate",0,-21),("wall",-9.3,-21),("wall",9.3,-21),
          ("tower",-15.6,-21),("tower",15.6,-21),("house-iznik",-23,-13),
          ("house-izmit",23,-13),("flag",0,-11),("cart",-7,9,82),("wagon",-15,8,82))
        for i in range(11):
            x=(i-5)*3.5;z=-1.5+sin(i*.314159)*-6
            a.koy("Meydan nöbeti","guard",x,z,-6*(i-5))
        if c=="edirne-ulufe":
            for i in range(5):g("Ödeme sırası",("chest",-5-2.2*i,3),("porter",-5-2.2*i,5,156))
            g("Muhafız avlusu",("camp",-14,18,179),("tent",12,16,180),("fire",10,9),("candarli-halil",-7,0,110))
            a.esya((-4,0,5))
        else:
            g("Sefer divanı",("stable",17,18,178),("horse",12,10,169),("horse",15,10,166),
              ("house-bursa",-12,18,174),("flag",5,-2),("chest",-8,1),("guard",10,2,-76))
            a.esya((7,1,-3))
    a.yapilar([(-14,16,169),(13,17,-171),(24,17,169),(-23,-16,4),(22,-14,0)])
    a.insanlar([(-8,0,67),(8,0,-56),(12,-2,-43),(-14,0,61),(-4,3,132)])
    a.esya((-7,1,6),(7,1,-9),(-15,4,7),(13,2,-7))
    a.arka((-5,-2,4),(5,-1,9),(-11,1,3),(12,0,14),(-17,4,-86),(18,4,3))
    return a.tamamla()


def imar(b):
    d=b.duzen
    a=Bolge(b,[(3.6,(1,-26),(1,-17),(0,-6),(0,3),(-3,14),(-4,26)),
              (2.7,(-32,0),(-14,0),(0,3),(17,3),(32,1)),
              (1.9,(-32,11),(-13,12),(-2,12),(13,11),(32,13))])
    g=a.grup
    if d=="enkaz":
        g("Dar sokak",("wall",-13,-14,88),("wall",-24,-13),("tower",-18,-13),
          ("house-izmit",-7,-14),("house-bursa",12,-13),("house-bursa",22,-15),
          ("scaffold",10,-9),("scaffold",20,-11),("ladder",15,-9,7))
        for i in range(10):
            for j in range(2):a.koy("Yıkıntı","rubble",-19+i*4,-6+j*3,i*12,.92)
        for x in (-19,-10,9,18):g("Geçici çadırlar",("tent",x,19,171),("fire",x,14))
        g("Şifa noktası",("meryem",-11,9,76),("stretcher",-8,8,-10),("stretcher",-5,8,-10),
          ("stretcher",-2,8,-10),("porter",-6,5,21),("well",11,7),("waterskin",8,6),
          ("barrel",8,8),("amphora",9,7),("farmer",14,6,-85))
    elif d=="onarim":
        g("Çarşı önü",("bazaar",-14,-14),("house-bursa",-25,-12),("house-bursa",11,-14),
          ("house-bursa",20,-14),("ladder",8,-10),("ladder",18,-10),
          ("scaffold",-17,-8),("scaffold",13,-10),("scaffold",22,-10),("haci-ivaz",-5,-4,67),
          ("cart",-10,-3,-27),("chest",-7,-2),("wagon",13,1,81),("porter",10,-4,28))
        for i in range(5):
            g("Kaldırılan taşlar",("rubble",-22+3*i,5,6*i),("cut-stone",7+2.4*i,6))
        g("Yeniden açılan yol",("market",14,18,164),("house-bursa",-16,18,179),
          ("stall",-14,-3),("stall",-19,-3),("sacks",-14,-1),("basket",-17,-1))
    elif b.kod=="bursa-imar":
        g("Vakıf mutfağı",("green-imaret",-14,-12),("bakery",-24,-10),("mill",15,-13),
          ("house-bursa",23,-13),("fountain",-11,6),("scaffold",-16,-6),("chest",-8,-4),
          ("fire",-20,-4),("cart",-13,-2,-23),("porter",-7,-6),("haci-ivaz",-5,-5,25))
        for i in range(4):
            g("İaşe sırası",("wheat",7+4*i,19),("sacks",7+2*i,-6),
              ("basket",-8-i*2,2),("farmer",9+i*3,-2,149))
        a.esya((-4,-3,-6))
    else:
        if d=="santiye":
            g("Temel duvarı",("wall",-18,-17),("wall",-9.7,-17),("scaffold",-18,-14),
              ("scaffold",-10,-14),("crane",-10,-9),("cart",-5,-4,-15),("ox",-5,0,-10),
              ("mimar-sinan",-12,-6,72),("hurrem",7,-4,16),("tent",14,-12,-5),
              ("bench",12,-5),("porter",-16,-7,153),("tent",17,18,178))
            a.masa(9,-3,-5,("ledger","seal"))
            for i in range(5):g("Kereste alanı",("timber",6+2*i,6),("timber",17+2*i,6))
        else:
            a.ekip("Su kemeri",("aqueduct",-21,-18),("aqueduct",-9,-18),("aqueduct",-4.5,-10.5,90))
            g("Su yolu",("scaffold",-13,-14.5),
              ("fountain",-9,-6),("hasan",-6,-6,-48),("mimar-sinan",-7,-3,141),
              ("trough",-12,-3),("amphora",-10,-3),("barrel",-13,-4),
              ("suleymaniye",20,-16.5),("imaret",7,-9,0,.9),("school",17,19,169),
              ("cart",8,-2,-51),("porter",13,-3,-45),("basket",14,-5),("sacks",16,-5))
            a.esya((-5,-2,-4))
        for i in range(6):
            g("Taşçı atölyesi",("cut-stone",-21+i*2.2,5),("cut-stone",-21+i*2.2,7))
        g("Şantiye yolu",("wagon",-15,12,88),("porter",-10,10,-34),("house-bursa",-14,19,178),
          ("house-bursa",-24,18,175),("timber",-24,6,12))
    a.yapilar([(-14,-16,0),(16,-16,-9),(-17,18,172),(15,18,177)])
    a.insanlar([(-5,-2,79),(8,-3,-15),(-12,2,25),(14,0,-66)])
    a.esya((-6,-3,4),(8,-1,-4))
    a.arka((-7,-1,7),(8,-3,12),(-10,3,15),(14,6,-9),(-16,-3,9),(20,-4,21))
    return a.tamamla()
