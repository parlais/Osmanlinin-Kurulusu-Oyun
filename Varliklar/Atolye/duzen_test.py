#!/usr/bin/env python3
"""python3 duzen_test.py kaynak.glb duzenlenmis.glb

Standart kütüphane, salt okuma. Başarılı karşılaştırma 0, fark 1, dosya
veya şema hatası 2 döndürür. Düğümlerin adları ve sıraları önemli değildir.
"""
import argparse
import collections
import dataclasses
import hashlib
import json
import math
import mmap
import pathlib
import struct
import sys

EXT = 'EXT_mesh_gpu_instancing'
I = (1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)
WHITE = (1, 1, 1, 1)
MAT_TOL = 1e-5
RGB_TOL = 1e-6
TYPE = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}
WIDTH = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def vector(x, size):
    require(len(x) == size and all(math.isfinite(a) for a in x), f'Geçersiz vektör {x}')
    return tuple(x)


def mul(a, b):
    """glTF sütun sırası. Dünya = ata × düğüm × örnek."""
    return tuple(sum(a[r + 4*k] * b[c + k] for k in range(4))
                 for c in (0, 4, 8, 12) for r in range(4))


def trs(t=(0, 0, 0), q=(0, 0, 0, 1), s=(1, 1, 1)):
    tx, ty, tz = vector(t, 3)
    a, b, c = vector(s, 3)
    x, y, z, w = vector(q, 4)
    norm = math.hypot(*q)
    require(abs(norm - 1) < .001, f'Birim dönüş kuaterniyonu bekleniyor {q}')
    x, y, z, w = (v / norm for v in q)
    return ((1-2*(y*y+z*z))*a, 2*(x*y+z*w)*a, 2*(x*z-y*w)*a, 0,
            2*(x*y-z*w)*b, (1-2*(x*x+z*z))*b, 2*(y*z+x*w)*b, 0,
            2*(x*z+y*w)*c, 2*(y*z-x*w)*c, (1-2*(x*x+y*y))*c, 0, tx, ty, tz, 1)


def local(n):
    args = {key: n[name] for key, name in
            [('t', 'translation'), ('q', 'rotation'), ('s', 'scale')] if name in n}
    if 'matrix' in n:
        require(not args, 'Düğümde hem matrix hem TRS var')
        return vector(n['matrix'], 16)
    return trs(**args)


@dataclasses.dataclass
class Part:
    name: str
    matrix: tuple
    rgba: tuple


class Scene:
    def __init__(self, path, source):
        self.source = source
        self.parts = collections.defaultdict(list)
        self.parents = {}
        self.seen = set()
        self.ninst = self.ncolor = self.nouter = 0
        self.hashes = {}
        with path.open('rb') as f, mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) as data:
            self.data = data
            magic, version, size, n, tag = struct.unpack_from('<4sIII4s', data)
            require((magic, version, size, tag) == (b'glTF', 2, len(data), b'JSON'), 'Geçersiz GLB başlığı')
            self.g = json.loads(data[20:20+n])
            b, tag = struct.unpack_from('<I4s', data, 20+n)
            self.start = 28+n
            buf, = self.g['buffers']
            self.length = buf['byteLength']
            require(tag == b'BIN\0' and 'uri' not in buf and self.start+b == size
                    and 0 <= b-self.length <= 3, 'Tek dahili GLB tamponu bekleniyor')
            if not source:
                require(EXT not in self.g.get('extensionsUsed', []) + self.g.get('extensionsRequired', [])
                        and not any(EXT in n.get('extensions', {}) for n in self.g['nodes']),
                        'Çıktıda hâlâ '+EXT+' var')
            for i in self.g['scenes'][self.g.get('scene', 0)]['nodes']:
                self.visit(i, I, None)
            if source:
                require(self.ninst and self.parents, 'Kaynakta örnek veya yerleşim listesi yok')
            else:
                for i, n in enumerate(self.g['nodes']):
                    if 'placementId' in n.get('extras', {}):
                        require(i in self.seen, f'Sahneye bağlı olmayan yerleşim düğümü {i}')
            represented = {pid for pid, _ in self.parts if pid is not None}
            require(represented == self.parents.keys(),
                    f'Kök ve parça kimlikleri uyuşmuyor {sorted(represented ^ self.parents.keys())[:10]}')

    def layout(self, idx):
        a = self.g['accessors'][idx]
        require('sparse' not in a and 'bufferView' in a, 'Düz veya iç içe accessor bekleniyor')
        view = self.g['bufferViews'][a['bufferView']]
        require(view['buffer'] == 0 and 'EXT_meshopt_compression' not in view.get('extensions', {}),
                'Harici veya sıkıştırılmış tampon desteklenmiyor')
        fmt = struct.Struct('<' + TYPE[a['componentType']]*WIDTH[a['type']])
        count = a['count']
        stride = view.get('byteStride', fmt.size)
        start, off = view.get('byteOffset', 0), a.get('byteOffset', 0)
        require(count > 0 and start >= 0 and off >= 0 and stride >= fmt.size
                and off + (count-1)*stride + fmt.size <= view['byteLength']
                and start + view['byteLength'] <= self.length, f'Accessor {idx} tampon dışında')
        return a, fmt, self.start + start + off, stride, count

    def rows(self, idx):
        a, fmt, start, stride, count = self.layout(idx)
        rows = [fmt.unpack_from(self.data, start+i*stride) for i in range(count)]
        if a.get('normalized'):
            denominator = {5120: 127, 5121: 255, 5122: 32767, 5123: 65535}[a['componentType']]
            return [tuple(max(-1, x/denominator) for x in row) for row in rows]
        return rows

    def fingerprint(self, idx):
        # Tampon sırası, ofset, hizalama ve satır dolgusu sonucu etkilemez.
        if idx not in self.hashes:
            a, fmt, start, stride, count = self.layout(idx)
            digest = hashlib.sha256()
            if stride == fmt.size:
                digest.update(memoryview(self.data)[start:start+count*stride])
            else:
                for i in range(start, start+count*stride, stride):
                    digest.update(self.data[i:i+fmt.size])
            self.hashes[idx] = (a['type'], a['componentType'], bool(a.get('normalized')),
                                count, digest.digest())
        return self.hashes[idx]

    def instances(self, node, matrix, owner):
        ex = node.get('extras', {})
        inst = node.get('extensions', {}).get(EXT)
        if inst is None:
            yield owner, matrix, WHITE, ''
            return
        attrs = {k: self.rows(i) for k, i in inst['attributes'].items()}
        require(set(attrs) <= {'TRANSLATION', 'ROTATION', 'SCALE', '_COLOR_0'},
                'Bilinmeyen örnek niteliği')
        count, = {len(rows) for rows in attrs.values()}
        ids = ex.get('placementIds', [None]*count)
        require(len(ids) == count, 'Örnek ve kimlik sayısı farklı')
        self.ninst += count
        self.nouter += ids.count(None)
        for j, pid in enumerate(ids):
            args = {k: attrs[key][j] for k, key in
                    [('t', 'TRANSLATION'), ('q', 'ROTATION'), ('s', 'SCALE')] if key in attrs}
            color = WHITE
            if '_COLOR_0' in attrs:
                self.ncolor += 1
                rgba = attrs['_COLOR_0'][j]
                color = vector(rgba + (1,) if len(rgba) == 3 else rgba, 4)
            yield pid, mul(matrix, trs(**args)), color, f'[{j}]'

    def visit(self, i, parent_matrix, owner):
        require(i not in self.seen, f'Düğümün iki atası var veya döngü oluştu {i}')
        self.seen.add(i)
        n = self.g['nodes'][i]
        matrix = mul(parent_matrix, local(n))
        ex = n.get('extras', {})
        if self.source:
            for p in ex.get('placements', []):
                require(p['id'] not in self.parents, 'Kaynakta yinelenen kimlik '+p['id'])
                self.parents[p['id']] = p.get('support')
        elif 'placementId' in ex:
            pid = ex['placementId']
            require(isinstance(pid, str) and pid and pid not in self.parents,
                    f'Geçersiz veya yinelenen placementId {pid!r}')
            self.parents[pid] = owner
            owner = pid
        if 'mesh' in n:
            name = n.get('name', f'düğüm {i}')
            parts = []
            for p in self.g['meshes'][n['mesh']]['primitives']:
                attrs = p['attributes']
                require('POSITION' in attrs and 'targets' not in p, f'Sabit ağ bekleniyor {name}')
                key = (p.get('mode', 4), self.fingerprint(p['indices']) if 'indices' in p else None,
                       tuple((k, self.fingerprint(v)) for k, v in sorted(attrs.items())))
                m = self.g['materials'][p['material']] if 'material' in p else {}
                color = m.get('pbrMetallicRoughness', {}).get('baseColorFactor', WHITE)
                parts.append((key, vector(color, 4)))
            for pid, world, tint, suffix in self.instances(n, matrix, owner):
                for key, color in parts:
                    rgba = tuple(a*b for a, b in zip(color, tint))
                    self.parts[pid, key].append(Part(name+suffix, world, rgba))
        for child in n.get('children', []):
            self.visit(child, matrix, owner)


def delta(a, b):
    return max(abs(x-y) for x, y in zip(a, b))


def match(src, dst):
    """Bir kimlikte yinelenen ağlar için dünya matrisi ve renk birlikte eşleşir."""
    candidates = []
    for a in src:
        choices = []
        for j, b in enumerate(dst):
            dm, dc = delta(a.matrix, b.matrix), delta(a.rgba, b.rgba)
            choices.append((max(dm/MAT_TOL, dc/RGB_TOL), j, dm, dc))
        candidates.append(sorted(choices))
    chosen = {}

    def assign(i, visited):
        for score, j, dm, dc in candidates[i]:
            if score > 1:
                break
            if j not in visited:
                visited.add(j)
                if j not in chosen or assign(chosen[j][0], visited):
                    chosen[j] = (i, dm, dc)
                    return True
        return False

    for i, a in enumerate(src):
        if not assign(i, set()):
            _, j, dm, dc = candidates[i][0]
            return f'{a.name} → {dst[j].name}, birebir eşleme yok, Δmatris {dm:.7g}, Δrenk {dc:.7g}'
    return max(x[1] for x in chosen.values()), max(x[2] for x in chosen.values())


def compare(source, target):
    a, b = Scene(source, True), Scene(target, False)
    errors = []
    peak_m = peak_c = 0
    for pid in sorted(a.parents.keys() | b.parents.keys()):
        if pid not in b.parents or pid not in a.parents:
            errors.append(pid + (' kökü eksik' if pid in a.parents else ' fazladan kök'))
        elif a.parents[pid] != b.parents[pid]:
            errors.append(f'{pid} beklenen destek {a.parents[pid]}, bulunan {b.parents[pid]}')
    for key in dict.fromkeys([*a.parts, *b.parts]):
        src, dst = a.parts.get(key, []), b.parts.get(key, [])
        name = key[0] or 'Arazi/dış çevre'
        if len(src) != len(dst):
            errors.append(f'{name} {(src or dst)[0].name} geometri, UV veya adet farklı ({len(src)} → {len(dst)})')
            continue
        result = match(src, dst)
        if isinstance(result, str):
            errors.append(f'{name} {result}')
        else:
            peak_m, peak_c = max(peak_m, result[0]), max(peak_c, result[1])
    if errors:
        print(f'FARK {source.name} → {target.name} · {len(errors)} sorun', file=sys.stderr)
        print(*errors[:12], sep='\n', file=sys.stderr)
        return 1
    print(f'GEÇTİ {source.name} · {len(a.parents)} kök, {sum(bool(p) for p in a.parents.values())} destek, '
          f'{a.ninst} örnek ({a.nouter} dış çevre, {a.ncolor} tonlu), '
          f'{sum(map(len, a.parts.values()))} parça · en büyük Δmatris {peak_m:.3g}, Δrenk {peak_c:.3g}')
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('kaynak', type=pathlib.Path)
    parser.add_argument('cikti', type=pathlib.Path)
    args = parser.parse_args()
    try:
        return compare(args.kaynak, args.cikti)
    except (OSError, ValueError, KeyError, IndexError, TypeError, struct.error, RecursionError) as e:
        print(f'HATA {args.kaynak.name} → {args.cikti.name} · {e}', file=sys.stderr)
        return 2


if __name__ == '__main__':
    sys.exit(main())
