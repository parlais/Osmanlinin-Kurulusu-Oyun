# Beylikten Cihana · Varlık arşivi

[Başlangıç](../index.html) · [Nesneler](../index.html#tripo-esya) · [Karakterler](../index.html#tripo-kadro) · [Bölümler](Sehirler.html#s=sogut) · [Yerleşim atlası](Plan/Yerlesim.html)

Oynanabilir sefer Söğüt’ten İzmit’in 1337’deki ilk iskele yüküne kadar ilerler. 120 bölümün tamamı için ayrı 3B sahne ve görev planı vardır. İnceleme sırasında bir sahneyi açmak oyun kaydını değiştirmez.

[Tripo seçkisinde](Tripo/Secim.html) 68 nesne ve 42 karakter bulunur. [Toplu arşiv](Tripo/README.md#toplu-glb-ve-studio-yedeği) ile düzenlenmiş modelleri veya Studio asıllarını tek ZIP dosyası olarak alabilirsin.

[Hareket atölyesi](Hareketler.html) 42 kişiyi ve 168 beden hareketini içerir. [Ayşe Hatun’un yüzüne](Hareketler.html#ayse/idle/yuz) ya da [Hamal’ın yürüyüşüne](Hareketler.html#porter/walk) doğrudan geçebilirsin. Karakterlerin iskeletli ve durağan GLB’leri ayrı indirilir.

## Örnek bir sahne nasıl kuruluyor?

1. [Söğüt’teki okçu](Sehirler.html#a=archer) K03 tekil karakter çizimine dayanır. Model bilgisinden çizimi ve Tripo kopyasını karşılaştırabilir, yerel modele geçebilirsin.
2. [Yayı](Sehirler.html#a=bow) veya [kalkanı](Sehirler.html#a=shield) tek başına incele. Tekil GLB oyun ölçeğini, malzemeleri ve dokuları taşır. Bir birim bir metreye karşılık gelir.
3. [Talim alanında okçuya yaklaş](Sehirler.html#s=sogut&target=archer). Konum, yön ve sahne ölçeği [yerleşim planından](Plan/yerlesim.json) gelir. Çevredeki eşyalar dayanaklarıyla görünür. [Gece görünümünde](Sehirler.html#s=sogut&time=night&target=fire) ocak ışığını gözlemleyebilirsin.
4. **Sahne GLB** ile çevreyi birlikte al. Tekil modelin ayrıntılı dokularını başka bir motorda kullanmak istersen [nesne kataloğunda](../index.html#tripo-esya) ilgili dosyayı indir.

## İçerik

| Grup | İçerik ve kullanım |
| --- | --- |
| [Çizimler](../index.html#dosyalar) | 246 Codex PNG. Bazı paftalarda birden çok görünüm veya konu var. Tekil çizimler, ortak paftalardan ayrı kaydedildi. |
| [Nesneler](Esya/README.md) | 68 kimlik. Kervan, tezgâh, atölye, ordugâh, iskele, gemi, kuşatma, çevre ve yapı işleri. |
| [Kadro](Kadro/DEVIR.md) | 36 görevli ve 6 birim veya halk tipi. Yüzler ve giysiler tarihî dönemlerden esinlenen sanatsal yorumlardır. |
| [Hanedan](Hanedan/README.md) | On hükümdarın 32 dönem görünümü, önden ve profilden. Yalnızca yeni çizimler bulunur. Yeni 3B üretim için ayrıca onay gerekir. |
| [Mekânlar](Mekan/README.md) | 48 mimari varlık. 18’i üç kademeli, 12’si belirli kentlere özgü. Ev, kuyu, çadır, kapı ve köprü gibi 18 diğer model yerleşimi tamamlar. |
| [Tarihî yerler](Tarih/README.md) | 426 ek yapı ve anıt modeli. Sonradan eklenen yapı ve onarımlar tarih süzgecine bağlıdır. |
| [Tripo](Tripo/README.md) | Durağan modellerin kaynak PNG, Studio üretim kaydı, indirme makbuzu, oyun ölçeği ve küçük doku sürümü birbirine bağlıdır. |
| [Hareket](Hareket/README.md) | 42 hareketli oyun GLB’si ve 42 ham Studio dışa aktarımı. Her kişide 78 eklem ve dört klip bulunur. |
| [Kadro HD](Kadro-HD/README.md) | 42 karakter, 294 çizim, 168 klip. Karşılaştırma galerisi ve [şehir rehberi](Kadro-HD/Uretim/Salon/Gezi/README.md) için [teslim paketlerini](../Aktarim/README.md) aç. |
| [Ayşe Hatun](Ayse-Hatun/README.md) | K31 için ilk HD denemesi, yüz ve hareket ölçümleri, tezgâh ve kuşak kesesi. |

[Katalog](Plan/katalog.json) 616 kayıt içerir. 584 kimlik için sürümlerle birlikte 737 durağan GLB bulunur. Aynı kadronun 42 hareketli sürümü her ilgili kaydın `motion` alanında yer alır. Kademeler, yapıların farklı yıllardaki biçimleri ve Tripo seçenekleri bu sayıya yeni bir kimlik olarak eklenmez. Hükümdarların mevcut oyun içindeki önceki sürümleri ayrı tutulur.

## Dönem konumları ve 3B şehirler

Oyun sahnesi, hedeflerin okunması için 64 × 52 metreye düzenlenmiş bir bölümdür. [Tarihî atlas](Tarih/README.md) ise kaynaklardaki koordinatları ve çizimleri kent ölçeğinde gösterir. 71 coğrafya için 188 tarih kesiti ve iki yakın plan bulunur. [Sefer haritaları](Tarih/Seferler/README.md) 11 dönem içinde şehirler arasındaki yolları gösterir. Harita ve veri atıfları [ATIF.txt](Tarih/ATIF.txt) dosyasındadır.

760 yer kaydının 338'inde konum saptanabilir, 277'sinde yaklaşık yer bilinir, 145'inde temsili işaret kullanılmıştır. Tarihî yapıların bugünkü dış hatları, dönem planları, arazi ve temsili mahalleler farklı kaynaklara dayanır. Bina cephesi ve mahalle ayrıntıları için sanatsal yorum payı vardır. Kaynak düzeyini her yapı için ayrıca kontrol et.

- [İznik’in 1331 kesiti](Sehirler.html#h=iznik&y=1331&maket=1&semt=1) ile [İznik’te eğitim](Sehirler.html#s=iznik&target=books) farklı ölçekleri gösterir.
- [Rumeli Hisarı, 1452](Sehirler.html#h=istanbul&y=1452&maket=1&spot=rumeli&gaze=1), [Haliç zinciri, 1453](Sehirler.html#h=istanbul&y=1453&maket=1&spot=zincir&gaze=1) ve [Süleymaniye inşaatı, 1550](Sehirler.html#h=istanbul&y=1550&maket=1&spot=suleyman-insa&gaze=1) için kent ve yılı değiştir.
- [Sahne ve anıt eşlemesi](Plan/Sahne-Anitlari.md) ile [yakın mahalleler](Atolye/Mahalle.md) hangi modelin neden eklendiğini açıklar.


## Yeniden üretim

HTML'yi doğrudan düzenlemek yerine kaynakları güncelle. [Projenin derleme adımları](../README.md) Python ve Node paketlerini açıklar. Toplu GLB dışa aktarımı ve tarayıcı sınamaları için ayrıca Python Playwright, Chromium ve yeni doku üretiminde WebP destekli FFmpeg kullanılır.

- Yeni model eklerken önce [planı ve yerleşimleri](Plan/README.md) güncelle. Üretim sırasını [Studio kılavuzu](Tripo/README.md) açıklar. Komutlar daha önce indirilmiş yerel dosyaları kullanır.
- Atölye [Atolye](Atolye) içindeki arayüz, kamera ve çiziciyi kullanır. WebGL 2 bulunmadığında işlemciyle çizim devreye girer. Yükü azaltmak için yalnızca küçük görünen tekrarlı nesneler ekranda sadeleştirilir. Yakın görünümler ve dışa aktarılan geometri değişmez.
- Paketleri yenilemek için aşağıdaki komutları depo kökünde çalıştır. İlk komut bütün tekil GLB'leri tekrar üretir. Tek bir model için örneğin `python3 Varliklar/Atolye/glb.py --ileri pine` yeterlidir.

```sh
python3 Varliklar/Atolye/glb.py
python3 Varliklar/Plan/uret.py --envanter
node Varliklar/Plan/katalog.mjs
node Varliklar/Atolye/paket.mjs
python3 Varliklar/Tripo/Galeri/galeri.py --strict --test
python3 Varliklar/Plan/dogrula.py --asama hanedan --yeniden
python3 Varliklar/kontrol.py
```

## Sahne dosyalarını almak

Arayüzde bir sahne, bir tarih kesiti veya sefer haritasını seçip GLB düğmesini kullan. Çoklu dışa aktarım için örnekler aşağıdadır. `--yer` seçeneği atlanırsa ilgili türün tamamı alınır. `--devam` daha önce yazılan dosyaların denetim özetlerini kullanır.

```sh
python3 Varliklar/Atolye/sahne_glb.py sahne /tmp/Sahneler --yer sogut iznik izmit
python3 Varliklar/Atolye/sahne_arsiv.py /tmp/Sahneler /tmp/Sahneler.zip
python3 Varliklar/Atolye/sahne_glb.py maket /tmp/Maketler --semt --yer bursa iznik
python3 Varliklar/Atolye/sahne_glb.py sefer /tmp/Seferler
```

İlk iki komut örnekteki üç sahneyi alır ve düzenlenebilir bir ZIP dosyası hazırlar. Tüm bölümleri almak için ilk komuttan `--yer sogut iznik izmit` kısmını çıkar. [Sahne arşivleyicisi](Atolye/sahne_arsiv.py) seçtiğin her sahnenin özgün ve düzenlenebilir sürümlerini karşılaştırır.

Sahne çıktısının yanındaki `sahne-konumlari.csv` her nesnenin, görevlinin ve yapının konumunu, açısını, ölçeğini, bağlı olduğu desteği ve katalog yolunu verir. **Konum** sütunu tek bir yerleşimi, **Varlık** sütunu tekrar kullanılan modeli belirtir. Yükseklik ve yön, görev sahnesinin yerel metre sistemine aittir. Coğrafi konumlar için [tarihî atlasa](Tarih/README.md) bak.

Bir GLB’yi kendin ayrıştırıyorsan kök düğümün `extras.placements` alanı bu kayıtların kaynağıdır. Her kaydın `matrix` alanı sütun sıralı 4 × 4 dönüşüm matrisidir. `extras.placementIds`, örnekli ağdaki her parçayı sırasıyla yerleşim kimliğine bağlar. Şamandıra, dayanak ve yinelenen baklalar aynı yerleşimin birden fazla ağı olabilir. Birleşik GLB zaten bu dönüşümleri içerir.

### Blender veya başka bir düzenleyicide nesne taşımak

Teslimdeki **Sahneler.zip** içinden bir GLB seçip doğrudan açabilirsin. 120 sahne düzenlenebilir. Tripo dokularını tam çözünürlüğe çıkarmak için [Sahne dokuları](Tripo/Sahne-Dokulari.html) sayfasında **Sahneler.zip** ile **Tripo-Modeller.zip** dosyalarını seç. Bölüm adını seçince kullanılan modelleri görebilirsin. **2K GLB hazırla** ve ardından **GLB indir** düğmesine bas. Bu işlem iki arşivi çıkarmadan tarayıcıda yapılır. Dönüştürme sırasında seçili sahnenin ve kullanılan modellerin SHA-256 özetleri denetlenir.

Atölyenin görev sahneleri tekrarlanan modelleri `EXT_mesh_gpu_instancing` ile çizer. [Dönüştürücü](Atolye/duzenle.py) bunları ayrı ayrı seçilebilen düğümlere ayırır. Yalnızca Python 3.10 veya üstü gerekir. Çıktı için kullanılmayan bir ad seç. Yanında `sahne-konumlari.csv` varsa düğüm adları Türkçe olur.

```sh
python3 Varliklar/Atolye/duzenle.py /tmp/Sahneler/sahne-sogut.glb /tmp/Sogut.glb
python3 Varliklar/Atolye/duzen_test.py /tmp/Sahneler/sahne-sogut.glb /tmp/Sogut.glb
python3 Varliklar/Atolye/duzenle.py /tmp/Sogut.glb /tmp/Sogut-2K.glb --modeller Varliklar/GLB
```

Blender’da **Dosya → İçe Aktar → glTF 2.0** yoluyla düzenlenebilir dosyayı aç. Sahne ağacında `sogut-archer-1` arat. Okçuyu taşımak için bu kimliğin yazdığı üst düğümü seç. Masanın üzerindeki eşyalar masa hareket ettiğinde onu izler. Tek başına bir eşyayı da seçebilirsin. Başlangıçtaki konum listesi elle yapılan düzenlemelerle güncellenmez.

Son komut isteğe bağlıdır. Tripo nesne ve karakterlerinin sahne dokularını tam çözünürlüklü oyun modellerinden alır. Bunun için `--modeller` ile çıkarılmış `Tripo-Modeller` klasörünü de gösterebilirsin. İki biçimde de ağ bağlantısı gerekmez. [Denetim](Atolye/duzen_test.py) özgün ve düzenlenebilir dosyalardaki geometriyi, doku koordinatlarını, örnek renklerini, dünya dönüşümlerini ve dayanak bağlarını karşılaştırır.

[Oynanış ve görsel denetimi](../Kontrol-Plani.md) ana oyun kaydı, devir, şehirlerdeki kararlar, doku, ölçek ve mobil görünüm kontrollerini içerir.
