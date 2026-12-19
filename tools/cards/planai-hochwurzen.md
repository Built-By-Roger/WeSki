# Planai & Hochwurzen (planai-hochwurzen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**152 runs (53 named, 70.9 km), 26 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 90 m; None bottom walk 108 m
- info: audit: flat black: 3, overlap: 1, run climbs: 2, run missing: 2, stub: 4
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Planai West I (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 152 of 152 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (planai-hochwurzen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs planai-hochwurzen
