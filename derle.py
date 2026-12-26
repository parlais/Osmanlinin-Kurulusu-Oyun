"""Beylikten Cihana için üç bağımsız HTML dosyasını yeniden üret ve denetle."""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
GAME = ROOT / "Kaynak" / "oyun3d"
PLAN = ROOT / "Kaynak" / "plan"


def run(cwd, *args):
    subprocess.run(args, cwd=cwd, check=True)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--kontrol", action="store_true", help="Paket kurmadan mevcut çıktıları denetle.")
    cli.add_argument("--kur", action="store_true", help="Kilitteki npm paketlerini yeniden kur.")
    opts = cli.parse_args()
    if not opts.kontrol:
        node = shutil.which("node")
        if not node:
            cli.error("Node.js 22 veya 24 yükleyin.")
        if opts.kur or any(not (GAME / "node_modules" / dep / "package.json").is_file()
                           for dep in ("three", "esbuild")):
            npm = shutil.which("npm")
            if not npm:
                cli.error("npm bulunamadı.")
            run(GAME, npm, "ci", "--no-audit", "--no-fund")
        run(GAME, node, "pack.mjs")
        run(GAME, node, "hanedan-paket.mjs")
        run(PLAN, sys.executable, "make_site.py")
    for html in (GAME / "Sogut-ve-Bursa.html", GAME / "Hanedanin-Yillari.html",
                 PLAN / "Beylikten-Cihana.html"):
        if not html.is_file():
            cli.error(f"{html.name} eksik. python3 derle.py çalıştırın.")
    run(PLAN, sys.executable, "dogrula.py")


if __name__ == "__main__":
    main()
