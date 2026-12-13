# Pine Knob Ski & Snowboard (pine-knob-snowboard)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI 31Co Oakland 2016 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**14 runs (13 named, 3.1 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Quicksilver ski 33 m; Rope 4 (bottom) ski 119 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs pine-knob-snowboard
