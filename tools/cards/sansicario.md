# Sansicario (sansicario)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**72 runs (28 named, 35.5 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  25 bottom walk 139 m; 27 alta ski 17 m; unnamed#23 ski 61 m
- info: audit: dead end: 1, run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Cesana-Ski Lodge 1 (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 72 of 72 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (sansicario: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs sansicario
