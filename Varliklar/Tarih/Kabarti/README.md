# Maket arazisi

[Kabartı modülü](kabarti.mjs) 71 coğrafyanın [dönem kayıtlarını](../Sehirler/) ve [yükseklik ızgaralarını](../Yukseklik/) aynı koordinatlarda birleştirir. 188 tarih kesitine Ankara ve Vidin’in yakın planları eklenir. [Bölge haritaları](../Seferler/README.md) farklı bir örnekleme kullanır. Maketteki çayır, kaya ve tarla renklerinden belirli bir tarlanın konumu, bir ürünün tarihi veya bir mahallenin yoğunluğu çıkarılamaz.

## Kullanım

```js
import {landform} from './kabarti.mjs';
import {chart} from '../takvim.mjs';
import {dataset} from '../kot.mjs';

const map = chart(city, year, inset);
const place = map.places.find(p => p.id === map.epoch.focus);
const grid = map.inset ? dataset[city.id].inset : dataset[city.id];
const {group, floor, altitude} = landform(T, map, grid, {paper, water, earth});
scene.add(group);
const y = floor(place.x, place.z);
const meters = altitude(place.x, place.z);
```

- `T` projenin Three.js ad alanıdır. Her doku önceden yüklenmiş bir `Texture` olmalıdır. [Kâğıt](../Referanslar/Kagit.png) kesitte, [Deniz](../Referanslar/Deniz.png) suda, [Doku](../../Arazi/Referans/Doku.png) zeminin ve geçiş şeritlerinin ayrıntılarında kullanılır. Üçü de mevcut Codex çizimleridir.
- X doğuya, Z güneye, Y yukarıya gider. Yatay ve düşey eksenlerin her birinde bir metre `map.scale` birimdir. Düşey büyütme uygulanmaz. Kenarlar ±89 birimde ve alt yüz `group.userData.bottom` kotundadır.
- `floor(x,z)` yerel Y değerini verir. Kara ve akarsu yatağında sorgu doğrudan ilgili ağ üçgeniyle hesaplanır. Deniz, göl ve alan olarak çizilmiş geniş nehirlerde su düzleminin kotu kullanılır. Anıtlar ve surlar bu değere göre oturtulur. Yoldaki teker izleri ve köprü kaplaması zemin kotunu değiştirmez.
- `altitude(x,z)` maketteki yüzeyin deniz seviyesine göre yaklaşık metre değeridir. Y sıfırının rakımı `group.userData.datum` alanındadır. Aynı görünümün tüm dönemlerinde ortak olan bu rakım, konum kayıtlarının güncel ızgaradaki ortalamasından hesaplanır.
- [Maket kurucusu](../Maket/kur.mjs) anıt, sur ve mahalleleri ekler. Zincir ile gemilerin karadan taşınması burada yol olarak işlenmez.
- Grup kaldırılırken çocuklarının `geometry`, `material.map` ve `material` nesnelerini serbest bırak. Girdi dokuları diğer haritalarda kullanılabilir. Aynı kaynakla tekrar hesaplanan yüzey ayrıntıları bellekte paylaşılır.

## Ölçüm ve yorum sınırları

[Örnekleme kodu](../yukseklik.py) [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) arşivindeki güncel Skadi HGT verilerini WGS84 konumlarında 221 × 221 ızgaraya aktarır. Komşu örnekler arasındaki uzaklık, metre cinsinden `2 × radius / 220` değeridir. Kotlar yumuşatılır, sıfırın altındaki değerler kesilir. Güncel dolgu ve yüzey değişiklikleri tarihî temel kotunu etkileyebilir.

[İstanbul](../Yukseklik/istanbul.json) ana ızgarasında yaklaşık 161 m olan örnek aralığı Boğaz’da 18 m, Suriçi’nde 32 m ve Galata’da 40 m olur. Üç ek alanın kenarları ana yüzeye bağlanır. Sık örnekleme kaynak verinin ölçüm doğruluğunu artırmaz. [Rumelihisarı’nda](../../Sehirler.html#h=istanbul&y=1452&maket=1&spot=rumeli&gaze=1) yamaç ve kıyı kulelerini karşılaştır.

Yükseklik kaydı her dosyanın `tiles` ve `credit` alanlarındadır. Mapzen üzerinden GMTED2010 ve SRTM verileri **U.S. Geological Survey**, ETOPO1 verileri **U.S. National Oceanic and Atmospheric Administration** kaynaklıdır. Güncel konum ve kıyı geometrilerinde © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), ODbL 1.0 atfı korunur.

**Kıyılar.** Şehir dosyalarındaki kıyı çizgileri güncel yüksekliklerden önceliklidir. Bu sayede yeni dolgular eski limanların önünü kapatmaz. Yüzey ağı kıyıya doğru yumuşatılır ve suyun altında sığ bir yatak oluşturur. Kıyı çizgisi kaynak dosyasındaki kadar ayrıntılıdır. Aynı kıyıyı paylaşan su alanlarının birleşimine köpük eklenmez.

**Açık uçlar.** İstanbul ve Çimpe çevresinde ana su alanının kesildiği uçlar, güncel ızgaradaki alçak kıyıların doğrultusunda maket kenarına uzatılmıştır. Edirne, Bağdat, Viyana ve Belgrad’daki geniş nehirlerin açık uçları da dış kenara kadar yaklaşık sürdürülür. Harita dışındaki adalar ve yeni limanlar bu tamamlamaya dahil değildir. Şehir dosyaları ve anıtların izdüşümü değişmez.

**Su seviyeleri.** Denizler sıfır metrede gösterilir. Geniş iç su yüzeylerinde sabit yaklaşık rakım kullanılır. [Beyşehir](https://dergipark.org.tr/en/download/article-file/302778) ve [Otlukbeli](https://jmo.org.tr/resimler/ekler/1d7c01fc3fd4189_ek.pdf) gölleri için yayınlar, geniş akarsularda kıyı eğimini dışarıda bırakan alçak HGT örnekleri esas alındı. Vidin’in iki görünümünde de Tuna aynı kottadır. Bunlar dönem ölçümü değildir. Mevsimsel taşkın, akış hızı ve tarihî su derinliği hesaplanmaz.

| Harita | m | Harita | m |
| --- | ---: | --- | ---: |
| İznik | 83 | Belgrad | 67 |
| Budin | 96 | Estergon | 101 |
| Bağdat | 32 | Kahire | 13 |
| Edirne | 33 | Viyana | 158 |
| Zigetvar | 110 | Filibe | 156 |
| Beyşehir | 1.122 | Otlukbeli | 1.890 |
| Mohaç | 85 | Niğbolu | 21 |
| Vidin | 32 | Silistre | 9 |
| Kili | 1 | Adana | 19 |

**Yollar ve akarsular.** Yüzey şeritleri ızgara satırları, sütunları ve hücre köşegenlerinde kesilir. Böylece aradaki eğimli üçgenlere de otururlar. Şeritlerin birbirini örtmesi için küçük çizim payları bırakılır. Yol ve ahşap geçişlerin varsayılan eni 6,4 m’dir. Nehirlerde kayıtlı yatak genişliği kullanılır. Ankara’daki Hatip Çayı gibi eni eksik kayıtlarda düz haritadaki 20 m varsayımı geçerlidir. Akarsu dirsekleri yatak içinde yumuşatılır. Dere kolları birleştiği yerde ortak yüzeyi paylaşır.

**Bitki ve arazi.** Eğime, suya yakınlığa ve bölgeye göre renkler geçiş yapar. Temsilî ekili şeritler hafif eğimli arazide, ana güzergâhlardan ve konumlardan uzakta seçilir. Surları çevreleyen dışbükey sınır tarla yerleştirmesine kapatılır. Maketin kesitindeki renkli katmanlar ve kaide görsel tamamlamadır.

## Denetim

Depo kökünde `node Varliklar/Tarih/Kabarti/dogrula.mjs` çalıştır. Test 190 görünümü çevrimdışı açar. İzdüşümün korunmasını, üçgen içindeki kotu, sık örneklenen alanları, su seviyesini, yol ve akarsu temasını, kesit sınırlarını, doku sahipliğini ve geometri bütçesini sınar.

Tarayıcıda İstanbul’da Haliç’in ağzı, Malta’da Büyük Liman, İznik’te göl kıyısı, Söğüt’te akarsu dönüşleri, Amasya’da vadi yamaçları ve Zigetvar’da uzun köprünün iki ucunu yakınlaştır. Görünümü uzaklaştırıp Çimpe maketinin dış kıyısını, kesitini ve alt yüzünü de denetle.
