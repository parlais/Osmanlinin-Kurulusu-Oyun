# Ayşe Hatun · K31

[Hareketli HD modeli](GLB/Ayse-Hatun.glb) ve [yoğun ağı](Ayrinti/Ayse-Hatun-Tam.glb) aynı karakterin iki ayrıntı düzeyidir. İkisi de metre cinsinden, 1,67 m boyunda, +Y yukarı ve +Z ileri olacak şekilde kuruldu. Oyun [önceki tüccarı](../Hareket/GLB/ayse.glb) kullanmaya devam ediyor.

## Karşılaştırmayı izleme

Teslimdeki `Ayse-Hatun/Karsilastirma.html` dosyasını tarayıcıda aç. İki GLB gömülüdür. Baş ve gövde görünümü, farklı açılar, duraklatma, kare ilerletme, hız, iskelet ve indirme seçenekleri var. `Ayse-Hatun.mp4` aynı modellerin 22,7 saniyelik, 1920 × 1080 ve 30 kare/sn karşılaştırmasıdır. Son çekim yavaş gösterilir. `Cizimler.html` dokuz özgün çizimi içerir.

| Özellik | Oyundaki sürüm | Yeni HD |
|---|---:|---:|
| Yüzey üçgeni | 11.886 | 265.068 |
| Renk dokusunun bir kenarı | 2.048 piksel | 8.192 piksel |
| Yüz merkezindeki üçgen | 129 | 2.706 |
| Gözlerin hizasında örneklenen doku | 80 piksel | 372 piksel |
| İskelet ve giysi eklemleri | 78 | 92 |
| Selamda sağ bileğin omuza göre en yüksek konumu | 45,6 cm aşağıda | 33,5 cm yukarıda |

Önceki sağ kol katlı kumaşı tutuyordu. Yeni gövdede kese ve kumaş ayrı modeller. Selamda sağ bilek yaklaşık 0,87 saniye boyunca omuzun üzerinde kalıyor.

Omuz dönüşleri, özellikle bekleme ve selamlama sırasında ellerin elbisenin içine girmesini azaltacak biçimde ayarlandı. Gövde, yüz dokuları ve alt bedenin hareketleri korundu. Dirseğin kuşağa dayandığı bazı yakın planlarda hafif örtüşme görülebilir. [Ölçüm yöntemi](../Kadro-HD/Uretim/Temas/README.md) tüm anahtarları ve aralarındaki orta noktaları kapsar.

### Ayak teması

[Ölçüm kaydı](olcum.json) iki gövdenin dörder klibindeki tüm anahtar zamanlarını içerir. Her sürümde 677 poz incelendi. Taban zemine yakınken yatay kayma hızının ortancası aşağıda. Düşük değer, zeminde daha az sürüklenme anlamına gelir.

| Klip | Süre | Eski (cm/sn) | Yeni (cm/sn) |
|---|---:|---:|---:|
| Bekleme · `idle` | 15,33 sn | 0,57 | 0,51 |
| Yürüme · `walk` | 2,33 sn | 6,14 | 1,19 |
| Koşma · `run` | 1,27 sn | 17,26 | 6,75 |
| Selam · `greet_01` | 3,50 sn | 4,91 | 3,51 |

Model yerinde oynar. İleri harekette ilgili klibin `extras.strideSpeedMps` değerini saniyedeki yol olarak uygula. Hareketler gövdeye aittir. Konuşma, dudak eşleme ve mimik klipleri yok. İki elde de parmak araları ve eklem ağırlıkları düzeltildi. Bazı pozlarda parmaklar birbirine çok yaklaşır. Sakin duruşta ve selamda parmak eklemleri oynar. Yürüyüş ve koşuda parmakların ele göre açıları sabittir. Etek yardımcı kemiklerle hareket eder. Kumaş simülasyonu veya her poz için çakışmasızlık garantisi yoktur.

## Tezgâh ve kuşak kesesi

Teslimde `Ayse-Hatun/Tezgah` klasöründe iki ayrı model bulunur. [Tezgâh pozunda](Uretim/Tezgah/Tezgah.jpg) sağ önkolda dokuma ve solda kuşak kesesi vardır. [Keseli sürümde](Uretim/Tezgah/Keseli.jpg) kol serbesttir ve dört hareket kullanılabilir.

Hareketli türevin 677 anahtar pozunda, 1,5 mm aralıkla örneklenen torba kısmı gövdeye girmedi. Üst kayış kuşağın içine geçirilmiştir. Ayrıca [üçgen denetiminde](Uretim/Tezgah/Kese-kesit.json) bağ pozunda ve 677 anahtarda kese ile kol arasında kesişme görülmedi. Kontrolün sınırları [ölçümlerde](Uretim/Tezgah/Denetim.json), yeni dosya oluşturma komutları [tezgâh kılavuzunda](Uretim/Tezgah/README.md) bulunur.

## Nasıl üretildi

1. [Özgün tüccar çizimini](../Kadro/Tekil/K31.png) temel alan Codex [portresi](Codex/Yuz.png), [çapraz yüzü](Codex/Yuz-Capraz.png) ve [profili](Codex/Yuz-Profil.png) hazırlandı. [Üretim kayıtlarında](istemler.json) komutlar ve SHA-256 değerleri bulunur.
2. Tripo Studio çoklu görünüş işlemine [ön](Codex/On.png), [sol](Codex/Sol.png), [arka](Codex/Arka.png) ve [sağ](Codex/Sag.png) tam boy çizimleri verildi. [İşlem kaydı](Studio/ayse-ana.is.json) HD 3.5, ayrıntılı geometri, 5 milyon üçgen üst sınırı ve en yüksek PBR doku ayarını gösterir. [İlk GLB](Studio/ayse-hd.glb) 4.995.798 üçgendir.
3. Ön portre, 3B yüzün göz, kaş, burun, ağız ve çene konumlarına göre renk dokusuna işlendi. Profiller görünüş kontrolü için saklandı. Normal ve metalik-pürüzlülük kanalları 4K. [Kese](Studio/kese.glb) ve [kumaş](Studio/kumas.glb) da kendi çizimlerinden ayrı ayrı Tripo'da oluşturuldu.
4. Studio [iskelet girdisini](Studio/iskelet-girdisi.glb) yaklaşık 96 bin üçgene indirdik. [Dört hareketli iskelet](Studio/ayse-rig.glb) Studio'dan geldi. İskeleti ve hareketleri portreli yüzeye aktardık. 78 ekleme eteğin iki yanını taşıyan 14 yardımcı eklem ekledik. Ayak teması, adım hızı ve döngüler yerelde düzenlendi.
5. [HD doğrulaması](GLB/denetim.json) ve [4.993.113 üçgenli sürümün doğrulaması](Ayrinti/denetim.json) aynı dört hareketi ve doku boyutlarını kaydeder. İkinci sürüm Meshopt desteği gerektirir. Parmak araları her iki ayrıntı düzeyinde de düzenlendi. Yoğun ağdaki fark, bu düzenlemeden ve sıfır alanlı üçgenlerin ayıklanmasından gelir.

## Tekrar üretme

[Ortak kurulum ve aktarım kılavuzundaki](../Kadro-HD/README.md) araçları kur. Komutları depo kökünde çalıştır. Yerel kaynakları kullanırlar.

```sh
A=Varliklar/Ayse-Hatun
U="$A/Uretim"
python3 -B Varliklar/Kadro-HD/Uretim/yeniden.py K31
python3 -B "$U/pafta.py" Cizimler.html
python3 -B "$U/pafta3b.py" "$A/Studio/ayse-hd.glb" "$A/GLB/Ayse-Hatun.glb" Yuz.png
python3 -B "$U/Izle/yap.py" --yeni "$A/GLB/Ayse-Hatun.glb" --meta "$U/Izle/meta.json" --cikti Karsilastirma.html
python3 -B "$U/film.py" Ayse-Hatun.mp4
python3 -B "$U/olc.py" --eski Varliklar/Hareket/GLB/ayse.glb --yeni "$A/GLB/Ayse-Hatun.glb" --ornek 0 --cikti yeni-olcum.json
```
