# Kalpalinna (kalpalinna)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**18 runs (12 named, 4.8 km), 7 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Kalpalinna
- **LOOK**: 1 runs climb more than 12 m  
  Kalpalinna 25 m
- info: audit: no rating: 1, run climbs: 1
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kalpalinna
