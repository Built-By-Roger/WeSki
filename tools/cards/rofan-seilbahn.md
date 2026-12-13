# Rofan Seilbahn (rofan-seilbahn)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**6 runs (5 named, 7.4 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Rotspitz ski 2 m
- info: audit: run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Rofanseilbahn
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 6 of 6 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (rofan-seilbahn: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs rofan-seilbahn
