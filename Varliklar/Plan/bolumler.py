"""Tasarım defterinin dört işini çizim, dekor ve mekân kimlikleriyle eşleştirir."""
from dataclasses import dataclass
from pathlib import Path
from olculer import HERE, BOLUM


def satirlar(kaynak):
    return [row.split("|") for row in Path(kaynak).read_text(encoding="utf8").splitlines()
            if row and not row.startswith("#")]


@dataclass(frozen=True)
class Bolum:
    no: str
    kod: str
    ad: str
    yer: str
    tip: str
    zaman: str
    ortu: str
    odak: str
    duzen: str
    notu: str
    gorevler: tuple
    ek: tuple

    @property
    def varliklar(self):
        return list(dict.fromkeys([self.odak, *[k for _, k in self.gorevler], *self.ek]))

    @property
    def donem(self):
        return self.no.split(".")[0]


def bolumler():
    veriler = satirlar(HERE / "sahne-listesi.txt")
    isler = satirlar(HERE / "gorevler.txt")
    sonuc = []
    for satir, kaynak, gorev in zip(veriler, BOLUM, isler, strict=True):
        no, kod, zaman, ortu, odak, duzen, notu = satir
        numara, tip, yer, hedef, ek = gorev
        if no != numara or no != kaynak[0]:
            raise ValueError(f"Bölüm sırası tutarsız. {no}, {numara}, {kaynak[0]}")
        hedefler = tuple(zip(kaynak[2:], hedef.split(), strict=True))
        sonuc.append(Bolum(no,kod,kaynak[1],yer,tip,zaman,ortu,odak,duzen,notu,hedefler,tuple(ek.split())))
    return sonuc


BOLUMLER = bolumler()
