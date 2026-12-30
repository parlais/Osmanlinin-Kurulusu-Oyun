# Teslimleri GitHub’dan aç

`python3 aktar.py` paketlerin adlarını ve açıldıklarındaki boyutları gösterir. Komutları depo kökünden çalıştırın. Python 3.10+ standart kitaplığı ve eksik indirmeler için Git LFS gerekir. Tripo hesabı, ücretli işlem, özel web sunucusu veya sabit bir çalışma dizini gerekmez.

| Grup | İçerik |
| --- | --- |
| `kadro` | 42 kişilik HD galeri, karşılaştırma filmleri, Ayşe Hatun denemesi, denetim sonuçları, ana dizin ve şehir rehberi |
| `temel` | Şehir atölyesinin taşınabilir sürümü, ilk modeller, nesneler, hareketli kopyalar, görseller ve önizlemeler |
| `harita` | 190 maket, 120 görev sahnesi, 11 sefer haritası, Söğüt 2K, dosya dizinleri ve atıflar |
| `arsiv` | İlk teslimin 31 indirilebilir ZIP dosyası. Bazı içerikler diğer gruplarda açılmış halde de var. |

## Örnekler

```sh
python3 aktar.py --kur --grup kadro
python3 aktar.py --kur --grup temel harita
python3 aktar.py --kur --dosya "Kadro-HD/Kadro.mp4"
python3 aktar.py --kur --dosya "Maketler/maket-bursa-1326-semt.glb"
python3 aktar.py --kontrol --grup kadro
```

Varsayılan hedef `Teslim/` klasörüdür. Harici disk için örneğin `--hedef "/mnt/disk/Beylikten Cihana"` eklenebilir. Yeterli boş alan yoksa grupları ayrı ayrı seçin. Dosyaları gruplar arasında elle taşımayın. Şehir rehberindeki tüm bağlantılar için `temel harita kadro`, indirme dizinindeki tüm ZIP bağlantıları için ayrıca `arsiv` gerekir. [Başlangıç kılavuzu](../BASLA.md) tarayıcıdan açmayı anlatır.

```sh
python3 aktar.py --kur
python3 aktar.py --kontrol
```

İlk komut dört grubun tamamını kurar. Yeniden çalıştırırsanız bitmiş dosyaları kontrol eder ve yalnız eksikleri tamamlar. Hedefte içeriği farklı bir dosya varsa durur. Yeni bir klasör seçin veya farklı dosyanızı kendiniz korumaya alın. `--cevrimdisi` indirmeyi kapatır. `--sina` içeriği hedefe yazmadan paketlerden yeniden üretir, boyut ve SHA-256 denetimini uygular.

**Güncel kaynak Git geçmişindedir.** İndirme dizinindeki `Beylikten-Cihana.zip` ana oyun ve ilk varlık teslimi için hazırlanmış önceki bir anlık görüntüdür. Yeni bir CLI oturumunda bu arşivi Git klasörünün üzerine açmayın. Yeni HD kadronun kaynakları, devir notları ve kurulum araçları Git deposunda birlikte sürümlenir. `Teslim/SHA256SUMS.txt` önceki dağıtımı kapsar. Dört grubun tümü için `Aktarim/dizin.json` ve `python3 aktar.py --kontrol` geçerlidir.

## 30 Aralık teslimi

| Grup | Dosya | Açıldığında bayt |
| --- | ---: | ---: |
| `harita` | 328 | 7.987.246.233 |
| `temel` | 546 | 1.988.137.657 |
| `kadro` | 562 | 2.308.067.762 |
| `arsiv` | 31 | 12.325.679.186 |
| **Toplam** | **1.467** | **24.609.130.838** |

Birden çok teslimin aynı veriyi kullanması nedeniyle tek bir dosyayı açarken gereken paketler farklı gruplara ait olabilir. Komut bunları kendisi seçer. Rehber bağlantılarının tamamı için `harita temel kadro` gruplarını birlikte kullan. `Dosyalar.html` içinde listelenen ZIP indirmeleri ayrıca `arsiv` grubundadır.

## Depolama ve bütünlük

- Git LFS büyük kaynakları saklar. Hazır sunumlarda aynı dosyalar gerektiğinde kaynak dosyanın yolu ve içeriğinin SHA-256 özeti kullanılır.
- GLB içindeki tekrarlanan ağ ve doku parçaları glTF tampon sınırlarına göre ayrılır. Veriler yeniden örneklenmez. Eş parçalar yalnız bir kez saklanır. Her parça Git LFS ile izlenen `Paketler/` altındaki bir ZIP üyesidir. Parça adları SHA-256 özetleridir. Bu iç paketleri elle açmanız gerekmez.
- `dizin.json` dosya, parça ve paket boyutlarını, sıraları ve özetleri taşır. Arşivlerde özgün ZIP başlıkları, veri tanımlayıcıları ve merkez dizini korunur. Sıkıştırma düzeyi kaynakla bayt düzeyinde eşleşerek seçilir. Standart DEFLATE ile kurulamayan bir üye sıkışık biçimiyle saklanır. Kaynak zlib sürümü tarifte kayıtlıdır. Yerel sürüm aynı baytları üretemezse doğrulama durur ve iki sürüm de bildirilir.
- Kurulum, yeni dosyayı geçici adla üretip doğruladıktan sonra hedefe koyar. İşlem başarılıysa model, resim, film veya ZIP'in SHA-256 özeti kayda birebir uyar. Paketleri açarken arşivdeki üye yolları dosya sistemine uygulanmaz.
- Kapsamlı bir güncelleme öncesi yerel çalışmalarınızı koruyun. Kaynakların Git LFS içeriği bu commit ile aynı olmalı. Sonradan değiştirdiğiniz bir modelin eski teslimini açacaksanız ilgili commit için ayrı bir çalışma ağacı kullanın.

## Yeni teslim hazırlama

Günlük geliştirmede bu adıma ihtiyaç yok. Yayınlayan kişi önce bütün teslim dosyalarını ve bağlantılarını kontrol eder. Tam kaynaklarla, sonuç dizininden ayrı, boş bir paket dizini kullanın. Derlenmiş sunumları ve paketleri depoya çift kopya olarak koymayın.

```sh
python3 -B -m unittest Aktarim.test_zipler Aktarim.test_aktar
python3 -B Aktarim/hazirla.py Teslim ../PaketAdayi harita
python3 -B Aktarim/hazirla.py Teslim ../PaketAdayi temel
python3 -B Aktarim/hazirla.py Teslim ../PaketAdayi arsiv
python3 -B Aktarim/hazirla.py Teslim ../PaketAdayi kadro
python3 -B aktar.py --kaynak ../PaketAdayi --sina --cevrimdisi
python3 -B aktar.py --kaynak ../PaketAdayi --kontrol --hedef Teslim
```

Aday doğrulandıktan sonra `Paketler/` ve `dizin.json` birlikte güncellenir. Yalnız önceki dizinde olup yeni dizinde kalmayan paketleri gözden geçirin. `git lfs ls-files` ile büyük dosyaların takibini kontrol edin. `git lfs fsck --pointers HEAD` son commit'i, `git diff --cached --check` sıradaki değişiklikleri denetler. Bir sonraki oturum için [devir notunu](../DEVAM.md) güncelleyin.
