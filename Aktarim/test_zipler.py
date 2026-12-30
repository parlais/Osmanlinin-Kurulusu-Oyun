"""python3 -B test_zipler.py [--arsiv Teslim/Tripo-Orhan.zip]

Sentetik dosyaları yalnızca geçici dizinde tutar. İsteğe bağlı gerçek arşivi
salt okunur açar. Kurulan dosyayı diske yazmadan tek yönlü SHA-256 akışına verir.
"""
import argparse
from collections import Counter
from hashlib import sha256
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import zipfile
import zlib

if __package__:
    from .zipler import kur, tarif
else:
    from zipler import kur, tarif


class Akim:
    """Seek ve tell yok. İstenirse her yazmada yalnız ilk n baytı kabul eder."""
    def __init__(self, sinir=None):
        self.ozet = sha256()
        self.sinir = sinir
        self.boyut = 0

    def write(self, veri):
        veri = veri[:self.sinir]
        self.ozet.update(veri)
        self.boyut += len(veri)
        return len(veri)


def kimlik(b):
    return sha256(b).hexdigest()


class TestZip(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(dir=Path(__file__).resolve().parent)
        self.addCleanup(self.tmp.cleanup)
        self.yol = Path(self.tmp.name)/'deneme.zip'
        self.depo = {}
        self.sayac = 0

    def ekle(self, b):
        self.sayac += 1
        self.assertIsInstance(b, bytes)
        h = kimlik(b)
        self.depo[h] = b
        return h

    def dene(self):
        t = json.loads(json.dumps(tarif(self.yol, self.ekle)))
        self.assertEqual(self.sayac, len(t['uyeler']))
        akim = Akim(193)
        kur(t, self.depo.__getitem__, akim)
        self.assertEqual(akim.boyut, self.yol.stat().st_size)
        self.assertEqual(akim.ozet.hexdigest(), kimlik(self.yol.read_bytes()))
        self.assertEqual(akim.ozet.hexdigest(), t['sha256'])
        return t

    def test_karisik(self):
        class TekYon(io.BytesIO):
            def seek(self, *a):
                raise io.UnsupportedOperation('geri sarılamaz')
        f = TekYon()
        f.write(b'ZIP on eki')
        ortak = bytes(range(256))*2000
        with zipfile.ZipFile(f,'w') as z:
            z.comment = 'Türkçe son yorum'.encode()
            z.writestr('boş/', b'')
            z.writestr('../disari.txt', ortak)
            z.writestr('iç/yük.txt', ortak, zipfile.ZIP_DEFLATED, compresslevel=2)
            z.writestr('düzey0', ortak[:5000], zipfile.ZIP_DEFLATED, compresslevel=0)
            with z.open('deneme64.bin','w',force_zip64=True) as out:
                out.write(b'64')
            z.filelist.reverse()  # Merkez dizininin sırası değişsin.
        self.yol.write_bytes(f.getvalue())
        t = self.dene()
        self.assertFalse((self.yol.parent/'disari.txt').exists())
        self.assertEqual(self.sayac, 5)
        self.assertEqual(len(self.depo), 4)
        self.assertNotIn('ham', [u['kip'] for u in t['uyeler']])

    def test_bos(self):
        with zipfile.ZipFile(self.yol,'w') as z:
            z.comment = b'Bos arsiv'
        self.assertFalse(self.dene()['uyeler'])

    def test_farkli_sikistirici(self):
        # Standart düzeylerden hiçbiri bu dizinin Huffman akışını üretmez.
        veri = b'abaca123'*11000
        c = zlib.compressobj(6, zlib.DEFLATED, -15, 8, zlib.Z_HUFFMAN_ONLY)
        with patch.object(zipfile, '_get_compressor', return_value=c):
            with zipfile.ZipFile(self.yol,'w',compression=zipfile.ZIP_DEFLATED) as z:
                z.writestr('ses.bin', veri)
        t = self.dene()
        self.assertEqual(t['uyeler'][0]['kip'], 'ham')
        self.assertNotIn(kimlik(veri), self.depo)
        self.assertEqual(self.sayac, 1)

    def test_hata(self):
        with zipfile.ZipFile(self.yol,'w',zipfile.ZIP_DEFLATED) as z:
            z.writestr('veri', b'qwerty'*200)
        t = self.dene()
        with self.assertRaisesRegex(ValueError,'SHA-256'):
            tarif(self.yol, lambda b:'0'*64)
        with self.assertRaisesRegex(ValueError,'SHA-256'):
            kur(t, lambda h:b'bozuk', Akim())
        t['zlib'] = 'deneme'
        t['uyeler'][0]['kip'] = 0
        with self.assertRaisesRegex(ValueError,'Kaynak zlib deneme, yerel zlib'):
            kur(t, self.depo.__getitem__, Akim())


def gercek(yol):
    # Kaynak arşiv bizzat içerik deposu olur. Üye baytlarını biriktirme.
    t = json.loads(json.dumps(tarif(yol, kimlik)))
    with zipfile.ZipFile(yol) as z:
        sira = sorted(z.infolist(), key=lambda u:u.header_offset)
        kaynak = {r['sha256']:u for r,u in zip(t['uyeler'],sira,strict=True)}
        kipler = Counter(r['kip'] for r in t['uyeler'])
        if kipler['ham']:
            raise ValueError('Bu gerçek arşiv testinde özgün DEFLATE bitleri ayrıca gerekli.')
        hedef = Akim()
        kur(t, lambda h:z.read(kaynak[h]), hedef)
    ozet = sha256()
    with yol.open('rb') as f:
        for blok in iter(lambda:f.read(262144),b''):
            ozet.update(blok)
    if ozet.digest()!=hedef.ozet.digest() or yol.stat().st_size!=hedef.boyut:
        raise ValueError('Gerçek ZIP aynı değil.')
    print(yol.name, hedef.boyut, dict(kipler), hedef.ozet.hexdigest())


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--arsiv',type=Path)
    a=p.parse_args()
    if not unittest.main(argv=['test_zipler.py'],exit=False).result.wasSuccessful():
        raise SystemExit(1)
    if a.arsiv:
        gercek(a.arsiv)
