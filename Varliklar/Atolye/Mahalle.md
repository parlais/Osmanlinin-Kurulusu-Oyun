# Görev alanının dışındaki mahalleler

[Yerleştirme kodu](mahalle.mjs) 64 × 52 metrelik görev alanının çevresinde, yürünecek yolları ve suyu açık bırakan yerler arar. [Ana sahnedeki yapılar](../Plan/Sahne-Anitlari.md) ilk dayanaklardır. Sekiz coğrafyada 15 sahne için kenar seçimi ayrı yapılır.

**Yön ve mesafe.** Tarihî çevrede 14 yerin yönü bir başka atlas kaydına göre denetlenir. Örneğin Çifte Minareli Medrese, Sivas’ta Şifâiye’nin batısında kalır. Binalar görev alanına sığdırıldığından aralarındaki mesafe ve cephe açıları değişebilir. Coğrafi konum, tarih aralığı ve belirsizlikler [şehir kayıtlarındadır](../Tarih/Sehirler/).

**Evler ve bitki örtüsü.** Araştırmanın gösterdiği yerleşme yönüne birkaç ev, ambar veya bahçe konur. Bu evlerin sayısı, planı ve malzemesi temsili. Her savaş sahasının dört tarafını evlerle kaplamak yerine, bilinen yerleşmeye bakan kesimde küçük kümeler kullanılır. Mobilde arazi ve ağaç sayısı değiştiği için boş parseller farklı olabilir.

| Görev | Çevrede görülen yer | Tarihî dayanak |
| --- | --- | --- |
| [Yenişehir](../Tarih/Sehirler/yenisehir.json) · 1302, 1481 | İlk merkezde evler ve çadırlar bir arada. 1481’de Orhan Gazi Camii, Bursa yolu üzerindeki zâviyenin güneydoğusuna düşer. | [Karakaya, Postinpuş Baba Zâviyesi](https://islamansiklopedisi.org.tr/postinpus-baba-zaviyesi) |
| [Kütahya](../Tarih/Sehirler/kutahya.json) · 1381, 1511 | Evler doğu eteğine yerleşir. 1381’de henüz bulunmayan Yıldırım Bayezid Ulucamii, 1511’de II. Yâkub Bey İmareti’nin güneydoğusunda görünür. | [Kolay, Kütahya’nın gelişimi](https://dergipark.org.tr/en/download/article-file/2412710) |
| [Manisa](../Tarih/Sehirler/manisa.json) · 1390, 1451 | Saruhan yerleşmesinde bahçe ve evler bulunur. 1451’de Şehzadeler Sarayı’ndan güneye bakıldığında Ulucami ve Sandıkkale görülür. | [Gündüz Küskü, Saruhanlı döneminde kent kurgusu](https://dergipark.org.tr/en/download/article-file/783168) |
| [Sivas](../Tarih/Sehirler/sivas.json) · 1398, 1400, 1514 | 1398’de Çifte Minare’nin doğusunda Şifâiye, 1400’de Şifâiye’nin çevresinde Çifte Minare, Burûciye ve Ulucami yer alır. 1514’te Burûciye’nin güneyinde onarılan kale ve Gökmedrese görünür. | [Akbulut, şekil 2](https://dergipark.org.tr/en/download/article-file/49834) ve [plan denetimi](../Tarih/Esleme/Anadolu.md) |
| [Niğbolu](../Tarih/Sehirler/nigbolu.json) · 1396 | Sarp tepedeki kalenin bütününü batı yönünde görmek mümkündür. Kale önündeki çatışma alanı ve oyuncunun teslimat yaptığı iç kale korunur. Turnu karşı kıyıdaki ayrı bir tahkimattır. | [Kiel, Niğbolu](https://islamansiklopedisi.org.tr/nigbolu) |
| [Kosova](../Tarih/Sehirler/kosova.json) · 1389, 1448 | Üç görevde küçük bir ev kümesi Priştine yönündedir. Lab’ın aşağı kesimindeki sulak araziyi kuzeybatıdaki sazlar gösterir. 1389’daki iki görevden divanda sazlık ana alandadır. Suyun her iki savaş sırasındaki yayılımı belirsiz. | [Lab vadisinde 1448 sahasının yorumu](https://honvedelem.hu/hirek/the-last-offensive-the-battle-of-kosovo-18-19-october-1448-1448.html) |
| [Varna](../Tarih/Sehirler/varna.json) · 1444 | İki Trak höyüğü aynı bitkili modeli kullanır. İkincisi birincinin güneybatısında, evler Varna yolu tarafındadır. Bugünkü anıt mezar ve park bu kesitte yer almaz. | [Varna Muharebesi Park Müzesi](https://varnenchikmuseum.com/en/exhibitions/park) |
| [Mohaç](../Tarih/Sehirler/mohac.json) · 1526 | Yerleşme kuzeydoğuda, Mohaç yönünde görülür. Güneybatıdaki Nagymajsa Kilisesi görev alanında kalır. Tartışmalı Földvár için bir köy kurulmaz. | [XVI. yüzyılda Mohaç Ovası’nın yerleşme ve yol ağı](https://arpad.abtk.hu/en/articles/magyar-ostorteneti-temacsoport/a-mohacsi-sik-termeszetfoldrajzi-adottsagai-telepules-es-uthalozata-a-16-szazadban) |

## Kontrol

Depo kökünde `node Varliklar/Atolye/mahalle_test.mjs` tüm sahneleri masaüstü ve mobil ölçekte açar. Tek bir grubu denemek için komuta sahne kimlikleri eklenebilir.

Her modelin merkezinde, kenar ortalarında ve köşelerinde dokuz arazi örneği alınır. Karadaki taban, yola en az 0,35 m ve suya en az 0,33 m uzak kalır. Dokuz örneğin kot farkı en çok 0,235 m olabilir. Yer yetmezse aynı kenarda daha küçük bir ölçek denenir. Sınırlar ve aralıklar oyun alanına aittir.

Doğrulayıcı, işaretlerin geçerli olduğu yılı ve WGS84 koordinatlarını atlas dosyalarından okur. Tarihî yerin dayanağına göre yönü oyun sahnesindeki vektörle karşılaştırılır. İki vektör arasındaki açı 37 derecenin altında kalır. Bu eşik, manzaranın yönünü denetlemek için seçildi.
