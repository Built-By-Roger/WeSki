# Буковель, Bukowina (bukowina)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**123 runs (69 named, 57.8 km), 27 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 2 runs climb more than 12 m  
  2C 13 m; 7C 12 m
- info: 6 joins made automatically (look at the longest ones on the map)  
  2A bottom ski 67 m; 2A top ski 39 m; None top ski 46 m; E bottom ski 63 m; None top ski 67 m; None bottom ski 165 m
- info: audit: no rating: 1, run climbs: 2, stub: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: reachable from the base: 123 of 123 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bukowina
