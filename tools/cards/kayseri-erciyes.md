# Kayseri-Erciyes (kayseri-erciyes)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**41 runs (33 named, 49.1 km), 16 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  unnamed#24 ski 253 m; Beginner area ski 31 m; 19 ski 21 m
- info: audit: no rating: 1
- info: the resort's outline relation/8412710 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): 10 - Egitim tesisi, YB-4 escalator for beginners and sledge
- pass: reachable from the base: 41 of 41 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (kayseri-erciyes: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs kayseri-erciyes
