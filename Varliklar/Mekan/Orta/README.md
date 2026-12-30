# Ankara yapıları ve üç bölgesel harita

[Codex A01 paftası](Referanslar/A01.png) ve [üretim istemi](paftalar.json) altı modelin renk, malzeme ve siluet kaynağıdır. [Ankara kaydı](../../Tarih/Sehirler/ankara.json) içinde mimarlık çalışmaları, kurum yayınları, şehir planları ve konum dayanakları bulunur. Anıt simgeleri tarihî haritada okunabilecek ölçülere getirilmiştir. `siteSizes` değerleri oyun alanındaki yatay sınırları verir. Yapıların gerçek uzunlukları bu değerlerden çıkarılamaz.

## A01 yapı sırası

| Sıra | Model | Taban sınırı (m) | Üçgen | Yorum |
| --- | --- | ---: | ---: | --- |
| 1 | `ankara-akkale` | 13 × 11 | 5.508 | Kuzeydoğu çıkıntısındaki başburç, iki kısa sur ve kayalık temel. Mazgalların aralığı, konsol ve kaya biçimi temsili. |
| 2 | `ankara-zindan` | 12 × 10 | 7.256 | Güneyde Parmak Kapı, avluda 90° dönüş ve Zindan Kapı. İki gerçek geçit, açık ahşap kanatlar, beşgen burçlar. |
| 3 | `ankara-akkopru` | 4 × 23 | 4.648 | 1222 tarihli geçiş. Ortadaki geniş ve yüksek gözün iki yanında üçer küçük sivri kemer. Tabliye yerel +Z boyunca uzanır. |
| 4 | `ankara-arslan` | 12 × 14 | 13.184 | Arslanhane Camii. Dört sırada altışar ahşap direk, kuzeyde taş portal, doğusunda tek şerefeli tuğla minare. |
| 5 | `ankara-ahi` | 6 × 6 | 4.838 | 1330 tarihli Ahî Şerafeddin Türbesi. Kare taban, sekizgen gövde ve sekiz dilimli kâgir külâh. |
| 6 | `ankara-augustus` | 10 × 15 | 4.368 | Augustus Tapınağı’nın kiliseye uyarlanan gövdesi. Sekiz basamaklı podyum, güneydoğu duvarında üç açık pencere ve arkada apsis. |

[Sülüner’in kale incelemesi](https://open.metu.edu.tr/bitstream/handle/11511/15803/index.pdf) 6.2.2.1.2 bölümünde Parmak Kapı ile Zindan Kapı’nın birbirine dik konumunu ve devşirme taş lento üzerindeki tuğla kemeri açıklar. Model bu nedenle paftadaki önden görünen iki sivri açıklığı değiştirir. Kiremitli burç üstlerinin 1402 biçimi bilinmiyor. Geç dönem saat kulesi eklenmedi.

[Akköprü maddesi](https://islamansiklopedisi.org.tr/akkopru) göz sayısı ve eğime, [Vakıflar Genel Müdürlüğü yayını](https://cdn.vgm.gov.tr/dergi-vakiflar/unescotescillivakifeserleri/vakifsehir-39-sayi.pdf) s. 31 minare ve taşıyıcılara dayanak olur. Kuzey kapısına dışarıdan bakınca doğu solda kalır. Paftaya göre minarenin tarafı buna uygun olarak değiştirildi. [Türbenin konumu](https://dergipark.org.tr/tr/download/article-file/230029), caminin yaklaşık 50 metre kuzeydoğusu tarifi ve yakın yapı iziyle sınırlandı.

**Augustus Tapınağı’nın 1402’deki üst örtüsü belirsizdir.** [Müze yayını](https://muze.gov.tr/s3/MysFileLibrary/Ankara%20Augustus%20Tap%C4%B1na%C4%9F%C4%B1-03643848-fa30-465e-b6f0-5914d6a5571d.pdf) VI. yüzyıl başlarındaki apsis ve üç pencereyi açıklar. Yapının içini görebilmek için üstten kesit alındı. Bu gösterim çatının yıkıldığı yılı veya o sırada yapının kullanımda olduğunu kanıtlamaz. Hacı Bayram Camii ve belirsiz dış sütun dizisi eklenmedi.

## Tarihî coğrafya

[Üç bölgenin](../../Tarih/Sehirler/) toplam 43 yer kaydı, 8 tarih kesiti ve 27 farklı kaynak bağlantısı var. Her dosyada coğrafi noktalar WGS84 enlem ve boylam sırasındadır. Konum güncel yapı izini, yaklaşık yer yakındaki bir ölçülebilir dayanağı, temsili işaret yalnız coğrafi ilişkiyi anlatır. Çizgilerdeki `accuracy: "temsili"` işareti varsayılan yönleri belirtir. Harita üzerinde yürüyüş mesafesi veya tam tarihî yol okunmamalı. `from` ve `to` bir kaydın gösterildiği tarih aralığını belirler. Yapı tarihi gerektiğinde ayrıca notta verilir.

| Bölge | Görev ve kesit | Okuma |
| --- | --- | --- |
| [Karesi ve Çimpe](../../Tarih/Sehirler/cimpe.json) | `karesi` 1348, `bogaz` 1350, `gece-gecisi` 1352, `cimpe` 1353, `trakya` 1357 | [Çimbi maddesi](https://islamansiklopedisi.org.tr/cimbi) ile [Tetik’in saha araştırmasında](https://osmanliarastirmalari.isam.org.tr/dergi/article/download/2/1121/3354) geçen üç konum önerisi aynı tarihte karşılaştırılır. Gelibolu 1354 için ayrı harita bulunur. |
| [Sakarya](../../Tarih/Sehirler/sakarya.json) | `sakarya` 1305, önceki kesit 1304 | [İnalcık’ın sıralaması](https://islamansiklopedisi.org.tr/osman-i) ile [Arıkan ve Çetin’in incelemesi](https://dergipark.org.tr/tr/download/article-file/4686019) birlikte okunur. Akhisar, Absu ve Karaçepüş teşhislerindeki ayrılıklar korunur. |
| [Ankara ve Çubuk](../../Tarih/Sehirler/ankara.json) | `ankara` ve `cubuk` 1402 | [Ankara Savaşı maddesindeki](https://islamansiklopedisi.org.tr/ankara-savasi) Ravlı ve Melikşah bağlantısı şematiktir. Saflar ve kuşatma çemberi için kesin konum verilmez. Kutuören kaydı yalnız çevreyi tanıtır. |

Kıyı ve su çizgileri [© OpenStreetMap katkıcıları, ODbL 1.0](https://www.openstreetmap.org/copyright) verilerinden türetildi. Alanlar ve güncel kalıntılar için kullanılan kayıtlar JSON içindeki `osm`, `osmRefs` ve `method.controls` alanlarından izlenebilir. Çanakkale kıyısında modern iskele çıkıntıları azaltılarak 158 metreye kadar sadeleştirme uygulandı. Saros, Ege ve Marmara yarımadanın güney ucunda birleşen tek su yüzeyi oluşturur. Sakarya’da 132, Çubuk Çayı’nda 81 metrelik sadeleştirmeden sonra kavşaklar ve Akköprü noktası geri kondu. Bunlar harita çizgisinin sadeleştirme eşikleridir. Ortaçağ kıyı ve yatakları için metre cinsinden doğruluk bilinmiyor. 1402’de kale eteğinden geçen Hatip Çayı yalnız temsilî çizildi.

## Denetim

Proje kökünden çalıştırın.

```sh
node Varliklar/Mekan/Orta/dogrula.mjs
python3 Varliklar/Mekan/Orta/gorunum.py
python3 Varliklar/Mekan/Orta/gorunum.py --arka
python3 Varliklar/Mekan/Orta/gorunum.py --duz
```

İlk komut yerel Three.js ile atlas kaynaklarını, sekiz görev eşlemesini, kıyı alanını, akarsu birleşimlerini, model sınırlarını, doku koordinatlarını, üçgen alanlarını ve yeniden üretimi sınar. 2.655 ışınla kemerler, tabliye sürekliliği, kapı girişleri, taşıyıcılar, pencereler ve basamaklar denetlenir. Altı model toplam 39.802 üçgen ve 10 çizim çağrısı kullanır. Doku hariç geometri verisi yaklaşık 3,59 MiB tutar.

İsteğe bağlı görsel denetim Python Playwright ve Chromium ile yerel WebGL modellerini geçici bir tarayıcıda gösterir. Ön, arka ve dokusuz görünüşler `__pycache__` dizinine yazılır. Özgün pafta değişmez.
