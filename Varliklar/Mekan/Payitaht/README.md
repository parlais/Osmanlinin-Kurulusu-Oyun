# İstanbul’un kapıları, su yapıları ve külliyeleri

İstanbul’un 1395–1566 arasındaki 19 harita kesitinde üç paftanın **18 modeli** kullanılır. Sfendon’un üç evresiyle birlikte 20 ayrı 3B görünüm var.

Pafta koduna tıklayarak özgün Codex çizimini, yer adına tıklayarak harita verilerini ve kaynaklarını açabilirsiniz. Paftayı soldan sağa okuyun. Üst sıra 1–3, alt sıra 4–6’dır. **Kimlik** modeli tek başına, **Makette** ise seçili tarihteki yerinde gösterir. Yıllar oyundaki örnek kesitlerdir.

**Konum** bugünkü yapı veya kalıntıya, **Yaklaşık** plan ve çevre izlerine, **Temsilî** ise tarihî anlatıdaki alana ya da işleve dayanır. Yeri bilinen bir yapının çatısı ve cephe ayrıntıları da yorum içerebilir.

[Model dizini](modeller.mjs) yapıları [I01](i01.mjs), [I02](i02.mjs) ve [I03](i03.mjs) sırasıyla çağırır. [Ölçü notları](olcek.mjs) dayanakları ve temsili ölçüleri ayırır. [Grup denetimi](dogrula.mjs) için depo kökünde `node Varliklar/Mekan/Payitaht/dogrula.mjs` çalıştırın.

## [I01](Referanslar/I01.png) · [İstanbul](../../Tarih/Sehirler/istanbul.json)

| Sıra | Yerel model | Kimlik | Makette | Yer bilgisi |
|---:|---|---|---|---|
| 1 | Pege • Silivrikapı | [`pege-gate`](../../Sehirler.html#a=pege-gate) | [İstanbul 1453](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=silivri&gaze=1) | Konum |
| 2 | Kharisios • Edirnekapı | [`kharisios-gate`](../../Sehirler.html#a=kharisios-gate) | [İstanbul 1453](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=edirnekapi&gaze=1) | Yaklaşık |
| 3 | Yerebatan Sarnıcı • Kesit | [`basilica-cistern`](../../Sehirler.html#a=basilica-cistern) | [İstanbul 1453](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=sarnic&gaze=1) | Konum |
| 4 | Havâriyun Kilisesi | [`holy-apostles`](../../Sehirler.html#a=holy-apostles) | [İstanbul 1453](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=havari&gaze=1) | Yaklaşık |
| 5 | Pammakaristos Manastır Kilisesi | [`pammakaristos`](../../Sehirler.html#a=pammakaristos) | [İstanbul 1453](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=pammakaristos&gaze=1) / [İstanbul 1459](../../Sehirler.html#h=istanbul&y=1459&maket=1&spot=patrikhane&gaze=1) | Konum |
| 6 | Kurşunlu Mahzen | [`galata-vault`](../../Sehirler.html#a=galata-vault) | [İstanbul 1453 fetih sonrası](../../Sehirler.html#h=istanbul&y=1453.5&maket=1&spot=mahzen&gaze=1) | Yaklaşık |

Yerebatan’ın kesitinde 12 sırada 336 sütun görünür. Havâriyun’un kaydındaki 1455, patriklik merkezinin Pammakaristos’a taşındığı yıldır. Kilisenin tam yıkım tarihi bilinmiyor. Pammakaristos’un iki kaydı aynı gövdeyi paylaşır. Galata’daki Kurşunlu Mahzen’in Yeraltı Camii olarak kullanımı XVIII. yüzyılda başlar.

## [I02](Referanslar/I02.png) · [İstanbul](../../Tarih/Sehirler/istanbul.json)

| Sıra | Yerel model | Kimlik | Makette | Yer bilgisi |
|---:|---|---|---|---|
| 1 | Kontoskalion • Kadırga Limanı | [`kontoskalion`](../../Sehirler.html#a=kontoskalion) | [İstanbul 1505](../../Sehirler.html#h=istanbul&y=1505&maket=1&spot=kadirga&gaze=1) | Yaklaşık |
| 2 | Sarây-ı Atîk • Eski Saray | [`beyazit-palace`](../../Sehirler.html#a=beyazit-palace) | [İstanbul 1459](../../Sehirler.html#h=istanbul&y=1459&maket=1&spot=eski-saray&gaze=1) | Temsilî |
| 3 | Fatih Camii • Yapım alanı | [`fatih-site`](../../Sehirler.html#a=fatih-site) | [İstanbul 1463](../../Sehirler.html#h=istanbul&y=1463&maket=1&spot=fatih-insa&gaze=1) | Yaklaşık |
| 4 | Haliç • Tersâne-i Âmire | [`halic-arsenal`](../../Sehirler.html#a=halic-arsenal) | [İstanbul 1534](../../Sehirler.html#h=istanbul&y=1534&maket=1&spot=tersane&gaze=1) | Yaklaşık |
| 5 | Şehzade Camii • Yapım alanı | [`sehzade-site`](../../Sehirler.html#a=sehzade-site) | [İstanbul 1547](../../Sehirler.html#h=istanbul&y=1547&maket=1&spot=sehzade-insa&gaze=1) | Konum |
| 6 | Haliç zinciri • Sirkeci ucu | [`chain-tower`](../../Sehirler.html#a=chain-tower) | [İstanbul 1453](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=zincir&gaze=1) | Yaklaşık |

[Kadırga araştırması](../../Tarih/Esleme/Marmara.md) yaklaşık 1500 için önerilen planı tek bir yerel dayanağa bağlar. [Liman maketi](../../Tarih/Maket/liman.mjs) iki gözlü kayıkhaneyi kıyı boyunca beş kez tekrarlar. Göz sayısı, zincirin Sirkeci ucundaki mekanizma ve Eski Saray’ın iç düzeni yorumdur. Fatih ve Şehzade camilerinin inşaatlarını sırasıyla 1463 ve 1547’de görebilirsiniz.

## [I03](Referanslar/I03.png) · [İstanbul](../../Tarih/Sehirler/istanbul.json)

| Sıra | Yerel model | Kimlik | Makette | Yer bilgisi |
|---:|---|---|---|---|
| 1 | İbrâhim Paşa Sarayı | [`ibrahim-palace`](../../Sehirler.html#a=ibrahim-palace) | [İstanbul 1534](../../Sehirler.html#h=istanbul&y=1534&maket=1&spot=ibrahim&gaze=1) | Konum |
| 2 | Hürrem Sultan Çifte Hamamı | [`haseki-bath`](../../Sehirler.html#a=haseki-bath) | [İstanbul 1557](../../Sehirler.html#h=istanbul&y=1557&maket=1&spot=haseki&gaze=1) | Konum |
| 3 | Hipodrom • Sfendon | [`sphendone`](../../Sehirler.html#a=sphendone) | [İstanbul 1453](../../Sehirler.html#h=istanbul&y=1453&maket=1&spot=sfendon&gaze=1) / [İstanbul 1505](../../Sehirler.html#h=istanbul&y=1505&maket=1&spot=sfendon&gaze=1) / [İstanbul 1550](../../Sehirler.html#h=istanbul&y=1550&maket=1&spot=sfendon&gaze=1) | Konum |
| 4 | Üsküdar Mihrimah Sultan Camii | [`mihrimah-port`](../../Sehirler.html#a=mihrimah-port) | [İstanbul 1547](../../Sehirler.html#h=istanbul&y=1547&maket=1&spot=mihrimah&gaze=1) | Konum |
| 5 | Barbaros Hayreddin Paşa Türbesi | [`barbaros-tomb`](../../Sehirler.html#a=barbaros-tomb) | [İstanbul 1547](../../Sehirler.html#h=istanbul&y=1547&maket=1&spot=barbaros&gaze=1) | Konum |
| 6 | Kız Kulesi • Osmanlı hisarı | [`maiden-fort`](../../Sehirler.html#a=maiden-fort) | [İstanbul 1453 fetih sonrası](../../Sehirler.html#h=istanbul&y=1453.5&maket=1&spot=kiz-kulesi&gaze=1) | Yaklaşık |

Sfendon’un 30 sütunlu ilk görünümünü [17 sütunlu evre](../../Sehirler.html#a=sphendone&level=2) ve [söküm sonrası](../../Sehirler.html#a=sphendone&level=3) izler. Sayılar dönem anlatılarına dayanır. Sütunların hangi yıl söküldüğü bilinmiyor. Mihrimah Sultan Camii Üsküdar iskelesindedir. Kız Kulesi’nde erken Osmanlı hisarının duvar ve top düzeni yorumlandı.

## Model dosyaları

[Çizim istemlerinde](istemler.json) her paftanın tarifi var. [Katalog](../tarih.mjs) paftadaki sırayı yerel Three.js modeliyle eşler. Kodda `createMonument(T, id, level)` çağrısı kullanılır. [Temel GLB dosyalarının](../../GLB/Donem/) adı `<kimlik>.glb` biçimindedir. [Evre dizininde](../evreler.mjs) sıralama 1’den başlar. [Ek görünümler](../../GLB/Evre/) dosya adında evre numarasını taşır.
