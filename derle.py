"""Beylikten Cihana oyununu, planı, tarihî atlası ve kataloğu derle ve denetle."""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
GAME = ROOT / "Kaynak" / "oyun3d"
PLAN = ROOT / "Kaynak" / "plan"
ASSETS = ROOT / "Varliklar"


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
                           for dep in ("three", "esbuild", "meshoptimizer")):
            npm = shutil.which("npm")
            if not npm:
                cli.error("npm bulunamadı.")
            run(GAME, npm, "ci", "--no-audit", "--no-fund")
        run(ASSETS, sys.executable, "Plan/uret.py", "--envanter")
        run(ASSETS, node, "Atolye/paket.mjs")
        run(ASSETS, node, "Plan/katalog.mjs")
        run(ASSETS, node, "Hareket/Salon/paket.mjs", "--yerel", "--cikti", "Hareketler.html")
        run(ASSETS, sys.executable, "Tripo/Doku/paket.py")
        run(GAME, node, "pack.mjs")
        run(GAME, node, "hanedan-paket.mjs")
        run(PLAN, sys.executable, "make_site.py")
    for html in (GAME / "Sogut-ve-Bursa.html", GAME / "Hanedanin-Yillari.html",
                 PLAN / "Beylikten-Cihana.html", ASSETS / "Sehirler.html",
                 ASSETS / "Plan/Yerlesim.html", ASSETS / "Hareketler.html", ROOT / "index.html"):
        if not html.is_file():
            cli.error(f"{html.name} eksik. python3 derle.py çalıştırın.")
    run(PLAN, sys.executable, "dogrula.py")
    run(ASSETS, sys.executable, "Plan/dogrula.py", "--asama", "hanedan")
    run(ASSETS, sys.executable, "kontrol.py")
    run(ASSETS, sys.executable, "Hareket/dogrula.py")
    run(ASSETS, sys.executable, "Tripo/Doku/paket.py", "--kontrol")


if __name__ == "__main__":
    main()
