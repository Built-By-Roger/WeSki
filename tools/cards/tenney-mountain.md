# Tenney Mountain (tenney-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NH CT RiverNorthL6 2015 (gaps filled from NY_NH_Gaps_D24, NH CT RiverNorthL6 P2 2015, 10 m national elevation model (1/3 arc-second)).

**77 runs (52 named, 24.6 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 1, run climbs: 1, stub: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 77 of 77 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs tenney-mountain
