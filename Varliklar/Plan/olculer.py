"""Model anahtarı, yerleşim zarfı (metre), dönem ve üretim sırası."""
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = ROOT / "Kaynak/plan"


def oku(dosya):
    return [line.split("|") for line in (DATA / dosya).read_text(encoding="utf8").splitlines()]


YAPILAR = oku("yapilar.txt")
KADRO = oku("kadro.txt")
DONEM = oku("donemler.txt")
BOLUM = oku("bolumler.txt")
# İlk 18 anahtar yapilar.txt sırasıyla eşleştirilir. Pafta başına altı çalışma.
MEKAN = {
    "market": (8, 6), "barn": (7, 6), "drill": (9, 7), "forge": (7, 6),
    "inn": (12, 10), "mill": (8, 7), "stable": (9, 6), "watchtower": (5, 5),
    "bazaar": (12, 9), "imaret": (10, 8), "loom": (7, 6), "school": (12, 10),
    "dock": (8, 10), "fort": (12, 8), "shipyard": (12, 12), "library": (9, 8),
    "foundry": (10, 8), "aqueduct": (12, 3), "house": (6, 5), "house-bursa": (7, 6),
    "house-iznik": (6, 5), "wall": (8, 2), "tower": (4, 4), "gate": (10, 4),
    "tent": (7, 6), "bridge": (5, 10), "well": (3, 3), "mosque": (10, 9),
    "bath": (9, 7), "fountain": (4, 3), "town": (8, 7), "pass": (10, 5),
    "camp": (9, 7), "bakery": (6, 5), "warehouse": (8, 6), "house-izmit": (6, 5),
    "bursa-citadel": (12, 8), "iznik-gate": (10, 4), "izmit-castle": (12, 8),
    "edirne-bridge": (5, 10), "rumeli-fort": (12, 8), "theodosian-gate": (10, 4),
    "hagia-sophia": (13, 10), "galata": (5, 5), "green-imaret": (10, 8),
    "cairo-house": (7, 6), "suleymaniye": (14, 12), "vienna-house": (7, 6)
}
TARIHI = {
    "bursa-citadel":{"bursa-abluka","bursa-teslim","bursa"},
    "iznik-gate":{"iznik-teslim","iznik"}, "izmit-castle":{"izmit"}, "edirne-bridge":{"edirne"},
    "rumeli-fort":{"rumeli-hisari"}, "theodosian-gate":{"istanbul-1422","istanbul-1453"},
    "hagia-sophia":{"istanbul-1422","istanbul-1453"}, "galata":{"halic","istanbul-iase"},
    "green-imaret":{"bursa-imar","bursa-culus"}, "cairo-house":{"kahire"},
    "suleymaniye":{"suleymaniye","kanuni-mirasi"}, "vienna-house":{"viyana"}
}
KOPRU = {"bridge", "edirne-bridge"}
KAPI = {"gate", "pass", "iznik-gate", "theodosian-gate"}
MEKAN_ADI = [
    "Kır evi", "Bursa evi", "İznik evi", "Sur parçası", "Burç", "Şehir kapısı",
    "Oba çadırı", "Ahşap köprü", "Kuyu", "Mahalle mescidi", "Hamam", "Çeşme",
    "Bey otağı", "Geçit kapısı", "Ordugâh", "Fırın", "Liman deposu", "İzmit evi",
    "Bursa iç kalesi", "İznik kapısı", "İzmit liman hisarı", "Edirne taş köprüsü", "Rumeli Hisarı",
    "Theodosius sur kapısı", "Ayasofya · 1453 öncesi", "Galata Kulesi", "Bursa Yeşil İmaret",
    "Kahire avlu evi", "Süleymaniye Camii", "Viyana evi"
]
KISILER = (
    "mihal akca konur nilufer davud suleyman-pasa lala-sahin evrenos timurtas "
    "candarli-ali bayezid-pasa haci-ivaz turahan candarli-halil zaganos ali-kuscu "
    "gedik-ahmed kemal-reis piri-reis hadim-sinan idris barbaros hurrem mimar-sinan "
    "ayse ali selma sinan eleni yusuf marko zehra ester niko meryem hasan"
).split()
FIGUR = {"archer": "Okçu", "guard": "Muhafız", "porter": "Hamal",
         "student": "Öğrenci", "farmer": "Çiftçi", "sailor": "Denizci"}
SILAHLILAR = set("mihal akca konur suleyman-pasa lala-sahin evrenos timurtas turahan "
                 "zaganos gedik-ahmed kemal-reis hadim-sinan barbaros archer guard".split())
# En büyük boy, modelin bütün aksesuarları ve ayaklarıyla birlikte boş tutulur.
BEDEN = {k: ((1.8, 1.8) if k in SILAHLILAR else (1.3, 1.3)) for k in KISILER + list(FIGUR)}
ESYA = {
    "barrel": ("Fıçı", 0.75, 0.75), "sacks": ("Tahıl çuvalları", 1.5, 1.1),
    "basket": ("Sepet", 0.65, 0.65), "crate": ("Sandık", 1, 0.7),
    "cloth": ("Kumaş topları", 1.2, 0.8), "amphora": ("Testi", 0.6, 0.6),
    "anvil": ("Örs", 1.05, 0.65), "loom-frame": ("Dokuma tezgâhı", 2.2, 1.6),
    "books": ("Kitaplar", 0.7, 0.45), "bench": ("Seki", 1.8, 0.55),
    "lantern": ("Fener", 0.35, 0.35), "stall": ("Tezgâh", 3.5, 2.4),
    "wagon": ("Erzak arabası", 2.2, 4), "cart": ("El arabası", 1.7, 3.2),
    "boat": ("Kıyı kayığı", 2.6, 7), "rope": ("Halat", 0.65, 0.65),
    "anchor": ("Çapa", 1.15, 0.7), "horse": ("At", 1, 2.7),
    "flag": ("Sancak", 1.35, 0.60), "rug": ("Kilim", 2.5, 1.7),
    "fire": ("Ocak", 1.3, 1.3), "shield": ("Kalkan", 0.8, 0.35),
    "spear": ("Mızrak", 0.25, 0.25), "bow": ("Yay", 0.65, 0.3),
    "oak": ("Meşe", 5.5, 5.5), "pine": ("Çam", 3.8, 3.8),
    "cypress": ("Servi", 1.9, 1.9), "rock": ("Kaya", 2.2, 1.8),
    "wheat": ("Başaklar", 3, 3), "bush": ("Çalı", 1.5, 1.5),
    "hay": ("Kuru ot", 1.5, 1), "haystack": ("Saman yığını", 2.6, 2.6)
}
# Bu paftalardaki araçlar görevlere özgü sahne nesneleridir.
EKLER = {
    "galley": ("Kadırga", 4, 16), "cog": ("Yük gemisi", 5, 12),
    "raft": ("Sal", 3, 5), "gangway": ("İniş rampası", 2, 5),
    "chain": ("Liman zinciri", 5, .7), "slipway": ("Gemi kızağı", 4, 8),
    "bombard": ("Kuşatma topu", 2.5, 6), "cannon": ("Sahra topu", 2, 3.2),
    "cannonballs": ("Gülleler", 1.5, 1.5), "mantlet": ("Siper", 2, 1.5),
    "ladder": ("Kuşatma merdiveni", 1.1, 2.6), "siege-tower": ("Kuşatma kulesi", 4.1, 7.55),
    "desk": ("Yazı masası", 2.2, 1.1), "ledger": ("Hesap defteri", .65, .5),
    "map": ("Harita", .9, .7), "scroll": ("Ferman", .5, .35),
    "seal": ("Mühür", .2, .2), "chest": ("Hazine sandığı", 1.1, .65),
    "camel": ("Deve", 1.1, 3.2), "ox": ("Öküz", 1.15, 2.6),
    "sheep": ("Koyun", .7, 1.3), "waterskin": ("Kırba", .6, .45),
    "stretcher": ("Sedye", 1, 2.3), "saddle": ("Eyer", .85, .8),
    "cut-stone": ("Kesme taş", 1.5, 1), "timber": ("Kereste", 1.4, 3),
    "crane": ("Ahşap vinç", 3.2, 3.2), "scaffold": ("Yapı iskelesi", 4, 1.8),
    "rubble": ("Molozlar", 2, 1.3), "trough": ("Yalak", 1.8, .7),
    "palm": ("Hurma", 4, 4), "olive": ("Zeytin", 4, 4),
    "reed": ("Kamış", 1.7, 1.7), "snow-pine": ("Karlı çam", 4, 4),
    "boulder": ("Kaya kütlesi", 4, 3), "dune": ("Kumul", 5, 3)
}
ESYA.update(EKLER)
CEVRE = {"oak", "pine", "cypress", "rock", "wheat", "bush", "haystack", "palm", "olive", "reed", "snow-pine", "boulder", "dune"}
BIRLIK = {"guard", "archer", "horse"}
TEKNE = {"boat", "galley", "cog", "raft"}
BOYUT = {**MEKAN, **BEDEN, **{k: (w, d) for k, (_, w, d) in ESYA.items()}}
AD = {
    **dict(zip(MEKAN, [r[0] for r in YAPILAR] + MEKAN_ADI)),
    **dict(zip(KISILER, [r[0] for r in KADRO])), **FIGUR, **{k: v[0] for k, v in ESYA.items()}
}
