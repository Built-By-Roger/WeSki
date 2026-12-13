# Selwyn Snow (selwyn-snow)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**30 runs (22 named, 8.7 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Sunny Side ski 31 m
- info: audit: no rating: 3
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Snowflake Tube Lift
- pass: reachable from the base: 30 of 30 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs selwyn-snow
