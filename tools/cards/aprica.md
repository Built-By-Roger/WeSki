# Aprica (aprica)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**121 runs (28 named, 37.5 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Collegamento Magnolta - B top ski 47 m; Collegamento Granvia del Gallo Magnolta - Palabione ski 17 m; unnamed#74 ski 77 m; Collegamento B - Magnolta ski 134 m; Collegamento Baradello - Campetti ski 3 m
- info: audit: no rating: 3, overlap: 1, run missing: 1, stub: 11
- pass: reachable from the base: 121 of 121 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (aprica: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs aprica
