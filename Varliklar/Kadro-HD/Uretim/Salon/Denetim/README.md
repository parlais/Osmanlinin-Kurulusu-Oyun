# HD karakterler için konum denetimi

[Ölçüm kaydı](Denetim.json) 42 HD karakteri, 168 hareketi ve 624 başlangıç noktasını kapsar. Teslimdeki galeride HD karakterler sahneye yerleştirilebilir. Oynanabilir ana seferde eski hareket dosyaları korunur.

## Denetimi yineleme

Depo kökünde Python 3.10 veya üzeri, NumPy, SciPy ve Node.js ile çalıştırın. İlk yol oyun deposu, ikinci yol ise Sahneler ve Kadro-HD klasörlerinin bulunduğu teslim köküdür. Araç GLB dosyalarını açar, raporu standart çıktıya yazar. Arşivi diske çıkarmaz.

```sh
python3 aktar.py --kur --grup temel harita kadro
python3 aktar.py --kur --dosya Sahneler.zip
python3 -B Varliklar/Kadro-HD/Uretim/Salon/Denetim/denetle.py . Teslim --zip --klip --oyun --taban-raporu
```

`--ayrinti` seçeneği her karakter noktası için gerçek 3B sahnedeki en yakın yapı veya eşyayı, yönü ve eski ağın dönüşüm farkını ekler. Bazı meslekler için en yakın ilişkili nesne veya kişi ayrıca gösterilir. Bunlar inceleme örnekleridir. Görevlerin bağlandığı kesin kimlikler `Plan/plan.json` içindeki `tasks[].placementId` alanından doğrulanır.

## Bulgular

- 120 plandan 116’sında karakter var. Diğer dört planda kişi bulunmuyor. 90 kişi hedefli görev, 624 gerçek GLB yerleşimi ve düzenlenebilir ZIP arşivindeki karşılıkları eşleşti. 2.06 sonuna kadar 18 görev sahnesi ve 117 plan noktası var. Bu sayılar ana oyun haritasında aynı anda görünen karakter sayısını vermez.
- İlk planda kalan yapı adları Atölye ile karşılaştırıldığında 39 sahnedeki 75 konumun en yakın üç kaydı farklıydı. Bunlardan 16’sında ilk kayıt da değişiyordu. Dönem uyarlaması 103 sahnede 356 varlık değiştiriyor. Güncel sayfanın ve JSON’un 1.872 yakınlık kaydı gerçek GLB içerikleriyle uyuştu. Mesafeler yapı ve eşya merkezlerine kuş uçuşu ölçülür.
- 42 HD gövdenin boyu ve yönü kayda uyuyor. İskeletin başlangıç duruşunda her modelin en alttaki noktası zemine oturuyor. Her ayakkabıda ayrı ayrı aranan 1 mm sınırını dört modelin sol ayağı aşıyor. K01'de 1,5632 mm, K09'da 1,5884 mm, K12'de 2,0052 mm, K24'te 1,3174 mm. Bu değerler animasyonun ilk karesiyle karıştırılmamalı. `--taban-raporu` bu dört farkı `dinlenmede_bir_mm_ustu` alanına kaydederek kalan kontrolleri sürdürür. Bu seçenek yoksa denetim ilk farkta durur.
- 624 yerleşimde gerçek arazi üçgenleriyle ayakkabı tabanları arasındaki en büyük fark 2,00524 mm. 35.610 hareket anahtarında en düşük yerel ayakkabı kotu −0,098 mm. 6 mm altına inen klip anahtarı yok. Koşuda iki ayağın havada kaldığı anlar var. Bu test anahtarlar arasındaki geçişleri ve tüm kostümün dinamik çarpışmalarını kapsamaz.
- İznik 2.05’te dört öğrenci Dâvûd-i Kayserî’ye 2,95–4,22 m uzaklıkta. Yön sapması en fazla 11,87°. Bursa’da Eleni dokuma tezgâhına 2,40 m uzaklıkta. Edirne’de Marko’nun baktığı köprü, `edirne-edirne-bridge-1` konumunda kullanılan Ahşap köprü. Kalıcı konum kimliği, dönem modelinin adından ayrı tutulmalı.
- Söğüt pazarında Ayşe tezgâhı yanına alıyor. Yenişehir’de Selma’nın en yakın çuvalları arkasında. İki örnekte de kayıtlı başlangıç açısını korumak mümkün. Nesneyle doğrudan etkileşim sırasında yön hedefe çevrilebilir.

## HD modeli bağlama

1. Kişiyi `oyun` kimliğinden, kopyayı `konum` kimliğinden bul. Ali Usta’nın eski hareket kaydındaki kodu `Arşiv`, yeni kodu `K32`. Ortak anahtar `ali`.
2. Dünya birimi metre. +Y yukarı, +Z ileri ve haritanın güneyi, +X doğu. Yerel +Z yönü dönüşten sonra `(sin(yaw), 0, cos(yaw))` olur. Açı radyandır. Bu 624 noktada ölçek 1, Y 0. Yeni HD gövdenin yüksekliği kendi geometrisinde hazır.
3. Atölye’de `entry.transform`, GPU örnekli GLB’de `extras.placements[].matrix`, düzenlenebilir arşivde `extras.placementId` taşıyan üst düğüm aynı yerleştirme işlemini verir. Bunlardan yalnız biri uygulanır. Önceki ağın alt düğümünü veya GPU örnek matrisini yeni gövdeye aktarmak ikinci bir ölçek ve yön düzeltmesi ekler. Eski ayar 548 yerde −90°, 76 Hamal örneğinde 180° döndürür. 622 noktada Y sıfırdan farklıdır. Örneğin Ayşe bu durumda 2,79 m boyunda görünür ve ayakları 0,835 m yukarı taşınır.
4. Ana oyundaki parseller ve kervan durağı kendi yerel dönüşümlerini kullanır. `Kaynak/oyun3d/kervan.js` ve `hareket.js` içindeki düğüm hiyerarşisini koru. Görev planı koordinatlarını bu alana doğrudan taşımak hatalı olur.
5. İncelenen ana oyun HTML’sindeki 12 ve teslimdeki Sehirler.html içindeki 42 hareket dosyası eski `Hareket/dizin.json` paket özetleriyle aynıydı. HD modeller ayrıdır. Gövde verileri 78 veya 92 eklem içeriyor. Animasyon kliplerini yeni iskeletle birlikte kullan.
