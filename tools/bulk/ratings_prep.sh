#!/bin/bash
# usage: tools/bulk/ratings_prep.sh < list   (lines: "<id> <skimap map id>")
# Downloads each map, cuts tiles, pulls the built map, writes the reading sheet into $RATINGS_WORK/<id>/.
cd "$(dirname "$0")/../.."; R=${RATINGS_WORK:-/tmp/weski-ratings}
while read id m; do
  D=$R/$id; mkdir -p "$D"; [ -f "$D/map.ok" ] && continue
  python3 tools/skimap.py get "$m" "$D/raw" > "$D/get.txt" 2>&1 || { echo "$id get FAIL"; continue; }
  case $(file -b --mime-type "$D/raw") in application/pdf) f=$D/map.pdf;; image/png) f=$D/map.png;; *) f=$D/map.jpg;; esac
  mv "$D/raw" "$f"; python3 -I tools/map_read.py tiles "$f" "$D/tiles" > "$D/tiles.txt" 2>&1
  [ -f "public/data/$id/resort.json" ] || node tools/maps_r2.mjs pull "$id" >/dev/null 2>&1
  python3 tools/map_read.py sheet "$id" > "$D/sheet.txt"; touch "$D/map.ok"; echo "$id ok"
done
