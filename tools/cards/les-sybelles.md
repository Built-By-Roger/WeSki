# Les Sybelles (les-sybelles)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**245 runs (132 named, 160.9 km), 73 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Hors Piste de La Turraz top walk 239 m; Hors Piste de La Turraz bottom ski 234 m; Hors Piste les Roches bottom ski 169 m; unnamed#77 ski 19 m; Hors piste des Sanières ski 259 m
- info: audit: no rating: 6, run missing: 2, stub: 1
- info: the resort's outline relation/6960124 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 245 of 245 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (les-sybelles: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs les-sybelles
