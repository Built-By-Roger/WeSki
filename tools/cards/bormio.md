# Bormio Ski (bormio)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**99 runs (42 named, 35.1 km), 14 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Vallone 44 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Bimbi al Sole 3 top ski 79 m; La Rocca bottom walk 57 m; Stelvio 4 bottom ski 78 m
- info: audit: overlap: 1, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Baby 2000
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 99 of 99 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (bormio: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs bormio
