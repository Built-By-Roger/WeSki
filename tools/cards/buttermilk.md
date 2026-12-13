# Buttermilk (buttermilk)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS CO_CONMGaps_D24 (gaps filled from CO_SanLuisJuanMiguel_2020_D20, 10 m national elevation model (1/3 arc-second)).

**50 runs (42 named, 40.0 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Under My Thumb bottom ski 47 m; Panda Hill ski 6 m; Ski School Lift (bottom) ski 141 m; Ski School Magic Carpet (bottom) ski 141 m
- info: resort feed mtnpowder 54 gave no trail list: KeyError: 'MountainAreas'
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Ski School Magic Carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 50 of 50 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs buttermilk
