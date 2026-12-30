# Studio’dan doğrulanmış teslim

Kullanıcı, oyunun ihtiyaç duyduğu nesneler ve hükümdar olmayan karakterler için Tripo Studio kullanımına genel izin verdi. Mevcut iş listesini [sıra dosyası](sira.json) tutar. Hükümdarları 3B üretim için ayrıca onay bekleyen grupta tut. Yapılar bu Studio grubunun dışındadır.

## Codex aktarım yolu

1. Onaylı işi ve ardından GLB dışa aktarımını tamamla. Başarılı dışa aktarımın `task.export_id` değerini kullan. Aynı modele ait kayıtlı bir GLB varsa makbuzdaki `export_id` yeterlidir.
2. Aynı oturumda [studio-al.js](studio-al.js) içindeki `indir(tools, proje, ad, exportId)` işlevini kullan. `proje` mutlak depo kökü, `ad` envanterdeki küçük harfli kimliktir. Kod, Codex araç ortamı içindir. Denetlediğin işlevi çalıştırırken yalnız kısa doğrulama sonucunu göster.
3. İşlev, bağlı Studio üzerinden `tripo_get_model_export` çağırır. İmzalı HTTPS bağlantısını yazdırmadan [aktar.py](aktar.py) sürecine standart girdiden iletir. Süre aşımında aynı aktarımın bağlantısını bir kez yeniler. Terminal girdisini günlük dosyasına yönlendirme.
4. `Model/<ad>.glb` ve `Model/<ad>.json` otomatik oluşur. GLB sürümü, dosya boyu, gömülü ikili bölüm, sahne, örgü, üçgen sayısı ve SHA-256 özeti denetlenir. Aynı aktarım ikinci kez işlendiğinde yerel dosya doğrulanır. Farklı içerik için ayrı bir sürüm adı gerekir.

İskeletli bir dışa aktarımda beşinci değişkeni `true` ver. `indir(tools, proje, ad, exportId, true)` bu kez `aktar.py --hareket` ile [Hareket/Studio](../Hareket/Studio) altına yazar. Aynı adlı durağan dosyaya dokunmaz. Kişinin `.is.json` kaydı iskelet, dört klip ve dışa aktarım kimliklerini saklar. [Hareket kılavuzu](../Hareket/README.md) ham asıllar ve oyun GLB’leri arasındaki farkları açıklar.

Bu işlem açık bir Codex oturumunda dışa aktarma sonucunu işler. Zamanlanmış görev, arka plan hizmeti, Studio şifresi veya ek API anahtarı gerektirmez. Bağlı oturumun dışında Studio arayüzünde başlatılan işler kendiliğinden izlenmez. Dışarıda tamamlanan dosyalar için aynı oturumda mevcut dışa aktarım kaydını seçmek yeterlidir.

Görsel gönderimi gerektiğinde onaylanmış PNG için Studio'nun yükleme izni alınır. Yalnız ilgili `upload_grant` yanıtı `python3 Varliklar/Tripo/aktar.py --gonder DOSYA.png` sürecinin standart girdisine aktarılır. Depoda kullanıcı kimliği ya da imzalı URL tutulmaz. İndirmede ve yüklemede sadece Studio dosya sunucularına doğrudan TLS kullanılır. Yeni bir depolama alanı dönerse önce sunucu adını Studio yanıtı ile doğrula.

## Hangi çizimden hangi model çıktı?

[Sıra](sira.json) 68 nesne ve 41 karakter için 109 ayrı Codex PNG'si içerir. [Üretim kaydında](uretim.json) tamamlanan her işin kaynak yolu, SHA-256 özeti, Studio üretim kimliği, indirme makbuzu ve oyun GLB'si birlikte bulunur. Model kimliği, üretim işi, dışa aktarma işi ve dışa aktarma kaydı birbirinden ayrıdır. Makbuzlar [Model](Model) klasöründe GLB ile aynı adı taşır. Eski [Ali Usta](Model/ali.glb) 34.468 üçgenli 42. karakterdir. [Makbuzu](Model/ali.json) yeni üretim hesabının dışındadır.

- Tekil görselden statik modele geçişte HD 3.1 (`v3.1-20260211`), standart geometri, 12.000 üçgen hedefi ve 2K PBR seçildi. Hedef, dosyanın kesin üçgen sayısını vermez. Tekil oyun modeli [ayarlar](olcekler.json) ve [geometri düzeltmeleri](urunler.mjs) uygulanarak üretilir. [Yerleşim destekleri](../Esya/destek.mjs) sadece sahneye eklenir.
- Yeni üretim için ilk tahmin iş başına 15 + 10 Studio kredisi, 109 iş için 2.725 kredidir. Yükleme ve GLB dışa aktarımında öngörülen bedel 0 kredi. Aboneliğin dışa aktarma kotası uygulanabilir. Kesin kesinti ve kalan kota bu bağlantıda görünmez.
- Aynı PNG'yi tekrar ücretli üretime gönderme. Yeni çağrıdan önce yerel kaydı ara. Sonucu belirsiz istemi aynı benzersiz istek anahtarıyla sorgula. Bir iş tamamlandıysa kendi kayıtlı GLB dışa aktarımını kullan.

## Hangi dosyayı açmalıyım?

| Kullanım | Dosya |
| --- | --- |
| Studio'nun orijinal dosyası | [Model](Model) içinde Meshopt sıkıştırmalı GLB ve indirme makbuzu |
| Düzenleme ve başka motora aktarma | [At](../GLB/horse.glb) veya [Cesit](../GLB/Cesit) altında `<kimlik>-tripo.glb`. Y yukarı, +Z ön. Sahne ölçüsü metre cinsindendir. |
| Eşyaların ve karakterlerin sahnedeki yeri | [Seçili nesne](../Sehirler.html#a=bow), [bölümü](../Sehirler.html#s=sogut&focus=sogut-bow-1) veya [yerel model](../Sehirler.html#a=bow&variant=local) |
| Tüm modelleri tarama | [Nesneler](../../index.html#tripo-esya) ve [karakterler](../../index.html#tripo-kadro) |

At ana modeldir. Yeni Studio seçenekleri ve Ali Usta sahnelerde doğrudan görünür. Ali'nin tekil modelini [Studio seçeneğiyle](../Sehirler.html#a=ali&variant=tripo) açabilirsin. Ayrıntılı tekil GLB'nin üç dokusu, Studio çıktısındaki renk, yüzey ve normal verilerini korur. Sahne ve önizleme için [sahne.mjs](sahne.mjs) aynı geometriyi 512 piksel, 4:4:4 JPEG dokularla paketler. At ile Ali doğrudan sayfaya gömülür. Diğerleri [Paket](Paket) altında ilk kullanımda yüklenir. Normal sürümde tek model indirme bağlantıları için GLB klasörünü de koru.

## Yeniden paketleme ve denetim

Özgün dosya ile oyun kopyası arasında bazı biçim farkları bulunur. Örneğin E38 kalkanın tutamağı, E52 geçidin kısa ayakları, E54 tek tarafı eksik kızak ve E55 büyük topun arka yüzü oyunda tamamlandı. [Ölçek listesi](olcekler.json) dönüşleri ve ek üçgenleri, [uyarlama kodu](urunler.mjs) kullanılan kaynak ağa özel düzeltmeleri gösterir. E53’ün bir çiziminden alınan yedi bakla, Haliç’te demir halkalar ve yüzer ahşaplarla birleştirilir. Sahneye ait destekler tekil modelden ayrı tutulur.

Depo kökünde çalıştırılır. Studio'ya ücretli iş göndermez. Tam listeyi doğrularken `--tam` kullanılır.

```sh
python3 Varliklar/Atolye/glb.py --ileri bow
python3 Varliklar/Plan/uret.py --envanter
node Varliklar/Plan/katalog.mjs
node Varliklar/Atolye/paket.mjs
python3 Varliklar/Tripo/dogrula.py --tam
python3 Varliklar/Tripo/oyun_test.py --sec bow archer
python3 Varliklar/Tripo/oyun_test.py --webgl --sec bow archer
node Varliklar/Tripo/temas_test.mjs
node Varliklar/Tripo/kadraj_test.mjs --ui --all --sizes=360x640,667x375,1240x790
```

`temas_test.mjs` karakterlerin ayakkabılarının yere değdiğini, eşyaların su, zemin veya destek üzerindeki konumunu ve ışıkların yerini denetler. Tek yer için `--sahne=iznik`, yalnız boyut ve ayak ölçümleri için `--modeller` eklenebilir. `kadraj_test.mjs` seçilen modelin telefon ve masaüstü görünümünde arayüz ya da çevredeki yapılar arkasında kalıp kalmadığını ölçer.

İki ayakkabının taban yüksekliğindeki farkı tekil modelde 1 mm ile sınadık. K04, K09, K21, K23, K25, K27, K34 ve K39–K42 numaralı modellerde bilekleri yerinde tutup yüksekteki tabanı indirdik. Sahneye yerleştirildiğinde zemin eğimi ve destekler için 6 mm tolerans uygulanır.

`levelBoots` tabandaki ötelemeye göre yüzey normallerini yerel olarak düzeltir. Tüm ağda normalleri yeniden hesaplamak, özellikle yanak ve göz çevresindeki doku birleşimlerinde ışık kırılmalarına yol açar. [Yüz testi](../Hareket/yuz_test.py) üst kısmı Studio kaynağıyla karşılaştırarak bu hatayı denetler.

Hızlı denetim için `node Varliklar/Tripo/temas_test.mjs --modeller` yeterli. [Bağlantı denetimi](baglanti.mjs) doku dikişleri boyunca çakışan noktaları eşleştirir. Ardından kesişen üçgenleri ve içeride kalan parçaları arar. Birbirine yalnız küçük ahşap yataklar üzerinden bağlanan dingil ile kasa da tek parça sayılır. Bu sınama örgünün su geçirmezliğini veya hareketli bir eklemin dayanıklılığını ölçmez.

[Parça ötelemeleri](baglar.json) çalı, meşe, çam, kuru ot, zeytin, saz ve tezgâhın ayrı gelmiş küçük parçalarını yerlerine oturtur. İndisler Studio dosyasının özgün nokta sırasına aittir. Kaynak değiştirilirse [ölçü ve yön ayarlarını](olcekler.json) ve bu indisleri yeni geometriyle birlikte denetle. Atölye ve oyun kopyaları aynı düzeltmeleri kullanır. İndirme makbuzları özgün GLB dosyalarına aittir.

İlk satır bir örnektir. Yeni eklenen modelin kimliğini kullan. Tüm modelleri yenilemek için `glb.py` dosyasını parametresiz çalıştır. Ana haritadaki beş kervan modelini ayrıca `python3 Varliklar/Atolye/glb.py --oyun` ile hazırla. Oynanabilir bölümlerde gerekli diğer eşyalar ve kişiler [oyunun derleyicisi](../../Kaynak/oyun3d/pack.mjs) tarafından eklenir. Ardından `python3 derle.py` çalıştır.

Atölyenin tek dosya sürümünü `node Varliklar/Atolye/paket.mjs --tek /tmp/Atolye.html` ile oluştur. Bu sürüm küçük dokulu sahne modellerini HTML içine gömer. Yan klasör kullanmadan çalışmasını `python3 Varliklar/Tripo/tek_test.py /tmp/Atolye.html` ile sına.

Masanın üstündeki defter gibi doğrudan desteğe bağlı parçaları kamera testinde ayrıca sayıyoruz. Kadrajda masanın en az dörtte üçü görünmeli. Diğer komşuların masayı kapattığı alan %5'i geçmemeli. Defter ve diğer parçaların kendi kadrajları da sınanır.

## Çizim ile modelin karşılaştırılması

[Tripo galerisi](Secim.html) çevrimdışı tek dosyadır. Örneğin [K03](Secim.html#K03) veya [okçu](Secim.html#archer) aynı kaydı açar. Görünümleri [galeri derleyicisi](Galeri/galeri.py), kaynak GLB yerine oyuna giren metrik GLB dosyasından on açıyla çizer. Kartta görsel referans, GLB adı, ölçüler, üçgen sayısı ve bölüm listesi yer alır. Arşivden gelen Ali Usta için ortak pafta gösterilir.

Katalog ve modeller yenilendikten sonra depo kökünde `python3 Varliklar/Tripo/Galeri/galeri.py --strict --test` çalıştır. Dosya yolu, içerik özeti veya sahne eşlemesi eksik kayıtlar bu denetimde hata verir. Playwright ve Chromium üzerinden yalnız yerel dosyalar kullanılır. Galeri yeni bir Studio isteği göndermez. Önbellek GLB içeriğine ve çizim koduna bağlıdır. Sonraki derlemede yalnız değişen kayıtların görünümleri yeniden çizilir.

Bağımsız seçkide haricî dosya bağlantısı yoktur. ZIP içindeki bağlantılı kopyaya ait iki ayrı yerleşim desteklenir. Seçkiyi ürettikten sonra şu komutları kullanabilirsin.

```sh
python3 Varliklar/Tripo/Galeri/galeri.py --paket models --cikti /tmp/Modeller/Secim.html
python3 Varliklar/Tripo/Galeri/galeri.py --paket project --cikti /tmp/Oyun/Varliklar/Tripo/Secim.html
```

İlk kopya GLB dosyalarını yanındaki `Nesneler` ve `Karakterler` klasörlerinden açar. İkinci kopya gerçek katalog yollarını ve sahneye götüren bağlantıları kullanır. Bu komutlar yalnızca HTML dosyasını yazar. Modeller ve oyun aynı paket içinde kendi dizinlerinde tutulmalıdır.

## Toplu GLB ve Studio yedeği

[Sahne dokuları](Sahne-Dokulari.html) aracı teslimdeki **Sahneler.zip** ve **Tripo-Modeller.zip** dosyalarını birlikte okur. Yalnızca seçili sahnenin kullandığı Tripo GLB’leri açılır. Arşivin Studio asıllarıyla karışmasını önlemek için model verileri kataloğa göre doğrulanır. Elde edilen GLB'ye gömülen malzeme dokuları tekrar sıkıştırılmaz. Tarayıcıda ZIP okunamıyorsa [Python ile dönüştürmeyi](../README.md#blender-veya-başka-bir-düzenleyicide-nesne-taşımak) kullan.

[Doku aracı derleyicisi](Doku/paket.py) katalog, seçki ve [doku aktarım kodunu](../Atolye/studio.mjs) tek HTML dosyasında birleştirir. Seçkiyi yeniledikten sonra depo kökünde `python3 Varliklar/Tripo/Doku/paket.py` ile bu sayfayı yeniden oluştur. `python3 derle.py` de bu adımı uygular.

İki ZIP dosyasını birlikte sınamak için Playwright ve Chromium kurulu bir bilgisayarda `python3 Varliklar/Tripo/Doku/denetle.py Teslim/Sahneler.zip Teslim/Tripo-Modeller.zip` çalıştır. Yalnızca seçili sahneleri içeren bir arşiv kullanıyorsan `--yer sogut iznik` gibi arşivindeki kimlikleri belirt. Denetim hem kaynak modelin üç doku kanalını hem de sahnenin geometrisini kontrol eder.

[Arşivleyici](arsiv.py) indirilmiş dosyaları kullanır. Yeni bir üretim, ağ bağlantısı veya elle indirme gerektirmez. Depo kökünde çalıştır. Önceki çıktıyı değiştirmek istemiyorsan yeni bir ZIP adı seç.

```sh
python3 Varliklar/Tripo/arsiv.py Teslim/Tripo-Modeller.zip
python3 Varliklar/Tripo/arsiv.py Teslim/Tripo-Studio.zip --ozgun
```

İlk dosyada **Nesneler** ve **Karakterler** altında oyun için düzenlenen modeller, ayrıca **Secim.html** ve **Dizin.json** bulunur. Klasörün tamamını çıkardığında seçkiden GLB'ye doğrudan ulaşılır. İkinci dosya Studio'dan geldiği hâliyle modelleri, indirme makbuzlarını, kaynak özetlerini ve ölçek tablosunu içerir. İki pakette de dosya özetleri ve ZIP dosyası doğrulanır.

[Görev sahnelerini](../Atolye/sahne_glb.py) dışa aktardıysan ilk komuta `--konumlar Teslim/Sahneler/sahne-konumlari.csv` ekleyebilirsin. Böylece **Konumlar.csv** her Tripo kopyasını sahnesine, yönüne, konumuna ve paket içindeki GLB'ye bağlar. Ölçüler sahne içinde metre, yön Y ekseni etrafında derecedir. Enlem ve boylam için tarihî atlasın kaynak kayıtlarını kullan.

Katalogdaki **sahneler** dizisi görev alanlarını sayar. Tam yerleşim tablosuyla hazırlanan ZIP'in **Dizin.json** dosyası ayrıca **görev_alanı**, **çevre** ve **tüm_yerleşimler** altında sahne başına kopya sayısını verir. Örneğin sal yedi bölümün görev alanında ve 13 ek bölümün dış çevresinde bulunur. Dış çevredeki kopyalar dar ekranda daha seyrek çizilebilir. ZIP içindeki seçkide yalnız çevrede bulunan modeller ayrıca işaretlenir.
