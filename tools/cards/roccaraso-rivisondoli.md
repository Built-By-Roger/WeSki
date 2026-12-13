# Roccaraso - Rivisondoli (roccaraso-rivisondoli)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**117 runs (55 named, 66.7 km), 30 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Paridiso Sx
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 44 m; Magic carpet (bottom) ski 118 m
- info: audit: no rating: 2, run climbs: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Heidi
- pass: reachable from the base: 117 of 117 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (roccaraso-rivisondoli: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs roccaraso-rivisondoli
