# Beylikten Cihana · Oyun kadrosu

[Galeriyi aç](Kadro.html) ve bir karakter seç. Bir kodu veya adı aratabilir, diğer karakterlere oklarla geçebilirsin. Hükümdarlar ayrı tutuluyor.

[Yüzleri yan yana gör](Kadro.html#yuzler) seçeneğinde her kartta dört görüntü yer alır. Soldan sağa Codex çizimi, eski model, yeni gövdenin ilk Tripo dokusu ve son model görünür. Dar ekranda iki satır hâlinde gösterilir. Karaktere dokunmak yüzünü büyütür. **Kadro** ile geri dönünce seçtiğin görünüş ve süzgeç korunur.

- **Hareket** eski ve yeni modelin hafif sürümlerini eş zamanlı oynatır. Bekleme, yürüme, koşma ve o kişiye ait dördüncü hareketi seçebilirsin. Kamera, yüz yakın planı, iskelet ve zaman denetimleri her iki modele de uygulanır.
- **Yüzler** özgün çizimi ve iki yüksek çözünürlüklü görüntüyü yan yana getirir. İlk Tripo dokusunu ve portre uygulanmış yüzü aynı açıdan inceleyebilirsin. Alt bölümde diğer açılar, yüz ölçümleri ve ayak kayması var.
- **Sahne** karakteri oyunun 3B arazisine, görevdeki yön ve konumuyla yerleştirir. Bir görev seç. Aynı rolden birkaç örnek varsa konum listesini kullan. Günün saatini değiştirebilir ve uzaktan görünümde başka bir karaktere geçebilirsin. Yürüyüş ve koşu burada seçili noktada oynatılır.
- **Yakındakileri canlandır** ile kadraja giren üç kişiye daha kendi bekleme hareketlerini verebilirsin. Yazılımsal çizimde bir ek kişi oynar. Seçili karakterin konumu değişmez.
- **HD oynat** düğmesi, galeriyi yerel sunucudan veya güvenli bağlantıyla açtığında Yüzler sekmesinde görünür. Tek dokunuşla seçili kişinin 8K dokulu modelini açar. Hareket ve Sahne sekmelerinde aynı HD model kullanılır. Daha hızlı görüntü için Yüzler sekmesinden **Hafif sürüme dön** seçeneğini kullan.
- **GLB seç** ile çevrimdışı çalışırken [Modeller](Modeller/) klasöründe karakterin kodunu taşıyan dosyayı açabilirsin. Modelin boyutu ve SHA-256 özeti tarayıcıda doğrulanır. Dosya bilgisayarında kalır. **HD GLB** indirme bağlantısı, iskeleti ve dört hareketi içeren bir kopya verir.

## Hızlı erişim

| Dosya | İçerik |
| --- | --- |
| [Karşılaştırma filmi](Kadro.mp4) | Kişi başına altı saniyelik bölüm. İlk bölümde Ayşe Hatun var. |
| [Üretim raporu](Uretim.html) | Kişi başına Tripo ana modeli, iskelet, hareketler, GLB aktarımları ve galeriye eklenme durumu. Çizelge, rapor hazırlandığında tamamlanmış ana modellerin başlangıç ve bitiş kayıtlarından hesaplanır. |
| [Çizim defteri](Cizimler.html) | 42 kişi ve 294 özgün PNG. Kişi başına üç yakın yüz çizimi ile ön, sol, arka ve sağ tam boy görünüşler. |
| [Yerleşim](Yerlesim.html) | 116 oyun sahnesinde 624 konum, yakındaki yapılar ve nesneler. Buradan **3B sahneyi aç** ile aynı konuma geçebilirsin. |
| [El ve parmak denetimi](Denetim/Eller.html) | HD gövdelerde iki el için hareket anahtarları ve komşu anahtarların ortası. |
| [Hafif görünümü karşılaştır](Denetim/Hafif/Kiyas.html) | HD ve hafif ağda yüzü ve el sırtlarını yan yana gör. |
| [Ölçümler](Olcumler.csv) | Eski ve yeni sürümün klip bazında değerleri. Kayma için küçük değer daha iyi. |
| [Model kayıtları](dizin.json) | Kaynaklar, ayrıntı düzeyleri, doğrulama özetleri, ölçümlerin tanımları. |
| [Konumlar](Yerlesim.json) | Oyun kodları, dönem, görev, yatay konum, yön ve en yakın üç nesnenin merkez uzaklığı. |
| [Ayşe Hatun](../Ayse-Hatun/Beni-oku.md) | Daha uzun karşılaştırma, tezgâh pozu ve keseli hareketli model. |
| [Küfeli hamal](Yan-Modeller/Hamal-Kufeli.glb) | K02 için ayrı, dört hareketli model. [Küfe](Yan-Modeller/Kufe.glb), [genel görünüm](Yan-Modeller/Kufe-Genel.jpg), [hareketler](Yan-Modeller/Kufe-Hareket.jpg) ve [yakın planlar](Yan-Modeller/Kufe-Acilar.jpg). Kayışları kuşağa bağlanan sürümde dört hareketin 752 anahtarında kayış ile kol veya yelek kesişmedi. |

## Çevrimdışı kullanım

Klasörün tamamını bir arada tut. **Kadro.html** portreleri ve çizim önizlemelerini içerir. Bir kişi seçtiğinde **Onizleme** klasöründen yalnız o karşılaştırmada kullanılan hareketli modeller açılır. Toplu ZIP için gereken hafif modeller sırayla okunur. **Sahne.js** sahne açılınca yüklenir. Özgün PNG dosyaları, karşılaştırma filmi ve HD modeller de bu teslimde yer alır.

Güncel bir tarayıcı kullan. Bilgisayarın yerel HTML dosyalarını engelliyorsa bu klasörde `python3 -m http.server 8765 --bind 127.0.0.1` çalıştırıp [yerel galeriyi](http://127.0.0.1:8765/Kadro.html) açabilirsin. Zayıf cihazlarda HD dosyası yerine gömülü önizleme daha akıcıdır. Video bağımsız olarak izlenebilir.

Her iki elde toplam 30 parmak eklemi var. Bekleme ve bazı jestlerde parmaklar bükülür. Yürüme ve koşuda parmakların kendi duruşu sabit kalır, el bilekle hareket eder. Yüz dokusu başı izler. Mimik ve dudak eşleme klipleri yoktur. Kumaş iskeletle birlikte hareket eder. Hızlı pozlarda esneme, kol ve giysi teması veya parmak köklerinde küçük kıvrımlar görülebilir.

Bu klasör bağımsız bir inceleme sürümüdür. Mevcut oynanabilir sefer ve kayıtlar korunur. Sahne düzeni oyunun dönem planından gelir. Konumlar tasarım amaçlıdır ve tarihî haritaların birebir ölçümünü ifade etmez.
