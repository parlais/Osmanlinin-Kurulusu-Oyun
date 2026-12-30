# Belgrad ve Viyana kuşatmaları

İki pafta Belgrad’ın 1456 ve 1521 kuşatmalarını ve Viyana’nın 1529 savunmasını **12 modelle** anlatır. Metropolitlik kilisesinin fetih sonrasına ait ikinci evresiyle birlikte 13 ayrı 3B görünüm var.

Pafta koduna tıklayarak özgün Codex çizimini, yer adına tıklayarak harita verilerini ve kaynaklarını açabilirsiniz. Paftayı soldan sağa okuyun. Üst sıra 1–3, alt sıra 4–6’dır. **Kimlik** modeli tek başına, **Makette** ise seçili tarihteki yerinde gösterir. Yıllar oyundaki örnek kesitlerdir.

**Konum** bugünkü yapı veya kalıntıya, **Yaklaşık** plan ve çevre izlerine, **Temsilî** ise tarihî anlatıdaki alana ya da işleve dayanır. Yeri bilinen bir yapının çatısı ve cephe ayrıntıları da yorum içerebilir.

[Belgrad](belgrad.mjs) ve [Viyana](viyana.mjs) yapıları [model dizininde](modeller.mjs) birleşir. Yatay ölçüler için [Avrupa kaynaklarına](../../Tarih/Olcek/avrupa.mjs), [ortak ölçülere](../../Tarih/Olcek/olcek.mjs) ve [maketteki sınırlarına](../../Tarih/Olcek/boyutlar.mjs) bakın. [Grup denetimi](dogrula.mjs) için depo kökünde `node Varliklar/Mekan/Avrupa/dogrula.mjs` çalıştırın.

## [A01](Referanslar/A01.png) · [Belgrad](../../Tarih/Sehirler/belgrad.json)

| Sıra | Yerel model | Kimlik | Makette | Yer bilgisi |
|---:|---|---|---|---|
| 1 | Despot Kapısı ve Dizdar Kulesi | [`despot-gate`](../../Sehirler.html#a=despot-gate) | [Belgrad 1456](../../Sehirler.html#h=belgrad&y=1456&maket=1&spot=despot&gaze=1) | Konum |
| 2 | Zindan Kapı · Belgrad | [`zindan-gate`](../../Sehirler.html#a=zindan-gate) | [Belgrad 1456](../../Sehirler.html#h=belgrad&y=1456&maket=1&spot=zindan&gaze=1) | Konum |
| 3 | Belgrad Liman Kulesi · Nebojša | [`nebojsa`](../../Sehirler.html#a=nebojsa) | [Belgrad 1521](../../Sehirler.html#h=belgrad&y=1521&maket=1&spot=liman-kule&gaze=1) | Konum |
| 4 | Belgrad İç Kalesi · Despot Sarayı | [`despot-castle`](../../Sehirler.html#a=despot-castle) | [Belgrad 1456](../../Sehirler.html#h=belgrad&y=1456&maket=1&spot=ic&gaze=1) | Yaklaşık |
| 5 | Meryem Ana Metropolit Kilisesi | [`belgrade-church`](../../Sehirler.html#a=belgrade-church) | [Belgrad 1521](../../Sehirler.html#h=belgrad&y=1521&maket=1&spot=kilise&gaze=1) / [Belgrad 1521 fetih sonrası](../../Sehirler.html#h=belgrad&y=1521.5&maket=1&spot=kilise-cami&gaze=1) | Temsilî |
| 6 | Tuna limanı · dış rıhtım | [`danube-port`](../../Sehirler.html#a=danube-port) | [Belgrad 1456](../../Sehirler.html#h=belgrad&y=1456&maket=1&spot=rihtim&gaze=1) | Yaklaşık |

Popović’in 1456 planı beş, 1521 planı yedi sabit noktaya [eşlendi](../../Tarih/esleme.mjs). Karesel ortalama hata sırasıyla 2,6 m ve 4,6 m’dir. Bu değerler yalnızca dayanakların uyumunu ölçer. Yaklaşık 1460’ta yapılan sekizgen liman kulesi 1456 kesitinde yoktur. Nebojša adı Ortaçağ’da iç kaledeki başkuleye aitti.

Metropolitlik kilisesinin temelleri bulunamadı. [Fetih sonrası görünümde](../../Sehirler.html#a=belgrade-church&level=2) yapı Sultan Süleyman Camii olarak kullanılır. Çatıdaki haç kaldırıldı, ilk minare için yeterli kanıt yok. Dış rıhtım modeli paftadaki kapalı havuzu açık bir ticaret iskelesine uyarlar. [N01’deki askerî iskele](../Tuna/README.md) batıdadır.

## [A02](Referanslar/A02.png) · [Viyana](../../Tarih/Sehirler/viyana.json)

| Sıra | Yerel model | Kimlik | Makette | Yer bilgisi |
|---:|---|---|---|---|
| 1 | Aziz Stefan Katedrali · Stephansdom | [`stephansdom`](../../Sehirler.html#a=stephansdom) | [Viyana 1529](../../Sehirler.html#h=viyana&y=1529&maket=1&spot=stefan&gaze=1) | Konum |
| 2 | Hofburg · Eski iç avlu | [`hofburg`](../../Sehirler.html#a=hofburg) | [Viyana 1529](../../Sehirler.html#h=viyana&y=1529&maket=1&spot=burg&gaze=1) | Konum |
| 3 | Kärntnertor · Viyana | [`karntnertor`](../../Sehirler.html#a=karntnertor) | [Viyana 1529](../../Sehirler.html#h=viyana&y=1529&maket=1&spot=karintiya&gaze=1) | Yaklaşık |
| 4 | Schottentor · Viyana | [`schottentor`](../../Sehirler.html#a=schottentor) | [Viyana 1529](../../Sehirler.html#h=viyana&y=1529&maket=1&spot=iskoc&gaze=1) | Yaklaşık |
| 5 | İskoç Manastırı Kilisesi · Schottenkirche | [`schottenkirche`](../../Sehirler.html#a=schottenkirche) | [Viyana 1529](../../Sehirler.html#h=viyana&y=1529&maket=1&spot=schotten&gaze=1) | Yaklaşık |
| 6 | Aziz Ruprecht Kilisesi | [`ruprechtskirche`](../../Sehirler.html#a=ruprechtskirche) | [Viyana 1529](../../Sehirler.html#h=viyana&y=1529&maket=1&spot=rupert&gaze=1) | Konum |

1529’da Stephansdom’un kuzey kulesi yarımdı. Hofburg’da eski dört köşe kuleli avlu, Schottentor’da Mölker Steig yakınındaki ilk geçit esas alındı. [Viyana’nın diğer kapı ve pazarları](../Kiyi/README.md) C03 ve C04’te bulunur. [Widmertor incelemesi](../../Tarih/Esleme/Kiyi.md) kazı ve sokak izlerine dayanır. Kuşatma panoraması şehir genelinde ölçülü plan olarak kullanılmadı.

## Model dosyaları

[Çizim istemlerinde](istemler.json) her paftanın tarifi var. [Katalog](../tarih.mjs) paftadaki sırayı yerel Three.js modeliyle eşler. Kodda `createMonument(T, id, level)` çağrısı kullanılır. [Temel GLB dosyalarının](../../GLB/Donem/) adı `<kimlik>.glb` biçimindedir. [Evre dizininde](../evreler.mjs) sıralama 1’den başlar. [Ek görünümler](../../GLB/Evre/) dosya adında evre numarasını taşır.
