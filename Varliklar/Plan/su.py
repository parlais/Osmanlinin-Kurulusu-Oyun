"""Meriç ve Tuna vadileri, sahil kasabaları, kuşatma limanları ve deniz yolları."""
from alan import Bolge
from olculer import TEKNE, KOPRU


def nehir(b):
    d=b.duzen
    gecer=any(k in KOPRU for k in b.varliklar)
    k=1 if int(b.no[-1])%2 else -1
    z=2 if gecer else 4
    su=[[(-32,z-4),(-22,z-4.3),(-14,z-3.2),(-5,z-3.4),(5,z-3.4),(17,z-3),(32,z-4.4),
         (32,z+3),(15,z+3.8),(5,z+3.4),(-5,z+3.4),(-17,z+3.1),(-26,z+4.3),(-32,z+3.8)]]
    yollar=[(3.3,(-3*k,-26),(0,-13),(0,z-5),(0,z+5),(0,13),(7*k,26)),
            (2.6,(-32,-6),(-18,-7),(0,-6),(18,-7),(32,-5)),
            (2.2,(-32,12),(-9,11),(0,13),(16,12),(32,14))]
    if not gecer:
        yollar[0]=(3.3,(-3*k,-26),(0,-13),(0,-6),(0,z-4))
        yollar.append((2.8,(0,z+4),(0,13),(8*k,26)))
    a=Bolge(b,yollar,su)
    g=a.grup
    if gecer:a.ekle("Nehir geçişi","edirne-bridge" if d=="meric" else "bridge",0,z)
    if d=="kopru":
        g("Haber menzili",("town",11,-14,-22),("tower",7,-4,9,.84),
          ("horse",5,9,168),("horse",7,9,171),("guard",4,-3,-60),("flag",4,-5,27))
        if b.kod=="uc-koprusu":
            g("Elçi sofrası",("oak",-16,-12),("oak",-11,-12,0,.8),("oak",-22,-14),
              ("mihal",-11,-6,23),("bench",-14,-6),("chest",-16,-5),("guard",-8,-7,41))
            a.esya((-12,-4,6))
        if b.kod=="sakarya":
            g("Çift nöbet",("watchtower",-11,18,158),("house",13,19,195),("horse",16,15,-110),
              ("akca",7,-7,-58),("sacks",10,9),("horse",-8,16,-148),("shield",-7,15))
        if b.kod=="bosna":
            g("Kervan konakları",("inn",-19,19,173),("tent",19,19,200),
              ("wagon",-16,11,80),("cart",-22,12,90),("chest",-14,13),
              ("ester",-9,-7,15),("guard",-4,-3,50),("horse",-11,11,62))
            a.esya((-9,-5,-7))
    if d=="meric":
        g("Kuzey çarşısı",("oak",-27,-21),("market",-12,-14),("house",-22,-16,20),("house",-12,-21,0,.85),
          ("fountain",11,-11),("house",17,-16,-21),("house",24,-17),("stall",-20,-10),
          ("stall",-7,-7.7),("basket",-10,-8),("porter",-13,-8,61),("amphora",-16,-8))
        g("Güney ambarları",("barn",-14,19,177),("mill",17,19,-172),("house",-24,19,171),
          ("wagon",-8,12,-70),("sacks",-14,14),("sacks",-12,14),("sacks",-10,14),
          ("ox",-5,14,-55),("marko",4,8,-140),("timber",10,8,90),("raft",14,z,83))
    if d=="tahliye":
        g("Çadırlar",("camp",12,-15,-30),("tent",21,-15,-15),("tent",-9,-15,12),
          ("fire",8,-9),("fire",-4,-4),("fire",18,-8),("waterskin",12,-9),("timurtas",5,-7,-62))
        g("Kayıklar",("boat",7,z,90),("boat",-6,z,88),("boat",-18,z,94),
          ("archer",13,13,156),("archer",17,13,154),("horse",20,14,152))
        for i in range(4):
            g("Yaralı nakli",("stretcher",2.3,-1-3*i,175),("porter",4.3,-1-3*i,171))
    if d=="sal":
        g("Sal kolu",("raft",-10,z,90),("raft",-16,z,90),("raft",-22,z,90),
          ("gangway",-11,-3,170),("rope",-13,-4),("guard",-10,-7,21),("guard",-7,-6,21))
        if b.kod=="egriboz":
            g("Boğaz hattı",("boat",10,z,95),("boat",19,z,88),("camp",-12,-15,15),
              ("tent",19,-15,9),("sacks",12,-2),("guard",15,10,132),("guard",18,11,151))
        else:
            for i in range(4):
                g("Topçu mevzisi",("cannon",7+5*i,14,168),("cannonballs",9+5*i,14),
                  ("horse",-6-4*i,13,175),("guard",-7-4*i,18,-156))
    if d=="top-kopru":
        g("Dökümhane",("foundry",-16,-16,4),("forge",-26,-15,16),("anvil",-20,-11),
          ("fire",-13,-10),("cannonballs",-9,-11),("wagon",-11,-6,89),
          ("bombard",0,-8),("ox",-2,-3,6),("ox",2,-3,-11))
        for i in range(4):
            g("Ahşap takviye",("timber",6+2*i,-5),("ox",6+2*i,-10),("porter",6+2*i,-8))
        g("Çekme kolu",("camp",-16,19,168),("cart",9,11,-50),("guard",-4,11,115))
    a.yapilar([(-16,-16,15),(16,-15,-15),(-16,18,180),(20,18,165)])
    a.insanlar([(-5,-7,12),(4,-7,9),(8,11,-160),(-11,12,70)])
    a.esya((-7,-8,0),(-9,-3,12),(9,-7,6))
    a.arka((-5,-4,-2),(7,-4,3),(-7,10,14),(10,10,34),(-13,-8,3),(14,-4,-6))
    for i in (-29,-25,-20,-17,-15,14,19,23,26):
        a.koy("Sazlık","reed",i,z-5,15,.88)
        a.koy("Nehir kıyısı","reed" if b.ortu=="marsh" else "rock",i,z+5,-17,.87)
    return a.tamamla()


def tahkimat(b):
    x={"budin":-5,"tuna-iase":-7,"kili-akkirman":3,"estergon":0}.get(b.kod,6)
    kopru="bridge" in b.varliklar
    z=6 if kopru else 7
    su=[[(-32,z-.7),(-22,z),(-10,z),(-1,z),(11,z),(19,z-1),(32,z+.5),
         (32,z+9),(19,z+10.5),(8,z+10.6),(0,z+10.5),
         (-12,z+8 if kopru else z+10.5),(-24,z+8),(-32,z+8.8)]]
    yollar=[(3.2,(x,-26),(x,-14),(x,-6),(x,z)),
            (2.7,(-32,-2),(-12,-1),(x,-3),(18,-1),(32,-2)),
            (2.5,(-32,20),(-15,20),(-3,22),(13,20),(32,21))]
    if kopru:yollar.append((3,(-15,-1),(-15,20),(-20,26)))
    a=Bolge(b,yollar,su)
    g=a.grup
    if kopru:a.ekle("Geçiş hattı","bridge",-15,z+4)
    a.ekle("Nehir ikmali","dock",x,z+4.75)
    a.ekle("Kara geçidi","gate",x,-15)
    for j in (-1,1):
        a.ekle("Kara geçidi","wall",x+9*j,-15)
        a.ekle("Kara geçidi","tower",x+15*j,-15)
    if "fort" in a.istek:g("İç kale",("fort",x-14,-8,0,.88))
    g("Kontrol noktası",("guard",x-3,-11,24),("guard",x+3,-11,-36),("flag",x-5,-12),
      ("flag",x+5,-12),("watchtower",x+12,-8,-8),("archer",x+9,-9))
    if b.kod=="tuna-iase":
        g("Ambar yolu",("barn",-14,-21),("cart",-9,-2,-123),("wagon",-16,2,-50),
          ("sacks",-7,4),("sacks",-5,4),("sacks",-3,4),("porter",-2,2,-25))
    elif b.kod=="belgrad-1521":
        g("Köprü nöbeti",("cannon",-21,2,177),("cannon",-25,2,159),("cannonballs",-23,2),
          ("camp",-22,-9,21),("horse",-12,20,151),("horse",-9,20,147))
    elif b.kod=="budin":
        g("Vergi iskelesi",("warehouse",14,-9),("cart",14,-2,80),("sacks",5,4),
          ("sacks",7,4),("sacks",9,4),("porter",3,4,54),("chest",2,2))
    elif b.kod=="estergon":
        g("Teslim noktası",("cannon",20,1,-143),("cannon",24,2,-165),("guard",14,-1,52),
          ("tent",-21,-8,0),("horse",-14,-2,83),("shield",-11,-1))
        a.esya((10.3,.1,-13))
    else:
        g("İleri mevzi",("house",16,-21),("tent",-21,-8),("sacks",-8,3),("wagon",-8,-2,100))
        if b.kod=="kili-akkirman":
            g("Ticaret yükleri",("barrel",14,3),("barrel",15,3),("barrel",16,3),
              ("crate",9,3),("crate",11,3),("chest",8,1),("porter",10,1,23),("porter",13,2,20))
        a.yolcular([(-15,-2,14),(-18,-2,18),(-21,-2,22)],"archer","Nehir nöbeti")
    if "cog" in a.istek:
        g("Yük katarı",("cog",13 if x<0 else -11,z+4,89),("boat",-19 if x<0 else 19,z+5,90))
    elif kopru:
        g("Yardımcı tekneler",("boat",-6,z+4,93),("boat",18,z+4,88))
    else:
        g("Nehir trafiği",("boat",x-10,z+4,89),("boat",x+10,z+4,92),("raft",-22,z+4,83))
    g("İskelenin başı",("sailor",x-2,3,-4),("rope",x-3,5),("anchor",x+2,4,20),
      ("barrel",x+4,4),("barrel",x+5,4.2),("crate",x+6,3))
    for i in (-28,-23,-19,-8,-3,3,8,13,23,27):
        a.koy("Tuna sazlıkları","reed",i,18,12,.86)
    a.yapilar([(-21,-9,0),(15,-21,0),(-25,-21,0),(20,-7,-11)])
    a.insanlar([(-4,-2,24),(5,-6,30),(15,-1,-101)])
    a.esya((-3,1,5),(12,1,-5))
    a.arka((x-4,2,16),(x+5,1,-12),(17,2,17),(-11,-1,10),(-15,3,19))
    return a.tamamla()


def liman(b):
    d=b.duzen
    iskele="dock" in b.varliklar
    gecis=d in ("elci-kiyi","gecis")
    f=1 if int(b.no[-1])%2 else -1
    z=10 if not gecis else 8
    su=[[(-32,z-1.5*f),(-27,z-1),(-21,z+1.3*f),(-11,z-.7),(-6,z),(6,z),
         (13,z+.3),(19,z-1.2*f),(27,z+1),(32,z+.6*f),(32,26),(-32,26)]]
    a=Bolge(b,[(3.2,(2*f,-26),(0,-18),(0,-9),(0,0),(0,z)),
               (2.5,(-32,-2),(-13,-3),(0,-4),(11,-2),(32,-3)),
               (1.9,(-32,4),(-14,4),(0,6),(18,4),(32,4))],su)
    g=a.grup
    if iskele:a.ekle("Rıhtım","dock",0,z+4.8)
    if d in ("ticaret","gol"):
        if b.kod=="istanbul-iase":
            g("Vakıf yolu",("galata",-25,-19),("bakery",9,-9),("imaret",20,-11,-10),("fountain",9,1),
              ("house-iznik",23,-20),("warehouse",-9,-10),("market",-20,-11),
              ("porter",11,-4,-11),("wagon",1,-7,-4),("cart",-6,-1,50))
        elif b.kod=="trabzon":
            g("Karadeniz kapısı",("gate",0,-17),("tower",-7.3,-17),("tower",7.3,-17),
              ("watchtower",18,-15),("market",-17,-11),("warehouse",11,-9),("stall",-13,-5,1))
            for i in (-28,-23,-18,-13,13,18,23,28):
                a.koy("Çam sırtı","pine",i,-21,a.rng.randint(-180,180),1.02)
        elif d=="gol":
            g("Göl kapısı",("iznik-gate",0,-17),("wall",9.3,-17),("wall",-9.3,-17),
              ("tower",15.6,-17),("tower",-15.6,-17),("fountain",-9,-8),("house-iznik",11,-9),
              ("house-iznik",20,-11,-10),("wagon",-11,-1,90),("sacks",-7,-4))
        elif b.kod=="karesi":
            g("Kıyı pazarı",("town",-10,-12),("market",14,-10),("stall",7,1,1),("stall",12,1,2),
              ("basket",8,3),("cloth",13,3),("trough",19,-5),("horse",-8,-6,-32))
            a.koru("Zeytinlik","olive",11,-29,-23,-14,-7)
        else:
            g("Gümrük",("warehouse",10,-10),("warehouse",-11,-11),("house-izmit",-20,-13),
              ("market",21,-12),("house-izmit",15,-19),("stall",11,-4),("stall",17,-4),
              ("wagon",-15,-4,-75),("cart",6,-3,70),("chest",7,1,14))
            if b.kod=="ege-ticaret":
                g("Ege iskele pazarı",("stall",-18,2,-11),("stall",-23,2,-8),
                  ("stall",24,1,17),("sailor",-23,0,83),("amphora",24,3),("cloth",-18,4))
                a.koru("Zeytinlik","olive",6,-31,-25,-15,-14,.65,.91)
            if b.kod=="kefe":
                a.yolcular([(-18,1,77),(-14,1,78),(-10,1,79),(-6,1,80)])
                g("Çıkış yolu",("gedik-ahmed",-4,5,105),("flag",-4,3))
        for i in range(5):
            g("Mal ayırma",("barrel",-15+i*1.5,5),("sacks",8+2*i,5),("crate",11+2*i,7))
        g("Liman çalışanları",("porter",6,3,80),("sailor",-4,4,21),("porter",-15,1,32))
    if d=="sazlik":
        g("Gözetleme",("watchtower",17,-15,-21),("tent",11,-9,15),("horse",9,-5,-35),
          ("archer",15,-8,-146),("pine",-20,-10),("fire",13,-3))
        for i in range(15):a.koy("Sazlık","reed",-27+i*2.6,8+.4*(i%2),i*11,.86)
        a.koru("Göl ormanı","oak pine",9,-28,-21,-6,-5)
    if gecis:
        if d=="elci-kiyi":
            g("Görüşme otağı",("town",-9,-11,10),("tent",-19,-9,12,.88),("flag",-6,-6),
              ("rug",-12,-5),("bench",-10,-3),("guard",-5,-2,-31),("horse",-17,-4,133))
            a.esya((-8,-4,5))
        elif b.kod=="gece-gecisi":
            g("Karaya çıkış",("gangway",7,5),("suleyman-pasa",4,3,-73),("yusuf",9,5,-101),
              ("horse",8,-1,-11),("horse",11,0,-19),("sacks",-6,4),("fire",-13,3))
            a.yolcular([(-8,2,15),(-6,0,24),(-4,-2,14),(-3,-5,9),(-1,-7,13)])
        else:
            g("Kıyı denetimi",("tower",12,-13),("house-izmit",6,-10),("watchtower",-19,-9),
              ("guard",-5,2,-2),("flag",-4,3),("sailor",7,3,-54),("barrel",9,4))
            a.esya((6,1,0),(-8,2,-16))
    if d=="kiyi-kale":
        if "pass" in a.istek:
            g("Kıyı denetimi",("pass",0,-19),("fort",14,-13),("tower",7,-9),("horse",10,-4,-65))
            a.koru("Zeytinlik","olive",8,-28,-22,-10,-6)
        else:
            g("Kıyı savunması",("gate",0,-19),("wall",9.4,-19),("wall",-9.3,-19),
              ("tower",15.7,-19),("tower",-15.7,-19),("watchtower",18,-9),
              ("warehouse",-10,-11),("flag",19,-5),("guard",13,-4,21),
              ("wagon",-9,-2,75),("sacks",-9,3),("sacks",-11,3),("sacks",-13,3))
    if d in ("onarim-liman","hisar-insaat"):
        g("Kıyı inşaatı",("wall",-21,-13),("tower",-14.8,-13),("wall",-8.6,-13),
          ("scaffold",-9,-10),("crane",-14,-7),("cut-stone",-11,-6),("cut-stone",-9,-6),
          ("timber",-23,-5,89),("timber",-23,-3,89),("wagon",-6,-3,160),("porter",-17,-7,50))
        if d=="onarim-liman":
            g("Geçici barınak",("tent",10,-11),("tent",19,-12,-11),("fire",14,-6))
            for i in range(6):a.koy("Yıkıntı","rubble",-5-2.8*i,1+.1*i,a.rng.randint(0,50))
        else:
            a.ekip("Hisar çekirdeği",("rumeli-fort",10,-13),("tower",18,-13),
                   ("wall",24,-13),("tower",30,-13))
            g("Kıyı burçları",("flag",13,-8),("scaffold",21,-9),("crane",13,-5),
              ("porter",10,-5,39),("tent",12,-21),("watchtower",-21,-20))
    if d in ("kizak","tersane"):
        if d=="kizak":
            g("Karadan sevk",("galata",12,-13),("slipway",-7,5),("slipway",-13,5),("slipway",-19,5),
              ("niko",-11,-1,25),("rope",-9,-3),("sailor",-6,-2,17),("sailor",-16,-4,30))
            # Şamandıralar sığ kıyıdaki kum tümseğine değmesin.
            for i in range(5):a.koy("Liman zinciri","chain",6+5*i,12.8,0,.98,pay=.01)
            a.esya((5,2,-5))
        else:
            g("Tersane",("shipyard",-13,-13),("warehouse",12,-12),("crane",-8,-3),
              ("slipway",-14,5),("cart",-19,-2,129),("crate",9,-5),("crate",10.5,-5),
              ("chest",13,-6),("sailor",-9,2,-35),("porter",9,-2,90),("barrel",16,-5))
            if b.kod=="tersane":
                g("Gemi ustası",("niko",-11,-2,35),("kemal-reis",-6,-2,-64),
                  ("scaffold",-17,-6),("slipway",-20,5),("rope",-18,3),("rope",-18,5))
            if b.kod=="ege-onarim":
                g("Gümrük",("warehouse",22,-13,-8),("stall",12,1),("chest",8,1),
                  ("chest",6,1),("porter",10,4,154),("barrel",20,-9),("barrel",22,-9))
                a.esya((8,-2,7),(11,-2,-4))
            if b.kod=="donanma":
                g("Divan",("town",10,-20),("barbaros",6,1,-43),("piri-reis",3,-2,45),
                  ("flag",7,-3),("crane",13,3),("chest",8,5))
                a.esya((4,0,-7))
                a.yolcular([(-20,-4,53),(-17,-3,39),(-14,-2,52),(-11,-1,63)],"sailor","Tersane takımı")
        for i in range(5):g("Kereste yığını",("timber",17+2*i,3),("rope",17+2*i,5))
    if d=="sahil-ordu":
        g("Kıyı ordugâhı",("camp",-11,-12,6),("tent",-22,-13,8),("watchtower",18,-12,-17),
          ("cart",-11,-6,83),("horse",-5,-3,55),("flag",-5,-7),("sacks",7,-1),("fire",11,-6))
        a.yolcular([(-20+4*i,2,.7*i) for i in range(11)],"archer" if b.kod=="varna" else "guard","Kıyı nöbeti")
    if d not in ("sazlik","sahil-ordu"):
        g("Kıyı takımları",("rope",-3,7),("anchor",3,7,13),("lantern",5,7),("lantern",-5,7))
    for k in a.eksikler(TEKNE):
        if k=="galley":g("Kadırga",("galley",-14,18,84))
        if k=="cog":g("Ticaret gemisi",("cog",15,18,-83))
        if k=="raft":g("Çıkış salı",("raft",7,11,90))
        if k=="boat":g("Kayıklar",("boat",-10,15,173))
    if d=="gecis":
        g("Yaklaşan kayıklar",("boat",-17,17,160),("boat",-23,16,158),("boat",18,16,-143))
    elif d=="sazlik":g("Sazlık kayığı",("boat",-19,13,90))
    elif d=="tersane" or iskele or d=="hisar-insaat":
        g("Yardımcı kayık",("boat",23,17,-161),("boat",-25,16,161))
    a.yapilar([(-22,-11,4),(22,-11,-4),(-10,-20,5),(10,-20,-5),(23,-21,0)])
    a.insanlar([(-4.5,1,22),(5,3,-30),(-7,-2,74),(9,-4,-25),(16,-4,-15)])
    a.esya((-5,1,7),(6,1,-6),(12,-2,-5))
    a.arka((-6,-1,4),(4,1,5),(-10,4,33),(9,-3,15),(22,-4,1),(-19,-4,3))
    return a.tamamla()


def deniz(b):
    donus=b.duzen=="geri-donus"
    z=-5 if not donus else -3
    su=[[(-32,z-2),(-27,z-1),(-21,z+1),(-15,z+.3),(-6,z),(6,z),(12,z+2),
         (19,z+4),(22,z+3),(27,z-3),(32,z-4),(32,26),(-32,26)]]
    a=Bolge(b,[(2.7,(-32,-14),(-15,-13),(1,-14),(19,-11),(32,-16)),
               (3.1,(1,-26),(0,-15),(0,z))],su)
    g=a.grup
    if "dock" in a.istek:a.ekle("Kıyı hattı","dock",0,z+4.8)
    if b.kod=="rodos":a.ekle("Tahliye noktası","gangway",7,-7.75)
    g("Kıyı işaretleri",("tower",18,-6),("flag",15,-6),("fire",21,-6),("guard",18,-9,38),
      ("lantern",-7,-8),("lantern",7,-8),("sailor",-4,-9,3),("anchor",-6,-7),("rope",4,-8))
    if b.kod=="preveze":
        g("Kaptan mevzisi",("camp",11,-19),("barbaros",11,-11,-27),("sailor",7,-12,19),
          ("tent",-13,-20),("barrel",-17,-14),("sacks",-14,-13),("flag",7,-14))
        a.esya((10,-9,10))
        g("Kadırga yayı",("galley",-21,6,50),("galley",-9,17,67),("galley",9,17,111),
          ("galley",21,6,134),("boat",0,8,180),("boat",6,5,172))
    elif b.kod=="modon-koron":
        g("Kıyı desteği",("tower",-21,-19),("tower",-11,-19),("wall",-16,-19,0,.7),
          ("cannon",-15,-9,16),("cannon",-20,-10,11),("cannonballs",-18,-10),
          ("kemal-reis",4,-10,27),("piri-reis",7,-11,45),("flag",-24,-13))
        g("Açık deniz",("galley",14,10,47),("galley",-15,3,78),("boat",-9,16,70),
          ("boat",-4,18,46),("cog",4,19,95))
    elif b.kod=="rodos":
        g("Tahliye noktası",("camp",-13,-20),("guard",10,-8,11),
          ("cart",-9,-13,64),("cannon",-18,-9),("cannonballs",-21,-9),
          ("guard",10,-12),("sailor",5,-8,-45))
        g("Sevk kayıkları",("boat",6,0,164),("boat",0,1,174),("boat",-5,0,174),
          ("galley",13,14,-68),("galley",-15,14,63))
    elif b.kod=="malta":
        g("Yaralı alanı",("tent",11,-19),("camp",-12,-20),("wagon",-7,-12,115),("cannon",24,-12,-27))
        for i in range(5):g("Sedye kolu",("stretcher",-22+3*i,-8,169),("porter",-22+3*i,-12,9))
        g("Geri dönen filo",("galley",-17,11,-11),("galley",-9,13,-13),("cog",17,10,14),
          ("boat",9,7,10),("boat",4,4,11),("boat",0,1,-13))
    else:
        g("Liman kulesi",("watchtower",-17,-19),("warehouse",16,-19),
          ("sailor",-16,-10,14),("barrel",-13,-10),("crate",-11,-10),("cart",10,-12,113))
        g("Gece seyri",("galley",-7,13,147),("boat",9,5,148),("boat",16,8,151),
          ("boat",-21,4,-139),("boat",8,17,148))
    a.yapilar([(-10,-20,0),(14,-19,0)])
    a.insanlar([(3,-11,19),(-9,-11,-30),(10,-8,-71)])
    a.esya((-8,-10,4),(4,-12,-9))
    a.arka((-6,-11,5),(6,-11,5),(-18,-10,15),(23,-10,7),(-15,-13,21))
    return a.tamamla()
