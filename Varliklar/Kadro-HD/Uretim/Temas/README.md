# Giysi ve kol teması

[Son ölçüm](Denetim.json) HD dosyalarından okunur. Her kayıt dosyanın SHA-256 özetini taşır. `el`, `onkol` ve `dirsek` alanları gövde, bel veya etekle kesişen bir kenar bulunan pozları sayar. Sağ ve sol ayrı sayılır. Bir bölgede aynı anda on kesişim olsa da o bölge için bir poz yazılır. Bileğe yakın manşetin bir bölümü el grubuna girebilir.

- Anahtarlar, GLB içindeki gerçek zaman örnekleridir. Ara karelerde iki anahtar arasının tam ortası kullanılır. Dönüşler kısa yay, konumlar doğrusal aradeğerlemeden gelir.
- `wait` hareketinde avuç ve parmakların kuşağa değmesi beklenir. Bu klipler ayrı toplanır. `kusak.py` iki elin kuşak ve bedene en yakın konumunu, 2 mm’den fazla içeride görünen yüzey yüzdesini ve parmak mesafesini ayrıca hesaplar.
- Üçgenler iskelete bağlı ağırlıklardan her kare için yeniden hesaplanır. Giysinin üst kola bağlandığı koltuk altı hariç tutulur. El ile kol ve baş ile omuz gibi anatomik komşuluklar ana toplamda yoktur.
- Kesit sayısı içeri girme derinliğini veya görüntüde ne kadarının görünür olduğunu söylemez. Açık yüzeylerde hacim tahmini belirsizdir. Bu denetimler kesintisiz zaman taraması veya kumaş simülasyonu yapmaz.

## Yeniden ölçme

Depo kökünden çalıştırın. Ana üretimin Python, Node.js ve C++17 bağımlılıkları kullanılır. C++ kaynakları geçici bir dizinde derlenir. İnternet bağlantısı gerekmez.

```bash
P=Varliklar/Kadro-HD/Uretim
T="$(mktemp -d)"
python3 -B "$P/Temas/sinama.py"
python3 -B "$P/Temas/coz_test.py"
python3 -B "$P/omuz_test.py"
python3 -Bu "$P/Temas/sonuc.py" --onbellek "$T" --kusak --cikti "$T/Denetim.json"
python3 -Bu "$P/Temas/rapor.py" --kod K31 K06 --adim 6 --sonda 1 > "$T/Detay.json"
python3 -Bu "$P/Temas/kusak.py" K39 --zaman
python3 -Bu "$P/Temas/kusak.py" K31 --klip idle --zaman
```

`sonuc.py` için `--kod K06 K31` seçimi yapılabilir. Önbellek kullanılınca dosya özeti değişmeyen karakterin önceki sonucu alınır. Algoritma değiştiğinde boş dizin kullanın.

`--kusak` ile `wait` hareketi olan karakterlerde her iki elin konumu ayrıca ölçülür. Karşılaştırma için Ayşe Hatun'un serbest bekleme klibi de bu ölçüme girer. `elKonumu.taraf` içindeki üç değer en küçük, ortanca ve en yüksek ölçümlerdir. `icAlanYuzde` 2 mm'den fazla içeride görünen el yüzeyinin yüzdesidir. `icP95Mm` bu bölümde alan ağırlıklı 95. yüzdelik derinliği verir. `saniye` alanında kesişimin görüldüğü ardışık anahtarların ilk ve son zamanları ile en yüksek alanın ve derinliğin görüldüğü anlar bulunur. Başlangıç ve son poz bir döngüde aynı görünse bile iki ayrı anahtar olarak sayılır.

`kusak.py K39 --dene` çıktısını ayrı bir deneme dosyasına yazıp `coz.py --kod K39 --bilek <deneme.json>` ile kullanabilirsin. Araç model özetini, karakteri ve dört açıyı doğrular. Bu durumda yalnızca serbest kol hareketleri için anahtar anahtar omuz açısı aranır.

## Omuz ve bilek ayarları

`coz.py` başlangıçtaki HD ağın iki kolunu ve kıyafet ağırlıklarını birlikte hesaba katar. Anahtar başına gereken omuz açısını arar, döngü sınırında açı ve hız değişimini yumuşatır ve iki kolun birlikte hareket ettiği ağı sınar. Elin konumu yeniden ölçülür. `kusak.py --dene` eller beldeyken parmakların gövdeden uzaklaşmasını da hesaba katan sabit omuz ve bilek açıları önerir. Her iki araç da aday üretir, kaynak modele yazmaz.

`arm_space` dizilerindeki açılar derecedir. Üst kollar dünya Z ekseni çevresinde dışa açılır. Sağ tarafta işaret ters çevrilir. `L_wrist` ve `R_wrist` alanları omuzdan sonra, bilek merkezinde dünya Y ekseninde işaretli uygulanır. [Aktarım kodu](../../../Ayse-Hatun/Uretim/kol.py) eklem dönüşlerinin dışındaki izleri, yüzey konumlarını, ağırlıkları ve dokuları korur.

Kaydedilen açıları yalnız bir defa uygulayın. [Yeniden kurma aracı](../yeniden.py) bunu otomatik yapar. Yeni bir çözüm ararken `coz.py --kod K06 --dosya <ilk-GLB> --out <dizin>` ile, ek omuz ayarları henüz işlenmemiş hareket dosyasını kullanın.

## El ve parmaklar

[İlk tarama](Karsilastirma.json), düzeltme öncesindeki HD sürümlerin özetini saklar. Her kişi için karşılaştırma dosya özetine, dört klibin adlarına ve örnek sayılarına bağlıdır. [Son karşılaştırma](Temas.md) aynı zamanlardaki sonuçları, [ara kare raporu](Eklemler.json) ayrıca her iki anahtarın ortasındaki ölçümü verir. [Kemik tablosu](Parmak.json) her yerel boğum dönüşünün en geniş açısını ve yüzey üzerindeki etkisini gösterir.

- Elin başlangıç konumundaki yüzeyi bileğin önünden, ilgili elin bağlı parçasından seçilir. UV dikişleri parçayı bulurken birleştirilir. Asıl üçgenler, ayrı köşeler, glTF ağırlıkları ve hareketler hesapta aynen kalır. Parmaklar ve avuç anatomik konuma göre ayrılır. Başlangıçtaki parmak ucu ile baskın kemik ailesi ayrıca karşılaştırılır.
- Her elin üçgenleri kendi içinde taranır. Bir kesit bulunduğunda, kesitin orta noktası her iki üçgende de başlangıç pozuna taşınır. İki başlangıç noktası arasında en az **5 mm** varsa raporda buna uzak temas denir. Bu eşik dokuya giriş derinliğini vermez. Komşu üçgenlerin küçük kıvrımları ve bu eşiğin altındaki kesitler ayrı gösterilir.
- Sağ ve sol el ayrı sayılır. Bir örnekte aynı elde çok sayıda kesit olsa bile el toplamı bir artar. Bölge çiftlerinin toplamında aynı el birden çok kez sayılabilir. Sabit bağ pozu hareket toplamlarına katılmaz. Anahtarlar dışında yalnız ara zamanların ortası incelenir. Parmak ile giysi teması için [kol ve giysi kaydını](Denetim.json) kullan.
- `keep_fingers` ve `protect_arm` gerekli modellerde, kıyafet aktarılırken el ve kolun baskın ağırlıklarını korur. `wrist_guard` bilek derisinin başparmakla birlikte çekildiği tarafta parmak etkisini avuç kökünde azaltır. `finger_bend` ile uzun parmaklar her elin kendi eksenine göre bükülür. `thumb` başparmak açısını ve boyuna burulmayı düzenler. `palm_space` en son omuz ve gerekirse bilek düzeltmesini uygular. İskeletin üst yapısı ile klip zamanları değişmez.
- [Boğum ayarları](../../../Ayse-Hatun/Uretim/bogum.py) ve [başparmak düzeltmesi](../../../Ayse-Hatun/Uretim/bas_eklem.py) HD model üretilirken uygulanır. Hafif ve yoğun sürümler bu hareketleri devralır. Üçgen sayısı değiştiğinden iki farklı gövdede görüntü birebir eşleşmeyebilir.

### Yeniden denetleme

Depo kökünde çalıştır. `el_kontrol.py` bir daha çalıştırıldığında aynı GLB ile aynı ölçüm koduna ait kayıtları kullanır. `--yenile` yeniden ölçer. `--kod K31 K33` gibi bir alt küme seçilirse aynı kodları `son_denetim.py` komutuna da ekle. HTML için kısmi çıktı adı `Temas-Kismi.json` olur. `Eller.html` içindeki bağlantılar teslimde `Denetim` dizininin bir seviye üstünde `Kadro.html` olmasını bekler.

```bash
P=Varliklar/Kadro-HD/Uretim/Temas
T="$(mktemp -d)"
node "$P/parmak.mjs" . > "$T/Parmak.json"
python3 -B "$P/kontrol.py" . --cikti "$T/ParmakUclari.json"
python3 -Bu "$P/el_kontrol.py" "$T/eklemler"
python3 -B "$P/son_denetim.py" . "$T/eklemler" "$T/Denetim"
python3 -B "$P/el_raporu.py" "$T/Denetim/Temas.json" "$T/Denetim/Eller.html"
```

Bir kişide ayrıntılı kesit zamanlarını ve bölge çiftlerini görmek için `python3 -B "$P/el_temas.py" K31 --cikti "$T/K31.json"` çalıştır. Çiftlerin ve parmak uçlarının çevresindeki sonuçlar ayrı kayıtlıdır. `--eski` ve `--yeni` ile iki farklı GLB yolu da verilebilir.
