# Marble Mountain (marble-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**45 runs (41 named, 22.6 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Jigger bottom ski 52 m; Old Sam bottom ski 43 m; Country Road top ski 44 m; Steinbergs walk 107 m
- info: audit: lift missing: 2, no rating: 1
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs marble-mountain
