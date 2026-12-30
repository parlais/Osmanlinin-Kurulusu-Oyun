# Beylikten Cihana · Yüksek ayrıntılı karakterler

[Kadro listesi](kadro.json) oyunun 42 karakter kimliğini, boylarını ve hareket adlarını sabit tutar. Ayşe Hatun'un K31 iş dosyaları [ilk karşılaştırmanın klasöründedir](../Ayse-Hatun/README.md). Diğer kişilerin ana dosyaları kendi kodları altındadır. Hükümdarlar [Hanedan](../Hanedan/README.md) grubunda kalır.

Teslime kopyalanan [kullanım kılavuzu şablonu](Uretim/Salon/Beni-oku.md) tarayıcının hareket, yüz ve sahne bölümlerini anlatır. `Kadro.html` eski ve yeni sürümleri aynı sahnede oynatır. `Kadro.mp4` bölüm başlıklarıyla hızlı inceleme içindir. [Bağımsız sahne](Uretim/Salon/Sahne/README.md), oyun görevlerindeki yerleşimi tarih ve dönem uyarlamalarıyla kullanır. Oynanabilir seferin sınırı ve kayıtlar değişmez. Oyunda ve ana şehir atölyesinde önceki modeller kullanılmaya devam eder.

[Teslimi kurmak](../../Aktarim/README.md) için depo kökünde `python3 aktar.py --kur --grup kadro` çalıştır. Kılavuz şablonundaki film ve sayfa bağlantıları `Teslim/Kadro-HD` dizininden açılır. [Şehir rehberi](Uretim/Salon/Gezi/README.md), aynı kişilerin 116 sahnedeki 624 konumuna ulaşır.

## Bir karakterin dosyaları

| Kayıt | İşlev |
| --- | --- |
| `Codex/`, `istemler.json`, `noktalar.json` | Üç yüz çizimi, dört tam boy açı, üretim notları ve ön portredeki başvuru noktaları |
| `Studio/*.is.json` | Görev, kaynak, seçenekler ve girdi özetleri. İmzalı dosya bağlantıları içermez. |
| `Studio/ham.json`, `Studio/rig.json` | Başarılı iki dışa aktarmanın otomatik alım kayıtları |
| `Studio/kaynak.zst` | HD dosyanın JPEG bloklarına bağlı kayıpsız veri. HD GLB ile birlikte Studio gövdesini ve iskelet girdisini bayt düzeyinde geri verir. |
| `Studio/rig.glb` | Tripo iskeletinin özgün 78 eklemi ile dört hareket |
| `ayar.json`, `kayit.json` | Kişiye özgü malzeme ve hareket ayarları, elde edilen hızlar, boy, ağırlık aktarımındaki hata |
| `Kxx.glb`, `denetim.json` | HD gövde ve çözümlenmiş glTF denetimi |
| `ayrinti.json` | Tam ağdan oluşturulup doğrulanmış hareketli sürümün ölçüleri ve SHA-256 özeti |
| `olcum.json` | Eski ve yeni modelde tüm kliplerin beden, yüz, taban ve esneme ölçüleri |

Studio girdisini geri alabilmek için `Kxx.glb` ve `Studio/kaynak.zst` birlikte saklanır. Bir düzenleyicide çalışmadan önce dışarıya kopya al. `K31` için hem Studio aslı hem de tam hareketli GLB doğrudan Ayşe klasöründe bulunur.

## Üretim

1. Mevcut oyunun karakter tasarımlarından yola çıkıldı. Codex ile yüz, çapraz yüz, profil ve önden, soldan, arkadan, sağdan tam boy çizimler hazırlandı. Modelin sol ve sağı kendi bakış yönüne göredir. Çizim başına bütünlük özeti, istem kaydıyla eşleşir.
2. Studio `multiview_to_model` işlemine dört tam boy PNG gönderildi. Ayarlar HD 3.5 (`v3.5-20261108`), `detailed`, 5.000.000 üçgen üst sınırı, `extreme`, `traditional`, PBR ve `delight`. GLB, 8.192 piksel renk dokusuyla alındı. Üçgen sayısı kişiye göre değişir.
3. `hazirla.py` dokuyu ve UV'yi koruyan yaklaşık 265 bin üçgenlik hareketli model yüzeyini oluşturur. Rig girdisi için yaklaşık 96 bin üçgenlik bir kopya üretir. Tripo iki ayaklı `tripo` iskeletini bu kopyaya bağlar. `idle`, `walk`, `run` ve dördüncü klip ayrı `retarget_model` görevleridir. Özgün hareketler birlikte GLB olarak alınır.
4. `isle.py` ön portreyi ve modelin ön görünümünü yerel referans noktalarıyla eşler. 3B derinlik, yüz sınırı ve UV ağırlıklarıyla 8K renk kaplamasını hesaplar. Referansın diğer iki yüz açısı görünüş kontrolü içindir. Normal ve malzeme dokuları genel olarak korunur. K30’un gözünde UV dikişinin ayırdığı pikseller üç doku kanalında birden düzeltildi. K40’ın kulak ve saç geçişinde normal haritası da değişir. Yüzün hangi ayrıntısının portreden geldiğini galerideki **İlk Tripo dokusu** düğmesiyle karşılaştırabilirsin.
5. `hareket.py` iskeleti yeni yüzeye bağlar. Parmak, kol açıklığı, kuşak, önlük, çizme ve etek geçişleri kişiye göre ayarlanır. Gerekli kostümlere 14 yardımcı eklem eklenir. Dört Tripo klibinde taban teması ve döngü düzeltilir. Hareketler yerindedir. Bir sahnede ilerletmek için klibin `extras.strideSpeedMps` değeri +Z yönündeki metre/saniye hızını verir.
6. [Kol ve giysi denetimi](Uretim/Temas/README.md) elin kemer, giysi veya gövdeye girdiği pozları tarar. Omuz düzeltmeleri klipteki anahtarlar boyunca yumuşatılır. Eller beldeyken parmakların kuşağa yakın kalması için bilekler ayrıca ayarlanır. Dönüşler modele kaydedildiğinden oynatıcıda ek işlem gerekmiyor. [El kontrolü](Uretim/Temas/README.md#el-ve-parmaklar) her bir parmağın ucundaki kemik ailesini ve hareket sırasındaki kesişimleri ayrıca ölçer.
7. HD ve hafif modellerin yanı sıra Studio'nun yoğun ağı da yeni kaplama, aynı iskelet ve dört kliple kurulup denetlenir. Yoğun sürüm yerelde yeniden oluşturulabilir. Geri alma ve aşağıdaki işlemlerin hiçbiri Studio'ya yeni iş göndermez.

[Studio aktarım aracı](../Ayse-Hatun/Uretim/studio.py) çizim yükleme ve biten modelin GLB aktarımı için bağlantıdan gelen kısa süreli izni standart girdiden alır. Bu üretimde tamamlanan dışa aktarma görevinin dosyası otomatik indirildi. Dosya, görev ve model kimliği, üçgen sayısı ve SHA-256 ile doğrulanır. Oturum bilgisi veya süreli indirme adresi kaydedilmez. Özgün gövdeyi arşivden geri almak için Studio oturumu gerekmez.

Ölçü birimi metre, +Y yukarı ve +Z ileridir. [Yerleşim denetimi](Uretim/Salon/Denetim/README.md) her konumun üst düğümünü ve dönem düzenlemesini esas alır. Birden fazla kopyada `oyun` modelin, `konum` sahnedeki örneğin kimliğidir. K32'nin eski anahtarı `ali` ve eski çizim kodu `Arşiv` olarak geçer.

## Tripo işlemlerini izleme

Teslimdeki `Uretim.html` ve `Uretim.json` raporları, sayfanın üretildiği andaki yerel iş kayıtlarını gösterir. Bir kişinin adına dokunarak dört hareketin durumunu ve gövde ile iskeletli sürümün iki GLB aktarımını görebilirsin. Raporda hesap bilgileri, imzalı adresler ve Studio kimlikleri yer almaz.

Ana model ve galeri ayrı aşamalardır. Zaman çizelgesinde yalnız başarıyla tamamlanan ana model işlerinin Studio başlangıç ve bitiş zamanları kullanılır. Tek bir anda en çok sekiz ana model işi açık kaldı. Bu değer donanım sayısını veya üyelik sınırını göstermez. Hareketler aynı iskelete birer birer aktarıldı.

1. Ana modeli yeniden istemeden önce ilgili `Studio/ana.is.json` kaydını kontrol et. Bekleyen işi görev kimliğiyle sürdür. Sonucu belirsiz bir isteği kayıtlı işlem türü ve aynı istek anahtarıyla ara.
2. İki GLB aktarımının indirme kaydında kaynak model, görev ve `export_id` eşleşmelidir. Başarılı bir işlemde yeniden indirme gerekirse aynı dışa aktarma kimliği kullanılabilir.
3. Yüz ve kıyafet düzeltmeleri yerel dosyalarda saklanır. Bir miğferin alınlığını korumak için `ayar.json` içindeki `forehead` ile portre sınırı ayarlanabilir. Değer göz aralığı 158 birime ölçeklenmiş 800 birimlik yüz görüntüsüne göredir. `points` çiftleri modelin bakış görüntüsünü ön portre PNG'sine eşler. Koyu bıyık uçları için `curled` dış kıvrımdaki özgün dokuya ağırlık verir.
4. `full_sole` açıkken taban düzeltmesi başlangıç pozunda boyun en alttaki %15’lik bölümüne giren bütün köşeleri her anahtarda kullanır. Yer altında kalan taban için gereken düşey fark kalçanın yerel eksenlerine çevrilir. Bu işlem kolların son ayarından önce yapılır.

Raporu ayrı yenilemek için depo kökünde `python3 -B Varliklar/Kadro-HD/Uretim/Salon/isler.py . ./Inceleme ./Inceleme` komutunu kullan. Dosyaların açılması için Studio oturumu gerekmez.

## Sürümleri dışarı alma

Depo kökünden çalıştır. Aynı adı taşıyan farklı bir çıktı varsa araç durur. Hedef klasör kaynakların dışında olmalıdır. Birden fazla kod verebilir veya `--hepsi` kullanabilirsin.

```sh
P=Varliklar/Kadro-HD/Uretim
python3 -B "$P/aktar.py" ./Disari --kod K31 K36 --surum hd
python3 -B "$P/aktar.py" ./Disari --kod K36 --surum studio
python3 -B "$P/aktar.py" ./Disari --kod K36 --surum hafif
python3 -B "$P/aktar.py" ./Disari --kod K36 --surum tam
python3 -B "$P/aktar.py" ./Disari --kod K36 --surum hd --acik
```

`hd` hazır 8K karakteri kopyalar. `hafif` genellikle 28–32 bin üçgen ve 2K renk ile önizleme oluşturur. K14 için yaklaşık 46 bin, K20 ve K28 için yaklaşık 42 bin üçgen kullanılır. `tam` en yoğun hareketli sürümü kurar. `studio` üç özgün dosyayı çıkarır. Düzenleyici Meshopt desteklemiyorsa model seçeneklerine `--acik` ekle. Meshopt olmadan dosya boyutu artar. Tam ağın tüm kadro için açılması birkaç GB boş alan gerektirir.

## Yeniden derleme ve doğrulama

Film üretiminde P052 Roman ve Open Sans Regular/Semibold kullanılır. Debian ve Ubuntu üzerinde `fonts-urw-base35` ve `fonts-open-sans` paketlerini yükle. Farklı dizinlerdeyse `KADRO_SERIF`, `KADRO_PLAIN`, `KADRO_BOLD` ortam değişkenlerine yazı tipi dosyalarının yollarını ver.

Python 3.12, Node.js 24, C++17 derleyicisi, libjpeg geliştirme dosyaları, FFmpeg, ffprobe ve Chromium kullanıldı. Galeri için oyunun `Kaynak/oyun3d` altındaki Three.js, esbuild ve meshoptimizer paketleri gerekir. Python bağımlılıkları [requirements.txt](Uretim/requirements.txt) içinde. Kaynak dizini temiz tutmak için paketleri bir sanal ortama ve doğrulayıcıyı proje dışındaki bir npm dizinine kurabilirsin.

```sh
P=Varliklar/Kadro-HD/Uretim
python3 -m pip install -r "$P/requirements.txt"
npm ci --prefix Kaynak/oyun3d
npm install --prefix ./.kadro-arac gltf-validator@2.0.0-dev.3.10
export NODE_PATH="$PWD/.kadro-arac/node_modules"
python3 -B "$P/kaynak.py" K36 --dene
python3 -B "$P/Salon/kur.py" ./Inceleme --onbellek ./KadroOnbellek
python3 -B "$P/katalog.py" --onbellek ./KadroOnbellek --teslim ./Inceleme
python3 -B "$P/Salon/gecis_test.py" ./Inceleme --kod K36
python3 -B "$P/Salon/sahne_gecis.py" ./Inceleme ./Goruntuler --cpu --hd --herkes
```

`kur.py` eski gövdeleri karşılaştırma için okur. `--kod K31 K06 K33` ile kısa bir sürüm hazırlayabilirsin. İlk kurulumda boş hedef dizini seç. Çizimler ve HD modeller ayrı klasörlere bağlanır. Çalışma önbelleğini korumak art arda derlemeleri hızlandırır. Modeli yeniden oluşturmak için yalnızca üretim dosyaları yeterlidir. Galeri, film ve çizim defteri girdi olarak gerekmez.

[Yüz ağı kurulum aracı](Uretim/Yuz-aglari.md) iki TFLite dosyasını indirir ve özetlerini denetler. Yüzü de yeniden hesaplamak için MediaPipe 0.10.21 dağıtımındaki `face_landmark.tflite` ve `face_detection_short_range.tflite` dosyalarını aynı klasöre çıkar. `KADRO_LANDMARK` ilk dosyanın tam yolunu göstermelidir. İki dosyanın SHA-256 değerleri [odak.py](Uretim/odak.py) ve [yuzbul.py](Uretim/yuzbul.py) içinde denetlenir. `python3 -B "$P/yeniden.py" K36` Studio gövdesinden başlayıp 8K sürümü geçici dizinde hazırlar ve kayıtlı özeti karşılaştırır. Kütüphane veya kodlayıcı sürümleri değişirse ikili sonuç farklılaşabilir.

Göz hizasında örneklenen piksel sayısı atlasın yüz için ayırdığı alanı gösterir. Yüz benzerliğini ölçmez. Kayma temel ölçütü, taban yere çok yakınken yatay hızın ortancasıdır. Zemine uzaklık, örnekleme ve esneme tanımları model kayıtlarında yer alır. Yüzler statik görünüşe sahiptir. Mimik ve konuşma klibi yoktur. Kumaşın hareketi kemiklerle sağlanır. Parmaklar yakın durabilir, hızlı hareketlerde kostüm esneyebilir.

## Teslimdeki ek denetimler

`python3 aktar.py --kur --grup kadro` çalıştıktan sonra `Teslim/Kadro-HD/Denetim/Eller.html` üzerinden 42 kişinin el ve parmak taramalarına ulaşabilirsin. [Ölçüm yöntemleri ve yeniden çalıştırma](Uretim/Temas/README.md) HD ağı temel alır. Anahtarlar ve komşu anahtarların tam ortası örneklenir. Örtü ve kıyafetlere temas ayrı hesaplanır.

`Teslim/Kadro-HD/Denetim/Hafif/Kiyas.html` HD ile hafif gövdenin aynı malzemede yüz ve el farklarını gösterir. [Önizleme denetimi](Uretim/Hafif/Beni-oku.md) ayrı bir rapor klasörü kullanır. Aşağıdaki komutları depo kökünden çalıştır.

```sh
python3 -B Varliklar/Kadro-HD/Uretim/Hafif/test_olcum.py
python3 -B Varliklar/Kadro-HD/Uretim/Hafif/yenile.py --oyun . --teslim Teslim/Kadro-HD --cikti Inceleme/Hafif
python3 -B Varliklar/Kadro-HD/Uretim/Hafif/yenile.py --kontrol Inceleme/Hafif
```

[Şehir rehberinin](Uretim/Salon/Gezi/README.md) tam bağlantıları için ek olarak `harita` ve `temel` gruplarını kur. [Konum raporu](Uretim/Salon/Denetim/README.md) karakterlerin yerleştirildiği görev sahneleri ile oyun dünyasının yerleşim farklarını açıklar.
