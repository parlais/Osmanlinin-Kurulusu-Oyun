# Beylikten Cihana

[Başlangıç sayfası](index.html) · [Ana sefer](Kaynak/oyun3d/Sogut-ve-Bursa.html) · [Tarihî atlas](index.html#sehirler) · [Model ve pafta indir](index.html#dosyalar) · [Plan](Kaynak/plan/Beylikten-Cihana.html) · [Devir notu](DEVAM.md)

Söğüt’te ilk yapıları kur, bir kervana yol aç, Dimbos geçidini tut ve beyliği Orhan Gazi’ye devret. Bursa’nın tesliminden sonra çarşıyı canlandır, Pelekanon’da iki hattı yönet ve İznik üzerinden İzmit’e ulaş. **Oynanabilir sefer 2.06’da, 1337’de ilk yükün indirilmesiyle tamamlanır.** Şehir yatırımları ve yan oyunlar açık kalır.

[Doğrudan Bursa’dan başla](Kaynak/oyun3d/Sogut-ve-Bursa.html#orhan) seçeneği ayrı bir deneme kaydı kullanır. Ana seferde yaptığın yatırımlar kendi kaydında kalır. Şehirleri veya çizimleri gezerken sefer duraklar.

Osman Gazi’den Kanuni’ye on hükümdar ve Fetret aralığı için [120 sahne ve 480 görev](Varliklar/Plan/Yerlesim.html) tasarlandı. Sonraki bölümler plan ve sahne olarak incelenebilir. Rekabet hesabı yereldir. Henüz Android paketi veya canlı sunucu yoktur.

Ana seferde **Sahnede gör** satırından bir kişi veya eşya seç. Örneğin Söğüt’te Ali Usta’ya, Bursa’da dokuma tezgâhına ve İzmit’te Yusuf Reis’e doğrudan yaklaşabilirsin. Çarpı düğmesiyle seferine dön. Şehir sahneleri için oyunun yanındaki `Varliklar` klasörü gereklidir.

## Şehirleri gez

[Şehirler](index.html#sehirler) sayfasında yer, yıl veya yapı ara. Her şehir kartındaki dönem seçimi üç görünümü birlikte değiştirir.

- **Harita** yapıların konumlarını, tarih aralıklarını, yol ve sur izlerini gösterir. Bir yeri seçip konum dayanağını oku veya iki yerin kuş uçuşu uzaklığını ölç.
- **Maket** aynı coğrafyayı kabartma arazide, ölçeğe göre küçültülmüş yapılarla açar. Bir anıta yaklaşarak ölçü kaynağını incele. Eklenebilen mahalle evleri temsilîdir.
- **3B sahne** görev hedeflerini, halkı ve eşyaları oyun için düzenlenmiş dar bir alanda toplar. Gündüz ile geceyi karşılaştır. Üst çubuktan sahneyi GLB olarak indir.

[İstanbul 1453](Varliklar/Sehirler.html#h=istanbul&y=1453), [Bursa Ulu Cami 1421](Varliklar/Sehirler.html#h=bursa&y=1421&maket=1&spot=ulu&gaze=1), [İznik surları 1392](Varliklar/Sehirler.html#h=iznik&y=1392&maket=1&semt=1) ve [Kanuni’nin sefer durakları](Varliklar/Sehirler.html#h=seferler&y=1520) başlangıç için iyi örneklerdir.

71 şehir ve bölgede 188 tarih kesiti var. Ankara ve Vidin’in yakın görünümleriyle 190 farklı maket açılabilir. [Coğrafya notları](Varliklar/Tarih/README.md) dönem belgelerini, ölçüleri ve yerlerin ne kadar kesin bilindiğini açıklar. 11 sefer haritası bütün bölümleri kapsar. Atıflar için [veri kaynaklarına](Varliklar/Tarih/ATIF.txt) bak.

[Tasarım ve yol haritası](Belgeler/Oyun-Tasarimi-ve-Yol-Haritasi.docx) ile [üretim ve maliyet planı](Belgeler/Uretim-Plani.xlsx) **Belgeler** klasöründedir.

## Yeni sohbet veya farklı bir bilgisayarda devam etme

[Kurulum ve hesap değişimi](BASLA.md) · [Yeni sohbete verilecek metin](DEVAM.md#yeni-sohbete-yapıştır) · [Teslim dosyalarını açma](Aktarim/README.md) · [Çizim geçmişi](Aktarim/Eskizler/README.md)

Git LFS ile klonla. Depo kökünde `python3 devam.py --hazirla` oyun kaynaklarını ve bağımlılıkları denetler. `python3 aktar.py` ek paketlerin kapsamını ve açılmış boyutlarını gösterir. `python3 aktar.py --kur --grup kadro` 42 kişinin HD karşılaştırmasını getirir. [HD üretim dosyaları](Varliklar/Kadro-HD/README.md), [Ayşe Hatun](Varliklar/Ayse-Hatun/README.md) ve [şehir rehberi](Varliklar/Kadro-HD/Uretim/Salon/Gezi/README.md) için ayrıntılı kılavuzlar var.

## Tek komutla başlama

Hazır sürümde `index.html` dosyasını aç. Klasörleri birlikte tut. Tarayıcın yerel dosyalar arası geçişleri kısıtlıyorsa depo kökünde `python3 -m http.server 8765 --bind 127.0.0.1` çalıştırıp [başlangıç sayfasını](http://127.0.0.1:8765/) aç.

Kaynaklardan üretim için Node.js 22 veya 24, npm ve Python 3.10+ ile depo kökünde `python3 derle.py` çalıştır. İlk kurulum npm paketlerini indirir. Yeni veya değişmiş PNG’leri WebP paketine dönüştürmek için FFmpeg ve libwebp gerekir. Mevcut şehir paketindeki eşleşen dokular yeniden kullanılır. Yalnız denetim için `python3 derle.py --kontrol` yeterli.

## Oyunu oluşturma

Node.js 22 veya 24 ve npm ile proje kökünden çalıştır.

```sh
cd Kaynak/oyun3d
npm ci
node pack.mjs
node hanedan-paket.mjs
```

Oluşan `Kaynak/oyun3d/Sogut-ve-Bursa.html` dosyasını güncel bir tarayıcıda aç. Paketler ilk kurulumda indirilir. Oyunu çalıştırmak için sunucu kurmak gerekmez. Tarayıcı WebGL 2 desteklemiyorsa 2B harita açılır.

## Dönemleri ve rekabeti inceleme

Python 3.10 veya daha yeni bir sürümle proje kökünden çalıştır.

```sh
cd Kaynak/plan
python3 make_site.py
python3 dogrula.py
```

`Kaynak/plan/Beylikten-Cihana.html` içinde planı incele. İki oyuncunun aynı dönemde farklı servet ve orduya sahip olduğu örneklerle denge hesabını değiştirebilirsin. Doğrulama komutu, görev sayıları ve bağımlılıkların yanı sıra derlenmiş bir oyun varsa içindeki referansları da denetler.

## İlk oynayış

1. Artı işaretli bir arsada pazar, başka bir arsada talim alanı aç. Ayşe Hatun’u görevlendir ve Kervan yolunu tamamla. Kazandığın malları pazara veya kervansaraya teslim et.
2. Demirhane kurup Ali Usta’ya iş ver. Demirci ocağında üç vuruştan ikisini isabet ettir. Birliklerini güçlendirmek için talim alanına, erzak üretimini artırmak için ambara teslimat yap.
3. 38 ordu gücü ve 15 erzakla geçide ilerle. Abluka kur. 40 erzak yolla. Otağda yönetimi devret. 55 güç ve 30 erzakla Bursa’nın teslimini görüş. Yan öyküler isteğe bağlıdır.
4. Bursa’da iaşeyi düzenle ve ikinci görev yuvasına sefer mirasını seç. Çarşının altı günlük fiyat döngüsünü, dokuma işini ve kervan gelirini izle. Pelekanon’da birliklerini tepe ile kıyı arasında paylaştır. İznik’in teslimi ve eğitim adımlarından sonra İzmit limanına ilk yükü indir.
5. **Sefer defteri** bölümünde 21 yeni kararın sonucunu incele. Şehir düğmelerinden tarihî haritaya ve bölümün 3B sahnesine geç.

## Yeni çizimler ve modeller

[Üretim arşivi](Varliklar/README.md) 246 özgün Codex paftası ve 584 farklı 3B model içerir. Kademe, dönem ve farklı üretim yöntemleri aynı varlığın altında listelenir. [Katalogda](index.html#dosyalar) ad, model kimliği, tür, dosya veya şehirle arama yapabilirsin.

[Tripo galerisinde](Varliklar/Tripo/Secim.html) 68 nesne ve 42 karakteri on açıdan görebilir, çizimiyle yan yana karşılaştırabilir ve sahnelerini bulabilirsin. Galeri tek dosyadır ve çevrimdışı çalışır.

[Hareket atölyesinde](Varliklar/Hareketler.html) 42 karakterin her birini beklerken, yürürken, koşarken ve kendisine atanmış bir jesti yaparken incele. **Yüz** ile yaklaş, **İskelet** ile kemikleri aç. **GLB indir** düğmesi proje klasöründe tam dokulu modeli dört klibiyle verir. [Hareket kılavuzu](Varliklar/Hareket/README.md) ham Studio dosyalarıyla oyuna uyarlanan sürümleri açıklar.

Söğüt ve Bursa seferinde yedi görevliyle beş çevre karakterinin hareketleri gömülüdür. Şehirlerde yakındaki kişilerin hareketleri gerektiğinde açılır. Düzenlenebilir sahne GLB’leri durağan yerleşimi korur. Hareketli kişileri ayrıca indirebilirsin.

[Tripo nesneleri](index.html#tripo-esya) ve [Tripo karakterleri](index.html#tripo-kadro) ayrı süzülebilir. Bir kaydın **3B incele** düğmesi modeli açar. Altındaki bağlantılardan oyun ölçeğindeki GLB’yi ve kaynak çizimleri indir. [Ayşe Hatun](Varliklar/Sehirler.html#a=ayse) ve [dokuma tezgâhı](Varliklar/Sehirler.html#a=loom-frame) iki örnektir. [Ali Usta](Varliklar/Sehirler.html#a=ali&variant=tripo) arşivdeki önceki Studio modelini kullanır. Görevli ekranında yedi karakteri ayrı ayrı inceleyebilirsin.

Oynanabilir haritada sağdaki **kervan** düğmesiyle durağa yaklaş. Alt sıradan at, deve, öküz, araba veya koyunu seç. **Diğer** menüsünden hamal, çiftçi ve on eşyaya ulaşabilirsin. Tekil görünümde modeli sürükleyerek çevir, çizimini aç veya GLB dosyasını al. **Oyuna dön** ile geri gel. Kervan düğmesi seni genel haritaya götürür.

[Hükümdar çizimlerinin](Varliklar/Hanedan/README.md) 32 yaş evresi önden ve profilden karşılaştırılabilir. Bu çizimler için 3B onayı bekleniyor. Oyundaki mevcut hükümdar modelleri önceki sürümden korundu.

Bütün modeller için [toplu ZIP aracını](Varliklar/Tripo/README.md#toplu-glb-ve-studio-yedeği) da kullanabilirsin. İndirilmiş dosyalarla çalışır ve Tripo kredisi kullanmaz.

[Düzenlenebilir sahneler](Varliklar/README.md#sahne-dosyalarını-almak) Blender'da karakter, eşya ve yapıları yerleşim adlarıyla seçmeni sağlar. [Sahne dokuları](Varliklar/Tripo/Sahne-Dokulari.html) sayfasına Sahneler.zip ile Tripo-Modeller.zip dosyalarını göster. İstediğin bölümün Tripo dokularını 2K çözünürlükte ekleyip tek GLB olarak indirebilirsin.

## Önceki sürümün 3B atölyesi

[Çizimden 3B modele](Belgeler/Cizimden-Oyuna.html) sayfasını tarayıcıda aç. On dört örnekte aynı çizimin oyuna nasıl yansıdığını yan yana inceleyebilirsin.

[Hanedanın Yılları’nı aç](Kaynak/oyun3d/Hanedanin-Yillari.html). Fatih’in 1453 ve 1480 görünümleriyle başlarsın. İki tarafta farklı yıllar seç. Modellerden birini sürüklediğinde ikisini aynı açıdan görebilirsin. **Ön çizim** ile **Profil** düğmeleri o yaşa ait çizimleri gösterir.

[Hanedan portrelerinde](Belgeler/Hanedan.png) on padişahın oyundan alınan 3B görünümlerini yan yana görebilirsin.

[Fatih’in dört yaşı](Belgeler/Fatihin-Yillari.png) ile [hanedanın bütün görünümlerini](Belgeler/Hanedanin-Yillari.png) karşılaştır. Bu görüntüler oyundaki modellerden alındı.

**Seferde geçen zaman.** Oyun Osman Gazi’nin 1280’ler görünümüyle başlar. Talim alanını ve pazar ya da ambarı kurunca 1302’deki yüzü görünür. Dimbos geçidini tuttuğunda Bursa önlerindeki 1320’ler portresine, taht devrinde Orhan Gazi’nin 1326 görünümüne geçilir. Tarihler öyküdeki aşamaları temsil eder. Oyuncunun beklediği süreye göre yaş eklenmez. Oyun kaydını açınca aynı portre geri gelir.

**3B atölye → Hanedan** bölümünde on padişahtan birini seç. Yıllar arasında geçiş yaparken modelin açısı korunur. **Tam boy** ile kaftanı, **Çizimi gör** ile ön ve profil referanslarını incele. **GLB indir** seçili yıla ait modeli verir. WebGL 2 desteklenmiyorsa **Hanedan** üzerinden yine bütün dönem çizimlerine ulaşabilirsin. Tarih seçimi şehirdeki yönetimi veya ilerlemeyi değiştirmez.

Orhan Gazi’nin 1337 evresi İzmit bölümünde açılır. Daha sonraki yılların görünümleri ön izlemedir. Uzun oyun için hazırlanan sefer defterinde, bir portreye dokunarak o görünümün kullanıldığı ilk alt seviyeyi açabilirsin. Fatih’in 1444 portresi seni ilk saltanatın anlatıldığı 6.08’e götürür.

Atölyede on padişah, yedi görevli, beş yapının üçer gelişim aşaması, otağ, geçit, abluka, surlar ve erzak arabası yer alır. 32 padişah görünümü de dâhil olmak üzere 59 modeli inceleyebilir ve GLB biçiminde dışa aktarabilirsin. Karakterler statik inceleme modelleridir. Haritadaki hareketi oyun kodu yönetir.

[Referanslar](Referanslar.md) yeni çizimleri, tarih kaynaklarını ve önceki atölyenin 25 WebP referansını listeler. Hükümdarların yüz ve kıyafetleri oyun için tasarlanmıştır. Bu eski atölye ile yeni şehir gezgini farklı model seçkileri sunar.

## Kaynak dosyaları

| Yol | İçerik |
| --- | --- |
| [Varlıklar](Varliklar/README.md) | Şehirler, tarihî haritalar, model ve çizim arşivi |
| [Kaynak/oyun.html](Kaynak/oyun.html) | 2B harita, oyun kuralları, kayıt ve kullanıcı arayüzü |
| [Kaynak/oyun3d](Kaynak/oyun3d) | Three.js sahnesi, karakterler, 3B atölye ve dosya üretimi |
| [Gorsel-Referanslar](Gorsel-Referanslar) | 25 WebP görseli, karakter ve malzeme çalışmaları |
| [Kaynak/plan](Kaynak/plan) | Dönemler, görevler, yapılar, kadro ve 58 işlik geliştirme planı |
| [Kontrol planı](Kontrol-Plani.md) | Dört farklı teslimat yolu, oyun sonu ve gözlem formu |

Önerilen ilk üretim hedefi üç kişilik çekirdek ekiple 32 haftalık bir Android denemesidir. İlk etapta 1.01, 1.09, 1.12 ve 2.01 bölümleriyle tarih sırasını, iki yan öyküyü, devir işlemini ve farklı yatırımların etkisini sına. Kapsam ve sürelerin kesinleşmesi için oyuncu gözlemleri, tarih danışmanlığı ve gerçek cihaz ölçümü gerekir.
