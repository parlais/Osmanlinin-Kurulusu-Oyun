"""K31 karşılaştırmasının Studio asıllarını oyunun kayıtlarını değiştirmeden al."""
import sys
from pathlib import Path
import argparse
import json
from urllib.error import HTTPError, URLError
from hashlib import sha256

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parent / 'Tripo'))
import aktar


def post_glb(payload, source):
    grant = payload['upload_grant']
    data = source.read_bytes()
    if not 0 < len(data) <= 100 * 1024 ** 2:
        raise ValueError('Studio model yüklemesi için dosya 100 MiB sınırını geçiyor.')
    info = aktar.check_glb(data)
    headers = dict(grant['required_headers'])
    if not any(k.lower() == 'content-type' for k in headers):
        headers['Content-Type'] = 'application/octet-stream'
    with aktar.request(grant['upload_url'], data=data, headers=headers, method='PUT') as r:
        return dict(status=r.status, **info)


def run():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--kod',choices=['K%02d'%i for i in range(1,43) if i!=31])
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument('--al', metavar='AD')
    g.add_argument('--hareket', metavar='AD')
    g.add_argument('--gonder', metavar='PNG', type=Path)
    g.add_argument('--iskelet-girdisi', metavar='GLB', type=Path)
    args = p.parse_args()
    # 5 milyon üçgen ve 8K kanallar için daha geniş, pilota özel sınır.
    aktar.LIMIT = 640 * 1024 ** 2
    aktar.MODELS = ROOT / 'Studio'
    if args.kod:
        aktar.MODELS = ROOT.parent / 'Kadro-HD' / args.kod / 'Studio'
    with aktar.input_mode():
        packet = json.loads(sys.stdin.readline())
    if args.iskelet_girdisi:
        return post_glb(packet, args.iskelet_girdisi)
    if args.gonder:
        return aktar.upload(packet, args.gonder)
    return aktar.download(packet, args.al or args.hareket)


if __name__ == '__main__':
    try:
        print(json.dumps(run(), ensure_ascii=False))
    except HTTPError as exc:
        sys.exit(f'HTTP {exc.code}. Geçerli bağlantıyı aynı kayıt üzerinden yenile.')
    except URLError:
        sys.exit('İmzalı Studio bağlantısına erişilemedi.')
    except (KeyError, TypeError, IndexError, UnicodeError, json.JSONDecodeError):
        sys.exit('Studio kaydı veya GLB verisi eksik.')
    except (ValueError, OSError) as exc:
        sys.exit(str(exc).split('https://')[0])
