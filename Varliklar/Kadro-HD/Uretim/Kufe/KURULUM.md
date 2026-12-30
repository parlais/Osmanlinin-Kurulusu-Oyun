# K02 hamalı ve kuşak hizasındaki küfe

Bu klasördeki `hamal.py` yayımlanan HD gövdeyle yeni küfeli hamalı ve tekil küfeyi üretir. Eski teslim klasörü, önceki bir gövde, oturum bilgisi, Tripo erişimi veya API anahtarı gerekmez. Kurulumdan sonra işlem yereldir.

## Girdiler

Aşağıdaki iki ikili dosya klonda eksiksiz bulunmalıdır. Bu dosyalar için Git LFS kullanılıyorsa önce içeriklerini alın.

- `Varliklar/Kadro-HD/K02/K02.glb` küfesiz HD hamaldır. İskelette 78 eklem ve dört harekette toplam 752 kayıtlı anahtar bulunur.
- `Varliklar/GLB/Cesit/porter-tripo.glb` özgün örgünün alındığı modeldir. Dosya kimliği üretim kodunda doğrulanır.

Küfe kodunun yanında deponun `Varliklar/Hareket`, `Varliklar/Ayse-Hatun/Uretim`, `Varliklar/Ayse-Hatun/Uretim/Tezgah`, `Varliklar/Kadro-HD/Uretim/Temas` ve `Kaynak/oyun3d` dizinleri gerekir. Kodları birbirlerinden ayırmayın.

## Kurulum

Linux veya WSL üzerinde Python 3.12, Node.js 20 veya üzeri, npm ve C++17 destekli g++ kullanın. Aşağıdaki komutları deponun kökünden çalıştırın. Python ortamı ve çıktı klasörü için yazılabilir boş bir üst dizin seçin. Örnekte bu amaçla geçici bir dizin açılır.

```bash
R="$PWD"
K="$R/Varliklar/Kadro-HD/Uretim/Kufe"
W="$(mktemp -d)"
python3 -m venv "$W/venv"
PY="$W/venv/bin/python"
"$PY" -m pip install numpy==2.3.5 scipy==1.17.0 Pillow==13.0.0
npm ci --prefix "$R/Kaynak/oyun3d" --ignore-scripts --no-audit --no-fund
npm install --prefix "$K" --no-save --no-package-lock --ignore-scripts \
  --no-audit --no-fund gltf-validator@2.0.0-dev.3.10
"$PY" -B "$K/hamal.py" --kontrol
```

Araç doğrulayıcıyı önce kendi `node_modules` dizininde, sonra oyunun bağımlılıklarında ve varsa `NODE_PATH` içinde arar. `--kontrol` girdi ve kurulum denetimidir. Tam derlemede C++ kodu geçici klasörde derlenir ve yüklenir. Sistem bu dizinden kitaplık yüklemeye izin vermelidir.

## Üretim ve doğrulama

```bash
OUT="$W/K02-uretim"
"$PY" -B "$K/hamal.py" --bel-aski "$OUT"
"$PY" -B "$K/hamal.py" --dogrula "$OUT"
```

Yeni bir çıktı yolu kullanın. Araç var olan klasörün üzerine yazmaz. Deponun dışında çalıştırırken gerekirse `--repo "$R"` verin. Uzun süre saklanacak çıktılar için `OUT` değerini geçici dizin dışında seçin.

| Konum | İçerik |
|---|---|
| `Yan-Modeller/Hamal-Kufeli.glb` | Özgün hareketleri ve çıkarılabilir yükü taşıyan hamal |
| `Yan-Modeller/Kufe.glb` | Bağ pozundaki tekil küfe |
| `Kufe/Denetim.json` | 0° konumu, 36 görüş yönü, anahtarlar, kuşak ve bağlantı denetimleri |
| `Kufe/Egim-3.json` | 3° eğimde aynı 752 anahtar ve eğilme provaları |
| `Kufe/*.jpg` | Beş kontrol görseli |
| `Yan-Modeller/Kufe-*.jpg` | Genel görünüm, hareketler ve iki açılı karşılaştırma |

Tam üretim, anahtarların tamamında karakter ile yük arasındaki üçgen kesişimlerini ve serbest kayışların yük parçalarından ayrılığını sınar. `--dogrula` mevcut GLB dosyalarının SHA-256 değerlerini aynı üretimin raporlarıyla karşılaştırır. Kayışların 118 kesitini GLB üzerinden her anahtarda yeniden ölçer. Görüş ve kesişim sayıları bu modda kayıtlı rapordan okunur.

Çıktı başka bir makinede yeniden oluşturulduğunda bağımlılık sürümleri, işlemci veya görüntü kodlayıcısı dosya özetlerini değiştirebilir. Aynı çalışmanın GLB dosyalarını, denetim raporlarını ve görsellerini birlikte saklayın. `hamal.py` galeriye veya kaynak klasörüne yayın yapmaz.
