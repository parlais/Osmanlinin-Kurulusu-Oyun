# Tarihî atlas

[Atlası aç](../Sehirler.html#h=istanbul&y=1453) · [Seferler](Seferler/README.md) · [Gerçek ölçekte maket](Maket/README.md) · [Arazi](Kabarti/README.md) · [Mahalleler](Semt/README.md) · [Geziler](Gezi/README.md) · [Atıf ve lisanslar](ATIF.txt)

[Şehir ve alan kayıtları](Sehirler/) 71 coğrafyada 188 tarih kesiti içerir. Ankara ve Vidin’in iki ek yakın planıyla 190 yerel görünüm vardır. [11 sefer haritası](../Sehirler.html#h=seferler&y=1520) 120 bölümü bu görünümlere bağlar. Bu kapsam, oyunda oynanabilen bölüm sayısını belirtmez.

## Haritada dene

- [Ankara, 1402](../Sehirler.html#h=ankara&y=1402) ile [kale yakın planını](../Sehirler.html#h=ankara&y=1402&inset=1&maket=1) karşılaştır. Ana haritada Çubuk Ovası, yakın planda kale çevresi okunur.
- [İstanbul kuşatmasındaki zinciri](../Sehirler.html#h=istanbul&y=1453&maket=1&spot=zincir&gaze=1) bul. [Fetih sonrası](../Sehirler.html#h=istanbul&y=1453.5&maket=1&spot=atmeydani&gaze=1) görünümde zincir kalkar ve Hipodrom, Atmeydanı adıyla açılır.
- [Süleymaniye inşaatı, 1550](../Sehirler.html#h=istanbul&y=1550&maket=1&spot=suleyman-insa&gaze=1) ile [1557 kesitini](../Sehirler.html#h=istanbul&y=1557&maket=1&spot=suleyman&gaze=1) karşılaştır. Her kayıtta tarih, ölçü ve konumun dayanağını ayrı değerlendir.

## Konum nasıl okunur?

760 yer kaydının her biri kendi döneminde bir yapı, alan veya odak gösterir. Aynı yapının evreleri ayrı kaydedilebilir. [Takvim](takvim.mjs) `from` yılını dahil eder, `to` yılını dışarıda bırakır. `1453.5` gibi değerler aynı yılın farklı kesitlerini ayırır. Yerler [WGS84](takvim.mjs) enlem ve boylamıyla saklanır. Yerel uzaklıklar yatay düzlemde, sefer haritasında küre üzerinde hesaplanır.

| `accuracy` | Kayıt | Ne biliniyor? |
| --- | ---: | --- |
| `konum` | 338 | Yapının veya dayanağın yeri saptanabilir. Eski görünüşü, işlevi ve boyutları ayrıca kanıt gerektirir. |
| `yaklaşık` | 277 | Kaynaklar çevreyi ya da olası yeri işaret eder. Noktanın belirsizliği yer notunda açıklanır. |
| `temsili` | 145 | İşaret olayın, yapı türünün veya bir alanın okunmasına yardımcı olur. Kesin parsel ve savaş hattı çıkarılamaz. |

409 çizginin 208’i yol ve özel bağlantı, 134’ü sur, 67’si akarsu kaydıdır. Su alanları ayrıca tutulur. Bir noktanın veya çizginin `sources` anahtarlarını aynı dosyanın kaynak listesinde ara. Örneğin [Gümülcine](Sehirler/gumulcine.json) kaydında 1383’teki sur dışı gelişme imaret ve camiyle desteklenir. Bugünkü bir sokaktan alınan doğrultu temsilîdir. [Çimpe](Sehirler/cimpe.json) için olası yerler birlikte gösterilir.

## Planların denetlenmesi

[11 coğrafyaya ait 13 planda](Esleme/) 107 dayanak noktasının görüntüdeki yeri ile coğrafi konumu eşleştirildi. [Eşleme kodu](esleme.mjs) altı parametreli afin dönüşümü en küçük karelerle hesaplar. RMS, dayanaklardaki uzaklık hatalarının karelerinin ortalamasının kareköküdür. Her dayanak bir kez dışarıda bırakılarak kestirim hatası da hesaplanır. [Karacahisar’da](Sehirler/karacahisar.json) iki değer yaklaşık 4,8 ve 7,8 m, [Selanik’te](Sehirler/selanik.json) 17,0 ve 28,4 m’dir. Bu değerler plan uyumunu anlatır. Her yapının konum hatasını vermez.

`registration` veya `registrations` içindeki `points` yalnız ölçümden aktarılan yerleri gösterir. Boşsa eşleştirme denetim amaçlıdır. Birden fazla plan aynı noktayı ölçüyorsa kestirimlerin ortalaması kullanılır. Yorumla çizilmiş bir kıyı, temsili sokak veya kaynak resimlerin tümü için bu hesap yapılmadı. Yöntem notları [Anadolu](Esleme/Anadolu.md), [Rumeli](Esleme/Rumeli.md), [Marmara](Esleme/Marmara.md), [kıyılar](Esleme/Kiyi.md), [doğu kentleri](Esleme/Dogu.md) ve [diğer bölge dosyalarında](Esleme/) bulunur.

## Veri ve denetim

- [200 güncel yapı izi](izler.json) ve konum verileri © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [İzlerin hazırlanışı](izler.py) ve kaynak kimlikleri denetlenebilir. Sonraki onarımlar ve ekler güncel izi değiştirmiş olabilir.
- Güncel arazi [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) üzerinden USGS ve NOAA verilerini kullanır. Bölgesel kıyı ve iç sular için [Natural Earth, world-atlas ve lisans bilgileri](Seferler/README.md) geçerlidir.
- Depo kökünden `node Varliklar/Tarih/dogrula.mjs` çalıştır. Denetim dönemleri, yerleri, plan hesaplarını, yapı izlerini ve 120 sahne bağını çevrimdışı sınar. Yerel dosyalardaki 795 farklı kaynak adresinin biçimi ve kayıtlarla ilişkisi denetlenir. Bağlantıların erişilebilirliği için ağ isteği yapılmaz.
