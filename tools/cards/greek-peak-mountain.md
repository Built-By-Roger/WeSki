# Greek Peak Mountain (greek-peak-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_FEMAR2_Central_2018_D19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**57 runs (54 named, 26.2 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Nemesis bottom ski 41 m; East Alpha bottom ski 41 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 57 of 57 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs greek-peak-mountain
