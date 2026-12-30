"""Kaynak PNG, Studio yüzeyi ve hareketli GLB arasında yüzü izle."""
from argparse import ArgumentParser
import csv
from hashlib import sha256
from pathlib import Path
from statistics import median
import struct

from dogrula import check, color, glb
from veri import ART, HERE, Data, np, read


def source(key, row, pair, art):
    if row is None:
        check(key == 'ali' and pair is None, 'Çizim kaydı eksik')
        return ['Doğrulanamadı', 'Arşiv', '', '']
    png = (ART / row['input']).read_bytes()
    digest = sha256(png).hexdigest()
    check(row['input_sha256'] == digest, 'PNG özeti değişmiş')
    w, h = struct.unpack_from('>II', png, 16)
    check(png.startswith(b'\x89PNG\r\n\x1a\n') and [w, h] == art['artSize'], 'PNG boyutu')
    x1, y1, x2, y2 = pair
    check(0 <= x1 < x2 < w and 0 <= min(y1, y2) <= max(y1, y2) < h, 'Göz konumu')
    center = np.array([(x1 + x2) / 2, (y1 + y2) / 2])
    check(abs(center - art['sourceEye']).max() <= 3, 'Çizimdeki göz hizası değişmiş')
    return ['Varliklar/' + row['input'], f'{w} × {h}', digest, x2 - x1]


def unit(v):
    lengths = np.linalg.norm(v, axis=1, keepdims=True)
    check(np.all(lengths > 1e-8), 'Sıfır yüzey normali')
    return v / lengths


def surface(raw, still, model):
    # Studio yüzeyini oyun yönüne, tabanına ve metre ölçeğine getir.
    mesh, = (i for i, n in enumerate(still.nodes) if 'mesh' in n)
    m = still.pose()[0, mesh]
    rotation = m[:3, :3]
    p = still.attr('POSITION') @ rotation.T + m[:3, 3]
    h = np.ptp(p[:, 1])
    high = p[:, 1] >= .75 * h
    other = model.attr('POSITION')[:, 1] >= .75 * h - 2e-7
    check(high.sum() == other.sum() and high.any(), 'Üst bölge köşe sayısı')
    for attr in ('POSITION', 'TEXCOORD_0'):
        check(np.array_equal(raw.attr(attr)[high], still.attr(attr)[high]),
              'Studio ve oyun arasında üst yüzey değişmiş ' + attr)
    check(np.array_equal(still.attr('TEXCOORD_0')[high], model.attr('TEXCOORD_0')[other]),
          'Hareketli kopyanın doku koordinatları')
    # Ayakkabı hizalanırken tüm modelin normalleri yeniden hesaplanmamalı.
    normal = unit(raw.attr('NORMAL')[high])
    check(abs(normal - still.attr('NORMAL')[high]).max() < 1e-6, 'Durağan yüz normalleri')
    expected = unit(normal @ np.linalg.inv(rotation))
    check(abs(expected - model.attr('NORMAL')[other]).max() < 1e-6, 'Hareketli yüz normalleri')
    delta = model.positions(model.pose(), other)[0] - p[high]
    gap = np.linalg.norm(delta, axis=1).max()
    check(gap < 1e-6, 'İskelet bağlama pozunda üst yüzey değişmiş')
    return int(high.sum()), gap * 1e6


def face(model):
    # Gözler arası mesafeyi birim al. Örtü ve sakalın tümünü değil,
    # gözler, burun ve ağız çevresindeki merkezî bölgeyi örnekle.
    rest = model.pose()[0]
    left, right = rest[[model.keys['L_Eye'], model.keys['R_Eye']], :3, 3]
    distance = np.linalg.norm(left - right)
    across = (left - right) / distance
    front = np.cross(across, [0., 1., 0.])
    front /= np.linalg.norm(front)
    up = np.cross(front, across)
    centered = (model.attr('POSITION') - (left + right) / 2) / distance
    x, y, z = np.array([across, up, front]) @ centered.T
    mask = (abs(x) < .8) & (y > -.96) & (y < .45) & (z > -.52) & (z < .84)
    check(mask.sum() > 18 and np.any(mask & (x > .3) & (abs(y) < .2))
          and np.any(mask & (x < -.3) & (abs(y) < .2))
          and np.any(mask & (abs(x) < .5) & (y < -.43)), 'Yüz örneği yetersiz')
    points = model.positions(model.pose(), mask)[0]
    head = model.keys['Head']
    inverse = np.linalg.inv(rest[head])
    count, worst = 0, 0.
    for clip in model.doc['animations']:
        times, channels = model.readclip(clip)
        pose = model.pose(channels)
        transform = pose[:, head] @ inverse
        expected = points @ transform[:, :3, :3].transpose(0, 2, 1) + transform[:, None, :3, 3]
        error = np.linalg.norm(model.positions(pose, mask) - expected, axis=2)
        check(error.max() < 1e-6, clip['name'] + ' sırasında başa göre yüz esnemesi')
        count += len(times)
        worst = max(worst, error.max())
    return int(mask.sum()), count, worst * 1e6


def inspect(key, actor, records, marks, art):
    path = ART / 'Tripo/Model' / (key + '.glb')
    original = path.read_bytes()
    check(sha256(original).hexdigest() == read(path.with_suffix('.json'))['sha256'], 'Studio dosyası')
    static = (ART / 'GLB/Cesit' / (key + '-tripo.glb')).read_bytes()
    moving = (HERE / 'GLB' / (key + '.glb')).read_bytes()
    digest, size = color(glb(original))
    check((digest, size) == color(glb(static)) == color(glb(moving)), 'Renk dokusu')
    still, model = Data(static), Data(moving)
    vertices, rest = surface(Data(original), still, model)
    samples, times, motion = face(model)
    indices = still.doc['meshes'][0]['primitives'][0]['indices']
    triangles = still.doc['accessors'][indices]['count'] // 3
    file, dims, png_hash, spacing = source(key, records.get(key), marks.get(key), art.get(key))
    return [actor['code'], actor['name'], key, file, dims, triangles, actor['triangles'],
            size, vertices, rest, digest.hex(), png_hash, actor.get('fittedFrom', key),
            spacing, samples, times, motion]


HEADER = ['Kod', 'Karakter', 'Kimlik', 'Özgün çizim', 'Çizim (px)', 'Durağan üçgen',
          'Hareketli üçgen', 'Renk atlası kenarı (px)', 'Üst dörtte birdeki köşe sayısı',
          'İskelet bağlama pozunda üst bölgede en büyük sapma (µm)',
          'Studio, durağan ve hareketli renk dokusunun SHA-256 özeti', 'Kaynak PNG SHA-256',
          'Tripo iskelet kaynağı', 'Çizimde göz bebekleri arası yatay uzaklık (yaklaşık px)',
          'Yüz merkezinde örneklenen köşe sayısı', 'İncelenen klip anahtar zamanı sayısı',
          'Baş hareketi çıkarılınca yüz merkezinde en büyük sapma (µm)']


def run(output=None):
    roster = read(HERE / 'dizin.json')
    records = read(ART / 'Tripo/uretim.json')
    marks = read(HERE / 'Kiyas/goz-araligi.json')
    art = read(HERE / 'Kiyas/eyes.json')
    check(set(roster) - {'ali'} == set(marks) == set(art) and len(marks) == 41, 'Kadro')
    rows = []
    for key, actor in sorted(roster.items(), key=lambda pair: pair[1]['code']):
        try:
            rows.append(inspect(key, actor, records, marks, art))
        except ValueError as e:
            raise ValueError(key + ' · ' + str(e)) from e
    widths = [row[13] for row in rows if row[13]]
    print(f'{len(widths)} çizim · göz aralığı yaklaşık {min(widths)}–{max(widths)} px, '
          f'ortanca {median(widths)} px')
    print(f'{len(rows)} model · {sum(r[8] for r in rows)} üst bölge köşesi · '
          f'{sum(r[14] for r in rows)} yüz örneği · {sum(r[15] for r in rows)} anahtar zamanı')
    if output:
        with output.open('w', encoding='utf-8-sig', newline='') as stream:
            writer = csv.writer(stream, delimiter=';')
            writer.writerow(HEADER)
            for row in rows:
                for col in (9, 16):
                    row[col] = f'{row[col]:.4f}'.replace('.', ',')
                writer.writerow(row)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--csv', type=Path, help='İsteğe bağlı denetim tablosu')
    run(parser.parse_args().csv)
