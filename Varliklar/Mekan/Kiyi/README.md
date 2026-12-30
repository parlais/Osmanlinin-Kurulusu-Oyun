# Rodos, Malta, Viyana ve Sofya

Dört özgün Codex paftası, 24 Three.js modeli ve 25 tarihî yer bağlantısı. Sofya’daki iki geçit aynı modeli kullanır. Rodos’ta teslim sonrası için mevcut katedral de yerini korur. [Çizim istemleri](istemler.json) ile [özgün PNG’ler](Referanslar/) burada saklanır. Her pafta üst soldan başlayarak üçerli iki sıra halinde okunur.

Modeller [ortak mimari dokuyu](../Referans/Doku.png), ayrı yüz renklerini ve sabit tohumlu taş, sıva, kiremit, metal, ahşap ve kumaş ayrıntılarını kullanır. Y yukarı, +Z ana yaklaşım yönüdür. [Katalog](../tarih.mjs) çizimi ve paftadaki yeri, [üretici](modeller.mjs) yerel geometriyi, [ölçek kuralları](olcek.mjs) şehir maketindeki zarfı belirler. Kulelerin yüksek katları, mazgallar, armalar, tezgâhlar ve kuşatma hasarı oyun için yorumlandı.

## Maketteki ölçüler

Ölçüler yerel en × derinlik × yükseklik olarak metre cinsinden verilmiştir. Tabloda şehir görünümüne uygulanmış değerler bir ondalığa yuvarlanır. Yöntem yatay boyuta ilişkindir. **Yayın** bir kaynaktaki yaklaşık ölçüye, **İz** bugünkü yapı izini çevreleyen dikdörtgene, **Temsil** oyun için hesaplanan tahmine dayanır. Üç makette yayımlanmış ölçü, dört makette zemin izi, 17 makette temsili ölçü kullanıldı. Yüksekliklerde `cap` görsel üst sınırdır. Tarihî yapının ölçüldüğü anlamına gelmez.

| Pafta ve sıra | Model | Yapı | Maket ölçüsü (m) | Yöntem | Üçgen |
|---|---|---|---:|---|---:|
| C01 · 1 | `rhodes-naillac` | Rodos · Naillac Kulesi | 17,5 × 33 × 46 | Temsil | 6.988 |
| C01 · 2 | `rhodes-angel` | Rodos · Melek Kulesi | 18 × 24 × 17 | Temsil | 4.892 |
| C01 · 3 | `rhodes-john-gate` | Rodos · Aziz Yahya Kapısı | 33 × 20 × 15 | Temsil | 6.066 |
| C01 · 4 | `rhodes-catherine-gate` | Rodos · Azize Katerina Kapısı | 17 × 6 × 12 | Temsil | 2.762 |
| C01 · 5 | `rhodes-hospice` | Rodos · Azize Katerina Misafirhanesi | 28 × 18,2 × 13 | İz | 4.980 |
| C01 · 6 | `rhodes-borgo` | Rodos · Santa Maria del Borgo | 14 × 30 × 18 | Yayın | 8.477 |
| C02 · 1 | `rhodes-mills` | Rodos · Değirmenler Mendireği | 11 × 53 × 17 | Temsil | 5.890 |
| C02 · 2 | `rhodes-hospital-site` | Rodos · Büyük Hastane İnşaatı | 65,1 × 106 × 20 | İz | 9.546 |
| C02 · 3 | `malta-elmo-ruin` | Malta · Kuşatma Sonunda Saint Elmo | 139,5 × 154 × 23 | Temsil | 5.788 |
| C02 · 4 | `malta-lawrenz` | Birgu · San Lawrenz Kilisesi | 15 × 25 × 14 | Temsil | 4.657 |
| C02 · 5 | `malta-postmill` | Senglea · Değirmenler Tepesi | 14 × 12 × 15 | Temsil | 3.342 |
| C02 · 6 | `malta-guiral` | Birgu · De Guiral Bataryası | 19 × 7,5 × 3,5 | Temsil | 7.034 |
| C03 · 1 | `vienna-stuben-gate` | Viyana · Stubentor | 23 × 11 × 23 | Temsil | 3.786 |
| C03 · 2 | `vienna-widmer-gate` | Viyana · Widmertor | 26 × 14 × 18 | Yayın | 4.632 |
| C03 · 3 | `vienna-roter-gate` | Viyana · Kızıl Kule | 9 × 19 × 28 | Temsil | 4.664 |
| C03 · 4 | `vienna-maria` | Viyana · Kıyıdaki Meryem Kilisesi | 20 × 65 × 56 | Yayın | 11.279 |
| C03 · 5 | `vienna-minoriten` | Viyana · Minoritenkirche | 43,9 × 54,1 × 43 | İz | 9.704 |
| C03 · 6 | `vienna-hoher` | Viyana · Hoher Markt | 22 × 15 × 8 | Temsil | 5.917 |
| C04 · 1 | `sofia-west-gate` | Sofya · Batı Kapısı | 30,5 × 14 × 13 | Temsil | 7.632 |
| C04 · 2 | `sofia-cardo-gate` | Sofya · Kuzey ve Güney Geçitleri | 18 × 6,4 × 9 | Temsil | 2.354 |
| C04 · 3 | `sofia-triangle` | Sofya · Üçgen Kule | 17 × 10 × 11 | Temsil | 4.314 |
| C04 · 4 | `sofia-round` | Sofya · Kuzeydoğu Köşe Kulesi | 22 × 16 × 15 | Temsil | 4.892 |
| C04 · 5 | `sofia-petka` | Sofya · Semerciler Azize Petka Kilisesi | 8,5 × 12 × 4,6 | İz | 2.375 |
| C04 · 6 | `vienna-neuer` | Viyana · Neuer Markt | 21 × 14 × 5,7 | Temsil | 7.000 |

## Dönem ve konum kararları

### [C01](Referanslar/C01.png) ve [C02](Referanslar/C02.png) · [Rodos](../../Tarih/Sehirler/rodos.json)

- [Naillac Kulesi](https://rhodes-reboot.netlify.app/statements/story_26_t3.2.4_tower_of_naillac_rhodes) için plan ve yükseklik kayıtları çelişir. [Dört köşe kulesiyle çevrili sekizgen gözetleme katı](https://viagallica.com/grece/lang_en/tour_naillac.htm) ve yaklaşık 46 m yüksekliğindeki yorum seçildi. Girişin iki kemeri batıdaki mendireğe, [Melek Kulesi](https://rhodes-reboot.netlify.app/statements/story_25_t3.2.4_tower_of_france_rhodes) önündeki pruvalı savunma denize bakar.
- [Aziz Yahya Kapısı](https://rhodes-reboot.netlify.app/statements/story_37_t3.2.4_gate_of_st_john_rhodes) iki farklı genişlikte açık geçit ve zincirli köprüyle gösterilir. 1457’de belgelenen geçit ve sonraki savunma katları tek simgede birleştirildi. 1482 kesitinde de bu ortak simge görünür. Azize Katerina Kapısı’nın köşe çıkması temsili.
- [Azize Katerina Misafirhanesi](https://rhodes-reboot.netlify.app/statements/story_21_t3.2.4_hospice_of_st_catherine_rhodes) 1516’daki ikinci yapı için kullanılır. 1482 görünümünde ilk yapının kalıntısı işaretle gösterilir. Büyük Hastane 1482’de açık avlulu ve iskelelidir. 1489’da aynı konumda [bitmiş hastane](../Sahil/rodos.mjs) devreye girer.
- [Santa Maria del Borgo](https://www.festivaleuropeanpolyphony.com/venues) için üç nef ve [üç beşgen apsis](https://rhodes-reboot.netlify.app/statements/story_20_t3.2.4_our_lady_of_the_burgh_rhodes) kullanıldı. [Rodos Belediyesi](https://site.rhodes.gr/tourist-guide/religious-monuments) 1522 yıkımını olasılık olarak aktarır. Kaynaklar hasarın zamanında birleşmediğinden üç kesitte de kuşatma öncesi çatı gösterilir. Panagia tou Kastrou’nun dönüşüm tarihi belirsiz olduğu için teslimde `rhodes-castle-church` sürer.
- [Doğu mendireğinde](https://imrtreasures.gr/en/sight/angel-tower-and-windmills) yaklaşık 300 metrelik sıra, üç adet [altı bez yelkenli değirmen](https://rhodes-reboot.netlify.app/statements/story_22_t3.2.4_mole_of_the_mills_rhodes) ile örneklendi. Sıra boyunca her birinin kesin noktası bilinmiyor.

### [C02](Referanslar/C02.png) · [Malta](../../Tarih/Sehirler/malta.json)

- [Saint Elmo](../Kusatma/malta.mjs) 1565 kuşatması başında sağlamdır. 23 Haziran sonrasındaki kesitte dört çıkıntılı tabya ve dış üçgen eser aynı konumdadır. Gedik, taş yığınları ve çatı kalıntıları hasarı temsil eder.
- [Din l-Art Ħelwa](https://dinlarthelwa.org/wp-content/uploads/2011/10/birgu_walks3.pdf) San Lawrenz’in 1532 yangınından sonra Rönesans üslubunda yenilendiğini aktarır. Çizimdeki küçük çan duvarı korundu. Pencere ve girişler yuvarlak kemerli modellendi. 1681 sonrası cephe ve kubbe eklenmedi.
- [Malta Üniversitesi yayını](https://www.um.edu.mt/library/oar/bitstream/123456789/76556/1/From_wheat_to_bread_through_the_Gozo_windmills_1997.pdf) Nelli ile Lafreri gravürlerindeki bir veya iki değirmeni belirtir. Burada [tek direk üzerinde dönen ahşap gövde](https://emalta.com/Windmills.html) ile bir örnek kullanıldı. De Guiral’in deniz seviyesindeki [bataryasında](https://futouristic.scholasticahq.com/article/141967-the-defensive-developments-in-the-grand-harbour-and-their-role-in-the-great-siege-of-1565-1530-1565.pdf) beş top vardır. Yeri ve ölçüleri yaklaşıktır.

### [C03](Referanslar/C03.png) ve [C04](Referanslar/C04.png) · [Viyana](../../Tarih/Sehirler/viyana.json)

- [Stubentor](https://www.geschichtewiki.wien.gv.at/Stubentor) ile [Widmertor](https://www.geschichtewiki.wien.gv.at/Widmertor) için farklı kule, geçit, merdiven ve çatı biçimleri kullanıldı. Widmertor’un 26 m genişliği belediye kaydına, konumu [kazı ve sokak izlerinin eşleştirilmesine](../../Tarih/Esleme/Kiyi.md) dayanır. [Kızıl Kule](https://www.geschichtewiki.wien.gv.at/Rotenturmtor) 1490 dolaylarında betimlenen kırmızı beyaz damalı cephe ve sivri kiremit çatıya sahiptir.
- [Maria am Gestade](https://www.geschichtewiki.wien.gv.at/Maria_am_Gestade) için dar batı cephesi, eğik koro ekseni, 56 m yüksekliğinde yedi kenarlı kule ve delikli taş külah modellendi. [Dış ölçü](https://www.ancient-history-sites.com/sites/maria-am-gestade) bugünkü yapı iziyle uyumludur. [Minoritenkirche](https://www.geschichtewiki.wien.gv.at/Minoritenkirche) üç batı kapısı ve 1529’da külahını kaybeden kuleyle gösterilir.
- [Hoher Markt](https://www.geschichtewiki.wien.gv.at/Hoher_Markt) balık ve ekmek, [Neuer Markt](https://www.geschichtewiki.wien.gv.at/Neuer_Markt) un ve tahıl satışını temsil eder. Tezgâhların dizilişi, kuyu ve araba geçici pazar düzeninin yorumudur.

### [C04](Referanslar/C04.png) · [Sofya](../../Tarih/Sehirler/sofya.json)

- [Batı kapısı](https://eecvxrw66yt.exactdn.com/wp-content/uploads/2024/11/17.-publicationssummary.pdf) kuzey kulesinin beşgen planı ve yaklaşık 9 metrelik çıkması kazı raporuna dayanır. İkinci kule benzer biçimde yorumlandı. Kuzey ve güney geçitlerinde ortak model kullanıldı. Açık kapı ve kuleler yalnız 1382 görünümündedir.
- [Kuzeydeki üçgen kule](https://www.sofiahistorymuseum.bg/bg/obekti/triagalna-kula-na-serdica) taş kaide üzerine tuğla örgülü ve iki dış kapılıdır. Doğudaki yuvarlak köşe kulesinin konik örtüsü yorumdur.
- [Sofya Belediyesi](https://www.sofia.bg/web/sofia-municipality/w/church-of-st-petka-samardzhiyska) Azize Petka’yı kısmen toprağa gömülü, tek nefli ve penceresiz olarak tanımlar. Paftadaki dış haç çıkarıldı. Alçak çatı, tek apsis ve girişe inen basamaklar korundu.

## Doğrulama

Depo kökünde çalıştırın.

```sh
node Varliklar/Mekan/Kiyi/dogrula.mjs
node Varliklar/Tarih/Maket/dogrula.mjs rodos malta viyana sofya
```

İlk komut paftaları, malzemeleri, geometriyi, yedi kapının boşluğunu, kaynak bağlantılarını ve tarih değişimlerini denetler. Saint Angelo ile De Guiral bataryasının üst üste binmediğini de örnekleyerek sınar. İkinci komut dört şehrin dokuz görünümünde araziyi, surları, yolları, evleri ve yerleşim ölçeklerini diğer yapılarla birlikte sınar. Konum ve yapı izi verileri © OpenStreetMap katkıcıları, [ODbL 1.0](https://www.openstreetmap.org/copyright).
