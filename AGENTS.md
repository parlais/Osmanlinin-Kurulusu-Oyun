# Beylikten Cihana

Bu projeye yeni katılıyorsan [DEVAM.md](DEVAM.md) ile başla. Kullanıcıyla Türkçe çalış. [README.md](README.md) kurulum ve oynanışı, [Kontrol-Plani.md](Kontrol-Plani.md) elle sınanacak yolları, [Referanslar.md](Referanslar.md) tarih ve görsel kaynaklarını anlatır.

- Değişikliklerden önce git durumunu incele. Kullanıcının mevcut çalışmalarını koru.
- Oyunun kaynağı `Kaynak/oyun.html` ve `Kaynak/oyun3d/` içindeki modüllerdir. Dönem verileri `Kaynak/plan/` altındadır. Bağımsız HTML çıktıları depoda yer alır. Kaynağı değiştirip ilgili çıktıları yeniden üret.
- Ortak tarih ve portre değişikliklerinden sonra üç çıktıyı da derle ve `python3 Kaynak/plan/dogrula.py` çalıştır. Kayıt yüklemeyi, taht değişimini ve dar ekranı etkileyen değişiklikleri tarayıcıda da sına.
- Oynanabilir seferin sınırını ve planlanan içeriği ayrı belirt. Devir notunu kapsam veya kurulum değiştiğinde güncelle.
- Kullanıcının onayladığı her Tripo Studio GLB dışa aktarımı başarılı olunca aynı işlemde [Studio aktarımını](Varliklar/Tripo/README.md) uygula. `task.export_id` ile dosyayı otomatik alıp doğrula. İmzalı bağlantıları kaydetme. İndirme için yeni üretim başlatma.
- Yeni hükümdar çalışmaları çizim aşamasında. Kullanıcının model onayına kadar bu çizimlerden 3B üretim yapma.

## Hesap ve araç değişimi

- Kurulum ve farklı hesaplardan çalışma [BASLA.md](BASLA.md) içinde. Önce `python3 devam.py` ile mevcut commit ve eksik dosyaları kontrol et. Git LFS işaretçisini model veya görsel sanma. Dosya eksikse `python3 devam.py --hazirla` çalıştır.
- Teslimler `python3 aktar.py --kur` ile açılır. Yalnız gereken grubu seçebilirsin. Yereldeki `Teslim/` üretim çıktısıdır. Yeni teslim eklerken [paket kılavuzuna](Aktarim/README.md) göre dizini ve paketleri birlikte güncelle.
- Git geçmişi ve kaynak dosyaları oturumlar arası referanstır. API anahtarı, özel anahtar, çerez, hesap oturumu ve süreli indirme adresi kaydetme. Git yazma yetkisi ve Tripo kredisi kullanılan hesaba bağlıdır.
- Yeni 42 kişilik HD kadro bağımsız incelenir. Oyunla birleştirme istenirse önce örnek sahnede performansı, kayıt uyumunu ve yönleri doğrula. Mevcut Studio kayıtları indirme ve yeniden üretim kılavuzlarıyla birlikte saklanır.
