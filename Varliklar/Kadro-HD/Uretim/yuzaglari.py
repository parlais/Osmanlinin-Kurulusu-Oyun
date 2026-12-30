#!/usr/bin/env python3
"""MediaPipe 0.10.21 yüz ağlarını doğrula. Wheel'i kurma, yalnız iki veri dosyasını al."""

import argparse
import hashlib
from http.client import HTTPException
import io
import json
import os
from pathlib import Path
import stat
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPRedirectHandler, Request
from zipfile import BadZipFile, ZipFile

VERSION = "0.10.21"
INDEX = f"https://pypi.org/pypi/mediapipe/{VERSION}/json"
WHEEL = f"mediapipe-{VERSION}-cp311-cp311-manylinux_2_28_x86_64.whl"
SIZE = 35_622_638
SHA256 = "05dc4a9e593655a79558d05d6227d31018c2537a4bd3362b51e230cf22aecfe3"
MODELS = {
    "face_landmark.tflite": ("face_landmark", 1_242_398,
        "1055cb9d4a9ca8b8c688902a3a5194311138ba256bcc94e336d8373a5f30c814"),
    "face_detection_short_range.tflite": ("face_detection", 229_714,
        "bbff11cebd1eb27a1e004cae0b0e63ec8c551cbf34a4451148b4908b8db3eca8"),
}


def require(ok, message):
    if not ok:
        raise ValueError(message)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def download():
    opener = build_opener(NoRedirect())
    with opener.open(Request(INDEX, headers={"Accept": "application/json"}), timeout=30) as response:
        raw = response.read(1_000_001)
    require(len(raw) <= 1_000_000, "PyPI yanıtı beklenenden büyük")
    doc = json.loads(raw)
    info = doc["info"]
    entries = [item for item in doc["urls"] if item["filename"] == WHEEL]
    require(info["name"] == "mediapipe" and info["version"] == VERSION and len(entries) == 1,
            "PyPI sürümü veya wheel kaydı beklenenle uyuşmuyor")
    wheel = entries[0]
    url = urlsplit(wheel["url"])
    require(wheel["packagetype"] == "bdist_wheel" and not wheel["yanked"]
            and wheel["size"] == SIZE and wheel["digests"]["sha256"] == SHA256
            and url.scheme == "https" and url.netloc == "files.pythonhosted.org"
            and url.path.startswith("/packages/") and url.path.endswith("/" + WHEEL)
            and not url.query and not url.fragment, "PyPI wheel doğrulaması başarısız")
    return opener.open(wheel["url"], timeout=90)


def models(stream):
    # Tüm arşivin özetini ZIP'i açmadan doğrula. Diskte wheel kopyası oluşmaz.
    archive = io.BytesIO()
    digest = hashlib.sha256()
    while True:
        block = stream.read(min(1_048_576, SIZE + 1 - archive.tell()))
        if not block:
            break
        archive.write(block)
        require(archive.tell() <= SIZE, "Wheel boyutu beklenenden büyük")
        digest.update(block)
    require(archive.tell() == SIZE and digest.hexdigest() == SHA256,
            f"Wheel boyutu veya SHA-256 değeri uyuşmuyor. Beklenen dosya {WHEEL}")
    result = {}
    with ZipFile(archive) as bundle:
        for name, (folder, size, expected) in MODELS.items():
            key = f"mediapipe/modules/{folder}/{name}"
            rows = [x for x in bundle.infolist() if x.filename == key]
            require(len(rows) == 1 and rows[0].file_size == size, f"Arşivde geçersiz ağ kaydı {name}")
            data = bundle.read(rows[0])
            require(len(data) == size and hashlib.sha256(data).hexdigest() == expected,
                    f"Ağ doğrulaması başarısız {name}")
            result[name] = data
    return result


def missing(target):
    todo = []
    for name, (_, size, expected) in MODELS.items():
        path = target / name
        try:
            st = path.lstat()
        except FileNotFoundError:
            todo.append(path)
            continue
        require(stat.S_ISREG(st.st_mode) and st.st_size == size
                and hashlib.sha256(path.read_bytes()).hexdigest() == expected,
                f"Mevcut dosya beklenen ağla uyuşmuyor. Üzerine yazılmadı {path}")
    return todo


def prepare(target, wheel=None):
    require(not target.is_symlink(), "Hedef bir dizin bağlantısı olamaz")
    todo = missing(target)
    if not todo and wheel is None:
        return
    with (wheel.open("rb") if wheel is not None else download()) as source:
        data = models(source)
    target.mkdir(parents=True, exist_ok=True)
    for path in todo:
        # Sadece bu çalıştırmanın oluşturduğu yarım dosyayı temizle.
        with path.open("xb", buffering=0) as f:
            created = os.fstat(f.fileno())
            try:
                payload = data[path.name]
                require(f.write(payload) == len(payload), f"Eksik yazım {path}")
            except BaseException:
                f.close()
                if os.path.samestat(created, path.lstat()):
                    path.unlink()
                raise
    require(not missing(target), "Yüz ağları eksik")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("hedef", type=Path, help="İki .tflite dosyasının yazılacağı dizin")
    parser.add_argument("--wheel", type=Path, help=f"İnternet kullanmadan yerel {WHEEL} arşivini oku")
    args = parser.parse_args()
    try:
        prepare(args.hedef, args.wheel)
    except (URLError, HTTPException) as exc:
        parser.exit(1, f"PyPI bağlantısı başarısız. Çevrimdışı kullanım için --wheel verin. {exc}\n")
    except (OSError, ValueError, KeyError, TypeError, BadZipFile) as exc:
        parser.exit(1, f"Yüz ağları hazırlanamadı. {exc}\n")
    print("İki yüz ağı doğrulandı.")
    print("KADRO_LANDMARK=" + str((args.hedef / "face_landmark.tflite").resolve()))


if __name__ == "__main__":
    main()
