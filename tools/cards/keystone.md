# Keystone (keystone)

Built 2026-12-21 by tools/pipeline.py. Terrain: reused from the work folder.

**199 runs (151 named, 129.6 km), 20 lifts. 1 things to look at.**

- **LOOK**: change from the previous build: runs 203 -> 199, named 155 -> 151, km 130.9 -> 129.6  
  fewer lifts or named runs than before: compare before pushing
- info: 21 joins made automatically (look at the longest ones on the map)  
  Bingo top ski 75 m; Tele Trees top ski 60 m; The Stadium top walk 102 m; South Bowl top ski 75 m; Brahma top ski 39 m; Wild Card top ski 83 m; Buck Shot top ski 59 m; Gun Barrel top ski 59 m; Narrow Gauge top walk 141 m; Mouse Trap top ski 97 m; Midnight Ride top ski 70 m; Patriot top ski 103 m; Wombat Chutes top ski 64 m; Christmas Tree top walk 205 m; Wombat Chutes top walk 203 m; Liberty top walk 123 m; Two If By Sea top walk 89 m; Indy Face top ski 148 m; Indy Face bottom ski 109 m; Erickson Bowl top walk 221 m; The Windows ski 304 m
- info: 9 run pieces hidden (not on the resort's list and not a link)  
  Peru Glades (1540389876, 449 m): hidden by hand: not on the resort's 2025-26 or 2026-27 trail maps (skimap.org 35939 and 46357, read tile by tile on 2026-12-21), which draw no run of that name; an OpenStreetMap name only (added 2026-11-16 by a local mapper); Packsadle Line (1538446016, 436 m): hidden by hand: not on the resort's 2025-26 or 2026-27 trail maps (skimap.org 35939 and 46357, read tile by tile on 2026-12-21), which draw no run of that name; an OpenStreetMap name only (added 2026-11-16
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, flat black: 3
- info: config has no osm_bbox: used the built map's extent (add osm_bbox to the config)
- pass: ratings checked against the resort's own list  
  139 on the list, 208 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 13 of 13 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 208 of 208 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
