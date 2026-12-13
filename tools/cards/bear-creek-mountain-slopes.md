# Bear Creek Mountain Resort Ski Slopes (bear-creek-mountain-slopes)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS PA_17County_D24 (gaps filled from PA_Northcentral_2019_B19, PA_3_County_South_Central_2018_D18, 10 m national elevation model (1/3 arc-second)).

**20 runs (20 named, 5.1 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Kodiak top ski 47 m; Bear Trap top ski 73 m; Snowtubing Lift (bottom) ski 148 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Snowtubing Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bear-creek-mountain-slopes
