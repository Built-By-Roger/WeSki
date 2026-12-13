# Utah Olympic Park (utah-olympic-park)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NV_USFSR4_D23 (gaps filled from UT_FEMAHQ_2018_D18, UT_StatewideNCentral_2020_A20, UT Central QL1 B1 2018, 10 m national elevation model (1/3 arc-second)).

**9 runs (5 named, 4.7 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 3 of 9 run pieces  
  not reachable: ['Freeride Training', 'Gully', 'Moguls Training', 'Olympic Hopeful', 'Upper Ridge Run']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Nordic Chairlift (top) ski 122 m
- info: audit: run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): West Peak Lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs utah-olympic-park
