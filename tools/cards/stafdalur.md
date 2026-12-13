# Stafdalur (stafdalur)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**13 runs (0 named, 8.5 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-14.137, 65.2365, -14.1045, 65.2547] to [-14.1585, 65.2325, -14.0938, 65.2598]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs stafdalur
