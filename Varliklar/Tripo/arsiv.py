"""Tripo'nun yerel dosyalarından denetlenmiş, taşınabilir ZIP üret."""
import argparse
import csv
from hashlib import sha256
from io import StringIO
import json
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import ZipFile, ZIP_DEFLATED

from aktar import check_glb
from Galeri.galeri import load_items, package_gallery, read

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]


def placements(path, files, catalog):
    out = StringIO(newline='')
    seen, ids = set(), set()
    with path.open(encoding='utf-8-sig', newline='') as src:
        data = csv.DictReader(src)
        writer = csv.DictWriter(out, data.fieldnames)
        writer.writeheader()
        for row in data:
            if row['Sürüm'] != 'tripo':
                continue
            model = row['Varlık']
            slot = (row['Sahne'], row['Konum'])
            if slot in ids or model not in files or row['Katalog yolu'] != catalog[model]:
                raise ValueError(f'Katalog veya konum kaydı uyuşmuyor {slot} {model}')
            ids.add(slot)
            row['Katalog yolu'] = files[model]
            seen.add(model)
            writer.writerow(row)
    if seen != set(files):
        raise ValueError(f'Konumlar eksik {sorted(set(files) - seen)}')
    return out.getvalue().encode('utf-8-sig')


def coverage(table, index):
    """Görev listesine bağlı konumlarla geniş sahnenin çeperini ayır."""
    groups = {key: ({}, {}, {}) for key in index}
    for row in csv.DictReader(StringIO(table.decode('utf-8-sig'))):
        core, outside, scenes = groups[row['Varlık']]
        key = row['Sahne']
        if row['Çeper'] not in ('0', '1'):
            raise ValueError('Çeper alanı sıfır veya bir olmalı.')
        group = outside if row['Çeper'] == '1' else core
        group[key] = group.get(key, 0) + 1
        scenes[key] = scenes.get(key, 0) + 1
    extra = {}
    for key, (core, outside, scenes) in groups.items():
        if not core.keys() <= set(index[key]['sahneler']):
            raise ValueError('Görev sahnesi katalogda bulunamadı ' + key)
        index[key]['görev_alanı'] = core
        index[key]['çevre'] = outside
        index[key]['tüm_yerleşimler'] = scenes
        if outside:
            extra[key] = list(outside)
    return extra


def save_json(z, name, obj):
    z.writestr(name, json.dumps(obj, ensure_ascii=False, indent=2)+'\n')


def archive(z, raw, locations):
    items, _, skipped = load_items(REPO)
    jobs = read(HERE/'uretim.json')
    ids = {a['id'] for a in items}
    if skipped or len(ids) != len(items) or ids != set(jobs) | {'ali'}:
        raise ValueError('Üretim ve katalog listelerini eşleştirip yeniden dene.')
    people = sum(entry['person'] for entry in items)
    info = ['Beylikten Cihana · Tripo Studio', '',
            f'{len(items)-people} nesne ve {people} karakter. Hükümdarlar bu gruba girmez.',
            f'{len(jobs)} model birer Codex çiziminden Tripo HD 3.1 ile üretildi. Ali Usta önceki arşivden gelir.',
            'Karakterler sanatsal yorumdur. Modeller statiktir.',
            'Dizin.json dosya yollarını, SHA-256 özetlerini ve sahne kimliklerini içerir.']
    index, paths, catalog = {}, {}, {}
    for item in items:
        key = item['id']
        group = 'Karakterler' if item['person'] else 'Nesneler'
        source = item['file']
        catalog[key] = source.relative_to(REPO).as_posix()
        job = jobs.get(key)
        if job and (sha256(item['source'].read_bytes()).hexdigest() != job['input_sha256']
                    or (HERE.parent/job['output']).resolve() != source):
            raise ValueError('Görsel veya model yolu kayıtla uyuşmuyor '+key)
        if raw:
            receipt = read(HERE/'Model'/f'{key}.json')
            source = HERE/'Model'/f'{key}.glb'
            if receipt['asset'] != key:
                raise ValueError('İndirme makbuzu farklı bir dosyaya ait '+key)
            expected = receipt['sha256']
            paths[key] = 'Model/'+source.name
            save_json(z, f'Model/{key}.json', receipt)
        else:
            expected = item['sha']
            paths[key] = group+'/'+source.name
        data = source.read_bytes()
        meta = check_glb(data)
        if meta['sha256'] != expected:
            raise ValueError('GLB özeti uyuşmuyor '+key)
        z.writestr(paths[key], data)
        index[key] = {'ad': item['name'], 'grup': group, 'dosya': paths[key],
                      'kimlik': item['code'], 'sha256': expected, 'üçgen': meta['triangles'],
                      'sahneler': item['scenes'], 'çizim': job['input'] if job else None,
                      'çizim_sha256': job['input_sha256'] if job else None}
        if raw and job:
            index[key]['üretim'] = job['generation_task_id']
    extra = None
    if locations:
        table = placements(locations, paths, catalog)
        extra = coverage(table, index)
        z.writestr('Konumlar.csv', table)
    save_json(z, 'Dizin.json', index)

    if raw:
        info += ['Özgün Studio GLB dosyaları Meshopt sıkıştırmalıdır.',
                 'Makbuzdaki SHA-256 özgün dosyaya aittir. Uyarlanmış kopyada özet değişir.']
        for name in ['uretim.json', 'olcekler.json', 'baglar.json']:
            z.write(HERE/name, name)
    else:
        html = package_gallery(HERE/'Secim.html', 'models', paths, outer=extra)
        meta = json.loads(html.split(b'<script id="catalog" type="application/json">')[1].split(b'</script>')[0])
        if set(meta['bundle']['links']) != ids or any(
            m['glb'] != Path(paths[m['id']]).name or m['triangles'] != index[m['id']]['üçgen']
            or m['scenes'] != index[m['id']]['sahneler'] for m in meta['models']
        ):
            raise ValueError('Seçki eski. Önce Galeri/galeri.py ile yenile.')
        z.writestr('Secim.html', html)
        info += ['Klasörün tamamını çıkarıp Secim.html dosyasını tarayıcıda aç.',
                 'On açıdan incele, çizimle karşılaştır veya GLB indir ile dosyayı al.',
                 'Bir birim bir metredir. Y yukarı, ön yönü olan modellerde +Z ileridir.',
                 'Dokular gömülüdür. Bağımsız dayanaklar ve sehpalar sahnenin parçasıdır.']
        if locations:
            info += ['Konumlar.csv içinde yerleşimlerin sahneye göre konumunu ve açısını bulabilirsin.',
                     'Seçkide yalnız dış çevrede görünen modeller ayrıca işaretlenir.',
                     'Dizin.json içinde sahneler görev alanlarını listeler. görev_alanı, çevre ve tüm_yerleşimler sahneye göre kopya sayısını verir.',
                     'Dayanaklar ve yinelenen parçalar ortak köke bağlıdır.',
                     'Atölye bağlantıları ana oyun klasöründen, Katalog yolu bu ZIP içinden başlar.']
    z.writestr('OKU.txt', '\n'.join(info)+'\n')
    return len(items), people


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('dosya', type=Path, help='Çıktı yolu (.zip)')
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--ozgun', action='store_true', help='Studio asıllarını ve makbuzlarını al')
    group.add_argument('--konumlar', type=Path, help='Sahne dışa aktarımından gelen sahne-konumlari.csv')
    args = parser.parse_args()
    output = args.dosya
    if output.suffix.lower() != '.zip':
        parser.error('Çıktı adı .zip ile bitmeli.')
    output.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=output.parent, delete=False) as tmp:
        stage = Path(tmp.name)
    try:
        with ZipFile(stage, 'w', compression=ZIP_DEFLATED, compresslevel=3) as z:
            count, people = archive(z, args.ozgun, args.konumlar)
        with ZipFile(stage) as z:
            if len(set(map(str.casefold, z.namelist()))) != len(z.namelist()) or z.testzip():
                raise ValueError('ZIP içeriği doğrulanamadı.')
        stage.replace(output)
    finally:
        stage.unlink(missing_ok=True)
    print(f'{output} · {count-people} nesne, {people} karakter, {output.stat().st_size} bayt')


if __name__ == '__main__':
    main()
