# Granite Gorge (granite-gorge)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NH CT RiverNorthL6 2015 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**16 runs (16 named, 4.8 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs granite-gorge
