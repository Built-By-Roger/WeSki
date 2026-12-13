# Tschiertschen (tschiertschen)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**61 runs (15 named, 24.4 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Alpina-Parkplatz bottom walk 97 m; None top ski 68 m
- info: audit: no rating: 1
- info: the resort's outline relation/6083872 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.566, 46.7933, 9.6112, 46.8204] to [9.5594, 46.7848, 9.6187, 46.8322]
- pass: reachable from the base: 61 of 61 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (tschiertschen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs tschiertschen
