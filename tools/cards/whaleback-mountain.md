# Whaleback Mountain (whaleback-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NH CT River North L6 p3 2015 (gaps filled from NH CT RiverNorthL6 2015, NH CT RiverNorthL6 P2 2015, 10 m national elevation model (1/3 arc-second)).

**48 runs (31 named, 10.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 48 of 48 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs whaleback-mountain
