# Corvatsch-Furtschellas (corvatsch-furtschellas)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**84 runs (26 named, 39.2 km), 15 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Hahnensee bottom ski 40 m
- info: audit: stub: 1
- info: the resort's outline relation/9056262 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.769, 46.4091, 9.8363, 46.4596] to [9.7595, 46.4045, 9.8504, 46.4879]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 84 of 84 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (corvatsch-furtschellas: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs corvatsch-furtschellas
