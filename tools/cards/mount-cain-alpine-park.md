# Mount Cain Alpine Park (mount-cain-alpine-park)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**26 runs (20 named, 12.0 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Stump & Jump top ski 40 m; Andy's Way bottom walk 212 m; Kokanee bottom walk 171 m
- info: audit: run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Upper T Bar
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-cain-alpine-park
