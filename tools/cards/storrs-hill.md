# Storrs Hill (storrs-hill)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS VT_Statewide_A23 (gaps filled from NH CT River North L6 p3 2015, NH CT RiverNorthL6 2015, NH CT RiverNorthL6 P2 2015, VT Connecticut River 2016, 10 m national elevation model (1/3 arc-second)).

**5 runs (2 named, 1.1 km), 1 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name), Back Trail, Main Trail
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 68 m; None top ski 68 m; unnamed#4 walk 32 m
- info: audit: no rating: 5
- pass: reachable from the base: 5 of 5 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs storrs-hill
