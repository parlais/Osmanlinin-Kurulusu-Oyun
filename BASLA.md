# Başka bir araçtan devam et

[Kaldığımız yer](DEVAM.md) · [Çalışma kuralları](AGENTS.md) · [Oynanış](README.md) · [Teslimleri aç](Aktarim/README.md)

Bu depoyu GitHub hesabından bağımsız okuyabilirsin. Kod, görseller ve üretim kayıtları sürüm kontrolünde. Yeni bir yapay zekâ oturumu için [hazır başlangıç metnini](DEVAM.md#yeni-sohbete-yapıştır) kullan. Genel talimatlar `AGENTS.md` içinde. Claude Code, Gemini CLI ve GitHub Copilot için depodaki kısa yönergeler de aynı metinlere yönlendirir.

## İndirme ve disk alanı

Kodla çalışmak veya projeyi incelemek için bütün teslimleri açman gerekmez. Önce hangi dosyalara ihtiyacın olduğunu seç.

| İçerik | Veri |
| --- | ---: |
| 1.656 kaynak dosyasının Git LFS içeriği | 6,14 GB |
| İsteğe bağlı 60 aktarım paketinin toplamı | 2,28 GB |
| İsteğe bağlı 39 [ilk çizim ve alternatif](Aktarim/Eskizler/README.md) | 82,68 MB |
| Teslimlerin açık hali, arşivler dahil 1.467 dosya | 24,61 GB |

GB burada bir milyar bayt. Git LFS aynı veriyi hem çalışma ağacında hem kendi nesne deposunda tutabilir. Tam kurulumda, bağımlılıklar ve geçici dosyalarla birlikte yaklaşık 45 GB boş alan ayır. Yalnızca metinlerle çalışmak için tablodaki düşük veri kullanımı seçeneğiyle klonla. `.lfsconfig` teslim paketlerini ve önceki çizimleri normal klonlamadan hariç tutar. `aktar.py` gerektiğinde ilgili teslim paketlerini ayrıca ister.

## İlk kez açıyorsan

Git, [Git LFS](https://git-lfs.com/), Python 3.10 veya üzeri, Node.js 22 veya 24 ve npm kurulu olsun. Bir terminalde çalıştır.

```sh
git lfs install
git clone --single-branch --branch main https://github.com/parlais/Osmanlinin-Kurulusu-Oyun.git
cd Osmanlinin-Kurulusu-Oyun
python3 devam.py --hazirla
```

Windows PowerShell'de Python komutlarında `python3` yerine `py -3` kullanılabilir. Yerel klasör varsa yeniden klonlamadan önce durumunu incele.

```sh
git status --short --branch
git log -3 --oneline
python3 devam.py
```

`devam.py` güncel commit'i ve eksik kaynakları gösterir. `--hazirla`, eksik kaynaklar varsa Git LFS ile alır, eksik oyun bağımlılıkları için kilitli sürümleri kurar ve mevcut oyun dosyalarını sınar. Yeniden üretim, Tripo bağlantısı ve hesap anahtarı gerekmez. Yalnızca çevrimdışı doğrulama için `python3 devam.py --kontrol` çalıştır. Komut kaynak modellerini son commit ile karşılaştırır. Yerel düzenleme yaptıysan bu farkı bildirir ve dosyanı korur.

GitHub’ın **Download ZIP** seçeneğinde büyük varlıklar işaretçi olarak kalabilir. Yaklaşık 130 baytlık ve ilk satırı `version https://git-lfs.github.com/spec/v1` olan dosya, içeriğin Git LFS’de tutulduğunu gösterir. Tam bir Git klonu kullan. Aktarım yarıda kesilirse aynı klasörde `python3 devam.py --hazirla` komutunu yinele. Geçerli bir dosyanın üzerine yazmak için zorlamalı komutlar kullanma.

## İhtiyacına göre aç

| İhtiyaç | Depo kökünde komut |
| --- | --- |
| Düşük veri kullanımıyla metinleri incele | Bash'te `GIT_LFS_SKIP_SMUDGE=1 git clone --single-branch --depth 1 https://github.com/parlais/Osmanlinin-Kurulusu-Oyun.git` |
| Oyun ve kaynak dosyalarını hazırla | `python3 devam.py --hazirla` |
| Oyunu önceki çizimlerle birlikte indir ve üretim kayıtlarıyla karşılaştır | `python3 devam.py --hazirla --eskizler` |
| Tek başına oynanabilen sefer sayfasını al | `git lfs pull --include="Kaynak/oyun3d/Sogut-ve-Bursa.html" --exclude=""` |
| Hazır teslimlerin boyutlarını gör | `python3 aktar.py` |
| 42 kişilik karşılaştırmayı ve Ayşe'nin ayrı sunumunu aç | `python3 aktar.py --kur --grup kadro` |
| Şehir rehberini ve bağlantılı GLB dosyalarını aç | `python3 aktar.py --kur --grup temel harita kadro` |
| Arşivlerle birlikte bütün teslimleri oluştur | `python3 aktar.py --kur` |
| Teslimlerin kurulu kopyalarını denetle | `python3 aktar.py --kontrol` |
| Kaynaklardan yeni oyun çıktısı üret | `python3 derle.py` |

En küçük indirme için tek sayfayı aldıktan sonra doğrudan `Kaynak/oyun3d/Sogut-ve-Bursa.html` dosyasını aç. Tüm kaynaklarla çalışırken `index.html` üzerinden gez. Tarayıcın yerel dosyalar arasında erişimi sınırlarsa bu komutu çalıştır.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

[Ana menü](http://127.0.0.1:8765/) · [Karakterler](http://127.0.0.1:8765/Teslim/Kadro-HD/Kadro.html) · [Şehirler](http://127.0.0.1:8765/Teslim/Gezi.html) · [İndirme dizini](http://127.0.0.1:8765/Teslim/Dosyalar.html)

Son üç bağlantı ilgili teslim gruplarının kurulmasını gerektirir. Tarayıcı kayıtları kökene bağlıdır. Önceki bilgisayardaki tarayıcı kaydı veya bir başka sunucu portundaki ilerleme Git ile taşınmaz. Yeni karakterlerin yüksek ayrıntılı sürümleri bağımsız galeride. Ana sefer 2.06'ya kadar oynanabilir.

## Başka hesapla yazma

- Her geliştirici GitHub'a kendi hesabıyla giriş yapar. GitHub CLI kuruluysa `gh auth status` ve `gh repo view parlais/Osmanlinin-Kurulusu-Oyun --json viewerPermission` komutları etkin hesabın erişimini gösterir. Oturum, özel anahtar ve erişim belirteçlerini kopyalamayın.
- Yeni bir işe başlarken çalışma ağacını incele. Temiz bir klonda `git fetch origin main` ve `git switch -c gelistirme/izmit-sonrasi origin/main` ile örneğin ayrı bir dal açabilirsin. Yerelde tamamlanmamış iş varsa önce onu koru.
- Yazma yetkin varsa değişiklik dalını aynı depoya gönderebilirsin. Yalnız okuma yetkin varsa kendi fork'una gönderip ana depoya birleştirme talebi açabilirsin. Git LFS depolaması ve indirme kotası depoyu barındıran hesaba bağlıdır.
- GitHub'a giriş yapmak bir Tripo oturumu açmaz. Yeni üretim gerektiğinde o hesabın yetkisini, kotasını ve kullanıcının kararını esas al. Önce [Studio kayıtlarını](Varliklar/Tripo/README.md) ve [HD üretim durumunu](Varliklar/Kadro-HD/README.md) incele. Hükümdarlar en sonda ve yeni 3B üretimleri özel onay bekliyor.
- Bitirirken değişen çıktıları ve doğrulamaları `DEVAM.md` içinde güncelle. Son durumu `git status --short --branch` ile kontrol et. Bir sonraki kişi için güncel dalı ve commit'i bildir.
