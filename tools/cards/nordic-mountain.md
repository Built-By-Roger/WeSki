# Nordic Mountain (nordic-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_5County_B24 (gaps filled from WI Waushara 2017, 10 m national elevation model (1/3 arc-second)).

**18 runs (14 named, 4.7 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Tubing Lanes
- info: 3 joins made automatically (look at the longest ones on the map)  
  Tubing Lanes bottom ski 134 m; None bottom ski 57 m; Tubing Lanes ski 9 m
- info: audit: no rating: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Lift
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs nordic-mountain
