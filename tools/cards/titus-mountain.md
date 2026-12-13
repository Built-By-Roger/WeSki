# Titus Mountain (titus-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY FEMA R2 B2 2016 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**50 runs (46 named, 24.7 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Outer Limits ski 75 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 50 of 50 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs titus-mountain
