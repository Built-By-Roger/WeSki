# Kläppen (klappen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**60 runs (39 named, 26.2 km), 23 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 41 m; unnamed#25 ski 63 m; Gullbrändans ski in/out 2 ski 61 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Örnen
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 60 of 60 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (klappen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs klappen
