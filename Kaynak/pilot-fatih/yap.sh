#!/usr/bin/env bash
# Fatih 1453 pilotunu baştan üretir. Kullanım: yap.sh <human_base_meshes_bundle.blend> <boş çalışma dizini>
# PY=bpy kurulu python (varsayılan python3), web/ altında `npm ci` yapılmış olmalı. Yaklaşık 3 dakika, 4 çekirdek.
set -euo pipefail
K="$(cd "$(dirname "$0")" && pwd)"; BLEND="$(realpath "$1")"; mkdir -p "$2"; cd "$2"
export PY="${PY:-python3}" PYTHONPATH="$K" PYTHONDONTWRITEBYTECODE=1
bekle(){ local s=0 p; for p in "$@"; do wait "$p" || s=1; done; return $s; }
p(){ local a="$1"; shift; "$PY" "$K/$a" "$@"; }
p hazir.py "$K/../../Gorsel-Referanslar"
p cek.py "$BLEND" >cek.log; p bas0.py
node "$K/web/bak.mjs" bas0.glb bas-duz.png '[{"a":0,"cy":0.735,"h":0.30}]' 1000 1000 bas
node "$K/web/yuz.mjs" lm.json on.png bas-duz.png
p yuz1.py
p doku.py & a=$!; p desen.py & b=$!; p sarik.py & c=$!; p durus.py & d=$!; bekle $a $b $c $d
p sac.py & a=$!; p parca.py yaka & b=$!; bekle $a $b
p giyim.py ust & a=$!; p giyim.py etek & b=$!; p parca.py 1 & c=$!; p parca.py -1 & d=$!; bekle $a $b $c $d
p uvust.py; p tam.py
node "$K/web/sik.mjs" fatih.glb Fatih-1453.glb 1024 1 0.2
