# Shawnee Mountain (shawnee-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NJ_NW_New_Jersey_6_County_Lidar_2017_B17 (gaps filled from PA_Northcentral_2019_B19, 10 m national elevation model (1/3 arc-second)).

**26 runs (25 named, 9.2 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Renegade bottom ski 39 m; Little Chief ski 12 m; Little Chief ski 31 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (shawnee-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs shawnee-mountain
