# Şehir ve görev rehberi

[Kurulum kılavuzu](../../../../../BASLA.md) · [Karakter galerisi](../../../README.md) · [Yerleşim denetimi](../Denetim/README.md)

`Teslim/Gezi.html` tarihî atlası, seferleri ve karakterlerin göründüğü sahneleri aynı haritada gösterir. Şehir, yıl ve durak seçildiğinde ayrıntılı makete, o yerle ilişkili görevlere ve GLB dosyalarına ulaşılır. Bir kişinin bağlantısı galerideki ilgili yerleşimi açar. Haritada şehirlerin enlem ve boylamları, sahnede oyun dünyasının yerel ölçüleri kullanılır.

## Açma

Depo kökünde çalıştır. Yalnız rehberi açmak için ilk komut yeterli. İkinci komut bağlantılı kaynakları da kurar.

```sh
python3 aktar.py --kur --dosya Gezi.html
python3 aktar.py --kur --grup harita temel kadro
```

`Gezi.html` ağ bağlantısına ihtiyaç duymaz. Bağlantıların çalışması için klasör yapısını koru. Rehberdeki oynanış bağlantıları ana oyunun duraklarından alınır. Daha ileri dönemlere ait görevler ve modeller de incelenebilir. Bu dönemlerin tümü oynanabilir durumda değildir.

## Veriler ve sınırlar

- 71 bölgeye ait 190 tarihî görünümde 760 ayrı durak bulunur. Bir durağa farklı yıllardan ulaşılabilir. 338 konum biliniyor, 277 konum yaklaşık, 145 konum temsilî. Bunlar modern coğrafya ve tarihî kayıtlardan yapılan uyarlamalardır. Yaklaşık ve temsilî konumlar dönemin kesin sokak veya parsel sınırlarını göstermez.
- `atlas.mjs` tarihî durakları, `baglar.py` oyundaki menzil ve görev bağlantılarını okur. `derle.py` yerel yükselti verisi ve su yüzeylerini, 11 seferi, 120 sahneyi, 42 karakterin 624 yerleşimini ve galerinin bağlantılarını kontrol eder. 116 görev sahnesinde karakter vardır.
- `harita.js` ve `gezi.js` tarayıcıda çalışır. WebGL gerektirmez. Dosya yolları teslim köküne görelidir.

## Yeniden üretme ve denetleme

Kaynaklar ve üç teslim grubu hazırken depo kökünden çalıştır. Üretim için Python 3.11 veya üzeri ile Node.js gerekir. Tarayıcı sınaması için Python Playwright ve Chromium kurulu olmalı.

```sh
G=Varliklar/Kadro-HD/Uretim/Salon/Gezi
python3 -B "$G/derle.py" . Teslim --sha --dosya Teslim/Gezi-Aday.html
python3 -B "$G/gezi_test.py" Teslim/Gezi-Aday.html ../RehberTesti --tam
```

`--sha` 321 GLB dosyasını kaydedilmiş SHA-256 değerleriyle karşılaştırır. Tarayıcı testi farklı ekran genişliklerinde geçişleri, 1.998 tarihî durak bağlantısını, kişi ve bölüm bağlantılarını denetler. Üretim komutu `--dosya` verilmediğinde doğrudan `Teslim/Gezi.html` yazar. Yeni dağıtımda [paketleri](../../../../../Aktarim/README.md) güncelle.
