"""Bağlantı gerektirmeyen Tripo dosya aktarımı kontrolleri."""
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from struct import Struct, unpack_from
import unittest
from unittest.mock import patch
import io
import sys
import aktar
import arsiv

COMPLETE = '--tam' in sys.argv
if COMPLETE:
    sys.argv.remove('--tam')


class Transfer(unittest.TestCase):
    def check_directions(self, data):
        """Biçim değiştiğinde UV dikişlerinde sıfır teğet kalmasın."""
        length = unpack_from('<I', data, 12)[0]
        doc = json.loads(data[20:20 + length])
        base = 28 + length
        for mesh in doc['meshes']:
            for part in mesh['primitives']:
                attr = part['attributes']
                self.assertIn('NORMAL', attr)
                material = doc['materials'][part['material']]
                if 'normalTexture' in material:
                    self.assertIn('TANGENT', attr)
                for field, fmt in (('NORMAL', '<3f'), ('TANGENT', '<4f')):
                    if field not in attr:
                        continue
                    a = doc['accessors'][attr[field]]
                    view = doc['bufferViews'][a['bufferView']]
                    self.assertEqual(a['componentType'], 5126)
                    start = base + view.get('byteOffset', 0) + a.get('byteOffset', 0)
                    vector = Struct(fmt)
                    stride = view.get('byteStride', vector.size)
                    for i in range(a['count']):
                        v = vector.unpack_from(data, start + i * stride)
                        x, y, z = v[:3]
                        if not abs(x*x + y*y + z*z - 1) < .0001:
                            self.fail(f'{field} {i} birim vektör değil {v}')
                        if len(v) == 4 and abs(v[3]) != 1:
                            self.fail(f'{field} {i} yönü geçersiz {v}')

    def setUp(self):
        self.data = (aktar.MODELS/'horse.glb').read_bytes()
        self.info = json.loads((aktar.MODELS/'horse.json').read_text())
        self.item = dict(self.info, format='glb', download_url='https://example.invalid/')

    def test_receipts(self):
        keys = {"source_model_id": set(), "export_id": set(), "task_id": set(), "sha256": set()}
        for file in aktar.MODELS.glob('*.glb'):
            meta = file.with_suffix('.json').read_text()
            info = json.loads(meta)
            self.assertNotIn('https:', meta)
            self.assertEqual(file.stem, info['asset'])
            for key, seen in keys.items():
                self.assertNotIn(info[key], seen, (file.stem, key))
                seen.add(info[key])
            for k, v in aktar.check_glb(file.read_bytes()).items():
                self.assertEqual(info[k],v)

    def test_source_art(self):
        root = aktar.MODELS.parent
        jobs = json.loads((root / 'uretim.json').read_text())
        sheets = json.loads((root / 'sira.json').read_text())
        sizes = json.loads((root / 'olcekler.json').read_text())
        self.assertEqual(set(jobs) - {'horse'}, set(sizes))
        self.assertEqual(len(set(sheets.values())), len(sheets))
        self.assertEqual(len(set(row['input_sha256'] for row in jobs.values())), len(jobs))
        if COMPLETE:
            self.assertEqual(set(jobs), set(sheets))
            self.assertEqual(sum(k.startswith('E') for k in sheets.values()), 68)
            self.assertEqual(sum(k.startswith('K') for k in sheets.values()), 41)
            for suffix in ('glb', 'json'):
                self.assertEqual({p.stem for p in aktar.MODELS.glob('*.'+suffix)}, set(jobs) | {'ali'})
        self.assertEqual(len(set(row['generation_task_id'] for row in jobs.values())), len(jobs))
        for name, row in jobs.items():
            with self.subTest(name=name):
                key = sheets[name]
                prefix = {'K':'Kadro/Tekil/', 'E':'Esya/Referanslar/'}[key[0]]
                self.assertEqual(row['input'], prefix + key + '.png')
                self.assertEqual(row['receipt'], f'Model/{name}.json')
                if name != 'horse':
                    self.assertEqual(row['output'], f'GLB/Cesit/{name}-tripo.glb')
                    self.assertEqual(sizes[name]['sheet'], key)
                    self.assertGreater(sizes[name]['height'], 0)
                    self.assertIn(sizes[name]['turn'], (-1, 0, 1, 2))
                art = (root.parent / row['input']).read_bytes()
                self.assertEqual(hashlib.sha256(art).hexdigest(), row['input_sha256'])
                info = json.loads((root / row['receipt']).read_text())
                self.assertEqual(name, info['asset'])
                self.assertNotEqual(row['generation_task_id'], info['task_id'])
                game = (root.parent / row['output']).read_bytes()
                ready = aktar.check_glb(game)
                self.check_directions(game)
                # Sadece oyun kopyalarına elle eklenen parçaların ayrı bütçesi.
                extra = sizes.get(name, {}).get('extraTriangles', 0)
                self.assertEqual(extra, {'cart':24, 'shield':96, 'bombard':592}.get(name, 0))
                self.assertEqual(ready['triangles'], info['triangles']+extra)
                self.assertLessEqual(ready['triangles'], 12000)
                self.assertEqual(ready['images'], 3)

    def test_archive_placements(self):
        files = {'horse': 'Nesneler/horse.glb', 'ali': 'Karakterler/ali-tripo.glb'}
        catalog = {key:'Varliklar/GLB/'+key+'.glb' for key in files}
        header = 'Sahne,Konum,Varlık,Sürüm,Katalog yolu\n'
        rows = ('sogut,1,horse,tripo,Varliklar/GLB/horse.glb\n'
                'sogut,2,ali,tripo,Varliklar/GLB/ali.glb\n'
                'sogut,3,tent,local,Varliklar/GLB/tent.glb\n'
                'bursa,1,horse,tripo,Varliklar/GLB/horse.glb\n')
        with TemporaryDirectory() as tmp:
            path = Path(tmp)/'yerler.csv'
            def table(body):
                path.write_text(header+body,encoding='utf-8-sig')
                return arsiv.placements(path,files,catalog).decode('utf-8-sig')
            csv = table(rows)
            self.assertEqual(csv.count('Nesneler/horse.glb'),2)
            self.assertEqual(csv.count('Karakterler/ali-tripo.glb'),1)
            self.assertNotIn('tent',csv)
            with self.assertRaises(ValueError):
                table(rows+rows)
            with self.assertRaises(ValueError):
                table(rows.replace('ali.glb','eski-ali.glb'))
            with self.assertRaises(ValueError):
                table(rows.splitlines()[0])

    def test_archive_coverage(self):
        table = ('Sahne,Varlık,Çeper\nsogut,horse,0\nsogut,horse,1\n'
                 'bursa,horse,1\nbursa,horse,1\n').encode('utf-8-sig')
        index = {'horse': {'sahneler': ['sogut']}}
        self.assertEqual(arsiv.coverage(table, index), {'horse': ['sogut','bursa']})
        self.assertEqual(index['horse']['tüm_yerleşimler'], {'sogut': 2, 'bursa': 2})
        self.assertEqual(index['horse']['görev_alanı'], {'sogut': 1})
        self.assertEqual(index['horse']['çevre'], {'sogut': 1, 'bursa': 2})
        with self.assertRaises(ValueError):
            arsiv.coverage(table, {'horse': {'sahneler': ['bursa']}})

    def test_existing(self):
        with patch.object(aktar,'request',side_effect=AssertionError):
            self.assertEqual(self.info,aktar.download({'export':self.item}, 'horse'))
            with self.assertRaises(ValueError):
                aktar.download({'export':dict(self.item,export_id='other')},'horse')
            with self.assertRaises(ValueError):
                aktar.download({'export':self.item},'../horse')

    def test_received(self):
        with TemporaryDirectory() as folder, patch.object(aktar,'MODELS',Path(folder)):
            with patch.object(aktar,'request',return_value=io.BytesIO(self.data)) as send:
                actual = aktar.download({'export':self.item}, 'horse')
                self.assertEqual(self.info,actual)
                self.assertEqual(actual,aktar.download({'export':self.item}, 'horse'))
                send.assert_called_once()
                self.assertNotIn('https:',(Path(folder)/'horse.json').read_text())
                target=Path(folder)/'horse.glb'
                target.write_bytes(self.data[:-16])
                with self.assertRaises(ValueError):
                    aktar.download({'export':self.item}, 'horse')
                self.assertEqual(target.stat().st_size,len(self.data)-16)

    def test_invalid(self):
        for url in ('http://tripo-data.rg1.data.tripo3d.com/a?q=x',
                    'https://example.invalid/not-studio?q=a'):
            with self.assertRaises(ValueError):
                aktar.request(url)
        for data in (self.data[:-12],b'not glb',self.data+b'garbage'):
            with self.assertRaises(ValueError):
                aktar.check_glb(data)


if __name__ == '__main__':
    unittest.main()
