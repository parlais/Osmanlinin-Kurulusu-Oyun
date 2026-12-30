# Beylikten Cihana · Yeni oturum için devir notu

## Yeni sohbete yapıştır

> https://github.com/parlais/Osmanlinin-Kurulusu-Oyun deposunun main dalındaki Beylikten Cihana oyununa Türkçe devam et. Önce AGENTS.md, DEVAM.md ve README.md dosyalarını oku. Git durumunu ve son üç commit'i incele, mevcut çalışmayı koru. Python 3 ile devam.py çalıştır. Eksik Git LFS dosyalarını ve npm bağımlılıklarını devam.py --hazirla ile tamamla. Son çalışmayı ve teslimleri aktar.py üzerinden doğrula. Tamamlanmış Tripo işlerini tekrarlama. Yeni 3B hükümdarlar ayrıca onay bekliyor. Son isteğimi uygula. Yeni bir hedef belirtmediysem ilk açık işi özetle.

Bu not, [kurulum kılavuzu](BASLA.md) ve Git geçmişi başka bir sohbette veya hesapta çalışma bağlamını verir. Sohbet geçmişi, oyun kayıtları, hesap oturumları ve API anahtarları depoya taşınmaz. Dış hizmetlerde yeni işlem gerektiğinde o oturumun hesabıyla giriş yap. Herhangi bir hesapta önceki kullanıcının kredi harcama iznini varsayma.

## Son durum · 30 Aralık 2026

- **Ana sefer** 2.06 İzmit 1337'ye kadar oynanıyor. Sonraki oynanış işi 2.07. Görev planı, 3B maket veya sahne bulunması o bölümün oynanabildiği anlamına gelmez.
- **Karakterler** 42 kişinin tümünde 7 ayrı Codex çizimi, Tripo HD 3.5 ana gövde, iskelet ve dört klip var. Toplam 294 çizim ve 168 hareket. Bekleyen Studio üretimi yok. K31 Ayşe Hatun ilk deneme. Yüz, eller, ayak, giysi ve aksesuar düzeltmeleri yerelde üretildi. 8K HD ve hafif kopyalar karşılaştırma galerisine ait. Oyunun kayıt biçimi, ana sefer ve eski oyun karakterleri korundu.
- **İlk görsel inceleme** için `python3 aktar.py --kur --grup kadro` ile başla. `Teslim/Kadro-HD/Kadro.html#yuzler`, `Kadro.mp4`, `Yerlesim.html`, `Uretim.html` ve `Teslim/Ayse-Hatun/Karsilastirma.html` hazır. Görsel onaydan sonra istenirse HD'den türetilen hafif modelleri bir sahnede ölçerek oyuna al. Önce boy, yön, duruş, gölge, hedef seçimi ve düşük bellekli cihazları kontrol et. HD galerinin varlığı otomatik oyun değişimi değildir.
- **Şehir rehberi** için `python3 aktar.py --kur --grup harita temel kadro` çalıştır. `Teslim/Gezi.html`, 71 coğrafya, 190 görünüm ve 120 görev sahnesini bağlar. 760 durağın 338'inde konum biliniyor, 277'si yaklaşık, 145'i temsili. 116 sahnede 624 kişi yerleşimi var. [Rehberin yapısı ve denetimleri](Varliklar/Kadro-HD/Uretim/Salon/Gezi/README.md).
- **Denetim ve eksikler** 42 karakterde 420 parmak ucu kemiği yüzeyle eşleşti. El içi kesitler için 71.220 el karesi ve 70.884 ara el karesi tarandı. [Ölçüm raporunda](Varliklar/Kadro-HD/Uretim/Temas/Temas.md) 5 mm ölçütü açıklanıyor. [Arazi denetiminde](Varliklar/Kadro-HD/Uretim/Salon/Denetim/README.md) K01, K09, K12 ve K24'ün hareketsiz bağ pozunda sol ayakkabı 1,32–2,01 mm yukarıda. Sıkı 1 mm denetimi bu dört modelde açık kaldı. 624 yerleşimin ve 35.610 hareket anahtarının 6 mm zemin denetimi geçti. Görsel kontrolü galerinin sahne görünümünden yap.
- **Taşınan dosyalar** 1.656 büyük kaynak ile 60 ek paketin içerikleri Git LFS üzerinden alınır. [Teslim dizininde](Aktarim/README.md) 1.467 dosya var. Tüm teslimlerin açık hali 24,61 GB. Tam kurulum gerekmiyorsa `python3 aktar.py --kur --dosya Gezi.html` ile başlamak mümkün.
- **[Çizim geçmişi](Aktarim/Eskizler/README.md)** ayrıca 39 özgün PNG içerir. 28'i 10 kişinin üretim kaydındaki eski sürümlerle eşleşiyor. 11'i ayrı denemeler. `python3 devam.py --hazirla --eskizler` ile alıp doğrulayabilirsin. Modelleme için kullanılan son görseller `Varliklar` klasöründe.
- **Hükümdarlar en son.** 32 görünüm için çizimler var. Yeni 3B hükümdar üretimi ayrı onay bekliyor. Mevcut modelleri koru. Bu sırayı ve 3B onay şartını nesne ve karakterler için daha önce verilen toplu izinden ayrı değerlendir.

## Temiz kurulum

Git, Git LFS, Node.js 22 veya 24, npm ve Python 3.10+ kullan. HD'yi yeniden üreteceksen Python 3.12 ve ek araçlar gerekir. Hazır sonuçları açmak için Tripo oturumu gerekmez.

```sh
git lfs install
git clone https://github.com/parlais/Osmanlinin-Kurulusu-Oyun.git
cd Osmanlinin-Kurulusu-Oyun
python3 devam.py --hazirla
python3 -m http.server 8765 --bind 127.0.0.1
```

Depo zaten açıksa yeniden klonlama. `git status --short --branch` ve `git log -3 --oneline` ile başla. Hazır oyun için [ana sayfa](http://127.0.0.1:8765/), [şehirler](http://127.0.0.1:8765/Varliklar/Sehirler.html), [ana sefer](http://127.0.0.1:8765/Kaynak/oyun3d/Sogut-ve-Bursa.html) ve [görev planı](http://127.0.0.1:8765/Kaynak/plan/Beylikten-Cihana.html) kullanılabilir. İlgili teslim grubunu kurduktan sonra [karşılaştırma](http://127.0.0.1:8765/Teslim/Kadro-HD/Kadro.html) ve [şehir rehberi](http://127.0.0.1:8765/Teslim/Gezi.html) de açılır. Ctrl+C sunucuyu durdurur. Windows'ta `python3` yerine `py -3` kullan.

## Tasarım kararları

- Küçük ekip için uzun soluklu, izometrik, oyun gerçekçiliğinde 3B strateji. Oyuncu şehir, ekonomi, karakter, yan öykü, mini oyun ve fetihlerle ilerler. Aynı dönemde servet ve güç farklı olabilir. Soru cevap testi istenmiyor.
- Osman Gazi'den Kanuni'ye 10 hükümdar ve Fetret geçişi var. 120 alt seviye ve 480 görev planlandı. Ana sefer Söğüt, Dimbos, Orhan’a devir, Bursa, Pelekanon, İznik ve İzmit 1337’ye kadar oynanabilir. 2.06’da ilk yükün iskeleye inişiyle biter. Sonraki görev sahneleri incelenebilir. #orhan denemesi ana kayda dokunmaz. Gerçek oyuncu eşleştirmesi ve sunucu henüz yok.
- Hükümdarlar sarıklı. 32 görünüm ilerleme aşamalarına bağlandı. Gerçek saatle yaşlanma yok. Osman 1280'ler, talim alanı ile pazar veya ambar kurulunca 1302, geçitten sonra 1320'ler, devirde Orhan 1326. Galerideki yıl seçimi kaydı değiştirmez.
- Hükümdarlar için [yeni Codex çizimleri](Varliklar/Hanedan/README.md) hazır. Kullanıcının özel talebi gereği **yeni 3B hükümdar modelleri onay bekliyor**. Bunları nesne ve kadro iznine katma. Oyundaki eski modeller değişmedi. Kullanıcı önceki yüzleri, Fatih pilotunu ve eski çizimlerini beğenmedi. Kaynak/pilot-fatih, Yas-07-Fatih.webp ve Kiyafet-Fatih.webp dosyalarını yeni model için kullanma.
- Kullanıcı gereken nesne ve karakterlerin Tripo Studio ile üretilmesine genel izin verdi. Yapıları aynı kapsama ekleme. [Üretim kayıtlarına](Varliklar/Tripo/uretim.json) bak. Başarılı dışa aktarmayı aynı işlemde [otomatik al](Varliklar/Tripo/README.md). Modeli indirmek için üretimi tekrarlama. HTML dosyalarının çalışması için Studio oturumu gerekmez.
- [Varlıklar](Varliklar/README.md) altında 246 Codex paftası, 120 sahne, 71 şehir ve bölgenin 190 maketi ve 11 sefer haritası var. Çizimlerden türetilen modeller, Tripo seçenekleri ve çizim aşamasındaki hükümdarlar aynı katalogda ayrı gösterilir. Kaynak konum ile oyun koordinatını ayır. Tarihî haritalardaki işaretlerin güven derecesi [coğrafya kılavuzunda](Varliklar/Tarih/README.md) açıklanır.

## Karakterlerin yeni HD sürümleri

- [HD üretim kılavuzu](Varliklar/Kadro-HD/README.md) ve [Ayşe Hatun karşılaştırması](Varliklar/Ayse-Hatun/README.md) yeni çalışmanın kaynaklarıdır. Hükümdarlar bu 42 kişilik gruba girmez. Her kişi için üç yüz çizimi ve dört ayrı tam boy çizim mevcut. 42 ana model Tripo Studio HD 3.5 ile başarıyla üretildi. Başarılı işlere yeni üretim gönderme.
- [Bağımsız galeriyi kurma](Varliklar/Kadro-HD/README.md#yeniden-derleme-ve-doğrulama) işlemi yerel dosyalardan çalışır. `Kadro.html` eski ve yeni hareketleri karşılaştırır. `Uretim.html` her kişinin son işlem kaydını, `Yerlesim.html` ilgili dönem ve sahne konumlarını gösterir. Sayfa ve film son denetimden geçen kişileri kapsar. 8K gövdeler için `Modeller` klasörünü sayfayla birlikte tut.
- Oynanabilir seferin ve ana şehir atölyesinin hareketli paketleri korunuyor. HD galeride tarihî dönem yerleşimlerini doğrudan [sahne penceresinde](Varliklar/Kadro-HD/Uretim/Salon/Sahne/README.md) incelemek mümkün. Bu bağımsız çalışma sefer sınırını genişletmez, kayıt dosyalarını değiştirmez.

## Karakter hareketleri

- [Hareket atölyesinde](Varliklar/Hareketler.html) 42 karakterin 168 beden klibi var. Her kişide 78 eklem, bekleme, yürüme, koşma ve bir jest bulunur. Oynanabilir seferde yedi görevli ve beş çevre karakteri, şehirlerde ise yakındaki kişiler bu hareketleri kullanır. Hükümdarlar, hayvanlar ve eşyalar bu üretimin dışında kaldı.
- [Hareket dizini](Varliklar/Hareket/dizin.json) ve [doğrulama kılavuzu](Varliklar/Hareket/README.md) geçerlidir. 42 iskelet, 168 hareket ve 42 GLB dışa aktarımı Tripo Studio’dan alındı. Bunları yeniden üretmek için kredi harcama. Hazır indirmeyi tekrarlamak gerekirse iş kaydındaki dışa aktarım kimliğiyle `indir(tools, proje, ad, exportId, true)` çağır.
- Studio aslında Nilüfer’in ayakları başlığa bağlanmıştı. Oyun sürümü Nilüfer’in modelini ve dokularını korur. Zehra’nın Tripo iskeletiyle aynı dört hareketi uyarlandı. Ali Kuşçu’nun sorunlu sağ bacağı kendi sol adımından dengelendi. Arşiv asıllarına dokunma.
- Yakın planda göz asimetrisi, tek parçaya kaynamış aksesuarlar ve hızlı harekette kumaş esnemesi görülebilir. 41 karakterin 2K, Ali Usta’nın 1K renk atlasını aynen koru. Kullanıcı yüz ayrıntısını önemsiyor. Sonraki hareketli modellerde ayrı portre, aynı kişinin yan ve arka referansları, gövdeden açık kollar ve ayrı eşya kullan. İlk örneği toplu üretimden önce yakın planda ve harekette denetle.

## Durağan nesne ve karakter teslimi

- Tripo listesi tamamlandı. 68 nesne ve 41 yeni karakterin her biri birer tekil Codex çiziminden Studio HD 3.1 ile üretildi. Ali Usta’nın önceki dosyasıyla birlikte 110 model var. 109 ayrı üretim kaydı ve 110 ayrı indirme makbuzu bulunuyor. Ücretli tekrar yapılmadı. İlk tahmin toplam 2.725 Studio kredisiydi. Kesin hesap tutarı görünmüyor.
- [Seçki](Varliklar/Tripo/Secim.html) modelleri on açıdan, [yerleşim atlası](Varliklar/Plan/Yerlesim.html) sahne ve görev bağlantılarıyla gösterir. Oynanabilir haritada kervan düğmesiyle beş ana modeli, **Diğer** menüsüyle iki kişiyi ve on eşyayı açabilirsin. **Sahnede gör** kartları ulaştığın dönemin yerleşimine gider.
- Studio asılları ve makbuzları [Model](Varliklar/Tripo/Model) altında. Tekil oyun GLB dosyaları yön ve ölçek düzeltmelerini taşır. Sahne kopyalarında doku küçüktür. [Arşivleyiciyle](Varliklar/Tripo/README.md#toplu-glb-ve-studio-yedeği) çevrimdışı ZIP alabilirsin. Ana oyun paketinden önce [seçkiyi](Varliklar/Tripo/Galeri/galeri.py) yenile.
- Güncel [katalogda](Varliklar/Plan/katalog.json) 616 kayıt, 584 ayrı 3B varlık ve sürümleriyle 737 GLB var. 32 yeni hükümdar görünümü çizim aşamasında. Eşya, karakter ve mimariye ilişkin sonraki işlemlerde bu grubun onayını ayrı tut.
- Son denetimde 737 tekil dosya Khronos doğrulayıcısından hatasız ve uyarısız geçti. 42 karakterde en büyük taban farkı 0,91 mm. 120 sahnede iki ekran düzeni için kişi, zemin, su, destek ve ışık ölçümleri geçti. Yeniden sınamak için `python3 Varliklar/Tripo/dogrula.py --tam` ve `node Varliklar/Tripo/temas_test.mjs` komutlarını kullan.

- [Sahne düzenleme](Varliklar/README.md#blender-veya-başka-bir-düzenleyicide-nesne-taşımak) için `Varliklar/Atolye/duzenle.py` ile seçilebilir GLB al. Üst düğümün `extras.placementId` değeri yerleşim tablosundaki kimliktir. `--modeller Varliklar/GLB` seçeneği tam çözünürlüklü Tripo dokularını ekler.

- Düzenlenebilir sahneleri [sahne arşivleyicisiyle](Varliklar/Atolye/sahne_arsiv.py) paketle. [Sahne dokuları](Varliklar/Tripo/Sahne-Dokulari.html) bu arşiv ve Tripo-Modeller.zip üzerinden bir sahneyi tam dokulu GLB'ye dönüştürür. Deniz ve kent çeperleri dahil 120 sahnede 9.162 yerleşim bulunur. 7.293'ü Tripo modelleridir.

## Kaynak haritası ve kontroller

- Kaynak/oyun.html oyun durumu, kayıt, ekonomi ve sefer kurallarını içerir. Derlenen HTML dosyalarında elle değişiklik yapma.
- Kaynak/oyun3d içinde vakit.js tarih ve görev eşlemesini, otag.js etkin portreyi, beyler.js hanedan arayüzünü, mukayese.js çift görünümü yönetir. nisan.js ölçüler, yontu.js ve suret.js yüz ve sarık, libas.js, terzi.js ve takim.js giysi, portre.js bütün model içindir. glb.js dışa aktarır.
- Önceki atölyede 25 WebP referans ve 59 dışa aktarılabilir model yer alır. Oyunda kervan durağı ve görevli ekranları için yerleşik küçük Studio kopyaları bulunur. Kullanıcının kendi GLB’si önceliklidir. Karakterler statiktir.
- Kaynak/plan içinde bolumler.txt, donemler.txt, kadro.txt, yapilar.txt ve tasks.txt esas veridir. make_site.py planı üretir. dogrula.py yapısal denetim yapar. Oynanış için Kontrol-Plani.md adımlarını ayrıca uygula.
- Varliklar/Plan ve Varliklar/Atolye üretim zinciri, ana oyunun derlemesinden ayrıdır. Derleme sırası ve çevrimdışı testler için [varlık kılavuzunu](Varliklar/README.md) ve [kontrol planını](Kontrol-Plani.md) izle. Maketler, sahneler ve seferler gerektiğinde GLB olarak tekrar alınabilir.
- Kayıt, tahta devir ve İzmit’e kadar görev akışı için `python3 Kaynak/oyun3d/oynanis_test.py` ile aynı komutun `--webgl` sürümünü kullan. `python3 Kaynak/oyun3d/kadro_test.py` görevli değişimini ve GLB aktarımını denetler. Masaüstü Chromium dar ekran benzetimi gerçek telefon testinin yerini tutmaz.
- Oynanışta bir sonraki açık iş 2.07. Belgeler altındaki yol haritasını ve Kaynak/plan içindeki ödül ve koşulları gözet. Sahne arşivinde bir bölümün açılması tek başına oynanabilirlik sağlamaz.
