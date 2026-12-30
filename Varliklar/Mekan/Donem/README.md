# Dönem haritası için tarihî yapılar

Bu dizinde dokuz özgün Codex çizimi ve onlardan hareketle oluşturulan 54 ayrı Three.js modeli bulunur. Oyun haritasında her yapının silueti, dönemi ve işlevi küçük ölçekte seçilebilsin diye ayrıntı ve oranlar sadeleştirildi. Anıtların birbirlerine göre yükseklikleri, taban alanları ve cephe yönleri gerçek ölçü vermez. Tarihî yer, dönem aralığı ve kaynak güveni için [şehir kayıtlarına](../../Tarih/Sehirler/) bakılmalıdır.

Görsel aşamasında 3 sütunlu, 2 satırlı paftalar üretildi. Dosyalar PNG olarak doğrudan saklandı. Taş, ahşap, kiremit, sıva, kilim ve tuğla için [önceki mimari doku paftası](../Referans/Doku.png) kullanıldı. Kemer, revak, minare, çatı, kabartma, gövde ve iskeleler kendi geometrileriyle kuruldu. Bu gruptaki 3B modeller yerel olarak üretildi. Tripo görevleri ve GLB dağıtımı başka bir üretim adımıdır.

## Pafta sırası

Her pafta önce üst, sonra alt sırada soldan sağa okunur. Kimlikler ve izin verilen en büyük taban ölçüleri [modeller.mjs](modeller.mjs) içindedir.

| Çizim | Üst sıra | Alt sıra |
| --- | --- | --- |
| [D01](Referanslar/D01.png) | Atmeydanı, Fatih devri Ayasofyası, Kanuni devri Ayasofyası | İlk Fatih Camii, Bâbüsselâm, 1509 sonrası Galata Kulesi |
| [D02](Referanslar/D02.png) | İlk Eyüp Sultan Külliyesi, Tekfur Sarayı, Yedikule | Edirne Eski Cami, Üç Şerefeli Cami, Edirne Eski Saray |
| [D03](Referanslar/D03.png) | Cihannümâ Kasrı, Muradiye Camii, Hadrianopolis Burcu | Bursa Ulu Cami, Emir Hanı, Orhan Gazi Camii |
| [D04](Referanslar/D04.png) | Bursa Bey Sarayı, Hüdavendigâr, Yeşil Türbe | İznik Ayasofya bazilikası, 1331 sonrasındaki uyarlama, Nilüfer Hatun İmareti |
| [D05](Referanslar/D05.png) | İznik Roma Tiyatrosu, çini fırınları, İzmit Orhan Gazi Camii | İzmit Yük İskelesi, Söğüt Kuyulu Mescit, Eskihisar |
| [D06](Referanslar/D06.png) | Trabzon Ayasofyası, Panagia Chrysokephalos, Aziz Eugenios | Kızlar Manastırı, Komnenos Sarayı, Zağnos vadisi geçidi |
| [D07](Referanslar/D07.png) | Selâhaddin Kalesi, Ezher, Bâbüzüveyle | Sultan Hasan Medresesi, Tolunoğlu Camii, Kalavun Külliyesi |
| [D08](Referanslar/D08.png) | Alçak Köprü, Künç Köprü, Konya Ahmedek | Aksaray Kapısı, ilk İznik medresesi, 1467 sonrası Zağnos Köprüsü |
| [D09](Referanslar/D09.png) | Altınkapı, Kastellion, karadan taşınan çektiri | Süleymaniye temel inşaatı, Çinili Köşk, Edirne Yeni Saray inşaatı |

## Tarihî tercihlerin dayanağı

**İstanbul.** [TDV Ayasofya](https://islamansiklopedisi.org.tr/ayasofya) ilk ahşap minareyi batı yarım kubbesinin güney baskı kulesine yerleştirir ve 1574 onarımında kaldırıldığını bildirir. Güneybatıdaki tuğla minarenin tarihlendirmesi tartışmalıdır. İki minareli modelde ahşap minare korunarak tuğla minare eklenmiştir. D01 çizimindeki taş ikinci minare yerine bu yorum benimsenmiştir. [Şehir kaydındaki](../../Tarih/Sehirler/istanbul.json) 1512 sınırı II. Bayezid devrinin sonudur. [Galata Kulesi](https://islamansiklopedisi.org.tr/galata-kulesi) gövdesindeki iki tuğla kuşak ve sivri kemerli üst pencereler 1510 onarımıyla ilişkilidir. Ahşap seyir katı ve külahın biçimi yorumdur. [İlk Eyüp camisi](http://ktpmakale.isam.org.tr/pdfdrg/D00305/2016_2/2016_2_DERINS.pdf) için farklı plan önerilerinden tek kubbeli harim seçildi. Minare, türbe ve avlu düzeni yaklaşık verildi.

[İlk Fatih Camii](https://islamansiklopedisi.org.tr/fatih-camii-ve-kulliyesi) ana kubbesi ve kıble yönünde bir yarım kubbeyle betimlendi. [Bâbüsselâm](https://istanbultarihi.ist/302-topkapi-sarayi) Fatih ve Kanuni devirlerinden izleri birlikte taşır. Atmeydanı’ndaki üç anıtın kaideleri, Yılanlı Sütun'un başları ve [Tekfur Sarayı'nın](https://mcid.mcah.columbia.edu/istanbul-documentation-project/tekfur-sarayi) çatısı eldeki küçük ölçekte yorumlandı. [Yedikule'de](https://www.yedikulehisari.com/osmanli-donemi) dört eski ve üç yeni kule yer alır.

**Edirne ve Bursa.** [Edirne Saray-ı Cedîdi](https://islamansiklopedisi.org.tr/saray-i-cedid) için yapım alanı, 1452 kitâbeli Cihannümâ Kasrı'ndan ayrı bir evredir. Eski Saray'ın yeri ve planı için farklı öneriler vardır. Bahçeler ile cephe ritmi oyun için tasarlandı. [Üç Şerefeli Cami'nin](https://islamansiklopedisi.org.tr/uc-serefeli-cami-ve-kulliyesi) dört minaresi farklı üst örtü, desen ve şerefe sayıları ile ayrılır. Bu ayrıntıların hepsinin 1447'deki görünüşü aynı kesinlikte bilinmez. [Edirne Muradiye](https://islamansiklopedisi.org.tr/muradiye-kulliyesi--edirne) ve [Bursa Orhan Gazi](../../Tarih/Sehirler/bursa.json) iki kubbeli ortak plana sahipken sundurma ve alınlıkları ayrıdır. [Bursa Ulu Cami](https://islamansiklopedisi.org.tr/ulucami) yirmi kubbe, tamamlanmış batı minaresi ve alçak bırakılmış doğu kaidesiyle gösterilir. İkinci minarenin hangi tarihte tamamlandığı tartışmalıdır.

**İznik, İzmit ve Söğüt.** [İznik Ayasofyası](https://islamansiklopedisi.org.tr/ayasofya-camii--iznik) üç nefli bazilika kütlesini iki dönemde de korur. Sinan dönemine bağlanan taş minare erken görünüme eklenmedi. Küçük ahşap ezan çıkması tasarım varsayımıdır. İlk medresenin kesin parseli bilinmediğinden [İznik şehir kaydındaki](../../Tarih/Sehirler/iznik.json) Ayasofya çevresi kullanılır. Seramik bezemeleri ve fırın sayısı temsildir. İzmit yük iskelesindeki vinç ve yapılar [ortaçağ limanını](../../Tarih/Sehirler/izmit.json) anlatır. Söğüt'teki [Kuyulu Mescit](https://bilecik.ktb.gov.tr/TR-69117/ertugrul-gazi-mescidi-kuyulu-mescid.html) için ilk yapı bilinmediğinden kuyu, görünür kalması için sundurma altında yorumlandı.

**Trabzon.** [Trabzon Ayasofyası'nda](https://islamansiklopedisi.org.tr/ayasofya-camii--trabzon) bağımsız dört köşeli çan kulesi, [Kızlar Manastırı'nda](https://trabzon.ktb.gov.tr/TR-57650/kizlar-panagia-theokephastros-manastiri.html) kayaya yaslanan iki teras vardır. 1461 kesitindeki üç kilise minaresizdir. Panagia'nın sarıya çalan örtüsü adını vurgulayan renk seçimidir. Komnenos Sarayı'nın avlusu ve kuleleri varsayımsaldır. [Zağnos geçidinde](https://sanalkent.ktu.edu.tr/index.php?id=61.13.61.26) önce ahşap taşıyıcılar, 1467 sonrasında taş kemer gösterilir.

**Kahire.** [1517 haritası](../../Tarih/Sehirler/kahire.json) esas alındı. [Kal‘atülcebel](https://egymonuments.gov.eg/en/archaeological-sites/cairo-citadel) içinde Nâsır Muhammed Camii yer alır. 19. yüzyıldaki Mehmed Ali Paşa Camii bu döneme dahil edilmedi. [Ezher](https://islamicart.museumwnf.org/database_item.php?id=monuments;ISL;eg;Mon01;3;en) minarelerinde Kayıtbay ile Gûrî'nin çift başlı tepesine, [Bâbüzüveyle'de](https://egymonuments.gov.eg/en/monuments/bab-zuweila) iki eski burcun üstündeki minarelere odaklanıldı. [Sultan Hasan](https://egymonuments.gov.eg/en/monuments/mosque-and-madrasa-of-sultan-hasan) için 1661'de kaybolan yüksek ahşap kubbe, [Kalavun](https://next.archnet.org/sites/1551) için de erken türbe örtüsü yaklaşık biçimlerde kuruldu. [Tolunoğlu](https://www.archnet.org/sites/1522?media_content_id=33466) sarmal minaresinde dış rampa katı geometri olarak modellenmiştir.

**Amasya, Konya ve İznik.** [Alçak Köprü](https://discoveramasya.com/icerik/81) dört basık kemeriyle ve 19. yüzyılda yükseltilen tabliyeden önceki görünümüyle ele alındı. [Künç Köprü](https://www.kulturportali.gov.tr/turkiye/amasya/gezilecekyer/kunc-kopru) üç geniş kemerli ve üçgen selyaranlıdır. Kemer oranları ve döşeme eğimleri temsildir. [Konya surları için kullanılan plan](https://dergipark.org.tr/tr/download/article-file/3628014) Ahmedek ile Aksaray Kapısı'nın kentteki konumunu açıklar. Altı burçlu hendek, zincirli ahşap geçit ve çift aslan kabartmasının ayrıntıları yorumdur. [Dâvûd-i Kayserî'nin ders verdiği medrese](https://islamansiklopedisi.org.tr/davud-i-kayseri) için iki kanatlı bir avlu düşünüldü. Süleyman Paşa Medresesi ayrı bir yapıdır. Zağnos Köprüsü'nün iki dönemindeki açıklık sayısı ve ayak genişlikleri yaklaşık verildi.

**Fetih ve imar.** [Altınkapı](https://istanbulsurlari.ku.edu.tr/) 1458'e kadar bağımsız bir simgeyle gösterilir. Örülü yan kemerler ve küçük orta geçit, geç Bizans savunma evresinin yorumudur. Sonrasında kapı Yedikule'nin içinde kalır. [Haliç zincirinin Galata ucu](https://ttk.gov.tr/istanbulun-fethi) ve [21–22 Nisan 1453'teki gemi naklinin güzergâhı](https://istanbultarihi.ist/55-konstantinopolisin-son-kusatmasi-ve-dususu) hakkında farklı görüşler vardır. Kıyı kalesinin üst katları, çektirinin donanımı, kütükler, kızak ve ırgatın düzeni olayın nasıl gerçekleşmiş olabileceğini gösterir. [1472 tarihli Çinili Köşk](https://islamansiklopedisi.org.tr/topkapi-sarayi) ahşap revak ve yıldızlı çini bezemeyle yorumlandı. [Süleymaniye'nin 1550–1557 inşaat evresini](https://islamansiklopedisi.org.tr/suleymaniye-camii-ve-kulliyesi) temel ve taşıyıcı ayaklar, [Edirne Yeni Saray'ın 1450–1452 evresini](https://islamansiklopedisi.org.tr/saray-i-cedid) kısmen yükselmiş ilk kat temsil eder. İskele ve kaldırma düzenleri tasarımdır.

## Kullanım ve denetim

[Üretim kaydı](istemler.json) her paftanın dosyasını, altı model kimliğini ve görsel yönergenin özetini içerir. D06–D09 için özgün istemler de kaydedildi.

```js
import * as T from 'three'
import {siteIds, siteNames, siteSizes, createSite, useArchitectureAtlas} from './modeller.mjs'

const atlas = await new T.TextureLoader().loadAsync(new URL('../Referans/Doku.png', import.meta.url).href)
atlas.colorSpace = T.SRGBColorSpace
atlas.flipY = true
atlas.anisotropy = 4
useArchitectureAtlas(atlas)

const id = 'halic-haul'
const cektiri = createSite(T, id)
console.log(siteIds.indexOf(id), siteNames[id], siteSizes[id])
```

Ana mimari koleksiyonla aynı doku paylaşılır. Bir kez yüklemek yeterlidir. Sonraki üretimleri düz renge geçirmek için `useArchitectureAtlas(null)` çağrılabilir. Her modelde Y yukarı, taban merkezi başlangıçta, ön cephe +Z yönündedir. Köprülerde yol Z ekseninde, çektiride baş +Z yönündedir. `siteSizes[id]` oyun metresiyle en ve derinlik sınırlarını verir.

Proje kökünden `node Varliklar/Mekan/Donem/dogrula.mjs` çalıştırılır. Denetim dokuz adet 1536 × 1024 PNG paftayı, 54 modelin dokulu ve düz renkli üretimini, kimlikleri, taban ve boyutları, yüzey normallerini, üçgen alanlarını ve doku koordinatlarını sınar. Seçilen yapılarda üst kotlardaki minare, kubbe, anıt ve kule sayıları ile kapı ve köprü açıklıkları da sınanır. Üç taş köprüde yol kotu ve sürekliliği toplam 909 noktadan kontrol edilir. Bu sınamalar geometriyi denetler. Oyun içi karakter geçişi, çarpışma ve yol bulma ayrıca ele alınmalıdır.

54 modelin birer kopyası toplam 442.731 üçgendir. Tek model 1.716 ile 14.664 üçgen arasında ve en fazla iki yüzey grubundan oluşur.
