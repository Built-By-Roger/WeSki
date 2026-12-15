# ちくさ高原スキー場, Chikusa Highland Ski resort (chikusa-highland)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**12 runs (1 named, 4.2 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 7 shown runs rated by guess  
  (no name), Märchen Course
- info: audit: no rating: 12
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs chikusa-highland
