"""Kurulumu ve kullanıcı dosyalarını koruyan kontrolleri ağsız sına."""
from contextlib import ExitStack
from hashlib import sha256
from pathlib import Path
import json
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import aktar


class Kurulum(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name).resolve()
        self.store = self.base/'Aktarim'
        self.out = self.base/'Teslim'
        (self.store/'Paketler').mkdir(parents=True)
        self.out.mkdir()
        self.payload = 'K31 · Ayşe Hatun\n'.encode()
        self.h = sha256(self.payload).hexdigest()
        self.n = len(self.payload)
        self.path = self.store/'Paketler/kadro-001.zip'
        self.name = 'Kadro-HD/Beni-oku.md'
        with zipfile.ZipFile(self.path,'w') as z:
            z.writestr(self.h, self.payload)
        raw = self.path.read_bytes()
        self.doc = dict(surum=1,asamalar=['kadro'],
            dosyalar={self.name:['kadro',self.n*2,sha256(self.payload*2).hexdigest()]},
            bloklar=[[0,self.h,self.n]],
            paketler=[[self.path.name,sha256(raw).hexdigest(),len(raw)]],
            icerik={sha256(self.payload*2).hexdigest():[2*self.n,[0,0]]},arsivler={})
        (self.store/'dizin.json').write_text(json.dumps(self.doc),encoding='utf-8')
        self.doc = aktar.load(self.store)

    def run_cli(self,*args):
        with patch.object(sys,'argv',['aktar.py','--cevrimdisi','--kaynak',str(self.store),
                                        '--hedef',str(self.out),*args]), patch('builtins.print'), \
             patch('subprocess.run',side_effect=AssertionError('Çevrimdışı sınama')):
            aktar.main()

    def test_tek_paket_cok_blok(self):
        self.assertEqual(list(aktar.plan(self.doc,[self.name],self.store)),[self.path])
        self.run_cli('--sina')
        self.assertFalse(any(self.out.iterdir()))
        self.run_cli('--kur','--grup','kadro')
        p = self.out/self.name
        self.assertEqual(p.read_bytes(),self.payload*2)
        inode = p.stat().st_ino
        self.run_cli('--kur','--dosya',self.name)
        self.assertEqual(p.stat().st_ino,inode)
        self.run_cli('--kontrol')

    def test_yerel_fark_korunur(self):
        self.run_cli('--kur')
        p = self.out/self.name
        changed = b'x'*self.n*2
        p.write_bytes(changed)
        with self.assertRaises(ValueError):
            self.run_cli('--kur')
        self.assertEqual(p.read_bytes(),changed)

    def test_bozuk_paket(self):
        b = self.path.read_bytes()
        self.path.write_bytes(b[:-1]+bytes([b[-1]^1]))
        with self.assertRaises(ValueError):
            self.run_cli('--kur')
        self.assertFalse(any(self.out.iterdir()))

    def test_yanlis_ozet(self):
        p = self.out/'deneme'
        with ExitStack() as stack, self.assertRaises(ValueError):
            reader = aktar.Reader(self.store,self.doc,stack)
            aktar.install(p,reader,self.name,self.n*2,'0'*64)
        self.assertFalse(any(self.out.iterdir()))

    def test_guvensiz_yollar(self):
        for name in ('','..','./A','a/../C','/etc','C:/dosya','C:abc',r'a\b','.git/config','x/.GIT/HEAD','dizi//dosya'):
            with self.subTest(name=name),self.assertRaises(ValueError):
                aktar.child(self.out,name)

    def test_baglanti(self):
        try:
            (self.out/'Kadro-HD').symlink_to(self.store,target_is_directory=True)
        except (OSError,NotImplementedError):
            self.skipTest('Sembolik bağlantı desteklenmiyor.')
        with self.assertRaises(ValueError):
            self.run_cli('--kur')
        self.assertFalse((self.store/'Beni-oku.md').exists())


if __name__=='__main__':
    unittest.main()
