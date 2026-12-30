"""Görev sahnelerini tek tek seçilebilir GLB dosyaları olarak paketle.

    python3 Varliklar/Atolye/sahne_glb.py sahne /tmp/Sahneler
    python3 Varliklar/Atolye/sahne_arsiv.py /tmp/Sahneler /tmp/Sahneler.zip
"""
from argparse import ArgumentParser
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED

import duzenle
import duzen_test

HERE = Path(__file__).resolve().parent
ART = HERE.parent
sys.path.insert(0, str(ART/'Tripo'))
from aktar import check_glb


def collect(directory):
    index = json.loads((directory/'sahne-dizin.json').read_bytes())
    if index.get('duzenlenebilir') or not index['items']:
        raise ValueError('Atölyenin dışa aktardığı sahne klasörünü seçin.')
    if index['html'] != sha256((ART/'Sehirler.html').read_bytes()).hexdigest():
        raise ValueError('Sahneleri ve kataloğu aynı sürümden alın.')
    info = {row['file']:row for row in index['items']}
    if len(info) != len(index['items']) or not all(re.fullmatch(r'sahne-[a-z0-9-]+\.glb', k) for k in info):
        raise ValueError('Dizin kaydı geçersiz.')
    table = directory/'sahne-konumlari.csv'
    slots = {}
    with table.open(encoding='utf-8-sig', newline='') as src:
        for row in csv.DictReader(src):
            key = (row['Sahne'], row['Konum'])
            if key in slots:
                raise ValueError('Yinelenen konum ' + str(key))
            slots[key] = row['Varlık'], row['Sürüm'], row['Dayanak']
    return index, table, slots


def pack(directory, output):
    index, table, slots = collect(directory)
    index['duzenlenebilir'] = True
    titles = duzenle.names(table)
    total = Counter()
    with TemporaryDirectory(dir=output.parent) as work:
        stage = Path(work)/'Sahneler.zip'
        with ZipFile(stage, 'w', ZIP_DEFLATED, compresslevel=2) as out:
            for row in index['items']:
                name = row['file']
                src, dst = directory/name, Path(work)/name
                data = src.read_bytes()
                if sha256(data).hexdigest() != row['sha256']:
                    raise ValueError('Dizin özetiyle uyuşmayan dosya ' + name)
                result = duzenle.convert(data, titles)
                dst.write_bytes(result)
                if duzen_test.compare(src, dst):
                    raise ValueError('Yerleşim karşılaştırması başarısız ' + name)
                doc, _ = duzenle.parse(result)
                info, = (n['extras'] for n in doc['nodes'] if 'placements' in n.get('extras', {}))
                placements = info['placements']
                if name != 'sahne-' + info['sceneId'] + '.glb' or not info.get('editable'):
                    raise ValueError('Düzenlenemeyen veya yanlış isimli sahne ' + name)
                models = Counter()
                for p in placements:
                    key = (info['sceneId'], p['id'])
                    if slots.pop(key, None) != (p['asset'], p['variant'], p.get('support', '')):
                        raise ValueError('Konum tablosuyla uyuşmayan yerleşim ' + str(key))
                    if p['variant'] == 'tripo':
                        models[p['asset']] += 1
                    total['support'] += bool(p.get('support'))
                if not models:
                    raise ValueError('Sahnede Tripo kaydı yok ' + name)
                total['slots'] += len(placements)
                total['studio'] += sum(models.values())
                row['oyun_sha256'] = row['sha256']
                row.update(check_glb(result))
                row.update(konum=len(placements), modeller=dict(sorted(models.items())))
                out.write(dst, name)
                dst.unlink()
                del doc, result, data, _
            if slots:
                raise ValueError('Tabloda karşılıksız konum var ' + str(next(iter(slots))))
            out.writestr('sahne-dizin.json', json.dumps(index, ensure_ascii=False, indent=2)+'\n')
            out.write(table, table.name)
            out.write(ART/'Tarih/ATIF.txt', 'ATIF.txt')
            out.write(ART/'Tripo/Sahne-Dokulari.html', 'Sahne-Dokulari.html')
            for name in ['duzenle.py', 'duzen_test.py']:
                out.write(HERE/name, name)
            text = (HERE/'Sahne-Teslim.txt').read_text(encoding='utf-8')
            out.writestr('OKU.txt', text.replace('{sahne}', str(len(index['items']))))
        with ZipFile(stage) as archive:
            if archive.testzip() or len(archive.namelist()) != len(set(archive.namelist())):
                raise ValueError('Sahne arşivi doğrulanamadı.')
        stage.replace(output)
    print(f"{len(index['items'])} sahne, {total['slots']} yerleşim, {total['studio']} Tripo kopyası, "
          f"{total['support']} dayanak bağlantısı. {output.name} {output.stat().st_size} bayt.")


def main():
    args = ArgumentParser(description=__doc__)
    args.add_argument('klasor', type=Path, help='sahne_glb.py tarafından oluşturulan klasör')
    args.add_argument('dosya', type=Path, help='Çıktı dosyası (.zip)')
    opt = args.parse_args()
    if opt.dosya.suffix.lower() != '.zip':
        args.error('Çıktı bir ZIP dosyası olmalı.')
    opt.dosya.parent.mkdir(parents=True, exist_ok=True)
    pack(opt.klasor, opt.dosya)


if __name__ == '__main__':
    main()
