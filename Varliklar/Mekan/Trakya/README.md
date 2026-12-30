# Selanik, Edirne, Gelibolu, Filibe ve Trabzon

Dört özgün Codex paftası 24 Three.js modeli için görsel dayanak oluşturur. [İstemler](istemler.json) ile [T01](Referanslar/T01.png), [T02](Referanslar/T02.png), [T03](Referanslar/T03.png) ve [T04](Referanslar/T04.png) saklanır. Her satır soldan sağa doğru üç model içerir. Mimari ayrıntılarda tarihî tarifler ve planlar, renk ve malzemede çizimler ile [ortak mimari doku](../Referans/Doku.png) esas alındı.

[Model kataloğu](modeller.mjs) sabit tohumlu geometri üretir. Y yukarıya, yerel +Z ana yaklaşım yönüne bakar. Şehir maketinde birim metre, kuzey yönü −Z, doğu yönü +X’tir. Beş şehrin 26 yer kaydında iki model tekrar kullanılır. Bakırcılar Kilisesi fetih öncesi ve sonrası aynı gövdeyi korur. Lytaia ve Yeni Altın için aynı kapı tipi kullanılır.

## Haritadaki boyutlar

Tablo, her modelin göründüğü ilk tarih kesitinde [makete uygulanan](../../Tarih/Maket/konum.mjs) yerel genişlik, derinlik ve yüksekliği metre cinsinden gösterir. Değerler onda bir metreye yuvarlandı. Yedi modelde **Yayın** yönteminin dayanağı yazılı ölçüdür. Altı modelde **İz** yönteminin dayanağı günümüzdeki yapı izini çevreleyen dikdörtgenin uzun kenarıdır. Diğer 11 modelde **Temsil** yöntemiyle oyun için yaklaşık boyutlar belirlendi. [Ölçek kuralları](olcek.mjs) kısa kenarı ve sanatsal yükseklik sınırını da içerir. Özellikle yükseklikler, iskeleler, burçlar, kayıp bölümler ve saçak payları yorum içerir.

| Pafta ve sıra | Model | Yapı | Maket ölçüsü (m) | Yöntem | Üçgen |
|---|---|---|---:|---|---:|
| T01 · 1 | `thess-acheiro` | Selanik · Acheiropoietos Bazilikası | 30,8 × 51,9 × 22 | Yayın | 8.439 |
| T01 · 2 | `thess-chalkeon` | Selanik · Bakırcılar Kilisesi | 14 × 18,9 × 14,1 | İz | 13.277 |
| T01 · 3 | `thess-orphanos` | Selanik · Aziz Nikolaos Orfanos Kilisesi | 12 × 13,7 × 5,5 | İz | 4.621 |
| T01 · 4 | `thess-vlatadon` | Selanik · Vlatadon Ana Kilisesi | 17 × 17,1 × 14 | İz | 9.737 |
| T01 · 5 | `thess-bath` | Selanik · Yukarı Kent Hamamı | 12,5 × 17 × 7 | Yayın | 5.396 |
| T01 · 6 | `thess-eskicuma` | Selanik · Eskicuma Camii | 30,8 × 51,9 × 21,1 | Yayın | 8.415 |
| T02 · 1 | `thess-anna-gate` | Selanik · Anna Paleologina Kapısı | 15 × 5 × 7,2 | Temsil | 1.816 |
| T02 · 2 | `thess-golden-gate` | Selanik · Vardar Kapısı | 24 × 9 × 11,8 | Temsil | 2.668 |
| T02 · 3 | `thess-east-gate` | Selanik · Kalamaria Kapısı | 26 × 14 × 15,8 | Temsil | 6.288 |
| T02 · 4 | `thess-upper-gate` | Selanik · Üst Cadde Kapıları | 19 × 10 × 12 | Temsil | 4.186 |
| T02 · 5 | `thess-sea-tower` | Selanik · Deniz Suru Köşe Kulesi | 27 × 27 × 19 | Temsil | 3.296 |
| T02 · 6 | `thess-mole-port` | Selanik · Tseremboulon Mendireği | 14 × 63 × 4 | Temsil | 3.916 |
| T03 · 1 | `edirne-first-site` | Edirne · İlk Sarayın İnşaatı | 110 × 125 × 17 | Temsil | 4.136 |
| T03 · 2 | `edirne-old-site` | Edirne · Eski Cami İnşaatı | 49,5 × 49,5 × 18,9 | Yayın | 9.918 |
| T03 · 3 | `edirne-sahmelek` | Edirne · Şah Melek Paşa Mescidi | 11 × 13,6 × 15,1 | İz | 5.750 |
| T03 · 4 | `edirne-beylerbeyi` | Edirne · Beylerbeyi Camii | 24 × 26 × 23,6 | İz | 8.555 |
| T03 · 5 | `edirne-hadis` | Edirne · Dârülhadis Camii | 19 × 21,8 × 19 | İz | 7.078 |
| T03 · 6 | `edirne-three-site` | Edirne · Üç Şerefeli Camii İnşaatı | 60,7 × 59,4 × 39 | Yayın | 14.436 |
| T04 · 1 | `edirne-topkapi` | Edirne · Topkapı Hamamı | 26 × 28 × 9,6 | Temsil | 8.260 |
| T04 · 2 | `gelibolu-azeb` | Gelibolu · Azebler Namazgâhı | 10 × 12,5 × 5,6 | Yayın | 5.086 |
| T04 · 3 | `plovdiv-nebet-ruin` | Filibe · Nebet Tepe Kalıntıları | 118 × 94 × 13 | Temsil | 6.314 |
| T04 · 4 | `plovdiv-bridge` | Filibe · Lala Şâhin Köprüsü Güney Başı | 7 × 36 × 6 | Temsil | 3.364 |
| T04 · 5 | `plovdiv-bazaar` | Filibe · Muradiye Çarşısı | 27 × 33 × 9 | Temsil | 12.228 |
| T04 · 6 | `trabzon-atik` | Trabzon · Câmi-i Atîk | 17 × 42 × 26 | Yayın | 11.002 |

## Tarihî yorumlar

### [Selanik](../../Tarih/Sehirler/selanik.json)

- [Acheiropoietos](https://religiondatabase.org/browse/1460) için ahşap örtülü üç nef ve yan galeriler, [Eskicuma](https://islamansiklopedisi.org.tr/eskicuma-camii) için aynı yapının 1430’daki ilk kullanımı gösterildi. Fetihte giriş ve çatı simgesi değişir. Sonraki minareyi bu evreye taşımadık.
- [Bakırcılar](http://www.exploringbyzantium.gr/EKBMM/Page?id=51&lang=en&name=monument&sub=664&sub2=337) için üç kubbe ve iki katlı narteks, [Orfanos](https://religiondatabase.org/browse/2218) için ahşap örtülü çevre koridoru, [Vlatadon](https://www.thebyzantinelegacy.com/blatadon-thessaloniki) için altı pencereli sekizgen kasnak kullanıldı. Bakırcılar’ın işlev değişikliğinin tam günü belirsiz olduğu için iki evrede de dışarıda ayırt edici bir dinî simge bulunmaz.
- [Yukarı Kent hamamı](http://odysseus.culture.gr/h/2/eh251.jsp?obj_id=28384) batıdan doğuya sıralı bölümler, sıcaklığın güney hücresinde basık kubbe ve doğuda külhanla yorumlandı.
- [Kent kapıları](https://thessaloniki.gr/wp-content/uploads/2017/06/Thessalonikigr_eng.pdf) için ana yol aksları korundu. [Anna Kapısı](https://www.info-neapolis-sykeon.gr/project/gates-inscription-of-anna-paleologina) dar bir yaya geçididir. Diğer kapıların kayıp üst örtüleri ve yandaki kulelerin sayısı temsilîdir. [Liman bölgesinde](https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/GreeceContinental/Thessaloniki-Leivadioti2024.pdf) deniz surunun eski köşe kulesinin planı ve Tseremboulon’un ahşap yanaşma yüzü yaklaşık gösterildi. Bugünkü Beyaz Kule 1430 sahnesinde yer almaz.

### [Edirne](../../Tarih/Sehirler/edirne.json)

- [Massaio planının karşılaştırmalı incelemesi](https://belleten.gov.tr/tam-metin/3747/tur) yerleşime dayanak sağlar. Yeri yaklaşık olan ilk saray 1365’te temel ve iki açık ahşap iskeletle gösterilir. [Eski Cami](https://mcid.mcah.columbia.edu/work/w0001584) için dört iç paye ve dokuz kubbe gözü, [Üç Şerefeli](https://islamansiklopedisi.org.tr/uc-serefeli-cami-ve-kulliyesi) için büyük merkez kubbesi ve revaklı avlu kullanıldı. 1413 ve 1446’daki bitmiş kubbelerin sayısı, minarelerin yapım sırası ve ahşap iskeleler temsildir.
- [Şah Melek](https://islamansiklopedisi.org.tr/sah-melek-camii) doğu cephesinin kuzey ucunda taçkapı, iki aynalı tonoz ve ana kubbe taşır. İlk minarenin yeri kesin değildir. [Beylerbeyi](https://islamansiklopedisi.org.tr/beylerbeyi-camii-ve-kulliyesi--edirne) için iki tabhane, aydınlık feneri ve üç yüzlü mihrap çıkması ayırt edicidir. [Dârülhadis](https://islamansiklopedisi.org.tr/darulhadis-kulliyesi) çok değiştiğinden tek kubbeli yapı ve tonozlu girişin 1435 yorumu yaklaşık kabul edilmelidir.
- [Topkapı Hamamı](http://etd.lib.metu.edu.tr/upload/12621950/index.pdf) için 3.7. bölüm ve 126 numaralı plan kullanıldı. Araştırmadaki 28 × 13 m yalnız ayakta kalan bölümü kapsar. Çifte hamamın soyunmalıkları, ahşap cepheleri ve yıkılan külhan yaklaşık modellendi.

### Diğer kentler

- [Gelibolu](../../Tarih/Sehirler/gelibolu.json) için [Azebler Namazgâhı](https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Btr%3BMon01%3B21%3Btr) 1407’den itibaren görünür. Açık mermer sofa, pencereli kıble duvarı ve beş yüzlü mihrap kullanıldı. Güneydoğudaki minber sadedir. Güneybatıdaki minberin dört destekli örtüsü bulunur. Kıble doğrultusu verilen konum ile Kâbe arasındaki büyük dairenin başlangıç açısına göre yaklaşık hesaplandı.
- [Filibe](../../Tarih/Sehirler/filibe.json) için Nebet Tepe’nin 1411 sonrasındaki yıkık evresi, Meriç üzerindeki Lala Şâhin Köprüsü’nün yalnız güney başı ve Muradiye çarşısından bir sokak kesiti yorumlandı. Köprü ayaklarının aralıkları, hasarın dağılımı ve örnek dükkân sıraları temsilîdir.
- [Trabzon](../../Tarih/Sehirler/trabzon.json) için [Ortahisar](https://islamansiklopedisi.org.tr/ortahisar-camii) katedralinin ana kütlesi, üç apsisi ve çift katlı narteksi 1461’in fetih sonrası görünümüne aktarıldı. [KTÜ kataloğundaki](https://sanalkent.ktu.edu.tr/index.php?by=list&id=61.13.61.33) yaklaşık boyutlar iki evrede de kullanıldı. Minare bu erken evreye eklenmedi.

## Doğrulama

Depo kökünden `node Varliklar/Mekan/Trakya/dogrula.mjs` komutu paftaları, atlaslı ve düz renkli ağların eşliğini, dokuyu, normalleri, üçgenleri, ölçekleri ve tarih geçişlerini denetler. 75 ışın kapıları, kubbeleri, şantiye avlularını, namazgâhı, köprüyü ve çarşı yolunu sınar. 24 model toplam 168.182 üçgendir. Her model en çok iki geometri grubuna ve 14.436 üçgene sahiptir.
