# Kahire ve Bağdat planlarının ölçümü

Kahire’de yedi, Bağdat’ta altı işareti yayımlanmış planlardan okuyup bugünkü konumlarla karşılaştırdık. İki plan farklı ölçekte. Kahire’de kale duvarlarının bir bölümü görülebiliyor. Bağdat paftası kentin iki yakasını gösteriyor ancak tarihi ve bazı simgelerin kimliği belirsiz. Her iki kayıtta da `registration.points` boş bırakıldı. Oyundaki konumlar korundu.

| Ölçüm | Dayanak | Karesel ortalama hata | Noktalar tek tek dışarıda | Kapsam |
|---|---:|---:|---:|---|
| [Kahire](../Sehirler/kahire.json) | 7 | 3,4 m | 6,5 m | Kal‘atülcebel’in kuzeydoğu kesimindeki tahkimat |
| [Bağdat](../Sehirler/bagdat.json) | 6 | 53,0 m | 118,6 m | NEKTY 09487 ana planı, iki aday eşleşme dahil |

## Yöntem

Ölçüler PDF içindeki özgün görüntünün sol üst köşesinden başlar. İlk sayı sağa, ikinci sayı aşağı doğru piksel uzaklığıdır. Kulelerde gövdenin, kapılarda açıklığın, şematik çizimlerde işaretin ortası gözle seçildi. Yayımlanmış görseller yalnız geçici klasörde incelendi.

Her kaydın `registration.anchors` alanında ad, piksel çifti, [OpenStreetMap](https://www.openstreetmap.org/copyright) nesne kimliği ve WGS84 enlem-boylamı bulunur. OSM yol ve ilişkilerinde dış sınır kutusunun merkezi, düğümlerde doğrudan koordinat kullanıldı. Kayıtlı yapıların konumları şehir dosyalarından, ek dayanaklar Overpass verisinden alındı. © OpenStreetMap katkıcıları, ODbL 1.0.

[Altı parametreli afin dönüşüm](../esleme.mjs) enlem ve boylamı ayrı ayrı en küçük karelerle kestirir. Bir derecenin metre karşılığı şehir merkezinde Kahire için 110.853 ve 96.445 m, Bağdat için 110.911 ve 93.078 m. Tablolarda **Sapma** tüm dayanaklarla bulunan konum farkıdır. **Dışarıda** o noktanın ölçüsünü hesaptan çıkarıp kalanlarla yerini kestirdiğimizde görülen farktır. Bu değerler kazı veya tarihî konum kesinliği vermez.

## Kahire

Ahmet Ali Bayhan, [Eyyubiler Devrinden Günümüze Kahire Kalesi’nin Mimari Gelişimi ve Önemi](https://dergipark.org.tr/tr/download/article-file/322631#page=3), Ordu Üniversitesi Sosyal Bilimler Araştırmaları Dergisi 7/2, 2017, s. 123, şekil 2. William Lyster’in *The Citadel of Cairo* (1993) çalışmasından aktarılan planın PDF’deki üçüncü sayfası kullanıldı. Burç adları ve duvar sırası için s. 124–126 da incelendi.

Şekil 2’nin gömülü görüntüsü 961 × 590 piksel, PDF nesnesi 38 0. Kalenin Eyyûbî bölümünü çevreleyen surlar, Harem Sarayı ve Süleyman Paşa Camii gibi daha geç yapılarla birlikte çizilmiş. Ölçüye yalnız sur hattındaki ayırt edilebilir burç ve geçitler katıldı. Doğu geçidi planda 12 numaralı İmam Burcu’nun yanındadır. Güncel OSM kaydının adı Al-Quarafa Gate. Eşlemede burçlar arasındaki konumu ve geçit biçimi esas alındı.

```sh
pdfimages -j -f 3 -l 3 322631.pdf kahire
```

Çıktıdaki `kahire-001.jpg` için ölçüler aşağıda.

| Dayanak | Piksel | OSM | Sapma (m) | Dışarıda (m) |
|---|---:|---|---:|---:|
| 1 · Mukattam | 180, 410 | [way/1238606988](https://www.openstreetmap.org/way/1238606988) | 4,2 | 11,0 |
| 4 · Kırk Yılan | 331, 433 | [way/1238606987](https://www.openstreetmap.org/way/1238606987) | 5,1 | 7,0 |
| 6 · Turfa | 429, 469 | [way/1230328825](https://www.openstreetmap.org/way/1230328825) | 0,4 | 0,5 |
| 8 · Muballat | 575, 547 | [way/1238606996](https://www.openstreetmap.org/way/1238606996) | 2,2 | 5,5 |
| 12 · Doğu geçidi | 717, 358 | [way/1238606994](https://www.openstreetmap.org/way/1238606994) | 3,3 | 4,6 |
| 15 · Haddad | 824, 202 | [way/1238606992](https://www.openstreetmap.org/way/1238606992) | 3,9 | 7,1 |
| 17 · Sahrâ | 679, 151 | [way/1238606991](https://www.openstreetmap.org/way/1238606991) | 2,2 | 4,8 |

### Hesaba girmeyen altı kontrol

Aynı plandaki altı başka işaretin yerini yedi dayanakla kestirince karesel ortalama hata **8,2 m** oluyor. Matar’da iki yarım daire çıkıntı birlikte gösterildiğinden bunların orta noktası okundu. En büyük fark geniş bir duvar çıkıntısı olarak çizilmiş Suffe’de.

| Kontrol | Piksel | OSM | WGS84 | Fark (m) |
|---|---:|---|---:|---:|
| Suffe | 231, 411 | [way/1241959487](https://www.openstreetmap.org/way/1241959487) | 30.0292366, 31.2621911 | 14,8 |
| Alva | 269, 417 | [way/1238794740](https://www.openstreetmap.org/way/1238794740) | 30.0292136, 31.2623534 | 4,6 |
| Matar | 488, 500 | [way/1238606986](https://www.openstreetmap.org/way/1238606986) | 30.0290266, 31.2641351 | 1,8 |
| Mukavsar | 628, 485 | [way/1238606995](https://www.openstreetmap.org/way/1238606995) | 30.0293826, 31.2651423 | 3,5 |
| Remle | 834, 260 | [way/1238606993](https://www.openstreetmap.org/way/1238606993) | 30.0312336, 31.2661988 | 6,5 |
| Batıdaki dairesel burç | 101, 259 | [way/1176776810](https://www.openstreetmap.org/way/1176776810) | 30.0300127, 31.2608778 | 10,2 |

Rumeyle Meydanı şekil 2’nin dışında kalır. Aynı makalenin s. 124, şekil 4 planı bugünkü kalenin batı kapısını gösterse de meydanın 1517 sınırlarını vermez. Mevcut yaklaşık işaret ile iki yolun birleşimi korunmuştur. Geç dönem yapıları 1517’ye taşınmadı.

## Bağdat

Abdulhamit Dündar, [Yitik Bir Mirasın Yaşayan Şahitleri · Bağdat Mercâniye Vakıflarının Kitabeleri Üzerine İnceleme](https://dergipark.org.tr/tr/download/article-file/4291142#page=34), İslam Tetkikleri Dergisi 15/1, 2025, s. 34, **Harita 1**. Yazar, kaynağı İstanbul Üniversitesi Nadir Eserler Kütüphanesi Türkçe Yazmalar, NEKTY 09487 olarak verir. Özgün paftanın kesin çizim tarihi bu yayından saptanamadı.

Gömülü görüntü 1360 × 1289 piksel, PDF nesnesi 69 0. Üstteki nehir görünüşü ve ortadaki büyütülmüş Mercâniye ayrıntısı ayrı ölçeklerde. Yalnız ana plandaki konumlar kullanıldı. Mercan Hanı’nı örten ek pencere, doğrudan han ölçümünü engelliyor. Matrakçı Nasuh’un T 5964, 47b–48a minyatürüne ve [Tavernier’nin kale tasvirine](https://dergipark.org.tr/tr/download/article-file/3693236#page=4) dönüşüm uygulanmadı.

```sh
pdfimages -png -f 34 -l 34 4291142.pdf bagdat
```

Çıktıdaki `bagdat-000.png` için ölçüler aşağıda. Kapılar surun dönüşü, yolun yönü ve yuvarlak kule simgesiyle, ziyaret yerleri yakın çevreleriyle ayırt edildi. Küçük yazıların tamamı çözülemiyor. Batı mezarlığındaki kırmızı yapı ile kuzeydeki büyük kırmızı yapı, çevrelerine göre Zümrüd Hatun ve Fazl Camii için **aday** sayıldı. [Batı mezarlığındaki türbelerin ilişkisi](https://dergipark.org.tr/tr/download/article-file/3996116) ayrıca incelendi. Bu iki aday yeni tarihi konum tayininde kullanılmadı.

| Dayanak | Piksel | OSM | Sapma (m) | Dışarıda (m) |
|---|---:|---|---:|---:|
| Bâbülvustânî | 778, 393 | [way/841068623](https://www.openstreetmap.org/way/841068623) | 18,6 | 31,8 |
| Sühreverdî | 741, 435 | [node/8300413966](https://www.openstreetmap.org/node/8300413966) | 18,5 | 28,7 |
| Bâbüttılsım | 1077, 717 | [way/841068622](https://www.openstreetmap.org/way/841068622) | 87,0 | 183,6 |
| Geylânî | 962, 827 | [way/83190276](https://www.openstreetmap.org/way/83190276) | 89,0 | 173,4 |
| Zümrüd Hatun adayı | 211, 1071 | [way/1062767400](https://www.openstreetmap.org/way/1062767400) | 14,2 | 133,5 |
| Fazl Camii adayı | 519, 589 | [way/928893196](https://www.openstreetmap.org/way/928893196) | 21,8 | 32,0 |

### Şerit tekrarı ve konum kararı

Yayındaki siyah yatay birleşimin iki yanında bazı simgeler tekrar ediyor. Batıda bir burcun merkezleri yaklaşık (317, 648) ve (316, 695), yakınındaki kırmızı yapı (377, 647) ve (376, 694) konumunda görülebiliyor. Tekrar aralığı yaklaşık 47 piksel. Kayıt, orijinal görüntüde gözle okunan koordinatları kullanır.

Bir duyarlılık denemesinde yalnız 660. satırın altındaki dayanakların ikinci koordinatından 47 piksel çıkarıldı. Uyum hatası 52,5 m, tek tek dışarıda bırakma hatası 118,4 m oldu. Şerit tekrarı tek başına farkı açıklamıyor. Bâbüttılsım ve Geylânî’deki büyük sapmalar, batı yakasındaki adayın belirsizliği ve paftanın tarihi dolayısıyla 1534’ün kayıp kapıları, yüzer köprü ve iskele bu ölçülere göre taşınmadı.

## Yeniden hesaplama

Depo kökünde `node Varliklar/Tarih/dogrula.mjs` kayıtları ve çapraz ölçümleri denetler. Bu iki paftanın değerlerini ayrı görmek için aşağıdaki komut kullanılabilir.

```sh
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs';
import {checkPlan} from './Varliklar/Tarih/esleme.mjs';
for (const name of ['kahire', 'bagdat']) {
  const {registration} = JSON.parse(readFileSync('Varliklar/Tarih/Sehirler/' + name + '.json'));
  const result = checkPlan(registration);
  console.log(name, result.rms, result.predictiveRms);
  registration.anchors.forEach((a, i) => console.log(a.name, result.residuals[i], result.skipped[i]));
}
JS
```
