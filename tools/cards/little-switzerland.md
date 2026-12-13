# Little Switzerland (little-switzerland)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI SEWRPC 2017 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**30 runs (20 named, 4.5 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  102.1 Park, 1941 Park, Expedition Supply Park
- info: audit: no rating: 3
- pass: reachable from the base: 30 of 30 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs little-switzerland
