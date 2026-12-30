# Rodos planı ve Viyana’daki Widmertor

| Yer | Kanıt | Oyundaki sonuç |
|---|---|---|
| [Rodos, 1522](../Sehirler/rodos.json) | Altı kilise ve dört savunma yapısıyla ölçülen kent planı | Konumlar korundu. On dayanakla hesaplanan hata 10,2 m. Dört ek noktadaki fark 9,3–23,9 m. |
| [Viyana, 1529](../Sehirler/viyana.json) | Kapı temellerinin tarifi, güncel saray geçidi ve yayımlanmış toplam genişlik | Kapı 63,4 m güneydoğuya taşındı. Giriş yolu, Kohlmarkt bağlantısı ve sur buna uyarlandı. Toplam en 26 m oldu. |

## Rodos

Furkan Evliyaoğlu’nun [Osmanlı Döneminde Rodos Kentindeki Camiler ve Mahalleler Üzerine Bir İnceleme](https://doi.org/10.26650/artsanat.2022.17.931448) başlıklı makalesinde (*Art-Sanat*, 17, 2022, s. 131–155) **s. 143, G. 13** esas alındı. Evliyaoğlu bu haritayı 2021’de Albert Gabriel’in *La Cité de Rhodes, MCCCX–MDXXII, Architecture civile et religieuse* adlı çalışmasındaki plandan işlemiş (Paris, 1923, s. 3). Harita, fetihten sonra cami veya mescide çevrilen yapıları kırmızı gösterir. Sonraki adlar yalnızca yapıların kimliğini doğrulamak için kullanıldı. 1522 oyundaki karşılaştırma yılıdır. Del Carretto burcu daha erken tarihli 1482 görünümünde bulunmaz.

[Kaynak PDF](https://dergipark.org.tr/tr/download/article-file/1746262) içinde 13. sayfadaki ikinci gömülü görüntü (nesne 47) 1299 × 919 pikseldir. Özgün resim `pdfimages -png -f 13 -l 13 donusum.pdf d13` ile çıkarıldığında `d13-001.png` adını alır. Ölçülerin başlangıcı bu görüntünün kırpılmamış sol üst köşesidir. X sağa, Y aşağı artar. PDF’nin SHA-256 özeti `6ca4e6d879a2bfef54d3e2636c8094de3ebc31a30ddecfb7499ada411cc25e96`. Görüntü depoya eklenmedi.

Kilisenin işaretli gövde merkezi, kulenin kare ya da dairesel çekirdeği büyütülmüş görüntüden gözle okundu. Modern eşler için [Rodos Belediyesi’nin anıt rehberi](https://site.rhodes.gr/tourist-guide/religious-monuments) ve [G. Ntellas’ın çalışması](https://www.fethipasavakfi.com/publications/volume-2/writer/6-giorgos-ntellas-digital-edition.pdf) incelendi. WGS84 karşılıkları OpenStreetMap’teki yapıların sınır kutularının merkezleri olup [şehir kaydında](../Sehirler/rodos.json) `registration.anchors` alanında aynı sırada yer alır. İki Agia Triada ayrı yapılardır.

| Dayanak | X, Y (px) | OSM | Sapma (m) | Dışarıda (m) |
|---|---:|---|---:|---:|
| Naillac Kulesi | 822, 119 | [266509202](https://www.openstreetmap.org/way/266509202) | 4,11 | 6,63 |
| Aziz Pavlus burcu, yuvarlak kule | 715, 116 | [207075733](https://www.openstreetmap.org/way/207075733) | 3,83 | 5,65 |
| Panagia tou Kastrou, Enderun | 670, 254 | [157523943](https://www.openstreetmap.org/way/157523943) | 4,53 | 5,41 |
| Agia Triada, Hanzade | 520, 250 | [243568811](https://www.openstreetmap.org/way/243568811) | 6,50 | 8,10 |
| Agios Georgios, Hurmalı | 328, 362 | [284610443](https://www.openstreetmap.org/way/284610443) | 3,23 | 4,87 |
| İspanya Kulesi | 305, 571 | [287491547](https://www.openstreetmap.org/way/287491547) | 13,94 | 25,61 |
| Agia Triada, Dolaplı | 819, 627 | [272987624](https://www.openstreetmap.org/way/272987624) | 7,46 | 9,61 |
| Agia Ekaterini, İlk Mihrap | 862, 642 | [283080436](https://www.openstreetmap.org/way/283080436) | 5,04 | 6,82 |
| Agia Kyriaki, Boruzan | 621, 660 | [272786046](https://www.openstreetmap.org/way/272786046) | 18,10 | 23,82 |
| Del Carretto burcu, yuvarlak çekirdek | 1039, 612 | [266510462](https://www.openstreetmap.org/way/266510462) | 18,02 | 31,13 |

[checkPlan](../esleme.mjs) iki boyutlu afin dönüşümü en küçük karelerle çözer. Hata hesabında kent merkezi çevresinde enlem derecesi için 110.967 m, boylam derecesi için 89.654 m alındı. **Sapma** on noktanın birlikte hesaplandığı uyumu, **Dışarıda** her seferinde o satır çıkarılarak kalan dokuz noktadan yapılan tahminin hatasını gösterir. Karesel ortalama hatalar sırasıyla **10,16 m ve 15,89 m**. Planın güneydoğu ucunda dışarıda bırakılan Del Carretto burcunda hata 31,13 m’ye ulaşıyor.

```text
enlem  ≈ 36.447956776224 − 0.000000469299 X − 0.000010269876 Y
boylam ≈ 28.218814878918 + 0.000013085303 X − 0.000000428365 Y
```

### Dönüşümün dışında tutulan dört ölçü

İlk iki satır doğrudan güncel yapı konumlarıyla, son iki satır oyundaki mevcut yaklaşık işaretlerle karşılaştırıldı. Koordinat sırası enlem, boylamdır.

| Yer | X, Y (px) | Plandan kestirim | Karşılaştırılan konum | Fark |
|---|---:|---|---|---:|
| [Aziz Markos, Sadri Çelebi](https://www.openstreetmap.org/node/2896975303) | 316, 322 | 36.4445016, 28.2228119 | 36.4445019, 28.2230446 | 20,9 m |
| [Agia Paraskevi, Takyeci](https://www.openstreetmap.org/way/272786042) | 406, 437 | 36.4432783, 28.2239403 | 36.4431962, 28.2239615 | 9,3 m |
| Melek Kulesi, `melek` | 1091, 131 | 36.4460994, 28.2330348 | 36.4460460, 28.2327770 | 23,9 m |
| Kızıl Kapı, `yuhanna` | 746, 753 | 36.4398735, 28.2282540 | 36.4400170, 28.2284320 | 22,5 m |

[Melek Kulesi’nin modern çizgisi](https://www.openstreetmap.org/way/165571290) yaklaşık 145 m’lik mendirek kesimini de içerir. Bu nedenle plandaki yuvarlak uç, oyunda kuleye verilen konumla karşılaştırıldı. Kızıl Kapı’da güney surundaki açıklık ile çok aşamalı geçidin merkezi farklı olabilir. Farkların büyüklüğü ve çizimin yerel bozulması, mevcut konumları değiştirmeyi desteklemiyor. Bu yüzden `registration.points` boş bırakıldı.

## Viyana

[Wien Geschichte Wiki](https://www.geschichtewiki.wien.gv.at/Widmertor), Widmertor’un temel ve yan duvar izlerini Heldenplatz ile In der Burg arasındaki üçlü geçide yerleştiriyor. Heike Krause’nin [tezinin 5.1 bölümündeki çalışması](https://macau.uni-kiel.de/servlets/MCRFileNodeServlet/macau_derivate_00002516/Krause_Dissertation_Stadtbefestigung_Wien.pdf) (*Die mittelalterliche Stadtmauer von Wien*, 2013, basılı s. 84–86) bu bağlantıyı kazı bulgularıyla açıklıyor. Meldeman’ın kuşatma panoramasındaki perspektif ve eldeki planların tarih farkı nedeniyle kentin tamamına bir afin dönüşüm uygulanmadı.

* [Orta geçişin](https://www.openstreetmap.org/way/237726306) Heldenplatz ucu 48.2069435, 16.3648992 ve avlu ucu 48.2070713, 16.3651182. Bu iki ucun orta noktası **48.2070074, 16.3650087**. Eski işaret 48.20737, 16.36435 konumundaydı. Ortaçağ kemerinin tam merkezi bilinmediğinden güven düzeyi yaklaşık kaldı.
* Kapının önü Heldenplatz’a bakar. [Yerel düzlemde](../takvim.mjs) orta noktadan Heldenplatz ucuna giden vektörün `atan2(x, z)` açısı −0,853 radyandır. Sur ve eski kale girişi kapının merkezinde birleşir. [Kohlmarkt yönünden gelen yol](https://www.openstreetmap.org/way/237726307) avlu ucunda [eski kale yönüne](https://www.openstreetmap.org/way/37675404) ayrılır. Sonraki dönemlere ait bugünkü geçitler yalnızca konum ve yön için kullanıldı.
* Belediye kaydındaki 26 m, kapının iki yan kanadıyla birlikte toplam genişliğidir. [Maketin](../../Mekan/Kiyi/README.md) 14 m derinliği ve 18 m yükseklik sınırı temsili. Stubentor’un yaklaşık 11,5 × 11,5 m ölçüsü yalnızca kuleyi kapsadığından iki yandaki sur parçalarıyla birlikte modellenen yapıya uygulanmadı.

Konum verileri © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), ODbL 1.0. Harita sorguları 30 Aralık 2026’da Overpass üzerinden yapıldı.
