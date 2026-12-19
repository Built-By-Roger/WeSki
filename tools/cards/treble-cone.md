# Treble Cone (treble-cone)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**80 runs (69 named, 32.3 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Cloud Nine
- info: 7 joins made automatically (look at the longest ones on the map)  
  Sunset Boulevard bottom walk 61 m; Chute 3 bottom walk 56 m; Motatapu Gate 2 Route ski 24 m; Chute 7 ski 176 m; Chute 12 ski 199 m; Chute 23 Connector ski 102 m; Hollywood Bowl 5 ski 113 m
- info: audit: dead end: 1, flat black: 1, no rating: 1, run climbs: 1, run missing: 1, stub: 1
- info: the resort's outline relation/6343180 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [168.8696, -44.6426, 168.9018, -44.6262] to [168.8607, -44.6523, 168.9082, -44.6189]
- pass: reachable from the base: 80 of 80 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs treble-cone
