"""Aynı oturumdaki ölçümler için C++ kütüphanelerini isteğe bağlı paylaş."""
import ctypes as ct
import hashlib, os, subprocess, tempfile, platform, shutil, stat
from pathlib import Path
from functools import lru_cache

FLAGS=['-std=c++17','-O3','-march=native','-fPIC','-shared']
@lru_cache(maxsize=1)
def compiler():
    g=Path(shutil.which('g++') or 'g++').resolve()
    # -march=native kullanılan bilgisayara bağlıdır.
    arch=subprocess.check_output([str(g),'-march=native','-dM','-E','-x','c++','-'],input=b'')
    return g,b'\0'.join([str(g).encode(),platform.platform().encode(),arch,' '.join(FLAGS).encode()])

def library(source,include=None):
    source=Path(source).resolve()
    root=os.environ.get('KADRO_DERLEME')
    args=['-I',str(include)] if include else []
    g,version=compiler()
    if root:
        root=Path(root)
        root.mkdir(exist_ok=True,parents=True,mode=0o700)
        folder=root.lstat()
        if (not stat.S_ISDIR(folder.st_mode) or folder.st_uid!=os.getuid() or
            folder.st_mode & 0o077 or root.resolve()!=root):
            raise ValueError('Kişiye özel mutlak derleme dizini seçin')
        stamp=hashlib.sha256(version+source.read_bytes())
        if include:
            # Tırnaklı include önce arama.cpp yanındaki kesit.cpp'yi bulur.
            dep=source.with_name('kesit.cpp')
            if not dep.is_file():dep=Path(include)/'kesit.cpp'
            stamp.update(dep.read_bytes())
        target=root/(source.stem+'-'+stamp.hexdigest()+'.so')
        if target.is_file():
            s=target.lstat()
            if not stat.S_ISREG(s.st_mode) or s.st_uid!=os.getuid() or s.st_mode&0o022:
                raise ValueError('Güvensiz derleme dosyası')
            return ct.CDLL(str(target))
    with tempfile.TemporaryDirectory(dir=root or None) as tmp:
        path=Path(tmp)/(source.stem+'.so')
        subprocess.run([str(g),*FLAGS,*args,str(source),'-o',str(path)],check=True)
        if root:
            path.chmod(0o500)
            path.replace(target)
            path=target
        return ct.CDLL(str(path))
