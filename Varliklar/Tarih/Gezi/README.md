# Tarihî şehir gezileri

Gezi, haritada görünen yerler arasında sırayla geçiş yaparak mimariyi ve coğrafyayı incelemeyi sağlar. Durak sırası oyuncu için bir öneridir. Tarihte izlenmiş bir yol, orduların hareketi veya olayların sırası hakkında bilgi vermez. Her yerin tarihini, konumunun ne kadar iyi bilindiğini ve kaynaklarını ilgili [şehir kaydı](../Sehirler/) açıklar.

## Kullanım

```js
import {cities} from '../sehirler.mjs';
import {chart} from '../takvim.mjs';
import {tours} from './turlar.mjs';

const map = chart(cities.istanbul, 1453);
const options = tours(map);
const places = new Map(map.places.map(p => [p.id, p]));
const stops = options[0].stops.map(id => places.get(id));
```

[turlar.mjs](./turlar.mjs) yalnızca `tours(map)` işlevini dışa aktarır. Her seçenek `{id, title, note, stops}` döndürür. `id` aynı temanın farklı tarihlerdeki sürümlerinde sabit kalır. Dönem veya görünüm değişince seçenekleri yeniden al. Seçili kimlik artık yoksa ilk seçeneği kullan. Sefer haritalarında sonuç boş dizidir.

İlk tur o dönemin harita odağını içerir. Bir şehir görünümündeki her yer tam bir turda geçer. Sıralama, farklı yerleri karşılaştırmak için kimi zaman iki kıyı ya da iki tepe arasında geçiş yapar. Ankara’nın yakın görünümünde Çubuk Ovası ve Akköprü, Vidin’inkinde ise Albotin ve Kalafat görünüm dışında kalır. Her iki yakın planda da ikişer tur vardır.

## Dönem ve konum seçimi

- [Takvim](../takvim.mjs) geçerli yapı evrelerini belirler. Her tur yalnızca `map.places` içinde kalan kimlikleri alır. İki durağın altına inen seçenek gizlenir.
- Her satırda kimlik, başlık, kısa not ve boşlukla ayrılmış durak adayları bulunur. Sondaki isteğe bağlı başlangıç yılı dahildir, bitiş yılı hariçtir. Aynı noktadaki farklı yapı evreleri yan yana yazılabilir.
- Selanik’te 1430 ile 1430.5 arasında Acheiropoietos Kilisesi’nin yerini Eskicuma Camii alır. İstanbul’da 1453 kuşatmasındaki zincir ve gemilerin indirilmesi 1453.5’te kalkar. Sinan turu 1547’de başlar, Süleymaniye’nin 1550’deki inşaatıyla 1557’de ibadete açılan camiyi ayırır.
- Karesi kıyıları ve Çimpe haritasında aynı kale için önerilen üç olası yeri birlikte inceleyebilirsin. Amasya’daki elçilik heyeti ve Bafeus karşılaşma alanı gibi belirsiz noktalar ilgili kayıtların sınırlarıyla yorumlanır.
- Şehir başına en çok üç, İstanbul’da en çok altı seçenek bulunur. Her seçenekte iki ile yedi arasında durak vardır. İstanbul’un son dört kesitinde `istanbul-merkez` turu Kadırga’dan Sfendon’a ve Yerebatan’a gider. Sfendon’un sütunları 1547 görünümünde Gilles’in anlatımına dayanır. 1550 görünümü söküm sonrasını temsil eder. Sökümün kesin yılı bilinmiyor.
- Adana’da `adana-pazar` turu 1488’de Saint Jacques Kilisesi’ne, 1501 ve 1541’de Eskicami’ye, 1558’de genişleyen Yağ Camii’ne uğrar. Her tarih aynı yerde farklı bir yapı evresini gösterir.

## Döneme göre kaynaklar

[Okuma defteri](../okuma.mjs) her şehir, dönem ve yakın görünüm için ayrı bir başlıkla en az iki kaynak önerir. `evidence(map.city, map.year)` bu başlığı ve şehir kaydındaki kaynak kimliklerini döndürür. Örneğin Otranto’da 1480’de doğu suru ve Idro vadisi, 1480.5’te katedralin cami olarak kullanılması, 1481’de cephe onarımları öne çıkar. Konumları denetlemek için kullanılan planlar ayrıca defterde görünür.

## Çevrimdışı doğrulama

Depo kökünde `node Varliklar/Tarih/Gezi/dogrula.mjs` çalıştır. [Denetim](./dogrula.mjs) şehir kayıtlarını, Ankara ile Vidin’in yakın görünümlerini ve seferleri oyunla aynı `chart` işlevinden geçirir. Dönem odağını, bütün durakların birer kez gezilebildiğini, yapı evrelerini, tur kimliklerini ve önerilen kaynakların şehir kaydında bulunduğunu sınar.

| Kapsam | Sonuç |
| --- | ---: |
| Coğrafya | 71 |
| Dönem | 188 |
| Yakın görünüm | 2 |
| Tursuz bölgesel görünüm | 11 |
| Sabit tur kimliği | 174 |
| Ana dönemlerdeki toplam tur seçeneği | 454 |
| İki duraklı seçenek | 35 |
| Üç ile yedi duraklı seçenek | 419 |
| En az bir kez gezilen ayrı kayıt | 760 / 760 |
| Ana dönemlerde turlara alınan görünür durak | 1.987 / 1.987 |
| Yakın görünümlerdeki tur seçeneği | 4 |
| Yakın görünümlerde turlara alınan görünür durak | 11 / 11 |
| Döneme ve görünüme özel okuma başlığı | 190 |
| Farklı şehir ve kaynak eşleşmesi | 478 |
