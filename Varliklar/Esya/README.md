# Eşya ve çevre

[Atölyede tezgâhı aç](../Sehirler.html#a=stall&variant=tripo) veya [yerleşim planına](../Plan/Yerlesim.html) geç. Her nesnenin oyun kimliği, nereye sığması gerektiği ve bölüm bağlantıları [katalogda](../Plan/katalog.json). Bir bölümde aynı nesnenin birden fazla örneği olabilir.

[Tripo seçkisinde](../Tripo/Secim.html#E06) 68 nesnenin tamamı bulunur. At ana modeldir. Diğer 67 nesnede Studio modeli ve yerel model arasında geçiş yapılabilir. **Sahne GLB** düğmesi toplu yerleşimi, katalogdaki **Tripo** bağlantısı tekil modeli verir.

## Çizimden modele

[Referanslar](Referanslar/) altındaki PNG dosyaları ve [üretim istemleri](istemler.json) aynı anahtarı kullanır. E01–E12 ilk tasarım paftalarıdır. E06 tek atı gösterir. E13–E79 kalan 67 nesnenin birer bağımsız resmidir. Doku, Yaprak ve Marmara yüzey, alfa dal ve harita çizimleridir. E63 oyun içi bir eşyadır. Şehirlerde yerleşimi belirlemek için kullanılan belgeler [Tarih](../Tarih/) altındadır.

| Tekil çizim | İçerik |
| --- | --- |
| E06 ve E13–16 | At, yük devesi, koşumlu öküz, erzak arabası ve koyun |
| E17–19 | Pazar tezgâhı, hazine sandığı ve eyer |
| E20–25 | Fıçı, çuval, sepet, yük kasası, kumaş topları ve testi |
| E26–30 | Örs, dokuma tezgâhı, kitap, seki ve fener |
| E31–34 | El arabası, kıyı kayığı, halat ve çapa |
| E35–40 | Sancak, kilim, ocak, kalkan, künt uçlu mızrak ve yay |
| E41–48 | Meşe, çam, servi, kaya, başak, çalı, kuru ot ve saman |
| E49–54 | Kadırga, yük gemisi, sal, rampa, liman zinciri ve kızak |
| E55–60 | Kuşatma ve sahra topları, gülle, siper, merdiven ve kule |
| E61–67 | Masa, hesap defteri, temsili harita, ferman, mühür, kırba ve sedye |
| E68–73 | Taş, kereste, vinç, yapı iskelesi, moloz ve yalak |
| E74–79 | Hurma, zeytin, kamış, karlı çam, kaya kütlesi ve kumul |

## Ölçüler ve kullanım

Oyun birimi metredir. Y yukarı bakar. Ön yönü olan modellerde hedef +Z yönüdür. [olculer.mjs](olculer.mjs) yatayda ayrılan en büyük alanı verir. Nesnenin tabanı yerel sıfıra, yatay merkezi yerel eksene oturur. Kıyıdaki tekneler için suya gömülme payı ayrıca uygulanır.

[modeller.mjs](modeller.mjs) çizimlere göre parça parça kurulan sürümleri ve E06 atını üretir. Ateş, ip, desen, kürek ve tekerlek gibi ayrıntılar bu sürümlerde ayrı geometriyle temsil edilebilir. [Tripo dizini](../Tripo/README.md) tekil resimlerden alınan dokulu, sabit modelleri anlatır. [Eşleme](../Tripo/sira.json), [üretimi bitenler](../Tripo/uretim.json) ve [ölçek ayarları](../Tripo/olcekler.json) ayrı tutulur. At doğrudan ana modeldir. Diğerleri için oyun ölçülerine getirilmiş ikinci dosya [GLB/Cesit](../GLB/Cesit/) altında bulunur.

`node Varliklar/Esya/dogrula.mjs` çizim dizisini, ölçüleri, tabanları ve temel ağları denetler. `python3 Varliklar/Tripo/dogrula.py` yerel kaynak ile çıktıların bütünlüğünü sınar. Bu iki denetim ücretli istek yapmaz.
