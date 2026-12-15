#!/usr/bin/env bash
# Renders the judge screenshots from the game's own ?shot= scenes (via the judge-check harness,
# which also fails on any console error or network request) and saves them as JPEG under 256 KiB.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
mapfile -t names < <(node -e 'for (const s of require("./shots.json")) console.log(s.name)')
mapfile -t paths < <(node -e 'for (const s of require("./shots.json")) console.log("/" + s.query)')
node ~/.makefun/judge-check.mjs game "${paths[@]}" --shots "$tmp" --wait 1200
rm -f screenshots/*
for i in "${!names[@]}"; do
  n=$(printf '%02d' $((i + 1)))
  python3 -I -c 'import sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
for q in (92, 88, 84, 80, 75):
    im.save(dst, "JPEG", quality=q, optimize=True)
    import os
    if os.path.getsize(dst) <= 250000: break
print(dst, os.path.getsize(dst))' "$tmp/$n.png" "screenshots/${names[$i]}"
done
rm -rf "$tmp"
