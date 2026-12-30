# Ayşe Hatun’un tezgâh pozu ve keseli hareketleri

K31 için iki ayrı GLB oluşturulabilir. İkisi de `GLB/Ayse-Hatun.glb` dosyasını okur. Oyun kaydı ve etkin model değişmez. Tezgâh için [tam boy](Tezgah.jpg) ve [ayrıntı](Detay.jpg) görselleri, hareketler için [dört ayrı poz](Keseli.jpg) bulunur. Görüntüler doğrudan GLB yüzlerinden, kostümün ve eşyaların özgün kaplamalarıyla çizilmiştir.

| Türev | Kullanım | Üçgen | Eşyalar |
| --- | --- | ---: | --- |
| Ayse-Tezgah | Sabit esnaf pozu | 418.220 | Sol kuşakta 118 mm genişlikte kese ve sağ önkolda katlı dokuma |
| Ayse-Keseli | Dört klipli, 92 eklemli karakter | 327.090 | Sol kuşakta 91 mm genişlikte kese |

Tezgâhta dirsek yaklaşık 90° bükülür. Parmaklar hafifçe kıvrılır, diğer kol eteğin yanına serbestçe iner. İskeletin pozu çift kuaterniyonla harmanlanarak sabit örgüye işlenir. Parmaklar, dirsek, sol kol ve omuz dikişindeki yerel düzeltmeler bu türeve özgüdür. Kumaşın iç katındaki çıkıntı kesilip dikiş kapatılır, katlar önkolun çevresine açılır. Kesenin iki yüzü arasına kendi deri kaplamasından yan körük eklenir.

Hareketlerde kolun önünden geçebilmesi için kese küçültülüp tokaya yaklaştırılır. `K31_Kese` düğümü `Waist` kemiğiyle hareket eder. Her klibe yalnız bu düğümü izleten bir öteleme kanalı eklenir. Gövdenin ikili verisi, iskeleti ve önceki hareket kanalları aynı kalır. Dört poz soldan sağa `idle`, `walk`, `run` ve `greet_01` kliplerinden alınmıştır. Kumaş yalnız sabit pozda kullanılır. Hareketli sürümde salınım veya kumaş fiziği yoktur.

## Doğrulanmış K31 sürümü

[Denetim kaydı](Denetim.json) parmak eklemleri yeniden düzenlenen K31 modeline aittir. Keseli türev, dört klipte de gövdenin ikili verisini ve özgün hareket kanallarını korur. Statik poz kendi parmak açılarını kullanır. Khronos doğrulayıcısı iki çıktıda da hata veya uyarı bulmadı.

| Dosya | SHA-256 |
| --- | --- |
| Ayse-Hatun.glb | `c9417a20fb917210df2868746c4fd7cf8b19155c474c09402acfee29a278316a` |
| Ayse-Tezgah.glb | `3439dfea265ad6920b1ae67a9fb476884e9cd5a5c09faa5a4cd8eb4d8a999cc4` |
| Ayse-Keseli.glb | `6a299a4558a912ad5e185408064f0480e310f15c4b52542e4740f747ad68d2b9` |

Sabit pozda dokuma ile gövde arasındaki en küçük açıklık yaklaşık 0,08 mm, torba ile gövde arasındaki açıklık 0,69 mm. Üst kayış kuşağın içine geçer. [Hareketli kesenin üçgen denetimi](Kese-kesit.json) bağ pozunu ve 677 anahtar pozu kapsar. Torba gövdeyi kesmedi, iki kolda da keseyle kesişim görülmedi. Üst kayış her pozda gövdeye temas etti.

| Klip | Anahtar sayısı |
| --- | ---: |
| `idle` | 461 |
| `walk` | 71 |
| `run` | 39 |
| `greet_01` | 106 |

## Yeniden üretme

Depo kökünde çalıştırın. Bu klasörün konumu `Varliklar/Ayse-Hatun/Uretim/Tezgah` olarak varsayılmıştır. Başka bir yere kopyalanırsa `E` değişkenini o klasöre ayarlayın. Python 3.10 veya üzeri, NumPy, SciPy, Pillow ve Node.js gereklidir. `Kaynak/oyun3d/node_modules` altında projenin `meshoptimizer` paketi hazır olmalıdır.

```sh
A=Varliklar/Ayse-Hatun
E="$A/Uretim/Tezgah"
B="$A/GLB/Ayse-Hatun.glb"
python3 -B "$E/sergi.py" "$B" "$E/sergi.json" --cikti Ayse-Tezgah.glb
python3 -B "$E/tak.py" "$B" "$E/hareket.json" --cikti Ayse-Keseli.glb
```

Her iki araç da var olan çıktının üstüne yazmayı reddeder. `--cikti` verilmezse kurulumu bellekte sınar. Eşyaları `Studio/kese.glb` ve `Studio/kumas.glb` dosyalarından okur ve yanlarındaki JSON kayıtlarından SHA-256 özetlerini doğrular. Yeni bir Studio işlemi yapılmaz. Birim metre, yukarı +Y, ön +Z, karakterin solu +X yönündedir. Eşya düğümleri `K31_Kese` ve `K31_Kumas` ayrı ayrı gizlenebilir.

### Görünümleri yeniden çizme

C++17 destekli `g++` gereklidir. Bu komutlar görüntüleri çalışma dizinine yazar. İlk parametreye önceden üretilmiş türev GLB verilirse `--ayar` çıkarılabilir.

```sh
python3 -B "$E/cizim.py" "$B" Tezgah.jpg --ayar "$E/sergi.json" --en 720 --aa 2
python3 -B "$E/cizim.py" "$B" Detay.jpg --ayar "$E/sergi.json" --en 840 --aa 3 --detay
python3 -B "$E/cizim.py" "$B" Keseli.jpg --ayar "$E/hareket.json" --en 520 --aa 2
```

### Denetim

[Kayıtlı ölçümler](Denetim.json) için Khronos `gltf-validator@2.0.0-dev.3.10` kullanıldı. Paket ayrı kurulmuşsa `NODE_PATH` değişkenini paketin bulunduğu `node_modules` klasörüne ayarlayın. Araç iki GLB’yi sırayla geçici klasörde üretir ve tekrar okur. Özgün doku baytlarını, hareket kanallarını ve çıktı özetlerini doğrular.

```sh
python3 -B "$E/sina.py" "$B" --tum > yeni-Denetim.json
```

- Statik denetim, üçgenlerin düzlem ve kenar uzaklıklarını hesaplar. Kesenin torba kısmı alt %75’tir. Üst kayış kuşağın içine girdiği için kesenin tamamına ait `body_whole_purse` değeri sıfırdan büyüktür. Üç dik yöndeki 1 mm aralıklı ışınlar ayrıca yaklaşık örtüşme hacmi verir.
- `R_arm_self` ve `L_arm_self` için kol, el ve parmak yüzleri gövdenin tüm yüzlerine karşı sınanır. Bir köşeyi paylaşan komşu yüzler bu sayıya katılmaz. Kapalı kumaş yüzeyi için 0,1 mikrometre duyarlılıkla birleştirilen her kenarın iki yönden birer kez kullanılması gerekir.
- `--tum` seçeneği keseyi dinlenme pozunda ve dört klibin 677 anahtar pozunda 1,5 mm aralıklarla örnekler. Tek sayıda yüz geçen ışınlar dışarıda tutulur ve sayıları raporlanır. Sonuçlar örnekler arasında veya daha küçük ölçekte oluşabilecek teması dışlamaz.
- İki ayar dosyası K31’in bu HD örgüsü ve bu iki Studio çıktısına göre hazırlanmıştır. Başka bir gövdeye taşırken kol, kuşak ve kat yerleri yeniden ölçülmelidir.

### Hareketli kesenin yüzey denetimi

Üretilmiş keseli GLB üzerinde bağımsız bir üçgen taraması çalıştırmak için C++17 destekli `g++` ve `Varliklar/Kadro-HD/Uretim/Temas` klasöründeki `temas.py` ile `kesit.cpp` gerekir. Motor başka klasördeyse yolunu `--motor` ile verin.

```sh
python3 -B "$E/kese_kesit.py" Ayse-Keseli.glb > yeni-Kese-kesit.json
```

Araç, kesenin alt %75’ine uzanan yüzleri karakterin tamamına karşı, kesenin tamamını ise iki kola karşı sınar. `bagMaxPairs` ve `armMaxPairs` bir pozdaki en yüksek kesişen üçgen çifti sayısını verir. `strapTorsoKeys` üst kayışın kol dışındaki gövde yüzeyini kestiği pozları sayar. Sorun varsa `reviewSeconds` ilgili saniyeleri gösterir ve araç başarısız çıkış kodu verir.

Denetim aynı düzlemdeki teması, yalnız bir kenar veya noktadaki teması ve 1 mikrometreden kısa kesitleri dışarıda tutar. Anahtarlar arasındaki geçişlerde veya karakterin kendi giysisinde çakışma olmadığını garanti etmez.
