# Holimont (holimont)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY Southwest B2 2017 (gaps filled from NY Southwest B2 TL 2017, NY Southwest East 2017, 10 m national elevation model (1/3 arc-second)).

**42 runs (41 named, 16.3 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Grasshopper
- info: 8 joins made automatically (look at the longest ones on the map)  
  Half Moon bottom ski 48 m; West Connection bottom ski 48 m; Slow Poke Extension bottom ski 49 m; Last Chance ski 90 m; Meadow ski 81 m; Snow Bird ski 43 m; Slow Poke Extension ski 92 m; Chipmunk Triple (bottom) ski 114 m
- info: audit: no rating: 1
- pass: reachable from the base: 42 of 42 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs holimont
