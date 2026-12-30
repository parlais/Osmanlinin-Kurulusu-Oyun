# Hareket atölyesi

Atölye, hareket dizinindeki karakterleri ve onlara bağlı klipleri açar. Ekranda aynı anda bir karakter oynar. Her dağıtım internet bağlantısı olmadan çalışır.

## Derleme

Proje kökünde, `Kaynak/oyun3d` bağımlılıkları kurulu ve hareket paketleri hazırken aşağıdaki komutlardan birini çalıştır.

```sh
node Varliklar/Hareket/Salon/paket.mjs --yerel --cikti Varliklar/Hareketler.html
node Varliklar/Hareket/Salon/paket.mjs --cikti ./cikti/Hareketler.html
node Varliklar/Hareket/Salon/paket.mjs --arsiv --cikti ./cikti/arsiv/Hareketler.html
```

- `--yerel` kipinde HTML kadroyu ve küçük önizlemeleri taşır. Bir karakter seçildiğinde `Hareket/Paket/<kimlik>.js` açılır. **GLB indir** bağlantısı `Hareket/GLB/<kimlik>.glb` dosyasını verir.
- Tek dosyaya tüm modeller gömülür. **GLB indir**, sahnede kullanılan Meshopt sıkıştırmalı hareketli modeli verir.
- `--arsiv` kipinde aynı modeller gömülür ve indirme düğmesi HTML'nin yanındaki `GLB/<kimlik>.glb` dosyasına bağlanır. Arşiv hazırlanırken `Varliklar/Hareket/GLB/` klasörünü de bu konuma ekle. `--yerel` ve `--arsiv` birlikte kullanılamaz.
- Başlangıçta Hamal varsa yürürken gösterilir. `Hareketler.html#guard/idle` doğrudan bekleyen muhafızı, `Hareketler.html#porter/walk/yuz` hareket hâlindeki hamalın yüzünü açar. Kimlikler ve klip adları [hareket dizininden](../dizin.json) gelir.

## İnceleme

- **Yüz** baş kemiğini izler. Kadraj, bağlama pozundaki baş ve başlık köşelerinden hesaplanır. Doku boyutu yüz, saç ve giysileri bir arada taşıyan renk atlasını belirtir. **Tam boy** karakterin tamamını gösterir. Görünüm değişimi `Y` tuşuyla da yapılır.
- **İskelet** için `İ`, büyük görünüm için `B`, kamerayı sıfırlamak için `R`, arama için `/` kullanılır.
- Sürükleme döndürür. Tekerlek veya iki parmak yakınlaştırır. Sağ tuşla veya iki parmakla kaydırılabilir. Görüntüde yön tuşları kamerayı döndürür, **Shift** ile birlikte kamerayı kaydırır.
- Zaman çizgisi sürüklendiğinde hareket durur. Çizgi seçiliyken sağ ve sol oklar klibin en sık örneklenmiş kanalında komşu kareye geçer. Boşluk tuşu oynatır veya duraklatır. İşletim sisteminde hareket azaltma açıksa başlangıç pozu sabit gösterilir.

## Yerel sınama

Python Playwright ve Chromium ile derlenmiş sayfayı sına. Betik geçici bir yerel sunucu açar. Gömülü kopyalarda sayfa yüklenince tarayıcıyı çevrimdışı çalıştırır. Yerel kipte veya arşiv indirmesinde gereken dosyalar aynı sunucudan okunur.

```sh
python3 Varliklar/Hareket/Salon/sinama.py Varliklar/Hareketler.html --hepsi
python3 Varliklar/Hareket/Salon/sinama.py ./cikti/Hareketler.html --hepsi
python3 Varliklar/Hareket/Salon/sinama.py ./cikti/Hareketler.html --yuz --kareler ./cikti/yuzler
python3 Varliklar/Hareket/Salon/sinama.py ./cikti/arsiv/Hareketler.html --webgl
```

Temel sınama indirme, arama, kamera, kadraj, klip, hız, zaman çizgisi, döngü, iskelet ve dar ekranları kapsar. `--hepsi` ve `--yuz` her klibin iki pozunda gerçek yüzey ve iskelet piksellerini karşılaştırır. `--kareler` seçilince görsel denetim için her beş karakterin örnekleri ayrı bir PNG dosyasına yazılır.

WebGL 2 kapalıysa [ortak CPU çizicisi](../../Atolye/yazilim.mjs) yüzeyi dokulu olarak çizer. [poz.mjs](poz.mjs) gerçek kemik matrislerini ve her köşenin dört ağırlığını kullanır. İki çizim yolu aynı kamera ve hareket saatini paylaşır.
