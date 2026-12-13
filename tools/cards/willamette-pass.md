# Willamette Pass (willamette-pass)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS OR_SouthEast_D22 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**35 runs (34 named, 24.7 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  SDN bottom ski 335 m; Backside trees ski 147 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs willamette-pass
