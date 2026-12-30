# Uç kaleleri ve Gelibolu

[U01 · Karacahisar ve Bilecik](Referanslar/U01.png) ile [U02 · Çobankale ve Gelibolu](Referanslar/U02.png) Codex tarafından [pafta tarifleriyle](paftalar.json) üretilmiş iki çalışma çizimidir. Mimari öğeler bu çizimlerden hareketle Three.js için ayrı geometri olarak kuruldu. Her paftanın ilk üç gözü üst sırada soldan sağa, sonraki üçü alt sırada soldan sağa okunur.

| Göz | Yapı | Kimlik | En × yükseklik × derinlik, oyun metresi | Üçgen |
| --- | --- | --- | --- | ---: |
| U01 · 1 | Karacahisar · Doğu Kapısı | `karaca-gate` | 13,00 × 9,30 × 7,84 | 5090 |
| U01 · 2 | Karacahisar · Sarnıç kesiti | `karaca-cistern` | 18,00 × 2,40 × 6,00 | 7580 |
| U01 · 3 | Karacahisar · Kale içi sokak | `karaca-street` | 12,42 × 6,80 × 15,32 | 9282 |
| U01 · 4 | Belekoma Kalesi | `belekoma` | 16,97 × 9,25 × 13,00 | 7491 |
| U01 · 5 | Bilecik Orhan Gazi Camii | `bilecik-orhan` | 13,97 × 12,30 × 10,92 | 7332 |
| U01 · 6 | Şeyh Edebali Zaviyesi ve Türbesi | `edebali` | 17,00 × 5,77 × 7,80 | 7054 |
| U02 · 1 | Çobankale · Yalakdere | `cobankale` | 17,61 × 7,44 × 14,00 | 10797 |
| U02 · 2 | Gelibolu · Depremde yıkılan dış sur | `gelibolu-breach` | 14,25 × 8,89 × 8,82 | 8942 |
| U02 · 3 | Gelibolu İç Kalesi | `gelibolu-castle` | 16,20 × 11,91 × 14,21 | 10181 |
| U02 · 4 | Saruca Paşa · Zincirli liman ağzı | `saruca-port` | 17,98 × 10,66 × 10,89 | 13116 |
| U02 · 5 | Gelibolu Tersanesi | `gelibolu-yard` | 17,87 × 7,32 × 14,99 | 12465 |
| U02 · 6 | Gelibolu Gazi Süleyman Paşa Camii | `gelibolu-mosque` | 12,36 × 11,37 × 9,83 | 8898 |

## Yerleştirme ve tarihsel yorum

Bu simgeler farklı ölçeklerde sadeleştirilmiştir. Çatıların yükselişi, pencere sayısı, burç konumları, sokak eğimi, yıkıntılar ve çevredeki eşya düzeni yaklaşık yorumlardır. Tarih, görünürlük ve yön bilgisini şehir kayıtları belirler.

- [Karacahisar](../../Tarih/Sehirler/karacahisar.json) için doğu kapısının açık meşe kanadı +Z tarafındadır. Sarnıçta X uzun eksen, +Z kademeli kesittir. 45 × 15 × 6 m ölçüleri 0,4 katsayısıyla 18 × 6 × 2,4 oyun metresine indi. Su, kızıl horasan kaplama ve taş başlıklar ayrı yüzeylerdir. Kalede dar yol iki yapı dizisinin arasında −Z yönünde yükselir. Kazı planı, ocaklar ve sırlı kaplar için Yılmazyaşar ve Karasu’nun [Karacahisar Kalesi seramikleri çalışması](https://doi.org/10.48120/oad.1156404), 2022, s. 338–339 ve şekil 2 incelendi.
- [Bilecik](../../Tarih/Sehirler/bilecik.json) sahnesinde Belekoma’nın dört köşe burcu kayaya kademeli temellerle bağlanır. Orhan Gazi Camii’nde tek kubbe, tek şerefeli minare ve onu taşıyan ayrık kaya var. Bugünkü iki ek minare bu evrede yer almaz. Zaviyenin ahşap sofası +Z yönünde kuzeye bakar. Kubbe örtülü türbe +X ucunda, küçük ayrık bölüm −X tarafındadır. Hamsu Vadisi için [Fidan, Mean ve Mean’ın saha fotoğrafları](https://doi.org/10.33905/bseusbed.1040333), 2022, s. 40, şekil 2 incelendi. Çağdaş düzenleme önerileri dışarıda tutuldu.
- [Bafeus](../../Tarih/Sehirler/bafeus.json) çevresindeki Çobankale’nin oval kayalık üstünde karma kesitli burçları, alçak odaları, kilisesi ve üç tonozlu sarnıcı bulunur. Kapı ve kayadaki merdiven +Z tarafındadır.
- [Gelibolu](../../Tarih/Sehirler/gelibolu.json) için Mart 1354’te kırılan dış sur ve onarılan iç kale ayrı modellerdir. [Ayhan Sekili’nin Gelibolu Kalesi araştırmasında](https://doi.org/10.53838/ankarad.1830941) s. 471–475’teki anlatı, gravür ve Buondelmonte çizimi, kule ve kale yorumuna dayanak oldu. Bunlar deprem anını belgelemeyen, daha geç dönem tasvirleridir.
- [Saruca Paşa](https://islamansiklopedisi.org.tr/saruca-pasa) maddesindeki yapay liman ve üç kat zincirli iki kule 1390 sonrası evrede kullanılır. Liman doğrultusu Z, zincir doğrultusu X eksenidir. Her sıradaki 29 halka, sarkma oranları, arka iskeleler ve yükler görsel yorumdur. Tersanede +Z deniz tarafıdır. Üç çekek gözü ve ortadaki teknenin açık postaları yapım sürecini anlatır. Gazi Süleyman Paşa Camii geniş bir kırma çatı, üç portal ve ön köşede tek minareyle yorumlandı.

## Üretim ve denetim

[modeller.mjs](modeller.mjs) üzerinden `siteIds`, `siteNames`, `siteSizes`, `createSite(T,id)` ve `useArchitectureAtlas(texture)` kullanılabilir. `siteSizes` azami X ve Z sınırlarını verir. Tablo gerçek geometri ölçülerini gösterir. Y yukarıdır. Taban merkezi (0, 0, 0) noktasındadır. Ortak [mimari atlası](../Referans/Doku.png) sRGB olarak yüklenir. Atlas olmadan da yüzeyler temel malzeme renklerini korur.

Depo kökünde `node Varliklar/Mekan/Uc/dogrula.mjs` ile iki PNG, katalog kayıtları, deterministik üretim, sonlu koordinatlar, doku sınırları, yüz alanları, taban teması ve üçgen bütçesi sınanır. 350 ışın kapıların geçişini, sofa açıklığını, sarnıcı, minare boşluğunu, zincirleri ve çekekleri denetler. On iki model toplam 108.228 üçgen ve yapı başına en fazla iki yüzey grubudur. Ön ve arka görünüşler Three.js ile ayrıca incelendi.
