"""Alt seviyelerde yinelenen sahne düzenleri için ortak metre cinsinden araçlar."""
from math import cos, degrees, sin, sqrt

from olculer import BEDEN, KISILER, MEKAN, TEKNE, CEVRE, KOPRU
from sahneler import Alan
from sokaklar import sokaklar

KAGIT = {"books", "scroll", "ledger", "seal", "map"}
YUZ_BEDEL = {"desk": .82, "bench": .49, "crate": .68}
IKLIM = {
    "forest": ("oak pine pine", "bush rock bush"),
    "steppe": ("oak rock boulder", "bush rock bush"),
    "coast": ("pine cypress oak", "rock bush bush"),
    "mediterranean": ("olive olive cypress", "bush rock"),
    "winter": ("snow-pine snow-pine boulder", "rock snow-pine"),
    "marsh": ("oak rock", "bush rock bush"),
    "desert": ("palm dune dune", "rock dune"),
}
ISIK = {
    "dawn":   ("#ffd6aa", "#c9dced", "#8b8277", [50,43,24], 1.85),
    "day":    ("#fff2d2", "#cfe4ef", "#b0a184", [-51,83,29], 2.30),
    "sunset": ("#ffc185", "#e7d7d3", "#9c7868", [-64,42,22], 2.04),
    "night":  ("#b3c9ee", "#a8bdda", "#69616f", [40,61,-32], 1.08)
}


def aydinlat(b, s):
    sun, sky, ground, v, intensity = ISIK[b.zaman]
    raw = sum((i+1)*ord(c) for i,c in enumerate(b.kod))
    direction = [v[0]+raw%15-7, v[1], v[2]+raw%25-12]
    s.update({
        "missions":[b.no], "name":b.yer, "title":b.ad, "description":b.notu,
        "lighting":{"time":b.zaman, "sun":sun, "sky":sky, "ground":ground,
                    "direction":direction, "intensity":intensity},
        "biome":b.ortu
    })
    oda = next(p for p in s["placements"] if p["asset"] == b.odak)
    s["focus"] = [oda["x"],oda["z"]]
    s["focusId"] = oda["id"]
    return s


class Bolge(Alan):
    def __init__(self, b, roads, water=None):
        super().__init__(b.kod,b.yer,b.no,b.notu,roads,water)
        self.b = b
        self.istek = b.varliklar
        self.kadro = [k for k in self.istek if k in KISILER]
        self._bos = []
        self._masa = []

    def koy(self, rol, isim, x, z, aci=0, s=1, bosluk=1.7, pay=.13):
        """Önce tasarlanan nokta denenir, doluysa komşu boşlukta kalınır."""
        g = self.rng.uniform(-.4,.4)
        delta = .56 if isim in MEKAN or isim in TEKNE else .39
        for n in range(1+int((bosluk/delta)**2)):
            ac = n * 2.399963 + g
            r = delta * sqrt(n)
            if self.ekle(rol,isim,x+cos(ac)*r,z+sin(ac)*r,aci,s,True,pay):
                return self.s["placements"][-1]
        return None

    def grup(self, rol, *liste, bosluk=1.7):
        for args in liste:
            self.koy(rol,*args,bosluk=bosluk)

    def arka(self, *points):
        self._bos.extend(points)

    def esya(self, *points):
        self._masa.extend(points)

    def eksikler(self, sec):
        return [k for k in self.istek if k in sec and not self.count[k]]

    def yapilar(self, noktalar):
        """Tasarıma ait öncelikli yapıları boş bırakılmış parsellere al."""
        kalan = self.eksikler(MEKAN)
        for i, k in enumerate(kalan):
            if k=="dock" or k in KOPRU:
                raise ValueError(f"{self.kod} içinde {k} kıyı ya da akarsuya elle yerleştirilmeli.")
            for p in noktalar[i:]+noktalar[:i]:
                if self.koy("Bölüm yapıları",k,*p,bosluk=4.6):break
            else:
                raise ValueError(f"{self.kod} planda {k} için yer bulunamadı.")

    def insanlar(self, noktalar):
        for i, k in enumerate(self.eksikler(BEDEN)):
            for p in noktalar[i:]+noktalar[:i]:
                if self.koy("Görev yerleri",k,*p,bosluk=3.7):break
            else:
                raise ValueError(f"{self.kod} planda {k} için yer bulunamadı.")

    def yolcular(self, noktalar, k="guard", rol="Nöbetçiler", s=1):
        for x,z,d in noktalar:
            self.koy(rol,k,x,z,d,s,bosluk=.72)

    def koy_ustune(self, rol, destek, key, x=0,z=0,aci=0,s=1):
        c=cos(destek["yaw"]);sn=sin(destek["yaw"]);dx=x*c+z*sn;dz=-x*sn+z*c
        y = YUZ_BEDEL[destek["asset"]] * destek["scale"]
        return self.ekle(rol,key,destek["x"]+dx,destek["z"]+dz,
                         degrees(destek["yaw"])+aci,s,True,.018,(destek["id"],round(y,4)))

    def masa(self, x,z,aci=0,yazi=(),s=1):
        t=self.koy("Yazı masası","desk",x,z,aci,s,bosluk=3)
        if not t:return None
        for k,dx in zip(yazi,(-.52,.52)):
            self.koy_ustune("Yazı masası",t,k,dx*s,0,0,.94*s)
        return t

    def evrak(self):
        gereken=self.eksikler(KAGIT)
        for x,z,d in self._masa+[(9,2,2),(-9,2,-3),(14,-4,-12),(-17,9,13)]:
            if not gereken and ("desk" not in self.istek or self.count["desk"]):break
            self.masa(x,z,d,gereken[:2])
            gereken=self.eksikler(KAGIT)
        if gereken:
            raise ValueError(f"{self.kod} için yazı masası gerekiyor. {gereken}")

    def tamamla(self):
        self.evrak()
        for k in self.istek:
            if self.count[k]:continue
            if k in MEKAN or k in TEKNE or k in BEDEN or k in KAGIT:
                raise ValueError(f"{self.kod} içinde {k} için yer ayrılmalı.")
            for x,z,d in self._bos+[(6,4,14),(-6,-2,-25),(22,-1,-23),(-25,-6,22)]:
                if self.koy("Görev malzemeleri",k,x,z,d,bosluk=4.5):break
            else:
                raise ValueError(f"{self.kod} içine {k} sığmadı.")
        # Aydınlatma direkleri de envanterde yer alır.
        sayi={"day":2,"dawn":3,"sunset":4,"night":6}[self.b.zaman]
        for x,z,d in self._bos+[(8,-6,2),(-5,4,2),(-15,-7,3),(18,0,4),(-24,2,3),(24,-9,2)]:
            if len(self.s["lights"])>=sayi:break
            self.koy("Yol ışıkları","lantern",x,z,d,bosluk=2.1)
        sokaklar(self)
        # Doğal öğelerin grup boyu küçük ekranda yapı girişlerini kapatmayacak şekilde ayarlanır.
        buyuk,kucuk=IKLIM[self.b.ortu]
        self.koru("Kuzey örtüsü",buyuk,6,-31.5,-25,31.5,-14,.72,1.07)
        self.koru("Batı kenarı",buyuk,5,-31.5,-17,-20,25,.68,1.06)
        self.koru("Doğu kenarı",buyuk,5,20,-17,31.5,25,.68,1.06)
        self.koru("Yol çevresi",kucuk,13,-31.2,-25.2,31.2,25.2,.67,1.02)
        return aydinlat(self.b,self.s)
