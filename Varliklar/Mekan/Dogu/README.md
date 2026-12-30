# Bağdat, Kahire, Konya ve Ankara

Önce Codex’in yerleşik görsel üretimiyle üç pafta çizildi. [İstemler](istemler.json) ve özgün PNG dosyaları her paftanın altı bölmesini soldan sağa, yukarıdan aşağıya tanımlar. [Model dizini](modeller.mjs) de bu sırayı izler. Paftalar mimari yorumdur. Yer, dönem ve ölçü kararları için aşağıdaki tarihî kaynaklar ve [şehir kayıtları](../../Tarih/Sehirler) kullanıldı.

18 model 28 yer ve dönem kaydına bağlanır. 25 boş kayıt model aldı. Konya’da Larende, Ertaş ve Meram kapılarında daha önce kullanılan genel kapı işaretinin yerini Selçuklu kapıları aldı. Aksaray Kapısı önceki özel modelini koruyor.

## G01 · Dicle ve Rusâfe

[Referans çizimleri](Referanslar/G01.png) · [Geometri](dicle.mjs) · [Bağdat haritası](../../Tarih/Sehirler/bagdat.json)

| Model | Harita kaydı | Kaynak ve yorum |
| --- | --- | --- |
| `bagdat-mercan` | mercan | [Archnet, Khan Marjan](https://www.archnet.org/sites/15578) hanı 31,5 × 45 m, kapalı salonu 10,8 × 29,5 m verir. Modelde iki kat, çarşı taçkapısı ve salonun sekiz enine kemeri var. İç odalar ve ikinci giriş sadeleştirildi. |
| `bagdat-suhreverdi` | suhreverdi | [Archnet, Darîh al-Suhrawardi](https://www.archnet.org/sites/4329?media_content_id=35529) yaklaşık 4 m kenarlı kare türbe odası, sekizgen kasnak ve on bir sıra mukarnas tarif eder. 1948 minaresi bu evreye eklenmedi. |
| `bagdat-tilsim-gate` | tilsim | [Urban Conservation in Iraq](https://etheses.whiterose.ac.uk/id/eprint/10302/3/455394_1.pdf) burcun çapını yaklaşık 20 m verir. [Archnet](https://www.archnet.org/sites/3832) çevre balkonunu, mazgalları ve kabartmaları açıklar. Geçit doksan derece döner. Ejder motifleri ve kuşak deseni yorumlandı. |
| `bagdat-rusafe-gate` | muazzam, sarki | Kayıp Bâbülmuazzam ile Bâbüşşarkî’nin dış cepheleri bilinmiyor. Her ikisinde tuğla burçlarla ahşap çıkmayı birleştiren tek yorum kullanıldı. |
| `bagdat-wharf` | iskele | Yük yolunun sonu ve kalaslı iskele aynı noktaya bağlanır. Dicle’deki kayık, kamış gölgelik, yük balyaları ve halat temsilîdir. [Matrakçı üzerine inceleme](https://press.uchicago.edu/books/hoc/HOC_V2_B1/HOC_VOLUME2_Book1_chapter12.pdf) su ile kent ilişkisini gösterir. 1534’teki belirli bir rıhtımın temeli bilinmiyor. |
| `bagdat-citadel` | ic-kale | [Matrakçı’daki kale tasvirleri](https://acikerisim.erbakan.edu.tr/server/api/core/bitstreams/ded75834-374b-49a2-bada-69e344825677/content) ve [Gülcü’nün çalışması](https://iksadyayinevi.com/wp-content/uploads/2023/10/Osmanli-Idaresinde-BAGDAT.pdf) kıyıdaki iç kaleye dayanak olur. Burç dağılımı temsildir. Yalnız kış aylarındaki imarda görünür. |

## G02 · 1534 kışında imar

[Referans çizimleri](Referanslar/G02.png) · [Geometri](ziyaret.mjs)

Üst sıra 1534 sonunda şehre girişteki durumu, alt sıra Kanûnî’nin başlattığı imar çalışmalarını gösterir. Oyun takvimindeki `1534.5` kış evresidir. Bu tarihte bütün ayrıntıların tamamlandığı varsayılmadı. Karşılıklı kayıtlar aynı yere ve aynı yöne bağlandı. İki evrede de konum için bugünkü külliye kayıtlarından yararlanıldı. Sonraki genişlemenin taban alanı ve planı geçmişe aktarılmadı.

| İlk model | İmar modeli | Tarihî ayrım |
| --- | --- | --- |
| `bagdat-azamiye-old` | `bagdat-azamiye` | [Âzamiye Külliyesi](https://islamansiklopedisi.org.tr/azamiye-kulliyesi) için harap türbe ve medrese duvarları, ardından yenilenen türbe, avlu hücreleri ve ibadet yeri. |
| `bagdat-geylani-old` | `bagdat-geylani` | [Abdülkādir-i Geylânî Külliyesi](https://islamansiklopedisi.org.tr/abdulkadir-i-geylani-kulliyesi) için ilk evrede parçalı mukarnas kasnağı, imarda küçük bir revakla yenilenen türbe. 1574’te tamamlanan büyük külliyenin tamamı gösterilmez. |
| `bagdat-kazimiye-old` | `bagdat-kazimiye` | [Mûsâ Kâzım Külliyesi](https://islamansiklopedisi.org.tr/musa-kazim-kulliyesi) 1520’de iki kubbeliydi. İskeleler kalkar ve revaklar tamamlanır. 1570 camisi, minaresi ve sonraki altın kaplama yoktur. |

Yıkıntıların biçimi, kubbe renkleri, revakların sayısı ve ayrıntılı avlu planları sanatçı yorumudur.

## G03 · Fâtımî ve Selçuklu yapıları

[Referans çizimleri](Referanslar/G03.png) · [Geometri](kapilar.mjs)

| Model | Harita kaydı | Kaynak ve yorum |
| --- | --- | --- |
| `cairo-futuh-gate` | [Kahire](../../Tarih/Sehirler/kahire.json) · futuh | [Museum With No Frontiers](https://explore.museumwnf.org/countries/c-eg/l-2/m-302) yarım daire kuleleri ve 23 × 25 × 22 m boyutları verir. |
| `cairo-nasr-gate` | Kahire · nasr | [Kahire Valiliği](https://cairo.gov.eg/ar/Bank%20of%20Ideas/Pages/nashat_elqahera_text.aspx?ID=3) 24,22 × 20 × 25 m ölçülerini ve savaş aletleri kabartmalarını belgeler. [Mısır Eski Eserler Bakanlığı](https://egymonuments.gov.eg/monuments/bab-al-nasr) köşeli kuleler ve kalkanları tarif eder. |
| `konya-carsi-gate` | [Konya](../../Tarih/Sehirler/konya.json) · larende, at, debbag, ertas, meram | Dikdörtgen burçlu, taş bezemeli, açılır köprülü geçit yorumu. |
| `konya-yol-gate` | Konya · telli, halka, ayas, sille, cesme, yeni | Tek gövdeli, ahşap çıkmalı, köprülü geçit yorumu. |
| `ankara-alaaddin` | [Ankara](../../Tarih/Sehirler/ankara.json) · alaaddin | [Türkiye Kültür Portalı](https://kulturportali.gov.tr/turkiye/ankara/gezilecekyer/alaaddin-camii-1) devşirme taşlar, antik sütun başlıkları ve onarımlar hakkında bilgi verir. 1178 tarihi minbere aittir. 1402’nin cephe düzeni yaklaşıktır. |
| `ankara-dis-gate` | Ankara · dis | [Ankara Kalesi](https://www.kulturportali.gov.tr/turkiye/ankara/gezilecekyer/ankara-kalesi) için bölgenin koyu taşı, tuğla sıraları ve açık renkli devşirme kullanıldı. Saat kulesi gösterilmedi. |

Konya kapılarının konumu [Özkan ve Şimşir’in aktardığı Alkan planına](https://dergipark.org.tr/tr/download/article-file/3628014) dayanır. Sekiz denetim noktasında yaklaşık 63 m uyum hatası bulunur. Tekil yapı hassasiyetinde konum vermez. Çarşı ve yol adları iki görsel yorumu ayırır. Kapıların tarihî adları harita kaydındadır. [Dış kale envanteri](https://www.anadoluselcuklumimarisi.com/360/veri-tabani/dis-kale) ortak mimari özellikler için kullanıldı.

## Denetim

Depo kökünde `node Varliklar/Mekan/Dogu/dogrula.mjs` çalıştırılır. [Test](dogrula.mjs) özgün PNG’leri, istemleri, model dizinini ve her iki malzeme kipini denetler. Düz ve dokulu örnekler aynı geometriyi üretir. Test 328 ışınla geçitleri, han kemerlerini, iskeleyi ve çift kubbeleri kontrol eder. Dört şehirde dönem, konum ve su sınırı ayrıca sınanır.

[Ölçek tablosu](olcek.mjs) uzun ve kısa kenarı, ayrıca yükseklik üst sınırını metre cinsinden saklar. Beş kayıtta yayımlanmış ölçü bulunur. Alâeddin Camii’nde güncel yapı izi kullanılır. Diğer on iki modelin ölçüleri temsilîdir. [Güncel izler](../../Tarih/izler.json) OpenStreetMap katkıcılarına aittir ve [ODbL](https://www.openstreetmap.org/copyright) kapsamındadır. Yönler için sahnenin +Z cephesi ve kuzeye bakan −Z harita ekseni esas alındı.

Başvuru çizimleri, ortak mimari atlas ve yerel üç boyutlu geometri birbirinden ayrıdır. Çizimler doku olarak düzlemlere yerleştirilmez. Bu grupta ücretli Tripo üretimi yapılmadı.
