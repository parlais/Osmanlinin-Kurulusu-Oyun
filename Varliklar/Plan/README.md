# Yerleşim atlası

[Yerleşim atlasını aç](Yerlesim.html) · [3B şehirleri gez](../Sehirler.html) · [Üretim planı](plan.json) · [Konumlar](yerlesim.json)

Atlas, [bölüm planındaki](../../Kaynak/plan/bolumler.txt) 120 alt seviyenin her birini 64 × 52 metrelik bir sahneye bağlar. 10 hükümdar dönemi ve üç bölümlük Fetret geçişi boyunca 480 görevin her biri belirli bir konuma bağlıdır. Bunlar oyun için tasarlanan taktik mahalle ve sefer kesitleridir. Kentlerin gerçek boyutları, yolları ve tarihî yapıları temsilen gösterilir. [Tarihî şehir katmanı](../Tarih/Sehirler/) tarih ve coğrafya eşlemelerini ayrı tutar. [Manzara paftaları](../Manzara/) her bölüm için bir çevre çizimi sağlar. Bir sahnenin hazırlanması o bölümün oynanabildiğini göstermez.

## Atlası kullanma

Sol dizinde bölüm, yer, görev, kişi veya model kimliği ara. **Varlıklar** sekmesinde doğrudan bir yapı, eşya, kadro üyesi ya da dönem portresine ulaşabilirsin. Küçük ekranda sol üstteki düğme dizini açar.

- Harita üzerindeki numaralardan veya sağdaki görevlerden birini seç. Üstteki **3B gez** bağlantısı aynı sahneyi 3B gezginde açar.
- Renkli katman düğmeleri yapıları, insanları, eşyaları, çevreyi ve hedef işaretlerini ayrı ayrı gizler. **Izgara** 4 metrelik kılavuzları ve döndürülmüş taban sınırlarını gösterir.
- Tekerlek veya iki parmakla yakınlaştır. Büyütülmüş haritayı sürükle. Klavyede `+`, `-` ve `0` yakınlaştırma, uzaklaştırma ve sıfırlama işlemlerini yapar. Sağ ve sol oklar bölümler arasında geçer. `/` aramaya gider.
- Seçili kayıtta merkez, yön, ölçek, taban ölçüleri ve varsa dayanağı görünür. Aynı nesnenin sahne içindeki diğer örneklerine veya yer aldığı başka bölümlere geçebilirsin.
- Pafta düğmeleri komşu dizinlerdeki özgün çizimleri açar. Harita çevrimdışı çalışır. Çizimleri, GLB dosyalarını ve 3B bağlantılarını korumak için `Varliklar` klasör yapısını birlikte taşı.
- Bir seçim doğrudan [İzmit iskelesi](Yerlesim.html#izmit/izmit-dock-1), [Edirne köprüsü](Yerlesim.html#edirne/edirne-edirne-bridge-1) veya [Haliç](Yerlesim.html#halic) gibi bağlantılarla paylaşılabilir.

## Üretim sırası

| Aşama | Kapsam | Kaynak |
| --- | --- | --- |
| P0 | Söğüt, Dimbos, Bursa, Pelekanon, İznik ve İzmit'teki mekân ve nesneler | [Mekân](../Mekan/) ve [eşya](../Esya/) |
| P1 | Diğer bölüm ve şehirlerdeki mekân ve nesneler | [Mimari paftalar](../Mekan/Referans/) ve [eşya paftaları](../Esya/Referanslar/) |
| P2 | 36 görevli ve 6 birim veya halk tipi | [Kadro paftaları](../Kadro/Referanslar/) |
| P3 | 10 hükümdara ait 32 dönem görünümü, her biri ön ve profil | [Hanedan paftaları](../Hanedan/Referanslar/) |

P0 ve P1 birlikte 48 mimari varlık ile 68 eşya, araç ve çevre öğesini kapsar. İlk 18 yapı [yapı planındaki](../../Kaynak/plan/yapilar.txt) sırayı izler. Üç gelişim basamağı, aynı yapının taban zarfını kullanır. 18 çevre yapısı ve 12 kente özel yapı diğer mimari modelleri oluşturur. Gelişim basamakları ve Tripo seçenekleri aynı kimliği paylaşır. Bu yüzden 190 ana kayıt sabit kalır. [Tarihî yapılar](Sahne-Anitlari.md) sahneye göre eklenen veya yerel bir yapının yerine kullanılan ayrı bir koleksiyondur.

Kadro için 624 konum ayrıldı. [Kodla modellenen figürler](../Kadro/DEVIR.md) ile [Studio kopyaları](../Tripo/README.md) aynı tabana yerleştirilir. Hükümdarların 3B modelleri kullanıcı onayını bekler. Dönem portreleri yalnızca zaman çizelgesine bağlanır, yerleşimlerde hükümdar modeli bulunmaz. [Hükümdar çizelgesi](../../Kaynak/oyun3d/vakit.js) ilk saltanat ve tahta dönüş tarihlerini belirler. 6.08 ve 6.09 bölümlerinde II. Mehmed, 6.10'da yeniden II. Murad görünür. Fetret'te portre alanı boştur. Eski oyunun portreleri `legacyReference` alanında ayrı izlenir.

## Şehirlerin ayırt edici yapıları

| Pafta | Yapı | Kullanıldığı alt seviyeler |
| --- | --- | --- |
| M07 | Bursa iç kalesi | 1.12, 2.01, 2.02 |
| M07 | İznik kapısı | 2.04, 2.05 |
| M07 | İzmit liman hisarı | 2.06 |
| M07 | Edirne taş köprüsü | 3.02 |
| M07 | Rumeli Hisarı | 7.02 |
| M07 | Theodosius sur kapısı | 6.03, 7.05 |
| M08 | 1453 öncesi minaresiz Ayasofya | 6.03, 7.05 |
| M08 | Galata Kulesi | 7.04, 7.06 |
| M08 | Bursa Yeşil İmaret | 5.07, 6.01 |
| M08 | Kahire avlu evi | 9.08 |
| M08 | Süleymaniye Camii | 10.15, 10.18 |
| M08 | Viyana evi | 10.05 |

Edirne'nin köprüsü dönem anlatısı için tasarlanmıştır. Bursa'nın 1326 sahnesinde iç kale ve iaşe hattı vardır. Yeşil İmaret ilk kez 5.07'de görülür. Ayasofya minaresiz biçimiyle yalnız 1422 ve 1453 kuşatmalarında görünür. Top yolu 7.03'te dökümhaneyle bağlantılı ahşap köprüyü kullanır. Kahire'de kervansaray ve mescit kuzey surunun içindedir. Hurmalık, pazar, depolar ve avlulu evler iki ayrı yolu izler. Süleymaniye'de şantiye ile tamamlanmış külliye farklı sahnelerdir. Seferlerdeki kişilerin konumları, oynanışta üstlendikleri görevleri temsil eder. Örneğin 7.12’deki Ali Kuşçu masası, İstanbul’daki bilim çalışmalarını seferle aynı döneme bağlar. Tarihî katılım kanıtı olarak kullanılmamalıdır.

## Veri sözleşmesi

`plan.json` içindeki `periods`, `assets` ve `missions` dizileri dönemleri, üretim kayıtlarını ve görevleri içerir. Dosya yolları deponun köküne göredir.

| Alan | Anlamı |
| --- | --- |
| `assets[].id` | Sahne ile modelin paylaştığı değişmez kimlik |
| `category` ve `layer` | Üretim grubu ve harita katmanı. Örneğin çam ağacı eşya üretiminde, çevre katmanındadır. |
| `periods` ve `scenes` | Varlığın yer aldığı dönem ve sahneler. Kişinin uygun olduğu tüm dönemler ayrıca `character.available` içindedir. |
| `dimensions` | Ölçek uygulanmadan önce ayrılan yerel en ve derinlik, metre |
| `expectedReferences`, `references`, `slot` | Hedef paftalar, doğrulanmış PNG'ler ve ilk paftadaki 1'den başlayan sıra. Çok satırlı paftalar üstten aşağıya, her satır soldan sağa okunur. |
| `source`, `targetModel`, `model` | Var olan kaynak, planlı GLB yolu ve doğrulanan paket dosyası |
| `status` | `plan`, `cizim`, `model` veya `onay-bekliyor`. Bir model kaydı GLB varlığını gösterir. Sanat onayı ayrıca verilir. |
| `budget` ve `measurement` | Planlanan ve GLB üstverisinden ölçülen üçgen sayısı ile dosya boyutu. Hedefin aşılması bilgi amaçlı raporlanır. |
| `upgrades`, `alternative`, `tripoSource` | İkinci ve üçüncü yapı seviyeleri, ayrı paket çeşidi ve özgün Tripo indirmesi. Atın sıkıştırılmış kaynağı ile dönüştürülmüş GLB ayrı tutulur. |
| `production.models` | Mevcut temel, gelişim, çeşit ve ham Tripo dosyalarının ayrı sayıları |
| `missions[].landscape` | Çevre paftasının yolu ve 1–6 arası hücre numarası. İki sütun ve üç satır soldan sağa okunur. |
| `missions[].tasks[].placementId` | İlgili sahnede görevin işaretlediği örnek kimliği |
| `mapLinks` | [Oyundaki](../../Kaynak/oyun.html) 900 × 750 piksel temsili harita noktaları, beş dinamik arsa ve Orhan seferinin bölge eşlemeleri |

`yerlesim.json` içindeki `scenes` nesnesinde her sahne kendi anahtarıyla saklanır. İlk altı kayıt ana duraklardır. Tüm seferin sırası için `plan.json` içindeki `missions` dizisini kullan.

- Taban merkezi `(0, 0)`. X doğuya, Z güneye, Y yukarıya artar. Dünya sınırları `[-32, 32]` ve `[-26, 26]` metredir. Yapılar +Z yönüne bakar. `yaw`, Y ekseninde radyandır. `scale` bütün eksenler için ortaktır.
- `placements` içindeki `asset` envanteri, `id` tek bir konumu, `group` o konumun sahne içindeki işlevini gösterir. `y` verilmemişse sıfırdır. Tekneler ve liman zinciri su yüzeyinde `y=-0.05` kullanır. Gerçek su çekimi 3B gösterimde ayrıca uygulanabilir.
- Üst üste konan nesnelerde `support` taşıyıcı konumunu gösterir. Masa, seki ve sandık için ölçek öncesi üst yüzey yükseklikleri sırasıyla 0,82 m, 0,49 m ve 0,68 m'dir.
- `roads` ve `roadWidths` yol eksenleri ile tam genişlikleridir. `water` su çokgenlerini, `lights` fener ve ateş kaynaklarını tutar. `lighting`, `biome`, `focus` ve `focusId` saat, bitki örtüsü ve ilk bakılacak noktayı belirtir.
- Görselleştirici bir sahne açarken yalnız ilgili örneklerin `asset` değerlerini yükleyebilir. Aynı ağın tekrarları geometri ve malzemeyi paylaşır. [Sahne kurucusu](../Atolye/dunya.mjs) Studio teknesi için su kesimini uygular. [Nesne destekleri](../Esya/modeller.mjs) doğrudan sahneye eklenir.

## Yeniden üretim ve denetim

Çalışma dizini depo köküdür. Üretici ve veri denetçisi Python 3.10 veya üstünün standart kütüphanesini kullanır.

```sh
python3 Varliklar/Plan/uret.py
python3 Varliklar/Plan/dogrula.py --yeniden
```

Yeni pafta veya model dışa aktarıldığında yerleşimi değiştirmeden envanteri ve atlası güncelle.

```sh
python3 Varliklar/Plan/uret.py --envanter
node Varliklar/Plan/katalog.mjs
node Varliklar/Atolye/paket.mjs
python3 Varliklar/Tripo/Galeri/galeri.py --strict --test
python3 Varliklar/Plan/dogrula.py --asama hanedan --yeniden
python3 Varliklar/kontrol.py
```

Belirli bir teslim aşamasında tüm dosyaların gelmesini zorunlu tutmak için ilgili denetimi seç.

```sh
python3 Varliklar/Plan/dogrula.py --asama mekan-esya --yalniz-cizim
python3 Varliklar/Plan/dogrula.py --asama esya
python3 Varliklar/Plan/dogrula.py --asama mekan
python3 Varliklar/Plan/dogrula.py --asama mekan-esya
python3 Varliklar/Plan/dogrula.py --asama kadro
python3 Varliklar/Plan/dogrula.py --asama hanedan
```

`mekan` 48 mimari temel modeli ve 36 gelişim dosyasını, `esya` 68 ana modeli denetler. `kadro` ilk iki grubu, 42 görevli ve birim modelini, ayrıca kayıtlı çeşitlerini kapsar. `hanedan` bunlara yalnız yeni hükümdar paftalarını ekler. Hükümdar modeli beklemez. `--yalniz-cizim` seçeneğinde aşamanın GLB teslimi zorunlu tutulmaz.

Denetçi görevleri, dönem kısıtlarını, tarihî yapıların doğru kentlerde olduğunu, döndürülmüş zemin sınırlarını, nesne kesişimlerini, yol koridorlarını, su ve kara ayrımını, masa üstü destekleri ve ışık eşlemelerini denetler. Geometri denetimi plan tabanı üzerinde çalışır. Hareketli karakterlerin yolları ve kamera önündeki görünürlük ayrıca oyun içinde sınanmalıdır.

İsteğe bağlı tarayıcı testi Python Playwright ve Chromium gerektirir. Geçici bir yerel sunucu açar. `--tumu` 1440 ve 390 piksel genişliğinde her görevi ve varlık kaydını seçer.

```sh
python3 Varliklar/Plan/arayuz_test.py --tumu --uc-boyut
python3 Varliklar/Plan/katalog_test.py
node Varliklar/Tripo/kadraj_test.mjs --ui
```

[Kadraj denetimi](../Tripo/kadraj_test.mjs) Node.js 24 ile her modelin kendisini ve ilk sahnesindeki yakın görünümü sınar. `--all` aynı nesnenin diğer sahnelerdeki yerleşimlerini de açar. Ağaç, kaya, sur ve diğer geometriye çarpan görüş ışınları ayrı kaydedilir.

## Düzenleme noktaları

- [sahne-listesi.txt](sahne-listesi.txt) bölüm adı, zaman, iklim, odak ve sahne notlarını saklar. [gorevler.txt](gorevler.txt) dört görevin sırasını ve ek varlıkları belirler.
- [sahneler.py](sahneler.py) ilk altı durağı, [kara.py](kara.py) kara seferlerini, [su.py](su.py) nehir ve kıyıları, [kent.py](kent.py) kentleri ve şantiyeleri kurar. [sokaklar.py](sokaklar.py) ana hedefler yerleştikten sonra boş parselleri düzenler.
- [olculer.py](olculer.py) kimlik ve ölçüleri, [geometri.py](geometri.py) geometrik testleri, [envanter.py](envanter.py) dosya ve pafta eşlemelerini içerir. [denetci.tpl](denetci.tpl) bağımsız atlasın kaynağıdır.
- Kaynakları değiştirdikten sonra `uret.py` ile [plan.json](plan.json), [yerlesim.json](yerlesim.json) ve [Yerlesim.html](Yerlesim.html) dosyalarını birlikte üret.
