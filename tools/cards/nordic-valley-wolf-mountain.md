# Nordic Valley (Wolf Mountain) (nordic-valley-wolf-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS UT_StatewideNCentral_2020_A20 (gaps filled from UT_FEMA_FS_FlamingGorge_2020_B20, UT Area1WasatchFault 2013, UT Northern QL1 2018, UT BearLake Cache 2016, 10 m national elevation model (1/3 arc-second)).

**42 runs (39 named, 23.0 km), 6 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Upper O Shoot
- **LOOK**: 1 runs climb more than 12 m  
  Raays 15 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  2020 ski 15 m
- info: audit: no rating: 1, run climbs: 1
- info: the resort's outline relation/14773786 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 42 of 42 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs nordic-valley-wolf-mountain
