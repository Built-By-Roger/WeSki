# Горнолыжная база Ак Таш, Ak Tash ski base (ak-tash-base)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**9 runs (0 named, 3.6 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: audit: dead end: 1, no rating: 3
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: reachable from the base: 9 of 9 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ak-tash-base
