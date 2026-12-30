"""ZIP girdilerini tekilleştirip özgün arşivi bayt düzeyinde yeniden kur.

Python 3.10+ standart kitaplığı yeterli. Yol açma veya üye adından dosya
oluşturma yok. tarif(arsiv, ekle) ile kur(kayit, bul, akim) birbirinin tersidir.
ekle(bytes) → SHA-256 hex, bul(hex) → bytes. Eşleşmeyen DEFLATE akışı
yalnızca sıkışık haliyle saklanır. Üye başına tek ekle çağrısı yapılır.
"""
import base64
import hashlib
from pathlib import Path
import struct
from typing import BinaryIO, Callable
import zipfile
import zlib


_BLOK = 256 * 1024
_BASLIK = struct.Struct('<4s22xHH')


def _oku(f, n):
    if n < 0:
        raise ValueError('ZIP girdilerinin konumu çakışıyor.')
    veri = f.read(n)
    if len(veri) != n:
        raise ValueError('ZIP dosyası eksik.')
    return veri


def _b64(veri):
    return base64.b64encode(veri).decode('ascii')


def _ac(metin):
    return base64.b64decode(metin, validate=True)


def _sikistir(veri, duzey):
    c = zlib.compressobj(duzey, zlib.DEFLATED, -15)
    bak = memoryview(veri)
    for i in range(0, len(veri), _BLOK):
        b = c.compress(bak[i:i+_BLOK])
        if b:
            yield b
    yield c.flush()


def _dene(f, bas, son, veri, duzey, ozet):
    """İlk ayrımda denemeyi kes. İkinci bir tam üye tamponu ayırma."""
    f.seek(bas)
    h = ozet.copy()
    for b in _sikistir(veri, duzey):
        if len(b) > son - f.tell() or f.read(len(b)) != b:
            return None
        h.update(b)
    return h if f.tell() == son else None


def tarif(path: Path, ekle: Callable[[bytes], str]) -> dict:
    """Arşiv düzenini JSON'a uygun sözcük olarak döndür, içeriği ekle'ye ilet."""
    path = Path(path)
    ozet = hashlib.sha256()
    cikti = {'surum': 1, 'zlib': zlib.ZLIB_RUNTIME_VERSION, 'uyeler': []}
    # Sahne paketleri genelde 2, Tripo ve hareket paketleri 3 düzeyinde.
    # Seçim yalnızca deneme sırasını etkiler, eşleşme daima bayt bayttır.
    onceki = 2 if path.stem in ('Sahneler', 'Maketler', 'Seferler') else 3
    with zipfile.ZipFile(path) as z, path.open('rb') as f:
        # Merkez dizini sırası fiziksel sıradan farklı olabilir. Önceki veri
        # tanımlayıcısı ve varsa ön ek, sonraki yerel başlıkla aynen korunur.
        for u in sorted(z.infolist(), key=lambda x: x.header_offset):
            if u.flag_bits & 1 or u.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED):
                raise ValueError('Şifresiz ZIP_STORED veya ZIP_DEFLATED üyesi gerekli.')
            ara = _oku(f, u.header_offset - f.tell())
            sabit = _oku(f, _BASLIK.size)
            imza, ad, ek = _BASLIK.unpack(sabit)
            if imza != b'PK\x03\x04':
                raise ValueError('ZIP yerel başlığı geçersiz.')
            baslik = ara + sabit + _oku(f, ad + ek)
            ozet.update(baslik)
            bas = f.tell()
            son = bas + u.compress_size
            if son > z.start_dir:
                raise ValueError('ZIP girdisi merkez dizinine taşıyor.')
            veri = z.read(u)  # Standart kitaplık CRC değerini de doğrular.
            if len(veri) != u.file_size:
                raise ValueError('ZIP üyesinin açılmış uzunluğu yanlış.')
            kip = 'duz'
            if u.compress_type == zipfile.ZIP_STORED:
                if len(veri) != u.compress_size:
                    raise ValueError('Sıkıştırmasız ZIP üyesinin uzunluğu yanlış.')
                ozet.update(veri)
            else:
                for d in dict.fromkeys((onceki, 3, 2, 6, 1, 9, 4, 5, 7, 8, 0)):
                    h = _dene(f, bas, son, veri, d, ozet)
                    if h is not None:
                        kip, ozet = d, h
                        if len(veri) >= 16384:
                            onceki = d
                        break
                else:
                    # Diğer sıkıştırıcıların özgün bit akışını koru.
                    del veri
                    f.seek(bas)
                    veri = _oku(f, u.compress_size)
                    ozet.update(veri)
                    kip = 'ham'
            f.seek(son)
            kimlik = ekle(veri)
            if kimlik != hashlib.sha256(veri).hexdigest():
                raise ValueError('Üye deposunun döndürdüğü SHA-256 hatalı.')
            cikti['uyeler'].append(dict(bas=_b64(baslik), sha256=kimlik, kip=kip, boyut=u.compress_size))
            del veri
        # Son veri tanımlayıcısı, merkez tablosu, ZIP64, yorum ve ekler.
        son = f.read()
        ozet.update(son)
        cikti.update(son=_b64(son), boyut=f.tell(), sha256=ozet.hexdigest())
    return cikti


def kur(tarif: dict, bul: Callable[[str], bytes], hedef: BinaryIO) -> None:
    """Geri sarmadan yaz ve sonucu denetle. Hata durumunda kısmi hedefi kullanma."""
    if tarif['surum'] != 1:
        raise ValueError('Bilinmeyen ZIP tarif sürümü.')
    kaynak, yerel = tarif['zlib'], zlib.ZLIB_RUNTIME_VERSION
    farkli = (f'Kaynak zlib {kaynak}, yerel zlib {yerel}. '
              f'Bire bir üretim için zlib {kaynak} ile yeniden deneyin.')
    toplam = 0
    ozet = hashlib.sha256()

    def yaz(b):
        nonlocal toplam
        toplam += len(b)
        ozet.update(b)
        while b:
            n = hedef.write(b)
            if n is None or n == len(b):
                break
            if not isinstance(n, int) or not 0 < n < len(b):
                raise OSError('ZIP çıktı akışına yazılamadı.')
            b = b[n:]

    for i, u in enumerate(tarif['uyeler'], 1):
        kip = u['kip']
        veri = bul(u['sha256'])
        if hashlib.sha256(veri).hexdigest() != u['sha256']:
            raise ValueError(f'{i}. ZIP üyesinin SHA-256 özeti farklı.')
        yaz(_ac(u['bas']))
        bas = toplam
        if kip in ('duz', 'ham'):
            yaz(veri)
        elif type(kip) is int and 0 <= kip <= 9:
            for blok in _sikistir(veri, kip):
                yaz(blok)
            del blok
        else:
            raise ValueError('ZIP tarifinde geçersiz sıkıştırma türü.')
        del veri
        if toplam - bas != u['boyut']:
            raise ValueError(f'{i}. ZIP üyesinin boyutu farklı. ' + farkli)
    yaz(_ac(tarif['son']))
    if toplam != tarif['boyut'] or ozet.hexdigest() != tarif['sha256']:
        raise ValueError('ZIP arşivinin boyutu veya SHA-256 özeti farklı. ' + farkli)
