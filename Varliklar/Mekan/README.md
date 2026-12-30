# Mekânlar

Codex görsel üretimiyle sekiz mimari pafta ve bir malzeme paftası hazırlandı. [İstemler](istemler.json) aynı üslupla devam etmek için ortak tarifi ve her paftanın ayrıntılarını saklar. [Referans](Referans/) dizinindeki PNG dosyaları doğrudan üretim çıktısıdır. Yapıların biçimini ve parçalarını bu görsellere bakarak Three.js ile modelledik. Bu setteki mimari modeller yerel üretimdir. Tarihî yerleşimler ve yapıların görünüşü oyun için yorumlandı.

## Pafta düzeni

Her satırı soldan sağa oku. İlk üç pafta [yapı planındaki](../../Kaynak/plan/yapilar.txt) 18 yapıyı izler. Bu yapılar üç ayrı gelişim aşamasına sahip. Diğer paftalardaki 18 çevre parçası ve 12 tarihî yapı tek biçimlidir. Toplam 48 yapı türü ve 84 farklı görünüm vardır. Bir modelin hazır olması, ilgili dönemin oynanabildiği anlamına gelmez.

| Pafta | Üst sıra | Alt sıra |
| --- | --- | --- |
| [M01](Referans/M01.png) | Pazar, ambar, talim alanı | Demirhane, kervansaray, değirmen |
| [M02](Referans/M02.png) | Ahır, gözetleme kulesi, çarşı | İmaret, dokuma atölyesi, medrese |
| [M03](Referans/M03.png) | İskele, kale, tersane | Kütüphane, dökümhane, su kemeri |
| [M04](Referans/M04.png) | Kır evi, Bursa evi, İznik evi | Sur, burç, şehir kapısı |
| [M05](Referans/M05.png) | Oba çadırı, köprü, kuyu | Mahalle mescidi, hamam, çeşme |
| [M06](Referans/M06.png) | Bey otağı, geçit, ordugâh | Fırın, liman deposu, İzmit evi |
| [M07](Referans/M07.png) | Bursa İçkale, İznik Kapısı, İzmit Liman Hisarı | Edirne Köprüsü, Rumeli Hisarı, Theodosius Kapısı |
| [M08](Referans/M08.png) | Ayasofya, Galata Kulesi, Yeşil İmaret | Kahire avlu evi, Süleymaniye, Viyana evleri |
| [Doku](Referans/Doku.png) | Kalker, ahşap, kiremit | Sıva, kilim, tuğla |

## Tarihî yorum

[Anıtlar](anitlar.mjs) şehir planında önceden ayrılan alanlara sığacak ölçekle modellendi. Pencere, kemer ve revak sayılarıyla yapıların birbirlerine oranı temsilîdir. Ayasofya kuşatma öncesindeki hâline göre minaresizdir. Süleymaniye’nin avlusunu iki kısa ve iki yüksek minare çevreler. Bursa İçkale’de yönetim yapısı, İzmit’te kıyı surlarının arkasında bir kilise, Yeşil İmaret’te ters T planı ve taçkapı, Kahire’de ahşap maşrabiyeler, Viyana’da dar ve yüksek alınlıklar ayırt edici öğelerdir.

## Kullanım

`modeller.mjs` içinden `buildingIds`, `buildingSizes`, `createBuilding` ve `useArchitectureAtlas` alınır. `buildingSizes[id]` yerleşimde ayrılacak en büyük genişlik ve derinliği metre olarak verir. Taban merkezi orijinde, Y ekseni yukarı, cephe +Z yönündedir. Köprü Z eksenini izler. İskele +Z yönünde suya uzanır. Şehir kapısı ve geçit açık, kalenin kapısı kapalıdır.

```js
import {createBuilding, useArchitectureAtlas} from './modeller.mjs';

const url = new URL('./Referans/Doku.png', import.meta.url);
const atlas = await new T.TextureLoader().loadAsync(url.href);
atlas.colorSpace = T.SRGBColorSpace;
atlas.flipY = true;
atlas.anisotropy = 4;
useArchitectureAtlas(atlas);
const yapi = createBuilding(T, 'shipyard', 2);
```

Doku yüklenmeden de model kurulabilir. `useArchitectureAtlas(null)` sonraki üretimlerde düz renk kullanır. Seviye 1–3 aralığına alınır. Modeller sabittir. Ateş, su ve çark görünüşleri de sabit geometriyle gösterilir. Aynı yapı tekrar kullanılırsa grubu klonlayarak geometri ve malzemeleri paylaşabilirsin.

## Denetim

Oyun bağımlılıkları kurulduktan sonra depo kökünde `node Varliklar/Mekan/dogrula.mjs` çalışır. Bu kontrol dokuz PNG dosyasını, ölçüleri, taban hizasını, UV sınırlarını, yüz alanlarını, normalleri, tekrar üretilebilirliği ve aşama sayısını sınar. Kapı açıklıkları ve Edirne Köprüsü’nün yol yüzeyi ışınlarla sınanır. Her yapı ve seviyenin üçgen sayısını, dokusuz geometri belleğini KiB olarak yazdırır. Üretilen görünümler 580–14.720 üçgen içerir. Tarayıcı denetimi sırasında yapıların kendisi ve gelişim aşamaları Chromium üzerinde Three.js ile görüntülendi.
