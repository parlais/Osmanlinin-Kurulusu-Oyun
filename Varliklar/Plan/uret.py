"""Düzenleri, güncel envanteri ve bağımsız denetçiyi yeniden oluştur."""
import argparse
import json
from pathlib import Path

from duzen import yerlesim
from envanter import plan
from olculer import HERE


def metin(nesne):
    return json.dumps(nesne,ensure_ascii=False,separators=(",",":"),allow_nan=False)


def yaz(ad,veri):
    yol = HERE/ad
    if yol.exists() and yol.read_text(encoding="utf8")==veri:
        return
    gecici = yol.with_suffix(yol.suffix+".tmp")
    gecici.write_text(veri,encoding="utf8")
    gecici.replace(yol)


def sahne_metni(s):
    # Her şehir ayrı satırda. Bir kasabanın düzenlendiği sürümde diğer 119'u değişmez.
    ana = metin({k:v for k,v in s.items() if k!="scenes"})[:-1]
    hedef = ",\n".join(metin(k)+":"+metin(v) for k,v in s["scenes"].items())
    return ana+',\n"scenes":{\n'+hedef+'\n}}\n'


def plan_metni(p):
    sabit = metin({k:v for k,v in p.items() if k not in ("assets","missions")})[:-1]
    kayitlar = [',\n"'+k+'":[\n'+",\n".join(metin(v) for v in p[k])+"\n]" for k in ("assets","missions")]
    return sabit+"".join(kayitlar)+"\n}\n"


def denetci(p,s):
    sablon = (HERE/"denetci.tpl").read_text(encoding="utf8")
    icerik = metin({"inventory":p,"layout":s}).replace("<","\\u003c")
    return sablon.replace("<!--VERI-->",icerik)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--envanter",action="store_true",help="Mevcut yerleşimi koru, varlık dosyalarının durumunu yenile.")
    args = ap.parse_args()
    s = json.loads((HERE/"yerlesim.json").read_text(encoding="utf8")) if args.envanter else yerlesim()
    p = plan(s)
    if not args.envanter:
        yaz("yerlesim.json",sahne_metni(s))
    yaz("plan.json",plan_metni(p))
    if (HERE/"denetci.tpl").exists():
        yaz("Yerlesim.html",denetci(p,s))
    n = sum(len(v["placements"]) for v in s["scenes"].values())
    print(len(s["scenes"]),"sahne,",n,"konum,",len(p["assets"]),"varlık.")
    print("Envanter",p["production"]["states"])


if __name__=="__main__":
    main()
