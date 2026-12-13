# Big Moose Mountain (big-moose-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ME_WesternMtns_B24 (gaps filled from ME_Western_ME_LiDAR_2016_B16, 10 m national elevation model (1/3 arc-second)).

**30 runs (23 named, 15.7 km), 2 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 20 of 30 run pieces  
  not reachable: ['East Branch', 'Moose River', 'Penobscot', 'Piscataquis', 'Seboomook', 'St Croix', 'unnamed#11', 'unnamed#5']
- info: 3 joins made automatically (look at the longest ones on the map)  
  Lower Penobscot bottom ski 89 m; Upper Fitzgerald bottom ski 90 m; unnamed#16 walk 81 m
- info: audit: no rating: 5
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (big-moose-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs big-moose-mountain
