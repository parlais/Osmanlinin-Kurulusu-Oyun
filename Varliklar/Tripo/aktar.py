"""Tripo Studio bağlantısı ile proje arasında imzalı tek kullanımlık dosya aktarımı.

Kaynak URL ve yükleme izni yalnızca standart girdiden gelir. Bağlantıların
süresi dolduğunda aynı görevden yeni bir bağlantı alın. Ücretli iş başlatmaz.
"""
import argparse
from contextlib import contextmanager
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import struct
import sys
from tempfile import NamedTemporaryFile
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parent
MODELS = ROOT / 'Model'
LIMIT = 96 * 1024 * 1024
HOSTS = {'tripo-data.rg1.data.tripo3d.com', 'tripo-data.s3.us-west-2.amazonaws.com'}


class Direct(HTTPRedirectHandler):
    # İmzalı bir isteği üçüncü bir sunucuya iletme.
    def redirect_request(self, *args, **kwargs):
        return None


def request(url, **options):
    parsed = urlsplit(url)
    if (parsed.scheme != 'https' or parsed.netloc not in HOSTS
            or not parsed.path or not parsed.query):
        raise ValueError('Tripo dosya adresi bekleniyor.')
    return build_opener(Direct).open(Request(url, **options), timeout=120)


@contextmanager
def input_mode():
    """Terminalde yapıştırılan geçici bağlantının ekranda görünmesini önle."""
    if not sys.stdin.isatty() or os.name != 'posix':
        yield
        return
    import termios
    fd = sys.stdin.fileno()
    old = termios.tcgetattr(fd)
    new = termios.tcgetattr(fd)
    new[3] &= ~(termios.ECHO | termios.ICANON)
    new[6][termios.VMIN] = 1
    new[6][termios.VTIME] = 0
    termios.tcsetattr(fd, termios.TCSANOW, new)
    try:
        print('Aktarım bekleniyor', flush=True)
        yield
    finally:
        termios.tcsetattr(fd, termios.TCSANOW, old)


def check_glb(data):
    if len(data) < 28 or len(data) > LIMIT or struct.unpack_from('<4sII', data) != (b'glTF', 2, len(data)):
        raise ValueError('Eksik dosya veya GLB 2.0 başlığı geçersiz.')
    size, kind = struct.unpack_from('<I4s', data, 12)
    if kind != b'JSON' or 20 + size + 8 > len(data):
        raise ValueError('GLB bilgi bölümü geçersiz.')
    info = json.loads(data[20:20+size])
    if not info.get('meshes') or not info.get('scenes') or not info.get('buffers'):
        raise ValueError('Dosyada sahne, örgü veya veri bulunamadı.')
    if any('uri' in i for i in info.get('images', [])+info['buffers']):
        raise ValueError('Taşınabilir GLB için dış kaynaklar gömülü olmalı.')
    count, label = struct.unpack_from('<I4s', data, 20+size)
    if label != b'BIN\0' or 28+size+count != len(data) or info['buffers'][0]['byteLength'] > count:
        raise ValueError('İkili model verisi eksik.')
    triangles = sum(info['accessors'][p['indices'] if 'indices' in p else p['attributes']['POSITION']]['count']//3
                    for m in info['meshes'] for p in m['primitives'] if p.get('mode', 4) == 4)
    if not triangles:
        raise ValueError('Görüntülenecek üçgen yok.')
    return dict(bytes=len(data), sha256=sha256(data).hexdigest(), triangles=triangles,
                materials=len(info.get('materials', [])), images=len(info.get('images', [])),
                extensions=info.get('extensionsUsed', []))


def write_once(path, data):
    if path.exists():
        if path.read_bytes() == data:
            return
        raise ValueError('Aynı isimde farklı içerik var. Yeni bir sürüm adı seçin.')
    with NamedTemporaryFile(dir=path.parent, delete=False) as f:
        temp = Path(f.name)
        f.write(data)
    try:
        os.link(temp, path)
    finally:
        temp.unlink(missing_ok=True)


def download(payload, name):
    export = payload['export']
    if not re.fullmatch('[a-z][a-z0-9-]{0,62}', name):
        raise ValueError('Varlık kimliği geçersiz.')
    if export.get('format') != 'glb':
        raise ValueError('Tripo Studio GLB dışa aktarımı bekleniyor.')
    MODELS.mkdir(exist_ok=True)
    target = MODELS / (name + '.glb')
    meta = MODELS / (name + '.json')
    ids = {k: export[k] for k in ('source_model_id', 'export_id', 'task_id')}
    if target.is_file() and meta.is_file():
        info = json.loads(meta.read_text(encoding='utf-8'))
        if info['export_id'] != ids['export_id']:
            raise ValueError('Bu ad başka bir sürüme ait. Ayrı bir ad verin.')
        if info.get('sha256') == check_glb(target.read_bytes())['sha256']:
            return info
        raise ValueError('Kayıtlı dosyanın içeriği değişmiş. Üzerine yazılmadı.')
    with request(export['download_url']) as response:
        data = response.read(LIMIT+1)
    info = {'asset':name, **ids, **check_glb(data)}
    write_once(target, data)
    write_once(meta, (json.dumps(info, ensure_ascii=False, indent=2)+'\n').encode())
    return info


def upload(payload, file):
    grant = payload['upload_grant']
    data = file.read_bytes()
    if not data.startswith(b'\x89PNG\r\n\x1a\n') or len(data)>20*1024*1024:
        raise ValueError('Bu aktarım için en fazla 20 MB PNG gerekli.')
    headers = dict(grant['required_headers'])
    with request(grant['upload_url'], data=data, headers=headers, method='PUT') as response:
        return {'status': response.status, 'bytes':len(data)}


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    sub = cli.add_mutually_exclusive_group(required=True)
    sub.add_argument('--al', metavar='AD', help='Studio GLB dışa aktarımını Model klasörüne indir.')
    sub.add_argument('--hareket', metavar='AD', help='İskeletli Studio GLB dosyasını Hareket/Studio altında sakla.')
    sub.add_argument('--gonder', type=Path, metavar='PNG', help='Onaylı referansı Studio yükleme izniyle gönder.')
    args = cli.parse_args()
    try:
        with input_mode():
            packet = json.loads(sys.stdin.readline())
        if args.hareket:
            MODELS = ROOT.parent / 'Hareket' / 'Studio'
        result = download(packet,args.al or args.hareket) if not args.gonder else upload(packet,args.gonder)
        print(json.dumps(result, ensure_ascii=False))
    except HTTPError as exc:
        sys.exit(f'HTTP {exc.code}. Aynı dosya için Studio’dan yeni bir bağlantı alıp tekrar dene.')
    except URLError:
        sys.exit('Aktarım yapılamadı. Tripo dosya alanı için ağ erişimini doğrula.')
    except (KeyError, TypeError, IndexError, UnicodeError, json.JSONDecodeError, struct.error):
        sys.exit('Studio yanıtı veya GLB verisi eksik.')
    except (ValueError,OSError) as exc:
        sys.exit(str(exc).split('https://')[0])
