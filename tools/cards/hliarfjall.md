# Hlíðarfjall (hliarfjall)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (13 named, 10.1 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-18.2631, 65.6565, -18.2058, 65.6653] to [-18.274, 65.6483, -18.1949, 65.6712]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Fjallkonuhæð, Töfrateppi
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hliarfjall
