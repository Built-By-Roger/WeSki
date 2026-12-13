# Jakobshorn (jakobshorn)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**100 runs (16 named, 37.4 km), 17 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Müli 16 m
- info: 5 joins made automatically (look at the longest ones on the map)  
  None bottom ski 86 m; None bottom ski 67 m; unnamed#65 ski 135 m; Jakobshornbahn Sektion 1 (bottom) ski 128 m; Magic carpet (top) ski 116 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (103548297, 66 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, flat black: 1, run climbs: 2, steep green: 1, stub: 8
- info: the resort's outline relation/9326272 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.8155, 46.7637, 9.8555, 46.8102] to [9.8065, 46.7467, 9.8923, 46.8147]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Bünda
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 101 of 101 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs jakobshorn
