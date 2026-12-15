# Cherry Peak (cherry-peak)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS UT_FEMA_FS_FlamingGorge_2020_B20 (gaps filled from UT BearLake Cache 2016, UT Northern QL1 2018, ID Franklin Bear 2017, 10 m national elevation model (1/3 arc-second)).

**51 runs (41 named, 15.3 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 49 of 51 run pieces  
  not reachable: ['Half the Work', 'Worth the Work']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Fracture Zone Bowl top ski 57 m; Boulder Crest top ski 82 m; Half the Work top ski 190 m; Worth the Work bottom ski 41 m
- info: audit: stub: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-111.7621, 41.9156, -111.7449, 41.9298] to [-111.7677, 41.9108, -111.73, 41.9338]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs cherry-peak
