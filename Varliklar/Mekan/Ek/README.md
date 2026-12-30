# Tarihî şehirler için 42 ek yapı

Yedi Codex paftasında altışar görünüm var. Her minyatürün ayrı bir 3B modeli bulunur. [Yapı notları](Kaynaklar.md) ilgili paftayı, model kodunu, tarihî dayanakları ve yorumlanan bölümleri birlikte gösterir. Verilere [yapilar.json](yapilar.json) üzerinden de erişilebilir.

| Pafta | Şehir ve dönem | Sol üstten sağ alta |
|---|---|---|
| [Y01](Referanslar/Y01.png) | Bursa | Saltanat Kapısı, Zindan Kapı, Koza Hanı, Muradiye, Yıldırım Camii, Yıldırım Bedesteni |
| [Y02](Referanslar/Y02.png) | İznik ve İzmit | Yenişehir Kapısı, İstanbul Kapısı, Yeşil Cami, Hacı Özbek Camii, Süleyman Paşa Medresesi, Süleyman Paşa Çifte Hamamı |
| [Y03](Referanslar/Y03.png) | Söğüt ve erken Osmanlı çevresi | Ertuğrul Gazi Türbesi, açık mezar, Çelebi Sultan Mehmed Camii, Darıca Kalesi, Gümüşlü Kümbet, Anadolu Hisarı |
| [Y04](Referanslar/Y04.png) | İstanbul’un Bizans çekirdeği | Valens, Konstantin Sütunu, Kariye, Zeyrek, Aya İrini, Küçük Ayasofya |
| [Y05](Referanslar/Y05.png) | İstanbul ve Edirne | Eski Bedesten, Beyazıt Camii, Şehzade Camii, Edirne Yıldırım Camii, Gazi Mihal Camii, Edirne Bedesteni |
| [Y06](Referanslar/Y06.png) | Konya, 1397 | Alâeddin Camii, Selçuklu Köşkü, Karatay, İnce Minareli ve Sırçalı medreseler, Mevlânâ Türbesi |
| [Y07](Referanslar/Y07.png) | Amasya, 1555 | Harşena Kalesi, Kral Kaya Mezarları, Gökmedrese, Dârüşşifâ, II. Bayezid Külliyesi, Burmalı Minare Camii |

## Referanstan modele

[İstemlerdeki](istemler.json) ortak `stil` metniyle ilgili `paftalar` dizisinin altı maddesi aynı çağrıda kullanıldı. Özgün PNG’ler 1536 × 1024 pikseldir. Her satırda soldan sağa üç görünüm vardır. Üst satır 1–3, alt satır 4–6’dır. Çizimler renk, kütle, siluet ve malzeme için görsel rehberlik eder. Mimari ayrıntılarda yazılı kaynaklar önceliklidir. Örneğin II. Bayezid’in Amasya’daki minarelerinden soldakine düşey çizgiler, sağdakine zikzak desen işlendi.

Oyun kamerasından görülebilmeleri için sütunlar, girişler ve bezemeler büyütüldü. Kayıp ilk evreler yorum içerir. Özellikle Söğüt’te tören yapıları ve Gümüşlü Kümbet’in erken görünümü için kesin dış cephe bilgisi sınırlıdır. Kariye, Zeyrek ve Küçük Ayasofya’da dönemler arasında kalan ana kütle öne çıkar. Haç, minare ve iç mekân dönüşümleri aynı modelde gösterilmez. Mezarın açık haliyle türbesi aynı noktada iki ayrı evreye aittir. Amasya’nın 1555 görünümünde Burmalı Minare Camii’nin sonraki minareleri yoktur.

## Teknik kullanım

```js
import {siteIds, siteNames, siteSizes, createSite, useArchitectureAtlas} from './modeller.mjs';

useArchitectureAtlas(texture);
const id = 'konya-mevlana';
const monument = createSite(THREE, id);
scene.add(monument);
```

- `siteIds` pafta sırasını izler. `siteNames[id]` Türkçe başlığı verir. `siteSizes[id]` dizisindeki iki sayı X genişliği ve Z derinliğine tanınan üst sınırdır. Birim oyun metresidir. Örnek sınırlar kaynakta geçen tarihî ölçüleri temsil etmez.
- Taban merkezi sıfırda, en alt nokta Y = 0’dadır. Y yukarı, ön cephe +Z yönündedir. Her örneğin ölçeğini üç eksende aynı oranda değiştirin. Kapılarda yerel Z boyunca geçiş korunur.
- Ortak [mimari doku](../Referans/Doku.png) sRGB ile yüklenir. Doku yüklenmezse `useArchitectureAtlas(null)` ile aynı geometri düz renkte çalışır. Tek modelde en çok iki yüzey grubu vardır.
- Sütun, kubbe, revak, kemer ve duvar kesitleri [ortak.mjs](ortak.mjs), [selcuklu.mjs](selcuklu.mjs) ve [harsena.mjs](harsena.mjs) dosyalarında kurulur. Yedi ayrı `yNN.mjs` dosyası ilgili paftanın tamamını üretir. Mimari araçları üst dizindeki [geometri.mjs](../geometri.mjs) ve [parcalar.mjs](../parcalar.mjs) sağlar.
- Tarihî haritalarda konum ve görünürlük yılını [şehir verisi](../../Tarih/Sehirler/) belirler. Oyunun 64 × 52 metrelik görev sahneleri taktik yerleşimlerdir. Bu ek modeller çekirdek varlıkların kimliklerini koruyan ayrı bir gruptur.

## Denetim

Depo kökünde, projenin Three.js bağımlılıkları kurulu bir ortamda aşağıdaki komutlar çalışır.

```sh
node Varliklar/Mekan/Ek/dogrula.mjs
python3 Varliklar/Mekan/Ek/gorunum.py
python3 Varliklar/Mekan/Ek/gorunum.py --arka
python3 Varliklar/Mekan/Ek/gorunum.py 6 7 --duz
```

Node testi görsel bütünlüğünü, altılı eşleşmeyi, kaynak kayıtlarını, sabit kimlikleri, taban sınırını, birim normalleri, UV aralığını, sıfır alanlı üçgenleri ve doku değişiminde geometrinin aynı kaldığını sınar. Yapı başına üst sınır 15.000 üçgendir. Bursa ve İznik’in dört kapısında ve Valens’in iki katında, iki yönden toplam 192 ışın geçiş açıklığını denetler. Her biri için bitişikteki taşıyıcı kısmın da mevcut olduğu kontrol edilir.

İsteğe bağlı görünüm testi Python Playwright ve Chromium kullanır. Geçici yerel sunucuda altışar modeli ortografik olarak çizer. Ön, arka veya dokusuz denetim çıktıları git kapsamı dışındaki `__pycache__/` altında kalır. Özgün referans PNG’lerine yazılmaz.
