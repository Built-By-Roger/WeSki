# Lee Canyon (lee-canyon)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NV_Southern_D23 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**30 runs (29 named, 10.3 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Slot Alley 19 m
- info: audit: flat black: 1, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Snow Tubing
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 30 of 30 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs lee-canyon
