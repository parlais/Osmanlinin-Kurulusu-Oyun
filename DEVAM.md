# Beylikten Cihana · Yeni oturum için devir notu

Herhangi bir kodlama asistanına veya CLI aracına şu metni vererek devam edebilirsin.

> Türkçe devam et. Önce DEVAM.md, README.md ve Kontrol-Plani.md dosyalarını oku. git status ve git log -3 --oneline ile mevcut durumu incele. Çalışma ağacındaki değişiklikleri koru. Projeyi derleyip doğrula. Kullanıcının yeni talebini uygula. Yeni bir hedef vermediyse aşağıdaki ilk açık işi öner. Yapılanları ve doğrulamayı bu notta güncelle.

## Temiz kurulum

Git, Node.js 22 veya 24, npm ve Python 3.10+ yeterli. İlk kurulumda npm paketlerini indirmek için internet gerekir. Komutlar depo kökünden çalışır.

```sh
git clone https://github.com/parlais/Osmanlinin-Kurulusu-Oyun.git
cd Osmanlinin-Kurulusu-Oyun
python3 derle.py
python3 -m http.server 8080 --bind 127.0.0.1
```

Depoyu zaten açtıysan ilk iki satırı geç. Dosyalar hazırsa yalnızca kontrol için `python3 derle.py --kontrol` yeterli. Bağımlılıkları baştan kurmak için `python3 derle.py --kur` kullan. Windows'ta python3 komutu yerine gerekirse py -3 kullan. Son satır yerel inceleme içindir. Durdurmak için Ctrl+C kullan.

- [Oyun](http://127.0.0.1:8080/Kaynak/oyun3d/Sogut-ve-Bursa.html)
- [Fatih'in iki tarihini karşılaştır](http://127.0.0.1:8080/Kaynak/oyun3d/Hanedanin-Yillari.html)
- [Dönem ve görev planı](http://127.0.0.1:8080/Kaynak/plan/Beylikten-Cihana.html)

## Tasarım kararları

- Küçük ekip için uzun soluklu, izometrik, oyun gerçekçiliğinde 3B strateji. Oyuncu şehir, ekonomi, karakter, yan öykü, mini oyun ve fetihlerle ilerler. Aynı dönemde servet ve güç farklı olabilir. Soru cevap testi istenmiyor.
- Osman Gazi'den Kanuni'ye 10 hükümdar ve Fetret geçişi var. 120 alt seviye ve 480 görev planlandı. Oynanabilir prototip Söğüt, Dimbos, Orhan'a devir ve Bursa 1326 ile sınırlı. Gerçek oyuncu eşleştirmesi ve sunucu henüz yok.
- Hükümdarlar sarıklı. 32 görünüm ilerleme aşamalarına bağlandı. Gerçek saatle yaşlanma yok. Osman 1280'ler, talim alanı ile pazar veya ambar kurulunca 1302, geçitten sonra 1320'ler, devirde Orhan 1326. Galerideki yıl seçimi kaydı değiştirmez.
- Fatih'in yüzü özellikle önemli. 1444, 1453, 1465 ve 1480 için ayrı çalışmalar var. Kullanıcı ilk modelleri ve yüzleri beğenmedi. 28 Aralık 2026'da gövde, kol, omuz ve baş oranı kıyafet çizimlerindeki ölçülere göre yeniden kuruldu. Sarık, ışık ve kumaş dokuları düzeltildi. 1444 ve 1480 yüzleri çizim üzerinde rötuşlandı. Kullanıcı bu ikinci hâli de beğenmedi. Kodla kurulan kalıbı düzeltmeye devam etme. Kaynak/pilot-fatih içinde yeni yöntemle tek örnek, Fatih 1453 hazırlandı. Kullanıcı bunu da beğenmedi. Pilot oyunda değildir ve başka görünüme uygulanmadı. Kullanıcı modellerin dayandığı çizimleri de beğenmediğini söyledi ve işi burada durdurdu. Hangi yönlerini beğenmediği henüz konuşulmadı. Yüz, yaş ve giysi için Referanslar.md dosyasına bak. Bellini tablosunun müze açıklamasından yararlanıldı. Yüzler tarihsel yorumdur.
- Yeni nesne ve kişiler için fotoğraf, tarihi kaynak veya özgün üretilmiş görsel referans kullan. Tripo ile Osman denemesi önceki oturumda ağ erişimine takıldı. Bu çalışma yerel geometriyle üretildi. Önceki oturum izni yeni ücretli işlemleri kapsamıyor.

## Kaynak haritası ve kontroller

- Kaynak/oyun.html oyun durumu, kayıt, ekonomi ve sefer kurallarını içerir. Derlenen HTML dosyalarında elle değişiklik yapma.
- Kaynak/oyun3d içinde vakit.js tarih ve görev eşlemesini, otag.js etkin portreyi, beyler.js hanedan arayüzünü, mukayese.js çift görünümü yönetir. nisan.js ölçüler, yontu.js ve suret.js yüz ve sarık, libas.js, terzi.js ve takim.js giysi, portre.js bütün model içindir. glb.js dışa aktarır.
- 25 WebP referans depoda. 59 statik GLB, oyunun 3B atölyesinden yeniden üretilebilir. Ayrı model arşivi, kullanıcı kaydı, bulut bağlantısı veya API anahtarı gerekmez.
- Kaynak/plan içinde bolumler.txt, donemler.txt, kadro.txt, yapilar.txt ve tasks.txt esas veridir. make_site.py planı üretir. dogrula.py yapısal denetim yapar. Oynanış için Kontrol-Plani.md adımlarını ayrıca uygula.
- 28 Aralık 2026'da Söğüt'ten Bursa'nın teslimine kadar oynanabilir akış tarayıcıda baştan sona sınandı. Dört teslimat yolu ve yan öyküsüz yol, 1280, 390 ve 360 piksel genişlikte ve WebGL kapalı 2B haritada tamamlandı. Sefer boyunca sayfa yenilendi, kayıt ve portre korundu. Bekleme süreleri oyunun tick işleviyle ileri sarıldı. Modeller yenilendikten sonra akış 1280 ve 360 pikselde tekrarlandı. Atölyede Osman'ın 1280'ler görünümü ile Fatih'in dört yaşı açıldı ve GLB olarak indirildi. Gerçek telefonda sınama yapılmadı.
- Bilinen sınırlar. Farklı hükümdarların çizimleri birbirine benziyor, bu yüzden yüzleri de akraba duruyor. Omuz üstünde ve yaka yanında kumaş deseni yer yer uzuyor. Modellerin hareket iskeleti yok.
- Hükümdar modelleri kullanıcının isteğiyle durduruldu. O istemeden yeniden başlama. Yeniden başlanırsa ilk iş Fatih 1453 çizimini yenilemek. Yas-07-Fatih.webp ve Kiyafet-Fatih.webp çizimlerini onaylı referans sayma. Kullanıcı yeni çizimi onaylamadan 3B modele, 1453 modelini onaylamadan diğer yaşlara ve hükümdarlara geçme. Kullanıcının Mac'inde Tripo kurulu. Bulut oturumu ona ulaşamıyor ve ağ ayarları Tripo sitelerini engelliyor. Tripo denemesi gerekirse Mac'te açılan bir oturumda yapılmalı, kredi harcamadan önce onay alınmalı. Modelleri HTML'nin içine gömme. 32 görünüm bugünkü boyutla yaklaşık 90 MB tutar. Gerektiğinde yüklenen ayrı dosyalar ve harita için hafif sürüm gerekir. Ardından Bursa sonrası Orhan seferini genişletmek. Hedef ve kapsam için Belgeler altındaki yol haritasına bak.
