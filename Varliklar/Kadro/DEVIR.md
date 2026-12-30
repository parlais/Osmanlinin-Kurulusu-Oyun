# Kadro

Yedi Codex paftası 36 görevli ve altı isimsiz figürün çizimlerini içerir. Her çizim için ayrı bir statik Three.js modeli kuruldu. İlk altı pafta [görevli listesinin](../../Kaynak/plan/kadro.txt) sırasını izler. Tarihî kişilerin yüzleri ve giysileri sanatsal yorumdur. Hükümdarların çizimleri ve modelleri bu çalışmanın dışındadır.

## Tripo kadrosu

[Tekil çizimler](Tekil/) ile 41 yeni Studio modeli üretildi. K01–K06 altı birimi, K07–K42 ise adlarıyla anılan tarihî ve kurgusal kişileri izler. K32 sırasında Ali Usta'nın önceki [Studio modeli](../Tripo/Model/ali.glb) kullanıldı. Yeniden kredi harcanmadı. Yeni tekil görsellerin [istemleri](Tekil/istemler.json) ve [aktarım kayıtları](../Tripo/uretim.json) ayrı tutulur.

[Kadro kataloğunda](../../index.html#tripo-kadro) bir kayıttan çizime ve oyun ölçeğindeki GLB'ye ulaşabilirsin. [Nilüfer Hatun](../Sehirler.html#a=nilufer) örneğinde **Sahnede bul** seçeneği figürün bulunduğu konuma götürür. **Hafif** seçeneği aşağıdaki paftalarla hazırlanan yerel modeli açar. Hükümdarların [yeni yaş çizimleri](../Hanedan/README.md) bu listenin dışındadır.

[Seçkideki](../Tripo/Secim.html#K35) 42 karakterin hepsi yerleşimlere bağlandı. Eleni Bursa’da tezgâhın yanında, Yusuf İzmit’te kıyıda, Marko Edirne’de, Zehra ortak defter sahnesinde görülebilir. Ester Bosna’da, Niko tersanede, Meryem İstanbul depreminde, Hasan Süleymaniye inşaatındadır. Bu kişilerle ilgili görünüşler sanatsal yorumdur.

Çizmeden yere kadar ölçülen taban açıklığını [temas denetimi](../Tripo/temas_test.mjs) sınar. Tekil modellerde eşik 1 mm, sahnedeki eğimli zeminde 6 mm. Ayakkabı hizası düzeltilirken özgün yüz normalleri korunur.

[Hareket atölyesinde](../Hareketler.html) 42 Tripo karakterinin her biri için bekleme, yürüme, koşma ve bir jest bulunur. [Hareketli GLB’ler](../Hareket/GLB) ile [iskelet ve kaynak kayıtları](../Hareket/README.md) ayrı tutulur. Aşağıdaki paftalardan üretilen hafif yerel modeller durağandır.

## Yerel modellerin paftaları ve üç açıdan kontrol

Her satırdaki iki bağlantıda da kişiler aynı sırada soldan sağa okunur. Kontrol görsellerinde ilk sıra önden, ikinci sıra yandan, son sıra arkadan görünümü gösterir. Görseller Chromium üzerinde Three.js ve WebGL ile kaynak modellerden alındı.

| Özgün çizim | Model kontrolü | Soldan sağa |
|---|---|---|
| [01](Referanslar/Kadro-01.png) | [01](Kontrol/01.jpg) | Köse Mihal, Akça Koca, Konuralp, Nilüfer Hatun, Dâvûd-i Kayserî, Süleyman Paşa |
| [02](Referanslar/Kadro-02.png) | [02](Kontrol/02.jpg) | Lala Şahin Paşa, Evrenos Bey, Timurtaş Paşa, Çandarlı Ali Paşa, Bayezid Paşa, Hacı İvaz Paşa |
| [03](Referanslar/Kadro-03.png) | [03](Kontrol/03.jpg) | Turahan Bey, Çandarlı Halil Paşa, Zağanos Paşa, Ali Kuşçu, Gedik Ahmed Paşa, Kemal Reis |
| [04](Referanslar/Kadro-04.png) | [04](Kontrol/04.jpg) | Pîrî Reis, Hadım Sinan Paşa, İdrîs-i Bitlisî, Barbaros Hayreddin Paşa, Hürrem Sultan, Mimar Sinan |
| [05](Referanslar/Kadro-05.png) | [05](Kontrol/05.jpg) | Ayşe Hatun, Ali Usta, Selma Ana, Kervancı Sinan, Eleni Usta, Yusuf Reis |
| [06](Referanslar/Kadro-06.png) | [06](Kontrol/06.jpg) | Marko Usta, Zehra, Ester, Niko, Meryem, Hasan |
| [07](Referanslar/Kadro-07.png) | [07](Kontrol/07.jpg) | Okçu, muhafız, hamal, öğrenci, çiftçi, denizci |

## Kullanım

```js
import * as T from 'three';
import {personIds, personSheet, setPersonArt, createPerson} from './modeller.mjs';

const id = personIds[15]; // Ali Kuşçu
const n = personSheet(id);
const image = new Image();
image.src = new URL('./Referanslar/Kadro-0' + n + '.png', import.meta.url).href;
await image.decode();
setPersonArt(n, image);
const model = createPerson(T, id);
scene.add(model);
```

- `personSheet(id)` pafta numarasını 1–7 arasında verir. `setPersonArt` bir HTMLImageElement veya dört kanallı, sıkıştırması açılmış `{width, height, data}` nesnesi alır. Aynı pafta altı kişiye yeter. Belleği boşaltmak için `setPersonArt(n, null)` kullanılır.
- `createPerson(T, id)` metre cinsinden bir `T.Group` verir. Y yukarı, +Z öne bakar. Silahlar ve taşınan eşyalar dahil sınır kutusunun taban merkezi orijindedir. Sahneye aynı modelden birden fazla eklemek için `model.clone(true)` geometri ve malzemeleri paylaşır.
- Pafta yüklenince 1024 × 1024 sRGB doku üretilir. `model.userData` alanları `kimlik`, `pafta`, `sutun` ve `dokulu` değerlerini taşır. `sutun` soldan 1 ile başlar. Pafta yüklenmezse renkli, sade yüzlü bir model döner. Görsel karşılaştırma ve GLB aktarımı için `dokulu` değeri doğru olmalıdır.

## Modelleme ve sınırlar

[Ölçü tablosu](kadro.mjs) yüz, başlık, omuz, bel, etek ve ayak konumlarını tutar. [Duruş tablosu](durus.mjs) dirsek, kavrama ve giysi ölçülerini tamamlar. [Baş](bas.mjs), [giysi ve bacaklar](giysi.mjs), [kollar ve eller](kollar.mjs), [askerî teçhizat](techizat.mjs) ve [meslek araçları](gunluk.mjs) aynı ölçü sistemini kullanır. [Doku ve geometri modülü](dokum.mjs) pafta piksellerini metreye çevirir, yüzeyleri ve malzemeleri birleştirir.

Çizimler önden görünüş sağlar. Yan ve arka kısımlar aynı giysiden seçilen örnekler ve modellenmiş kıvrımlarla tamamlandı. Bu kısımlardaki desenler ve eller, önden çizime göre daha sadedir. Modellerin iskeleti ve animasyonu yoktur.

42 modelin kimlikleri, pafta sıraları, taban merkezleri, sonlu geometri değerleri, yüzey normalleri, üçgen sayıları ve kapladıkları alan [varlık planına](../Plan/plan.json) göre denetlendi. Dokulu 36 görevli 8.236–11.506 üçgen, altı isimsiz figür 3.988–5.552 üçgen kullanır. GLB dışa aktarımı ve dosya boyutu denetimi Atölye aşamasındadır.
