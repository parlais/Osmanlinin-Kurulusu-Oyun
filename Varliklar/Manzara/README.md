# Bölüm manzaraları

[Yerleşim atlası](../Plan/Yerlesim.html) · [3B gezgin](../Sehirler.html) · [Sahne dizini](eslestirme.json) · [Üretim istemleri](Istemler/)

Codex’in görsel üretimiyle hazırlanan 20 özgün PNG pafta, 120 bölümün her birine ayrı bir çevre çizimi verir. Atlasın bölüm kartındaki küçük resme dokunarak çizimi büyütebilir, tüm paftayı açabilir veya aynı yeri 3B gezginde inceleyebilirsin. Söğüt’teki dere geçidi, Dimbos’un dar sırtı, Bursa’nın iaşe hattı, Pelekanon kıyısı, İznik kapısı ve İzmit limanı ilk üç paftadadır.

Bunlar oyunun ışığı, bitki örtüsü, dönemi ve görevlerine göre yorumlanmış suluboya ve guaj sahneleridir. Kamera açıları ve uzaklıklar resmin kompozisyonuna göre değişir. Tam konumları ve görev hedeflerini [taktik yerleşimde](../Plan/yerlesim.json), tarih ve coğrafya bağlantılarını [şehir araştırmasında](../Tarih/Sehirler/) izle. 1326 Bursa’sında sonraki külliyeler yer almaz. İstanbul kuşatmalarında Ayasofya minaresiz görünür. Süleymaniye’nin şantiyesi ve tamamlanmış cami ayrı resimlerdedir.

## Pafta dizini

Her paftada **iki sütun ve üç satır** bulunur. Sol üstten başlayıp satır boyunca sağa ilerle. Hücreler üst sırada 1 ve 2, ortada 3 ve 4, altta 5 ve 6’dır. Sıra [üretim planındaki](../Plan/plan.json) `missions` dizisini izler. Fetret geçişi S08 ve S09 arasında yer alır.

| Pafta | Bölüm aralığı | Altı yer, hücre sırasıyla |
| --- | --- | --- |
| [S01](Referanslar/S01.png) | 1.01 – 1.06 | Söğüt · Yaylak yolu · Karacahisar · Söğüt pazarı · Uç köprüsü · Bilecik |
| [S02](Referanslar/S02.png) | 1.07 – 1.12 | Yenişehir · İznik Gölü · Bafeus · Dimbos · Sakarya · Bursa önleri |
| [S03](Referanslar/S03.png) | 2.01 – 2.06 | Bursa · Bursa çarşısı · Pelekanon · İznik · İznik Medresesi · İzmit |
| [S04](Referanslar/S04.png) | 2.07 – 2.12 | Karesi kıyıları · Çanakkale Boğazı · Karşı kıyı · Çimpe · Gelibolu · Trakya |
| [S05](Referanslar/S05.png) | 3.01 – 3.06 | Anadolu ve Rumeli · Edirne · Filibe · Rumeli · Çirmen · Anadolu |
| [S06](Referanslar/S06.png) | 3.07 – 3.12 | Kütahya · Hamid yöresi · Sofya yolu · Karaman · Balkan yolu · Kosova |
| [S07](Referanslar/S07.png) | 4.01 – 4.06 | Kosova ordugâhı · Batı Anadolu · İstanbul Boğazı · Tuna · Niğbolu · Konya |
| [S08](Referanslar/S08.png) | 4.07 – F.02 | Sivas ve Amasya · Doğu menzili · Çubuk · Ankara · Amasya yolu · Bursa ve Edirne |
| [S09](Referanslar/S09.png) | F.03 – 5.05 | Çamurlu · Ortak idare · Bursa · Karaman sınırı · Ege · Gelibolu |
| [S10](Referanslar/S10.png) | 5.06 – 6.03 | Rumeli · Bursa · Edirne yolu · Bursa · Boğaz · İstanbul |
| [S11](Referanslar/S11.png) | 6.04 – 6.09 | Anadolu · Selanik · Tuna · Balkan geçitleri · Edirne · Varna |
| [S12](Referanslar/S12.png) | 6.10 – 7.03 | Edirne · Kosova · Edirne ve Manisa · Edirne · Rumeli Hisarı · İstanbul yolu |
| [S13](Referanslar/S13.png) | 7.04 – 7.09 | Haliç · İstanbul · İstanbul · Belgrad · Mora · Trabzon |
| [S14](Referanslar/S14.png) | 7.10 – 7.15 | Bosna · Eğriboz · Otlukbeli · Kefe · İstanbul · Otranto |
| [S15](Referanslar/S15.png) | 8.01 – 8.06 | Yenişehir · Rodos · Kili ve Akkirman · Çukurova · Tersane · Modon ve Koron |
| [S16](Referanslar/S16.png) | 8.07 – 9.02 | Ege kıyıları · İstanbul · Anadolu · İstanbul · İstanbul · Doğu yolu |
| [S17](Referanslar/S17.png) | 9.03 – 9.08 | Çaldıran · Turnadağ · Mercidâbık · Sina · Ridâniye · Kahire |
| [S18](Referanslar/S18.png) | 10.01 – 10.06 | İstanbul · Belgrad · Rodos · Mohaç · Viyana · İstanbul tersanesi |
| [S19](Referanslar/S19.png) | 10.07 – 10.12 | Irakeyn · Preveze · Budin · Estergon · İstanbul · Süleymaniye |
| [S20](Referanslar/S20.png) | 10.13 – 10.18 | Doğu menzili · Amasya · Süleymaniye · Malta · Zigetvar · İstanbul |

## Oyun bağlantısı

[eslestirme.json](eslestirme.json) içindeki `sheets` bölümünde görselin ve üretim isteminin depo köküne göre yolları, piksel ölçüleri, dosya boyutu ve SHA-256 özeti bulunur. `scenes` her sahneye bir bölüm, yer, saat, bitki örtüsü, pafta ve hücre atar. `slot`, `column` ve `row` değerleri 1’den başlar. Doğrudan oyun planı üzerinde çalışırken `missions[].landscape` yol ve sıra bilgisini sağlar.

Tarayıcıda tek hücreyi göstermek için genişliği yüksekliğinin yaklaşık 1,8 katı bir alan seç. Özgün paftayı arka plana yükleyip iki sütun ve üç satıra ölçekle. İnce fırça izleri komşu hücreye taşabildiğinden atlas kenarlarda küçük bir iç pay bırakır. Dosyalara kırpma veya başka bir düzenleme uygulanmadı.

## Teslim kontrolü

Depo kökünde Python 3 ile çalıştır.

```sh
python3 Varliklar/Manzara/dogrula.py
```

Bu denetim PNG başlıklarını, CRC değerlerini, boyutları, aynı dosyanın yinelenip yinelenmediğini, istemlerdeki altı konum satırını ve 120 bölümün pafta eşleşmesini kontrol eder. Çizimin tarihî yorumu ile hücre sınırları ayrıca gözle incelenir. Görsel veya bölüm planı değiştiğinde dizini yeniden oluşturup doğrula.

```sh
python3 Varliklar/Manzara/dogrula.py --uret
python3 Varliklar/Manzara/dogrula.py
```

`--kismi` seçeneği yalnızca üretim sürerken eksik paftaları saymak içindir.
