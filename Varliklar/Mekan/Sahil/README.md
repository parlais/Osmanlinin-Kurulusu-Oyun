# Rodos, Selanik ve Budin

Üç kent için 18 ayrı tarihî yapı, üç özgün Codex çizimi temel alınarak Three.js ile modellendi. Her çizimde önce üst sıradaki üç yapı, ardından alt sıradaki üç yapı soldan sağa okunur. [Üretim tarifleri](paftalar.json), [ortak mimari doku](../Referans/Doku.png) ve [ortak tarihî yapı kataloğu](../tarih.mjs) birlikte kullanılır. Bu 18 model yerel geometriyle üretildi.

## Yapı dökümü

Ölçü sütunu modelin gerçek geometri sınırını oyun metresiyle **en × yükseklik × derinlik** sırasında gösterir. Haritada ayrılacak en büyük taban alanı için [modülün](modeller.mjs) `siteSizes` değerleri kullanılır. Bir yapının gerçek dünyadaki boyutları ve diğer yapılarla ölçek ilişkisi oyun için sadeleştirildi.

| Pafta | Kimlik | Yapı | Oyun ölçüsü | Üçgen |
| --- | --- | --- | --- | ---: |
| L01 | `rhodes-palace` | Rodos Büyük Üstatlar Sarayı | 15,88 × 9,49 × 15,84 | 14.463 |
| L01 | `marine-gate` | Rodos Deniz Kapısı | 12,74 × 7,71 × 5,10 | 5.898 |
| L01 | `st-nicholas` | Aziz Nikola Kalesi | 12,88 × 8,73 × 12,93 | 5.116 |
| L01 | `rhodes-castle-church` | Kale Meryem Ana Kilisesi | 9,41 × 10,87 × 14,61 | 7.859 |
| L01 | `rhodes-hospital` | Şövalyeler Hastanesi | 16,19 × 9,31 × 18,00 | 13.388 |
| L01 | `amboise-gate` | Amboise Kapısı ve taş köprü | 17,00 × 7,55 × 16,73 | 5.606 |
| L02 | `heptapyrgion` | Selanik İç Kalesi · Heptapyrgion | 18,00 × 10,47 × 14,11 | 8.142 |
| L02 | `thess-rotunda` | Selanik Rotondası | 10,24 × 9,86 × 11,34 | 7.619 |
| L02 | `galerius-arch` | Galerius Kemeri | 14,00 × 7,98 × 4,25 | 9.816 |
| L02 | `thess-sophia` | Selanik Ayasofyası | 12,52 × 10,78 × 13,66 | 7.745 |
| L02 | `hagios-demetrios` | Aziz Demetrios Bazilikası | 12,00 × 10,58 × 18,31 | 9.693 |
| L02 | `thess-apostles` | Kutsal Havariler Kilisesi | 10,66 × 11,61 × 12,61 | 12.117 |
| L03 | `buda-palace` | Budin Kraliyet Sarayı | 18,05 × 15,04 × 19,62 | 14.232 |
| L03 | `buda-matthias` | Meryem Ana Kilisesi · Mátyás | 11,08 × 17,83 × 16,30 | 12.684 |
| L03 | `buda-magdalene` | Mecdelli Meryem Kilisesi | 8,72 × 16,28 × 17,93 | 10.511 |
| L03 | `buda-dominican` | Aziz Nikola Dominiken Manastırı | 15,26 × 12,99 × 14,88 | 13.099 |
| L03 | `buda-saturday-gate` | Cumartesi Kapısı · Szombat | 14,63 × 10,87 × 6,00 | 5.046 |
| L03 | `buda-synagogue` | Budin Büyük Sinagogu | 9,67 × 10,24 × 13,59 | 7.580 |

## Dönem tercihleri

[Şehir kayıtları](../../Tarih/Sehirler/) konum, görünürlük aralığı ve kaynak bilgisini taşır. Bu modeller söz konusu yapıların dönemini ayırt etmeye yarayan sabit simgelerdir. Avlu ve kapı oranları, taş bezemeler, pencere sayıları, çatı biçimleri ile onarım izleri oyun için yorumlandı.

### [L01 · Rodos](Referanslar/L01.png)

[1522 tarihli Rodos planı](https://militarymaps.rct.uk/ottoman-habsburg-wars-1521-1791/map-of-rhodes-1522-rodos-south-aegean-greece-36deg2259n-28deg1335e) ve [Rodos kayıtları](../../Tarih/Sehirler/rodos.json) tarihî bağlamı verir. Sarayın üst katı ile burçların dendan düzeni yaklaşık biçimde gösterildi. 1478 tarihli Deniz Kapısı iki yuvarlak kuleyle, 1512 tarihli Amboise Kapısı ise meyilli burçları ve kuru hendek üstündeki köprüsüyle ayırt edilir. Modeldeki dört kemer uzun köprüye ilişkin görsel bir sadeleştirmedir.

Aziz Nikola Kalesi'nde 1460'ların çekirdek kulesini 1480 kuşatması sonrasında eklenen dış topçu platformu çevreler. İlk inşaat evresindeki platformun biçimi ve topların konumu belirsizdir. Panagia tou Kastrou üç nefli Latin katedrali evresindedir. 1489'da tamamlanan hastanenin üst üste revakları ile giriş üstündeki küçük şapel öne çıkar.

### [L02 · Selanik](Referanslar/L02.png)

1430 öncesi kesite Beyaz Kule, Trigonion ve minare eklenmedi. İç kalenin kuzey ve güney kesimleri toplam on burçla betimlendi. Burçların yükseklik ve örtüleri yorumdur. Rotonda'nın kilise evresini yassı kiremit örtü ve doğu apsisi belirtir. Galerius Kemeri'nin üç ayaklı parçasında iki geçiş bırakıldı. Mermer kuşaklardaki figür dizileri kabartma ritmini temsil eder.

Selanik Ayasofyası'nda tek alçak kubbe ve enine kollar, Aziz Demetrios'ta beş nef ve kademeli çatı, Kutsal Havariler'de bir yüksek merkez ve dört küçük köşe kubbesi bulunur. Çatı kiremitleri kubbe eteğinden tepesine doğru daralır.

### [L03 · Budin](Referanslar/L03.png)

1541 kesiti için saray kayalık temel, asimetrik Gotik kanatlar ve yüksek kare İstván Kulesi ile yorumlandı. Sarayda ana yaklaşım +Z, kule yerel +X ve −Z köşesindedir. Mátyás Kilisesi'nin +Z yönündeki batı cephesinde 1470 tarihli yüksek güney kulesi +X yönündedir. Kalkan bezemesi sadeleştirildi. Mecdelli Meryem Kilisesi'nde tek batı kulesi sekizgen çan katına geçer. Külahlar yaklaşık biçimlidir.

Dominiken manastırında kare kule ve revaklı avlu ile kısmen örtüsünü yitirmiş bir kanat birlikte gösterilir. Cumartesi Kapısı'nın kanatları içe açık. Büyük Sinagog'da iki nef, ortadaki ayaklar ve basit kiremit çatılar kuşatma sonrası onarım yorumunu taşır. İç mekân yalnız kapıdan görülen öğeleriyle modellendi.

## Kullanım

```js
import * as T from 'three'
import {siteIds, siteNames, siteSizes, createSite, useArchitectureAtlas} from './modeller.mjs'

const url = new URL('../Referans/Doku.png', import.meta.url)
const atlas = await new T.TextureLoader().loadAsync(url.href)
atlas.colorSpace = T.SRGBColorSpace
atlas.flipY = true
atlas.anisotropy = 4
useArchitectureAtlas(atlas)

const id = siteIds[5]
const kapi = createSite(T, id)
console.log(siteNames[id], siteSizes[id])
```

Ana mimari koleksiyonla aynı doku kullanılır. Doku bir kez yüklendiyse tekrar yüklemek gerekmez. `useArchitectureAtlas(null)` sonraki üretimlerde düz renge geçer. Her grupta taban merkezi başlangıç noktasındadır. Y yukarı, +Z ana giriş yönüdür. Amboise köprüsü +Z doğrultusunda uzanır ve yol yüzeyi tabandan yaklaşık 2,59 oyun metresi yüksektedir.

## Denetim

Oyun bağımlılıkları kurulu projede kökten `node Varliklar/Mekan/Sahil/dogrula.mjs` çalıştırılır. Ortak katalogdaki ad, pafta, sıra ve ölçülerle yerel geometri karşılaştırılır. Her yapı dokulu ve düz renkte üretilir. Üçgenler, indeksler, yüz normalleri, UV sınırları, taban merkezi ve zemine temas eden köşelerin iki yöndeki açıklığı sınanır. Seçilmiş kapı, avlu, kubbe, nef ve kuleler ile köprü kemerleri ve 153 yol noktası için toplam 279 ışın kullanılır. Bu sınama oyun içi çarpışma ve yol bulma davranışını kapsamaz.

Son kontrolde Rodos 52.330, Selanik 55.132, Budin 63.152 üçgen üretti. Her modelin birer kopyası toplam 170.614 üçgendir. Tek model 5.046 ile 14.463 üçgen ve en çok iki yüzey grubuna sahiptir. Modeller Chromium üzerinde farklı açılardan incelendi.
