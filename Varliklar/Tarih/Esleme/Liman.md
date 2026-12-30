# Eğriboz, Kefe, Otranto ve Preveze

Dört coğrafyanın sekiz görünümünde **45 yer kaydı** var. Aynı noktada dönem veya işlev değiştiğinde yeni bir kayıt başlar. Örneğin Otranto Katedrali'nin üç kaydı aynı yapıdadır. İlk satırın 1280'den başlaması, daha önce yapılmış bir yapının oyunun başından beri görüldüğünü ifade eder. Yarım yıllı seçimler olay sırasını ayırır. Gün ve ay bilgisini yer notunda arayın.

[Model listesi](../../Mekan/Yeni/Liman/modeller.mjs) ve [ölçü tablosu](../../Mekan/Yeni/Liman/olcek.mjs) Y07–Y10 sırasını izler. Her paftada sol üstten sağ alta altı ayrı model var. Y07'nin birinci ve Y09'un birinci yapısı için ayrıca dönem görünümleri bulunur.

| Şehir ve dönem | Plan için başvurulan kaynak | Konumları okurken |
|---|---|---|
| [Eğriboz](../Sehirler/egriboz.json), Haziran–Temmuz 1470 ve 12 Temmuz sonrası | [Chalcis araştırması](https://www.cambridge.org/core/journals/byzantine-and-modern-greek-studies/article/reading-social-change-on-a-potters-wheel-chalcis-euboea-from-the-byzantine-to-the-modern-greek-era/2D434AA62410992FF98A46D17569CD07), [köprüler](https://dergipark.org.tr/tr/download/article-file/5200999) ve [Bailo Binası kazısı](https://efaeuv.gr/portfolio/mnimeia-istorikou-kentrou-chalkidas-oikia-vailou) | Boiotia ile ada arasındaki sürekli köprü, kuzeydeki geçici bağlantı ve güneydeki geçici gemi köprüsü üç ayrı kayıttır. Köprü kulesi ve kemer sayısı yorumdur. Kuzeydeki geçici geçiş işaretle gösterilir. |
| [Kefe](../Sehirler/kefe.json), 1475'te kuşatma ve teslimden sonraki dönem | [S. G. Boçarov'un Ceneviz dönemi tahkimat çalışması](http://annales.info/blacksea/kafa/kaffa.htm), [mimarlık envanteri](https://ua.vlasenko.net/_pgs/pgs-html/pgs2-281.html) ve [Başmelekler Kilisesi](https://armk.info/religion/armyanskie-tserkvi-v-krymu/ne-deystvuyushchie-armyanskie-hramy/feodosiya-hram-arhangelov-mihaila-i-gavriila.html) | Karantina Tepesi'ndeki iç kale, kent suru ve kıyı birbirinden ayrı ele alındı. Krisko'nun avlu tarafı ve Clemens'in arka yüzü açık. Merdivenler ve eksik üst katlar yorumdur. Konstantin Kulesi'nde korunan duvarların dış ölçüsü kullanıldı. |
| [Otranto](../Sehirler/otranto.json), Ağustos 1480, garnizon ve Eylül 1481 sonrası | [Savunma düzeni incelemesi](https://riunet.upv.es/server/api/core/bitstreams/3a697208-badc-48b7-856f-4e2514c0f51d/content), [kapı incelemesi](https://riunet.upv.es/server/api/core/bitstreams/30fa05ae-6007-48fb-bdd1-f8a035d199cd/content), [katedralin tarihçesi](https://www.diocesiotranto.it/cattedrale_02) | Deniz surundaki gediğin yeri yaklaşık. Kalenin eski gövdesi sonraki Aragon top kulelerinden önceki durumu temsil eder. Katedralde büyük gül pencere ve sonraki dış portal yok. Girişteki geçici onarım iskelesi temsili. |
| [Preveze](../Sehirler/preveze.json), 27–28 Eylül 1538 | [Dönem baskısı](https://militarymaps.rct.uk/ottoman-habsburg-wars-1521-1791/the-battle-of-preveza1538-preveza-epirus-greece-38deg5700n-20deg4500e-ambracian-gulf-gulf-of-actium), [Buca Kalesi](http://discoverpreveza.gr/frourio-tis-mpoukas) ve [deniz muharebesi](https://islamansiklopedisi.org.tr/preveze-deniz-muharebesi) | Aktium'daki iki toplu mevzi, tartışılan bir öneriyi canlandırır. İnşa edildiği doğrulanmadı. Açık denizdeki üç gemi aynı anda saptanmış üç konumu göstermez. Bunlar savaş düzeni ve gemi tipi için temsili işaretlerdir. |

## Kıyı, ölçek ve yön

Kıyılar ve korunmuş yapıların koordinatları için [© OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright) verileri kullanıldı (ODbL 1.0). Kimliği belirlenebilen nesnelerin bağlantıları şehir dosyalarında yer alır. Dolgular, yeni iç limanlar ve modern mendirekler mümkün olduğu ölçüde ayıklandı. Kıyıların tarihi kesinliği sınırlıdır. Eski planlar yerlerin birbirine göre konumunu sınamak için okundu. Bu dört şehirde plandan piksel dönüşümü ya da bağımsız bir metre hata hesabı yapılmadı. Yalnız tarihî görünüşü bilinen yerlerin işaretleri ve kuşatma alanları bu belirsizliği taşır.

Köprülerin uzun ekseni yerel X, rıhtımların deniz ucu ve gemilerin pruvası +Z yönünde. Kıyı poligonuyla geçiş ekseninin kesişimlerinden Eğriboz dar boğazında 74,6 m ve güneyde 167,7 m açıklık bulundu. Uçların karaya oturması için çizimlerde 78 m ve 176 m kullanıldı. Güney geçidinde beş teknelik çizim dört kez sıralandı. Oyundaki tekne sayısı tarihî sayım olarak okunmamalı.

| Suda duran parça | Makette suya giren yükseklik (m) | Ölçeklenmemiş modelde yerel Y |
|---|---:|---:|
| Taş köprü ve kule | 1,10 | 0,376 |
| Gemi köprüsü | 0,55 | 0,275 |
| Baştarda | 1,60 | 0,647 |
| Fusta | 0,85 | 0,469 |
| Kalyon | 3,40 | 1,293 |

Bu yükseklikler [maket yerleşimi](../Maket/konum.mjs) için seçildi. Fusta boyu aynı dönem tekne tipinden alınan bir aralığa dayanır. Diğer gemi boyları ve bütün su çekimleri temsilidir.

Proje kökünden `node Varliklar/Mekan/Yeni/Liman/dogrula.mjs` çalıştırıldığında paftalar, şehir kayıtları, ölçüler, üçgenler, dokular, dönem farkları, geçit açıklıkları ve su hatları denetlenir.
