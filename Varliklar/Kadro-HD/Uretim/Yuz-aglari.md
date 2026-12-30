### Yüz ölçümü için iki model dosyası

Kadro üretiminde yüz tespiti ve yüz noktalarının ölçümü için gereken iki ağı depo kökünden hazırlayın. İndirme aracı yalnızca Python 3.10 veya üzerinin standart kitaplığını kullanır. Üretim için gereken `ai-edge-litert` sürümü ayrıca `Varliklar/Kadro-HD/Uretim/requirements.txt` içinde yer alır.

**Linux ve macOS**

```sh
python3 Varliklar/Kadro-HD/Uretim/yuzaglari.py .kadro-arac
export KADRO_LANDMARK="$PWD/.kadro-arac/face_landmark.tflite"
```

**Windows PowerShell**

```powershell
py -3 Varliklar/Kadro-HD/Uretim/yuzaglari.py .kadro-arac
$env:KADRO_LANDMARK = (Resolve-Path '.kadro-arac/face_landmark.tflite').Path
```

`KADRO_LANDMARK` geçerli kabuk oturumunda ayarlanır. `yuzbul.py` diğer ağı aynı dizinde `face_detection_short_range.tflite` adıyla bulur. Her iki dosya da doğrulanırsa sonraki çalıştırmalarda ağ bağlantısı gerekmez. İçeriği uyuşmayan bir dosya varsa araç üzerine yazmadan durur.

**Çevrimdışı hazırlık**

[MediaPipe 0.10.21 için sabitlenen wheel dosyasını](https://files.pythonhosted.org/packages/ad/83/56f760fecdc60de84c529d6c05c9dfc7d972617c6632bd254d5e021e5b16/mediapipe-0.10.21-cp311-cp311-manylinux_2_28_x86_64.whl) indirin ve yukarıdaki ilk komutun sonuna `--wheel "dosyanın/yolu.whl"` ekleyin. Dosya adındaki Linux ve CPython 3.11 etiketleri arşivi tanımlar. Araç paketi kurmadan yalnızca platformdan bağımsız iki ağı çıkarır.

Çevrimiçi işlemde araç [PyPI kaydını](https://pypi.org/pypi/mediapipe/0.10.21/json) denetler ve yaklaşık 34 MiB arşivi bellekte açar. Her iki yöntemde de arşiv ve iki ağın boyutları ile SHA-256 değerleri doğrulanır. Hedefte toplam 1,4 MiB yer gerekir.
