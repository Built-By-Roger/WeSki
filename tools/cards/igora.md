# Игора (Igora) (igora)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**7 runs (2 named, 1.5 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 6 joins made automatically (look at the longest ones on the map)  
  None top ski 92 m; None bottom ski 68 m; None top ski 111 m; None bottom ski 53 m; None top ski 48 m; Surface lift (top) ski 113 m
- info: audit: no rating: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift, Surface lift
- pass: reachable from the base: 7 of 7 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs igora
