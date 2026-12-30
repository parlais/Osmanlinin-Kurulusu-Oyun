# Gerçek ölçekte şehir maketi

[Bursa Ulu Cami](../../Sehirler.html#h=bursa&y=1421&maket=1&spot=ulu&gaze=1) · [Vidin iç planı](../../Sehirler.html#h=vidin&y=1396&inset=1&maket=1&semt=1) · [İstanbul, 1557](../../Sehirler.html#h=istanbul&y=1557&maket=1&semt=1) · [Atlas](../README.md)

Şehir planında küçük yapılar okunabilsin diye simgeler büyütülür. **Arazi maketi** aynı yerleri [kabartma arazide](../Kabarti/README.md) metre ölçeğinde gösterir. Bu ölçekte bir yapı küçücük görünebilir. Konumu seçip yaklaşarak ölçü notunu oku. İsteğe bağlı [mahalleler](../Semt/README.md) ayrıca açılır.

## Ölçü ile konumu ayırmak

[Kurucu](kur.mjs) [ölçü tablosunu](../Olcek/boyutlar.mjs) ve [yerleşim kurallarını](konum.mjs) uygular. Bir yapının nerede bulunduğu ve boyutlarının ne ölçüde bilindiği farklı sorulardır. 190 görünümde 459 farklı yapı ve yer modeli kullanılır. Aynı yer farklı yıllarda veya yakın planda yeniden sayıldığında 1.998 gösterim elde edilir.

| Ölçü yöntemi | Gösterim | Dayanak |
| --- | ---: | --- |
| `source` | 507 | Yayın veya belgelenmiş ölçü kaydı. Kaynakta belirtilen boyutlar esas alınır. |
| `trace` | 327 | Güncel iz ile yapı biçimi uyumluysa izi saran en küçük alanlı dikdörtgenin uzun kenarı. |
| `estimate` | 885 | Model için seçilen yaklaşık boyut. Ölçüm sayılmaz. |
| `point` | 279 | Yalnız konum işareti gösterilir. |

Uyumlu bir [güncel iz](../izler.json) modelin merkezi ve yönü için de kullanılabilir. Belirgin biçim veya boyut farkında iz reddedilir. İşaretin coğrafi koordinatı sabit kalır. Bazı rıhtım ve iskeleler kıyıya doğru kaydırılır. Temel dolgusu, teknenin su çekimi, sur yüksekliği ve kaynaksız yapı ayrıntıları temsilîdir. [Yollar](yollar.mjs) yapı gövdelerinde kesilir, [sur çizimleri](surlar.mjs) kapı ve kulelerde açıklık bırakır.

## İstanbul’u yakından incele

- [Hipodrom](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=hipodrom&gaze=1) ve [Atmeydanı](../../Sehirler.html#h=istanbul&y=1557&maket=1&spot=atmeydani&gaze=1) aynı üç konuma dayanır. Theodosius Dikilitaşı ile Örme Dikilitaş’ın merkezleri arasında yaklaşık 74,6 m vardır. [Yılanlı Sütun’un](sutun.mjs) gövdesi için [korunan 29 kıvrım ve çaplar](https://dergipark.org.tr/tr/download/article-file/2715991) kullanıldı. Üç baş ve meydan yüzeyi yorumdur. [Sfendon](../../Sehirler.html#h=istanbul&y=1550&maket=1&spot=sfendon&gaze=1) ayrı bir yapıdır. Üstteki sütun sırası dönemle değişir.
- [Rumelihisarı](../../Sehirler.html#h=istanbul&y=1452&maket=1&spot=rumeli&gaze=1) için [Sarıca Paşa, Çandarlı Halil Paşa ve Zağanos Paşa kuleleri](https://islamansiklopedisi.org.tr/rumelihisari) ayrı kotlara oturur. Surlar yamacı izler. 1509 hasarının ayrıntıları belirsizdir.
- [Bozdoğan Kemeri](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=kemer&gaze=1) korunmuş iki ekseni izler. Kayıp orta bölüm açık kalır. [Yerebatan Sarnıcı](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=sarnic&gaze=1) [140 × 65 m ölçüye](https://yerebatansarnici.gov.tr/tr/hakkimizda) göre zemin altındadır. Yüzeyde yer işareti kalır.
- [Kadırga Limanı](../../Sehirler.html#h=istanbul&y=1470&maket=1&spot=kadirga&gaze=1) için [yaklaşık 1500’ü gösteren planın](https://dergipark.org.tr/tr/download/article-file/1906444) 64. sayfasındaki iki havza ve on çekek gözü uyarlandı. [Tersane modeli](liman.mjs) 1462 takviyesini ve 1515’ten sonra Haliç tersanesiyle değişen iş yükünü yorumlar. Tekne sayısı envantere dayanmaz. Planın yön ve ölçek tahmini atlasın 13 ölçülmüş planına dahil değildir.
- [Haliç zincirinin](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=zincir&gaze=1) Sirkeci’deki mekanizması zincirin ilk halkalarıyla aynı yöne bakar. İki kıyıdaki bağlama noktaları ve düzenek yorumdur. Zincir ve gemi taşıma hattı yalnız 1453 kuşatma kesitinde açılır.

[İstanbul’un yerleştirme kodu](istanbul.mjs) ve [parça koordinatları](istanbul.json) tek tek incelenebilir. Güncel geometri © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), ODbL 1.0. [Arazi ve konum kaynaklarını](../README.md) maketle birlikte koru.

## Aktarma ve denetim

[Atölye](../../Atolye/sahne.mjs) **Maket GLB** aktarımında sahnenin kopyasını metreye çevirir. Bir birim bir metredir. +X doğu, +Y yukarı ve +Z güneydir. Yerel sıfırın coğrafi karşılığı `origin`, rakımı `datumMeters` alanındadır. Bu dönüşüm yalnız maket aktarımına uygulanır.

Depo kökünden `node Varliklar/Tarih/Maket/dogrula.mjs` çalıştır. Tek şehir için komutun sonuna `istanbul --kent`, tek tek ölçüler için `--ayrinti` ekle. Denetim geometriyi, yerleşimleri, zemini ve İstanbul’un özel parçalarını ağ kullanmadan sınar.
