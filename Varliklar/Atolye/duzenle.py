"""Atölye sahnesini, yerleşimler tek tek taşınabilecek şekilde GLB'ye çevir.

    python3 duzenle.py sahne-sogut.glb Sogut.glb
    python3 duzenle.py Sogut.glb Sogut-2K.glb --modeller ./Tripo-Modeller

Bu aracın girdisi oyunun sahne GLB'sidir. Maket, sefer ve bağımsız
modeller başka bir veri düzeni kullanır. Python 3.10+ yeterlidir.
"""
import argparse
import copy
import csv
import json
from math import cos, sin, hypot
from pathlib import Path
import re
import struct

INST = 'EXT_mesh_gpu_instancing'
LAYERS = {'kadro': 'Karakterler', 'esya': 'Eşya', 'mekan': 'Yapılar', 'cevre': 'Çevre'}


def parse(data):
    magic, version, size, n, tag = struct.unpack_from('<4sIII4s', data)
    if (magic, version, size, tag) != (b'glTF', 2, len(data), b'JSON'):
        raise ValueError('GLB 2.0 dosyası bekleniyor.')
    doc = json.loads(data[20:20 + n])
    length, tag = struct.unpack_from('<I4s', data, 20 + n)
    if (tag != b'BIN\0' or length + 28 + n != size or len(doc['buffers']) != 1
            or 'uri' in doc['buffers'][0] or any('uri' in i for i in doc.get('images', []))):
        raise ValueError('Tek ikili bölüm ve gömülü dokular gerekli.')
    return doc, memoryview(data)[28 + n:]


def pack(doc, blob):
    raw = json.dumps(doc, ensure_ascii=False, separators=(',', ':'), allow_nan=False).encode()
    raw += b' ' * (-len(raw) % 4)
    blob += b'\0' * (-len(blob) % 4)
    return struct.pack('<4sIII4s', b'glTF', 2, 28 + len(raw) + len(blob), len(raw), b'JSON') + raw + (
        struct.pack('<I4s', len(blob), b'BIN\0') + blob)


def view(doc, blob, index):
    row = doc['bufferViews'][index]
    offset = row.get('byteOffset', 0)
    data = blob[offset:offset + row['byteLength']]
    if row['buffer'] != 0 or len(data) != row['byteLength']:
        raise ValueError('GLB veri aralığı geçersiz.')
    return data


def vectors(doc, blob, idx):
    acc = doc['accessors'][idx]
    if acc['componentType'] != 5126 or acc['type'] not in {'VEC3', 'VEC4'}:
        raise ValueError('Örnek verisi beklenen biçimde değil.')
    index = acc['bufferView']
    data = view(doc, blob, index)
    vec = struct.Struct('<' + acc['type'][-1] + 'f')
    stride = doc['bufferViews'][index].get('byteStride', vec.size)
    base = acc.get('byteOffset', 0)
    return [vec.unpack_from(data, base + i * stride) for i in range(acc['count'])]


def relative(parent, t, q, scale):
    # Üst düğümün ekseni yukarıda. Yatay dönüşü ve konumu geri al.
    # Parçaların kendi ölçekleri korunur. Ekinin yatay ve düşey ölçekleri farklıdır.
    origin, angle = parent
    dx, dy, dz = (a - b for a, b in zip(t, origin, strict=True))
    c, s = cos(angle), sin(angle)
    x, y, z, w = q
    u, v = sin(angle / 2), cos(angle / 2)
    rot = (v*x - u*z, v*y - u*w, v*z + u*x, v*w + u*y)
    norm = hypot(*rot)
    return dict(translation=[c*dx - s*dz, dy, s*dx + c*dz],
                rotation=[a / norm for a in rot], scale=scale)


def hierarchy(doc, blob, layout, titles):
    old = doc['nodes']
    scene, = doc['scenes']
    root, = (old[i] for i in scene['nodes'])
    terrain, lot = (old[i] for i in root['children'])
    if any('matrix' in n or any(k in n for k in ('rotation', 'translation', 'scale'))
           for n in (terrain, lot, root)):
        raise ValueError('Kaynak sahne kökünün özdeş dönüşümde olması gerekiyor.')
    places = {p['id']: p for p in layout['placements']}
    if len(places) != len(layout['placements']) or not places:
        raise ValueError('Tekil yerleşim kayıtları bulunamadı.')
    nodes = []
    seen, groups, pivots = set(), {}, {}
    origin = ((0, 0, 0), 0)

    def append(node, parent=None):
        index = len(nodes)
        if parent is not None:
            nodes[parent].setdefault('children', []).append(index)
        nodes.append(node)
        return index

    scene['nodes'] = [append({'name': root['name'], 'extras': layout})]
    ground = append({'name': terrain['name']}, 0)
    center = append({'name': lot['name']}, 0)

    def frame(slot):
        if not slot:
            return origin
        p = places[slot]
        return p['matrix'][12:15], p['yaw']

    def pivot(slot):
        if slot in pivots:
            return pivots[slot]
        p = places[slot]
        layer = p['layer']
        support = p.get('support')
        if support:
            if places[support].get('support'):
                raise ValueError('Bu sahnede tek katmanlı destek bekleniyor.')
            parent = pivot(support)
        else:
            if layer not in groups:
                groups[layer] = append({'name': LAYERS[layer]}, center)
            parent = groups[layer]
        pos, angle = frame(slot)
        q = (0, sin(angle / 2), 0, cos(angle / 2))
        tags = {k: p[k] for k in ('asset', 'variant', 'layer', 'group', 'support', 'level') if k in p}
        tags['placementId'] = slot
        name = titles.get(p['asset'], p['asset'])
        label = name + ' · ' + slot
        if len(label.encode()) > 63:
            label = slot
        pivots[slot] = append(dict(name=label, extras=tags,
                                  **relative(frame(support), pos, q, (1, 1, 1))), parent)
        return pivots[slot]

    # Aynı geometri farklı çim, taş veya ağaç tonlarıyla görünebilir.
    # Doku ve ağ verilerini yinelemeden örnek rengini malzemeye geçir.
    painted, tints = {}, {}

    def mesh_for(index, color):
        if color == (1, 1, 1):
            return index
        key = (index, color)
        if key not in painted:
            mesh = copy.deepcopy(doc['meshes'][index])
            for prim in mesh['primitives']:
                mat = prim['material']
                if (mat, color) not in tints:
                    item = copy.deepcopy(doc['materials'][mat])
                    pbr = item['pbrMetallicRoughness']
                    rgba = pbr.get('baseColorFactor', [1, 1, 1, 1])
                    pbr['baseColorFactor'] = [a*b for a, b in zip(rgba, (*color, 1), strict=True)]
                    tints[mat, color] = len(doc['materials'])
                    doc['materials'].append(item)
                prim['material'] = tints[mat, color]
            painted[key] = len(doc['meshes'])
            doc['meshes'].append(mesh)
        return painted[key]

    for group, is_lot in [(terrain, False), (lot, True)]:
        for j in group['children']:
            n = old[j]
            if INST not in n.get('extensions', {}):
                if is_lot or 'children' in n:
                    raise ValueError('Beklenmeyen sahne dalı.')
                append(n, ground)
                continue
            attrs = n['extensions'][INST]['attributes']
            if (set(attrs) - {'TRANSLATION', 'SCALE', 'ROTATION', '_COLOR_0'}
                    or set(n) - {'name', 'mesh', 'extras', 'extensions'}):
                raise ValueError('Beklenmeyen örnek öznitelikleri.')
            positions, rotations, scales = (vectors(doc, blob, attrs[k])
                                            for k in ('TRANSLATION', 'ROTATION', 'SCALE'))
            count = len(positions)
            slots = n['extras']['placementIds'] if is_lot else [None] * count
            colors = vectors(doc, blob, attrs['_COLOR_0']) if '_COLOR_0' in attrs else [(1, 1, 1)] * count
            for i, (slot, t, r, s, color) in enumerate(zip(slots, positions, rotations, scales, colors, strict=True)):
                if slot:
                    parent = pivot(slot)
                    seen.add(slot)
                    name = n['name'].split(' · ', 1)[-1]
                    if name.startswith('tripo_node_'):
                        name = titles.get(places[slot]['asset'], places[slot]['asset'])
                else:
                    parent = ground
                    name = n['name'] + ' ' + str(i + 1)
                append(dict(name=name, mesh=mesh_for(n['mesh'], color),
                            **relative(frame(slot), t, r, s)), parent)
    if seen != set(places):
        raise ValueError('Tüm yerleşimlere ulaşılamadı.')
    doc['nodes'] = nodes
    for key in ['extensionsUsed', 'extensionsRequired']:
        remaining = [s for s in doc.get(key, []) if s != INST]
        if remaining:
            doc[key] = remaining
        else:
            doc.pop(key, None)
    layout['editable'] = True
    scene['name'] = root['name']


def remap(doc, category, refs):
    # Yalnız kullanılan malzemeleri, erişimcileri ve ikili aralıkları tut.
    old = doc[category]
    used = sorted({obj[key] for obj, key in refs})
    doc[category] = [old[i] for i in used]
    update = {before: after for after, before in enumerate(used)}
    for obj, key in refs:
        obj[key] = update[obj[key]]


def trim(doc):
    remap(doc, 'meshes', [(n, 'mesh') for n in doc['nodes'] if 'mesh' in n])
    parts = [p for m in doc['meshes'] for p in m['primitives']]
    remap(doc, 'materials', [(p, 'material') for p in parts if 'material' in p])
    remap(doc, 'accessors', [(p, 'indices') for p in parts if 'indices' in p] +
          [(p['attributes'], key) for p in parts for key in p['attributes']])
    remap(doc, 'bufferViews', [(a, 'bufferView') for a in doc['accessors'] + doc['images']])


def maps(doc, mat):
    pbr = mat['pbrMetallicRoughness']
    for tex in (pbr['baseColorTexture'], pbr['metallicRoughnessTexture'], mat['normalTexture']):
        yield doc['images'][doc['textures'][tex['index']]['source']]


def texture_updates(doc, layout, folder):
    """İlgili malzemeleri aynı modele ait 2K kaynaklarla eşleştir."""
    found = {m.get('name') : m for m in doc['materials'] if 'normalTexture' in m}
    ids = {p['asset']: p['layer'] for p in layout['placements'] if p['variant'] == 'tripo'}
    updates = {}
    for key, layer in ids.items():
        if not re.fullmatch('[a-z0-9-]+', key):
            raise ValueError('Model kimliği geçersiz.')
        label = 'Karakterler' if layer == 'kadro' else 'Nesneler'
        name = 'horse.glb' if key == 'horse' else key + '-tripo.glb'
        source = folder/label/name
        if not source.is_file():
            source = folder/name if key == 'horse' else folder/'Cesit'/name
        if not source.is_file():
            raise FileNotFoundError(f'Klasörde {label}/{name} yok. Modeller ZIP dosyasını çıkarın.')
        other, data = parse(source.read_bytes())
        mat, = (m for m in other['materials'] if 'normalTexture' in m)
        target = found.pop(mat['name'], None)
        if not target:
            raise ValueError('Model ve sahne malzemesi farklı sürümde ' + key)
        for dest, src in zip(maps(doc, target), maps(other, mat), strict=True):
            dest['mimeType'] = src['mimeType']
            updates[dest['bufferView']] = bytes(view(other, data, src['bufferView']))
    if found:
        raise ValueError('Kaynağı bulunamayan dokular var.')
    return updates


def convert(data, titles=None, models=None):
    doc, blob = parse(data)
    roots = [n['extras'] for n in doc['nodes'] if 'placements' in n.get('extras', {})]
    if len(roots) != 1 or roots[0].get('unitMeters') != 1:
        raise ValueError('Atölyeden dışa aktarılmış bir görev sahnesi gerekiyor.')
    layout, = roots
    if INST in doc.get('extensionsUsed', []):
        hierarchy(doc, blob, layout, titles or {})
        trim(doc)
    elif not layout.get('editable'):
        raise ValueError('Bu sahnenin yerleşim düzeni tanınmıyor.')
    elif not models:
        raise ValueError('Bu dosya zaten düzenlenebilir. Ayrıntılı dokular için --modeller kullanın.')
    updates = texture_updates(doc, layout, models) if models else {}
    if updates:
        layout['textureSource'] = 'GLB'
    out = bytearray()
    for i, v in enumerate(doc['bufferViews']):
        block = updates.get(i)
        if block is None:
            block = view(doc, blob, i)
        out.extend(b'\0' * (-len(out) % 4))
        v['byteOffset'], v['byteLength'] = len(out), len(block)
        out.extend(block)
    doc['buffers'][0]['byteLength'] = len(out)
    return pack(doc, out)


def names(path):
    if not path.is_file():
        return {}
    with path.open(encoding='utf-8-sig', newline='') as src:
        return {r['Varlık']:r['Ad'] for r in csv.DictReader(src)}


def main():
    arg = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    arg.add_argument('kaynak', type=Path, help='Atölye görev sahnesi (.glb)')
    arg.add_argument('hedef', type=Path, help='Yeni düzenlenebilir dosya (.glb)')
    arg.add_argument('--modeller', type=Path, help='Çıkarılmış Tripo-Modeller veya Varliklar/GLB dizini')
    opts = arg.parse_args()
    if opts.hedef.suffix.lower() != '.glb' or opts.hedef.exists():
        arg.error('Çıktı için daha önce kullanılmamış bir GLB adı seçin.')
    titles = names(opts.kaynak.with_name('sahne-konumlari.csv'))
    data = convert(opts.kaynak.read_bytes(), titles, opts.modeller)
    with opts.hedef.open('xb') as dst:
        dst.write(data)
    print(opts.hedef.name, f'{len(data)/1048576:.1f} MiB')


if __name__ == '__main__':
    main()
