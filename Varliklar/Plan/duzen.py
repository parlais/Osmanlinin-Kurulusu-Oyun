"""120 sahne için tekrarlanabilir üretim ve dışa aktarım."""
from alan import aydinlat
from bolumler import BOLUMLER
from kara import yol, ova, hisar
from kent import mahalle, meydan, imar
from sahneler import yerlesimler
from su import liman, tahkimat, nehir, deniz

DUZENLER={
    mahalle:"pazar oba",
    meydan:"elci devir saray arsiv ulufe karargah",
    imar:"santiye enkaz onarim vakif",
    yol:"suru gecit kar izci menzil yerlesim sigina multeci kervan vaha",
    ova:"hasat susuzluk dagilma topcu kanat suv birlesme",
    hisar:"abluka top-hatti cekilme teslim uc-kale sur burc",
    nehir:"kopru meric sal tahliye top-kopru",
    tahkimat:"nehir-kale",
    liman:"ticaret gecis kiyi-kale elci-kiyi sazlik gol onarim-liman sahil-ordu kizak tersane hisar-insaat",
    deniz:"donanma geri-donus",
}
SEC={ad: fn for fn,adlar in DUZENLER.items() for ad in adlar.split()}


def yerlesim():
    veri=yerlesimler()
    for b in BOLUMLER:
        if b.duzen=="hazir":
            aydinlat(b,veri["scenes"][b.kod])
        else:
            veri["scenes"][b.kod]=SEC[b.duzen](b)
    return veri
