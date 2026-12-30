# Çizim geçmişi

Bu arşivde 39 özgün Codex PNG dosyası var. Toplam 82,68 MB. Modelleme için seçilen 294 çizim [HD kadroda](../../Varliklar/Kadro-HD/README.md) saklanıyor. Buradaki ilk çizimlerde giysi, el ve yön gibi ayrıntılar sonraki sürümlerden farklı olabilir. Normal kurulum ve oyun bu arşivi kullanmaz.

## Nasıl açılır?

Kurulu bir depoda yalnız bu klasörü indirmek için depo kökünden çalıştır.

```sh
git lfs pull --include="Aktarim/Eskizler/**" --exclude=""
```

Oyunu da kuracaksan `python3 devam.py --hazirla --eskizler` komutunu kullan. İndirdiğin kaynaklarla çizimleri çevrimdışı doğrulamak için `python3 devam.py --kontrol --eskizler` çalıştır. [Kurulum kılavuzunda](../../BASLA.md) disk alanı ve bağımlılıklar açıklanıyor.

## Üretim kaydına bağlı 28 çizim

Her karakterin adından `istemler.json` kaydına ulaşabilirsin. Çizimler, ilgili görünümün `origin` geçmişindeki SHA-256 değerlerine göre eşleştirildi. Aynı açıdaki 1 numaralı resim ilk çalışmayı, 2 numaralı resim ara düzeltmeyi gösterir. Sağ ve sol karakterin yönleridir.

| Kayıt | Önceki çizimler | Seçilenler |
| --- | --- | --- |
| [K18 · Hacı İvaz Paşa](../../Varliklar/Kadro-HD/K18/istemler.json) | [Ön 1](K18/On-01.png) · [Sol 1](K18/Sol-01.png) · [Arka 1](K18/Arka-01.png) · [Arka 2](K18/Arka-02.png) | [Son açılar](../../Varliklar/Kadro-HD/K18/Codex/) |
| [K19 · Turahan Bey](../../Varliklar/Kadro-HD/K19/istemler.json) | [Ön 1](K19/On-01.png) · [Arka 1](K19/Arka-01.png) · [Arka 2](K19/Arka-02.png) | [Son açılar](../../Varliklar/Kadro-HD/K19/Codex/) |
| [K20 · Çandarlı Halil Paşa](../../Varliklar/Kadro-HD/K20/istemler.json) | [Ön 1](K20/On-01.png) · [Arka 1](K20/Arka-01.png) · [Arka 2](K20/Arka-02.png) | [Son açılar](../../Varliklar/Kadro-HD/K20/Codex/) |
| [K21 · Zağanos Paşa](../../Varliklar/Kadro-HD/K21/istemler.json) | [Ön 1](K21/On-01.png) · [Arka 1](K21/Arka-01.png) · [Arka 2](K21/Arka-02.png) · [Yüz profili 1](K21/Yuz-Profil-01.png) | [Son açılar](../../Varliklar/Kadro-HD/K21/Codex/) |
| [K22 · Ali Kuşçu](../../Varliklar/Kadro-HD/K22/istemler.json) | [Ön 1](K22/On-01.png) · [Arka 1](K22/Arka-01.png) · [Arka 2](K22/Arka-02.png) | [Son açılar](../../Varliklar/Kadro-HD/K22/Codex/) |
| [K23 · Gedik Ahmed Paşa](../../Varliklar/Kadro-HD/K23/istemler.json) | [Ön 1](K23/On-01.png) · [Arka 1](K23/Arka-01.png) · [Arka 2](K23/Arka-02.png) · [Yüz profili 1](K23/Yuz-Profil-01.png) | [Son açılar](../../Varliklar/Kadro-HD/K23/Codex/) |
| [K24 · Kemal Reis](../../Varliklar/Kadro-HD/K24/istemler.json) | [Ön 1](K24/On-01.png) · [Arka 1](K24/Arka-01.png) · [Arka 2](K24/Arka-02.png) | [Son açılar](../../Varliklar/Kadro-HD/K24/Codex/) |
| [K25 · Pîrî Reis](../../Varliklar/Kadro-HD/K25/istemler.json) | [Ön 1](K25/On-01.png) · [Arka 1](K25/Arka-01.png) | [Son açılar](../../Varliklar/Kadro-HD/K25/Codex/) |
| [K27 · İdrîs-i Bitlisî](../../Varliklar/Kadro-HD/K27/istemler.json) | [Sağ 1](K27/Sag-01.png) | [Son açılar](../../Varliklar/Kadro-HD/K27/Codex/) |
| [K29 · Hürrem Sultan](../../Varliklar/Kadro-HD/K29/istemler.json) | [Arka 1](K29/Arka-01.png) | [Son açılar](../../Varliklar/Kadro-HD/K29/Codex/) |

## Diğer 11 çalışma

Bu denemelerin 42 kişilik kadrodaki üretim kayıtlarıyla doğrulanmış bir eşleşmesi yok. Dosya adları çizimde görülen öğeyi anlatır.

- [Yapı paftası](Diger/Yapi-pafta.png) ve [sebze tezgâhı](Diger/Sebze-tezgahi.png)
- [Mavi başörtülü kadın](Diger/Mavi-basortulu-kadin.png), kırmızı başlıklı erkek [ilk](Diger/Kirmizi-baslikli-erkek-01.png) ve [ikinci](Diger/Kirmizi-baslikli-erkek-02.png) çizim
- Arkadan [turuncu başörtüsü](Diger/Turuncu-basortusu-arka.png), [kırmızı zırh](Diger/Kirmizi-zirh-arka.png) ve [sarı zırh](Diger/Sari-zirh-arka.png)
- Arkadan [yeşil](Diger/Yesil-giysi-arka.png), [bordo](Diger/Bordo-giysi-arka.png) ve [mavi](Diger/Mavi-giysi-arka.png) giysi
