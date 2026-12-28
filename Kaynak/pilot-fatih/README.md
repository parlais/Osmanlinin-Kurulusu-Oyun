# Fatih 1453 pilotu

Kullanıcı kodla kurulan iki model kuşağını da beğenmedi. Bu klasör üçüncü yöntemin tek örnekli denemesidir. **Oyuna bağlı değildir.** Oyundaki 32 görünüm değişmedi. Onay gelirse yöntem diğer görünümlere uygulanır.

| Parça | Yöntem |
| --- | --- |
| Baş, beden, eller | Gerçek insan modeli (CC0), yüz noktalarıyla Yas-07-Fatih çizimine oturtuldu |
| Deri | Çizimin ön ve yan görünümünden, ışığı ayıklanarak yüzeye işlendi |
| Sakal, bıyık, kaş, kirpik, saç | Tel tel geometri |
| Sarık | Üst üste binen tülbent katları |
| Kaftan | Blender kumaş benzetimi, terzi kalıbı gibi parçalı desen |
| Damask | Kiyafet-Fatih çizimindeki motiften dikişsiz karo |
| Sırma, kemer, toka | Özgün desen |

`Fatih-1453.glb` 2,9 MB ve yaklaşık 279 bin üçgen. Yarıdan fazlası saç ve sakal telidir. Harita sahnesi için ayrıca hafif bir sürüm gerekir. İskelet yok.

## Yeniden üretim

Python 3.13, Node.js 22 ve Playwright ile Chromium gerekir. Dört çekirdekte yaklaşık bir buçuk dakika sürer.

```sh
python3.13 -m venv ortam
ortam/bin/pip install bpy==5.2.6 numpy scipy pillow
npm install --prefix Kaynak/pilot-fatih/web
PY=$PWD/ortam/bin/python bash Kaynak/pilot-fatih/yap.sh /yol/human_base_meshes_bundle.blend /tmp/pilot
node Kaynak/pilot-fatih/web/gor.mjs /tmp/pilot/Fatih-1453.glb /tmp/pilot/goster.html
```

Taban dosyası depoda yok. [Human Base Meshes 1.4.1](https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip) paketinden alınır. Son satır modeli elle çevirmek için tek dosyalık bir sayfa üretir.
