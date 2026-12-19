# Falls Creek (falls-creek)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**79 runs (70 named, 40.3 km), 14 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  (no name), Gully Glades
- **LOOK**: 2 runs climb more than 12 m  
  Boomerang 14 m; Le Plunge 23 m
- info: audit: flat black: 1, no rating: 4, run climbs: 3
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): The Tube
- pass: reachable from the base: 79 of 79 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs falls-creek
