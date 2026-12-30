# Karakter hareketleri

[Atölyeyi aç](../Hareketler.html) · [Ayşe Hatun](../Hareketler.html#ayse/idle/yuz) · [Hamal](../Hareketler.html#porter/walk) · [Kadro ve klipler](dizin.json)

Kadroda 42 kişi ve her biri için dört beden hareketi var. Herkes bekler, yürür ve koşar. Son hareket kişinin rolüne göre değişir. Örneğin Çiftçi etrafına bakar, Ali Usta onaylar, Zehra eğilerek selam verir. Aynı hareket kalıbı birden fazla kişide kullanılır. 168 sayısı karakterlere bağlanan kliplerin toplamıdır. Hükümdarlar, hayvanlar ve bağımsız eşyalar bu paketin dışında tutuldu.

## Dosya seçimi

| Kullanım | Dosya |
| --- | --- |
| Blender veya oyun motoruna aktarma | [GLB](GLB) altında kişi başına tek dosya. Bir birim bir metre, yukarı +Y, ön +Z. 78 eklem ve dört klip. Tüm dokular gömülü. |
| İzleme, döndürme ve durdurma | [Hareket atölyesi](../Hareketler.html). **İskelet** gerçek kemikleri, **Yüz** başı izler. Proje içindeki **GLB indir** tam dokulu dosyayı verir. |
| Oyun ve şehir görünümü | [Paket](Paket). Üçgenler, eklemler, ağırlıklar, doku koordinatları ve renk atlası korunur. Yardımcı normal dokusu 1024, pürüzlülük ve metalik doku 512 pikseldir. Dönüşler sıkıştırılmıştır. |
| İlk dışa aktarımı inceleme | [Studio](Studio). Tripo çıktısı değiştirilmedi. Bazı programlarda Meshopt desteği gerekir. Ham iskelet, ölçek ve kök hareketi oyun sürümünden farklı olabilir. |
| Durağan modeller ve PNG çizimleri karşılaştırma | [Kıyas aracını derle](Kiyas/README.md). Tek dosyada 41 çizim, sabit model ve özgün renk atlası bulunur. |
| Yerleşimi düzenleme | [Sahne dosyaları](../README.md#sahne-dosyalarını-almak) durağandır. İstenirse aynı kişinin hareketli GLB’sini sahnedeki yerleşim dönüşümüne bağla. |

**Söğüt ve Bursa** yedi görevliyle beş çevre karakterinin hareketlerini içerir. Şehirlerde yakına gelindiğinde hareketli sürüm açılır. Aynı karakterin farklı sahne kopyaları geometri ve dokuları paylaşır. Her kopyanın iskeleti, zamanı ve hareket seçimi ayrıdır. Oyuncunun kendi yüklediği modeller korunur.

## Üretim ve kaynak kaydı

1. Daha önce Studio’ya kaydedilmiş her durağan karaktere `rig_model` ile iki ayaklı Tripo iskeleti bağlandı. Her model için dört `retarget_model` işi ve bu dört işi içeren bir GLB dışa aktarımı tamamlandı.
2. [Studio aktarımı](../Tripo/README.md) dışa aktarım kimliğinden GLB’yi ve makbuzu aldı. Kişinin `.is.json` dosyası kaynak model, iskeletli model, iskelet işi, dört hareket işi, dışa aktarım ve dosya özetini bir arada tutar. Geçici indirme adresi saklanmaz.
3. [Bağlama](bagla.py) iskeleti durağan oyun yüzeyinin yönüne ve ölçüsüne getirir. [Bakış](bakis.py) göz konumlarını modelin ön yüzeyinde bulur. Parmaklar tutuşta kalır. [Yüzey düzeltmeleri](uyum.py) ve [gerinim denetimi](gerinim.py) özellikle etek, gövde ve eldeki eşyaların aşırı gerilmesini azaltır. [Zemin düzeltmesi](adim.py) ayakların basışını ve koşuda iki ayağın havada kaldığı zamanı gözetir.
4. Oyun hareketleri yerinde döner. Sahnedeki ilerlemeyi dış düğüm taşır. `dizin.json` içinde `speed` kaynak ilerleme hızını, `pace` gövde ve kıyafet sınırlarından sonra önerilen hızı metre/saniye olarak belirtir. Kilitli kamerada ilerletme yapmaya gerek yoktur.

### Elle kontrol edilen istisnalar

- Nilüfer Hatun’un ilk Studio iskeletinde ayaklar başlığın içindeydi. [Oyun dosyası](GLB/nilufer.glb) Nilüfer’in özgün gövdesini ve dokularını korur. Aynı dört klibe sahip Zehra’nın Tripo iskeleti Nilüfer’in boyuna ve yüzeyine uyarlandı. Dizin bu kaydı `fittedFrom` ile gösterir. [İlk çıktı](Studio/nilufer.glb) yalnız arşiv içindir.
- Ali Kuşçu’nun sağ baldırı kısa çıkmıştı. Diz ve bilek yerleri düzeltildi. Bacak açıları kendi sol bacağından yansıtıldı. Yürüme ve koşuda yarım adım döngüsü kadar zaman farkı kullanılır. Evrenos Bey ve Hacı İvaz Paşa’da da ayak bileği yüksekliği düzeltildi.
- [Muhafızın mızrağı](onar.py) bota bitişikti. İki yüzey ayrıldı ve açılan kenarlar kapatıldı. Evrenos Bey’in yayı, Kemal Reis’in halatı ve Mimar Sinan’ın çizim gereçleri için tutuş ağırlıkları ayrıca düzenlendi.

## Görüntü kalitesi

[Üretim kaydındaki](../Tripo/uretim.json) 41 bağımsız Codex PNG’sinin 35’i 1254 × 1254, altısı 1024 × 1536 pikseldir. Her biri tek açıdan tam boy bir kişiyi gösterir. Tripo HD 3.1’de 12 bin üçgen hedefi ve 2K renk atlası tüm giysi ve eşyalar dahil bütün kişiyi kapsar. Özgün atlas hareketli sürümlerde bayt bayt korunur. Arşivdeki Ali Usta 1K renk atlası taşır ve aynı üretim listesinde ayrı bir PNG kaydı yoktur.

[Göz ölçümlerine](Kiyas/goz-araligi.json) göre iki göz bebeğinin çizimdeki yatay uzaklığı yaklaşık 37–57 piksel, ortancası 42 pikseldir. Ayşe Hatun’da 40 pikseldir. Bu ölçü, yüz ayrıntılarına düşen alanı gösterir. Tek başına keskinliği veya modelin çizime benzerliğini ölçmez. Başın yönü de sonucu etkiler.

11 karakterin ayakkabıları hizalanırken tüm yüzey normalleri yeniden hesaplandığından bazı yanaklarda düz çizgiler halinde gölgeler oluşuyordu. [Taban düzeltmesi](../Tripo/urunler.mjs) artık sadece öteleme miktarının değiştiği yerdeki normalleri dönüştürür. Başın biçimi, doku koordinatları ve Tripo’nun özgün ışık bilgisi korunur.

Yakın planda bazı gözler asimetrik, örtü ve yüzün birleşimi çizimden farklıdır. Hızlı hareketlerde uzun kaftanlar esneyebilir ve birleşik eşyalar kıyafete girebilir. Elin gövdeye bitişik olduğu pozlarda kol hareketi kısıtlandı. Kumaş fiziği, bırakılıp alınabilen eşyalar, konuşma veya mimik bulunmaz. Kemik çizgileri eklem konumlarını gösterir. Bir göz kemiğinin varlığı, bakış animasyonu olduğu anlamına gelmez.

Sonraki hareketli karakterlerde aynı tasarımın yakın yüz, önden, profilden ve arkadan görünümlerini hazırla. Kolları gövdeden ve elleri kemerden ayır. Elde taşınan eşyaları bağımsız üret. Önce tek kişide yaklaşma, yan dönüş, hızlı hareket ve el tutuşunu birlikte incele.

## Çevrimdışı doğrulama ve paketleme

Komutlar depo kökünden çalıştırılır. Hazır GLB’lerin ve kaynak makbuzlarının denetimi yalnız Python 3.10+ gerektirir. Genel derlemede [ana kılavuzdaki](../../README.md) Node.js ve npm kurulumunu kullan. Gelişmiş poz testi için NumPy, SciPy ve oyunun Node bağımlılıkları gerekir. Tarayıcı kontrolleri Python Playwright ve Chromium kullanır.

```sh
python3 -B Varliklar/Hareket/dogrula.py
python3 -B Varliklar/Hareket/poz_test.py
python3 -B Varliklar/Hareket/yuz_test.py --csv Model-Denetimi.csv
blender -b -t 2 --factory-startup --python-exit-code 1 -P Varliklar/Hareket/blender_dogrula.py -- Varliklar/Hareket/GLB
python3 -B Varliklar/Hareket/Salon/sinama.py Varliklar/Hareketler.html --webgl
python3 -B Varliklar/Atolye/canli_test.py
python3 -B Kaynak/oyun3d/hareket_test.py
```

[Poz testi](poz_test.py) iki GLB sürümünü karşılaştırır. Bütün anahtar zamanlarında dönüşleri, döngü uçlarını, adım sırasını ve zemin temasını sınar. Her klipte en çok kırk zaman örneğinde tam ağı inceler. [Blender testi](blender_dogrula.py) her klipte altı anda gerçekten değişen yüzeyi kontrol eder. Bunlar görsel denetimin yerini tutmaz.

[Yüz testi](yuz_test.py) Studio’dan alınan durağan dosyayı, oyun modelini ve iskeletli kopyayı karşılaştırır. Üst dörtte birlik bölgedeki konumlar, yüzey normalleri ve doku koordinatları kontrol edilir. Bu bölge başlık ve omuzları da içerebilir. Ardından göz, burun ve ağız çevresindeki örneklerin başa göre hareketi her klibin anahtar zamanlarında ölçülür. Yüz ifadesi animasyonu eklendiğinde bu son ölçüt değişmelidir.

```sh
node Varliklar/Hareket/Salon/paket.mjs --cikti cikti/Hareketler.html
python3 -B Varliklar/Hareket/Salon/sinama.py cikti/Hareketler.html --hepsi
python3 -B Varliklar/Hareket/Salon/sinama.py cikti/Hareketler.html --yuz
python3 -B Varliklar/Hareket/arsiv.py cikti/Hareketler.zip
```

[Dağıtım biçimleri](Salon/README.md) indirme düğmesini belirler. Tek HTML, Meshopt sıkıştırmalı hareketli sürümü verir. ZIP’teki HTML ise yanındaki tam çözünürlüklü GLB’yi indirir. ZIP’i bütün olarak çıkar.

### Yalnız iskelet bağını veya hareketi yeniden işlerken

`python3 -B Varliklar/Hareket/uret.py ayse` bir kişiyi yerel dosyalardan yeniden işler. Kimlik verilmezse tüm hazır Studio dosyalarını işler. `--eksik` yalnız dizine eklenmemiş olanları alır. NumPy, SciPy, FFmpeg ve Node bağımlılıkları gerekir. Ardından `python3 -B derle.py` çalıştır. Bu adımlar Tripo’ya bağlanmaz ve kredi kullanmaz.
