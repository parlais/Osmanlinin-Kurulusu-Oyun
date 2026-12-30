# Arazi

Her bölümün [yerleşim planı](../Plan/yerlesim.json) kendi yol ağını, su kıyısını, yapılarını ve gün ışığını tarif eder. Arazi modülü bu bilgilerle üç boyutlu zemini üretir. Yer adları ve kıyılar oynanış için yorumlanmıştır. 120 sahne görsel çalışma kapsamını gösterir. Oynanabilir seferin sınırı [ana kılavuzda](../../README.md) yer alır.

## Çizimden yüzeye

Codex ile hazırlanan özgün PNG dosyalarının [istemleri](istemler.json) aynı üslubu sürdürmek için saklanır.

| Çalışma | Sahnede kullanımı |
| --- | --- |
| [A01](Referans/A01.png) | Söğüt çayırı, Dimbos geçidi, İzmit kıyısı, sazlık, Rumeli kışı ve kum sırtlarının renk ve biçim çalışmaları |
| [Doku](Referans/Doku.png) | Üst sırada çayır ve toprak, altta kaldırım ve kayalık. Çimen, patika, şehir yolu, kıyı ve taşların yüzeyi |
| [Su](Referans/Su.png) | Akarsu, göl ve denizin küçük yüzey dalgaları |
| [E05](../Esya/Referanslar/E05.png) ve [E12](../Esya/Referanslar/E12.png) | Yerleşimin dışındaki ağaç ve kaya kümelerinin biçimleri |

Orman, bozkır, kıyı, Akdeniz, bataklık, kış ve çöl kendi renklerini ve bitki karışımlarını kullanır. Yolların genişliği, kaldırımlar ve araba izleri plandaki güzergâhtan gelir. Kıyı çakılları, yaban çiçekleri, sazlar ve kayalar geometridir. Gün ışığının su üstündeki parıltıları, tekne çevresindeki dalga izleri ve köpükler sabit çizilmiştir. Akış ve gerçek zamanlı ayna yansıması hesaplanmaz.

## Kullanım

Yerleşimin boyutu 64 × 52 metredir. Y yukarı, X doğu, Z güney yönündedir. Ana alanın zemini yerleşim tabanında 0, su çizgisi −0,05 m düzeyindedir. Dağlar kadraj dışına uzandığı için kamerayı grubun toplam genişliği yerine `scene.size` ile ayarla. Oluşan yüzey kıyı boyunca hafif dalgalanır. Tekneyi kendi su kesimine göre indir.

```js
import {createTerrain, useTerrainAtlas, WATER_LEVEL} from './arazi.mjs';
import {createProp, draft} from '../Esya/modeller.mjs';

const load = file => new T.TextureLoader().loadAsync(new URL(file, import.meta.url).href);
const [ground, water] = await Promise.all([
  load('./Referans/Doku.png'), load('./Referans/Su.png')
]);
useTerrainAtlas(ground, water);
const dimensions = Object.fromEntries(plan.assets.map(a => [a.id, a.dimensions]));
const land = createTerrain(T, scene, {
  dimensions, time: scene.lighting.time, compact: false,
  tree: id => createProp(T, id)
});
world.add(land);
const boatY = WATER_LEVEL - draft.boat; // Ölçek 1 için
```

- [Nesne](../Esya/) dokularını da `usePropAtlas` ile yükle. `tree` dış çevrenin modeli için çağrılır. Bu işlev verilmezse dıştaki ek ağaç ve iri kaya kümeleri atlanır. Ortak kaynaklar, aynı türdeki yerleşimler için `InstancedMesh` içinde paylaşılır.
- `time` için `dawn`, `day`, `sunset` veya `night` verilebilir. Haritanın gökyüzü, sis ve ışıklarını görüntüleyici ayarlar.
- `compact: true` zemin örneklerini, çimen ve taşları, uzak ağaç sayılarını azaltır. Tarayıcıda yüklenmiş doku atlasıyla oluşturulan zemin normalde 1760 × 1520, hafif sürümde 880 × 760 pikseldir.
- Temas gölgeleri `scene.placements` kayıtlarıyla hazırlanır. Yüklenmeyen varlıklar geçici olarak atlanıyorsa listeyi buna göre süz. Her sahne kendi konumlarını ve dokusunu üretir.
- GLB dışa aktarımında malzeme grupları, köşe renkleri ve dokular korunur. Dış çevre için görüntüleyicinin `EXT_mesh_gpu_instancing` desteği gerekir.

## Ek mahalleler

Yardımcılar yalnızca `createTerrain` ile üretilen ilk grupta bulunur. Girdi koordinatları gruba göre metre cinsindendir.

| Sorgu | Sonuç |
| --- | --- |
| `land.heightAt(x,z)` | Üçgen üzerindeki kot. Su altında dip yüksekliği |
| `land.isWater(x,z)` | Kıyının su tarafında ise doğru |
| `land.waterDepth(x,z)` | Kıyıya göre yatay mesafe. Suyun içinde pozitif, karada negatif |
| `land.roadDistance(x,z)` | Yol kenarına göre yatay mesafe. Yol içinde negatif. Uzakta 6 m ile sınırlı |
| `land.obstacles` | Eklenen ağaç ve kaya merkezleri. Her kaydın `id`, `x`, `z` ve yarıçapı gösteren `r` alanı vardır |

Ek yapıların merkez ve köşe kotlarını karşılaştır. Kenarları suya veya patikaya girmeyen, eğimi az yerleri kullan. Dış çevredeki küçük bitkiler ve ufak çakıllar engel listesine alınmaz.

## Denetim

Oyun bağımlılıkları kurulduktan sonra depo kökünde `node Varliklar/Arazi/dogrula.mjs` çalışır. Yedi iklim, kıyılar, yol ve kot sorguları, yüzeylerin ayrışması, köşe ve üçgen verileri, geometri bütçeleri ve aynı sahnenin tekrar üretilebilmesi sınanır. Tarayıcı görsel kontrolünde Söğüt köprüsünü ve değirmenini, İznik'in batı kıyısını, İzmit iskelesini ve karlı geçidi hem uzaktan hem yakından incele. GLB'yi yeniden açıp aynı açıda kaldırım, kıyı ve bitki yüzeylerini karşılaştır.
