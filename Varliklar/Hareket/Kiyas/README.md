# Çizim ve Model

Karşılaştırma ekranı, 41 özgün PNG çizimini sabit Tripo modelleriyle yan yana açar. İlk karakter Ayşe Hatun’dur. Ali Usta’nın kaynak çizimi doğrulanamadığından K32 listeye alınmadı.

Tek HTML dosyası Three.js kitaplığını ve tüm kaynakları içerir. Model görünümü için WebGL 2 gerekir. Karakter değiştiğinde önceki modelin geometri ve dokuları serbest bırakılır.

## Derleme

Bu kaynak dizinini proje içinde tutun. Çıktının yazılacağı dizinde aşağıdaki komutları çalıştırın. `KIYAS` değişkenine bu betiklerin bulunduğu dizinin tam yolunu verin.

```sh
python3 "$KIYAS/build.py"
python3 "$KIYAS/verify.py"
python3 "$KIYAS/kontrol.py" --shots
```

Derleme için Python 3, Node.js ve `Kaynak/oyun3d/node_modules` altındaki esbuild ile Three.js kullanılır. `verify.py` için Pillow, `kontrol.py` için Playwright ve Chromium gerekir. `--shots` seçeneği örnek ekran görüntülerini çalışma dizinine kaydeder.

## Doğrulama

- `build.py`, `Varliklar/Tripo/uretim.json` içindeki yolları ve PNG’lerin SHA-256 özetlerini kontrol eder. Özgün resim, sabit model geometrisi, malzeme ve 2048 × 2048 renk dokusu korunur.
- Yardımcı normal haritası `Varliklar/Hareket/Paket` içindeki 1024 × 1024 sürümle değiştirilir. Eksikse `Varliklar/Tripo/Paket` içindeki 512 × 512 sürüm kullanılır. `verify.py` bu durumdaki adları ve çıktı dosyasının SHA-256 özetini yazar.
- `kontrol.py` yerel tarayıcıya sayfayı yükledikten sonra ağ erişimini kapatır. Her karakteri 1270 ve 320 piksel genişlikte, tam boy ve yüz kadrajlarında açar. Arama, oklar, göz çizgisi, aydınlatma, dokunma, dönüş ve özgün PNG indirmesini sınar.
- `eyes.json` içindeki `sourceEye` değerleri her çizimde tek tek belirlenmiş göz merkezleridir. `modelEye` alanı modelin metre cinsinden göz merkezini içerir. Bu değerlerle iki görünümde boy ölçeği ve göz çizgisi eşitlenir. Baş açısı ile modelin ön yönü farklı olabilir.
- [Göz aralığı](goz-araligi.json) çizim üzerinde soldan sağa iki göz bebeğinin yaklaşık konumunu `[x1, y1, x2, y2]` olarak tutar. Koordinatların başlangıcı özgün PNG’nin sol üst köşesidir. Gözler 1:1 görünümde işaretlendi ve iris sınırlarıyla karşılaştırıldı. Yatay farkın tahmini hata payı yaklaşık ±2 piksel, eğik veya gölgeli gözlerde ±3 pikseldir. [Yüz denetimi](../yuz_test.py) aralıkları ve hareket ölçümlerini aynı tabloya yazar.
- `measure.py` isteğe bağlı ölçüm aracıdır. PNG sınırlarını ve `Varliklar/Hareket/bakis.py` ile model gözlerini yeniden ölçer. Çizimdeki gözler için verdiği ilk tahminleri `measure.json` dosyasına yazar. Doğrulanmış `eyes.json` korunur.
