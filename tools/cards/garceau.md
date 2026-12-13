# Ski Garceau (garceau)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**37 runs (29 named, 13.5 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  (no name), Kamikaze, Rapide XL, Sortilège
- info: 2 joins made automatically (look at the longest ones on the map)  
  Sortilège top ski 95 m; Kamikaze ski 219 m
- info: audit: no rating: 4, run climbs: 1
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs garceau
