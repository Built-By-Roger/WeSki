# Alpe Cermis (alpe-cermis)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**44 runs (19 named, 24.5 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Via del Bosco 12 m
- info: audit: no rating: 1, run climbs: 1, stub: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Cavalese - Fondovalle
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 44 of 44 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs alpe-cermis
