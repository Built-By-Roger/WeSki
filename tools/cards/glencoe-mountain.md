# Glencoe Mountain (glencoe-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**41 runs (26 named, 17.3 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  The Canyon bottom ski 39 m; Rannoch Glades top ski 103 m; Black Downhill Ski Route bottom ski 45 m
- info: audit: no rating: 2, run missing: 1, steep green: 1
- pass: reachable from the base: 41 of 41 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs glencoe-mountain
