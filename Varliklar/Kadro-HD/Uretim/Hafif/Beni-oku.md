# Hafif önizleme denetimi

[Kiyas.html](Kiyas.html) içinde karakter adını arayın. “Sürükle” ile iki yüzeyi aynı görüntü üzerinde karşılaştırabilirsiniz. [Rapor.md](Rapor.md) bölgesel farkları sıralar. [Olcumler.csv](Olcumler.csv) ham ölçümleri ve dosya özetlerini içerir. [Olcum](Olcum/) altında karakter başına bir JSON ve seçilenler için karşılaştırma görseli bulunur. Üst sıra HD yüzeyi, alt sıra hafif yüzeyi gösterir. Her iki sıra da hafif modelin aynı malzemesini kullanır.

## Son teslimi tek komutla ölçme

Önce depo kökünde `python3 aktar.py --kur --grup kadro` ile teslimi açın. Ardından bu klasörde aşağıdaki komutu çalıştırın. Rapor bağlantıları üretilen dizinde çalışır.

```bash
python3 -B yenile.py
```

Bu işlem 42 kişinin son HD dosyasını ve galeri önizlemesini doğrudan teslimden okur. Her modelin SHA-256 değerini, küçük modelin kaynak özetini ve üçgen sayısını denetler. Önceki ölçümlere bakmadan yüz, başparmak ve diğer parmakları yeniden ölçer. Her kişi için bir karşılaştırma görseli oluşturur. Varsayılan çıktı `Ciktilar/Teslim/42-Kisi/` dizinidir. Çalışma sırasında kaynak değişirse veya eksikse yeni rapor yazılmaz.

Ayrı konumdaki bir proje veya teslim için konumları açıkça verin. Aşağıdaki örneklerde `DEPO` değişkenini oyun deposunun tam yoluna ayarlayın.

```bash
python3 -B yenile.py \
    --oyun "$DEPO" \
    --teslim "$DEPO"/Teslim/Kadro-HD \
    --cikti ./Ciktilar/Son
```

Aynı kodları tekrar ölçmek için aynı komutu çalıştırın. Çıktı boş bir klasör veya bu araçla aynı kodlar için kurulmuş bir rapor klasörü olmalıdır. **Raporu taşımak için** tüm çıktı klasörünü birlikte kopyalayın. İncelemek için içindeki `Kiyas.html` dosyasını yerel tarayıcıda açın. Çevrimdışı görüntüleme Python, proje veya GLB gerektirmez. `Kayit.json` dosyasında taşınan dosyaların SHA-256 özetleri bulunur.

Taşınan klasörün içinde `python3 -B yenile.py --kontrol .` ile dosya bütünlüğünü sınayabilirsiniz. Bu seçenek yalnızca Python standart kütüphanesini kullanır. Yeniden ölçüm yapmaz.

Tarayıcı doğrudan yerel dosya açmayı engelliyorsa rapor klasöründe `python3 -m http.server 8031 --bind 127.0.0.1` çalıştırıp [yerel sayfayı](http://127.0.0.1:8031/Kiyas.html) açın. Sunucuyu kapatmak için Ctrl+C kullanın.

## K28, K29 ve K30 için ayrı denetim

Paket tamamlandıysa seçili üç kişiyi yalnız teslimden ölçün.

```bash
python3 -B yenile.py --kod K28 K29 K30 --cikti ./Ciktilar/Teslim/K28-K29-K30
```

Güncelleme henüz paketlenmediyse son eklem ve hafif dosyalarını doğrudan okuyun.

```bash
python3 -B yenile.py --kod K28 K29 K30 \
    --eklem ./onbellek/eklem \
    --onbellek ./onbellek \
    --cikti ./Ciktilar/Eklem/K28-K29-K30
```

Bu örnek `eklem/K28/K28.glb` ile `K28/cep.glb` ve `K28/cep.json` çiftini, aynı biçimde K29 ile K30'u okur. Önbellekten silinen önizleme, yerel galerideki kopyası aynı dosya özetiyle doğrulanırsa oradan alınır. HD ve hafif kaynak özetleri tam eşleşmelidir. Eksik veya eski dosya varsa ölçüm durur. Çıktıda her kod için `Olcum/K28.json` ve `Olcum/K28.jpg` biçiminde sayısal ve görsel sonuçlar yer alır. Bu işlem son paket doğrulamasından ayrı tutulur.

## İki adımı ayrı çalıştırma

Bu klasörden çalıştırın. Aşağıdaki örnek 42 karakterin tamamını önce yerel teslimden ölçer, sonra iki modelin SHA-256 özetini ve hafif üçgen sayısını teslim diziniyle karşılaştırır.

```bash
nice -n 12 python3 -B denetle.py --paketteki \
    --oyun "$DEPO" \
    --sayfa "$DEPO"/Teslim/Kadro-HD/Kadro.html
python3 -B rapor.py --dizin "$DEPO"/Teslim/Kadro-HD/dizin.json --kesin
```

Betiğin gereksinimleri proje içindeki üretim betikleri, Python 3, NumPy, SciPy, Pillow, zstandard, g++, Node.js ve projenin yerel meshoptimizer paketidir. Paket dışındaki denemeler ayrıca FFmpeg kullanabilir. Araç ağ kullanmaz, oyun dosyalarına dokunmaz ve GLB kopyası yazmaz.

- Tek oyuncu için ilk komuta `--kod K31 --resim K31` ekleyin. Seçilmeyen oyuncuların önceki ölçümleri korunur.
- `--paketteki` teslim sayfasını, aynı klasördeki `dizin.json` dosyasını ve `Modeller` altındaki HD dosyaları kullanır. Eksik veya uyuşmayan bir kayıt hata verir.
- `--paketteki` olmadan araç projedeki HD modelle eşleşen önbelleği veya galeriyi dener. Güncel küçük sürüm eksikse üretim yordamını bellekte çalıştırır. Bu kaydın kaynak sütununda “bellek” yazar. Sonuç bir teslim doğrulaması sayılmaz.
- Çıktıları ayrı tutmak için ölçümde `--cikti Dizin/Olcum`, raporda `--olcum Dizin/Olcum --cikti Dizin` kullanın. Ara rapor için `--kesin` yerine `--taslak` seçin.

## Sayılar nasıl okunur?

Her bölgede, HD ağın köşe dizisinden eşit aralıklarla en çok 1.300 örnek alınır. Yüz için iki gözün ortası, başparmaklar için uç eklemlerden 35 mm, diğer uçlar için 40 mm çevresi temel alınır. Başparmak alanı diğer uçlardan çıkarılır. İki elin noktaları aynı bölge hesabına katılır.

Her örnek için merkezi en yakın 20 hafif üçgene uzaklık hesaplanır. En küçük değer gerçek yüzey uzaklığının yaklaşık üst sınırıdır. P95, örneklerin %95’inin bu değerde ya da altında kaldığını belirtir. Ölçüm HD yüzeyden hafif ağa tek yönlüdür. UV dikişlerinin yinelenen köşeleri örneklerde bulunabilir.

Önden ve 55° çapraz baş, sağ ve sol el sırtı aynı ışıkta 208 × 208 piksel ve 2 kat örnekleme ile çizilir. Ellerde giysinin karışmasını önlemek için kemik ağırlıkları da denetlenir. Yazılım çizicisi 384 piksellik yardımcı haritaları iki ağ için de 512 piksele ölçekler. RGB değeri, iki görünür alanın birleşiminde kanal başına ortalama mutlak farktır. Silüet farkı tek görüntüde kalan alanın iki görünür alanın birleşimine oranıdır.

Bu test, sabit pozda ağ sadeleştirmesinin etkisini gösterir. HD malzemenin küçültülmesinden gelen ayrıntı kaybı, hareketlerdeki temas ve parmak sayısı ayrı incelemeler gerektirir. [Onceki.json](Onceki.json) K14 ve K20’nin önceki sürümlerini ve K28’in 32 bin üçgenlik ilk denemesini aynı yöntemle karşılaştırmak için saklar.
