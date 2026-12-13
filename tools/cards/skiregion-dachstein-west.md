# Skiregion Dachstein West (skiregion-dachstein-west)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**97 runs (40 named, 40.7 km), 24 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Skiweg Gletscherblick top ski 39 m; Skiweg Gletscherblick bottom ski 39 m
- info: audit: no rating: 3, run climbs: 1, stub: 3
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 97 of 97 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skiregion-dachstein-west
