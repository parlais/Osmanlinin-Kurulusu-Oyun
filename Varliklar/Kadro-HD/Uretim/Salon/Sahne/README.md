# Galerideki görev sahnesi

**Sahne** sekmesi seçili kişinin göründüğü görev yerlerini açar. İlk menüde dönem, görev numarası ve yer adı vardır. Örneğin Ayşe Hatun'u Söğüt, Söğüt pazarı ve Yenişehir'de görebilirsin. Aynı kişi görevde birden çok kez yer alıyorsa **Konum** menüsü açılır. İznik Medresesi'ndeki dört öğrenci buna örnektir.

- **Uzaktan gör** çevreyi ve hazır kişilerin adlarını gösterir. Başka birini seçmek için karaktere, görünür etiketine veya **Sahnedekiler** menüsüne dokun. **Seçiliye dön** kamerayı seçilen kişiye yöneltir.
- Sürükleyerek kamerayı döndür. Fare tekerleği, iki parmak veya artı ve eksi düğmeleri yakınlığı değiştirir. Çizim alanı klavye odağındayken yön tuşları kamerayı, boşluk oynatmayı denetler. Esc galeriye döner.
- Bekleme, yürüme, koşma ve kişinin kendi jesti arasından seçim yap. Hareketler görev noktasında oynar. Duraklatınca o anki poz korunur. Tarayıcıda hareket azaltma açıksa ilk poz duraklatılmış gelir.
- **Yakındakileri canlandır** başlangıçta kapalıdır. Bu düğme yalnız aynı sahnede başka hazır konum varsa görünür. Açıldığında kameranın gördüğü en yakın üç ek konum kendi bekleme hareketlerini oynatır. WebGL kullanamayan tarayıcıda sınır bir ek konumdur. Sayaç etkin ek konum sayısını ve sınırı gösterir. Başka birini göremiyorsan biraz uzaklaş veya kamerayı çevir. Çok uzaktan yalnız seçilen kişi hareketli kalır.
- Günün saati menüsünden şafak, gündüz, gün batımı veya geceye geç. Yeni göreve geçildiğinde o sahnenin kayıtlı ışığı açılır.

## Kaynaklar ve kapsam

Galerideki 3B yerler oyun ölçeğinde görev sahneleridir. Konumlar ve yönler `Plan/yerlesim.json` içindeki üst düzey `placements` kayıtlarından okunur. `Plan/anitsahneleri.mjs` içindeki `adapt` dönem yapısını seçer. Gerçek dünya koordinatları ve tarihî konum güven dereceleri Şehirler görünümündeki tarihî haritalarda yer alır. Ekranda Atölye'nin ilişkilendirdiği harita kesitinin yılı görünür. İki merkezli Fetret sahnesinde savaştan önceki Bursa haritası kullanıldığı için görev döneminin tarih aralığı gösterilir. Bu görünüm kaydedilmiş seferi değiştirmez.

`Atolye/sahne.mjs` içindeki `Stage` geometriyi oluşturur ve bakış açısını seçer. `Atolye/canli.mjs` içindeki `MotionLayer` iskeletleri, bağımsız klipleri ve sabit kopyaları yönetir. Ek bir kişi için ekrandaki tahmini boy en az 54 piksel olmalıdır. Önizlemeyi paylaşan örneklerin her birinin ayrı iskeleti vardır. Galeride yüklenen HD dosyası yalnızca seçilen konumda açılır. Aynı karakterin diğer konumları hafif önizlemeyi kullanır.

## Derleme

Aşağıdaki komutları depo kökünden çalıştır. Girdi olarak Atölye'nin güncel `Varliklar/Sehirler.html` dosyası, `Varliklar/Tripo/Paket` ve oyunun `Kaynak/oyun3d/node_modules` bağımlılıkları kullanılır.

```sh
sahne=Varliklar/Kadro-HD/Uretim/Salon/Sahne
node "$sahne/derle.mjs" Sahne.js
```

`Sahne.js` dosyasını galerinin HTML dosyasıyla aynı dizinde tut. Paket, sayfa taslağını ve yerel kaynakları `window.bcPlace.markup` ile `window.bcPlace.resources` altında sunar. Sahne içeriğinin ağ erişimi içerik güvenlik ilkesiyle kapalıdır. Paketleyici oyunun modüllerini ve önceki hareket dosyalarını değiştirmez.

Galeri, `iframe.srcdoc = window.bcPlace.markup` atamasından önce çerçeveye `bcScene` nesnesini bağlar.

| Alan | İşlev |
| --- | --- |
| `codes`, `actor`, `name`, `key` | Hazır oyun kimlikleri ve seçilen kişinin kimliği, adı ve kadro kodu |
| `place`, `spot` | Başlangıçtaki sahne ve yerleşim kimliği. Eksikse ilk uygun konum kullanılır |
| `hd`, `resources` | Seçilen kişi için HD dosyasının kullanılabilirliği ve paketin kaynakları |
| `model(id, isSubject)` | Bir `Uint8Array` döndüren asenkron işlev. Yalnız `isSubject` doğruysa yüklenen HD dosyası verilebilir |
| `select(sceneId, spotId)` | Geçerli yerleşimi ilk açılışta ve konum değiştiğinde bildirir |
| `pick(actorId, sceneId, spotId)` | Başka bir hazır karakteri aynı yerde açar |
| `close()` | Galeriye döner |
| `dispose()` | Sahne bu işlevi çerçeveye ekler. Galeri çerçeveyi kaldırmadan önce çağırır |

## Yerel sınama

Python Playwright ve Chromium gerekir. İkinci argüman, K31, K33, K35, K05 ve K06 için `cep.glb` içeren alt dizinlerin üst dizinidir. İsteğe bağlı `--goruntu DIZIN` ekran görüntülerini saklar.

```sh
python3 -B "$sahne/sahne_test.py" Sahne.js "$onizlemeler"
python3 -B "$sahne/sahne_test.py" Sahne.js "$onizlemeler" --webgl
python3 -B "$sahne/sahne_test.py" Sahne.js "$onizlemeler" --hd Varliklar/Kadro-HD/K06/K06.glb
```

Sınama geçici yerel HTTP sunucusundan yalnızca ana sayfaya gereken dosyaları açar. Ardından tarayıcıyı çevrimdışı çalıştırır ve ek HTTP isteği yapılmadığını denetler. İlk duruşu, dört klibi, zamanı, kamera ve kişi seçimini, bozuk veriden geri dönüşü ve dar ekranları sınar. HD yönlendirme denemesinde isteklerin seçim bayrağını ve kullanılan dosya boyutlarını ölçer. `--hd` verilmezse iki yolda da hafif test modeli kullanılır. İznik'te çiftçi seçiliyken yakın öğrencilerin ortak kaynaktan ayrı ayrı hareket ettiği ayrıca kontrol edilir.
