# Sefer haritaları

[İlk dönem](../../Sehirler.html#h=seferler&y=1280) · [Fetret Devri](../../Sehirler.html#h=seferler&y=1402) · [Kanuni dönemi](../../Sehirler.html#h=seferler&y=1520) · [Atlas](../README.md)

1280–1566 arası 11 dönem haritasında 108 durak vardır. [Bölüm planındaki](../../Plan/plan.json) 120 bölüm, zaman ve konumu belirli 128 bağlantıyla yerel haritalara açılır. Aynı dönemin aynı merkezde geçen bölümleri tek durak altında toplanabilir. Sekiz bölümün ikişer merkezi vardır. Örneğin [9.06’daki Şam](../../Sehirler.html#h=seferler&y=1512&spot=s9-sam) ve [Arîş](../../Sehirler.html#h=seferler&y=1512&spot=s9-aris) durakları aynı dönem haritasında bulunur. Yerel karşılıkları [1516 Şam](../../Sehirler.html#h=sam&y=1516&spot=emevi) ve [1517 Arîş](../../Sehirler.html#h=aris&y=1517&spot=kuyu) kesitleridir.

## Okuma ve bağlantılar

- Harita yılı dönemin başlangıcıdır. İşaretler bölüm sırasını izler. Kaynaklarda bilinmeyen askerî güzergâhlar çizilmez. Yüzey renkleri, genişletilmiş yapı simgeleri ve akarsular siyasî hâkimiyet veya orduların kapladığı alanı göstermez.
- [menzil.mjs](menzil.mjs) içindeki `campaigns(cities, plan)`, [takvimdeki](../takvim.mjs) ana odakları ve ikinci merkezleri birleştirir. `missionRoute(book, plan.missions, '9.06', 'harita')` ilk yerel odağı, `'sefer'` bölgesel durağı verir. Bütün karşılıklar `book.links.sina` içinde bulunur. `returnStop` geri dönüşte seçilen yer ve bölüme öncelik verir.
- Duraklar, yerel dosyalardaki kanıt düzeyiyle kaynak anahtarlarını devralır. Aynı yere ait farklı kesitler için seçilen bölümün yerel yılını ve açıklamasını kontrol et. [TDV İslâm Ansiklopedisi](https://islamansiklopedisi.org.tr/) maddeleri ve ilgili şehir kaynakları dönem listesinde birlikte görünür.

## Coğrafya ve atıflar

Çevrimdışı dağıtım için [coğrafi veri ve lisans metnini](../ATIF.txt) haritalarla birlikte sakla.

[İzdüşüm](cografya.mjs) küresel azimutal eş uzaklıktır. Dönem haritasının merkezinden diğer noktalara uzaklığı korur. İki durak arası ölçüm enlem ve boylamdan, 6.371.008,8 m ortalama yarıçapla büyük daire üzerinde yapılır. Yol uzunluğu ve yürüyüş süresi bu değerden çıkarılamaz.

- [Bölge verisindeki](bolge.json) kıyılar [Natural Earth 1:10.000.000 kara katmanının](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/) 4.1.0 sürümünden, [world-atlas](https://github.com/topojson/world-atlas) 2.0.2 aracılığıyla alındı. [Hazırlama kodu](cografya.py) kıyıları sadeleştirir ve 5°’lik alanlara böler. Natural Earth verileri kamu malıdır. Dağıtımda [Michael Bostock telif ve izin metnini](world-atlas-LICENSE) koru.
- [İç sularda](sular.json) 28 göl parçası ve 56 akarsu kaydı bulunur. Aynı ad birden fazla kayıtta görülebilir. [Seçim kodu](sular.py) [Natural Earth 5.1.2](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson) verilerini © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) kayıtlarıyla tamamlar. Modern kanal ve baraj gölleri seçilmedi. Kıyılar ve yataklar çağdaş veriye dayanır.
- [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) yüksekliklerinde GMTED2010 ve SRTM için USGS, ETOPO1 için NOAA kaynak gösterilir. 1/20° aralıklı bölge verisi 24 m basamaklarla saklanır. Her dönem için 241 × 241 örnekli bir görünüm hesaplanır. [Yerel maketler](../Kabarti/README.md) ayrı ızgaralar kullanır.

Depo kökünden `node Varliklar/Tarih/Seferler/dogrula.mjs` çalıştır. Test çevrimdışı olarak 128 ileri ve geri bağlantıyı, 517 mesafe çiftini, bölge ızgaralarını, iç suları ve iki yakın planı denetler.
