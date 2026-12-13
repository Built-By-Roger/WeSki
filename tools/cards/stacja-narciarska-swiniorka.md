# Stacja Narciarska Świniorka (stacja-narciarska-swiniorka)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**7 runs (4 named, 1.9 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Snowtubing
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 7 of 7 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs stacja-narciarska-swiniorka
