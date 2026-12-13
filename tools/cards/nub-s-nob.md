# Nub's Nob (nub-s-nob)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI_13County_2015_C16 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**48 runs (48 named, 17.2 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Tower Glades ski 359 m; Arena Glades ski 174 m; Race Arena ski 2 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 48 of 48 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs nub-s-nob
