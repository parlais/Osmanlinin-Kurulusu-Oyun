# Edirne ve Selanik planlarının ölçümü

İki yayımlanmış plandaki 25 farklı işareti modern koordinatlarla karşılaştırdık. PDF görüntüleri geçici çalışma dosyalarında incelendi. Depoda kaynak bağlantıları, piksel ölçüleri ve WGS84 karşılıkları bulunur.

| Şehir | Dayanak sayısı | Karesel ortalama hata | Noktalar sırayla dışarıda | Oyuna etkisi |
|---|---:|---:|---:|---|
| [Edirne](../Sehirler/edirne.json) | 11 | 21,6 m | 30,1 m | Kaleiçi’nin temsilî merkezi ölçülen sur alanına alındı. |
| [Selanik](../Sehirler/selanik.json) | 14 | 17,0 m | 28,4 m | Mevcut konumlar korundu. |

## Yöntem

Her kesitin başlangıcı sol üst köşede (0, 0), u ekseni sağa, v ekseni aşağı ilerler. Köprülerde su geçişinin ortası, binalarda çizilen gövde veya simgenin merkezi, burçlarda duvarın dönüm noktası esas alındı. Küçük işaretleri okurken çizimin çevresindeki sokaklar ve diğer yapılar kimlik denetimi sağladı. OSM yol ve ilişkilerinde koordinatlar, kayıtlı sınır kutularının merkezleridir. Kent kayıtlarındaki mevcut dayanakların koordinatları aynen kullanıldı. Her dayanağın WGS84 enlem ve boylamı ilgili şehir dosyasının `registration.anchors` dizisindedir. OSM konum verisi © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), ODbL 1.0.

[Altı parametreli afin dönüşüm](../esleme.mjs) iki koordinat için ayrı en küçük kareler çözümü uygular. Hatalar kent merkezindeki bir enlem ve boylam derecesinin metre karşılığıyla hesaplanır. Edirne için 111.067 ve 83.266 m, Selanik için 111.047 ve 84.596 m kullanıldı. Tablolarda **Sapma** tüm dayanaklarla kurulan dönüşümün o noktadaki hatasını, **Dışarıda** ise o dayanak kullanılmadan hesaplanan konumun hatasını verir. İlki plan uyumunu, ikincisi yeni bir noktaya taşınabilecek hatayı değerlendirmeye yarar. Simge boyu, çizgi kalınlığı, kayıp yapıların özgün biçimi ve farklı dönemlerdeki onarımlar ayrıca belirsizlik yaratır.

## Edirne

Mete Korhan Özkök ve Zekiye Yenen, [Pietro del Massaio’nun Planına Göre 15. Yüzyılda Edirne’nin Kentsel Mekân Değerlendirmesi](https://belleten.gov.tr/tam-metin/3747/tur), Belleten 87/310, Aralık 2023, s. 870. [PDF s. 18](https://dergipark.org.tr/tr/download/article-file/3580974#page=18), **Şekil 9A, sol**. 1854 Osmont planının kent bütününü gösteren sol paneli kullanıldı. Sağdaki sur yakın planının ve 1830 Zografos eskizlerinin ölçeği ayrıdır. Massaio’nun XV. yüzyıl tasviri yol ve mahalle ilişkilerine dayanak sağlar. Sonraki yüzyıllara ait cami ve köprüler, yalnız 1854 planının yönünü ve ölçeğini denetlemeye yarar.

Poppler ile ölçü kesiti 1471 × 1842 piksele açıldı. Gömülü görselin tamamı 874 × 925 pikseldir. Büyütme çizimi okumayı kolaylaştırır. Konumların kesinliği özgün çizim ve gömülü görselin çözünürlüğüyle sınırlıdır.

```sh
pdftoppm -singlefile -f 18 -l 18 -r 1200 -x 2245 -y 3421 -W 1471 -H 1842 -png 3580974.pdf edirne-9a
```

| Dayanak | Piksel (u, v) | OSM | Sapma (m) | Dışarıda (m) |
|---|---:|---|---:|---:|
| II. Bayezid Camii | 231, 377 | [relation/19652792](https://www.openstreetmap.org/relation/19652792) | 16,9 | 26,9 |
| Muradiye Külliyesi | 1052, 600 | [way/281702066](https://www.openstreetmap.org/way/281702066) | 16,7 | 44,0 |
| Hadrianopolis • Büyük Kule | 514, 848 | [way/609031025](https://www.openstreetmap.org/way/609031025) | 34,2 | 37,7 |
| Yeni Cami • Üç Şerefeli | 575, 817 | [way/211425199](https://www.openstreetmap.org/way/211425199) | 30,8 | 33,9 |
| Selimiye Camii | 809, 825 | [relation/3376582](https://www.openstreetmap.org/relation/3376582) | 19,9 | 25,2 |
| Ulucami • Eski Cami | 665, 925 | [way/211425197](https://www.openstreetmap.org/way/211425197) | 18,0 | 20,5 |
| Çelebi Mehmed Bedesteni | 629, 932 | [way/251671763](https://www.openstreetmap.org/way/251671763) | 23,1 | 26,1 |
| Dârülhadis | 347, 1236 | [way/302997393](https://www.openstreetmap.org/way/302997393) | 26,9 | 42,6 |
| Tunca Köprüsü | 558, 1426 | [way/89805437](https://www.openstreetmap.org/way/89805437) | 13,5 | 25,2 |
| II. Bayezid Köprüsü | 231, 449 | [way/170145207](https://www.openstreetmap.org/way/170145207) | 13,1 | 19,3 |
| Yalıngöz Köprüsü | 308, 540 | [way/170145208](https://www.openstreetmap.org/way/170145208) | 10,7 | 13,7 |

Kaleiçi’ni çevreleyen surun sırasıyla kuzeybatı, kuzeydoğu, güneydoğu ve güneybatı köşelerinde (230, 789), (516, 850), (510, 1229), (236, 1179) pikselleri okundu. Dörtgenin alan ağırlıklı merkezi u = 372,48 ve v = 1010,27 piksel olarak hesaplandı. Piksele yuvarlanmış (372, 1010) için dönüşüm 41,6748509° K, 26,5487920° D verir. İşaret önceki yaklaşık konumdan 40,2 m güneybatıya kaydı. Yerleşmenin içini temsil eder. Herhangi bir sur kapısını veya yapıyı bu noktaya yerleştirmedik.

Uyuma katılmayan [Yemiş Kapanı Hanı](https://www.openstreetmap.org/way/1053708144) için (725, 867) okununca güncel konuma göre 13,6 m fark çıktı. Saraçhane Köprüsü’nde (629, 377) ile oyundaki yaklaşık geçit arasında 14,3 m fark var. Kuzeyde saray alanındaki (690, 72) işaretinin Cihannümâ Kasrı ile eşliği daha belirsizdir. Bu okuma 47,3 m sapar. Bağımsız denetimler dönüşüm katsayılarına katılmadı.

## Selanik

Betül Özcan Balkır, [Selanik Örneğiyle Türk Şehir Gelişiminin Balkanlara Yansıması](https://doi.org/10.53838/ankarad.1735977), ANKARAD 6/11 (2025), s. 36, [PDF s. 22](https://dergipark.org.tr/tr/download/article-file/5027971#page=22), **Harita 5**. Kaynak, Nusret Çam’ın *Yunanistan’daki Türk Eserleri* (2000) kitabının 290. sayfasındaki planı yayımlar. Planın sokak örgüsü geç döneme aittir. XV. yüzyıl için [Bakirtzis’in incelemesi](https://www.lpth.gr/img/1407b4f3069e51ca7d6beb86270b88beBakirtzis%20Eng.pdf) ile şehir dosyasındaki sur ve liman kaynakları esas alınır.

Aşağıdaki kesit 1290 × 1390 pikseldir. Yapı simgelerinin merkezi, ad ve numara etiketlerinden ayrılarak okundu. Yedikule, Zincirli Kule ve Beyaz Kule’de sur köşeleri ve işaret konumları esas alındı. Günümüzdeki Beyaz Kule ve Paşa Hamamı ölçüm dayanağı olarak kullanıldı. İkisi de 1430 görünümüne bu işlemle eklenmedi.

```sh
pdftoppm -singlefile -f 22 -l 22 -r 430 -x 773 -y 1160 -W 1290 -H 1390 -png 5027971.pdf selanik-5
```

| Dayanak | Piksel (u, v) | OSM | Sapma (m) | Dışarıda (m) |
|---|---:|---|---:|---:|
| Yedikule • Heptapyrgion | 1057, 68 | [way/978511541](https://www.openstreetmap.org/way/978511541) | 16,7 | 28,3 |
| Rotunda Kilisesi | 1042, 887 | [way/59559434](https://www.openstreetmap.org/way/59559434) | 25,1 | 30,7 |
| Selânik Ayasofyası | 816, 1062 | [way/27715355](https://www.openstreetmap.org/way/27715355) | 19,4 | 23,5 |
| Aziz Dimitrios Bazilikası | 645, 722 | [way/27406327](https://www.openstreetmap.org/way/27406327) | 10,6 | 11,5 |
| Acheiropoietos Kilisesi | 781, 925 | [way/32624145](https://www.openstreetmap.org/way/32624145) | 16,8 | 18,9 |
| On İki Havari Kilisesi | 90, 775 | [way/135978038](https://www.openstreetmap.org/way/135978038) | 12,4 | 18,3 |
| Beyaz Kule | 1131, 1348 | [way/730026417](https://www.openstreetmap.org/way/730026417) | 41,9 | 86,6 |
| Zincirli Kule | 1086, 307 | [way/19804199](https://www.openstreetmap.org/way/19804199) | 12,8 | 17,4 |
| Bakırcılar Kilisesi • Panagia Chalkeon | 544, 935 | [way/50445383](https://www.openstreetmap.org/way/50445383) | 10,5 | 12,0 |
| Vlatadon Manastırı | 820, 388 | [way/161672219](https://www.openstreetmap.org/way/161672219) | 4,7 | 5,5 |
| Azize Katerina Kilisesi | 357, 580 | [way/158751906](https://www.openstreetmap.org/way/158751906) | 9,7 | 11,7 |
| İlyas Kilisesi | 609, 590 | [way/135421336](https://www.openstreetmap.org/way/135421336) | 5,6 | 6,2 |
| Latomou Manastırı | 731, 451 | [way/161682834](https://www.openstreetmap.org/way/161682834) | 3,9 | 4,4 |
| Paşa Hamamı | 104, 840 | [way/556445767](https://www.openstreetmap.org/way/556445767) | 4,0 | 5,9 |

Dönüşüme katılmayan [Anna Kapısı](https://www.openstreetmap.org/node/1737019277) için iç surun birleştiği (1033, 290) noktası 21,5 m, [Bey Hamamı](https://www.openstreetmap.org/way/32339051) için (643, 955) noktası 15,3 m fark verdi. Planın güneydoğu kenarındaki Beyaz Kule dışarıda bırakıldığında hata 86,6 m’ye çıkar. Kayıp geçitlerde çağdaş yolun suru kestiği yerler bağımsız bir arkeolojik bulgu sağlamaz. Bu nedenle Selanik’te `registration.points` boş bırakıldı.

## Yeniden denetleme

Depo kökünde `node Varliklar/Tarih/dogrula.mjs` kayıtların dayanaklarını ve karesel ortalama hatalarını yeniden hesaplar. [Eşleme kodundaki](../esleme.mjs) `checkPlan` ayrıca bütün noktaları sırayla dışarıda bırakır. Basılı sayfa ve PDF sayfası farklı olduğundan her ikisi de kayıtlıdır.
