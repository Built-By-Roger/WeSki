# Sunburst (sunburst)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI SEWRPC 2017 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**13 runs (12 named, 2.4 km), 11 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  Tubing Area
- info: 1 joins made automatically (look at the longest ones on the map)  
  South Park ski 19 m
- info: audit: no rating: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Conveyor, Tubing Conveyor 2
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sunburst
