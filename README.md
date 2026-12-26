# Beylikten Cihana

[Yeni sohbet ve CLI için devam notu](DEVAM.md) · [Oyun](Kaynak/oyun3d/Sogut-ve-Bursa.html) · [Plan](Kaynak/plan/Beylikten-Cihana.html) · [Hanedanın Yılları](Kaynak/oyun3d/Hanedanin-Yillari.html)

İzometrik bir strateji oyununda Söğüt’teki ilk yapıları kur, bir kervana yol aç, Dimbos geçidini tut ve beyliğin yönetimini Orhan Gazi’ye devret. Bursa 1326’da teslim olduğunda kurduğun şehirde oynamaya devam edebilirsin.

Bu çalışma iki ayrı deneme içerir. İlkinde Osman ve Orhan dönemlerinin kısa bir bölümünü oynarsın. İkinci dosyada Kanuni Sultan Süleyman’a uzanan 10 ana seviyenin, Fetret aralığı dâhil 120 alt seviyenin ve 480 görev başlığının planını inceleyebilirsin. Görevler taslak hâlindedir. Çalışma kitabının Görevler sayfasında portreye göre de filtre uygulayabilirsin. Rekabet hesabı yereldir. Henüz bir Android paketi veya canlı sunucu yoktur.

[Tasarım ve yol haritası](Belgeler/Oyun-Tasarimi-ve-Yol-Haritasi.docx) ile [üretim ve maliyet planı](Belgeler/Uretim-Plani.xlsx) **Belgeler** klasöründedir. Bu çalışma alanında oyun, dönem planı ve karşılaştırma ekranı hazır. Başka bir klasöre yalnızca kaynakları aldıysan aşağıdaki komutları çalıştır.

## Tek komutla başlama

Depo kökünde `python3 derle.py` çalıştır. İlk çalıştırmada npm paketleri kurulur. Oyun, karşılaştırma ekranı ve dönem planı oluşturulur. Hazır dosyaları yeniden derlemeden denetlemek için `python3 derle.py --kontrol` yeterli. [DEVAM.md](DEVAM.md) içinde yerel sunucu ve diğer CLI araçları için adımları bulabilirsin.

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

## 3B üretim

[Çizimden 3B modele](Belgeler/Cizimden-Oyuna.html) sayfasını tarayıcıda aç. On dört örnekte aynı çizimin oyuna nasıl yansıdığını yan yana inceleyebilirsin.

[Hanedanın Yılları’nı aç](Kaynak/oyun3d/Hanedanin-Yillari.html). Fatih’in 1453 ve 1480 görünümleriyle başlarsın. İki tarafta farklı yıllar seç. Modellerden birini sürüklediğinde ikisini aynı açıdan görebilirsin. **Ön çizim** ile **Profil** düğmeleri o yaşa ait çizimleri gösterir.

[Hanedan portrelerinde](Belgeler/Hanedan.png) on padişahın oyundan alınan 3B görünümlerini yan yana görebilirsin.

[Fatih’in dört yaşı](Belgeler/Fatihin-Yillari.png) ile [hanedanın bütün görünümlerini](Belgeler/Hanedanin-Yillari.png) karşılaştır. Bu görüntüler oyundaki modellerden alındı.

**Seferde geçen zaman.** Oyun Osman Gazi’nin 1280’ler görünümüyle başlar. Talim alanını ve pazar ya da ambarı kurunca 1302’deki yüzü görünür. Dimbos geçidini tuttuğunda Bursa önlerindeki 1320’ler portresine, taht devrinde Orhan Gazi’nin 1326 görünümüne geçilir. Tarihler öyküdeki aşamaları temsil eder. Oyuncunun beklediği süreye göre yaş eklenmez. Oyun kaydını açınca aynı portre geri gelir.

**3B atölye → Hanedan** bölümünde on padişahtan birini seç. Yıllar arasında geçiş yaparken modelin açısı korunur. **Tam boy** ile kaftanı, **Çizimi gör** ile ön ve profil referanslarını incele. **GLB indir** seçili yıla ait modeli verir. WebGL 2 desteklenmiyorsa **Hanedan** üzerinden yine bütün dönem çizimlerine ulaşabilirsin. Tarih seçimi şehirdeki yönetimi veya ilerlemeyi değiştirmez.

Örnek sefer Bursa’nın 1326’da teslimiyle biter. Sonraki yılların görünümleri ön izlemedir. Uzun oyun için hazırlanan sefer defterinde, bir portreye dokunarak o görünümün kullanıldığı ilk alt seviyeyi açabilirsin. Fatih’in 1444 portresi seni ilk saltanatın anlatıldığı 6.08’e götürür.

Atölyede on padişah, yedi görevli, beş yapının üçer gelişim aşaması, otağ, geçit, abluka, surlar ve erzak arabası yer alır. 32 padişah görünümü de dâhil olmak üzere 59 modeli inceleyebilir ve GLB biçiminde dışa aktarabilirsin. Karakterler statik inceleme modelleridir. Haritadaki hareketi oyun kodu yönetir.

[Referanslar](Referanslar.md) 25 özgün çizimin kullanım alanını ve ileride eklenecek modeller için izlenecek yöntemi gösterir. Hükümdarların yüz ve kıyafetleri oyun için tasarlanmıştır. Ali Usta’nın Tripo’daki ayrı denemesi burada yer almıyor.

## Kaynak dosyaları

| Yol | İçerik |
| --- | --- |
| [Kaynak/oyun.html](Kaynak/oyun.html) | 2B harita, oyun kuralları, kayıt ve kullanıcı arayüzü |
| [Kaynak/oyun3d](Kaynak/oyun3d) | Three.js sahnesi, karakterler, 3B atölye ve dosya üretimi |
| [Gorsel-Referanslar](Gorsel-Referanslar) | 25 WebP görseli, karakter ve malzeme çalışmaları |
| [Kaynak/plan](Kaynak/plan) | Dönemler, görevler, yapılar, kadro ve 58 işlik geliştirme planı |
| [Kontrol planı](Kontrol-Plani.md) | Dört farklı teslimat yolu, oyun sonu ve gözlem formu |

Önerilen ilk üretim hedefi üç kişilik çekirdek ekiple 32 haftalık bir Android denemesidir. İlk etapta 1.01, 1.09, 1.12 ve 2.01 bölümleriyle tarih sırasını, iki yan öyküyü, devir işlemini ve farklı yatırımların etkisini sına. Kapsam ve sürelerin kesinleşmesi için oyuncu gözlemleri, tarih danışmanlığı ve gerçek cihaz ölçümü gerekir.
