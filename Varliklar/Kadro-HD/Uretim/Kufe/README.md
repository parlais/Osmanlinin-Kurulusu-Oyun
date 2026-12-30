# K02 hamalın çıkarılabilir küfesi

Bu araç mevcut hamalın üstüne tek bir askılı küfe takarak ayrı GLB üretir. Asıl modele, oyun koduna ve Studio oturumuna yazmaz. Hareket kanallarını, 78 eklemi, gövde yüzeyini ve özgün BIN bölümünü korur. Küfe için yeni eklem gerekmez.

[Genel görünüm](Genel.jpg) · [Omuzlar](Omuzlar.jpg) · [Bağlantılar](Baglar.jpg) · [Bekleme ve eğilme](Hareket.jpg) · [Kliplerden seçilen açılar](Acilar.jpg) · [Denetim sonuçları](Denetim.json)

## Kaynak

Ölçülen K02 gövdesinin SHA-256 özeti `3135d064a8c1c0c4095681f0dbfed6859a42c683d4540a7305af40fb9ea26bce`. Uzunluklar modelde metre cinsindedir. +Y yukarıyı, +Z önü, +X karakterin solunu gösterir. Örgülü kabuk bağ pozunda 45,30 cm genişliğinde, 52,07 cm yüksekliğinde ve 21,83 cm derinliğindedir. Bu ölçüler kayışlar ve sırt destekleri hariçtir.

## Ölçülen sonuç

Varsayılan 0° konumunda dört klibin toplam 752 anahtarı tarandı. Küfe, destekler, kayışlar ve tokalar iki elden ayrı kaldı. Bağ pozunda, 18° öne ve 12° geriye eğilme provalarında ek parçalar bedenden ayrı kaldı. Üst kayış uçları kapağın 3,79–4,48 mm içine oturuyor. Dört bağlantıda omura göre kayma 0,001 mm altında.

Kayış kuşağın dışından geçiyor. 752 anahtar boyunca kollar ve yelekle kesişme görülmedi. Kayışların serbest kısımları örgüden en az 7,175 mm, sırt yastıklarından 16,108 mm, plaka ve perçinlerden 1,775 mm uzakta kaldı. [Açı karşılaştırması](Acilar.jpg) her klibin en büyük yerel boy değişimini önden çapraz ve yandan gösteriyor.

| Hareket | Anahtar | Kesişen anahtar | En büyük yerel değişim anı | Kayış ve değişim |
|---|---:|---:|---:|---|
| Duruş · `idle` | 461 | 0 | 5,667 sn | sağ · %10,58 uzama |
| Yürüyüş · `walk` | 71 | 0 | 1,600 sn | sağ · %37,81 uzama |
| Koşu · `run` | 39 | 0 | 0,300 sn | sağ · %40,52 uzama |
| Eller belde · `wait` | 181 | 0 | 2,733 sn | sol · %45,74 uzama |

Beklemede özgün gövde ve kuşağın 2 mm'den fazla içine giren el yüzeyinin en yüksek oranı solda %0,24 ve sağda %0,94. Tüm kayış boyunca en büyük boy artışı %4,58. En büyük yerel boy değişimi eller belde sırasında sol kayışın 60. aralığında 2,733 saniyede %45,74 uzama. Bu bölgede deri yakın çekimde gerilmiş görünebilir.

Khronos denetimi hem küfeli GLB'de hem bağımsız küfede sıfır hata ve sıfır uyarı verdi. Ek parçada 21.902 üçgen var. UV dikişlerinde 2.183 tekrarlı köşenin iskelet ağırlıkları eşleşiyor. Dosya büyüklükleri ve SHA-256 özetleri [denetim kaydında](Denetim.json).

## Çalıştırma

Klon kurulumu, yeni kayış geometrisi ve denetim için [kurulum kılavuzunu](KURULUM.md) izleyin.

## Kullanım

Küfeli türevde `K02_Kufe` adlı ikinci yüzey aynı iskeleti kullanır. Three.js sahnesinde örneğin `model.getObjectByName("K02_Kufe").visible = false` tüm yükü, kayışları ve donanımı birlikte gizler. `true` yeniden gösterir. `--tek` ise bağımsız, iskeletsiz, bağ pozundaki parçayı verir. Tekil parçanın kayışları bir karaktere bağlanıncaya kadar esnemez.

- Özgün küfe `Varliklar/GLB/Cesit/porter-tripo.glb` içinden alınır. SHA-256 özeti kayıtlı kaynakla karşılaştırılır. Aynı UV adasındaki kaynak kenarları kendi içinde kesilir. 250 köşeli tek halka, 248 üçgenli örgü kapakla kapatılır.
- Üç 2048 × 2048 haritanın her birinde dış yüzün UV sınırları ve yakın örnekleri korunur. Küfeye ait 499.433 pikselin renk değerleri her haritada PNG tekrar çözülerek karşılaştırılır. Kapağın örgüsü aynı küfenin arka yüzünden aktarılır. Dikişli kayışlar, astar, sırt yastıkları ve tokalar için ayrılan bölgeler özgün piksellerle çakışmaz.
- Küfe, sırt yastıkları ve perçinli plakalar yüzde yüz `Spine02` ağırlığı taşır. İskelet zaten dünya dönüşümünü uyguladığından ikinci kez bir kemik düğümüne bağlamayın. Askıların iki ucu plakalarla birlikte hareket eder. Askıların göğüs ve omuz bölümleri yeleğin gerçek yüzeyinden alınan, kesit boyunca değişen ağırlıklarla esner.
- Kuşak seviyesindeki geçiş K02 için 752 anahtardan kalibre edildi. Her kayışın 118 kesitinden 2–115 arasındaki serbest bölümde komşu iki kesitin tüm köşelerini ve aradaki yüzleri içeren kutular kullanılır. Yükün eksenlerinde bu kutuların örgü, sırt yastıkları ve bağlantı parçalarının kutularıyla en az ayrımı `yukBoslukAltSinirMm` alanındadır. 0–1 ve 116–117 numaralı uç kesitler yükün içine oturur ve `baglanti` altında ayrıca sınanır.
- Çıkışta üst üste gelen UV köşelerinin konumu ve ağırlığı, iskeletin değişmediği, özgün kaynak tamponunun korunduğu ve kabuğun her kenarını iki yüzün zıt yönde kullandığı sınanır. Meshopt kullanan modeller Khronos doğrulayıcısına bellekte açılmış olarak gönderilir.

## Ölçümü yorumlama

- `--tara` bağ pozunu ve dört klibin tüm kayıtlı zamanlarını denetler. `one` ve `geriye` ayrıca, bağ pozunda bel ile iki omura dağıtılan 18° öne ve 12° geriye eğilme provalarıdır. Bunlar oyuna klip olarak eklenmez.
- `baglanti` içindeki plaka ve kapak kesişimleri askı uçlarının bağlantı delilleridir. `gomuluMm` her uçtaki köşelerin kapak düzleminin ne kadar arkasında kaldığını gösterir. `ucKaymaMm` hareket boyunca iki ucun ortasında omura göre en büyük kaymadır.
- `bagAciklik` bağ pozunda askıların ve desteklerin giysiye en yakın mesafesini verir. 4 mm yarıçapta aday yoksa `minimum_mm` alanı boş kalır. `degisimYuzde` orta çizginin tüm uzunluğunu, `kesitYuzde` ise komşu kesitler arasındaki en yerel değişimi ölçer. Bunlar deri dayanım testi değildir.
- `kesitMm` bir karede iki ağ arasında oluşan kesişim çizgilerinin toplamıdır. İçeri girme derinliğini bu sayıdan okumayın. Eş düzlemli temaslar ve 0,001 mm'den kısa kesitler dışarıda kalır. `eldeKesit` ek parçalarla elin kesiştiği anahtarları sayar. `--kusak` eklenince `wait` klibinde elin özgün beden ve kuşağa göre durumu ayrıca ölçülür.
- `--gorus` her gerçek üçgen kesişiminin orta noktasından 0°, 16° ve 32° yükseklikte 12 yatay yöne ışın yollar. Bir yüzey araya giriyorsa o kesit bu açıdan gizlidir. `acilar` satırları sırasıyla yatay dereceyi, düşey dereceyi, o açıdaki en yüksek görünür uzunluğu mm cinsinden ve bunun ilk görüldüğü saniyeyi verir. Açılar dünya eksenlerine göredir. Bağ pozunda sıfır yatay açı karakterin karşısıdır. 90° karakterin solundan, 180° arkasından bakar.
- `--acilar` çıktısında sütunlar soldan sağa `idle`, `walk`, `run`, `wait` sırasındadır. İlk sıra en uzun görünür kesitin olduğu yönü ve anı gösterir. Dışarıdan görünür kesit bulunmazsa ön çapraz açı alınır. Alt sıra en uzun toplam kesitin olduğu anı yandan gösterir. Hiç kesişim yoksa iki sıra da en büyük yerel boy değişiminin anını gösterir. Her karenin açısı ve zamanı `aciGorseli` alanındadır.
- `--sinama` ya da tek başına `sinama.py` açıkta ve kapalı bir küp içinde aynı 80 mm kesişimi sınar. İki ölçümde de gerçek kesişim bulunmalıdır. Yalnız ilkinde kameradan görünmelidir. K02 yüzeyleri tek taraflı olduğundan arkası kameraya dönük üçgenler görünür toplamına alınmaz. Bu eleme de örnek bir geometriyle kontrol edilir.

Kontroller ara zamanları, her olası kamera konumunu veya fizik tabanlı bir kumaş çözümünü kapsamaz. Her üçgen çifti bir kesit orta noktasıyla örneklenir. Çok kısa ya da kısmen örtülü parçalar için görsel inceleme önemlidir.
