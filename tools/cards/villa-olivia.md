# Villa Olivia (villa-olivia)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS IL_4_County_QL1_LiDAR_2016_B16 (gaps filled from IL_19County_D24, IL_MidNorth_D22, IL 12-County-KaneCo 2008, 10 m national elevation model (1/3 arc-second)).

**7 runs (0 named, 1.0 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Magic carpet (bottom) ski 118 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 7 of 7 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (villa-olivia: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs villa-olivia
