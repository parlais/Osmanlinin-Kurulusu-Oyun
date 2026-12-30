# Malta ve Zigetvar kuşatmaları

İki Codex paftasının [üretim tarifleri](paftalar.json) ile [Malta 1565](Referanslar/K01.png) ve [Zigetvar 1566](Referanslar/K02.png) görselleri birlikte saklanır. Her pafta üç sütun ve iki sıradan oluşur. Sıra üst soldan başlar. Modellerdeki mimari, yüzey kabartmaları ve hareket etmeyen sahne öğeleri üç boyutlu geometriyle kuruldu.

| Göz | Yapı | Kimlik | En × yükseklik × derinlik, oyun metresi | Üçgen |
| --- | --- | --- | --- | ---: |
| K01 · 1 | Malta · Saint Elmo Kalesi | `st-elmo` | 16,87 × 4,23 × 18,59 | 8297 |
| K01 · 2 | Birgu · Saint Angelo Kalesi | `st-angelo` | 13,98 × 11,12 × 19,60 | 10069 |
| K01 · 3 | Senglea · Saint Michael Kalesi | `st-michael` | 12,92 × 3,99 × 13,13 | 5107 |
| K01 · 4 | Birgu · Kastilya Mevzisi | `castile-post` | 14,40 × 5,38 × 12,77 | 5349 |
| K01 · 5 | Birgu · Fransa Hanı | `birgu-auberge` | 10,02 × 7,02 × 9,42 | 7688 |
| K01 · 6 | Birgu · Şövalye Hastanesi | `birgu-hospital` | 9,50 × 6,22 × 19,00 | 8576 |
| K02 · 1 | Zigetvar · Saat Kulesi ve Eski Kale | `sziget-tower` | 15,35 × 16,01 × 9,61 | 10830 |
| K02 · 2 | Zigetvar · Kaptan Konağı | `sziget-manor` | 11,92 × 11,92 × 11,97 | 9219 |
| K02 · 3 | Zigetvar · İç Kale Kapısı | `sziget-gate` | 15,94 × 12,30 × 12,98 | 11622 |
| K02 · 4 | Zigetvar · Kazıklı Ahşap Köprü | `sziget-bridge` | 7,96 × 3,23 × 19,98 | 11418 |
| K02 · 5 | Zigetvar · Güneydoğu Tabyası | `sziget-palisade` | 15,00 × 5,67 × 12,90 | 13839 |
| K02 · 6 | Zigetvar · Osmanlı Kuşatma Topları | `sziget-battery` | 11,57 × 3,72 × 9,42 | 11458 |

## Malta, 1565

- **Saint Elmo** dört sivri köşe tabyası, şapel, hizmet birimleri ve ana gövdeden ayrılan üçgen ön tabyayla gösterilir. Ön tabya ve dar giriş yolu +Z yönündeki kara tarafına yerleşir.
- **Saint Angelo** kayalık burun üzerinde yükselir. Yuvarlak alt platform +Z ucunda, en yüksek kule −Z ucundadır. Alttan üste üç taş teras, geçit ve düz damlı servis odaları ayrılır.
- **Saint Michael** ortasında açık avlu, yanlarda kısa kanatlar, +Z önünde tek bir sivri tabya taşır.
- **Kastilya mevzisi** kuru hendeği, hasarlı taş köşeyi, sökülen taşları ve ahşap destekleri bir araya getirir. Gösterilen hasar kuşatma sırasındaki bir evreyi temsil eder. Diğer kalelerin ilk günkü görünümüyle aynı ana tarihlenmez.
- **Fransa Hanı** iki katlıdır. Çift kemerli pencereler, taş işlemeli açık portal ve revaklı avlu +Z girişinden görülür. Oyun içi geçiş için dış kapı açık tutuldu.
- **Şövalye Hastanesi** Birgu’daki erken yapı olarak yorumlandı. +Z yönünde alt avlu ile kuyusu, üst kotta uzun koğuş ve yan merdiveni vardır. Valletta’daki daha geç hastane ve barok ekler kullanılmadı.

## Zigetvar, 1566

- **Eski kale ve saat kulesi** alçak taş duvarlar, kırmızı tuğlalı silindir, ahşap galeri, kadran ve çanla gösterilir. Paftadaki 24 m kule bilgisi oyunda yaklaşık 16 m yüksekliğe indirildi. Saat ibrelerinin konumu ve galeri ayrıntıları çizim yorumudur.
- **Kaptan Konağı** taş kaide, kalın tuğla duvarlar, oymalı kapı, yüksek kırma çatı ve bacadan oluşur. Kapı eşiğinden hendeğe inen basamaklar +Z yönündedir.
- **İç kale kapısı** açık kemer, çatılı ahşap gözetleme katı ve +Z yönüne uzanan kısa köprüyle tek parçadır.
- **Kasaba ile kale arası ahşap köprü** ayrı modeldir. Uzunluğu Z ekseninde yaklaşık 20 oyun metresidir. Tahta döşeme, taşıyıcı kütükler, kazıklar ve çapraz bağlantılar suyun üstünde ilerler. Geçiş hattı açıktır.
- **Güneydoğu tabyası** +Z tarafındaki köşede sivrilir. Dışta yatay kütükler, üstte sivri kazıklar, arada çimli toprak dolgu ve tabanda su hendeği görülür.
- **Osmanlı kuşatma mevzisi** iki tekerlekli ahşap araba, bronz renkli iki top ve toprakla doldurulan beş sepetten oluşan sabit bir sahne yorumudur. Sepetler +Z yönünde sıralanır.

## Sınırlar ve denetim

Ölçekler harita okunaklılığına göre ayrı ayrı sıkıştırıldı. Avlu boyutları, mazgalların sayısı, kuşatma hasarının biçimi, kapıların açıklığı, kule ayrıntıları ve renk dağılımı temsili tercihlerdir. Şehir kayıtları yer, tarih ve coğrafi yönü belirler. Bu klasör yalnız mimari simgeleri içerir.

[modeller.mjs](modeller.mjs) içinden `siteIds`, `siteNames`, `siteSizes`, `createSite(T,id)` ve `useArchitectureAtlas(texture)` alınır. Y yukarı, X genişlik, Z derinliktir. Taban merkezi (0, 0, 0) noktasına düşer. `siteSizes` yerleştirme için azami X ve Z ölçüleridir. Tabloda geometri ölçüleri yer alır. [Ortak mimari doku](../Referans/Doku.png) sRGB olarak yüklenir. Her yapı için en fazla iki malzeme grubu kullanılır.

Depo kökünde `node Varliklar/Mekan/Kusatma/dogrula.mjs` çalıştırılır. Denetim iki PNG’yi, ortak tarih kataloğunu, doku eşlemesini, tekrarlı üretimi, üçgen alanlarını, normalleri ve zemin temasını sınar. Toplam 316 ışınla girişleri, avlu boşluklarını, su yüzeylerini, köprü döşemesini ve her yapının ayırt edici biçimini kontrol eder. Toplam 113.472 üçgen vardır. İki paftanın modelleri Three.js ile ön ve arka yönlerden görsel olarak denetlendi.
